// Shared Node/browser cases. Storage, encryption and session are synthetic.
const serviceCatalogInitialTypes = window.CList.serviceCatalog.listAccountTypes();
function serviceCatalogFixture() {
    const records = new Map(), writes = [];
    let token = 'token', reads = 0;
    const catalog = createServiceCatalog();
    for (const entry of serviceCatalogInitialTypes) catalog.registerAccountType(entry);
    window.CList.serviceCatalog = catalog;
    window.CList.config = {flaskSiteUrl: 'https://catalog.invalid'};
    window.CList.keys = {SERVICE_TYPE_PREFERENCES:'clist:service-type-preferences', ACCESS_TOKEN: 'catalog-test-token'};
    window.CList.schemas = {};
    window.CList.storage = {kv: {
        list: async () => { reads++; return [...records].map(([key,value]) => ({key,value})); },
        put: async (...args) => writes.push(args), remove: async (...args) => writes.push(args)
    }};
    globalThis.getSiteSpecificCookie = () => token;
    globalThis.decryptWithKey = async (_, value) => {
        if (!value.startsWith('test:')) throw new Error('Invalid synthetic ciphertext');
        return value.slice(5);
    };
    return {catalog, records, writes, reads: () => reads, changeSession: () => { token = 'new-token'; },
        add: (key,data) => records.set(key,'test:'+JSON.stringify(data)),
        session: {storeUrl: 'https://catalog.invalid', token: 'token', encKey: 'test-key'}};
}
const serviceCatalogCases = [
    ['recognizes real account types without schemas or service runtimes', async check => {
        const f = serviceCatalogFixture();
        for (const type of ['Mastodon','Bluesky','Calendar','PublicFeed','Discussions']) f.add(type,{type, extra:{nested:false}, permissions:'', public:false});
        const accounts = await loadAccountRecords(f.session);
        check(accounts.length === 5, 'All five unloaded types retained');
        check(Object.keys(window.CList.schemas).length === 0, 'No runtime schemas needed');
        check(accounts.every(row => {const data=JSON.parse(row.value);return data.instance===row.key && data.extra.nested===false && data.permissions==='' && data.public===false;}), 'Normalization and extensions retained');
        check(f.writes.length === 0, 'Recognition makes no writes');
    }],
    ['excludes unknown, structural and inherited-name types without modifying storage', async check => {
        const f = serviceCatalogFixture();
        for (const type of ['FutureService','LOCALRSS_FEED','openalex','Substack','NotYetORCID','constructor','__proto__','toString',['Mastodon'],{toString:'Mastodon'}]) f.add('record:'+f.records.size,{type, id:'keep'});
        f.add('collection:x',{title:'Collection',items:[]});
        f.add('system:x',{type:'setting',value:'keep'});
        window.CList.schemas.FutureService = {}; // A form alone does not authorize recognition.
        const before = JSON.stringify([...f.records]);
        check((await loadAccountRecords(f.session)).length === 0, 'Non-account types excluded');
        check(JSON.stringify([...f.records]) === before && f.writes.length === 0, 'All stored data unchanged');
    }],
    ['preserves corrupt-record diagnostics independently of unknown types', async check => {
        const f = serviceCatalogFixture();
        f.records.set('corrupt','not encrypted');
        f.records.set('invalid-json','test:{');
        f.add('unknown',{type:'FutureService'});
        const accounts = await loadAccountRecords(f.session);
        check(accounts.length === 2 && accounts.every(row => JSON.parse(row.value).type==='bad'), 'Only unreadable records become diagnostics');
        check(accounts.map(row=>row.key).join(',')==='corrupt,invalid-json', 'Corrupt record keys retained');
        check(f.writes.length === 0, 'Diagnostics do not write');
    }],
    ['missing catalogue is an infrastructure failure before reading records', async check => {
        const f = serviceCatalogFixture(); f.add('known',{type:'Mastodon'});
        delete window.CList.serviceCatalog;
        let message='';try { await loadAccountRecords(f.session); } catch(error) { message=error.message; }
        check(message.includes('catalogue is unavailable'), 'Missing dependency propagates');
        check(f.reads() === 0 && f.writes.length === 0, 'No account read/write or false corrupt record');
    }],
    ['session change during account read rejects even with valid catalogue metadata', async check => {
        const f = serviceCatalogFixture(); f.add('known',{type:'Mastodon'});
        const list = window.CList.storage.kv.list;
        window.CList.storage.kv.list = async () => {const rows=await list();f.changeSession();return rows;};
        let message='';try {await loadAccountRecords(f.session);} catch(error){message=error.message;}
        check(message.includes('session changed'), 'Stale account list rejected');
        check(f.writes.length === 0, 'Session check writes nothing');
    }],
    ['trusted extensions register metadata explicitly and cannot mutate existing entries', async check => {
        const f = serviceCatalogFixture(), input={type:'Example',label:'Example service',icon:'extension',secret:'excluded'};
        const entry=f.catalog.registerAccountType(input);input.label='Changed';
        check(entry.label==='Example service' && !('secret' in entry) && Object.isFrozen(entry), 'Detached, frozen metadata projection');
        const list=f.catalog.listAccountTypes();list.length=0;
        check(f.catalog.getAccountType('Example')===entry, 'Returned list cannot remove registered entries');
        let duplicate=false;try{f.catalog.registerAccountType(input);}catch{duplicate=true;}
        check(duplicate, 'Duplicate registration rejected');
        f.add('extension',{type:'Example',privateExtension:{retained:true}});
        check(JSON.parse((await loadAccountRecords(f.session))[0].value).privateExtension.retained, 'Registered extension recognized without schema');
    }],
    ['invalid metadata cannot expand the account allowlist', async check => {
        const f=serviceCatalogFixture();let rejected=0;
        for(const input of [null,{}, {type:['Example'],label:'Example',icon:'extension'}, {type:'Example',label:'',icon:'extension'}]) {
            try{f.catalog.registerAccountType(input);}catch{rejected++;}
        }
        check(rejected===4 && f.catalog.getAccountType('Example')===null, 'Invalid registrations rejected');
        check(f.catalog.getAccountType(['Mastodon'])===null && f.catalog.getAccountType(null)===null, 'Lookup never coerces types');
    }]
];

// Actual preference/account/startup pipeline. KV, crypto, deliveries and views mocked.
function preferenceRestorationFixture({disabled=['Bluesky'],missing=false,local=false,guest=false}={}){
    const groups=[{id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
        {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
        {id:'runtime',requires:['storage'],scripts:['runtime.js']},
        {id:'mastodon',accountType:'Mastodon',requires:['runtime'],scripts:['mastodon.js']},
        {id:'bluesky',accountType:'Bluesky',requires:['runtime'],scripts:['bluesky.js']}];
    const f=foundationFixture({groups,local,guest});let mode=local;f.C.isLocalMode=()=>mode;
    const preferenceKey=f.C.keys.SERVICE_TYPE_PREFERENCES;
    f.records.clear();f.records.set('mastodon','test:'+JSON.stringify({type:'Mastodon',title:'Mastodon',permissions:'rw'}));
    f.records.set('bluesky','test:'+JSON.stringify({type:'Bluesky',title:'Bluesky',permissions:'rw'}));
    const preferences={clistServiceTypePreferences:1,disabledTypes:disabled,future:{keep:true},type:'Mastodon'};
    if(!missing)f.records.set(preferenceKey,'test:'+JSON.stringify(preferences));
    const social=()=>f.calls.filter(call=>call==='script:mastodon.js'||call==='script:bluesky.js');
    return {...f,preferenceKey,preferences,social,setLocal:value=>{mode=value;}};
}
const preferenceRestorationCases=[
    ['one snapshot restores preferences and retains disabled accounts for both store modes',async check=>{
        for(const local of [false,true]){
            const f=preferenceRestorationFixture({local});check(await f.start()===true,'Startup completes');
            check(f.calls.filter(call=>call==='read').length===1,'Accounts/preferences share one KV list');
            check(f.C.accounts.length===2&&!f.C.accounts.some(row=>row.key===f.preferenceKey),'System metadata excluded even with account-like extension');
            check(f.social().join(',')==='script:mastodon.js','Disabled Bluesky omitted but its account retained');
            const snapshot=serviceTypePreferenceSnapshot();check(snapshot.phase==='ready'&&snapshot.preferences.future.keep&&snapshot.preferences.disabledTypes[0]==='Bluesky','Decoded settings restored without losing extensions');
        }
    }],
    ['missing metadata preserves existing configured-type behaviour without creating a record',async check=>{
        const f=preferenceRestorationFixture({missing:true});await f.start();
        check(f.social().length===2&&serviceTypePreferenceSnapshot().phase==='ready','Known missing record defaults enabled');
        check(!f.records.has(f.preferenceKey)&&serviceTypeDisabledTypes().length===0,'No automatic preference write');
    }],
    ['malformed, future, colliding and duplicate records fail visibly without enabling defaults',async check=>{
        for(const kind of ['malformed','future','collision','duplicate','decrypt']){
            const f=preferenceRestorationFixture();
            if(kind==='malformed')f.records.set(f.preferenceKey,'test:{broken');
            if(kind==='future')f.records.set(f.preferenceKey,'test:'+JSON.stringify({...f.preferences,clistServiceTypePreferences:2}));
            if(kind==='collision')f.records.set(f.preferenceKey,'test:'+JSON.stringify({type:'Mastodon',title:'Existing account'}));
            if(kind==='duplicate')f.behavior.list=async()=>[...f.records].map(([key,value])=>({key,value})).concat({key:f.preferenceKey,value:f.records.get(f.preferenceKey)});
            if(kind==='decrypt'){const decrypt=globalThis.decryptWithKey;globalThis.decryptWithKey=async(key,value)=>{if(value===f.records.get(f.preferenceKey))throw Error('Preference decrypt failed');return decrypt(key,value);};}
            const original=f.records.get(f.preferenceKey);await f.start();
            check(f.errors.length>0&&serviceTypePreferenceSnapshot().phase==='failed','Preference '+kind+' is visible, not defaulted');
            check(f.social().length===0&&f.C.accounts.length===0&&f.calls.includes('script:runtime.js'),'Common tools settle without optional defaults or account install');
            check(f.records.get(f.preferenceKey)===original,'Bad '+kind+' metadata is never overwritten');
        }
    }],
    ['explicit read retry adopts corrected settings without replaying scripts',async check=>{
        const f=preferenceRestorationFixture();f.records.set(f.preferenceKey,'test:broken');await f.start();
        f.records.set(f.preferenceKey,'test:'+JSON.stringify({...f.preferences,disabledTypes:['Mastodon']}));await f.retryRead();
        check(serviceTypePreferenceSnapshot().phase==='ready'&&f.C.accounts.length===2,'Corrected read restores metadata/accounts');
        check(f.social().join(',')==='script:bluesky.js'&&f.calls.filter(call=>call==='script:runtime.js').length===1,'Retry loads only newly eligible service, not accepted scripts');
    }],
    ['session and store boundaries cannot reuse cached preferences',async check=>{
        for(const change of ['token','server','user','epoch','mode','adapter']){
            const f=preferenceRestorationFixture();await f.start();
            if(change==='token')f.cookies.set('token','new');if(change==='server')f.C.config.flaskSiteUrl='https://other.invalid';
            if(change==='user')f.C.state.username='bob';if(change==='epoch')f.C.state.authEpoch++;
            if(change==='mode')f.setLocal(true);if(change==='adapter')f.C.storage.kv={};
            check(serviceTypePreferenceSnapshot().phase==='unknown'&&serviceTypeDisabledTypes()===null,'Changed '+change+' invalidates cache');
        }
    }],
    ['caller mutation cannot retarget an accepted cache to another store',async check=>{
        const f=preferenceRestorationFixture();await f.start();
        const session={storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key'};await loadAccountRecords(session);
        session.storeUrl='https://other.invalid';session.token='new';f.C.config.flaskSiteUrl=session.storeUrl;f.cookies.set('token','new');
        check(serviceTypePreferenceSnapshot().phase==='unknown','Cache captures scope values rather than a mutable session object');
    }],
    ['old decryption completion cannot populate another session cache',async check=>{
        const f=preferenceRestorationFixture(),gate=foundationGate(),decrypt=globalThis.decryptWithKey;
        globalThis.decryptWithKey=async(key,value)=>{if(value===f.records.get(f.preferenceKey))await gate.promise;return decrypt(key,value);};
        const run=f.start();await foundationFlush();f.cookies.set('token','new');f.C.state.authEpoch++;gate.resolve();await run;
        check(serviceTypePreferenceSnapshot().phase==='unknown'&&f.C.accounts.length===0,'Old metadata/account result not installed');
        check(f.social().length===0,'Unknown new owner does not inherit enabled defaults');
    }],
    ['default and candidate readiness preserve restored omission',async check=>{
        const f=preferenceRestorationFixture();await f.start();await f.startup.ensureGroups();
        await reconcileAccountRecords(async()=>f.C.accounts,accounts=>{f.C.accounts=accounts;});
        check(f.social().join(',')==='script:mastodon.js','Candidate installation does not force disabled type code');
        check(f.C.accounts.length===2,'Disabled account remains manageable/exportable');
    }],
    ['explicit management may load code without changing the stored policy',async check=>{
        const f=preferenceRestorationFixture();await f.start();await f.startup.ensureAccountTypes(['Bluesky']);
        check(f.social().length===2&&serviceTypeDisabledTypes()[0]==='Bluesky','Loading management code does not re-enable a type');
    }],
    ['unknown account types still obey known disabled settings',async check=>{
        const f=preferenceRestorationFixture();f.records.set('mastodon','test:broken');await f.start();
        check(f.social().join(',')==='script:mastodon.js'&&serviceTypePreferenceSnapshot().phase==='ready','Unreadable account does not discard valid preference policy');
    }],
    ['later read failure replaces ready policy with explicit failure, not defaults',async check=>{
        const f=preferenceRestorationFixture();await f.start();f.behavior.list=async()=>{throw Error('Store offline');};await f.session.restore();await f.startup.ensureGroups();
        check(serviceTypePreferenceSnapshot().phase==='failed'&&serviceTypeDisabledTypes()===null,'A failed refresh is distinct from missing metadata');
        check(!f.social().includes('script:bluesky.js'),'Failure never loads the previously disabled optional group');
    }]
];

// Actual policy/storage workflows with synthetic key, encryption and KV transport.
function servicePreferenceGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return {promise,resolve};}
async function servicePreferenceFlush(){for(let i=0;i<35;i++)await Promise.resolve();}
function servicePreferenceFixture(){
    const rows=new Map(),calls=[],behavior={};let alive=true;
    const recordKey=window.CList.keys.SERVICE_TYPE_PREFERENCES;
    const deps={recordKey,encKey:'captured-key',assert(){if(!alive)throw Error('Original session expired');},
        async get(key){calls.push(['get',key]);if(behavior.get)await behavior.get(key);return rows.has(key)?{key,value:rows.get(key)}:null;},
        async decrypt(key,ciphertext){calls.push(['decrypt',key]);if(behavior.decrypt)await behavior.decrypt();if(!ciphertext.startsWith('cipher:'))throw Error('Decryption failed');return ciphertext.slice(7);},
        async encrypt(key,text){calls.push(['encrypt',key]);if(behavior.encrypt)await behavior.encrypt();return 'cipher:'+text;},
        async add(key,value){calls.push(['add',key]);if(behavior.reject)throw behavior.reject;if(rows.has(key))throw Object.assign(Error('Exists'),{code:'AlreadyExists'});rows.set(key,value);if(behavior.afterWrite)await behavior.afterWrite();},
        async update(key,value){calls.push(['update',key]);if(behavior.reject)throw behavior.reject;if(!rows.has(key))throw Object.assign(Error('Missing'),{code:'NotFound'});rows.set(key,value);if(behavior.afterWrite)await behavior.afterWrite();}};
    return {rows,calls,behavior,deps,recordKey,expire:()=>{alive=false;},
        seed:value=>rows.set(recordKey,'cipher:'+JSON.stringify(value)),
        value:()=>JSON.parse(rows.get(recordKey).slice(7)),writes:()=>calls.filter(call=>call[0]==='add'||call[0]==='update')};
}
const servicePreferenceCases=[
    ['missing metadata preserves legacy enabled behaviour without writes',async check=>{
        const f=servicePreferenceFixture(),snapshot=await readServiceTypePreferences(f.deps);
        check(snapshot.ciphertext===null&&snapshot.preferences.disabledTypes.length===0,'Missing means default enabled');
        check(enabledServiceTypes(['Mastodon','Bluesky','Mastodon'],snapshot.preferences).join(',')==='Mastodon,Bluesky','Configured types deduplicate without changing permissions');
        check(f.writes().length===0&&!f.calls.some(call=>call[0]==='encrypt'),'Read/default does not create metadata');
    }],
    ['policy is detached and preserves unknown IDs and extension fields',async check=>{
        const original={clistServiceTypePreferences:1,disabledTypes:['Future.Service','Bluesky','Bluesky'],extra:{values:[1]}};
        const next=setServiceTypeEnabled(original,'Mastodon',false);next.extra.values.push(2);
        check(original.extra.values.length===1&&original.disabledTypes.length===3,'Input remains unchanged');
        check(next.disabledTypes.join(',')==='Future.Service,Bluesky,Mastodon','Unknown IDs retained and duplicates normalized');
        const enabled=setServiceTypeEnabled(next,'Bluesky',true);
        check(serviceTypeEnabled(enabled,'Bluesky')&&!serviceTypeEnabled(enabled,'Mastodon')&&enabled.disabledTypes.includes('Future.Service'),'One flag changes without rewriting other policies');
        check(setServiceTypeEnabled(enabled,'__proto__',false).disabledTypes.includes('__proto__'),'Arbitrary IDs are data, not object properties');
    }],
    ['malformed and future-version records never become defaults',async check=>{
        for(const value of [null,[],{}, {clistServiceTypePreferences:2,disabledTypes:[]},{clistServiceTypePreferences:1,disabledTypes:[' ']},{clistServiceTypePreferences:1,disabledTypes:[42]}]){
            const f=servicePreferenceFixture();f.seed(value);let error;try{await readServiceTypePreferences(f.deps);}catch(caught){error=caught;}
            check(!!error&&f.writes().length===0,'Bad/future metadata is rejected without repair writes');
        }
    }],
    ['disable creates encrypted metadata; explicit re-enable updates instead of deletes',async check=>{
        const f=servicePreferenceFixture();const first=await writeServiceTypePreference('Bluesky',false,f.deps);
        check(first.status==='accepted'&&f.writes()[0][0]==='add'&&f.value().disabledTypes[0]==='Bluesky','Add-if-absent stores encrypted preference');
        const same=await writeServiceTypePreference('Bluesky',false,f.deps);
        check(same.status==='unchanged'&&f.writes().length===1,'Already-disabled flag causes no write');
        const enabled=await writeServiceTypePreference('Bluesky',true,f.deps);
        check(enabled.status==='accepted'&&f.writes().length===2&&f.writes()[1][0]==='update'&&f.value().disabledTypes.length===0,'Re-enable uses update; record remains portable');
    }],
    ['read, decrypt and encryption errors propagate without resetting metadata',async check=>{
        for(const phase of ['get','decrypt','encrypt']){
            const f=servicePreferenceFixture();if(phase==='decrypt')f.seed(createServiceTypePreferences());f.behavior[phase]=async()=>{throw Error(phase+' unavailable');};
            let error;try{await writeServiceTypePreference('Mastodon',false,f.deps);}catch(caught){error=caught;}
            check(error?.message===phase+' unavailable'&&f.writes().length===0,'Failed '+phase+' never writes defaults');
        }
    }],
    ['latest stored extensions and other disabled types survive changes',async check=>{
        const f=servicePreferenceFixture();f.seed({clistServiceTypePreferences:1,disabledTypes:['Future.Service'],future:{nested:true}});
        await writeServiceTypePreference('Mastodon',false,f.deps);
        check(f.value().future.nested&&f.value().disabledTypes.join(',')==='Future.Service,Mastodon','Change merges into latest decoded record');
    }],
    ['session expiry at asynchronous boundaries prevents dispatch',async check=>{
        for(const phase of ['get','decrypt','encrypt','preflight']){
            const f=servicePreferenceFixture(),gate=servicePreferenceGate();if(phase==='decrypt')f.seed(createServiceTypePreferences());let reads=0;
            if(phase==='preflight')f.behavior.get=async()=>{if(++reads===2)await gate.promise;};else f.behavior[phase]=()=>gate.promise;
            const run=writeServiceTypePreference('Bluesky',false,f.deps).then(()=>null,error=>error);await servicePreferenceFlush();f.expire();gate.resolve();
            check((await run)?.message==='Original session expired'&&f.writes().length===0,'Expired '+phase+' cannot write');
        }
    }],
    ['captured key and storage methods cannot be retargeted during a wait',async check=>{
        const f=servicePreferenceFixture(),gate=servicePreferenceGate();f.behavior.encrypt=()=>gate.promise;
        const run=writeServiceTypePreference('Mastodon',false,f.deps);await servicePreferenceFlush();
        f.deps.recordKey=window.CList.keys.UNRELATED_TEST_RECORD;f.deps.add=async()=>{throw Error('Wrong writer');};f.deps.encKey='new-key';gate.resolve();await run;
        check(f.writes().length===1&&f.rows.has(f.recordKey)&&!f.rows.has(window.CList.keys.UNRELATED_TEST_RECORD),'Original key/writer retained');
        check(f.calls.find(call=>call[0]==='encrypt')[1]==='captured-key','Original encryption key retained');
    }],
    ['observed concurrent changes stop a write without clobbering newer metadata',async check=>{
        const f=servicePreferenceFixture();f.behavior.encrypt=async()=>f.seed({clistServiceTypePreferences:1,disabledTypes:['Bluesky']});
        let error;try{await writeServiceTypePreference('Mastodon',false,f.deps);}catch(caught){error=caught;}
        check(error?.code==='RevisionConflict'&&f.writes().length===0&&f.value().disabledTypes.join(',')==='Bluesky','Preflight detects observed conflict; no automatic retry');
    }],
    ['accepted write remains accepted after the UI/session expires',async check=>{
        const f=servicePreferenceFixture();f.behavior.afterWrite=async()=>f.expire();
        const receipt=await writeServiceTypePreference('Bluesky',false,f.deps);
        check(receipt.status==='accepted'&&f.writes().length===1,'Post-write expiration retains accepted receipt');
    }],
    ['uncertain writes retain a read-only confirmation receipt',async check=>{
        const f=servicePreferenceFixture();f.behavior.afterWrite=async()=>{throw Error('Lost acknowledgement');};let error;
        try{await writeServiceTypePreference('Bluesky',false,f.deps);}catch(caught){error=caught;}
        check(error?.receipt?.status==='uncertain'&&f.writes().length===1,'Uncertainty never automatically repeats write');
        const result=await checkServiceTypePreferenceWrite(error.receipt,f.deps);
        check(result.confirmed&&f.writes().length===1,'Confirmation reads expected ciphertext without writing');
    }],
    ['definite rejection stays distinct from an unconfirmed write',async check=>{
        const f=servicePreferenceFixture();f.behavior.reject=Object.assign(Error('Not allowed'),{code:'NotAuthorized'});let error;
        try{await writeServiceTypePreference('Bluesky',false,f.deps);}catch(caught){error=caught;}
        check(error?.receipt?.status==='rejected'&&!f.rows.has(f.recordKey),'Definite rejection retains data and receipt distinction');
        check(!(await checkServiceTypePreferenceWrite(error.receipt,f.deps)).confirmed&&f.writes().length===1,'Read-only check does not claim or repeat rejected write');
    }]
];

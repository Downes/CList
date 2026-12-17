// Production settings/cache/transfer integration; transport, crypto and UI effects mocked.
const serviceLifecycleCases=[
    ['idle controls cannot migrate to another session, store, mode or adapter',async check=>{
        for(const change of ['token','store','epoch','username','local','adapter']){
            const f=await serviceSettingsFixture(),old=f.button('Mastodon');
            if(change==='token')f.cookies.set('token','replacement');
            if(change==='store')f.C.config.flaskSiteUrl='https://replacement.invalid';
            if(change==='epoch')f.C.state.authEpoch++;
            if(change==='username'){f.C.state.username='bob';f.cookies.set('username','bob');}
            if(change==='local')f.C.isLocalMode=()=>true;
            if(change==='adapter')f.C.storage.kv={...f.C.storage.kv};
            check(old.onclick()===false,'Old '+change+' control is expired');
            await foundationFlush();check(f.writes.length===0,'No write to replacement '+change+' source');f.dispose();
        }
    }],
    ['an earlier session write cannot block or repaint the replacement session',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();f.behavior.write=()=>gate.promise;
        const original=f.click('Mastodon');await foundationFlush();check(f.writes.length===1,'Original write dispatched');
        f.C.state.authEpoch++;f.cookies.set('token','replacement');
        const key=f.C.keys.SERVICE_TYPE_PREFERENCES,records=new Map([[key,'test:'+JSON.stringify(createServiceTypePreferences())]]),writes=[];
        f.C.storage.kv={list:async()=>[...records].map(([key,value])=>({key,value})),
            get:async key=>records.has(key)?{key,value:records.get(key)}:null,
            add:async(key,value)=>{writes.push(key);records.set(key,value);},update:async(key,value)=>{writes.push(key);records.set(key,value);}};
        f.C.accounts=await loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'replacement',encKey:'key'});
        await f.rebuild();check(!f.button('Bluesky').disabled,'New session does not inherit old pending lock');
        await f.click('Bluesky');check(writes.length===1&&serviceTypeDisabledTypes().includes('Bluesky'),'New source saves independently');
        const choices=f.choices.length;gate.resolve();const receipt=await original;
        check(receipt.status==='accepted','Original caller retains accepted receipt');
        check(serviceTypeDisabledTypes().length===1&&serviceTypeDisabledTypes()[0]==='Bluesky','Old completion cannot publish policy into new session');
        check(f.choices.length===choices&&f.button('Bluesky').getAttribute('aria-pressed')==='false','Old completion does not repaint or refresh new source');f.dispose();
    }],
    ['an uncertain receipt is not inherited by a different authenticated scope',async check=>{
        const f=await serviceSettingsFixture();f.behavior.write=async()=>{throw Error('Uncertain');};await f.click('Mastodon');
        check(!!f.button('Check saved change'),'Original receipt retained');
        f.C.state.authEpoch++;f.cookies.set('token','replacement');
        f.C.accounts=await loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'replacement',encKey:'key'});
        await f.rebuild();check(!f.button('Check saved change')&&!f.button('Bluesky').disabled,'Replacement scope has independent controls and no old receipt');
        check(f.writes.length===1,'No uncertain write replay');f.dispose();
    }],
    ['settings changes preserve editor and draft metadata without invoking editor APIs',async check=>{
        const f=await serviceSettingsFixture();let editorCalls=0;
        const draft={body:'Private unfinished text',references:[{url:'https://source.invalid',extension:{keep:true}}],tags:['private']};
        f.C.editors={texteditor:{getContent(){editorCalls++;return draft.body;},setContent(){editorCalls++;}}};
        f.C.state.references=draft.references;f.C.state.writeTags={selected:['private'],input:'unfinished tag'};
        f.C.state.editorSwitching={phase:'ready',editorType:'texteditor'};
        const before=JSON.stringify({draft,references:f.C.state.references,tags:f.C.state.writeTags,editor:f.C.state.editorSwitching});
        await f.click('Mastodon');await f.click('Mastodon');
        check(editorCalls===0,'Settings do not read, mount or replace editors');
        check(before===JSON.stringify({draft,references:f.C.state.references,tags:f.C.state.writeTags,editor:f.C.state.editorSwitching}),'Draft, references, unfinished tag and editor metadata unchanged');
        delete f.C.editors;f.dispose();
    }],
    ['encrypted account bundles carry flags and unknown extensions into a missing destination record',async check=>{
        const f=await serviceSettingsFixture({disabledTypes:['Mastodon','FutureService']});
        const key=f.C.keys.SERVICE_TYPE_PREFERENCES,sourceRecords=new Map(f.records),keys=[];
        const deps={assert(){},auth:async()=> 'hash',digest:async()=> 'digest',now:()=> 'fixture',
            key:async()=> 'destination-key',derive:async()=> 'source-key',
            decrypt:async(key,value)=>{keys.push(['decrypt',key]);return value.slice(5);},
            encrypt:async(key,value)=>{keys.push(['encrypt',key]);return 'test:'+value;}};
        const payload=await prepareAccountExport({username:'alice',list:async()=>[...sourceRecords].map(([key,value])=>({key,value}))},'password',deps);
        check(payload.kv.some(row=>row.key===key)&&payload.kv.some(row=>row.key==='original'),'Bundle includes preference system record and account');
        f.records.clear();
        const source={storeUrl:f.C.config.flaskSiteUrl,list:async()=>[...f.records].map(([key,value])=>({key,value})),
            get:async key=>f.records.has(key)?{key,value:f.records.get(key)}:null,
            add:async(key,value)=>f.records.set(key,value)};
        const plan=await prepareAccountImport(payload,'password',source,deps);await runAccountImport(plan,deps);
        await reconcileAccountRecords(()=>loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'destination-key'}),accounts=>{f.C.accounts=accounts;});
        check(serviceTypeDisabledTypes().includes('Mastodon')&&serviceTypeDisabledTypes().includes('FutureService'),'Imported flags restored through real account loader');
        check(f.saved().future.keep&&f.C.accounts.length===1&&availableServiceAccounts(f.C.accounts).length===0,'Extensions/accounts retained and action choices honor disabled import');
        check(keys.every(([operation,key])=>key===(operation==='encrypt'?'destination-key':'source-key')),'Import uses original and destination key roles');f.dispose();
    }],
    ['account import preserves an existing destination preference instead of overwriting it',async check=>{
        const f=await serviceSettingsFixture({disabledTypes:['Bluesky']}),key=f.C.keys.SERVICE_TYPE_PREFERENCES;
        const payload={clistLocalAccountExport:1,username:'alice',authHashDigest:'digest',kv:[{key,value:'test:'+JSON.stringify({clistServiceTypePreferences:1,disabledTypes:['Mastodon']})}]};
        let writes=0;
        const source={storeUrl:f.C.config.flaskSiteUrl,list:async()=>[...f.records].map(([key,value])=>({key,value})),
            get:async key=>({key,value:f.records.get(key)}),add:async()=>{writes++;}};
        const deps={assert(){},auth:async()=> 'hash',digest:async()=> 'digest',key:async()=> 'destination',derive:async()=> 'source',decrypt:async()=>{throw Error('Existing record must not be decrypted');}};
        const plan=await prepareAccountImport(payload,'password',source,deps);await runAccountImport(plan,deps);
        await loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key'});
        check(plan.steps[0].status==='existing'&&writes===0,'Existing preference is skipped with no overwrite');
        check(serviceTypeDisabledTypes().includes('Bluesky')&&!serviceTypeDisabledTypes().includes('Mastodon'),'Destination policy remains authoritative');f.dispose();
    }],
    ['fresh startup honors transferred disabled flags while management loading stays explicit',async check=>{
        const f=await serviceSettingsFixture({disabledTypes:['Mastodon']}),records=[...f.records];f.dispose();
        const restored=foundationFixture({groups:[
            {id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
            {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
            {id:'runtime',requires:['storage'],scripts:['runtime.js']},
            {id:'mastodon',requires:['runtime'],accountType:'Mastodon',scripts:['mastodon.js']},
        ]});
        restored.records.clear();for(const [key,value] of records)restored.records.set(key,value);
        await restored.start();check(!restored.calls.includes('script:mastodon.js'),'Reload omits disabled service code');
        check(restored.C.accounts.length===1&&!restored.C.serviceAccess.capture('Mastodon').current(),'Account retained without use authorization');
        await restored.startup.ensureAccountTypes(['Mastodon'],()=>true);
        check(restored.calls.includes('script:mastodon.js')&&!restored.C.serviceAccess.capture('Mastodon').current(),'Explicit management may load code without enabling it');
    }],
];

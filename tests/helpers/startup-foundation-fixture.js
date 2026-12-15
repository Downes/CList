// Real startup, group loader, session controller/workflow and account recognition.
// Script delivery, KV, crypto/key import, time, session, views and reload are mocked.
const foundationAccountTypes=window.CList.serviceCatalog.listAccountTypes();
function foundationGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return {promise,resolve};}
async function foundationFlush(){for(let i=0;i<60;i++)await Promise.resolve();}
function foundationFixture({guest=false,local=false,groups=null,earlyAccounts=false}={}) {
    const C=window.CList,calls=[],errors=[],states=[],behavior={},records=new Map();
    let now=Date.now(),runtime=false,storage=false,controls=false,startup,session,retry;
    C.config={flaskSiteUrl:local?'http://local.clist':'https://foundation.invalid'};
    C.state={authEpoch:0,username:'none'};C.accounts=[];C.schemas={};
    C.keys={SERVICE_TYPE_PREFERENCES:'clist:service-type-preferences', ACCESS_TOKEN:'token',USERNAME:'username',TOKEN_EXPIRES:'expires',EDITOR_DRAFT_PREFIX:'draft:',LOGOUT_MESSAGE:'notice'};
    C.serviceCatalog=createServiceCatalog();for(const type of foundationAccountTypes)C.serviceCatalog.registerAccountType(type);
    const cookies=new Map(guest?[]:[['token','token-a'],['username','alice'],['expires',new Date(now+60000).toISOString()]]);
    const store=new Map(guest?[]:[[C.config.flaskSiteUrl+'_alice_encKey','synthetic-key']]);
    records.set('original','test:'+JSON.stringify({type:'Mastodon',title:'Original',extra:false}));
    C.storage={kv:{list:async()=>{
        if(!storage)throw Error('Storage used before foundation');calls.push('read');
        return behavior.list?behavior.list():[...records].map(([key,value])=>({key,value}));
    }}};
    globalThis.getSiteSpecificCookie=(_site,key)=>cookies.get(key)||null;
    globalThis.decryptWithKey=async(_key,value)=>value.slice(5);
    globalThis.parseAccountValue=record=>JSON.parse(record.value);
    const view={
        guest(){C.accounts=[];C.state.username='none';calls.push('guest');startup.sessionKnown();},
        authenticated(){C.state.username=cookies.get('username');calls.push('identity');startup.sessionKnown();},
        accounts(accounts){if(!(earlyAccounts?controls:runtime))throw Error('Account UI before its controls');C.accounts=accounts;calls.push('account-view');},
        failed(message,action){errors.push(message);retry=action;},notice(message){calls.push('notice:'+message);}
    };
    session=createSessionLifecycle({
        keys:C.keys,server:()=>C.config.flaskSiteUrl,local:()=>local,epoch:()=>C.state.authEpoch,now:()=>now,
        cookie:(_site,key)=>cookies.get(key)||null,deleteCookie:(_site,key)=>cookies.delete(key),
        get:key=>store.get(key)||null,set:(key,value)=>store.set(key,value),remove:key=>store.delete(key),listKeys:()=>[...store.keys()],
        getKey:async()=>{if(behavior.key)throw Error('Key import failed');if(behavior.keyPending)await behavior.keyPending;return 'imported-key';},
        captureReconciliation:current=>captureAccountReconciliation(current),reconcile:reconcileAccountRecords,
        prepareAccounts:()=>startup.whenFoundationReady(),prepareAccountView:()=>earlyAccounts?startup.whenAccountViewReady():startup.whenFeaturesReady(),
        disabledTypes:()=>serviceTypeDisabledTypes(),
        accountDiscoverySettled(types,disabled){calls.push('discovery-settled');startup.accountDiscoverySettled(types,disabled);},
        load:input=>loadAccountRecords(input),parse:account=>JSON.parse(account.value),
        reader:()=>0,navigate:async()=>calls.push('navigate'),wait:async()=>{},
        invalidateAuth(){C.state.authEpoch++;},reload:()=>calls.push('reload')
    },view);
    startup=createAppStartup({groups:groups||[
        {id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
        {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
        ...(earlyAccounts?[{id:'account-controls',requires:['storage'],scripts:['account-controls.js']}]:[]),
        {id:'runtime',requires:['storage'],scripts:['runtime.js']}
    ],accountTypes:()=>accountRecordTypes(C.accounts),disabledTypes:()=>serviceTypeDisabledTypes(),state:state=>states.push(state),lock:()=>calls.push('lock'),unlock:()=>calls.push('unlock'),mark(){},
        restoreSession:()=>session.restore(),settleSession:()=>session.whenRestored(),restoreLayout(){},
        paint:async()=>calls.push('paint'),yield:async()=>{},
        signedInGroups:()=>earlyAccounts&&!guest?['account-controls']:[],accountsReady:()=>calls.push('account-controls-ready'),
        loadScript:async url=>{calls.push('script:'+url);if(behavior.script)await behavior.script(url);if(url==='storage.js')storage=true;if(url==='account-controls.js')controls=true;if(url==='runtime.js')runtime=true;},
        complete:()=>calls.push('complete'),callbackError:error=>errors.push(error.message),
        failure(error,action){errors.push(error.message);behavior.scriptRetry=action;}
    });
    C.startup=startup;
    return {C,calls,errors,states,behavior,records,cookies,session,startup,
        start:()=>startup.start(),retryRead:()=>retry(),expire:()=>{now+=120000;}};
}
const foundationCases=[
    ['saved accounts precede a stalled configured service implementation',async check=>{
        const service=foundationGate();
        const f=foundationFixture({earlyAccounts:true,groups:[
            {id:'storage',foundation:true,requires:[],scripts:['storage.js']},
            {id:'account-controls',requires:['storage'],scripts:['account-controls.js']},
            {id:'mastodon',accountType:'Mastodon',requires:['storage'],scripts:['mastodon.js']},
            {id:'runtime',requires:['storage'],scripts:['runtime.js']}
        ]});
        f.behavior.script=url=>url==='mastodon.js'?service.promise:Promise.resolve();
        const run=f.start();await foundationFlush();
        check(f.C.accounts[0]?.key==='original','Saved account list installed during stalled service request');
        check(f.calls.includes('account-controls-ready'),'Account controls ready during service preparation');
        check(f.calls.indexOf('account-view')<f.calls.indexOf('script:mastodon.js'),'Account display precedes service request');
        check(!f.calls.includes('unlock'),'Full readiness still waits service implementation');
        service.resolve();check(await run===true,'Startup completes after service release');
    }],

    ['service-only readiness keeps configured dependencies without unrelated common code',async check=>{
        const plan=createFeaturePlan([
            {id:'base',requires:[],scripts:['base.js']},
            {id:'background',requires:[],scripts:['background.js']},
            {id:'mastodon',accountType:'Mastodon',requires:['base'],scripts:['mastodon.js']},
            {id:'bluesky',accountType:'Bluesky',requires:['base'],scripts:['bluesky.js']}
        ]);
        const selected=plan.forAccountTypes(['Mastodon','Bluesky'],['Bluesky'],{servicesOnly:true});
        check(JSON.stringify(selected.ids)===JSON.stringify(['base','mastodon']),'Dependencies kept, disabled and unrelated roots excluded');
        check(plan.forAccountTypes(null,[],{servicesOnly:true}).scripts.length===3,'Unknown account selection remains conservative');
    }],
    ['already registered controls do not queue behind a pending background download',async check=>{
        const background=foundationGate(),calls=[];
        const loader=createFeatureLoader([{id:'ready',requires:[],scripts:['ready.js']},{id:'background',requires:[],scripts:['background.js']}],{
            loadScript:async url=>{calls.push(url);if(url==='background.js')await background.promise;}
        });
        await loader.loadGroups(['ready']);const pending=loader.loadGroups(['background']);await foundationFlush();
        let ready=false;const cached=loader.loadGroups(['ready']).then(()=>{ready=true;});await foundationFlush();
        check(ready,'Registered controls immediately available');
        background.resolve();await pending;await cached;
        check(calls.filter(url=>url==='ready.js').length===1,'No duplicate registration');
    }],
    ['restored account registry and controls precede stalled background runtime',async check=>{
        for(const local of [false,true]){
            const f=foundationFixture({local,earlyAccounts:true}),runtime=foundationGate();
            f.behavior.script=url=>url==='runtime.js'?runtime.promise:Promise.resolve();
            const run=f.start();await foundationFlush();
            check(f.C.accounts[0]?.key==='original','Validated accounts installed before background completes');
            check(f.calls.indexOf('account-view')<f.calls.indexOf('script:runtime.js'),'Account UI precedes unrelated code');
            check(f.calls.includes('account-controls-ready')&&!f.calls.includes('unlock'),'Account controls ready, other tools locked');
            check(f.C.state.sessionLifecycle.phase==='ready','Captured session restoration settled');
            runtime.resolve();check(await run===true,'Full startup still completes');
        }
    }],
    ['session replacement during early control loading rejects captured accounts',async check=>{
        const f=foundationFixture({earlyAccounts:true}),controls=foundationGate();
        f.behavior.script=url=>url==='account-controls.js'?controls.promise:Promise.resolve();
        const run=f.start();await foundationFlush();f.cookies.set('token','replacement');controls.resolve();await run;
        check(f.C.accounts.length===0&&!f.calls.includes('account-view'),'Old account data not installed');
    }],
    ['shell and foundation do not wait for key validation or claim signed-in UI',async check=>{
        for(const local of [false,true]){
            const f=foundationFixture({local}),key=foundationGate();f.behavior.keyPending=key.promise;
            const run=f.start();await foundationFlush();
            check(f.states.some(state=>state.phase==='shell-ready')&&f.calls.includes('paint'),'Shell ready and paint during stalled key');
            check(f.calls.includes('script:storage.js'),'Foundation downloaded despite stalled key');
            check(!f.calls.includes('identity')&&!f.calls.includes('account-view')&&!f.calls.includes('unlock'),'No authentication/account/UI claim from local hint');
            key.resolve();check(await run===true&&f.calls.includes('unlock'),'Validation and account discovery still complete normally');
        }
    }],
    ['captured accounts are read after foundation and before service code',async check=>{
        for(const local of [false,true]){
            const f=foundationFixture({local});check(await f.start()===true,'Startup completes');
            check(f.calls.indexOf('paint')<f.calls.indexOf('script:catalog.js'),'Shell paints first');
            check(f.calls.indexOf('script:storage.js')<f.calls.indexOf('read')&&f.calls.indexOf('read')<f.calls.indexOf('script:runtime.js'),'Account read between foundation and runtime');
            check(f.calls.indexOf('script:runtime.js')<f.calls.indexOf('account-view')&&f.calls.indexOf('account-view')<f.calls.indexOf('unlock'),'Account UI then unlock after runtime');
            check(f.C.schemas.Mastodon===undefined&&JSON.parse(f.C.accounts[0].value).extra===false,'Catalogue recognition and extensions work without service schema');
        }
    }],
    ['guest and key failure settle discovery instead of stranding startup',async check=>{
        for(const mode of ['guest','key']){
            const f=foundationFixture({guest:mode==='guest'});if(mode==='key')f.behavior.key=true;
            check(await f.start()===true,'Runtime can complete after '+mode);
            check(!f.calls.includes('read')&&f.C.accounts.length===0,'No invalid account read/install');
            check(f.calls.includes('script:runtime.js')&&f.calls.includes('unlock'),'Runtime and UI readiness settle');
        }
    }],
    ['account failure remains visible and explicit read retry does not replay scripts',async check=>{
        const f=foundationFixture();f.behavior.list=async()=>{throw Error('Account read offline');};
        await f.start();const scripts=f.calls.filter(call=>call.startsWith('script:')).length;
        check(f.errors.includes('Account read offline')&&f.C.state.username==='alice','Visible read failure preserves valid identity');
        delete f.behavior.list;await f.retryRead();
        check(f.C.accounts[0].key==='original'&&f.calls.filter(call=>call.startsWith('script:')).length===scripts,'Read-only retry installs account without redelivery');
    }],
    ['account data stays private until runtime registration finishes',async check=>{
        const f=foundationFixture(),runtime=foundationGate();f.behavior.script=url=>url==='runtime.js'?runtime.promise:Promise.resolve();
        const run=f.start();await foundationFlush();
        check(f.calls.includes('read')&&!f.calls.includes('account-view')&&f.C.accounts.length===0,'Read snapshot withheld from account view');
        check(!f.calls.includes('unlock'),'Controls remain gated');runtime.resolve();await run;
        check(f.C.accounts[0].key==='original','Owned account snapshot published after runtime');
    }],
    ['runtime download retry retains the original discovery without rereading or replaying foundation',async check=>{
        const f=foundationFixture();let fail=true;
        f.behavior.script=async url=>{if(url==='runtime.js'&&fail)throw Error('Runtime download failed');};
        check(await f.start()===false&&f.calls.includes('read')&&f.C.accounts.length===0,'Early discovery retained privately after runtime failure');
        fail=false;await f.behavior.scriptRetry();
        check(f.calls.filter(call=>call==='read').length===1&&f.calls.filter(call=>call==='script:catalog.js').length===1,'No repeated read or accepted foundation script');
        check(f.C.accounts[0].key==='original'&&f.calls.includes('unlock'),'Retry completes guarded presentation');
    }],
    ['foundation download retry does not read accounts before the dependency is ready',async check=>{
        const f=foundationFixture();let fail=true;
        f.behavior.script=async url=>{if(url==='storage.js'&&fail)throw Error('Foundation download failed');};
        check(await f.start()===false&&!f.calls.includes('read'),'Failed foundation cannot expose account reads');
        fail=false;await f.behavior.scriptRetry();
        check(f.calls.filter(call=>call==='script:catalog.js').length===1&&f.calls.filter(call=>call==='read').length===1,'Retry preserves accepted scripts and reads once');
    }],
    ['session expiry during foundation prevents the captured account read',async check=>{
        const f=foundationFixture(),foundation=foundationGate();f.behavior.script=url=>url==='storage.js'?foundation.promise:Promise.resolve();
        const run=f.start();await foundationFlush();f.expire();foundation.resolve();await run;
        check(!f.calls.includes('read')&&!f.calls.includes('account-view'),'Expired capture cannot read/install');
        check(f.C.state.username==='none'&&f.calls.includes('unlock'),'Guest/failure settlement does not deadlock tools');
    }],
    ['changed session during runtime wait cannot install an earlier snapshot',async check=>{
        const f=foundationFixture(),runtime=foundationGate();f.behavior.script=url=>url==='runtime.js'?runtime.promise:Promise.resolve();
        const run=f.start();await foundationFlush();f.cookies.set('token','token-b');runtime.resolve();await run;
        check(!f.calls.includes('account-view')&&f.C.accounts.length===0,'Old account snapshot rejected');
        check(f.calls.includes('unlock'),'Cancelled discovery still settles startup');
    }],
    ['superseding restoration must finish before startup unlocks',async check=>{
        const f=foundationFixture(),runtime=foundationGate(),newRead=foundationGate();
        f.behavior.script=url=>url==='runtime.js'?runtime.promise:Promise.resolve();
        const run=f.start();await foundationFlush();f.cookies.set('token','token-b');
        f.behavior.list=()=>newRead.promise;const newer=f.session.restore();await foundationFlush();
        runtime.resolve();await foundationFlush();
        check(!f.calls.includes('unlock')&&f.C.accounts.length===0,'Stale initial completion cannot unlock ahead of latest restore');
        newRead.resolve([{key:'newer',value:'test:'+JSON.stringify({type:'Bluesky',title:'New'})}]);
        await newer;await run;
        check(f.C.accounts[0].key==='newer'&&f.calls.filter(call=>call==='account-view').length===1,'Only latest restoration publishes');
    }],
    ['superseded unresolved reads do not block the latest session',async check=>{
        const f=foundationFixture(),oldRead=foundationGate();f.behavior.list=()=>oldRead.promise;
        const run=f.start();await foundationFlush();f.cookies.set('token','token-b');
        f.behavior.list=async()=>[{key:'newer',value:'test:'+JSON.stringify({type:'Bluesky'})}];
        await f.session.restore();await run;
        check(f.calls.includes('unlock'),'Latest restore unlocks without the obsolete read returning');
        check(f.C.accounts[0].key==='newer','Only latest accounts installed');
    }],
    ['logout during account discovery invalidates late publication and completes the loading gate',async check=>{
        const f=foundationFixture(),read=foundationGate();f.behavior.list=()=>read.promise;
        const run=f.start();await foundationFlush();f.session.logout({preserveDrafts:true});
        read.resolve([{key:'late',value:'test:'+JSON.stringify({type:'Mastodon'})}]);await run;
        check(f.calls.includes('reload')&&f.C.accounts.length===0&&!f.calls.includes('account-view'),'Late data cannot undo logout');
        check(f.calls.includes('script:runtime.js'),'Cancelled discovery does not strand loader');
    }]
];

foundationCases.push(['production account prerequisites exclude deferred tools but keep explicit dependencies',async check=>{
 const plan=createFeaturePlan(foundationProductionGroups);
 const early=plan.resolve(['account-management']);
 check(plan.foundation.scripts.length===8,'Eight catalog/storage foundation scripts');
 check(early.scripts.length===11,'Account-management closure has eleven feature scripts');
 for(const group of ['external-libraries','account-transfer','references']){
  const files=plan.resolve([group]).scripts;
  check(files.every(url=>!early.scripts.includes(url)),'Accounts do not require '+group);
 }
 const editor=plan.resolve(['editor-framework']);
 check(plan.resolve(['references']).scripts.every(url=>editor.scripts.includes(url)),'Explicit editor dependency still prepares references');
}]);

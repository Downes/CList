// Real startup, group loader, session controller/workflow and account recognition.
// Script delivery, KV, crypto/key import, time, session, views and reload are mocked.
const foundationAccountTypes=window.CList.serviceCatalog.listAccountTypes();
function foundationGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return {promise,resolve};}
async function foundationFlush(){for(let i=0;i<60;i++)await Promise.resolve();}
function foundationFixture({guest=false,local=false,groups=null}={}) {
    const C=window.CList,calls=[],errors=[],states=[],behavior={},records=new Map();
    let now=Date.now(),runtime=false,storage=false,startup,session,retry;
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
        accounts(accounts){if(!runtime)throw Error('Account UI before runtime');C.accounts=accounts;calls.push('account-view');},
        failed(message,action){errors.push(message);retry=action;},notice(message){calls.push('notice:'+message);}
    };
    session=createSessionLifecycle({
        keys:C.keys,server:()=>C.config.flaskSiteUrl,local:()=>local,epoch:()=>C.state.authEpoch,now:()=>now,
        cookie:(_site,key)=>cookies.get(key)||null,deleteCookie:(_site,key)=>cookies.delete(key),
        get:key=>store.get(key)||null,set:(key,value)=>store.set(key,value),remove:key=>store.delete(key),listKeys:()=>[...store.keys()],
        getKey:async()=>{if(behavior.key)throw Error('Key import failed');return 'imported-key';},
        captureReconciliation:current=>captureAccountReconciliation(current),reconcile:reconcileAccountRecords,
        prepareAccounts:()=>startup.whenFoundationReady(),prepareAccountView:()=>startup.whenFeaturesReady(),
        disabledTypes:()=>serviceTypeDisabledTypes(),
        accountDiscoverySettled(types,disabled){calls.push('discovery-settled');startup.accountDiscoverySettled(types,disabled);},
        load:input=>loadAccountRecords(input),parse:account=>JSON.parse(account.value),
        reader:()=>0,navigate:async()=>calls.push('navigate'),wait:async()=>{},
        invalidateAuth(){C.state.authEpoch++;},reload:()=>calls.push('reload')
    },view);
    startup=createAppStartup({groups:groups||[
        {id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
        {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
        {id:'runtime',requires:['storage'],scripts:['runtime.js']}
    ],accountTypes:()=>accountRecordTypes(C.accounts),disabledTypes:()=>serviceTypeDisabledTypes(),state:state=>states.push(state),lock:()=>calls.push('lock'),unlock:()=>calls.push('unlock'),mark(){},
        restoreSession:()=>session.restore(),settleSession:()=>session.whenRestored(),restoreLayout(){},
        paint:async()=>calls.push('paint'),yield:async()=>{},
        loadScript:async url=>{calls.push('script:'+url);if(behavior.script)await behavior.script(url);if(url==='storage.js')storage=true;if(url==='runtime.js')runtime=true;},
        complete:()=>calls.push('complete'),callbackError:error=>errors.push(error.message),
        failure(error,action){errors.push(error.message);behavior.scriptRetry=action;}
    });
    C.startup=startup;
    return {C,calls,errors,states,behavior,records,cookies,session,startup,
        start:()=>startup.start(),retryRead:()=>retry(),expire:()=>{now+=120000;}};
}
const foundationCases=[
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

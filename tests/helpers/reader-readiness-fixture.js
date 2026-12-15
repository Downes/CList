// Real startup/group/session/reader controllers; all transport and views are mocked.
async function readerReadinessFixture() {
    const f=foundationFixture();await f.start();
    f.C.readers={};const events=[],errors=[];
    f.C.ui.reader={begin:()=>events.push('begin'),reset:()=>events.push('reset'),
        complete:()=>events.push('complete'),clearStatus(){},busy(){},
        failed:error=>errors.push(error.message),invalidAccount:()=>errors.push('invalid'),unsupported:()=>errors.push('unsupported')};
    globalThis.parseAccountValue=record=>JSON.parse(record.value);
    f.C.accounts=['a','b'].map(key=>({key,value:JSON.stringify({type:'Mastodon',permissions:'r',title:key})}));
    invalidateReader();
    return {...f,events,readerErrors:errors};
}
const readerReadinessCases=[
    ['readiness waits for registration and never replays accepted scripts',async check=>{
        const f=foundationFixture(),gate=foundationGate();f.behavior.script=url=>url==='runtime.js'?gate.promise:Promise.resolve();
        let ready=false;const pending=f.startup.ensureGroups(['runtime']).then(value=>{ready=value;});
        const start=f.start();await foundationFlush();check(!ready,'Not ready before runtime');
        gate.resolve();await start;await pending;
        check(ready,'Ready after registration');await Promise.all([f.startup.ensureGroups(['runtime']),f.startup.ensureGroups(null)]);
        check(f.calls.filter(call=>call==='script:runtime.js').length===1,'Shared loader skips accepted files');
        check(await f.startup.ensureGroups(['unknown'],()=>false)===false,'Cancelled request does not load');
        let error;try{await f.startup.ensureGroups(['unknown']);}catch(caught){error=caught;}
        check(!!error,'Unknown group rejected');
    }],
    ['startup failure rejects readiness and explicit retry recovers',async check=>{
        const f=foundationFixture();let fail=true;
        f.behavior.script=async url=>{if(url==='runtime.js'&&fail)throw Error('download failed');};
        const result=f.startup.ensureGroups(null).then(()=>null,error=>error);
        await f.start();check((await result)?.message==='download failed','Pending caller sees failure');
        let rejected=false;try{await f.startup.ensureGroups(null);}catch{rejected=true;}
        check(rejected,'New caller sees retained failure');fail=false;await f.startup.retry();
        check(await f.startup.ensureGroups(null)===true,'Explicit startup retry recovers');
    }],
    ['reader resolves its handler after readiness against the captured account',async check=>{
        const f=await readerReadinessFixture(),gate=foundationGate();let calls=0;
        f.C.startup={ensureGroups:()=>gate.promise};const run=switchReaderAccount('a');
        check(f.C.state.reader.status==='loading','Pending reader exposes loading state');
        f.C.readers.Mastodon={feedFunctions:{Timeline(){}},initialize:async(account,context)=>{calls++;check(account.title==='a'&&context.feedName==='Timeline','Captured account and resolved feed');}};
        check(calls===0,'No dispatch before readiness');gate.resolve(true);await run;
        check(calls===1&&f.C.state.reader.status==='ready','Handler initialized once');
    }],
    ['new selection invalidates an earlier code wait',async check=>{
        const f=await readerReadinessFixture(),gates=[foundationGate(),foundationGate()],calls=[];let index=0;
        f.C.startup={ensureGroups:()=>gates[index++].promise};
        f.C.readers.Mastodon={feedFunctions:{Timeline(){}},initialize:async account=>calls.push(account.title)};
        const a=switchReaderAccount('a'),b=switchReaderAccount('b');gates[1].resolve(true);await b;gates[0].resolve(true);await a;
        check(calls.join(',')==='b','Only latest selection dispatches');
        check(f.C.state.reader.accountKey==='b'&&f.readerErrors.length===0,'Late completion cannot change latest reader');
    }],
    ['session, account replacement and navigation reject pending dispatch',async check=>{
        for(const change of ['token','account','navigation']){
            const f=await readerReadinessFixture(),gate=foundationGate();let calls=0;
            f.C.startup={ensureGroups:()=>gate.promise};f.C.readers.Mastodon={initialize:async()=>calls++,feedFunctions:{}};
            const run=switchReaderAccount('a');
            if(change==='token')f.cookies.set('token','changed');
            if(change==='account')f.C.accounts[0]={key:'a',value:JSON.stringify({type:'Mastodon',permissions:'r',title:'changed'})};
            if(change==='navigation')invalidateReader('public');
            gate.resolve(true);await run;
            check(calls===0&&f.readerErrors.length===0,'Stale '+change+' does not dispatch or show old error');
        }
    }],
    ['current load errors are visible and old errors are suppressed',async check=>{
        const f=await readerReadinessFixture();let reject;
        f.C.startup={ensureGroups:()=>new Promise((_,fail)=>{reject=fail;})};
        const run=switchReaderAccount('a');reject(Error('code unavailable'));await run;
        check(f.readerErrors.join(',')==='code unavailable'&&f.C.state.reader.status==='failed','Current failure uses reader view');
        const old=switchReaderAccount('b');invalidateReader();reject(Error('old failure'));await old;
        check(f.readerErrors.length===1,'Old failure suppressed');
    }],
    ['readiness does not substitute an unsupported handler',async check=>{
        const f=await readerReadinessFixture();f.C.startup={ensureGroups:async()=>true};await switchReaderAccount('a');
        check(f.readerErrors[0]?.includes('Unsupported reader account type'),'Missing handler remains visible after readiness');
    }]
];
readerReadinessCases.push(
    ['disabled reader dispatch never loads code or calls a handler', async check => {
        const f = await readerReadinessFixture(); let loads = 0, calls = 0;
        f.records.set(f.C.keys.SERVICE_TYPE_PREFERENCES, 'test:' + JSON.stringify({clistServiceTypePreferences:1,disabledTypes:['Mastodon']}));
        await loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key'});
        f.C.startup = {ensureGroups:async()=>{loads++;return true;}};
        f.C.readers.Mastodon = {initialize:async()=>calls++};
        await switchReaderAccount('a');
        check(loads === 0 && calls === 0, 'Disabled selection stops before readiness and dispatch');
        check(f.readerErrors[0]?.includes('disabled'), 'Blocked selection has visible feedback');
        check(f.C.accounts.length === 2, 'Disabled accounts remain available for management');
    }],
    ['reader waits expire permanently across disable and re-enable', async check => {
        const f = await readerReadinessFixture(), gate = foundationGate(); let calls = 0;
        f.C.startup = {ensureGroups:()=>gate.promise};
        f.C.readers.Mastodon = {feedFunctions:{},initialize:async()=>calls++};
        const run = switchReaderAccount('a');
        for (const disabledTypes of [['Mastodon'], []]) {
            f.records.set(f.C.keys.SERVICE_TYPE_PREFERENCES,'test:'+JSON.stringify({clistServiceTypePreferences:1,disabledTypes}));
            await loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key'});
        }
        gate.resolve(true); await run;
        check(calls === 0, 'Old wait cannot revive after re-enable');
        check(f.readerErrors.length === 0, 'Expired operation does not report an old error');
        await switchReaderAccount('a');
        check(calls === 1, 'New explicit selection works after re-enable');
    }],
    ['policy guards distinguish unrelated types and unavailable metadata', async check => {
        let snapshot = {phase:'ready',preferences:createServiceTypePreferences()}, owned = true;
        const access = createServiceAccessController({policy:()=>snapshot,captureOwner:()=>()=>owned,types:['Mastodon','Bluesky']});
        const mastodon = access.capture('Mastodon'), bluesky = access.capture('Bluesky');
        snapshot.preferences = setServiceTypeEnabled(snapshot.preferences,'Mastodon',false); access.refresh();
        check(!mastodon.current() && bluesky.current(), 'Disabling one type leaves the other operation valid');
        snapshot.preferences = setServiceTypeEnabled(snapshot.preferences,'Mastodon',true); access.refresh();
        check(!mastodon.current() && access.capture('Mastodon').current(), 'Only a fresh operation is authorized');
        snapshot = {phase:'failed',preferences:null}; access.refresh();
        check(!bluesky.current() && !access.capture('Mastodon').current(), 'Failed preferences never grant access');
        check(access.capture('LocalRSS').current(), 'Unaudited service remains outside this pilot');
        snapshot = {phase:'ready',preferences:createServiceTypePreferences()}; access.refresh();
        const next = access.capture('Bluesky'); owned = false;
        check(!next.current(), 'Captured session ownership gates service use');
        let error; try { next.assert(); } catch (caught) { error = caught; }
        check(error?.code === 'ServiceUseExpired', 'Caller receives a definite pre-dispatch failure');
    }]
);

readerReadinessCases.push(['restored Read menu opens before unrelated runtime; tool selection keeps full barrier',async check=>{
 const gate=foundationGate(),f=foundationFixture({earlyAccounts:true,groups:[
  {id:'storage',foundation:true,requires:[],scripts:['storage.js']},
  {id:'account-controls',requires:['storage'],scripts:['account-controls.js']},
  {id:'reader-menus',requires:['storage'],scripts:[]},
  {id:'runtime',requires:['storage'],scripts:['runtime.js']}
 ]});
 let rendered=null,actions=null,opened=0,annotations=0;
 f.behavior.script=url=>url==='runtime.js'?gate.promise:Promise.resolve();
 f.C.ui.reader={open(){opened++;},accounts(rows,callbacks){rendered=rows;actions=callbacks;},reset(){},failed:error=>f.errors.push(error.message),accountsFailed:error=>f.errors.push(error.message)};
 globalThis.isRegistered=()=>true;globalThis.ensureAccountsLoaded=async()=>f.C.accounts;
 window.showAnnotations=()=>{annotations++;};
 const starting=f.start();await foundationFlush();
 check(f.C.state.sessionLifecycle.phase==='ready','Captured account restoration ready');
 check(await f.startup.runAction(()=>playRead(),()=>true,{groups:['reader-menus']})===true,'Explicit Read-menu action completes before full runtime');
 check(opened===1&&rendered?.some(row=>row.key==='original'),'Saved readable-account choices displayed');
 check(f.startup.phase()!=='ready','Unrelated runtime remains pending');
 const selected=actions.onAnnotations();await foundationFlush();
 check(annotations===0,'Annotation action cannot execute before its full prerequisites');
 gate.resolve();await starting;await selected;
 check(annotations===1&&f.errors.length===0,'Selection executes once after readiness');
}]);

for(const [type,group] of [['Mastodon','mastodon-core'],['Bluesky','bluesky']])readerReadinessCases.push(['audited '+type+' initializes while unrelated runtime remains pending',async check=>{
 const gate=foundationGate(),f=foundationFixture({earlyAccounts:true,groups:[
  {id:'storage',foundation:true,requires:[],scripts:['storage.js']},
  {id:'account-controls',requires:['storage'],scripts:['account-controls.js']},
  {id:group,accountType:type,requires:['storage'],scripts:[]},
  {id:'runtime',requires:['storage'],scripts:['runtime.js']}
 ]});
 f.records.set('original','test:'+JSON.stringify({type,title:'Original',permissions:'r'}));
 f.behavior.script=url=>url==='runtime.js'?gate.promise:Promise.resolve();let initialized=0;
 f.C.ui.reader={begin(){},reset(){},complete(){},clearStatus(){},busy(){},failed:error=>f.errors.push(error.message),invalidAccount:()=>f.errors.push('invalid'),unsupported:()=>f.errors.push('unsupported')};
 f.C.readers={[type]:{initialize:async(account,context)=>{if(context.isCurrent()&&account.title==='Original')initialized++;},feedFunctions:{Following(){}}}};
 const starting=f.start();await foundationFlush();
 check(f.C.state.sessionLifecycle.phase==='ready','Saved session restored');
 await switchReaderAccount('original');
 check(initialized===1&&f.C.state.reader.status==='ready','Captured reader initializes before unrelated runtime');
 check(f.startup.phase()!=='ready','Full runtime remains pending');
 gate.resolve();await starting;check(f.errors.length===0,'Background completion leaves reader error-free');
}]);

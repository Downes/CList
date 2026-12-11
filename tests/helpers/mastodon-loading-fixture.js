// Actual startup, session, catalogue and loader; script delivery/credentials mocked.
function mastodonPilotFixture({mastodon=false,guest=false}={}){
    const groups=[{id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
        {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
        {id:'runtime',requires:['storage'],scripts:['runtime.js']},
        {id:'mastodon-core',accountType:'Mastodon',requires:['runtime'],scripts:['mastodon-core.js']},
        {id:'mastodon-setup',accountType:'Mastodon',requires:['mastodon-core'],scripts:['mastodon-setup.js']}];
    const f=foundationFixture({guest,groups});f.records.clear();
    if(!guest)f.records.set('account','test:'+JSON.stringify({type:mastodon?'Mastodon':'Bluesky',title:'Account'}));
    const delivered=()=>f.calls.filter(call=>call.startsWith('script:mastodon'));
    return {...f,delivered};
}
const mastodonLoadingCases=[
    ['guest and non-Mastodon startup omit both groups across ordinary readiness',async check=>{
        for(const guest of [false,true]){
            const f=mastodonPilotFixture({guest});check(await f.start()===true,'Startup completes');
            check(f.delivered().length===0,'Mastodon omitted for '+(guest?'guest':'other account'));
            await f.startup.ensureGroups();check(f.delivered().length===0,'Default readiness does not undo omission');
        }
    }],
    ['configured Mastodon accounts select both groups exactly once',async check=>{
        const f=mastodonPilotFixture({mastodon:true});f.records.set('second','test:'+JSON.stringify({type:'Mastodon',title:'Second'}));
        await f.start();check(f.delivered().join(',')==='script:mastodon-core.js,script:mastodon-setup.js','Core precedes setup');
        await Promise.all([f.startup.ensureAccountTypes(['Mastodon']),f.startup.ensureAccountTypes(['Mastodon'])]);
        check(f.delivered().length===2,'Multiple accounts/callers share code');
    }],
    ['unknown or partially unreadable discovery stays conservative',async check=>{
        for(const mode of ['failure','corrupt']){
            const f=mastodonPilotFixture();
            if(mode==='failure')f.behavior.list=async()=>{throw Error('read offline');};
            else f.records.set('corrupt','test:broken');
            await f.start();check(f.delivered().length===(mode==='failure'?0:2),'Unknown '+mode+' retains conservative preference policy');
        }
    }],
    ['candidate reconciliation loads Mastodon before installing its first account',async check=>{
        const f=mastodonPilotFixture();await f.start();const candidate=[{key:'first',value:JSON.stringify({type:'Mastodon',permissions:'rw'})}];
        let installed=false;await reconcileAccountRecords(async()=>candidate,accounts=>{
            check(f.delivered().length===2,'Registration ready before installation');f.C.accounts=accounts;installed=true;
        });check(installed,'New account installed');
    }],
    ['explicit first-account setup loads omitted code and rejects stale callers',async check=>{
        const f=mastodonPilotFixture();await f.start();
        check(await f.startup.ensureAccountTypes(['Mastodon'],()=>false)===false&&f.delivered().length===0,'Expired action loads nothing');
        check(await f.startup.ensureAccountTypes(['Mastodon'])===true&&f.delivered().length===2,'Explicit setup obtains complete group pair');
        await f.startup.ensureGroups();check(f.delivered().length===2,'Accepted scripts are retained, never unloaded/replayed');
    }],
    ['optional download failure permits unrelated readiness and explicit retry',async check=>{
        const f=mastodonPilotFixture();await f.start();let fail=true;
        f.behavior.script=async url=>{if(url==='mastodon-setup.js'&&fail)throw Error('download failed');};
        let error;try{await f.startup.ensureAccountTypes(['Mastodon']);}catch(caught){error=caught;}
        check(error?.message==='download failed'&&f.startup.phase()==='ready','Optional failure does not fail startup');
        check(await f.startup.ensureGroups()===true,'Unrelated groups remain usable');
        fail=false;await f.startup.ensureAccountTypes(['Mastodon']);
        check(f.calls.filter(call=>call==='script:mastodon-core.js').length===1&&f.calls.filter(call=>call==='script:mastodon-setup.js').length===2,'Retry skips accepted core');
    }],
    ['validated OAuth callback loads the provider before late handler lookup',async check=>{
        const f=mastodonPilotFixture();await f.start();let result=JSON.stringify({providerType:'Mastodon',flowState:'state',issuer:'bound'}),flow=JSON.stringify({phase:'exchanged',providerType:'Mastodon',issuer:'bound',createdAt:1000}),dispatched=0;
        const controller=createOAuthCallbackController({readResult:()=>result,removeResult:()=>{result=null;},readFlow:()=>flow,removeFlow:()=>{flow=null;},
            capture:()=>true,current:()=>true,issuer:async()=> 'bound',now:()=>1000,log(){},
            prepare:(current,type)=>f.startup.ensureAccountTypes([type],current)}, {failure:error=>{throw error;}});
        f.behavior.script=async url=>{if(url==='mastodon-core.js')controller.register('Mastodon',async()=>{dispatched++;});};
        check((await controller.pickup()).status==='dispatched'&&dispatched===1&&f.delivered().length===2,'First-account callback resolves registered provider');
        check(!result&&!flow,'One-shot result/receipt consumption retained');
    }],
    ['Add Account chooses Mastodon before resolving its previously absent factory',async check=>{
        const f=mastodonPilotFixture();await f.start();const panel=await accountReadinessFixture();panel.C.startup=f.startup;
        await panel.add();check(f.delivered().length===0,'Type picker alone does not request Mastodon');
        f.behavior.script=async url=>{if(url==='mastodon-setup.js')panel.C.accountFlows.Mastodon=()=>({open(){panel.hooks.push('open');}});};
        const button=Array.from(panel.root.querySelectorAll('.account-button')).find(node=>node.textContent.endsWith('Mastodon'));
        await accountReadyClick(button);check(panel.hooks.join(',')==='open'&&f.delivered().length===2,'Explicit choice loads code then invokes factory');panel.close();
    }],
    ['Save preparation requests its captured new account type before hooks',async check=>{
        const f=mastodonPilotFixture();await f.start();f.C.accountHooks={};let prepared=0,writes=0;
        globalThis.encryptWithKey=async(_key,json)=>json;
        f.behavior.script=async url=>{if(url==='mastodon-setup.js')f.C.accountHooks.Mastodon={prepareSave:async data=>{prepared++;return {...data,normalized:true};}};};
        const saved=await saveAccount({key:'new',data:{type:'Mastodon',title:'New'}},{storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key',put:async()=>{writes++;}});
        check(prepared===1&&writes===1&&saved.data.normalized===true,'New type resolves its hook before one write');
        check(f.delivered().length===2&&parseAccountValue(f.C.accounts[0]).type==='Bluesky','Code loading does not install accounts itself');
    }],
    ['manifest policy rejects malformed account metadata without effects',async check=>{
        let error;try{createFeaturePlan([{id:'bad',requires:[],scripts:['bad.js'],accountType:42}]);}catch(caught){error=caught;}
        check(!!error?.reloadRequired,'Invalid trusted policy metadata rejected');
    }]
];

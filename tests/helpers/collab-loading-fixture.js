function collabLoadingFixture(types=[],guest=false) { return accountLoadingFixture('Collab',types,guest); }
const collabLoadingCases=[
    ['startup selection uses configured types and shares duplicate account code',async check=>{
        for(const types of [[],['Mastodon'],['Collab'],['Collab','Collab'],['Collab','Bluesky']]){
            const f=collabLoadingFixture(types);check(await f.start()===true,'Startup completes');
            check(f.loads().length===(types.includes('Collab')?1:0),'Collab follows configured types');
            await Promise.all([f.startup.ensureGroups(),f.startup.ensureGroups()]);
            check(f.loads().length===(types.includes('Collab')?1:0),'Ordinary readiness remains load-once');
        }
    }],
    ['guest and failed discovery omit unneeded optional code',async check=>{
        const guest=collabLoadingFixture([],true);await guest.start();check(guest.loads().length===0,'Guest omits Collab');
        const failed=collabLoadingFixture();failed.behavior.list=async()=>{throw Error('Offline');};await failed.start();
        check(failed.loads().length===0&&failed.errors.length>0,'Failed preference read does not enable optional defaults');
    }],
    ['candidate reconciliation prepares Collab before installation',async check=>{
        const f=collabLoadingFixture();await f.start();
        const rows=[{key:'new',value:JSON.stringify({type:'Collab',permissions:'rw',channel:'captured'})}];
        await reconcileAccountRecords(async()=>rows,accounts=>{check(f.loads().length===1,'Code ready before candidate install');f.C.accounts=accounts;});
        check(f.C.accounts[0].key==='new','Candidate installed');
    }],
    ['first-account picker loads the existing custom flow only when selected',async check=>{
        const f=collabLoadingFixture();await f.start();const errors=[],opened=[];
        globalThis.getEncKey=async()=> 'key';globalThis.showErrorModal=message=>errors.push(message);
        globalThis.showStatusMessage=()=>{};globalThis.showServiceError=(_container,_title,message)=>errors.push(message);
        globalThis.populatePostOptions=()=>{};globalThis.populateReadAccountList=()=>{};globalThis.updateUIVisibility=()=>{};
        const root=kvstoreAccountsPanel();document.body.appendChild(root);await foundationFlush();
        await root.querySelector('#add-account-btn').onclick();
        const button=Array.from(root.querySelectorAll('.account-button')).find(node=>node.textContent.endsWith('Collab'));
        check(!!button&&f.loads().length===0,'Unloaded Collab remains discoverable');
        f.behavior.script=async url=>{if(url==='collab.js')f.C.accountFlows.Collab=context=>({open(){opened.push(context);}});};
        await button.onclick();check(f.loads().length===1&&opened.length===1&&errors.length===0,'Shared readiness opens registered custom flow');
        check(typeof opened[0].reloadAccounts==='function','Existing captured flow context is reused');root.remove();
    }],
    ['optional download failure is isolated and explicit retry remains load-once',async check=>{
        const f=collabLoadingFixture();await f.start();let fail=true,error;
        f.behavior.script=async url=>{if(url==='collab.js'&&fail)throw Error('Collab download failed');};
        try{await f.startup.ensureAccountTypes(['Collab']);}catch(caught){error=caught;}
        check(error?.message==='Collab download failed'&&f.startup.phase()==='ready','Optional failure leaves startup ready');
        check(await f.startup.ensureGroups()===true,'Unrelated common tools remain ready');
        fail=false;await f.startup.ensureAccountTypes(['Collab']);await f.startup.ensureAccountTypes(['Collab']);
        check(f.loads().length===2&&!f.calls.includes('script:bluesky.js'),'Only failed file retried, no unrelated service');
    }],
    ['retired explicit requests cannot load Collab',async check=>{
        const f=collabLoadingFixture();await f.start();
        check(await f.startup.ensureAccountTypes(['Collab'],()=>false)===false&&f.loads().length===0,'Retired request does not load');
    }],
];

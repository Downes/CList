function annotateLoadingFixture(types=[],guest=false) { return accountLoadingFixture('Annotate',types,guest); }
const annotateLoadingCases=[
    ['startup selection uses configured types and shares duplicate account code',async check=>{
        for(const types of [[],['Mastodon'],['Annotate'],['Annotate','Annotate'],['Annotate','Bluesky']]){
            const f=annotateLoadingFixture(types);check(await f.start()===true,'Startup completes');
            check(f.loads().length===(types.includes('Annotate')?1:0),'Annotate follows configured types');
            await Promise.all([f.startup.ensureGroups(),f.startup.ensureGroups()]);
            check(f.loads().length===(types.includes('Annotate')?1:0),'Ordinary readiness remains load-once');
        }
    }],
    ['guest and failed discovery omit unneeded optional code',async check=>{
        const guest=annotateLoadingFixture([],true);await guest.start();check(guest.loads().length===0,'Guest omits Annotate');
        const failed=annotateLoadingFixture();failed.behavior.list=async()=>{throw Error('Offline');};await failed.start();
        check(failed.loads().length===0&&failed.errors.length>0,'Failed preference read does not enable optional defaults');
    }],
    ['candidate reconciliation prepares Annotate before installation',async check=>{
        const f=annotateLoadingFixture();await f.start();
        const rows=[{key:'new',value:JSON.stringify({type:'Annotate',permissions:'rw',channel:'captured'})}];
        await reconcileAccountRecords(async()=>rows,accounts=>{check(f.loads().length===1,'Code ready before candidate install');f.C.accounts=accounts;});
        check(f.C.accounts[0].key==='new','Candidate installed');
    }],
    ['first-account picker loads the existing custom flow only when selected',async check=>{
        const f=annotateLoadingFixture();await f.start();const errors=[],opened=[];
        globalThis.getEncKey=async()=> 'key';globalThis.showErrorModal=message=>errors.push(message);
        globalThis.showStatusMessage=()=>{};globalThis.showServiceError=(_container,_title,message)=>errors.push(message);
        globalThis.populatePostOptions=()=>{};globalThis.populateReadAccountList=()=>{};globalThis.updateUIVisibility=()=>{};
        const root=kvstoreAccountsPanel();document.body.appendChild(root);await foundationFlush();
        await root.querySelector('#add-account-btn').onclick();
        const button=Array.from(root.querySelectorAll('.account-button')).find(node=>node.textContent.endsWith('Annotate'));
        check(!!button&&f.loads().length===0,'Unloaded Annotate remains discoverable');
        f.behavior.script=async url=>{if(url==='annotate.js')f.C.accountFlows.Annotate=context=>({open(){opened.push(context);}});};
        await button.onclick();check(f.loads().length===1&&opened.length===1&&errors.length===0,'Shared readiness opens registered custom flow');
        check(typeof opened[0].reloadAccounts==='function','Existing captured flow context is reused');root.remove();
    }],
    ['optional download failure is isolated and explicit retry remains load-once',async check=>{
        const f=annotateLoadingFixture();await f.start();let fail=true,error;
        f.behavior.script=async url=>{if(url==='annotate.js'&&fail)throw Error('Annotate download failed');};
        try{await f.startup.ensureAccountTypes(['Annotate']);}catch(caught){error=caught;}
        check(error?.message==='Annotate download failed'&&f.startup.phase()==='ready','Optional failure leaves startup ready');
        check(await f.startup.ensureGroups()===true,'Unrelated common tools remain ready');
        fail=false;await f.startup.ensureAccountTypes(['Annotate']);await f.startup.ensureAccountTypes(['Annotate']);
        check(f.loads().length===2&&!f.calls.includes('script:bluesky.js'),'Only failed file retried, no unrelated service');
    }],
    ['retired explicit requests cannot load Annotate',async check=>{
        const f=annotateLoadingFixture();await f.start();
        check(await f.startup.ensureAccountTypes(['Annotate'],()=>false)===false&&f.loads().length===0,'Retired request does not load');
    }],
];

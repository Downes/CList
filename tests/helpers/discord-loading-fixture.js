// Existing shared startup/account/readiness algorithms; delivery and service effects mocked.
function accountLoadingFixture(serviceType,types=[],guest=false) {
    if(document.body){
        document.getElementById ||= id=>document.body.querySelector('#'+id);
        globalThis.showModal=(content,options)=>{const modal=document.createElement('div');modal.id='generic-modal';modal.appendChild(content);document.body.appendChild(modal);};
        globalThis.showStackedModal=globalThis.showModal;
    }
    const id=serviceType.toLowerCase(),file=id+'.js';
    const f=foundationFixture({guest,groups:[
        {id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
        {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
        {id:'runtime',requires:['storage'],scripts:['runtime.js']},
        {id,accountType:serviceType,requires:['runtime'],scripts:[file]},
        {id:'bluesky',accountType:'Bluesky',requires:['runtime'],scripts:['bluesky.js']},
    ]});
    f.C.accountFlows={};f.C.accountHooks={};f.C.readers={};f.records.clear();
    types.forEach((type,index)=>f.records.set('account-'+index,'test:'+JSON.stringify({type,title:type,permissions:'rw'})));
    return {...f,loads:()=>f.calls.filter(call=>call==='script:'+file)};
}
function discordLoadingFixture(types=[],guest=false) { return accountLoadingFixture('Discord',types,guest); }
const discordLoadingCases=[
    ['startup selection uses configured types and shares duplicate account code',async check=>{
        for(const types of [[],['Mastodon'],['Discord'],['Discord','Discord'],['Discord','Bluesky']]){
            const f=discordLoadingFixture(types);check(await f.start()===true,'Startup completes');
            check(f.loads().length===(types.includes('Discord')?1:0),'Discord follows configured types');
            await Promise.all([f.startup.ensureGroups(),f.startup.ensureGroups()]);
            check(f.loads().length===(types.includes('Discord')?1:0),'Ordinary readiness remains load-once');
        }
    }],
    ['guest and failed discovery omit unneeded optional code',async check=>{
        const guest=discordLoadingFixture([],true);await guest.start();check(guest.loads().length===0,'Guest omits Discord');
        const failed=discordLoadingFixture();failed.behavior.list=async()=>{throw Error('Offline');};await failed.start();
        check(failed.loads().length===0&&failed.errors.length>0,'Failed preference read does not enable optional defaults');
    }],
    ['candidate reconciliation prepares Discord before installation',async check=>{
        const f=discordLoadingFixture();await f.start();
        const rows=[{key:'new',value:JSON.stringify({type:'Discord',permissions:'rw',channel:'captured'})}];
        await reconcileAccountRecords(async()=>rows,accounts=>{check(f.loads().length===1,'Code ready before candidate install');f.C.accounts=accounts;});
        check(f.C.accounts[0].key==='new','Candidate installed');
    }],
    ['first-account picker loads the existing custom flow only when selected',async check=>{
        const f=discordLoadingFixture();await f.start();const errors=[],opened=[];
        globalThis.getEncKey=async()=> 'key';globalThis.showErrorModal=message=>errors.push(message);
        globalThis.showStatusMessage=()=>{};globalThis.showServiceError=(_container,_title,message)=>errors.push(message);
        globalThis.populatePostOptions=()=>{};globalThis.populateReadAccountList=()=>{};globalThis.updateUIVisibility=()=>{};
        const root=kvstoreAccountsPanel();document.body.appendChild(root);await foundationFlush();
        await root.querySelector('#add-account-btn').onclick();
        const button=Array.from(root.querySelectorAll('.account-button')).find(node=>node.textContent.endsWith('Discord'));
        check(!!button&&f.loads().length===0,'Unloaded Discord remains discoverable');
        f.behavior.script=async url=>{if(url==='discord.js')f.C.accountFlows.Discord=context=>({open(){opened.push(context);}});};
        await button.onclick();check(f.loads().length===1&&opened.length===1&&errors.length===0,'Shared readiness opens registered custom flow');
        check(typeof opened[0].reloadAccounts==='function','Existing captured flow context is reused');root.remove();
    }],
    ['reader dispatch resolves the late registered handler for its captured account',async check=>{
        const f=discordLoadingFixture();await f.start();let count=0;
        f.C.accounts=[{key:'discord',value:JSON.stringify({type:'Discord',permissions:'r',channel:'selected-channel'})}];
        f.C.ui.reader={begin(){},complete(){},clearStatus(){},reset(){},busy(){},failed:error=>{throw error;},invalidAccount(){throw Error('Invalid');},unsupported(){throw Error('Unsupported');}};
        f.behavior.script=async url=>{if(url==='discord.js')f.C.readers.Discord={feedFunctions:{Messages(){}},initialize:async(account,context)=>{
            check(account.channel==='selected-channel'&&context.isCurrent(),'Captured account reaches handler');count++;}};};
        await switchReaderAccount('discord');check(count===1&&f.loads().length===1,'Shared reader dispatch waits for registration');
    }],
    ['optional download failure is isolated and explicit retry remains load-once',async check=>{
        const f=discordLoadingFixture();await f.start();let fail=true,error;
        f.behavior.script=async url=>{if(url==='discord.js'&&fail)throw Error('Discord download failed');};
        try{await f.startup.ensureAccountTypes(['Discord']);}catch(caught){error=caught;}
        check(error?.message==='Discord download failed'&&f.startup.phase()==='ready','Optional failure leaves startup ready');
        check(await f.startup.ensureGroups()===true,'Unrelated common tools remain ready');
        fail=false;await f.startup.ensureAccountTypes(['Discord']);await f.startup.ensureAccountTypes(['Discord']);
        check(f.loads().length===2&&!f.calls.includes('script:bluesky.js'),'Only failed file retried, no unrelated service');
    }],
    ['retired explicit requests cannot load Discord',async check=>{
        const f=discordLoadingFixture();await f.start();
        check(await f.startup.ensureAccountTypes(['Discord'],()=>false)===false&&f.loads().length===0,'Retired request does not load');
    }],
];

// Actual selection/startup/session/account/reader controllers; script effects mocked.
function socialPilotFixture(types=[],guest=false){
    if(document.body){
        globalThis.showModal=(content,options)=>{const modal=document.createElement('div');modal.id='generic-modal';modal.appendChild(content);document.body.appendChild(modal);};globalThis.showStackedModal=globalThis.showModal;
    }
    const groups=[{id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
        {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
        {id:'runtime',requires:['storage'],scripts:['runtime.js']},
        {id:'mastodon-core',accountType:'Mastodon',requires:['runtime'],scripts:['mastodon-core.js']},
        {id:'mastodon-setup',accountType:'Mastodon',requires:['mastodon-core'],scripts:['mastodon-setup.js']},
        {id:'bluesky',accountType:'Bluesky',requires:['runtime'],scripts:['bluesky.js']}];
    const f=foundationFixture({guest,groups});f.records.clear();
    types.forEach((type,index)=>f.records.set('account-'+index,'test:'+JSON.stringify({type,title:type,permissions:'r'})));
    const social=()=>f.calls.filter(call=>call.startsWith('script:mastodon')||call==='script:bluesky.js');
    return {...f,social};
}
const blueskyLoadingCases=[
    ['account profiles select only their configured social groups',async check=>{
        for(const types of [[],['PublicFeed'],['Mastodon'],['Bluesky'],['Mastodon','Bluesky']]){
            const f=socialPilotFixture(types);check(await f.start()===true,'Startup completes for '+types.join(','));
            const calls=f.social();check(calls.includes('script:bluesky.js')===types.includes('Bluesky'),'Bluesky follows configured profile');
            check(calls.includes('script:mastodon-core.js')===types.includes('Mastodon'),'Mastodon remains independent');
            await f.startup.ensureGroups();check(f.social().length===calls.length,'Ordinary readiness retains omission/load-once');
        }
    }],
    ['guest and account-read failure retain distinct policies',async check=>{
        const guest=socialPilotFixture([],true);await guest.start();check(guest.social().length===0,'Guest omits both social services');
        const failed=socialPilotFixture();failed.behavior.list=async()=>{throw Error('offline');};await failed.start();
        check(failed.social().length===0,'Unknown preference read omits optional defaults without assuming enabled');
    }],
    ['multiple Bluesky accounts share one code load without Mastodon',async check=>{
        const f=socialPilotFixture(['Bluesky','Bluesky']);await f.start();
        await Promise.all([f.startup.ensureAccountTypes(['Bluesky']),f.startup.ensureAccountTypes(['Bluesky'])]);
        check(f.social().join(',')==='script:bluesky.js','No duplicate Bluesky or incidental Mastodon load');
    }],
    ['new candidate Bluesky account loads code before installing',async check=>{
        const f=socialPilotFixture(['PublicFeed']);await f.start();
        const rows=[{key:'new',value:JSON.stringify({type:'Bluesky',permissions:'rw',id:'private-app-password'})}];
        await reconcileAccountRecords(async()=>rows,accounts=>{check(f.social().join(',')==='script:bluesky.js','Only Bluesky code before installation');f.C.accounts=accounts;});
        check(f.C.accounts[0].key==='new','Candidate installed after readiness');
    }],
    ['generic Add Bluesky awaits its omitted schema before building the form',async check=>{
        const f=socialPilotFixture(['PublicFeed']);await f.start();const errors=[];f.C.accountHooks={};f.C.accountFlows={};
        globalThis.getEncKey=async()=> 'key';globalThis.showErrorModal=message=>errors.push(message);globalThis.showStatusMessage=()=>{};
        globalThis.showServiceError=(_container,_title,message)=>errors.push(message);
        globalThis.populatePostOptions=()=>{};globalThis.populateReadAccountList=()=>{};globalThis.updateUIVisibility=()=>{};
        const root=kvstoreAccountsPanel();document.body.appendChild(root);await foundationFlush();
        await root.querySelector('#add-account-btn').onclick();check(f.social().length===0&&!f.C.schemas.Bluesky,'Type picker needs no Bluesky runtime');
        f.behavior.script=async url=>{if(url==='bluesky.js')f.C.schemas.Bluesky={type:'Bluesky',kvKey:{label:'Handle'},fields:[{key:'title',label:'Title',editable:true},{key:'id',label:'App Password',inputType:'password',editable:true}]};};
        const button=Array.from(root.querySelectorAll('.account-button')).find(node=>node.textContent.endsWith('Bluesky'));await button.onclick();
        check(root.querySelector('#idInput')?.type==='password'&&root.querySelector('#titleInput')&&errors.length===0,'Generic form builds after registration');
        check(f.social().join(',')==='script:bluesky.js','Add Bluesky does not request Mastodon');root.remove();
    }],
    ['captured reader dispatch waits for late Bluesky registration',async check=>{
        const f=socialPilotFixture(['PublicFeed']);await f.start();f.C.readers={};let initialized=0;
        f.C.accounts=[{key:'bsky',value:JSON.stringify({type:'Bluesky',permissions:'r',title:'Selected',id:'private-selected-password'})}];
        f.C.ui.reader={begin(){},complete(){},clearStatus(){},reset(){},busy(){},failed:error=>{throw error;},invalidAccount(){throw Error('Invalid account');},unsupported(){throw Error('Unsupported account');}};
        f.behavior.script=async url=>{if(url==='bluesky.js')f.C.readers.Bluesky={feedFunctions:{Timeline(){}},initialize:async(account,context)=>{
            check(account.id==='private-selected-password'&&context.isCurrent(),'Selected credentials stay captured');initialized++;}};};
        await switchReaderAccount('bsky');check(initialized===1&&f.social().join(',')==='script:bluesky.js','Reader loads only its service');
        check(!JSON.stringify(f.C.state).includes('private-selected-password'),'Credentials absent from public reader state');
    }],
    ['optional Bluesky download failure leaves non-social code usable',async check=>{
        const f=socialPilotFixture(['PublicFeed']);await f.start();let fail=true;
        f.behavior.script=async url=>{if(url==='bluesky.js'&&fail)throw Error('Bluesky offline');};let error;
        try{await f.startup.ensureAccountTypes(['Bluesky']);}catch(caught){error=caught;}
        check(error?.message==='Bluesky offline'&&f.startup.phase()==='ready','Optional failure does not fail startup');
        check(await f.startup.ensureGroups()===true,'Non-social readiness still works');fail=false;await f.startup.ensureAccountTypes(['Bluesky']);
        check(f.calls.filter(call=>call==='script:bluesky.js').length===2&&!f.calls.includes('script:mastodon-core.js'),'Explicit retry stays service-scoped');
    }],
    ['cancelled explicit requests load no omitted service',async check=>{
        const f=socialPilotFixture();await f.start();
        check(await f.startup.ensureAccountTypes(['Bluesky'],()=>false)===false&&f.social().length===0,'Retired action cannot load code');
    }]
];

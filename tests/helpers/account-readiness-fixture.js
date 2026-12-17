// Real account panel/form/data operations; script readiness, storage and crypto mocked.
function accountReadyClick(node){return node.disabled?undefined:node.onclick?.({preventDefault(){}});}
function accountReadyGate(){let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};}
async function accountReadyFlush(){for(let i=0;i<40;i++)await Promise.resolve();}
async function accountReadinessFixture(){
    document.getElementById ||= id=>document.body.querySelector('#'+id);
    document.querySelectorAll?.('.fixture-account-modal').forEach(node=>node.remove());
    document.body.querySelectorAll('.fixture-account-modal').forEach(node=>node.remove());
    globalThis.showModal=(content,options)=>{const modal=document.createElement('div');modal.id='generic-modal';modal.className='fixture-account-modal';modal.accountOptions=options;modal.appendChild(content);document.body.appendChild(modal);};
    globalThis.showStackedModal=globalThis.showModal;
    const C=window.CList,errors=[],writes=[],hooks=[],records=new Map();let token='token';
    C.config={flaskSiteUrl:'https://account-fixture.invalid'};C.keys={SERVICE_TYPE_PREFERENCES:'clist:service-type-preferences', ACCESS_TOKEN:'token',USERNAME:'username'};
    C.state={username:'alice',authEpoch:0};C.accounts=[];C.schemas={};C.accountFlows={};C.accountHooks={};C.startup=null;
    C.serviceCatalog=createServiceCatalog();C.serviceCatalog.registerAccountType({type:'Bluesky',label:'Bluesky',icon:'cloud'});
    C.schemas.Bluesky={type:'Bluesky',instanceFromKey:true,kvKey:{label:'Account'},fields:[{key:'title',label:'Title',editable:true},{key:'permissions',label:'Permissions',editable:true,default:'rw'}]};
    records.set('a','test:'+JSON.stringify({type:'Bluesky',title:'Original',permissions:'rw',extension:false}));
    globalThis.getSiteSpecificCookie=(_site,key)=>key==='username'?'alice':token;
    globalThis.getEncKey=async()=> 'key';globalThis.parseAccountValue=record=>JSON.parse(record.value);
    globalThis.decryptWithKey=async(_key,value)=>value.slice(5);globalThis.encryptWithKey=async(_key,value)=>'test:'+value;
    globalThis.showErrorModal=(message)=>errors.push(message);globalThis.showStatusMessage=()=>{};
    globalThis.showServiceError=(_container,_title,message)=>errors.push(message);
    globalThis.populatePostOptions=()=>{};globalThis.populateReadAccountList=()=>{};globalThis.updateUIVisibility=()=>{};
    C.storage={kv:{list:async()=>[...records].map(([key,value])=>({key,value})),
        put:async(key,value)=>{writes.push(key);records.set(key,value);},remove:async key=>{writes.push(key);records.delete(key);}}};
    const root=kvstoreAccountsPanel();document.body.appendChild(root);await accountReadyFlush();
    const choose=()=>accountReadyClick(Array.from(root.querySelectorAll('.account-button')).find(button=>button.textContent.endsWith('Bluesky')));
    return {C,root,records,errors,writes,hooks,choose,setToken:value=>{token=value;},
        edit:()=>accountReadyClick(root.querySelector('.account-button')),add:()=>accountReadyClick(root.querySelector('#add-account-btn')),
        save:()=>accountReadyClick(root.querySelector('#submitBtn')),close:()=>root.remove()};
}
const accountReadinessCases=[
    ['edit waits before schema and decoration lookup',async check=>{
        const f=await accountReadinessFixture(),gate=accountReadyGate(),schema=f.C.schemas.Bluesky;delete f.C.schemas.Bluesky;
        f.C.startup={ensureGroups:()=>gate.promise};const run=f.edit();
        check(!f.root.querySelector('#titleInput'),'No premature form');
        f.C.schemas.Bluesky=schema;f.C.accountHooks.Bluesky={decorateForm:()=>f.hooks.push('decorate')};gate.resolve(true);await run;
        check(f.root.querySelector('#titleInput').value==='Original'&&f.hooks.length===1,'Registered schema and decoration used');f.close();
    }],
    ['type selection waits before resolving a custom flow',async check=>{
        const f=await accountReadinessFixture(),gate=accountReadyGate();await f.add();f.C.startup={ensureGroups:()=>gate.promise};
        const run=f.choose();check(f.hooks.length===0,'No early factory');
        f.C.accountFlows.Bluesky=()=>{f.hooks.push('factory');return {open(){f.hooks.push('open');}};};
        gate.resolve(true);await run;check(f.hooks.join(',')==='factory,open','Late factory registered and opened once');f.close();
    }],
    ['navigation and session changes reject pending forms',async check=>{
        for(const change of ['navigation','token','epoch','detached']){
            const f=await accountReadinessFixture(),gate=accountReadyGate();f.C.startup={ensureGroups:()=>gate.promise};const run=f.edit();
            if(change==='navigation')await f.add();
            if(change==='token')f.setToken('new');if(change==='epoch')f.C.state.authEpoch++;
            if(change==='detached')f.close();gate.resolve(true);await run;
            check(!f.root.querySelector('#titleInput')&&f.errors.length===0,'Expired '+change+' does not install/error');f.close();
        }
    }],
    ['edits made while another form waits are preserved',async check=>{
        const f=await accountReadinessFixture();f.records.set('b','test:'+JSON.stringify({type:'Bluesky',title:'Second'}));
        // Reopen so both rows come from the real loader.
        f.close();const root=kvstoreAccountsPanel();document.body.appendChild(root);await accountReadyFlush();
        await accountReadyClick(root.querySelector('.account-button'));
        const gate=accountReadyGate();f.C.startup={ensureGroups:()=>gate.promise};const run=accountReadyClick(root.querySelectorAll('.account-button')[1]);
        root.querySelector('#titleInput').value='New draft';gate.resolve(true);await run;
        check(root.querySelector('#titleInput').value==='New draft','Pending open cannot replace newer input');root.remove();
    }],
    ['save resolves late hooks using a detached request and one pending lock',async check=>{
        const f=await accountReadinessFixture();await f.edit();const gate=accountReadyGate();f.C.startup={ensureGroups:()=>gate.promise};
        const run=f.save();await accountReadyFlush();await f.save();check(f.writes.length===0,'No write before readiness');
        f.C.accountHooks.Bluesky={prepareSave:async data=>{f.hooks.push(data.title);return {...data,normalized:true};}};
        gate.resolve(true);await run;const saved=JSON.parse(f.records.get('a').slice(5));
        check(f.writes.length===1&&f.hooks.length===1,'No duplicate hook or write');
        check(saved.normalized===true&&saved.extension===false,'Late hook and original extensions preserved');f.close();
    }],
    ['save expires before hooks on session, form or panel changes',async check=>{
        for(const change of ['token','draft','detached']){
            const f=await accountReadinessFixture();await f.edit();const gate=accountReadyGate();f.C.startup={ensureGroups:()=>gate.promise};
            f.C.accountHooks.Bluesky={prepareSave:async data=>{f.hooks.push('prepare');return data;}};const run=f.save();await accountReadyFlush();
            if(change==='token')f.setToken('new');if(change==='draft')f.root.querySelector('#titleInput').value='New draft';if(change==='detached')f.close();
            gate.resolve(true);await run;check(f.writes.length===0&&f.hooks.length===0,'Expired '+change+' cannot prepare/write');
            check(f.root.querySelector('#submitBtn').disabled===false,'Pending lock released');f.close();
        }
    }],
    ['current load failure keeps the draft and allows explicit retry',async check=>{
        const f=await accountReadinessFixture();await f.edit();f.C.startup={ensureGroups:async()=>{throw Error('tools offline');}};
        await f.save();check(f.errors[0]==='tools offline'&&f.writes.length===0,'Failure visible without writing');
        check(f.root.querySelector('#titleInput').value==='Original','Draft retained');f.C.startup={ensureGroups:async()=>true};await f.save();
        check(f.writes.length===1,'Explicit retry writes once');f.close();
    }],
    ['current form-load failure permits explicit retry',async check=>{
        const f=await accountReadinessFixture();f.C.startup={ensureGroups:async()=>{throw Error('form tools offline');}};
        await f.edit();check(f.errors[0]==='form tools offline'&&!f.root.querySelector('#titleInput'),'Current failure is visible without installing a form');
        f.C.startup={ensureGroups:async()=>true};await f.edit();check(f.root.querySelector('#titleInput').value==='Original','Explicit retry opens original account');f.close();
    }],
    ['cancelled type choice cannot open a late service flow',async check=>{
        const f=await accountReadinessFixture(),gate=accountReadyGate();await f.add();f.C.startup={ensureGroups:()=>gate.promise};
        const run=f.choose();f.C.accountFlows.Bluesky=()=>({open(){f.hooks.push('open');}});
        accountReadyClick(f.root.querySelector('#add-flow').querySelector('.kv-cancel-btn'));gate.resolve(true);await run;
        check(f.hooks.length===0,'Cancelled choice does not open a late flow');f.close();
    }],
    ['old setup failures do not repaint replacement panels',async check=>{
        const f=await accountReadinessFixture(),gate=accountReadyGate();f.C.startup={ensureGroups:()=>gate.promise};const run=f.edit();f.close();
        gate.reject(Error('old failure'));await run;check(f.errors.length===0,'Old error suppressed');
    }]
];
accountReadinessCases.push(
    ['disabled types are hidden only from new-account choices',async check=>{
        const f=await accountReadinessFixture();
        publishServicePreferencePolicy({clistServiceTypePreferences:1,disabledTypes:['Bluesky']},()=>true);
        await f.edit();check(f.root.querySelector('#titleInput')?.value==='Original','Existing disabled account remains editable');
        f.root.querySelector('#cancelBtn').onclick();await f.add();
        const labels=()=>Array.from(f.root.querySelector('#add-flow').querySelectorAll('.account-button')).map(button=>button.textContent);
        check(!labels().some(label=>label.endsWith('Bluesky'))&&labels().some(label=>label.endsWith('WordPress')),'Disabled type omitted while other types remain');
        publishServicePreferencePolicy(createServiceTypePreferences(),()=>true);
        f.root.querySelector('#add-flow').querySelector('.kv-cancel-btn').onclick();await f.add();
        check(labels().some(label=>label.endsWith('Bluesky')),'Re-enabled type returns to new-account choices');f.close();
    }],
    ['a pending new-account selection expires across disable and re-enable',async check=>{
        const f=await accountReadinessFixture(),gate=accountReadyGate();await f.add();
        f.C.startup={ensureGroups:()=>gate.promise};const pending=f.choose();
        f.C.accountFlows.Bluesky=()=>({open(){f.hooks.push('open');}});
        publishServicePreferencePolicy({clistServiceTypePreferences:1,disabledTypes:['Bluesky']},()=>true);
        publishServicePreferencePolicy(createServiceTypePreferences(),()=>true);gate.resolve(true);await pending;
        check(f.hooks.length===0,'Old readiness wait cannot open a new-account flow');f.close();
    }]
);

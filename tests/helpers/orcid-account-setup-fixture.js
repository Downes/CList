// Actual account picker/form/save; storage, encryption, modal shell and app feedback mocked.
async function runOrcidAccountSetupChecks(check,document) {
    const schema=window.CList.schemas.ORCID,hook=window.CList.accountHooks.ORCID,defaults=window.CList.defaults;
    const records=new Map(),writes=[],errors=[];let returns=0,cancelled=0;
    const C=window.CList={config:{flaskSiteUrl:'https://fixture.invalid'},keys:{ACCESS_TOKEN:'fixture-token',USERNAME:'fixture-user',SERVICE_TYPE_PREFERENCES:'fixture-preferences'},
        state:{username:'fixture-user',authEpoch:0},accounts:[],schemas:{ORCID:schema},accountHooks:{ORCID:hook},accountFlows:{},isLocalMode:()=>true};
    C.defaults=defaults;C.serviceCatalog=createServiceCatalog();C.serviceCatalog.registerAccountType({type:'ORCID',label:'ORCID',icon:'badge'});
    globalThis.getSiteSpecificCookie=()=> 'fixture-token';globalThis.getEncKey=async()=> 'fixture-key';
    globalThis.decryptWithKey=async(key,value)=>value.slice(8);globalThis.encryptWithKey=async(key,value)=>'fixture:'+value;
    globalThis.parseAccountValue=row=>JSON.parse(row.value);
    globalThis.showErrorModal=message=>errors.push(message);globalThis.showServiceError=(container,title,message)=>errors.push(message);
    globalThis.showModal=(content,options)=>{const modal=document.createElement('div');modal.id='generic-modal';modal.accountOptions=options;modal.appendChild(content);document.body.appendChild(modal);};
    globalThis.showStatusMessage=()=>{};globalThis.populatePostOptions=()=>{};globalThis.populateReadAccountList=()=>{};globalThis.updateUIVisibility=()=>{};
    C.storage={mode:'local',kv:{list:async()=>[...records].map(([key,value])=>({key,value})),put:async(key,value)=>{writes.push(key);records.set(key,value);},remove:async key=>records.delete(key)}};
    const flush=()=>new Promise(resolve=>setTimeout(resolve,0));
    const click=node=>node.onclick?.({preventDefault(){}});
    const normal=kvstoreAccountsPanel();document.body.appendChild(normal);await flush();
    await click(normal.querySelector('#add-account-btn'));
    const choice=[...normal.querySelectorAll('button')].find(node=>node.textContent.endsWith('ORCID'));
    check(!!choice,'ORCID appears in actual New Account choices');await click(choice);
    check(normal.querySelector('#sharedForm').style.display==='block','actual generic ORCID form opens');
    check(normal.closest('#generic-modal')?.accountOptions.wide===true,'form requests shared large modal');
    check(normal.querySelector('#kvList').style.display==='none','account list hidden while form is in modal');
    check(!!normal.querySelector('#orcidIdInput'),'ORCID iD is editable');
    check(normal.querySelector('#includeCreatorInput').type==='checkbox'&&!normal.querySelector('#includeCreatorInput').checked,'creator preference starts off inside ORCID account form');
    check(!!normal.querySelector('#clientIdInput'),'optional public application ID field');
    check(normal.querySelector('#clientIdInput').value==='APP-NUH7R6B99S9SWU27','standard instance client ID autofilled');
    check([...normal.querySelectorAll('button')].some(b=>b.textContent==='Sign in with ORCID'),'sign-in uses actual account form');
    check(normal.textContent.includes('Manual entry needs no developer registration'),'Help explains that manual entry needs no developer setup');
    normal.querySelector('#_keyInput').value='first-orcid';normal.querySelector('#orcidIdInput').value='0000-0002-1825-0097';normal.querySelector('#includeCreatorInput').checked=true;
    await click(normal.querySelector('#submitBtn'));
    check(writes.length===1&&records.get('first-orcid').startsWith('fixture:'),'shared encrypted save performed once');
    check(JSON.parse(records.get('first-orcid').slice(8)).orcidId==='0000-0002-1825-0097','ORCID iD retained');
    check(JSON.parse(records.get('first-orcid').slice(8)).includeCreator===true,'creator decision saved as a boolean in encrypted account');normal.remove();
    const direct=kvstoreAccountsPanel({initialType:'ORCID',onSaved:()=>{returns++;},onCancel:()=>{cancelled++;}});document.body.appendChild(direct);await flush();
    check(!!direct.querySelector('#orcidIdInput'),'direct setup opens actual ORCID create form');
    direct.querySelector('#_keyInput').value='direct-orcid';direct.querySelector('#orcidIdInput').value='0000-0002-1825-0097';
    await click(direct.querySelector('#submitBtn'));
    check(returns===1&&writes.length===2,'direct setup returns once after successful save');
    check(JSON.parse(records.get('direct-orcid').slice(8)).includeCreator===false,'unchecked decision saved as false');
    check(C.accounts.some(row=>row.key==='direct-orcid'),'saved account available for the next connection');direct.remove();
    const cancel=kvstoreAccountsPanel({initialType:'ORCID',onCancel:()=>{cancelled++;}});document.body.appendChild(cancel);await flush();
    await click(cancel.querySelector('#cancelBtn'));check(cancelled===1&&writes.length===2,'cancel returns without creating an account');cancel.remove();
    check(errors.length===0,'no hidden account/form errors');
}

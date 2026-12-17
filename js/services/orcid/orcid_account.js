/// <reference path="../../core/clist-types.js" />
// Thin account schema. No network, authentication or automatic identity publication.
function canonicalOrcid(value) {
    if(typeof value!=='string')throw new Error('The ORCID identifier is invalid.');
    const id=value.trim().replace(/^https:\/\/orcid[.]org\//,'');
    if(!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(id))throw new Error('The ORCID identifier is invalid.');
    const digits=id.replaceAll('-','');let total=0;
    for(const digit of digits.slice(0,15))total=(total+Number(digit))*2;
    const checksum=(12-total%11)%11;
    if(digits[15]!== (checksum===10?'X':String(checksum)))throw new Error('The ORCID checksum is invalid.');
    return 'https://orcid.org/'+id;
}

// Explicit per-instance override (including empty to disable the default) wins.
function orcidInstanceClientId(){
    const C=window.CList;
    if(Object.prototype.hasOwnProperty.call(C.config||{},'orcidClientId'))return String(C.config.orcidClientId||'').trim();
    const host=new URL(location.origin).hostname;
    return String(C.defaults?.ORCID_CLIENT_IDS?.[host]||'').trim();
}
window.CList.schemas=window.CList.schemas||{};
window.CList.accountHooks=window.CList.accountHooks||{};
window.CList.schemas.ORCID={
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your ORCID account",
                "text": "Register on ORCID and complete its account-creation steps, or use your existing researcher identity.",
                "links": [
                    {
                        "label": "Create an ORCID iD",
                        "url": "https://orcid.org/register"
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Copy your ORCID iD or profile URL into ORCID account, choose a local name and save. Manual entry needs no developer registration. For verified OpenID sign-in, use Sign in / edit on ORCID; use the autofilled public client ID where available, or obtain one in Developer Tools and register {appOrigin}/redirect.html. Never enter a client secret. Creator attribution and DID visibility are separate optional choices.",
                "links": [
                    {
                        "label": "ORCID Developer Tools",
                        "url": "https://orcid.org/developer-tools"
                    },
                    {
                        "label": "Open your ORCID record",
                        "url": "https://orcid.org/my-orcid"
                    }
                ]
            }
        },
        fields: [
            {"label": "Account name", "text": "The local storage name identifying this ORCID account in CList."},
            {"label": "Title", "text": "The name shown for this account in CList menus."},
            {"label": "ORCID iD or profile URL", "text": "Your ORCID identifier or public profile URL."},
            {"label": "Public application client ID (for OpenID sign-in)", "text": "The public ORCID application identifier registered for this installation. It is not a client secret."},
            {"label": "Include my ORCID as a creator (HTML pages only; keeps DID and existing credits)", "text": "Add your ORCID to HTML creator metadata while keeping your DID and existing credits."},
            {"label": "Make public", "text": "Include this account as an Also Known As link in your public DID document. This does not publish its credentials."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new ORCID settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this ORCID account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New ORCID Account", "text": "Create another ORCID account while keeping this form available."},
        ],
    },type:'ORCID',instanceFromKey:false,
    kvKey:{label:'Account name',default:'ORCID'},fields:[
        {key:'title',label:'Title',editable:true,inputType:'text',default:'ORCID'},
        {key:'orcidId',label:'ORCID iD or profile URL',editable:true,inputType:'text',placeholder:'0000-0000-0000-0000',default:''},
        {key:'clientId',label:'Public application client ID (for OpenID sign-in)',editable:true,inputType:'text',placeholder:'APP-…',default:orcidInstanceClientId()},
        {key:'includeCreator',label:'Include my ORCID as a creator (HTML pages only; keeps DID and existing credits)',editable:true,inputType:'checkbox',default:false},
        {key:'permissions',editable:false,inputType:'hidden',default:''}
    ]};
window.CList.accountHooks.ORCID={
    didAlias(data){return canonicalOrcid(data.orcidId);},
    async prepareSave(data){
        const clientId=String(data.clientId||'').trim();
        if(clientId&&!/^APP-[A-Za-z0-9-]{6,100}$/.test(clientId))throw new Error('Enter a public ORCID application client ID beginning APP-.');
        const orcidId=data.orcidId?canonicalOrcid(data.orcidId).slice(18):'';
        if(!orcidId&&!clientId)throw new Error('Enter your ORCID iD or a public client ID to set up sign-in.');
        if(data.includeCreator===true&&!orcidId)throw new Error('Sign in or enter an ORCID iD before enabling creator attribution.');
        const result={...structuredClone(data),orcidId,clientId,includeCreator:data.includeCreator===true,permissions:''};
        for(const key of ['clientSecret','access_token','refresh_token','id_token'])delete result[key];
        return result;
    },
    decorateForm({container,root,isCurrent}){
        const doc=container.ownerDocument||document;
        const tools=doc.createElement('section');tools.className='orcid-signin-tools';container.appendChild(tools);container=tools;
        const p=doc.createElement('p');
        p.textContent='Sign in with ORCID to fill your iD, or enter it manually. No application registration or tokens are needed for manual entry.';if(root.dataset.orcidFormMode==='tools')container.appendChild(p);
        const clientInput=root.querySelector('#clientIdInput');
        if(clientInput&&!clientInput.value.trim())clientInput.value=orcidInstanceClientId();
        const feedback=doc.createElement('p');feedback.setAttribute('role','status');container.appendChild(feedback);
        const callback=doc.createElement('p');callback.textContent='For OpenID sign-in, register this callback in ORCID Developer Tools: '+location.origin+'/redirect.html. Public client ID only; never enter a secret.';if(root.dataset.orcidFormMode==='tools')container.appendChild(callback);
        const developer=doc.createElement('a');developer.href='https://orcid.org/developer-tools';developer.textContent='ORCID Developer Tools';developer.target='_blank';developer.rel='noopener noreferrer';if(root.dataset.orcidFormMode==='tools')container.appendChild(developer);
        let busy=false;
        for(const [label,register] of [['Sign in with ORCID',false],['Register and connect with ORCID',true]]){
            const button=doc.createElement('button');button.type='button';button.className='btn-small';button.textContent=label;
            button.onclick=async()=>{
                if(busy||!isCurrent?.())return;
                const client=root.querySelector('#clientIdInput'),id=root.querySelector('#orcidIdInput');
                const before={client:client.value,id:id.value};
                const current=()=>isCurrent()&&button.parentNode===container&&client.value===before.client&&id.value===before.id;
                let popup;
                busy=true;button.disabled=true;
                try{
                    const clientId=before.client.trim();if(!/^APP-[A-Za-z0-9-]{6,100}$/.test(clientId))throw new Error('Enter the public ORCID application client ID first.');
                    popup=window.open('about:blank','clist-orcid-'+crypto.randomUUID(),'popup,width=650,height=750,resizable=yes,scrollbars=yes');
                    if(!popup)throw new Error('Allow popups to sign in with ORCID.');
                    feedback.textContent='Opening ORCID sign-in…';
                    if(window.CList.startup?.ensureGroups&&!await window.CList.startup.ensureGroups(['orcid-openid'],current,{partial:true}))throw new Error('Could not load ORCID sign-in.');
                    if(!current())throw new Error('The account form changed. Start sign-in again.');
                    const flow=startOrcidOpenId({clientId,register,popup,origin:location.origin,isCurrent:current},{random:()=>crypto.randomUUID(),fetch:(...args)=>window.fetch(...args),subtle:crypto.subtle,now:Date.now,
                        listen:fn=>window.addEventListener('message',fn),unlisten:fn=>window.removeEventListener('message',fn),timer:(fn,ms)=>window.setTimeout(fn,ms),clearTimer:id=>window.clearTimeout(id),interval:(fn,ms)=>window.setInterval(fn,ms),clearInterval:id=>window.clearInterval(id)});
                    const result=await flow.promise;
                    if(!current())return;
                    id.value=result.orcidId;id.dispatchEvent(new Event('input',{bubbles:true}));
                    feedback.textContent='ORCID sign-in verified. Save this account to keep your iD.';
                }catch(error){console.error('[ORCID sign-in]',error);if(isCurrent?.())feedback.textContent=error.message;}
                finally{try{popup?.close();}catch{}busy=false;button.disabled=false;}
            };container.appendChild(button);
        }
        for(const [label,url] of [['Sign in to ORCID','https://orcid.org/signin'],['Create an ORCID iD','https://orcid.org/register']]){
            const a=doc.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';container.appendChild(a);container.appendChild(doc.createElement('br'));
        }
    }
};
/** @param {CListAccountRecord[]} accounts @returns {CListOrcidAccountChoice[]} */
function orcidAccountChoices(accounts,parse){
    const result=[];
    for(const row of accounts){const data=parse(row);if(!data||data.type!=='ORCID')continue;
        try{result.push({key:row.key,title:String(data.title||row.key),uri:canonicalOrcid(data.orcidId),sourceValue:row.value});}
        catch(error){console.error('[ORCID account]',error);result.push({key:row.key,title:String(data.title||row.key),uri:null,sourceValue:row.value});}
    }return result;
}

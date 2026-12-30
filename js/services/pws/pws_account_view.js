/// <reference path="../../core/clist-types.js" />
// Account form presentation only. No automatic network/key activity.
function pwsRenderAccountActions(context) {
    const {root,container,mode,isCurrent} = context;
    const doc = container.ownerDocument || document;
    const section = doc.createElement('section');
    if (mode==='create') container.insertBefore(section,container.children[0] || null);
    else container.appendChild(section);
    const feedback = doc.createElement('p'); feedback.setAttribute('role','status'); section.appendChild(feedback);
    const field = name => root.querySelector('#'+name+'Input');
    let busy = false, state = context.data.pwsStage || '';
    function setValue(name,value) { const input=field(name); input.value=value; input.dispatchEvent(new Event('input',{bubbles:true})); }
    function showState() {
        if (mode==='create') feedback.textContent = 'For a new Space, click Prepare new hosted Space first. This fills the Space URL for you. Then choose a title and click Add Account.';
        else feedback.textContent = ({prepared:'Account saved. Click Create Space first to create it on the server. Administrator provisioning must be enabled.',attempted:'Creation was attempted. Check connection before any further action.',denied:'Creation was denied. Check administrator provisioning settings before retrying.',connected:'Space connected.'})[state] || 'Check the saved Space connection.';
    }
    const buttons=[];
    function button(label,action,{pilot=false}={}) {
        const control = doc.createElement('button'); control.type='button';control.className=pilot?'btn-small btn-interior':'btn-small';control.textContent=label;
        control.onclick = async () => {
            if (busy || !isCurrent() || pilot&&state!=='connected') return;
            const use=window.CList.serviceAccess.capture('PWS');
            const before=field('_key').value, title=field('title').value, ownerDid=field('pwsOwnerDid').value;
            const current=()=>isCurrent()&&use.current()&&field('_key').value===before&&field('title').value===title&&field('pwsOwnerDid').value===ownerDid;
            if (mode==='edit'&&context.isDirty()) {feedback.textContent='Save or discard the account changes before continuing.';return;}
            if (label==='Create Space' && !window.confirm('Create this saved Space on '+pwsHostedHostLabel()+' using your dedicated PWS identity?')) return;
            if(pilot&&before!==context.key){feedback.textContent='Reopen the saved PWS account before testing.';return;}
            if(pilot&&!window.confirm('Store a synthetic, unencrypted test document in this private Space? No real content or access grant will be sent. The test document remains on the server.\n'+before))return;
            const locks=['#submitBtn','#deleteBtn'].map(id=>root.querySelector(id)).filter(Boolean).map(node=>({node,disabled:node.disabled}));
            locks.forEach(({node})=>node.disabled=true);
            busy=true;buttons.forEach(b=>b.disabled=true);feedback.textContent='Working...';
            try {
                if(pilot){
                    if(!await window.CList.startup.ensureGroups(['pws-private-storage'],current,{partial:true})||!current())throw Error('Private storage support could not be loaded or the account form changed.');
                }else await pwsLoadSetup(current);
                const result=await action(pwsCaptureSetup(current));
                if (!current()) return;
                if(pilot){
                    feedback.textContent='PASS: synthetic private document stored. Owner read verified; anonymous read denied. No grant created. '+result.url;
                }else if (mode==='create') {
                    setValue('_key',result.url);setValue('pwsOwnerDid',result.did);setValue('pwsStage','prepared');setValue('pwsPreparedUrl',result.url);
                    feedback.textContent='Identity ready and Space URL filled. Choose a title and click Add Account. Then reopen the saved account and click Create Space.';
                } else {
                    context.updateAccount(result);field('pwsStage').value=result.pwsStage;field('pwsOwnerDid').value=result.pwsOwnerDid;
                    state=result.pwsStage;showState();
                }
            } catch(error) {
                if (isCurrent()) {feedback.textContent=error.message+(mode==='edit'?' Close and reopen Manage Accounts to refresh the saved state.':'');if(mode==='edit'&&!pilot)state='attempted';}
            } finally {
                busy=false;buttons.forEach(b=>b.disabled=false);
                if(isCurrent())locks.forEach(({node,disabled})=>node.disabled=disabled);
                if(createButton)createButton.disabled=mode==='edit'&&!['prepared','denied'].includes(state);
                if(pilotButton)pilotButton.disabled=state!=='connected';
                if(grantButton)grantButton.disabled=state!=='connected';
            }
        };
        section.appendChild(control);buttons.push(control);return control;
    }
    let createButton,pilotButton,grantButton;
    // Resolve the setup function inside the action, after pwsLoadSetup completes.
    if (mode==='create') {
        createButton=button('Prepare new hosted Space',deps=>pwsPrepareNewSpace(deps));
        const alternative=doc.createElement('p');alternative.textContent='Already own a Space? Enter its URL below instead, then click Add Account.';section.appendChild(alternative);
    }
    else {
        if (context.data.pwsOwnerDid) {const owner=doc.createElement('p');owner.textContent='PWS identity: '+context.data.pwsOwnerDid;section.appendChild(owner);}
        if (['prepared','denied'].includes(state)) createButton=button('Create Space',deps=>pwsProvisionSavedSpace(context.key,context.data.pwsOwnerDid,deps));
        button('Check connection',deps=>pwsCheckConnection(context.key,context.data.pwsOwnerDid,deps));
        pilotButton=button('Test private storage',deps=>pwsRunPrivateStoragePilot({type:'PWS',instance:context.key,pwsOwnerDid:field('pwsOwnerDid').value,pwsStage:state},deps),{pilot:true});
        pilotButton.disabled=state!=='connected';
        grantButton=pwsRenderGrantManager(context,section,()=>({type:'PWS',instance:field('_key').value,pwsOwnerDid:field('pwsOwnerDid').value,pwsStage:state}),()=>busy);
        grantButton.disabled=state!=='connected';
        buttons.push(grantButton);
    }
    showState();
}
// Names this server's hosted PWS (Admin → KVStore) in prompts, not a fixed host.
function pwsHostedHostLabel() { try { return new URL(String(window.CList.defaults?.PWS ?? '').trim()).host; } catch { return "this server's PWS"; } }
window.pwsHostedHostLabel = pwsHostedHostLabel;

// Explicit owner action: account-local encrypted history, not a peer lookup.
function pwsRenderGrantManager(context,section,getAccount,accountBusy) {
    const doc=section.ownerDocument||document;
    const button=doc.createElement('button');
    button.type='button';button.className='btn-small btn-interior';button.textContent='Manage sharing grants';
    section.appendChild(button);
    const panel=doc.createElement('section');panel.hidden=true;section.appendChild(panel);
    const status=doc.createElement('p');status.setAttribute('role','status');panel.appendChild(status);
    const list=doc.createElement('div');panel.appendChild(list);
    let working=false;
    const states={issued:'Saved; delivery not confirmed',expired:'Expired locally',revoked:'Revocation confirmed',uncertain:'Revocation outcome unconfirmed'};
    async function run(id,summary) {
        if(working||accountBusy()||!context.isCurrent())return;
        panel.hidden=false;
        if(context.isDirty()){status.textContent='Save or discard the account changes before continuing.';return;}
        const account=getAccount(),use=window.CList.serviceAccess.capture('PWS');
        const current=()=>context.isCurrent()&&use.current()&&!context.isDirty()&&
            account.instance===context.key&&account.pwsStage==='connected'&&
            getAccount().instance===account.instance&&getAccount().pwsOwnerDid===account.pwsOwnerDid&&getAccount().pwsStage==='connected';
        if(!current()){status.textContent='Reopen the connected Space account.';return;}
        if(id&&!window.confirm('Revoke this individual sharing grant?\n'+summary.recipient+'\n'+summary.url+'\n'+id))return;
        working=true;list.textContent='';status.textContent='Working.';
        const locks=[...section.querySelectorAll('button'),...['#submitBtn','#deleteBtn'].map(key=>context.root.querySelector(key)).filter(Boolean)].map(node=>({node,disabled:node.disabled}));
        locks.forEach(({node})=>node.disabled=true);
        try {
            if(!await window.CList.startup.ensureGroups(['pws-delegation'],current,{partial:true})||!current())throw Error('Grant support unavailable or account changed.');
            const deps=pwsCaptureSetup(current);
            if(id)await pwsRevokeStoredTestGrant(account,id,deps);
            if(!current())return;
            const rows=await pwsListTestGrants(account,deps);
            if(!current())return;
            status.textContent=(id?'Revocation confirmed. ':'')+(rows.length?'Saved sharing grants:':'No saved sharing grants for this Space.');
            for(const row of rows){
                const entry=doc.createElement('div');list.appendChild(entry);
                const description=doc.createElement('p');
                description.textContent=row.recipient+' \u2014 '+states[row.state]+' \u2014 expires '+row.expires+' \u2014 '+row.url;
                description.style.overflowWrap='anywhere';entry.appendChild(description);
                if(row.canRevoke){
                    const revoke=doc.createElement('button');revoke.type='button';revoke.className='btn-small btn-interior';revoke.textContent='Revoke';
                    revoke.onclick=()=>run(row.id,row);entry.appendChild(revoke);
                }
            }
        }catch(error){if(context.isCurrent())status.textContent=error.message+' Refresh using Manage sharing grants.';}
        finally{
            working=false;
            if(context.isCurrent()){locks.forEach(({node,disabled})=>node.disabled=disabled);button.disabled=getAccount().pwsStage!=='connected';}
        }
    }
    button.onclick=()=>run();
    return button;
}

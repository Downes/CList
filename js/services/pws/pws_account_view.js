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
    function button(label,action) {
        const control = doc.createElement('button'); control.type='button';control.className='btn-small';control.textContent=label;
        control.onclick = async () => {
            if (busy || !isCurrent()) return;
            const use=window.CList.serviceAccess.capture('PWS');
            const before=field('_key').value, title=field('title').value;
            const current=()=>isCurrent()&&use.current()&&field('_key').value===before&&field('title').value===title;
            if (mode==='edit'&&context.isDirty()) {feedback.textContent='Save or discard the account changes before continuing.';return;}
            if (label==='Create Space' && !window.confirm('Create this saved Space on '+pwsHostedHostLabel()+' using your dedicated PWS identity?')) return;
            const locks=['#submitBtn','#deleteBtn'].map(id=>root.querySelector(id)).filter(Boolean).map(node=>({node,disabled:node.disabled}));
            locks.forEach(({node})=>node.disabled=true);
            busy=true;buttons.forEach(b=>b.disabled=true);feedback.textContent='Working…';
            try {
                await pwsLoadSetup(current);
                const result=await action(pwsCaptureSetup(current));
                if (!current()) return;
                if (mode==='create') {
                    setValue('_key',result.url);setValue('pwsOwnerDid',result.did);setValue('pwsStage','prepared');setValue('pwsPreparedUrl',result.url);
                    feedback.textContent='Identity ready and Space URL filled. Choose a title and click Add Account. Then reopen the saved account and click Create Space.';
                } else {
                    context.updateAccount(result);field('pwsStage').value=result.pwsStage;field('pwsOwnerDid').value=result.pwsOwnerDid;
                    state=result.pwsStage;showState();
                }
            } catch(error) {
                if (isCurrent()) {feedback.textContent=error.message+(mode==='edit'?' Close and reopen Manage Accounts to refresh the saved state.':'');if(mode==='edit')state='attempted';}
            } finally {
                busy=false;buttons.forEach(b=>b.disabled=false);
                if(isCurrent())locks.forEach(({node,disabled})=>node.disabled=disabled);
                if(createButton)createButton.disabled=mode==='edit'&&!['prepared','denied'].includes(state);
            }
        };
        section.appendChild(control);buttons.push(control);return control;
    }
    let createButton;
    // Resolve the setup function inside the action, after pwsLoadSetup completes.
    if (mode==='create') {
        createButton=button('Prepare new hosted Space',deps=>pwsPrepareNewSpace(deps));
        const alternative=doc.createElement('p');alternative.textContent='Already own a Space? Enter its URL below instead, then click Add Account.';section.appendChild(alternative);
    }
    else {
        if (context.data.pwsOwnerDid) {const owner=doc.createElement('p');owner.textContent='PWS identity: '+context.data.pwsOwnerDid;section.appendChild(owner);}
        if (['prepared','denied'].includes(state)) createButton=button('Create Space',deps=>pwsProvisionSavedSpace(context.key,context.data.pwsOwnerDid,deps));
        button('Check connection',deps=>pwsCheckConnection(context.key,context.data.pwsOwnerDid,deps));
    }
    showState();
}
// Names this server's hosted PWS (Admin → KVStore) in prompts, not a fixed host.
function pwsHostedHostLabel() { try { return new URL(String(window.CList.defaults?.PWS ?? '').trim()).host; } catch { return "this server's PWS"; } }
window.pwsHostedHostLabel = pwsHostedHostLabel;

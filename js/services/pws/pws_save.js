/// <reference path="../../core/clist-types.js" />
// Lightweight Save destination; no document crypto or service I/O on evaluation.
function pwsPrivateSaveAccounts(){
    if(typeof isRegistered!=='function'||!isRegistered()||typeof currentEditor==='undefined'||currentEditor!=='texteditor'||
        !window.CList.serviceAccess?.capture('PWS').current())return [];
    return (window.CList.accounts||[]).map(parseAccountValue).filter(a=>window.CList.serviceCatalog?.getAccountType('PWS')?.readable?.(a))
        .map(a=>({type:a.type,title:a.title,instance:a.instance,pwsOwnerDid:a.pwsOwnerDid,pwsStage:a.pwsStage}));
}
// Only a missing title needs a dialog; the selected Save destination fixes the Space.
function pwsChoosePrivateSave(account,current){
    return new Promise(resolve=>{
        const body=document.createElement('div'),label=document.createElement('label'),input=document.createElement('input');
        label.textContent='Document title';input.type='text';input.maxLength=255;input.setAttribute('aria-label','Document title');
        label.appendChild(input);body.appendChild(label);
        let settled=false,observer,modal;
        const owns=()=>!settled&&current()&&modal&&document.getElementById('generic-modal')===modal&&modal.contains(body);
        const finish=result=>{
            if(settled)return;settled=true;observer?.disconnect();
            if(modal&&document.getElementById('generic-modal')===modal&&modal.contains(body))modal.remove();
            resolve(result);
        };
        buildDialogModal('Save to '+account.title,body,[
            {label:'Save',onClick:()=>{if(!owns()){finish(null);return;}const title=input.value.trim();if(title&&title.length<=255)finish(title);}},
            {label:'Cancel',secondary:true,onClick:()=>finish(null)}
        ]);
        modal=document.getElementById('generic-modal');
        if(!owns()){finish(null);return;}
        modal.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();finish(null);}});
        if(typeof MutationObserver==='function'){observer=new MutationObserver(()=>{if(!owns())finish(null);});observer.observe(document.body,{childList:true,subtree:true});}
        input.focus();
    });
}
async function pwsSaveFromTextEditor(destination){
    const account=destination?.account;
    const targetCurrent=()=>!!account&&pwsPrivateSaveAccounts().some(a=>JSON.stringify(a)===JSON.stringify(account));
    if(!targetCurrent())throw Error('Choose a connected hosted PWS account and the Text editor.');
    const clist=window.CList,owner=captureSavePanelOwner(),panel=_savePanel,page=currentLoadedPage,handler=editorHandlers[currentEditor],
        controls=clist.state.editorControls?.id,epoch=clist.state.authEpoch||0,kv=clist.storage.kv,
        token=getSiteSpecificCookie(owner.storeUrl,clist.keys.ACCESS_TOKEN),use=clist.serviceAccess.capture('PWS');
    const current=()=>targetCurrent()&&!!panel&&ownsSavePanel(panel)&&clist.ui.saving.isOpen()&&use.current()&&currentLoadedPage===page&&editorHandlers[currentEditor]===handler&&
        clist.state.editorControls?.id===controls&&(clist.state.authEpoch||0)===epoch&&clist.storage.kv===kv&&
        getSiteSpecificCookie(owner.storeUrl,clist.keys.ACCESS_TOKEN)===token;
    if(!current()||typeof handler?.getContent!=='function')throw Error('The Save panel or editor changed.');
    const references=structuredClone(getReferences());
    const text=await handler.getContent();
    let title=clist.ui.view.writeTitle?.textContent?.trim()||'';
    if(!current())return {status:'cancelled',keepOpen:true};
    if(typeof text!=='string')throw Error('The Text editor did not return text.');
    if(!title)title=await pwsChoosePrivateSave(account,current);
    if(!title||!current())return {status:'cancelled',keepOpen:true};
    if(!await clist.startup.ensureGroups(['pws-encrypted-document'],current,{partial:true})||!current())throw Error('PWS private storage unavailable or Save panel changed.');
    const receipt=await pwsSavePrivateDocument(account,{title,text,references},pwsCaptureSetup(current));
    showStatusMessage('Private document saved to '+account.title+'.');
    return {status:'saved',receipt};
}
window.CList.savers ||= [];
window.CList.savers.push({label:'Portable Web Spaces',icon:'lock',requiresLogin:true,requiresAccount:true,
    visible:()=>pwsPrivateSaveAccounts().length>0,
    destinations:()=>pwsPrivateSaveAccounts().map(account=>({label:account.title||'Portable Web Space',account})),save:pwsSaveFromTextEditor});

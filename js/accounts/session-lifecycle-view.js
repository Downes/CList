window.CList.ui=window.CList.ui||{};
window.CList.ui.sessionLifecycle={
    guest(){window.CList.accounts=[];setLoggedOutUI();displayUsername();window.CList.startup?.sessionKnown();},
    authenticated(){loginNotRequired();displayUsername();window.CList.startup?.sessionKnown();},
    accounts(accounts){window.CList.accounts=accounts;this.refreshAccountControls(accounts);},
    refreshAccountControls(accounts){
        // Account presentation may precede these independent tool views.
        if(typeof populateReadAccountList==='function')populateReadAccountList(accounts);
        if(typeof populatePostOptions==='function')populatePostOptions(accounts);
        if(typeof populateEditorList==='function'&&window.CList.ui?.editorSwitch?.canRefreshChoices?.())populateEditorList();
        updateUIVisibility();
    },
    notice(message){if(message)showStatusMessage(message);},
    failed(message,retry){
        const root=document.createElement('div'),p=document.createElement('p');p.textContent=message;root.appendChild(p);
        if(retry){const button=document.createElement('button');button.className='btn-small';button.textContent='Retry';button.onclick=()=>{if(root.isConnected)return retry();};root.appendChild(button);}
        window.CList.ui.startupRecovery?.addReset(root);
        showModal(root);
    }
};

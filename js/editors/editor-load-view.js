// Loading UI only. Controllers supply choices and action callbacks.
window.CList.ui.editorLoad = {
    chooseEditor(options, target, select, cancel) {
        const root = target && target.isConnected !== false ? target : window.CList.ui.view.loadOptions;
        if (!root) throw new Error('Editor choices are unavailable.');
        root.innerHTML = '';
        const tip = document.createElement('p'); tip.className = 'list-tip';
        tip.textContent = 'More than one editor can open this content — choose one:'; root.appendChild(tip);
        const list = document.createElement('div'); list.className = 'account-list';
        for (const option of options) {
            const button = document.createElement('button'); button.className = 'btn-small account-button';
            const icon = document.createElement('span'); icon.className = 'material-icons'; icon.textContent = option.icon || 'edit';
            const name = document.createElement('span'); name.textContent = option.label || option.key;
            button.appendChild(icon); button.appendChild(name);
            button.onclick = () => select(option.key); list.appendChild(button);
        }
        root.appendChild(list);
        const button = document.createElement('button'); button.className = 'btn-small btn-secondary';
        button.textContent = 'Cancel'; button.onclick = cancel; root.appendChild(button);
    },
    chooseCollection(parsed, format, target, select, native, cancel) {
        _offerCollectionChoice(parsed, format, { renderTarget: target, onCollection: select, onNative: native, onCancel: cancel });
    },
    reviewEditor(canReplace, target, actions, {scope} = {}) {
        const root = target && target.isConnected !== false ? target : window.CList.ui.view.loadOptions;
        if (!root) throw new Error('Editor review is unavailable.');
        root.innerHTML = '';
        const title = document.createElement('p'); title.className = 'list-tip-title';
        title.textContent = scope==='active-part'?'Content detected in the selected source file.':'Content detected in the destination editor.'; root.appendChild(title);
        const message = document.createElement('p'); message.className = 'list-tip';
        message.textContent = scope==='active-part'?'Replace this source or insert the loaded text into it. Other project files stay unchanged.':'This editor already has content.'; root.appendChild(message);
        const row = document.createElement('div'); row.className = 'published-page-confirm';
        const button = (label, action, secondary = false) => {
            const element = document.createElement('button'); element.className = secondary ? 'btn-small btn-secondary' : 'btn-small';
            element.textContent = label; element.onclick = action; row.appendChild(element);
        };
        if (canReplace) {if(scope!=='active-part')button('New (insert into blank editor)', actions.new);button(scope==='active-part'?'Replace selected source':'Replace',actions.replace);}
        button(scope==='active-part'?'Insert into selected source':'Insert', actions.insert); button('Cancel', actions.cancel, true);
        root.appendChild(row);
    },
    reviewDocument(target,open,cancel){
        const root=target&&target.isConnected!==false?target:window.CList.ui.view.loadOptions;
        if(!root)throw Error('Document choices are unavailable.');root.textContent='';
        const message=document.createElement('p');message.textContent='Open this saved project as a new local document? The current shared document will not be overwritten. Save any unsaved local project before continuing.';root.appendChild(message);
        for(const [caption,run] of [['Open project',open],['Cancel',cancel]]){const button=document.createElement('button');button.className=caption==='Cancel'?'btn-small btn-secondary':'btn-small';button.textContent=caption;button.onclick=run;root.appendChild(button);}
    },
    reviewCollection(open, cancel) {
        const message = document.createElement('p');
        message.textContent = 'The collection editor already has content. Open this collection in its place?';
        buildDialogModal('Open collection', message, [
            { label: 'Cancel', secondary: true, onClick: close => { close(); return cancel(); } },
            { label: 'Open collection', onClick: close => { close(); return open(); } },
        ]);
    },
    preparingReview() { openRightPane(); this.removeModal(); },
    removeModal() { document.getElementById('generic-modal')?.remove(); },
    finished() { closeLoadSurfaces(); },
    error(error) { console.error('Editor load failed:', error); showErrorModal(error.message || String(error), { title: 'Editor load failed' }); },
};

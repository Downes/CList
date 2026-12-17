function createCollabDocumentsView(doc = document, ui = window.CList.ui.view) {
    const container = ui.loadOptions;
    if (!container?.isConnected) throw Error('The Load panel is no longer available.');
    const root = doc.createElement('div'); root.className = 'collab-documents'; container.textContent = ''; container.appendChild(root);
    const alive = () => root.isConnected && root.parentNode === container && ui.loadOptions === container;
    const message = text => { root.textContent = ''; const tip = doc.createElement('p'); tip.className = 'list-tip'; tip.textContent = text; root.appendChild(tip); };
    return {
        alive,
        loading: () => message('Loading documents…'),
        show(documents, select, title) {
            message(documents.length ? documents.length + ' documents — select one to open' : 'No documents yet — enter a document ID in the Collab editor to create one.');
            const list = doc.createElement('div'); list.className = 'account-list'; root.appendChild(list);
            documents.forEach(record => {
                const button = doc.createElement('button'); button.className = 'btn-small account-button';
                const types={richtext:{icon:'groups',label:'Collab'},slides:{icon:'co_present',label:'Slides'},latex:{icon:'functions',label:'LaTeX'}};
                const type=Object.prototype.hasOwnProperty.call(types,record.format)?types[record.format]:{icon:null,label:'Unknown document type'};
                const icon = doc.createElement('span'); icon.className = type.icon ? 'material-icons' : ''; icon.textContent = type.icon || '?'; icon.setAttribute('aria-hidden','true');
                const name = doc.createElement('span'); name.textContent = record.title || 'Untitled document · ' + title(record.id); button.title = type.label+' · '+record.id;button.setAttribute('aria-label',type.label+': '+name.textContent); button.append(icon, name);
                const current = () => alive() && button.isConnected && button.parentNode === list && list.parentNode === root;
                button.onclick = () => { if (current()) return select(record, current); };
                list.appendChild(button);
            });
        },
        busy(value) { root.querySelectorAll('.account-button').forEach(button => { button.disabled = value; }); },
        error(error, retry) {
            console.error('Collab document list failed:', error); root.textContent = '';
            showServiceError(root, 'Could not load documents', error.message || String(error));
            const button = doc.createElement('button'); button.className = 'btn-small btn-interior'; button.textContent = 'Retry';
            button.onclick = () => { if (alive() && button.parentNode === root) return retry(); }; root.appendChild(button);
        },
        openError(error) {
            console.error('Collab document opening failed:', error);
            if (alive()) showServiceError(root, 'Collab connection failed', error.message || String(error));
            else showStatusMessage('Collab connection failed. Please reopen the document list to try again.');
        }
    };
}

function chooseLegacyCollabDocumentFormat(record,current,doc=document) {
    return new Promise(resolve=>{
        let finished=false,dialog,modal,observer;
        const body=doc.createElement('p');body.textContent='This older document has no recorded format. Choose the editor for '+(record.title || record.id)+'. This does not convert or change its access.';
        const finish=format=>{if(finished)return;finished=true;observer?.disconnect();modal?.removeEventListener('keydown',key);if(doc.getElementById('generic-modal')===modal)dialog.close();resolve(current()?format:null);};
        const key=event=>{if(event.key==='Escape'){event.preventDefault();finish(null);}};
        dialog=buildDialogModal('Open older collaboration document',body,[
            ...[['Collab','richtext'],['Slides','slides'],['LaTeX','latex']].map(([label,format])=>({label,onClick:()=>finish(format)})),
            {label:'Cancel',secondary:true,onClick:()=>finish(null)}]);
        modal=doc.getElementById('generic-modal');modal?.addEventListener('keydown',key);
        if(typeof MutationObserver==='function'){observer=new MutationObserver(()=>{if(doc.getElementById('generic-modal')!==modal)finish(null);});observer.observe(doc.body,{childList:true,subtree:true});}
    });
}

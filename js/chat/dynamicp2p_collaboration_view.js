function createP2pCollaborationView(doc = document) {
    const root = doc.getElementById('chat-messages');
    return {
        alive: () => !!root?.isConnected && doc.getElementById('chat-messages') === root,
        choose: (discussion,current) => chooseChatDocument(discussion,current,doc),
        capture: () => Array.from(root?.children || [], row => ({
            html: row.innerHTML, text: row.textContent || '', shared: !!row.querySelector('.chat-share-card')
        })),
        error(error) {
            console.error('Could not start document from chat:', error);
            showErrorModal(error.message || String(error), { title: 'Could not start document' });
        }
    };
}


function chooseChatDocument(discussion,current,doc=document) {
    return new Promise(resolve=>{
        const body=doc.createElement('div'),label=doc.createElement('label'),title=doc.createElement('input');
        label.textContent='Document title';title.value=discussion?String(discussion):'Shared document';label.appendChild(title);
        const formatLabel=doc.createElement('label'),format=doc.createElement('select');formatLabel.textContent='Document type';
        for(const [value,text] of [['richtext','Collab'],['slides','Slides'],['latex','LaTeX']]){const option=doc.createElement('option');option.value=value;option.textContent=text;format.appendChild(option);}
        format.value='richtext';formatLabel.appendChild(format);
        const notice=doc.createElement('p');notice.textContent='Create a blank document and send an editing invitation to this discussion. Chat messages are not copied.';
        const error=doc.createElement('p');error.className='error-message';error.hidden=true;error.setAttribute('role','alert');body.append(label,formatLabel,notice,error);
        let settled=false,observer,dialog,modal;
        const finish=result=>{if(settled)return;settled=true;observer?.disconnect();modal?.removeEventListener('keydown',key);if(doc.getElementById('generic-modal')===modal)dialog.close();resolve(current()?result:null);};
        const create=()=>{if(!current()){finish(null);return;}const text=title.value.trim();if(!text){error.textContent='Enter a document title.';error.hidden=false;title.focus();return;}finish({format:format.value,title:text});};
        const key=event=>{if(event.key==='Escape'){event.preventDefault();finish(null);}else if(event.key==='Enter'&&!event.isComposing){event.preventDefault();create();}};
        dialog=buildDialogModal('Start shared document',body,[{label:'Create and share',onClick:create},{label:'Cancel',secondary:true,onClick:()=>finish(null)}]);
        modal=doc.getElementById('generic-modal');modal?.addEventListener('keydown',key);
        if(typeof MutationObserver==='function'){observer=new MutationObserver(()=>{if(doc.getElementById('generic-modal')!==modal||!current())finish(null);});observer.observe(doc.body,{childList:true,subtree:true});}
        title.focus();
    });
}

function createP2pDiscussionActionView(doc = document) {
    const root = doc.getElementById('chat-section'), input = doc.getElementById('discussionNameInput');
    const publicChoice = doc.getElementById('discussionPublicCheckbox');
    const create = doc.getElementById('advertiseDiscussionButton'), leave = doc.getElementById('endDiscussionButton');
    let controls = [],cancelName=null;
    const alive = () => !!root?.isConnected && doc.getElementById('chat-section') === root
        && [input, publicChoice, create, leave].every(node => node && root.contains(node));
    return {
        alive,
        accepts: (origin, kind) => !origin || origin === (kind === 'create' ? create : leave),
        values: () => ({ name: input.value.trim(), public: !!publicChoice.checked }),
        setName(name) { if(alive())input.value=name; },
        requestName({isCurrent}) {
            cancelName?.();
            return new Promise(resolve=>{
                const form=doc.createElement('form'),label=doc.createElement('label'),field=doc.createElement('input');
                label.textContent='Discussion name';field.type='text';field.required=true;label.appendChild(field);form.appendChild(label);
                let finished=false,observer;
                const finish=name=>{if(finished)return;finished=true;observer?.disconnect();
                    if(doc.getElementById('generic-modal')===modal)dialog.close();cancelName=null;resolve(name);};
                const submit=()=>{if(!isCurrent()){finish(null);return;}const name=field.value.trim();if(!name){field.focus();return;}finish(name);};
                const dialog=buildDialogModal('Create new discussion',form,[
                    {label:'Cancel',secondary:true,onClick:()=>finish(null)},
                    {label:'Create',onClick:submit},
                ]);
                const modal=doc.getElementById('generic-modal');cancelName=()=>finish(null);
                form.addEventListener('submit',event=>{event.preventDefault();submit();});
                field.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();finish(null);}});
                if(typeof MutationObserver==='function'){observer=new MutationObserver(()=>{if(doc.getElementById('generic-modal')!==modal)finish(null);});observer.observe(doc.body,{childList:true,subtree:true});}
                field.focus();
            });
        },
        render(state, callbacks) {
            if (!alive()) return;
            for (const button of controls) button.onclick = null; controls = [];
            let status = root.querySelector('#chat-discussion-status');
            if (!status) { status = doc.createElement('div'); status.id = 'chat-discussion-status'; status.setAttribute('role', 'status'); root.appendChild(status); }
            status.innerHTML = '';
            if (state.phase !== 'complete' && state.message?.trim()) {
                const text = doc.createElement('p'); text.className = ['rejected', 'uncertain', 'effects-error'].includes(state.phase) ? 'error-message' : 'feed-status-message';
                text.textContent = state.message; status.appendChild(text);
            }
            create.disabled = leave.disabled = ['pending', 'capturing', 'uncertain', 'checking', 'review', 'effects-error'].includes(state.phase);
            for (const [key, label] of [['check', 'Check discussion list'], ['retry', 'Retry original request'], ['effects', 'Retry local updates'], ['dismiss', 'Done']]) {
                if (!callbacks[key] || state.phase === 'complete') continue;
                const button = doc.createElement('button'); button.type = 'button'; button.className = 'btn-small btn-interior';
                button.textContent = label; button.onclick = callbacks[key]; controls.push(button); status.appendChild(button);
            }
        },
        active(value) {
            const start = doc.getElementById('discussion-button-div'), end = doc.getElementById('end-discussion-div');
            if (start) start.style.display = value ? 'none' : 'block';
            if (end) end.style.display = value ? 'block' : 'none';
            const listing=doc.getElementById('discussionListDiv');
            if(listing)listing.style.display=value?'none':'block';
            doc.body.classList.toggle('chat-active', value);
            root?.classList.toggle('chat-in-discussion', value);
            const heading=doc.getElementById('chat-current-discussion');
            if(heading){heading.hidden=!value;heading.textContent=value?'Current discussion: '+(typeof activeDiscussionName==='string'&&activeDiscussionName||'Direct chat'):'';}
        },
        dispose() { cancelName?.();for (const button of controls) button.onclick = null; controls = []; }
    };
}

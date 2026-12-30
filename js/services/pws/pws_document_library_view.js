// Read-pane list for CList-managed encrypted documents. Literal DOM only:
// never send private titles, addresses or bodies through generic feed hooks.
async function pwsReadDocumentList(account,context){
    const clist=window.CList,container=clist.ui.view.feedContainer;
    const use=clist.serviceAccess.capture('PWS');
    const valid=()=>context.isCurrent()&&use.current()&&clist.ui.view.feedContainer===container;
    if(!valid())return;
    const list=document.createElement('section');container.replaceChildren(list);
    const current=()=>valid()&&list.parentNode===container;
    context.signal.addEventListener('abort',()=>list.remove(),{once:true});
    const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Loading documents...';list.appendChild(status);
    const deps=pwsCaptureSetup(current);
    try{
        if(!account&&!await readPwsIdentity(deps.storage)){
            if(current())status.textContent='No saved shared documents.';return;
        }
        const rows=await pwsListSavedDocuments(deps);
        if(!current())return;
        const groups=pwsGroupDocumentRows(rows,account);
        status.textContent=groups.length?'':account?'No saved documents in this Space.':'No saved shared documents.';
        status.hidden=!!groups.length;
        const button=(parent,label,action,icon)=>{
            const b=document.createElement('button');b.type='button';b.className=icon?'clist-action-btn':'btn-small btn-interior';
            b.title=label;b.setAttribute('aria-label',label);
            if(icon){const symbol=document.createElement('span');symbol.className='material-icons md-18 md-light';symbol.textContent=icon;b.appendChild(symbol);}
            else b.textContent=label;
            b.onclick=async()=>{if(!current()||!b.isConnected||b.disabled)return;b.disabled=true;
                try{await action(b);}catch(error){if(current()){status.hidden=false;status.textContent=error.message||'Document operation failed.';}}
                finally{if(current()&&b.isConnected)b.disabled=false;}};
            parent.appendChild(b);return b;
        };
        for(const {document:row,records} of groups){
            const article=document.createElement('article');article.className='status-box';
            const main=document.createElement('div');main.className='status-content';
            const title=document.createElement('strong');title.textContent=row.title;main.appendChild(title);
            const actions=document.createElement('div'),body=document.createElement('div'),clistActions=document.createElement('div');
            actions.className='status-actions';clistActions.className='clist-actions';body.className='entry-full-content';body.hidden=true;
            main.append(actions,body);article.append(main,clistActions);list.appendChild(article);
            const read=active=>{const setup=pwsCaptureSetup(active);return pwsOpenSavedDocument(row.id,row.role,{...setup,fetch:(url,init)=>setup.fetch(url,{...init,signal:context.signal})});};
            if(row.canOpen)button(clistActions,'Load into editor',async()=>{
                const active=()=>current()&&article.isConnected;
                const before=clist.state?.editorLoading?.id;
                const result=await read(active);
                if(!active())return;
                if(!result.allowed)throw Error('Document access denied or grant expired.');
                if(!await clist.startup.ensureGroups(null,active)||!active()||before!==clist.state?.editorLoading?.id)return;
                openRightInterface('load-instructions');
                // Explicit, reviewed editor load: no private resource URL or authority
                // enters loaded-page metadata, and never select a hosted editor.
                await loadSavedPage({type:'text/plain',value:result.document.text,recognized:true,chosenEditor:'texteditor'},
                    {title:result.document.title,documentTitle:result.document.title,references:result.document.references||[]},clist.ui.view.loadOptions,()=>closeLoadSurfaces(),active);
            },'arrow_forward');
            if(row.canOpen)button(actions,'Expand',async b=>{
                if(!body.hidden){body.hidden=true;body.replaceChildren();b.title='Expand';b.setAttribute('aria-label','Expand');b.querySelector('span').textContent='zoom_out_map';return;}
                body.hidden=false;body.textContent='Loading document...';
                const active=()=>current()&&article.isConnected&&!body.hidden;
                try{
                    const result=await read(active);
                    if(!active())return;
                    body.replaceChildren();
                    const content=document.createElement('p');content.style.whiteSpace='pre-wrap';content.style.overflowWrap='anywhere';
                    if(result.allowed)title.textContent=result.document.title;
                    content.textContent=result.allowed?result.document.text:'Document access denied or grant expired.';
                    body.appendChild(content);
                    if(result.allowed&&result.document.references?.length){
                        const label=document.createElement('strong');label.textContent='References';body.appendChild(label);
                        const refs=document.createElement('ol');
                        for(const ref of result.document.references){const li=document.createElement('li');li.textContent=[ref.author_name,ref.title,ref.feed,ref.url].filter(Boolean).join(' | ');refs.appendChild(li);}
                        body.appendChild(refs);
                    }
                    b.title='Collapse';b.setAttribute('aria-label','Collapse');b.querySelector('span').textContent='zoom_in_map';
                }catch(error){if(active())body.textContent=error.message||'Could not open document.';}
            },'zoom_out_map');
            if(row.role==='owner'&&records.some(r=>r.recipient)){
                const grants=document.createElement('div');grants.hidden=true;main.appendChild(grants);
                button(actions,'Sharing permissions',()=>{grants.hidden=!grants.hidden;},'group');
                for(const grant of records.filter(r=>r.recipient)){
                    const entry=document.createElement('div');entry.textContent=grant.recipient+' | '+({revoked:'Revocation confirmed',uncertain:'Revocation unconfirmed',expired:'Expired',saved:'Granted'}[grant.state]||grant.state)+' | expires '+grant.expires;grants.appendChild(entry);
                    if(grant.canRevoke)button(entry,'Revoke',async()=>{
                        if(!window.confirm('Revoke this grant for '+grant.recipient+'?'))return;
                        await pwsRevokeLibraryDocument(grant.id,pwsCaptureSetup(current));
                        if(current())await pwsReadDocumentList(account,context);
                    });
                }
            }
            if(row.role==='recipient'){
                const details=document.createElement('div');details.hidden=true;main.appendChild(details);
                button(actions,'Saved access',()=>{details.hidden=!details.hidden;},'info');
                for(const grant of records){
                    const entry=document.createElement('div');entry.textContent='Expires '+grant.expires;details.appendChild(entry);
                    button(entry,'Forget',async()=>{
                        if(!window.confirm('Remove this saved access? The owner document is not deleted.'))return;
                        await pwsForgetReceivedDocument(grant.id,pwsCaptureSetup(current));
                        if(current())await pwsReadDocumentList(account,context);
                    });
                }
                if(!row.canOpen)body.textContent='Grant expired.',body.hidden=false;
            }
            if(row.state==='storage-unconfirmed'){const note=document.createElement('p');note.textContent='Storage outcome unconfirmed';main.appendChild(note);}
        }
    }catch(error){if(current()){status.hidden=false;status.textContent=error.message||'Could not list documents.';}}
}

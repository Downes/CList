function createCollabShareView(doc = document, show = showModal) {
    const root = doc.createElement('div'); root.className='collab-share-panel'; let modal = null;
    const heading = doc.createElement('h3'), label = doc.createElement('label'), check = doc.createElement('input'); check.type = 'checkbox'; check.id = 'collab-anon-check';
    const text = doc.createElement('span'); text.textContent = 'Allow anyone to read and edit (no login required)'; label.append(check,text);
    const review = doc.createElement('button'); review.className = 'btn-small btn-interior'; review.textContent = 'Check current settings';
    const settings = doc.createElement('p'), feedback = doc.createElement('p'); root.append(heading,label,review,settings,feedback);
    const alive = () => !!root.isConnected && doc.getElementById('generic-modal') === modal && !!modal?.contains(root);
    const message = (node, value, error = false) => { node.className = error ? 'error-message' : ''; node.textContent = value; };
    return {
        alive,
        mount(target, actions) {
            heading.textContent = target.editorName ? 'Share this ' + target.editorName : 'Share “' + target.title + '”';
            if(target.editorName){const name=doc.createElement('p');name.textContent='Document title: '+target.title;root.insertBefore(name,label);}
            if(target.accessSettings === false){label.hidden=true;review.hidden=true;settings.hidden=true;}
            if(target.invitationHolder || target.forwardOnly){const notice=doc.createElement('p');notice.textContent=target.links.edit?'Anyone holding this editing link can edit. This forwards the same invitation; only its owner can change access.':'Anyone holding this reading link can read. This forwards the same invitation; only its owner can change access.';root.insertBefore(notice,feedback);}
            check.onchange = () => { if (alive()) actions.save(check.checked); }; review.onclick = () => { if (alive()) return actions.load(); };
            for (const [mode,caption] of [['edit','Co-edit link'],['read','Read-only link']]) {
                if(!target.links[mode])continue;
                const row = doc.createElement('div'), title = doc.createElement('h4'), link = doc.createElement('code'); title.textContent = caption; link.className = 'share-link-code'; link.textContent = target.links[mode]; row.append(title,link);
                for (const [name,run] of [['Copy',()=>actions.copy(mode)],...(!target.forwardOnly && target.discussion ? [['Chat',()=>actions.chat(mode)]] : []),...(!target.forwardOnly ? [['Post',()=>actions.post(mode)]] : [])]) {
                    const button = doc.createElement('button'); button.className = 'btn-small btn-interior'; button.textContent = name; button.onclick = () => { if (alive() && button.parentNode === row) return run(); }; row.appendChild(button);
                }
                root.appendChild(row);
            }
            show(root,{wide:true}); modal = doc.getElementById('generic-modal');
        },
        render(model) { if (alive()) { check.checked = model.confirmed ?? false; check.indeterminate = model.confirmed === null || model.blocked; check.disabled = model.busy || model.blocked || model.confirmed === null; review.disabled = model.busy; } },
        message: (value,error) => message(settings,value,error),
        error(error) { console.error('Collab sharing settings failed:',error); message(settings,error.message || String(error),true); },
        feedback: {
            status: value => { if (alive()) message(feedback,value); },
            error(error) { if (alive()) { console.error('Collab share action failed:',error); message(feedback,error.message || String(error),true); } }
        },
        close() { if (alive()) modal.remove(); }
    };
}

function createCollabInvitationView(doc=document,show=showModal) {
    const root=doc.createElement('div');root.className='collab-share-panel';let modal=null,actions=null,target=null,version=0;
    const heading=doc.createElement('h3'),name=doc.createElement('p'),availability=doc.createElement('p');
    const label=doc.createElement('label'),hosted=doc.createElement('input');hosted.type='checkbox';hosted.id='collab-hosted-editor-check';
    const labelText=doc.createElement('span');labelText.textContent='Allow the hosted standalone editor';label.className='collab-hosted-editor-option';label.append(hosted,labelText);
    const rows=doc.createElement('div'),message=doc.createElement('p'),feedback=doc.createElement('p');
    rows.className='collab-invitation-list';message.hidden=true;feedback.hidden=true;
    const readSection=doc.createElement('section'),editSection=doc.createElement('section'),accessSection=doc.createElement('section');
    const readRows=doc.createElement('div'),editRows=doc.createElement('div');readRows.className=editRows.className='collab-created-links';
    const readHeading=doc.createElement('h3'),editHeading=doc.createElement('h3'),readName=doc.createElement('p'),editName=doc.createElement('p');
    readHeading.textContent='Reading Invitation';editHeading.textContent='Editing Invitation';
    const accessHeading=doc.createElement('h3');accessHeading.textContent='Access Settings';accessSection.appendChild(accessHeading);
    readSection.append(readHeading,readName,readRows);editSection.append(editHeading,editName,editRows);accessSection.append(name,availability,rows,label);
    const helpSection=doc.createElement('section'),helpHeading=doc.createElement('h3');helpHeading.textContent='Help';helpSection.className='collab-sharing-help';helpSection.appendChild(helpHeading);
    const helpIntro=doc.createElement('p');helpIntro.className='collab-sharing-help-intro';helpIntro.textContent='This dialogue creates links that allow you to share read or edit access to your document. To edit the document in CList, select Load - From URL and paste the link into the the field. People who do not use CList may edit or read the document in a stand-alone website, if this option has been selected here.';helpSection.appendChild(helpIntro);
    for(const [title,description] of [
        ['Access settings','Shows existing invitations and settings.'],
        ['Create Reading invitation','Create a link that lets anyone with it to read the document.'],
        ['Create Editing Invitation','Create a link that lets anyone with it to edit the document.'],
        ['Revoke','Stops further access through that invitation.'],
        ['Copy','Copies the invitation URL to your clipboard.'],
        ['Allow standalone editing','Allows editing on the Collab website as well as in CList. When unchecked, editing is available inside CList only.'],
        ['Read in CList','Opens a reading invitation in the Read pane.'],
        ['Chat','Posts the invitation to an open chat.'],
        ['Post','Edit and post the invitation publicly'],
        ['Public stream','Publishes the invitation to your public activity stream.']
    ]){const paragraph=doc.createElement('p'),term=doc.createElement('strong');term.textContent=title+': ';paragraph.appendChild(term);paragraph.appendChild(doc.createTextNode(description));helpSection.appendChild(paragraph);}
    root.append(heading,accessSection,readSection,editSection,helpSection,message,feedback);
    const alive=()=>!!root.isConnected&&doc.getElementById('generic-modal')===modal&&!!modal?.contains(root);
    const text=(node,value,error=false)=>{node.hidden=!value;node.className=error?'error-message':'';node.textContent=value;};
    const button=(container,caption,run)=>{const b=doc.createElement('button');b.className='btn-small btn-interior';b.textContent=caption;b.onclick=()=>{if(alive())return run();};container.appendChild(b);return b;};
    let createRead,createEdit;
    return {
        alive,
        mount(value,callbacks){
            target=value;actions=callbacks;heading.textContent=target.editorName?'Share this '+target.editorName:'Share document';name.textContent='Document title: '+target.title;
            readName.textContent='You are sharing read access to: '+target.title;editName.textContent='You are sharing edit access to: '+target.title;
            createRead=button(readSection,'Create reading link',()=>actions.create('read'));
            createEdit=button(editSection,'Create editing link',()=>actions.create('edit'));
            readSection.insertBefore(createRead,readRows);editSection.insertBefore(createEdit,editRows);
            hosted.onchange=()=>{if(alive())return actions.policy(hosted.checked);};
            label.hidden=!target.capabilities?.hostedEditingPolicy;
            const format=target.document?.format||target.format;
            const readers=target.capabilities?.hostedReaders||[],editors=target.capabilities?.hostedEditors||[];
            const hostedRead=readers.includes(format),hostedEdit=editors.includes(format);
            text(availability,hostedRead && hostedEdit
                ? ''
                : hostedRead ? 'Reading is supported in CList and the standalone reader. Editing is supported in CList only.'
                : hostedEdit ? 'Reading is supported in CList only. This server also supports standalone editing.'
                : (['richtext','slides','latex'].includes(format) ? 'Reading and editing links open in CList. Standalone tools for this format are not available on this server.' : 'Editing links open in CList. Standalone tools and CList reading for this format are not available yet.'));
            show(root,{wide:true,sections:[{label:'Access settings',icon:'settings',content:accessSection,onSelect:()=>{if(alive())return actions.load();}},{label:'Create Reading invitation',icon:'link',content:readSection},{label:'Create Editing Invitation',icon:'edit',content:editSection},{label:'Help',icon:'help_outline',content:helpSection}]});modal=doc.getElementById('generic-modal');
        },
        render(model){
            if(!alive())return;const rendered=++version;
            hosted.checked=!!model.document?.hostedEditingEnabled;hosted.disabled=model.busy||model.blocked||!model.document;
            const disabled=model.busy||model.blocked||!model.document;
            createRead.disabled=disabled || (!['richtext','slides','latex'].includes(target.document?.format) && !target.capabilities?.hostedReaders?.includes(target.document?.format));createEdit.disabled=disabled;
            createRead.hidden=!target.capabilities?.invitation?.roles.includes('read');
            createEdit.hidden=!target.capabilities?.invitation?.roles.includes('edit');
            if(model.document?.title){name.textContent='Document title: '+model.document.title;readName.textContent='You are sharing read access to: '+model.document.title;editName.textContent='You are sharing edit access to: '+model.document.title;}
            rows.textContent='';readRows.textContent='';editRows.textContent='';
            if(!model.rows.length){const p=doc.createElement('p');text(p,'No invitations.');rows.appendChild(p);}
            for(const item of model.rows){
                const row=doc.createElement('div'),caption=doc.createElement('h4'),details=doc.createElement('p');
                caption.textContent=item.record.role==='edit'?'Editing invitation':'Reading invitation';caption.title=item.record.id;
                details.textContent=item.record.role==='edit'?'Anyone with this link can edit the document.':'Anyone with this link can read the document.';
                const valid=()=>alive()&&version===rendered&&row.parentNode===destination;
                // Access lists every server invitation, even when its private link is unavailable.
                const accessRow=doc.createElement('div');accessRow.className='collab-invitation-row';
                const accessCurrent=()=>alive()&&version===rendered&&accessRow.parentNode===rows;
                const revoke=button(accessRow,'Revoke',()=>{if(accessCurrent())return actions.revoke(item.record.id);});revoke.disabled=!item.active||model.busy||model.blocked;
                const copy=button(accessRow,'Copy',()=>{if(accessCurrent()&&item.link)return actions.copy(item.record.id);});copy.disabled=!item.link||model.busy||model.blocked;
                if(!item.link)copy.title=item.active?'Private link unavailable in this session.':'Invitation revoked or expired.';
                const info=doc.createElement('span');info.textContent=caption.textContent+' — '+(item.active?'Active':'Revoked or expired')+' — '+item.record.id;accessRow.appendChild(info);
                rows.appendChild(accessRow);
                const destination=item.record.role==='edit'?editRows:readRows;
                if(item.link){
                    const code=doc.createElement('code');code.className='share-link-code';code.textContent=item.link;row.append(details,code);
                    const options=doc.createElement('div');row.appendChild(options);
                    for(const [caption,action]of [...(item.record.role==='read' && ['richtext','slides','latex'].includes(target.document?.format || target.format) && typeof actions.open==='function' ? [['Read in CList','open']] : []),['Copy','copy'],...(target.discussion?[['Chat','chat']]:[]),['Post','post'],['Public stream','activity']]) {
                        const actionButton=button(options,caption,()=>{if(valid())return actions[action](item.record.id);});
                        actionButton.disabled=model.busy||model.blocked;
                    }
                }
                if(item.link)destination.appendChild(row);
            }
        },
        message:(value,error)=>{if(alive())text(message,value,error);},
        error(error){console.error('Document invitation sharing failed:',error);if(alive())text(message,error.message||String(error),true);},
        feedback:{
            status:value=>{if(alive())text(feedback,value);},
            error(error){console.error('Document invitation action failed:',error);if(alive())text(feedback,error.message||String(error),true);}
        },
        close(){version++;if(alive())modal.remove();}
    };
}


function createDocumentAnnouncementView(doc=document) {
    const root=doc.createElement('div'),heading=doc.createElement('h3'),notice=doc.createElement('p'),select=doc.createElement('select'),label=doc.createElement('label'),message=doc.createElement('textarea'),feedback=doc.createElement('p'),publish=doc.createElement('button'),check=doc.createElement('button'),repair=doc.createElement('button'),update=doc.createElement('button'),close=doc.createElement('button');
    let modal=null;
    heading.textContent='Publish document announcement';select.setAttribute('aria-label','Public stream destination');message.rows=4;label.textContent='Message';label.appendChild(message);
    publish.className=check.className=repair.className=update.className='btn-small btn-interior';close.className='btn-small btn-interior btn-secondary';
    publish.textContent='Publish publicly';check.textContent='Check published stream';check.hidden=true;repair.textContent='Save stream settings';repair.hidden=true;update.textContent='Update existing stream';update.hidden=true;close.textContent='Close';
    feedback.className='';root.append(heading,notice,select,label,publish,check,repair,update,close,feedback);
    const alive=()=>root.isConnected&&doc.getElementById('generic-modal')===modal;
    return {alive,
        mount(target,accounts,actions){
            notice.textContent='This is a public announcement, not a followers-only message. Anyone reading the stream can obtain this '+(target.mode==='edit'?'editing':'reading')+' link. '+target.title;
            for(const account of accounts){const option=doc.createElement('option');option.value=account.key;option.textContent=account.label;select.appendChild(option);}
            if(accounts.length)select.value=accounts[0].key;publish.disabled=!accounts.length;
            if(!accounts.length)feedback.textContent='Add and enable a CListBin account with bin publishing permission first.';
            publish.onclick=()=>{if(alive())return actions.publish(select.value,message.value);};check.onclick=()=>{if(alive())return actions.check();};repair.onclick=()=>{if(alive())return actions.repair();};update.onclick=()=>{if(alive())return actions.update();};close.onclick=()=>{if(alive())modal.remove();};
            showModal(root,{wide:true});modal=doc.getElementById('generic-modal');
        },
        busy(value,attempted=false){if(!alive())return;publish.disabled=value||attempted||!select.children.length;select.disabled=message.disabled=value||attempted;check.hidden=!attempted;update.hidden=!attempted;check.disabled=repair.disabled=update.disabled=value;},
        message(text,error=false){if(alive()){feedback.className=error?'error-message':'';feedback.textContent=text;}},
        recovery(receipt){if(alive())repair.hidden=!receipt?.catalogMetadata||!!receipt.metadataSaved;},
        result(receipt){if(!alive())return;repair.hidden=!receipt?.catalogMetadata||!!receipt.metadataSaved;feedback.className='';feedback.textContent=receipt?.metadataSaved===false?'The announcement is public, but its saved stream settings are not confirmed. Save stream settings without republishing. ':'Public stream updated. Followers can read the announcement. If this is your first public stream, use Me → Update DID to advertise it. ';const url=receipt?.activityPub?.url;try{const parsed=new URL(url);if(!['https:','http:'].includes(parsed.protocol)||parsed.username||parsed.password)return;const link=doc.createElement('a');link.href=parsed.href;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open public stream';feedback.appendChild(link);}catch{}}
    };
}

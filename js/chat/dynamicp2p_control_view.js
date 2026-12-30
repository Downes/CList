function createP2pControlView(doc = document) {
    const root = doc.getElementById('chat-messages'), actions = doc.getElementById('chat-item-actions');
    const actionRoot=actions||root, shareButton=doc.getElementById('chat-share-document');
    const addAction=row=>actionRoot.appendChild(row);
    const shortName=display=>{
        if(!actions)return display.name;
        try{return decodeURIComponent(new URL(p2pPublicProfileUrl(display.name)).pathname.split('/')[2]);}catch{return display.name;}
    };
    const joinText=display=>shortName(display)+(display.verified?(actions?'':' (verified identity)'):' (unverified)')+(actions?' has joined the chat':' has joined the discussion');
    const promptActions=(title,detail,buttons)=>{
        if(!actions||doc.getElementById('generic-modal')||doc.getElementById('generic-modal-stacked')||doc.getElementById('password-confirmation-modal'))return;
        const box=doc.createElement('div');box.className='chat-share-request';
        const h=doc.createElement('h3'),p=doc.createElement('p');h.textContent=title;p.textContent=detail;box.append(h,p);
        for(const [label,action] of buttons){const b=doc.createElement('button');b.type='button';b.className='btn-small btn-interior';b.textContent=label;b.onclick=()=>{const modal=doc.getElementById('generic-modal');if(!modal?.contains(box))return;modal.remove();action?.();};box.appendChild(b);}
        showModal(box,{hideDefaultClose:true});
        const modal=doc.getElementById('generic-modal');
        modal?.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.contains(box)){e.preventDefault();modal.remove();}});
        box.querySelector('button:last-child')?.focus();
    };
    return {
        alive: () => !!root?.isConnected && doc.getElementById('chat-messages') === root,
        current: handle => !!handle.row.isConnected && (handle.row.parentNode === root || handle.row.parentNode===actionRoot),
        bindShare(callback,available) { if(shareButton){shareButton.onclick=available?callback:null;shareButton.parentNode.hidden=!available;} },
        choosePeer(peers,valid){
            if(peers.length===1)return Promise.resolve(peers[0].channel);
            if(!peers.length||!valid()||doc.getElementById('generic-modal'))return Promise.resolve(null);
            return new Promise(resolve=>{
                const body=doc.createElement('div'),select=doc.createElement('select');select.setAttribute('aria-label','Recipient');
                peers.forEach((p,i)=>{const o=doc.createElement('option');o.value=String(i);o.textContent=p.label;select.appendChild(o);});body.appendChild(select);
                let observer,done=false;const finish=channel=>{if(done)return;done=true;observer?.disconnect();if(doc.getElementById('generic-modal')===modal)dialog.close();resolve(valid()?channel:null);};
                const dialog=buildDialogModal('Share document with',body,[{label:'Continue',onClick:()=>finish(peers[Number(select.value)]?.channel)},{label:'Cancel',secondary:true,onClick:()=>finish(null)}]);
                const modal=doc.getElementById('generic-modal');modal?.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();finish(null);}});
                if(typeof MutationObserver==='function'){observer=new MutationObserver(()=>{if(!valid()||doc.getElementById('generic-modal')!==modal)finish(null);});observer.observe(doc.body,{childList:true,subtree:true});}
            });
        },
        join(model, follow, share, pwsInvite, encryptedInvite) {
            const row = doc.createElement('div'); row.className = 'chat-event';
            const text = doc.createElement('span'); text.textContent = joinText({name:model.username,verified:model.identityVerified}); row.appendChild(text);
            let button = null;
            if (model.canFollow) {
                button = doc.createElement('button'); button.type = 'button'; button.className = 'clist-action-btn'; button.title = 'Follow this person';
                const icon = doc.createElement('span'); icon.className = 'material-icons md-18 md-light'; icon.textContent = 'person_add'; button.appendChild(icon);
                button.onclick = () => follow(button); row.appendChild(button);
            }
            if (model.canShare) {
                button = doc.createElement('button'); button.type = 'button'; button.className = 'btn-small btn-interior';
                button.title = 'Share your public CList identity with this peer'; button.textContent = 'Share identity';
                button.onclick = share; if(actions){const item=doc.createElement('div');item.className='chat-peer-action';item.append(doc.createTextNode(shortName({name:model.username})+' '),button);addAction(item);}else row.appendChild(button);
            }
            let pwsButton=null;
            if(model.canPwsInvite&&!actions){
                pwsButton=doc.createElement('button');pwsButton.type='button';pwsButton.className='btn-small btn-interior';
                pwsButton.textContent='Test private sharing';pwsButton.title='Send a test invitation only; no document is uploaded';
                pwsButton.onclick=pwsInvite;row.appendChild(pwsButton);
            }
            let encryptedButton=null;
            if(model.canEncryptedPws&&!actions){encryptedButton=doc.createElement('button');encryptedButton.type='button';encryptedButton.className='btn-small btn-interior';encryptedButton.textContent='Share document';encryptedButton.onclick=encryptedInvite;row.appendChild(encryptedButton);}
            root.appendChild(row); return { row, button, pwsButton, encryptedButton, label:text, text: text.textContent };
        },
        updateJoin(handle, display) {
            handle.label.textContent=joinText(display);
            handle.text=handle.label.textContent;
        },
        identityClaim(did, alias, verify) {
            const row = doc.createElement('div'); row.className = 'chat-event';
            const text = doc.createElement('span'); text.textContent = alias + ' shared public identity ' + did + ' (not verified). ';
            const button = doc.createElement('button'); button.type='button'; button.className='btn-small btn-interior';
            button.textContent='Verify identity'; button.title='Read the public DID profile without credentials to verify this identity';
            button.onclick=verify; row.append(text,button); addAction(row);
            return {row,button,text,did};
        },
        verified(handle, follow) {
            handle.text.textContent = actions?shortName({name:handle.did})+' (verified) ':'Verified public identity: ' + handle.did + ' ';
            const button=handle.button; button.className='clist-action-btn'; button.title='Follow this person';
            button.textContent=''; const icon=doc.createElement('span'); icon.className='material-icons md-18 md-light';icon.textContent='person_add';button.appendChild(icon);
            button.onclick=()=>follow(button);
        },
        busy(handle, value) { if (handle.button) handle.button.disabled = value; },
        followed(handle) { if (handle.button) { handle.button.title = 'Following'; handle.button.disabled = true; handle.button.querySelector('span').textContent = 'how_to_reg'; } },
        expire(handle) { for(const button of [handle.button,handle.pwsButton,handle.encryptedButton])if(button){button.disabled=true;button.onclick=null;if(actions&&button.parentNode?.classList.contains('chat-peer-action'))button.parentNode.remove();} if(actions&&handle.row.parentNode===actions)handle.row.remove(); },
        pwsPrompt(peerId,decide,valid,encrypted=false,persistAccepted=false) {
            // Do not displace an unrelated local dialog.
            if(doc.getElementById('generic-modal')||doc.getElementById('generic-modal-stacked')||doc.getElementById('password-confirmation-modal'))return null;
            const box=doc.createElement('div');box.id='chat-pws-invitation';box.className='chat-share-request';
            const title=doc.createElement('h3');title.textContent=encrypted?'Private document sharing':'Private sharing test';
            const detail=doc.createElement('p');detail.style.overflowWrap='anywhere';
            detail.textContent=encrypted?'Peer '+peerId+' offers an encrypted document. Accept sends your PWS DID and a signed, temporary public encryption key only to this peer. '+(persistAccepted?'Verified read access will be saved in Shared with me. ':'')+'Opening the document requires a separate action.':'Peer '+peerId+' requests your PWS identity for a test document. Accept sends your PWS DID and a signed proof only to this peer. Reading a test grant requires a separate action.';
            const accept=doc.createElement('button'),decline=doc.createElement('button');
            accept.type=decline.type='button';accept.className=decline.className='btn-small btn-interior';
            accept.textContent='Accept';decline.textContent='Decline';box.append(title,detail,accept,decline);
            const previousFocus=doc.activeElement;
            showModal(box,{hideDefaultClose:true});
            const modal=doc.getElementById('generic-modal');
            if(!modal?.contains(box))return null;
            modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label',title.textContent);
            let active=true,decided=false;
            const owns=()=>active&&modal.isConnected&&doc.getElementById('generic-modal')===modal&&modal.contains(box);
            const choose=yes=>{
                if(!owns()||!valid()||decided)return;
                decided=true;accept.disabled=decline.disabled=true;
                return decide(yes,owns);
            };
            accept.onclick=()=>choose(true);decline.onclick=()=>choose(false);decline.focus();
            modal.addEventListener('keydown',event=>{
                if(event.key==='Escape'){event.preventDefault();choose(false);}
                if(event.key==='Tab'){event.preventDefault();(doc.activeElement===accept?decline:accept).focus();}
            });
            return ()=>{
                const wasOwned=owns();active=false;accept.onclick=decline.onclick=null;
                if(wasOwned){modal.remove();if(previousFocus?.isConnected)previousFocus.focus?.();}
            };
        },
        documentCopyChoose(sources,valid,peerName,editors=[]){
            if(!valid()||doc.getElementById('generic-modal')||doc.getElementById('generic-modal-stacked')||doc.getElementById('password-confirmation-modal'))return Promise.resolve(null);
            return new Promise(resolve=>{
                const box=doc.createElement('div'),heading=doc.createElement('h3');box.id='chat-document-copy';heading.textContent='Share document with '+peerName;box.appendChild(heading);
                const field=name=>{const label=doc.createElement('label'),select=doc.createElement('select');label.textContent=name;select.setAttribute('aria-label',name);label.appendChild(select);box.appendChild(label);return select;};
                const add=(select,value,text)=>{const option=doc.createElement('option');option.value=value;option.textContent=text;select.appendChild(option);};
                const location=field('Document locations');
                const documents=doc.createElement('fieldset'),legend=doc.createElement('legend'),list=doc.createElement('div');
                legend.textContent='Documents';documents.setAttribute('aria-label','Documents');list.className='account-list chat-copy-document-list';documents.append(legend,list);box.appendChild(documents);
                const fileLabel=doc.createElement('label');fileLabel.textContent='Choose local file';box.appendChild(fileLabel);
                const file=doc.createElement('input');file.type='file';file.setAttribute('aria-label','Choose local file');fileLabel.appendChild(file);
                const mode=field('Sharing method'),duration=field('Read access expires after');
                const status=doc.createElement('p');status.setAttribute('role','status');box.appendChild(status);
                const send=doc.createElement('button'),cancel=doc.createElement('button');for(const button of [send,cancel]){button.type='button';button.className='btn-small btn-interior';box.appendChild(button);}send.textContent='Send copy';cancel.textContent='Cancel';
                sources.forEach((source,i)=>add(location,String(i),source.label));if(editors.length)add(location,'editor','New shared editor (invite discussion)');location.value='0';
                const editor=field('Editor'),titleLabel=doc.createElement('label'),editorTitle=doc.createElement('input');
                titleLabel.textContent='Document title';editorTitle.value='Shared document';titleLabel.appendChild(editorTitle);box.insertBefore(editor.parentNode,status);box.insertBefore(titleLabel,status);
                editors.forEach(e=>add(editor,e.value,e.label));
                for(const [ms,label] of [[3600000,'1 hour'],[86400000,'24 hours'],[300000,'5 minutes']])add(duration,String(ms),label);duration.value='3600000';
                showModal(box,{hideDefaultClose:true});const modal=doc.getElementById('generic-modal');let done=false,revision=0,rows=[],chosenIndex=-1,busy=false,observer;
                const owns=()=>!done&&valid()&&modal?.isConnected&&doc.getElementById('generic-modal')===modal&&modal.contains(box);
                const finish=value=>{if(done)return;done=true;observer?.disconnect();if(doc.getElementById('generic-modal')===modal&&modal?.contains(box))modal.remove();resolve(value);};
                if(!owns()){finish(null);return;}
                modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label',heading.textContent);
                const selected=()=>sources[Number(location.value)];
                const refresh=()=>{const isEditor=location.value==='editor',source=selected();editor.parentNode.hidden=titleLabel.hidden=!isEditor;if(isEditor){status.hidden=true;documents.hidden=fileLabel.hidden=mode.parentNode.hidden=duration.parentNode.hidden=true;send.textContent='Open shared editor';send.disabled=!editorTitle.value.trim();return;}status.hidden=!status.textContent;duration.parentNode.hidden=mode.value!=='access';mode.parentNode.hidden=!source?.account;send.textContent=mode.value==='access'?'Share access':'Send copy';send.disabled=busy||!source||(source.file?!file.files?.length:chosenIndex<0);};
                const load=async()=>{
                    const seq=++revision,source=selected();if(location.value==='editor'){busy=false;refresh();return;}rows=[];chosenIndex=-1;list.replaceChildren();file.value='';fileLabel.hidden=!source.file;documents.hidden=!!source.file;
                    mode.replaceChildren();add(mode,'copy','Send a copy');if(source.account)add(mode,'access','Share access');mode.value='copy';busy=!source.file;status.textContent=busy?'Loading documents...':'';refresh();
                    const active=()=>owns()&&seq===revision&&source.current();
                    try{if(!source.file){const result=await source.list(active);if(!active())return;rows=result;rows.forEach((row,i)=>{
                        const label=doc.createElement('label'),radio=doc.createElement('input'),title=doc.createElement('span');
                        label.className='btn-small account-button chat-copy-document-row'+(i===0?' selected':'');radio.type='radio';radio.name='chat-copy-document';radio.value=String(i);radio.checked=i===0;
                        title.textContent=row.title||'Untitled';radio.onchange=()=>{if(active()&&radio.checked){list.children[chosenIndex]?.classList.remove('selected');chosenIndex=i;label.classList.add('selected');refresh();}};label.append(radio,title);list.appendChild(label);
                    });chosenIndex=rows.length?0:-1;status.textContent=rows.length?'':'No saved documents.';}}
                    catch(error){if(active())status.textContent=error.message||'Could not list documents.';}
                    finally{if(active()){busy=false;refresh();}}
                };
                location.onchange=load;mode.onchange=refresh;file.onchange=refresh;editorTitle.oninput=refresh;cancel.onclick=()=>finish(null);
                send.onclick=async()=>{
                    if(!owns()||send.disabled)return;if(location.value==='editor'){finish({mode:'editor',format:editor.value,title:editorTitle.value.trim(),current:valid});return;}const source=selected(),row=source.file?file.files[0]:rows[chosenIndex],seq=revision;
                    if(!row||!source.current())return;
                    if(mode.value==='access'&&source.account){finish({mode:'access',account:source.account,sourceId:row.id,title:row.title,ttl:Number(duration.value),current:source.current});return;}
                    const active=()=>owns()&&seq===revision&&source.current();busy=true;location.disabled=documents.disabled=mode.disabled=file.disabled=true;status.textContent='Preparing copy...';refresh();
                    try{const copy=await source.read(row,active);if(active())finish({mode:'copy',copy,current:source.current});}
                    catch(error){if(active())status.textContent=error.message||'Could not read document.';}
                    finally{if(active()){busy=false;location.disabled=documents.disabled=mode.disabled=file.disabled=false;refresh();}}
                };
                modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();finish(null);}});
                if(typeof MutationObserver==='function'){observer=new MutationObserver(()=>{if(!owns())finish(null);});observer.observe(doc.body,{childList:true,subtree:true});}void load();
            });
        },
        documentCopyPrompt(peerId,decide,valid){
            if(doc.getElementById('generic-modal')||doc.getElementById('generic-modal-stacked')||doc.getElementById('password-confirmation-modal'))return null;
            const box=doc.createElement('div'),heading=doc.createElement('h3'),text=doc.createElement('p');box.className='chat-share-request';heading.textContent='Receive a document copy';text.textContent=peerId+' wants to send you a document copy.';box.append(heading,text);
            const accept=doc.createElement('button'),decline=doc.createElement('button');for(const b of [accept,decline]){b.type='button';b.className='btn-small btn-interior';box.appendChild(b);}accept.textContent='Accept';decline.textContent='Decline';
            showModal(box,{hideDefaultClose:true});const modal=doc.getElementById('generic-modal');if(!modal?.contains(box))return null;
            const owns=()=>modal.isConnected&&doc.getElementById('generic-modal')===modal&&modal.contains(box);
            const choose=yes=>{if(owns()&&valid())decide(yes);};accept.onclick=()=>choose(true);decline.onclick=()=>choose(false);decline.focus();modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label',heading.textContent);
            modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();choose(false);}if(e.key==='Tab'){e.preventDefault();(doc.activeElement===accept?decline:accept).focus();}});
            return ()=>{accept.onclick=decline.onclick=null;if(owns())modal.remove();};
        },
        documentCopyReceived(copy,save,valid,openCopy){
            const row=doc.createElement('div');row.className='chat-event';const label=doc.createElement('span');label.textContent='Received copy: '+(copy.title||'Untitled')+' ';const button=doc.createElement('button');button.type='button';button.className='btn-small btn-interior';button.textContent='Save copy to CList';const open=doc.createElement('button');open.type='button';open.className='btn-small btn-interior';open.textContent='Open';open.onclick=()=>{if(valid()&&row.isConnected&&copy)openCopy?.(copy,()=>valid()&&row.isConnected);};row.append(label,open,button);addAction(row);if(actions){this.event('Received: '+(copy.title||'Untitled'));queueMicrotask(()=>valid()&&row.isConnected&&promptActions('Document received',copy.title||'Untitled',[['Open',()=>open.click()],['Save copy',()=>button.click()],['Close',null]]));}this.pwsScroll();
            let busy=false;button.onclick=async()=>{if(busy||!valid()||!row.isConnected)return;busy=true;button.disabled=true;try{await save(copy,()=>valid()&&row.isConnected);if(valid())button.textContent='Copy saved';}catch(error){if(valid()){label.textContent='Could not confirm save: '+(error.message||'Unknown error');button.textContent='Save unconfirmed';}}};
            return {row,button,open};
        },
        pwsScroll() { root.scrollTop=root.scrollHeight; },
        pwsNotice(text) {
            const concise={'Copy invitation sent. No document has been sent yet.':'Copy offered.','Document copy sent.':'Copy sent.','Private document sharing invitation sent. No document uploaded.':'Access offered.','Read access granted. The document remains in your Space.':'Access granted.','Encrypted document grant revoked.':'Access revoked.'};
            if(!actions||concise[text]||/denied|failed|expired|declined|error|could not|unavailable|pending|cancelled|limit/i.test(text)){this.event(actions?(concise[text]||text):text);this.pwsScroll();}
        },
        pwsVerified(did,encrypted=false) { this.pwsNotice(encrypted?'Recipient identity verified. Preparing read access.':'PWS recipient identity verified for this test: '+did+'. No content was shared.'); },
        // Select a saved resource and lifetime before contacting the peer.
        pwsChooseDocument(accounts,listOwned,valid,peerName){
            if(!accounts.length){this.pwsNotice('Connect a PWS account and save a document first.');return Promise.resolve(null);}
            if(!valid()||doc.getElementById('generic-modal')||doc.getElementById('generic-modal-stacked')||doc.getElementById('password-confirmation-modal'))return Promise.resolve(null);
            return new Promise(resolve=>{
                const box=doc.createElement('div'),heading=doc.createElement('h3');heading.textContent='Share document'+(peerName?' with '+peerName+' (unverified)':'');box.appendChild(heading);
                const field=(name)=>{
                    const label=doc.createElement('label');label.textContent=name;
                    const select=doc.createElement('select');select.setAttribute('aria-label',name);select.style.width='100%';
                    label.appendChild(select);box.appendChild(label);return select;
                };
                const add=(select,value,text)=>{const option=doc.createElement('option');option.value=value;option.textContent=text;select.appendChild(option);};
                const spaces=field('Account'),documents=field('Document'),duration=field('Read access expires after');
                for(const [i,account] of accounts.entries())add(spaces,String(i),account.title||'Portable Web Space');
                spaces.value='0';
                for(const [ms,label] of [[3600000,'1 hour'],[86400000,'24 hours'],[300000,'5 minutes']])add(duration,String(ms),label);
                duration.value='3600000';
                const status=doc.createElement('p');status.setAttribute('role','status');box.appendChild(status);
                const send=doc.createElement('button'),cancel=doc.createElement('button');
                for(const b of [send,cancel]){b.type='button';b.className='btn-small btn-interior';box.appendChild(b);}
                send.textContent='Send invitation';cancel.textContent='Cancel';send.disabled=true;
                showModal(box,{hideDefaultClose:true});
                const modal=doc.getElementById('generic-modal');
                let done=false,revision=0,items=[],observer;
                const owns=()=>!done&&valid()&&modal?.isConnected&&doc.getElementById('generic-modal')===modal&&modal.contains(box);
                const finish=choice=>{
                    if(done)return;done=true;observer?.disconnect();
                    if(doc.getElementById('generic-modal')===modal&&modal?.contains(box))modal.remove();
                    resolve(choice);
                };
                if(!owns()){finish(null);return;}
                modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label',heading.textContent);
                const load=async()=>{
                    const sequence=++revision,account=accounts[Number(spaces.value)];
                    items=[];documents.replaceChildren();send.disabled=true;status.hidden=false;status.textContent='Loading documents...';
                    const active=()=>owns()&&revision===sequence&&accounts[Number(spaces.value)]===account;
                    try{
                        const rows=await listOwned(account,active);
                        if(!active())return;
                        items=rows;
                        for(const [i,item] of items.entries())add(documents,String(i),item.title);
                        documents.value='0';send.disabled=!items.length;status.hidden=!!items.length;
                        status.textContent=items.length?'':'No saved documents. Save a document to this account first.';
                    }catch(error){if(active())status.textContent=error.message||'Could not list documents.';}
                };
                spaces.onchange=load;cancel.onclick=()=>finish(null);
                send.onclick=()=>{
                    if(!owns()||send.disabled)return;
                    const account=accounts[Number(spaces.value)],item=items[Number(documents.value)],ttl=Number(duration.value);
                    if(!account||!item||![300000,3600000,86400000].includes(ttl))return;
                    finish({account,sourceId:item.id,title:item.title,ttl});
                };
                modal.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();finish(null);}});
                if(typeof MutationObserver==='function'){observer=new MutationObserver(()=>{if(!owns())finish(null);});observer.observe(doc.body,{childList:true,subtree:true});}
                void load();
            });
        },
        pwsOfferGrant(accounts,did,action,valid,encrypted=false,listOwned=null) {
            if(!accounts.length){this.pwsNotice('No connected hosted Space with a different PWS identity is available.');return null;}
            const row=doc.createElement('div');row.className='chat-event';
            const select=doc.createElement('select');select.setAttribute('aria-label','Choose hosted Space');
            for(const [i,a] of accounts.entries()){
                const option=doc.createElement('option');option.value=String(i);option.textContent=a.title+' - '+a.instance;select.appendChild(option);
            }
            select.value='0';
            const button=doc.createElement('button');button.type='button';button.className='btn-small btn-interior';button.textContent=encrypted?'Share encrypted document':'Grant test read access';
            row.appendChild(select);
            let file=null,duration=null,source=null,load=null,sources=[],listing=false;
            const owns=()=>row.isConnected&&row.parentNode===actionRoot&&valid();
            const currentSource=()=>source?.value? sources[Number(source.value)-1]:null;
            const resetSources=()=>{
                sources=[];
                if(source){source.textContent='';const option=doc.createElement('option');option.value='';option.textContent='New text file';source.appendChild(option);source.value='';}
                if(file)file.hidden=false;
            };
            if(encrypted){
                file=doc.createElement('input');file.type='file';file.accept='.txt,text/plain';file.style.maxWidth='100%';file.setAttribute('aria-label','Choose UTF-8 text file');row.appendChild(file);
                const label=doc.createElement('label');label.textContent='Access expires after ';
                duration=doc.createElement('select');duration.setAttribute('aria-label','Access duration');
                for(const [ms,text] of [[300000,'5 minutes (test)'],[3600000,'1 hour'],[86400000,'24 hours']]){
                    const option=doc.createElement('option');option.value=String(ms);option.textContent=text;duration.appendChild(option);
                }
                duration.value='300000';label.appendChild(duration);row.appendChild(label);
            }
            row.appendChild(button);
            if(encrypted&&listOwned){
                load=doc.createElement('button');load.type='button';load.className='btn-small btn-interior';load.textContent='Choose saved document';
                source=doc.createElement('select');source.setAttribute('aria-label','Choose saved owned document');source.hidden=true;
                row.appendChild(load);row.appendChild(source);resetSources();
                select.onchange=()=>{resetSources();source.hidden=true;};
                source.onchange=()=>{file.hidden=!!currentSource();};
                load.onclick=async()=>{
                    if(!owns()||listing||button.disabled)return;
                    const account=accounts[Number(select.value)];if(!account)return;
                    listing=true;load.disabled=true;select.disabled=true;button.disabled=true;
                    resetSources();source.hidden=true;
                    const active=()=>owns()&&accounts[Number(select.value)]===account;
                    try{
                        const result=await listOwned(account,active);
                        if(!active())return;
                        sources=Array.isArray(result)?result:[];
                        if(!sources.length){this.pwsNotice('No saved owned documents in this Space.');return;}
                        for(const [i,item] of sources.entries()){
                            const option=doc.createElement('option');option.value=String(i+1);option.textContent=item.title+' - '+item.url;source.appendChild(option);
                        }
                        source.hidden=false;source.value='1';file.hidden=true;
                    }catch(error){if(active())this.pwsNotice(error.message||'Could not list owned documents.');}
                    finally{listing=false;if(owns()){load.disabled=false;select.disabled=false;button.disabled=false;}}
                };
            }
            addAction(row);this.pwsScroll();
            button.onclick=async()=>{
                if(!owns()||listing||button.disabled)return;
                const account=accounts[Number(select.value)];if(!account)return;
                const saved=currentSource(),chosen=file?.files?.[0],ttl=Number(duration?.value||300000);
                const durationText={300000:'five minutes',3600000:'one hour',86400000:'24 hours'}[ttl];
                if(encrypted&&!durationText)return;
                if(encrypted&&!saved&&(!chosen||!/\.txt$/i.test(chosen.name)||chosen.size>256*1024)){this.pwsNotice('Choose a UTF-8 .txt file under 256 KiB.');return;}
                const message=encrypted?(saved?'Share existing encrypted document '+saved.title+' ('+saved.url+')':'Encrypt and share '+chosen.name)+' with '+did+' using '+account.instance+'? Read access expires in '+durationText+'. The recipient can retain copies.':'Create two unencrypted synthetic test documents in '+account.instance+' and save an encrypted owner grant record before sending a five-minute read-only grant for one to '+did+'?';
                if(!window.confirm(message)||!owns())return;
                const controls=[button,select,file,duration,source,load].filter(Boolean);controls.forEach(c=>c.disabled=true);
                let content;
                try{if(encrypted&&!saved)content={title:chosen.name,text:new TextDecoder('utf-8',{fatal:true}).decode(await chosen.arrayBuffer())};}
                catch(error){if(owns()){this.pwsNotice('Could not read the UTF-8 file.');controls.forEach(c=>c.disabled=false);}return;}
                if(owns())await action(account,owns,content,ttl,saved?.id);
            };
            return ()=>{button.onclick=null;for(const c of [button,select,file,duration,source,load].filter(Boolean))c.disabled=true;if(load)load.onclick=null;};
        },
        pwsCheckGrant(action,valid) {
            return this.pwsGrantAction('Check delegated access','Run signed synthetic access checks against the configured PWS server, including a conditional write denial test? No document will be opened.',action,valid,true);
        },
        pwsOpenGrant(action,valid,encrypted=false) {
            return this.pwsGrantAction(encrypted?'Open document':'Open test document',encrypted?null:'Read the synthetic document from the configured PWS server using this delegated grant? No other access checks will run.',action,valid,true);
        },
        pwsSaveGrant(action,valid) {
            return this.pwsGrantAction('Save access','Save access in Read > Shared with me? No document will be downloaded. Access still expires at its original time.',action,valid,true);
        },
        pwsRevokeGrant(expires,action,valid,encrypted=false) {
            if(!actions)this.event((encrypted?'Document':'Test')+' grant expires '+expires+'.');
            return this.pwsGrantAction(encrypted?'Revoke grant':'Revoke test grant',encrypted?'Revoke this document grant on the configured PWS server?':'Revoke this specific test grant on the configured PWS server?',action,valid,false);
        },
        pwsGrantAction(label,confirmation,action,valid,repeat) {
            const row=doc.createElement('div');row.className='chat-event';
            const button=doc.createElement('button');button.type='button';button.className='btn-small btn-interior';button.textContent=label;
            row.appendChild(button);addAction(row);if(actions&&label==='Open document'){this.event('Shared document received.');queueMicrotask(()=>valid()&&row.isConnected&&promptActions('Shared document','Read access received.',[['Open',()=>button.click()],['Close',null]]));}this.pwsScroll();
            let active=true;
            const owns=()=>active&&row.isConnected&&row.parentNode===actionRoot&&valid();
            button.onclick=async()=>{
                if(!owns()||(confirmation&&!window.confirm(confirmation))||!owns())return;
                button.disabled=true;
                try{await action(owns);}finally{if(repeat&&owns())button.disabled=false;}
            };
            return ()=>{active=false;button.disabled=true;button.onclick=null;};
        },
        event(text) { const row = doc.createElement('div'); row.className = 'chat-event'; row.textContent = text; root.appendChild(row); },
        error(error) { showServiceError(root, 'Chat control failed', error.message || String(error)); }
    };
}

/// <reference path="../core/clist-types.js" />
function createP2pControlController(deps, view) {
    let disposed = false; const identities = new Map(), rows = new Set();
    const outgoing = new Map(), incoming = new Map(), joinConsent = new Map();
    const publicRows = new Map(), hostChannels = new Set();
    const alive = () => !disposed && deps.current() && view.alive();
    const owned = channel => alive() && deps.channelCurrent(channel);
    const state = () => {
        if (!alive()) return;
        /** @type {CListChatControlState} */
        const summary = { knownPeers: deps.resources().knownPeers.size, identities: Object.keys(deps.resources().usernames).length,
            following: [...publicRows.values()].filter(record => record.following).length };
        deps.state(summary);
    };
    const report = error => { if (alive()) { console.error('Chat control failed:', error); view.error(error); } };
    const send = (packet, channels) => {
        if (!alive()) return;
        const result = deps.broadcast(packet, channels, alive);
        if (result.failed && alive()) { for (const error of result.errors) console.error('Chat control dispatch failed:', error); report(Error('Some control sends were uncertain. No automatic retry.')); }
        return result;
    };
    const open = channel => owned(channel) && channel.open === true;
    const localId = () => deps.resources().peer?.id;
    const fresh = record => record && Date.now() < record.deadline;
    const identitySend = (channel, packet) => {
        if (!open(channel) || !localId()) return false;
        const result = send(packet, [channel]);
        return !!result && result.sent === 1 && !result.failed;
    };
    const share = channel => {
        if (!open(channel) || !localId() || fresh(outgoing.get(channel))) return;
        const record = {offer: deps.id(), deadline: Date.now() + 120000, used:false};
        outgoing.set(channel, record);
        if (!identitySend(channel, {type:'identity-offer',sender:localId(),recipient:channel.peer,offer:record.offer})) outgoing.delete(channel);
    };
    // A disclosed DID is a presentation label, not an alias assertion or an
    // authorization. Keep it scoped to this exact admitted channel.
    const peerDisplay = channel => {
        const entry=channel&&open(channel)&&publicRows.get(channel);
        return entry?.handle&&view.current(entry.handle)
            ? {name:entry.did,verified:entry.verified}
            : {name:deps.resources().usernames[channel?.peer]||channel?.peer||'Anonymous',verified:false};
    };
    const peerLabel = channel => {
        const display=peerDisplay(channel);let name=display.name;
        if(deps.shortLabels){try{name=decodeURIComponent(new URL(p2pPublicProfileUrl(name)).pathname.split('/')[2]);}catch{}}
        return display.verified?name:name+' (unverified)';
    };
    const refreshJoin = channel => {
        const handle=identities.get(channel)?.record.handle;
        if(handle&&view.current(handle))view.updateJoin?.(handle,peerDisplay(channel));
    };
    const showPublicIdentity = (channel,packet,preverified) => {
        if(!open(channel)||publicRows.has(channel))return;
        const entry = {handle:null, did:packet.did, verified:false, busy:false, followed:false};
            publicRows.set(channel,entry);
            const current = () => open(channel) && publicRows.get(channel) === entry && view.current(entry.handle);
            const verify = async (alreadyVerified = false) => {
                if (!current() || entry.busy || entry.verified) return;
                entry.busy = true; view.busy(entry.handle,true);
                try {
                    const verified = alreadyVerified === true || await deps.verifyIdentity(packet,current);
                    if (!current()) return;
                    if (!verified) throw Error('The shared identity proof did not match its public profile.');
                    entry.verified = true;
                    refreshJoin(channel);
                    view.verified(entry.handle, async button => {
                        if (!current() || entry.busy || entry.followed || !entry.verified) return;
                        entry.busy = true; entry.following = true; view.busy(entry.handle,true); state();
                        try {
                            const auth = deps.auth();
                            if (await deps.follow(packet.did,auth.token,button,current) && current()) { entry.followed=true; view.followed(entry.handle); }
                        } catch (error) { if (current()) report(error); }
                        finally { entry.busy=false; entry.following=false; if (current()&&!entry.followed) view.busy(entry.handle,false); state(); }
                    });
                } catch(error) { if (current()) report(error); }
                finally { entry.busy=false; if (current()) view.busy(entry.handle,false); }
            };
            entry.handle = view.identityClaim(packet.did, deps.resources().usernames[channel.peer] || channel.peer, () => verify(false));
            refreshJoin(channel);
            if(preverified === true)verify(true);
    };
    const receiveIdentity = async (channel, value) => {
        const packet = normalizeP2pPublicIdentityPacket(value);
        if (!open(channel) || !packet || packet.sender !== channel.peer || packet.recipient !== localId()) return;
        const envelope = {sender:localId(),recipient:channel.peer,offer:packet.offer};
        if (packet.type === 'identity-offer') {
            if (fresh(incoming.get(channel)) || publicRows.has(channel)) return;
            const record = {offer:packet.offer,challenge:deps.id(),deadline:Date.now()+120000};
            incoming.set(channel,record);
            identitySend(channel,{type:'identity-challenge',...envelope,challenge:record.challenge});
        } else if (packet.type === 'identity-challenge') {
            const record = outgoing.get(channel);
            if (!fresh(record) || record.used || record.offer !== packet.offer) return;
            record.used = true; // Consume consent before any asynchronous read/sign.
            const current = () => open(channel) && outgoing.get(channel) === record && fresh(record);
            try {
                const identity = await deps.readIdentity(current);
                if (!current()) return;
                if (!identity?.did || !identity.key) throw Error('Publish your public CList identity before sharing it.');
                p2pPublicProfileUrl(identity.did);
                const proof = {type:'identity-proof',...envelope,challenge:packet.challenge,did:identity.did};
                proof.signature = await deps.signIdentity(identity.key,p2pIdentityProofText(proof));
                if (!current()) return;
                if (!normalizeP2pPublicIdentityPacket(proof)) throw Error('Could not sign public identity.');
                if(identitySend(channel,proof)&&!deps.shortLabels)view.event('Your public identity was shared with '+(deps.resources().usernames[channel.peer]||channel.peer)+'.');
            } catch (error) { if (current()) report(error); }
        } else {
            const record = incoming.get(channel);
            if (!fresh(record) || record.offer !== packet.offer || record.challenge !== packet.challenge || publicRows.has(channel)) return;
            incoming.delete(channel);
            showPublicIdentity(channel,packet,false);
        }
    };
    const pws = createP2pPwsConsentController({
        current:open,local:localId,id:deps.id,now:()=>Date.now(),persistAccepted:!!deps.capturePwsShare,
        timer:(fn,ms)=>{if(typeof setTimeout==='function'){const t=setTimeout(fn,ms);t?.unref?.();return t;}},
        clearTimer:t=>clearTimeout(t),
        send:identitySend,prepare:(valid,encrypted)=>deps.preparePws?.(valid,encrypted),exchange:deps.exchangePws,issueEncrypted:deps.issueEncryptedPws,listOwned:deps.listOwnedPws,openEncrypted:deps.openEncryptedPws,saveEncrypted:deps.saveEncryptedPws,
        prove:(packet,valid)=>deps.provePws(packet,valid),verify:(packet,valid)=>deps.verifyPws(packet,valid),
        grantAccounts:deps.pwsGrantAccounts,issueGrant:deps.issuePwsGrant,checkGrant:deps.checkPwsGrant,openGrant:deps.openPwsGrant,revokeGrant:deps.revokePwsGrant
    },{prompt:(channel,decide,valid,encrypted,persistAccepted)=>view.pwsPrompt(peerLabel(channel),decide,valid,encrypted,persistAccepted),
        notice:text=>{if(alive())view.pwsNotice(text);},verified:(did,encrypted)=>view.pwsVerified(did,encrypted),error:error=>{report(error);if(alive())view.pwsScroll();},
        offerGrant:(...args)=>view.pwsOfferGrant(...args),checkGrant:(...args)=>view.pwsCheckGrant(...args),openGrant:(...args)=>view.pwsOpenGrant(...args),saveGrant:(...args)=>view.pwsSaveGrant(...args),revokeGrant:(...args)=>view.pwsRevokeGrant(...args)});
    const copyRows=new Set();
    const copies=deps.copySources?createP2pDocumentCopyController({current:open,local:localId,id:deps.id,now:()=>Date.now(),send:identitySend,
        timer:(fn,ms)=>{const t=setTimeout(fn,ms);t?.unref?.();return t;},clearTimer:t=>clearTimeout(t)
    },{notice:text=>view.pwsNotice(text),prompt:(peer,decide,valid)=>{if(copyRows.size>=32){view.pwsNotice('Too many received copies in this chat. Save your copies and start a new chat.');return null;}return view.documentCopyPrompt(peerLabel(deps.resources().connections[peer]),decide,valid);},
        received:copy=>{if(alive())copyRows.add(view.documentCopyReceived(copy,deps.saveCopy,alive,deps.openCopy));}}):null;
    const showJoin = (data, channel) => {
        const record = { handle: null, pending: false, done: false };
        const rowCurrent=()=>open(channel)&&identities.get(channel)?.record===record&&view.current(record.handle);
        const display=channel?peerDisplay(channel):{name:data.username,verified:false};
        record.shareDocument=async(callerCurrent=()=>true)=>{
                // A toolbar click passes a DOM event; only an owned popup supplies a guard.
                if(typeof callerCurrent!=='function')callerCurrent=()=>true;
                const current=()=>rowCurrent()&&callerCurrent();
                if(!current())return;
                if(copies){
                    try{
                        const selection=await view.documentCopyChoose(await deps.copySources(current),current,peerLabel(channel),deps.sharedEditors?.()||[]);
                        if(!selection||!current()||!selection.current())return;
                        const selected=()=>current()&&selection.current();
                        if(selection.mode==='copy')copies.invite(channel,selection.copy,selected);
                        else if(selection.mode==='access')await pws.invite(channel,selected,true,selection);
                        else if(selection.mode==='editor'&&selected())await deps.startEditor?.(selection,selected);
                    }catch(error){if(rowCurrent())report(error);}
                    return;
                }
                // The production path selects the local source before sending any
                // invitation. The selected account is never supplied by the peer.
                const access=deps.capturePwsShare?.();
                if(access&&!access.current()){view.pwsNotice('Enable Portable Web Spaces in Services first.');return;}
                const valid=()=>rowCurrent()&&(!access||access.current());
                try{
                    const selection=await view.pwsChooseDocument(deps.pwsGrantAccounts(null),deps.listOwnedPws,valid,peerLabel(channel));
                    if(selection&&valid()){
                        const selected=()=>valid()&&deps.pwsGrantAccounts(null).some(a=>a.instance===selection.account.instance&&a.pwsOwnerDid===selection.account.pwsOwnerDid&&a.title===selection.account.title);
                        if(selected())await pws.invite(channel,selected,true,selection);
                    }
                }catch(error){if(valid())report(error);}
            };
        record.handle = view.join({username: display.name, identityVerified:display.verified, canFollow: false, canShare: !!channel && hostChannels.has(channel),
            canPwsInvite: !!channel && typeof deps.preparePws === 'function' && typeof deps.issueEncryptedPws!=='function',
            canEncryptedPws:!!channel&&(!!copies||typeof deps.issueEncryptedPws==='function')}, () => {}, () => { if (hostChannels.has(channel) && rowCurrent()) share(channel); },
            () => pws.invite(channel,rowCurrent),record.shareDocument);
        rows.add(record);
        try { deps.relay({ type: 'chat-msg', html: deps.escape(record.handle.text), isOwn: false, isEvent: true }); }
        catch (error) { report(error); }
        return record;
    };
    const sharePeers=()=>[...identities.entries()].filter(([channel,entry])=>open(channel)&&view.current(entry.record.handle)).map(([channel,entry])=>({channel,label:peerLabel(channel),record:entry.record}));
    let choosing=false;
    const chooseShare=async(callerCurrent=()=>true)=>{
        if(typeof callerCurrent!=='function')callerCurrent=()=>true;
        if(choosing||!alive()||!callerCurrent())return false;choosing=true;
        try{const peers=sharePeers();const channel=await view.choosePeer(peers,()=>alive()&&callerCurrent());const item=peers.find(p=>p.channel===channel);if(item&&callerCurrent()&&open(channel)&&identities.get(channel)?.record===item.record)await item.record.shareDocument(callerCurrent);}
        catch(error){report(error);}finally{choosing=false;}
    };
    const updateToolbar=()=>view.bindShare?.(chooseShare,sharePeers().length>0);
    const controller = {
        alive, peerDisplay, peerLabel, shareDocument:chooseShare,
        receive(channel, value) {
            if (!owned(channel)) return;
            if (P2P_DOCUMENT_COPY_TYPES.includes(value?.type)) {try{return copies?.receive(channel,value);}catch(error){if(owned(channel))report(error);}return;}
            if (P2P_PWS_CONSENT_TYPES.includes(value?.type)) {
                if(deps.capturePwsShare&&value.encrypted!==true)return;
                return pws.receive(channel,value);
            }
            if (P2P_PUBLIC_IDENTITY_TYPES.includes(value?.type)) return receiveIdentity(channel,value);
            try {
                const data = normalizeP2pControlPacket(value); if (!data) return;
                if (['username-update','request-username'].includes(data.type)) {
                    const consent = joinConsent.get(channel); joinConsent.delete(channel);
                    if (fresh(consent)) share(channel);
                }
                const resources = deps.resources();
                if (data.type === 'username-update') {
                    const fingerprint = data.username;
                    if (identities.get(channel)?.fingerprint === fingerprint) return;
                    const previous = identities.get(channel); if (previous&&deps.shortLabels){resources.usernames[channel.peer]=data.username;previous.fingerprint=fingerprint;refreshJoin(channel);return;} if (previous) view.expire(previous.record.handle);
                    resources.usernames[channel.peer] = data.username;
                    delete resources.peerDids[channel.peer]; delete resources.peerPublicKeyJwks[channel.peer];
                    const record = showJoin({username: data.username}, channel); identities.set(channel, { fingerprint, record }); updateToolbar();
                } else if (data.type === 'request-username') send(makeP2pIdentityPacket(deps.identity()), [channel]);
                // Peer discovery, service announcements and identity claims are not authorization.
                state();
            } catch (error) { if (owned(channel)) report(error); }
        },
        join(data) { if (alive()) { try { showJoin(normalizeP2pControlPacket({ ...data, type: 'username-update' }), null); } catch (error) { report(error); } } },
        setName(name) {
            if (!alive()) return;
            if (typeof name !== 'string' || !name.trim() || name.length > 80) { report(Error('Please enter a valid chat username.')); return; }
            deps.setName(name.trim()); send(makeP2pIdentityPacket(deps.identity()), Object.values(deps.resources().connections)); state();
        },
        propagate() {},
        announce() {},
        share,
        admittedIdentity(channel,proof,verified) { showPublicIdentity(channel,proof,verified); },
        closed(channel) { copies?.closed(channel);pws.closed(channel); hostChannels.delete(channel); joinConsent.delete(channel); outgoing.delete(channel); incoming.delete(channel); const entry=publicRows.get(channel); if(entry) view.expire(entry.handle); publicRows.delete(channel); const identity=identities.get(channel); if(identity) view.expire(identity.record.handle); identities.delete(channel); updateToolbar(); },
        handshake(channel, inbound, shareIdentity = false) {
            if (!owned(channel)) return;
            // Connection direction is local session state, never a remote packet claim.
            if (inbound === true) hostChannels.add(channel);
            if (shareIdentity === true) joinConsent.set(channel,{deadline:Date.now()+120000});
            send(makeP2pIdentityPacket(deps.identity()), [channel]);
            if (owned(channel)) send({ type: 'request-username' }, [channel]);
        },
        stores: () => [],
        dispose() { if (disposed) return; disposed = true;view.bindShare?.(null,false); copies?.dispose();for(const handle of copyRows){handle.button.onclick=null;if(handle.open)handle.open.onclick=null;handle.row.remove();}copyRows.clear();pws.dispose(); for (const record of rows) view.expire(record.handle); rows.clear(); identities.clear(); for(const entry of publicRows.values()) view.expire(entry.handle); publicRows.clear(); hostChannels.clear(); outgoing.clear(); incoming.clear(); joinConsent.clear(); }
    };
    return controller;
}
let _p2pControl = null;
function getP2pControl() {
    if (!_p2pControl?.alive()) {
        _p2pControl?.dispose(); const session = _p2pSession, guard = captureP2pSessionGuard();
        const controller = createP2pControlController({ current: () => guard() && _p2pSession === session, resources: () => session.resources,
            channelCurrent: channel => session.resources.connections[channel.peer] === channel,
            connect: id => session.connect(id), setName: name => { myUsername = name; }, id: () => crypto.randomUUID(),
            identity: () => ({ username: myUsername, didKey: myDidKey, did: myDid, publicKeyJwk: myPublicKeyJwk }),
            auth: () => ({ token: getSiteSpecificCookie(window.CList.config.flaskSiteUrl, window.CList.keys.ACCESS_TOKEN), did: myDid }),
            store: () => _getMyAnnotationStoreUrl(), escape: escapeHtml, relay: packet => { if (chatBc) chatBc.postMessage(packet); },
            readIdentity: current => getP2pIdentity().readForDisclosure(current),
            signIdentity: (key,text) => signP2pChatText(text,key,{sign:signWithIdentityKey}),
            verifyIdentity: (packet,current) => verifyP2pPublicIdentity(packet,{fetch,verify:(key,text,sig)=>verifyP2pChatText(text,sig,key,{verify:verifyIdentitySignature})},current),
            shortLabels:true,
            sharedEditors:()=>{
                const c=window.CList;
                if(typeof window.createSharedDocumentFromChat!=='function'||typeof isRegistered!=='function'||!isRegistered())return [];
                const available=new Set(editorFeatureCandidates(editorHandlers,true).map(e=>e.key));
                return [['richtext','collab','HTML'],['slides','slides','Slides'],['latex','latex','LaTeX']].filter(([,key])=>available.has(key)).map(([value,,label])=>({value,label}));
            },
            startEditor:(selection,current)=>{
                const recipients=Object.values(session.resources.connections).filter(c=>c.open);
                const valid=()=>current()&&recipients.length===Object.values(session.resources.connections).filter(c=>c.open).length&&recipients.every(c=>session.resources.connections[c.peer]===c&&c.open);
                return startP2pCollaboration({format:selection.format,title:selection.title},valid);
            },
            copySources:typeof documentCopySources==='function'?async current=>{
                const clist=window.CList,types=(clist.accounts||[]).map(parseAccountValue).map(a=>a?.type),groups=[];
                for(const [type,group] of [['PWS','pws-account'],['Dropbox','dropbox']])if(types.includes(type)&&clist.serviceAccess.capture(type).current())groups.push(group);
                if(groups.length&&(!await clist.startup.ensureGroups(groups,current)||!current()))throw Error('Document sources unavailable.');
                return current()?documentCopySources(current):[];
            }:null,
            openCopy:(copy,valid)=>{
                if(!valid())return;
                const context=captureReaderSurface('document-copy');
                if(valid()&&context.isCurrent())window.CList.ui.reader.privateDocument({title:copy.title,text:copy.content,references:copy.references},context);
            },
            saveCopy:async(copy,valid)=>{
                const clist=window.CList;
                if(!valid()||!await clist.startup.ensureGroups(['local-pages-files'],valid)||!valid())throw Error('Local storage unavailable.');
                const document=normalizeDocumentCopy(copy);
                // New independent page, never a sender-selected id or source URL.
                return clist.pageStore.save({title:document.title,content:document.content,contentType:document.contentType,
                    editorType:document.contentType==='text/html'?'tinymce':'texteditor',references:document.references});
            },
            capturePwsShare:()=>window.CList.serviceAccess.capture('PWS'),
            preparePws: (valid,encrypted) => window.CList.startup.ensureGroups([encrypted?'pws-encrypted-document':'pws-setup'],valid,{partial:true}),
            exchangePws:async valid=>{if(!valid())throw Error('Invitation expired.');return pwsDocExchange();},
            listOwnedPws:async(account,valid)=>{
                if(!await window.CList.startup.ensureGroups(['pws-document-library'],valid,{partial:true})||!valid())throw Error('Document library unavailable.');
                return pwsListOwnedShareSources(account,pwsCaptureSetup(valid));
            },
            issueEncryptedPws:async(account,did,key,document,valid,ttl,sourceId)=>{
                if(!valid())throw Error('Invitation expired.');
                if(sourceId){
                    if(!await window.CList.startup.ensureGroups(['pws-document-library'],valid,{partial:true})||!valid())throw Error('Document library unavailable.');
                    return pwsReshareEncryptedDocument(account,sourceId,did,key,pwsCaptureSetup(valid),ttl);
                }
                throw Error('Select a saved document before sharing.');
            },
            openEncryptedPws:openPwsEncryptedInReader,
            saveEncryptedPws:async(receipt,did,exchange,valid,title)=>{
                if(!await window.CList.startup.ensureGroups(['pws-document-library'],valid,{partial:true})||!valid())throw Error('Document library unavailable.');
                await pwsSaveReceivedDocument(receipt,did,exchange,pwsCaptureSetup(valid),title);
            },
            provePws: async (packet,valid) => {
                const storage=capturePwsIdentityStorage(valid);
                const signer=await readPwsIdentity(storage);
                storage.assertCurrent();
                if(!signer)throw Error('Prepare your PWS identity in Manage Accounts first. No new key was created.');
                const proof={...packet,did:signer.did};
                proof.signature=await signer.sign(p2pPwsConsentText(proof));storage.assertCurrent();
                return proof;
            },
            verifyPws: (packet,valid) => valid()&&verifyPwsIdentityProof(packet.did,p2pPwsConsentText(packet),packet.signature),
            pwsGrantAccounts: did => (window.CList.accounts||[]).map(parseAccountValue).filter(a=>window.CList.serviceCatalog?.getAccountType('PWS')?.readable?.(a)&&a.pwsOwnerDid!==did).map(a=>({type:a.type,title:a.title,instance:a.instance,pwsStage:a.pwsStage,pwsOwnerDid:a.pwsOwnerDid})),
            issuePwsGrant: async (account,did,valid) => {
                if(!await window.CList.startup.ensureGroups(['pws-delegation'],valid,{partial:true})||!valid())throw Error('PWS grant support unavailable.');
                return pwsIssueTestGrant(account,did,pwsCaptureSetup(valid));
            },
            checkPwsGrant: async (receipt,did,valid) => {
                if(!await window.CList.startup.ensureGroups(['pws-delegation'],valid,{partial:true})||!valid())throw Error('PWS grant support unavailable.');
                return pwsCheckTestGrant(receipt,did,pwsCaptureSetup(valid));
            },
            openPwsGrant: openPwsTestGrantInReader,
            revokePwsGrant: (account,receipt,valid)=>pwsRevokeStoredTestGrant(account,receipt.capability.id,pwsCaptureSetup(valid)),
            follow: async (did, token, button, valid) => {
                if (typeof window._followUser !== 'function') {
                    if (!await window.CList.startup.ensureGroups(['annotation-context'], valid) || !valid()) return false;
                }
                if (!valid() || typeof window._followUser !== 'function') throw Error('Follow not available.');
                return window._followUser(did, token, button, valid);
            },
            broadcast: (packet, recipients, valid) => broadcastP2pPacket(packet, recipients, { current: valid,
                channelCurrent: channel => session.resources.connections[channel.peer] === channel, send: (channel, data) => channel.send(data) }),
            state: state => { if (_p2pControl === controller) window.CList.state.chatControl = state; }
        }, createP2pControlView());
        _p2pControl = controller;
    }
    return _p2pControl;
}


// Explicit local reader action. Chat packet handlers never call this directly.
async function openPwsEncryptedInReader(receipt,did,exchange,valid){return openPwsTestGrantInReader(receipt,did,valid,exchange);}
async function openPwsTestGrantInReader(receipt,did,valid,exchange=null) {
    if(!valid())return;
    const context=captureReaderSurface('private-pws'),current=()=>valid()&&context.isCurrent();
    const present=model=>{if(current())window.CList.ui.reader.privateDocument(model,context);};
    present({title:'Private document',text:exchange?'Loading encrypted document...':'Loading test document...'});
    try{
        if(!await window.CList.startup.ensureGroups([exchange?'pws-encrypted-document':'pws-delegation'],current,{partial:true})){
            if(current())throw Error('PWS grant support unavailable.');
            return;
        }
        if(!current())return;
        const setup=pwsCaptureSetup(current);
        const deps={...setup,fetch:(url,init)=>setup.fetch(url,{...init,signal:context.signal})};
        const result=exchange?await pwsOpenEncryptedDocument(receipt,did,exchange,deps):await pwsOpenTestGrant(receipt,did,deps);
        setup.assert();
        if(result.allowed){present(result.document);if(exchange&&current())return result.document.title;}
        else present({title:'Private document',text:'Delegated read denied or grant expired.'});
    }catch(error){
        if(current())present({title:'Private document',text:error.message||'Could not open the test document.'});
    }finally{
        if(context.isCurrent()&&!valid())window.CList.ui.reader.privateDocument({title:'Private document',text:'Opening cancelled.'},context);
    }
}

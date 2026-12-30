/// <reference path="../core/clist-types.js" />
// Peer resources and event lifetimes, with no DOM, credential transport or message formatting.
function createP2pSessionController(deps, view) {
    const source = deps.source(), bindings = new Map(), queuedConnections = new Map(), pendingInbound = new Map();
    const resources = { peer: null, connections: Object.create(null), knownPeers: new Set(), processedPeerLists: new Set(),
        processedMsgIds: new Set(), usernames: Object.create(null), peerDids: Object.create(null), peerPublicKeyJwks: Object.create(null), peerAnnotationStores: Object.create(null) };
    let disposed = false, started = false, unbind = null, phase = 'connecting', reconnecting = false;
    const isCurrent = () => !disposed && deps.source() === source && view.alive();
    const publish = () => {
        /** @type {CListChatSessionState} */
        const state = { phase, connectionCount: Object.keys(resources.connections).length };
        deps.state(state);
    };
    const failed = error => { if (isCurrent()) view.error(error); };
    const detach = target => {
        for (const [event, handler] of bindings.get(target) || []) target.off?.(event, handler);
        bindings.delete(target);
    };
    const listen = (target, event, valid, callback) => {
        const handler = (...args) => {
            if (!isCurrent()) { controller.dispose(); return; }
            if (!valid()) return;
            try { const result = callback(...args); if (result?.then) return Promise.resolve(result).catch(error => { if (valid()) failed(error); }); }
            catch (error) { if (valid()) failed(error); }
        };
        target.on(event, handler);
        if (!bindings.has(target)) bindings.set(target, []);
        bindings.get(target).push([event, handler]);
        return handler;
    };
    const bindConnection = (connection, inbound, shareIdentity = false, proof = null, verified = false, detail) => {
        if (!isCurrent()) { connection.close(); return; }
        const previous = resources.connections[connection.peer];
        if (previous === connection) return;
        if (previous || Object.keys(resources.connections).length >= 32) { connection.close(); return; }
        resources.connections[connection.peer] = connection;
        resources.usernames[connection.peer] = 'Anonymous'; publish();
        const valid = () => isCurrent() && resources.connections[connection.peer] === connection;
        let opened = false;
        const open = listen(connection, 'open', valid, () => {
            if (opened) return; opened = true; resources.knownPeers.add(connection.peer);
            deps.open(connection, inbound, shareIdentity === true, proof, verified, detail); publish();
        });
        listen(connection, 'data', valid, data => deps.receive(connection, data, valid));
        listen(connection, 'error', valid, error => deps.connectionError(connection, error));
        listen(connection, 'close', valid, () => {
            delete resources.connections[connection.peer]; resources.knownPeers.delete(connection.peer);
            for (const name of ['usernames', 'peerDids', 'peerPublicKeyJwks', 'peerAnnotationStores']) delete resources[name][connection.peer];
            detach(connection); deps.closed(connection); publish();
        });
        if (connection.open) open();
    };
    // Transport establishment is not chat admission. Until both local decisions
    // complete, only this bounded state machine can read or write the channel.
    let requireSigned = false;
    const pendingOutbound = new Map();
    const beginAdmission = (connection, inbound, shareIdentity = false, detail, onFailure) => {
        const table = inbound ? pendingInbound : pendingOutbound;
        if (!isCurrent() || typeof connection.peer !== 'string' || !connection.peer || connection.peer.length > 256 ||
            resources.connections[connection.peer] || pendingInbound.has(connection.peer) || pendingOutbound.has(connection.peer) ||
            pendingInbound.size + pendingOutbound.size >= 8 || Object.keys(resources.connections).length >= 32) { connection.close(); return; }
        const local = resources.peer?.id, remote = connection.peer;
        if (!local || local === remote) { connection.close(); return; }
        const requestedRoom=!inbound&&detail&&typeof detail==='object'?detail.roomId:null;
        const hostMember=inbound?deps.captureMembership?.():null;
        const record = {connection, phase: inbound ? 'host-opening' : 'join-opening', deadline:Date.now()+120000,
            offer:null, challenge:null, proof:null, verified:false, cleanup:null, required:inbound && requireSigned, cancel:error=>finish(false,error)};
        const current = () => isCurrent() && table.get(remote) === record && Date.now() < record.deadline && (!requestedRoom||detail.current());
        const finish = (admitted, error = Error('Connection not accepted. Try joining again.')) => {
            if (table.get(remote) !== record) return;
            table.delete(remote);
            if (record.expiry != null) clearTimeout(record.expiry);
            detach(connection); record.cleanup?.(); record.cleanup=null;
            if (admitted && isCurrent() && connection.open) bindConnection(connection,inbound,false,record.proof,record.verified,detail);
            else {
                try { connection.close(); }
                finally {
                    if (!inbound && isCurrent()) {
                        view.admissionStatus?.('Connection not accepted. Try joining again.');
                        onFailure?.(error);
                    }
                }
            }
        };
        const send = (type, extra = {}) => {
            if (!current() || !connection.open) return false;
            try { connection.send({type,sender:local,recipient:remote,offer:record.offer,...extra}); return true; }
            catch(error) { finish(false); failed(error); return false; }
        };
        const proofFor = async () => {
            const identity = await deps.readIdentity(current);
            if (!current()) return null;
            if (!identity?.did || !identity.key) throw Error('Publish your public CList identity before sharing it.');
            const proof = {type:'admission-proof',sender:local,recipient:remote,offer:record.offer,challenge:record.challenge,did:identity.did};
            proof.signature=await deps.signIdentity(identity.key,p2pIdentityProofText(proof));
            if (!current()) return null;
            const normalized=p2pAdmissionProof(proof,local,remote,record.offer,record.challenge);
            if (!normalized) throw Error('Could not sign the public identity.');
            return normalized;
        };
        const verify = async () => {
            if (!current() || !record.proof) return false;
            const result=await deps.verifyIdentity(record.proof,current);
            if (!current()) return false;
            record.verified=result===true;return record.verified;
        };
        const prompt = () => {
            record.cleanup = view.requestConnection?.(remote, async (accepted, share) => {
                if (!current() || !accepted) { finish(false); return; }
                if (record.phase !== (inbound?'host-decision':'join-decision')) return;
                if (inbound && record.required && !record.verified) return;
                record.phase=inbound?'host-signing':'join-confirming';
                try {
                    if (inbound) {
                        const proof=share===true?await proofFor():null;
                        if (!current()) return;
                        record.cleanup?.();record.cleanup=null;record.phase='host-confirm';
                        send('admission-accept',{challenge:record.challenge,proof});
                    } else {
                        record.cleanup?.();record.cleanup=null;record.phase='join-ready';
                        send('admission-confirm',{challenge:record.challenge});
                    }
                } catch(error) { if(current()) {finish(false);failed(error);} }
            }, {proof:record.proof,verify,required:record.required,outgoing:!inbound});
            if (!record.cleanup) finish(false);
        };
        const receive = async data => {
            if (!current() || !connection.open || !data || typeof data !== 'object' || Array.isArray(data) ||
                data.sender!==remote || data.recipient!==local || typeof data.offer!=='string' || !data.offer || data.offer.length>256) return;
            try {
                if (!inbound && record.phase==='join-challenge' && data.type==='admission-challenge') {
                    record.offer=data.offer;record.challenge=deps.id();record.phase='join-signing';
                    const proof=shareIdentity===true?await proofFor():null;
                    if(!current())return;
                    record.phase='join-accept';send('admission-request',{challenge:record.challenge,proof,...(requestedRoom?{roomId:requestedRoom}:{})});
                    return;
                }
                if (data.offer!==record.offer) return;
                if (inbound && record.phase==='host-request' && data.type==='admission-request') {
                    if(typeof data.challenge!=='string'||!data.challenge||data.challenge.length>256){finish(false);return;}
                    if(data.roomId!=null&&(!hostMember||data.roomId!==hostMember.roomId)){finish(false);return;}
                    record.roomId=data.roomId||null;
                    record.challenge=data.challenge;
                    record.proof=data.proof==null?null:p2pAdmissionProof(data.proof,remote,local,record.offer,record.challenge);
                    if ((data.proof!=null&&!record.proof)||(record.required&&!record.proof)){finish(false);return;}
                    record.phase='host-decision';prompt();return;
                }
                if(data.challenge!==record.challenge)return;
                if(!inbound&&record.phase==='join-accept'&&data.type==='admission-accept'){
                    record.proof=data.proof==null?null:p2pAdmissionProof(data.proof,remote,local,record.offer,record.challenge);
                    if(data.proof!=null&&!record.proof){finish(false);return;}
                    if(record.proof){record.phase='join-decision';prompt();}
                    else { record.phase='join-ready';send('admission-confirm',{challenge:record.challenge}); }
                    return;
                }
                if(inbound&&record.phase==='host-confirm'&&data.type==='admission-confirm'){
                    // Both local decisions completed; only now issue an admission ticket.
                    record.phase='host-ticket';
                    const ticket=record.roomId?await deps.issueTicket(hostMember,record.roomId,remote,current):null;
                    if(!current())return;
                    if(send('admission-ready',{challenge:record.challenge,...(ticket?{roomId:record.roomId,ticket}:{})}))finish(true);
                } else if(!inbound&&record.phase==='join-ready'&&data.type==='admission-ready'){
                    record.phase='join-ticket';
                    if(requestedRoom){
                        if(data.roomId!==requestedRoom){finish(false);return;}
                        const member=await deps.redeemTicket(detail,data.roomId,data.ticket,current);
                        if(!current()||!connection.open){deps.releaseMembership(member);finish(false);return;}
                    }
                    finish(true);
                }
            } catch(error){if(current()){finish(false);failed(error);}}
        };
        table.set(remote,record);
        const opened=()=>{
            if(!current())return;
            if(inbound&&record.phase==='host-opening'){
                record.offer=deps.id();record.phase='host-request';send('admission-challenge');
            } else if(!inbound&&record.phase==='join-opening'){
                record.phase='join-challenge';view.admissionStatus?.('Waiting for connection approval…');
            }
        };
        listen(connection,'open',current,opened);
        listen(connection,'data',current,receive);
        listen(connection,'close',()=>table.get(remote)===record,()=>finish(false));
        listen(connection,'error',()=>table.get(remote)===record,error=>{finish(false,error);if(!onFailure)failed(error);});
        if(typeof setTimeout==='function'){record.expiry=setTimeout(()=>finish(false,Error('Connection request timed out. Try joining again.')),120000);record.expiry?.unref?.();}
        if(connection.open)opened();
        return connection;
    };
    const requestConnection = connection => beginAdmission(connection,true);
    const replayQueued = () => {
        if (!resources.peer?.id) return;
        const queued = [...queuedConnections]; queuedConnections.clear();
        for (const [id, pending] of queued) {
            if (!controller.connect(id, pending.detail, pending.shareIdentity, pending.onFailure))
                pending.onFailure?.(Error('Could not start the connection. Try joining again.'));
        }
    };
    const controller = {
        resources, isCurrent,
        start() {
            if (started || disposed) return false;
            started = true;
            const initializePeer = () => {
                if (!isCurrent()) { controller.dispose(); return false; }
                try {
                    if (!view.alive()) throw Error('Chat controls are unavailable. Reopen Chat and try again.');
                    resources.peer = deps.createPeer(); deps.activate(resources);
                    if (!unbind) unbind = view.bind(controller);
                    listen(resources.peer, 'open', isCurrent, id => { reconnecting = false; phase = 'ready'; resources.knownPeers.add(id); view.peerId(id); const ready = deps.ready(id); replayQueued(); publish(); return ready; });
                    listen(resources.peer, 'connection', isCurrent, requestConnection);
                    listen(resources.peer, 'error', isCurrent, error => {
                        if (error.type === 'disconnected') controller.reconnect();
                        else {
                            // PeerJS 1.5.4 emits this on the Peer, not the unopened DataConnection.
                            // Match the exact target; never cancel a different concurrent join.
                            if (error.type === 'peer-unavailable') {
                                for (const [remote, record] of pendingOutbound) {
                                    if (record.phase === 'join-opening' && error.message === 'Could not connect to peer ' + remote) {
                                        record.cancel(Object.assign(Error('That peer is no longer available.'),{code:'peer-unavailable'}));
                                        break;
                                    }
                                }
                            }
                            deps.peerError(error);
                        }
                    });
                    listen(resources.peer, 'disconnected', isCurrent, () => controller.reconnect());
                    listen(resources.peer, 'close', isCurrent, () => controller.dispose());
                    replayQueued();
                    publish(); return true;
                } catch (error) { view.error(error); controller.dispose(); return false; }
            };
            if (!deps.loadPeer) return initializePeer();
            try {
                unbind = view.bind(controller);
                view.peerId('Loading chat library…'); publish();
                Promise.resolve().then(() => { if (isCurrent()) return deps.loadPeer(); }).then(() => {
                    if (isCurrent()) initializePeer(); else controller.dispose();
                }).catch(error => { if (isCurrent()) view.error(error); controller.dispose(); });
                return true;
            } catch (error) { view.error(error); controller.dispose(); return false; }
        },
        connect(id, detail, shareIdentity = false, onFailure) {
            if (!isCurrent() || typeof id !== 'string' || !id || id.length > 256 || resources.connections[id] || pendingInbound.has(id) || pendingOutbound.has(id) || Object.keys(resources.connections).length >= 32) return;
            if (!resources.peer?.id) { if (queuedConnections.has(id)) return; queuedConnections.set(id, {detail, shareIdentity: shareIdentity === true, onFailure}); return true; }
            try { const connection = resources.peer.connect(id,{reliable:true}); deps.connecting(id, detail); return beginAdmission(connection,false,shareIdentity === true,detail,onFailure); }
            catch (error) { failed(error); }
        },
        setRequireSigned(value) { if(isCurrent())requireSigned=value===true; },
        reconnect() {
            if (!isCurrent() || reconnecting) return;
            reconnecting = true; phase = 'connecting'; publish();
            try { deps.reconnecting(); resources.peer.reconnect(); }
            catch (error) { reconnecting = false; failed(error); }
        },
        async send(text) {
            if (!isCurrent() || !resources.peer || (!Object.keys(resources.connections).length && pendingOutbound.size)) return;
            view.clearMessage(text);
            try { await deps.send(text, isCurrent); } catch (error) { failed(error); }
        },
        dispose() {
            if (disposed) return;
            disposed = true; queuedConnections.clear(); for (const record of [...pendingInbound.values(),...pendingOutbound.values()]) record.cancel(); unbind?.();
            for (const target of [...bindings.keys()]) detach(target);
            for (const connection of Object.values(resources.connections)) { try { connection.close(); } catch (error) { view.error(error); } }
            try { resources.peer?.destroy(); } catch (error) { view.error(error); }
            for (const name of ['connections', 'usernames', 'peerDids', 'peerPublicKeyJwks', 'peerAnnotationStores']) for (const key of Object.keys(resources[name])) delete resources[name][key];
            resources.knownPeers.clear(); resources.processedPeerLists.clear(); resources.processedMsgIds.clear();
            phase = 'closed'; view.peerId(''); deps.dispose(); publish();
        }
    };
    return controller;
}

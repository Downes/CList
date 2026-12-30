// Compatibility bridge for message/sharing/discussion helpers still in dynamicp2p.js.
let _p2pSession = null;
let _p2pGuestDiscussion = false;
function p2pSessionUsername(){
    return 'Anonymous';
}
function p2pSessionSource() {
    const url = window.CList.config.flaskSiteUrl;
    return JSON.stringify([url, window.CList.state.username, getSiteSpecificCookie(url, window.CList.keys.USERNAME),
        getSiteSpecificCookie(url, window.CList.keys.ACCESS_TOKEN), window.CList.state.authEpoch || 0]);
}
function captureP2pSessionGuard() { const session = _p2pSession; return () => !!session?.isCurrent(); }
function ensureP2pSession() {
    if (_p2pSession?.isCurrent()) return _p2pSession;
    _p2pSession?.dispose();
    const view = createP2pSessionView();
    const session = createP2pSessionController({
        id: () => crypto.randomUUID(),
        readIdentity: current => getP2pIdentity().readForDisclosure(current),
        signIdentity: (key,text) => signP2pChatText(text,key,{sign:signWithIdentityKey}),
        verifyIdentity: (packet,current) => verifyP2pPublicIdentity(packet,{fetch,verify:(key,text,sig)=>verifyP2pChatText(text,sig,key,{verify:verifyIdentitySignature})},current),
        source: p2pSessionSource, loadPeer: typeof Peer === 'undefined' ? () => ensurePeerJS() : null, createPeer: () => new Peer(),
        state: state => { if (_p2pSession === session) window.CList.state.chatSession = state; },
        activate(resources) {
            ({ peer, connections, knownPeers, processedPeerLists, processedMsgIds, usernames,
                peerDids, peerPublicKeyJwks, peerAnnotationStores } = resources);
            p2pInitialized = true; myUsername = p2pSessionUsername(); myDid = myDidKey = myPublicKeyJwk = myIdentityKey = null;
            // Chat does not load or announce account identity automatically.
        },
        captureMembership:()=>typeof _p2pRoomMembership!=='undefined'?_p2pRoomMembership:null,
        issueTicket:(member,room,remote,current)=>issueP2pAdmissionTicket(member,room,remote,current),
        redeemTicket:(detail,room,ticket,current)=>redeemP2pAdmissionTicket(detail,session,room,ticket,current),
        releaseMembership:member=>releaseP2pMembership(member),
        ready(id) {
            if(typeof _p2pRoomMembership!=='undefined'&&_p2pRoomMembership?.current()&&!_p2pRoomMembership.leaving&&!_p2pRoomMembership.expired)startHeartbeat({url:_p2pRoomMembership.url,token:_p2pRoomMembership.token,member:_p2pRoomMembership});
            setUsername(myUsername?.trim() || p2pSessionUsername());
            if (typeof resumeP2pShare === 'function') return resumeP2pShare(session);
        },
        connecting() {},
        open(connection, inbound, shareIdentity, proof, verified, name) {
            if (!inbound && name) {activeDiscussionName = typeof name==='object'?name.name:name;_p2pGuestDiscussion=true;}
            else if(!activeDiscussionName)_p2pGuestDiscussion=true;
            const control=getP2pControl();
            control.handshake(connection, inbound, false);
            if(proof)control.admittedIdentity(connection,proof,verified);
            if(typeof createP2pDiscussionActionView==='function')createP2pDiscussionActionView().active(true);
            if (!inbound) {
                const member=typeof _p2pRoomMembership!=='undefined'?_p2pRoomMembership:null;
                if(member)startHeartbeat({url:member.url,token:member.token,member});
                else if(window.CList.defaults.DISCUSSIONS_PARTICIPANT_LEASES!==true)startHeartbeat();
            }
        },
        receive: (connection, data, current) => handleP2pData(connection, data, current),
        closed(connection) { _p2pControl?.closed(connection); propagatePeerList(); },
        connectionError(connection, error) { console.error('Chat connection error:', error); appendMessage(`Connection error with ${usernames[connection.peer] || connection.peer}: ${error.message} — they may have lost their connection. Try rejoining the discussion.`); },
        peerError(error) {
            console.error('PeerJS error:', error.type, error);
            if (error.type === 'peer-unavailable') appendMessage('That peer is no longer available — they may have left the discussion.', false, true);
            else if (error.type === 'browser-incompatible') view.error(Error('Your browser does not support WebRTC. Try a modern browser such as Chrome or Firefox.'));
            else appendMessage(`Connection error (${error.type}): ${error.message}`);
        },
        reconnecting: () => {if(typeof _p2pRoomMembership!=='undefined'&&_p2pRoomMembership)stopHeartbeat();return appendMessage('Lost connection to signaling server — reconnecting…')},
        send: (text, current) => sendMessage(text, current),
        dispose() {
            if (_p2pSession !== session) return;
            if (typeof _p2pControl !== 'undefined') _p2pControl?.dispose();
            if (typeof closeOwnedP2pPopup === 'function') closeOwnedP2pPopup();
            if (typeof cancelP2pShare === 'function') cancelP2pShare(session);
            if(typeof _p2pRoomMembership!=='undefined'&&_p2pRoomMembership?.session===session)void releaseP2pMembership(_p2pRoomMembership);
            stopHeartbeat(); p2pInitialized = false; activeDiscussionName = null;_p2pGuestDiscussion=false;
            myDid = myDidKey = myPublicKeyJwk = myIdentityKey = null;
            document.body.classList.remove('chat-active');
            if(typeof createP2pDiscussionActionView==='function')createP2pDiscussionActionView().active(false);
        }
    }, view);
    _p2pSession = session;
    return session.start() ? session : null;
}
function openP2pChat() {
    const view = createP2pSessionView(); view.show();
    const session = ensureP2pSession();
    // Reopening the panel preserves the voluntarily chosen session alias.
    if (session && typeof getP2pDiscussionActions === 'function') getP2pDiscussionActions();
    return session;
}

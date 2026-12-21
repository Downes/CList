// Compatibility bridge for message/sharing/discussion helpers still in dynamicp2p.js.
let _p2pSession = null;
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
        ready(id) {
            appendMessage(`Your Peer ID: ${id}`, false, true); setUsername(myUsername?.trim() || p2pSessionUsername());
            if (typeof resumeP2pShare === 'function') return resumeP2pShare(session);
        },
        connecting(id, name) { if (name) { appendMessage(`Joining: ${name}`); activeDiscussionName = name; } },
        open(connection, inbound, shareIdentity, proof, verified) {
            const control=getP2pControl();
            control.handshake(connection, inbound, false);
            if(proof)control.admittedIdentity(connection,proof,verified);
            if (!inbound) { toggleDiv('discussion-button-div'); toggleDiv('end-discussion-div'); document.body.classList.add('chat-active'); startHeartbeat(); }
        },
        receive: (connection, data, current) => handleP2pData(connection, data, current),
        closed(connection) { _p2pControl?.closed(connection); appendMessage(`Connection closed: ${connection.peer}`); propagatePeerList(); },
        connectionError(connection, error) { console.error('Chat connection error:', error); appendMessage(`Connection error with ${usernames[connection.peer] || connection.peer}: ${error.message} — they may have lost their connection. Try rejoining the discussion.`); },
        peerError(error) {
            console.error('PeerJS error:', error.type, error);
            if (error.type === 'peer-unavailable') appendMessage('That peer is no longer available — they may have left the discussion.', false, true);
            else if (error.type === 'browser-incompatible') view.error(Error('Your browser does not support WebRTC. Try a modern browser such as Chrome or Firefox.'));
            else appendMessage(`Connection error (${error.type}): ${error.message}`);
        },
        reconnecting: () => appendMessage('Lost connection to signaling server — reconnecting…'),
        send: (text, current) => sendMessage(text, current),
        dispose() {
            if (_p2pSession !== session) return;
            if (typeof _p2pControl !== 'undefined') _p2pControl?.dispose();
            if (typeof closeOwnedP2pPopup === 'function') closeOwnedP2pPopup();
            if (typeof cancelP2pShare === 'function') cancelP2pShare(session);
            stopHeartbeat(); p2pInitialized = false; activeDiscussionName = null;
            myDid = myDidKey = myPublicKeyJwk = myIdentityKey = null;
            document.body.classList.remove('chat-active');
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

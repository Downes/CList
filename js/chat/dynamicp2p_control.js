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
    const showPublicIdentity = (channel,packet,preverified) => {
        if(!open(channel)||publicRows.has(channel))return;
        const entry = {handle:null, verified:false, busy:false, followed:false};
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
                if (identitySend(channel,proof)) view.event('Your public identity was shared with ' + (deps.resources().usernames[channel.peer] || channel.peer) + '.');
            } catch (error) { if (current()) report(error); }
        } else {
            const record = incoming.get(channel);
            if (!fresh(record) || record.offer !== packet.offer || record.challenge !== packet.challenge || publicRows.has(channel)) return;
            incoming.delete(channel);
            showPublicIdentity(channel,packet,false);
        }
    };
    const showJoin = (data, channel) => {
        const record = { handle: null, pending: false, done: false };
        record.handle = view.join({username: data.username, canFollow: false, canShare: !!channel && hostChannels.has(channel)}, () => {}, () => { if (hostChannels.has(channel) && identities.get(channel)?.record === record && view.current(record.handle)) share(channel); });
        rows.add(record);
        try { deps.relay({ type: 'chat-msg', html: deps.escape(record.handle.text), isOwn: false, isEvent: true }); }
        catch (error) { report(error); }
        return record;
    };
    const controller = {
        alive,
        receive(channel, value) {
            if (!owned(channel)) return;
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
                    const previous = identities.get(channel); if (previous) view.expire(previous.record.handle);
                    resources.usernames[channel.peer] = data.username;
                    delete resources.peerDids[channel.peer]; delete resources.peerPublicKeyJwks[channel.peer];
                    const record = showJoin({username: data.username}, channel); identities.set(channel, { fingerprint, record });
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
        closed(channel) { hostChannels.delete(channel); joinConsent.delete(channel); outgoing.delete(channel); incoming.delete(channel); const entry=publicRows.get(channel); if(entry) view.expire(entry.handle); publicRows.delete(channel); const identity=identities.get(channel); if(identity) view.expire(identity.record.handle); identities.delete(channel); },
        handshake(channel, inbound, shareIdentity = false) {
            if (!owned(channel)) return;
            // Connection direction is local session state, never a remote packet claim.
            if (inbound === true) hostChannels.add(channel);
            if (shareIdentity === true) joinConsent.set(channel,{deadline:Date.now()+120000});
            send(makeP2pIdentityPacket(deps.identity()), [channel]);
            if (owned(channel)) send({ type: 'request-username' }, [channel]);
        },
        stores: () => [],
        dispose() { if (disposed) return; disposed = true; for (const record of rows) view.expire(record.handle); rows.clear(); identities.clear(); for(const entry of publicRows.values()) view.expire(entry.handle); publicRows.clear(); hostChannels.clear(); outgoing.clear(); incoming.clear(); joinConsent.clear(); }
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

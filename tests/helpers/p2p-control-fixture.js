function controlGate() { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; }
let previousControlFixture = null;
function controlFixture(bridge = false) {
    previousControlFixture?.dispose();
    const root = document.createElement('div'); root.id = 'chat-messages'; document.body.appendChild(root);
    const states = [], sent = [], follows = [], relayed = [], connected = [], identityReads = [], verifies = [], behavior = {};
    let current = true, sequence = 0, controller, name = 'Owner';
    const resources = { peer: { id: 'self' }, connections: Object.create(null), knownPeers: new Set(['self']), processedPeerLists: new Set(),
        usernames: Object.create(null), peerDids: Object.create(null), peerPublicKeyJwks: Object.create(null), peerAnnotationStores: Object.create(null) };
    const channel = id => { const value = { peer: id, open: true, send(packet) { if (behavior.send) behavior.send(value); sent.push({ peer: id, packet: structuredClone(packet) }); } }; resources.connections[id] = value; return value; };
    const remote = channel('remote'); channel('other');
    const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const identity = () => ({ username: name, didKey: 'did:key:owner', did: 'did:web:owner', publicKeyJwk: { kty: 'OKP', x: 'public' }, privateKey: 'must-not-send', token: 'must-not-send' });
    const follow = async (did, token, button, valid) => { follows.push({ did, token, button, valid }); if (behavior.follow) await behavior.follow(); return valid(); };
    Object.assign(globalThis, { showServiceError(container, title, message) { const node = document.createElement('div'); node.className = 'error-message'; node.textContent = title + ': ' + message; container.appendChild(node); } });
    const session = { resources, isCurrent: () => current, connect(id) { connected.push(id); return channel(id); } };
    if (bridge) {
        _p2pSession = session; myUsername = name; myDid = 'did:web:owner'; myDidKey = 'did:key:owner'; myPublicKeyJwk = { kty: 'OKP', x: 'public' }; chatBc = { postMessage: packet => relayed.push(structuredClone(packet)) };
        Object.assign(globalThis, { captureP2pSessionGuard: () => () => current, getSiteSpecificCookie: () => 'captured-token', escapeHtml: escape,
            _getMyAnnotationStoreUrl: () => 'https://local-annotations.invalid' }); window._followUser = follow;
    } else {
        controller = createP2pControlController({ current: () => current, resources: () => resources, channelCurrent: value => resources.connections[value.peer] === value,
            identity, auth: () => ({ token: 'captured-token', did: 'did:web:owner' }),
            readIdentity: async valid => { identityReads.push('read'); if(behavior.readIdentity)await behavior.readIdentity(); return valid()?{did:'did:web:owner.invalid:users:owner',key:'private'}:null; },
            signIdentity: async (key,text) => { if(behavior.signIdentity)await behavior.signIdentity(); return 'A'.repeat(86); },
            verifyIdentity: async (packet,valid) => { verifies.push(packet); if(behavior.verifyIdentity)await behavior.verifyIdentity(); return valid()&&behavior.verified!==false; }, store: () => behavior.store || 'https://local-annotations.invalid',
            setName: value => { name = value; }, id: () => 'control-' + ++sequence, escape,
            connect: id => { connected.push(id); return channel(id); }, follow, relay: packet => relayed.push(structuredClone(packet)),
            broadcast: (packet, recipients, valid) => broadcastP2pPacket(packet, recipients, { current: valid, channelCurrent: value => resources.connections[value.peer] === value, send: (value, data) => value.send(data) }),
            state: state => states.push(structuredClone(state))
        }, createP2pControlView());
    }
    const f = { root, resources, remote, channel, states, sent, follows, relayed, connected, identityReads, verifies, behavior,
        share: () => controller.share(remote),
        handshakeConsent: () => controller.handshake(remote,false,true),
        receive: packet => bridge ? handleP2pData(remote, packet, () => current && resources.connections.remote === remote) : controller.receive(remote, packet),
        name: value => bridge ? setUsername(value) : controller.setName(value),
        propagate: () => bridge ? propagatePeerList('remote') : controller.propagate('remote'),
        handshake: inbound => (bridge ? getP2pControl() : controller).handshake(remote, inbound),
        stores: () => bridge ? window.getPeerAnnotationStores() : controller.stores(),
        state: () => bridge ? window.CList.state.chatControl : states.at(-1),
        buttons: () => Array.from(root.querySelectorAll('button')), expire: () => { current = false; },
        dispose() { if (bridge) _p2pControl?.dispose(); else controller.dispose(); root.remove(); }
    };
    previousControlFixture = f; return f;
}
const p2pControlCases = [
 ['identity disclosure is explicit and bound to a single direct channel',async check=>{
  const f=controlFixture();
  await f.receive({type:'identity-challenge',sender:'remote',recipient:'self',offer:'unsolicited',challenge:'nonce'});
  check(!f.identityReads.length&&!f.sent.length,'unsolicited challenge cannot obtain identity');
  f.handshakeConsent();check(!f.identityReads.length&&!f.sent.some(e=>e.packet.did),'join opt-in waits for admitted peer handshake');
  await f.receive({type:'username-update',username:'Remote'});
  const offer=f.sent.find(e=>e.packet.type==='identity-offer').packet;
  check(!!offer&&!offer.did&&!f.identityReads.length,'offer contains no identity');
  const challenge={type:'identity-challenge',sender:'remote',recipient:'self',offer:offer.offer,challenge:'nonce'};
  await f.receive({...challenge,recipient:'other'});
  check(!f.identityReads.length,'wrong recipient denied');
  await f.receive(challenge);
  const proof=f.sent.find(e=>e.packet.type==='identity-proof');
  check(proof?.peer==='remote'&&proof.packet.did==='did:web:owner.invalid:users:owner'&&proof.packet.challenge==='nonce','proof bound to opted-in peer');
  check(!JSON.stringify(proof.packet).includes('private')&&!JSON.stringify(proof.packet).includes('token')&&!f.sent.some(e=>e.peer==='other'),'no private key, credentials or other recipients');
  await f.receive(challenge);check(f.identityReads.length===1&&f.sent.filter(e=>e.packet.type==='identity-proof').length===1,'replayed challenge cannot disclose again');
 }],
 ['only the accepting host can share identity from a join event',async check=>{
  const host=controlFixture();host.handshake(true);
  await host.receive({type:'username-update',username:'Joiner'});
  const button=host.buttons().find(b=>b.textContent==='Share identity');
  check(!!button,'host receives share action');
  button.onclick();
  check(host.sent.some(e=>e.peer==='remote'&&e.packet.type==='identity-offer'),'host action starts explicit disclosure');
  const joiner=controlFixture();joiner.handshake(false);
  await joiner.receive({type:'username-update',username:'Anonymous',inbound:true});
  check(!joiner.buttons().some(b=>b.textContent==='Share identity'),'joiner cannot see share action even with peer-supplied direction');
  await joiner.receive({type:'username-update',username:'Host'});
  check(!joiner.buttons().some(b=>b.textContent==='Share identity'),'alias changes do not restore joiner action');
 }],
 ['receiving a proof does not fetch or follow until local verification and Follow actions',async check=>{
  const f=controlFixture();
  const offer={type:'identity-offer',sender:'remote',recipient:'self',offer:'remote-offer'};
  await f.receive(offer);
  const challenge=f.sent.at(-1).packet;
  check(challenge.type==='identity-challenge'&&!f.identityReads.length&&!challenge.did,'challenge discloses no local identity');
  const proof={...offer,type:'identity-proof',challenge:challenge.challenge,did:'did:web:peer.invalid:users:alice',signature:'A'.repeat(86)};
  await f.receive({...proof,challenge:'wrong'});
  check(!f.buttons().some(b=>b.textContent==='Verify identity'),'unsolicited proof ignored');
  await f.receive(proof);await f.receive(proof);
  const button=f.buttons().find(b=>b.textContent==='Verify identity');
  check(!!button&&!f.verifies.length&&!f.follows.length&&f.buttons().filter(b=>b.textContent==='Verify identity').length===1,'claim rendered once without network or follow');
  f.behavior.verified=false;await button.onclick();
  check(!f.buttons().some(b=>b.title==='Follow this person')&&!f.follows.length,'failed verification cannot follow');
  f.behavior.verified=true;await button.onclick();
  check(button.title==='Follow this person'&&!f.follows.length,'verified proof enables explicit Follow only');
  await button.onclick();check(f.follows.length===1&&f.follows[0].did===proof.did,'Follow stores the verified DID');
 }],
 ['stale connection cannot disclose after identity read or verification',async check=>{
  const f=controlFixture();f.share();
  const offer=f.sent.at(-1).packet, gate=controlGate();f.behavior.readIdentity=()=>gate.promise;
  const pending=f.receive({type:'identity-challenge',sender:'remote',recipient:'self',offer:offer.offer,challenge:'nonce'});
  f.channel('remote');gate.resolve();await pending;
  check(!f.sent.some(e=>e.packet.type==='identity-proof'),'replaced channel denies late proof');
  const g=controlFixture();await g.receive({type:'identity-offer',sender:'remote',recipient:'self',offer:'x'});
  await g.receive({type:'identity-proof',sender:'remote',recipient:'self',offer:'x',challenge:g.sent.at(-1).packet.challenge,did:'did:web:peer.invalid:users:alice',signature:'A'.repeat(86)});
  const button=g.buttons().find(b=>b.textContent==='Verify identity'), verifying=controlGate();g.behavior.verifyIdentity=()=>verifying.promise;
  const request=button.onclick();g.expire();verifying.resolve();await request;
  check(button.title!=='Follow this person'&&!g.follows.length,'expired session cannot enable Follow');
 }],

 ['peer lists cannot connect or disclose peer identifiers', async check => {
  const f=controlFixture(); await f.receive({type:'peer-list',id:'list',peers:['fresh','constructor']}); f.propagate();
  check(!f.connected.length&&!f.sent.length,'remote peer list has no effects');
 }],
 ['unverified identities cannot install keys, enable Follow, or assert verified identity',async check=>{
  const f=controlFixture(); await f.receive({type:'username-update',username:'<b>Peer</b>',did:'did:key:fake',didWeb:'did:web:fake',publicKeyJwk:{kty:'OKP',x:'fake'}});
  check(!f.resources.peerDids.remote&&!f.resources.peerPublicKeyJwks.remote&&!f.buttons().some(button=>button.title==='Follow this person'),'no identity or Follow authority');
  check(f.root.textContent.includes('<b>Peer</b> (unverified)')&&f.relayed[0].html.includes('&lt;b&gt;Peer'),'literal unverified alias');
  await f.receive({type:'username-update',username:'Replacement'});check(f.resources.usernames.remote==='Replacement','alias can change without identity authority');
 }],
 ['service announcements cannot authorize reading',async check=>{
  const f=controlFixture(); await f.receive({type:'service-announce',annotationStore:'https://peer.invalid'});
  check(!f.stores().length&&!Object.keys(f.resources.peerAnnotationStores).length,'no peer endpoint installed');
  await f.receive({type:'service-announce',annotationStore:'javascript:bad()'}); check(!f.stores().length,'invalid URL also ignored');
 }],
 ['handshake and username request project only chat alias',async check=>{
  const f=controlFixture(); f.handshake(false);
  check(f.sent.some(entry=>entry.packet.type==='request-username')&&f.sent.every(entry=>['username-update','request-username'].includes(entry.packet.type)),'no peer or service disclosure');
  const identity=f.sent.find(entry=>entry.packet.type==='username-update').packet;
  check(Object.keys(identity).sort().join() === 'type,username','no account DID/key');
  await f.receive({type:'request-username'});check(Object.keys(f.sent.at(-1).packet).sort().join()==='type,username','reply alias only');
  f.name(' Renamed ');check(f.sent.at(-1).packet.username==='Renamed','explicit alias selection');
 }],
 ['malformed alias rejected and expired session cannot send',async check=>{
  const f=controlFixture();await f.receive({type:'username-update',username:2});check(!f.resources.usernames.remote&&f.root.textContent.includes('invalid peer username'),'bad alias rejected');
  f.expire();f.handshake(true);check(!f.sent.length,'expired channel cannot disclose');
 }],
 ['actual dispatcher cannot disclose services or identity to peer',async check=>{
  const f=controlFixture(true); f.handshake(true);
  check(f.sent.every(entry=>!entry.packet.did&&!entry.packet.publicKeyJwk&&!entry.packet.annotationStore),'no public account key sent');
  await f.receive({type:'service-announce',annotationStore:'https://peer.invalid'});check(!f.stores().length,'actual bridge excludes peer endpoint');
  f.expire();check(!f.stores().length,'expired bridge excludes peer endpoints');
 }]
];

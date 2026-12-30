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
            preparePws:async valid=>behavior.preparePws?behavior.preparePws(valid):true,
            setName: value => { name = value; }, id: () => 'control-' + ++sequence, escape,
            connect: id => { connected.push(id); return channel(id); }, follow, relay: packet => relayed.push(structuredClone(packet)),
            broadcast: (packet, recipients, valid) => broadcastP2pPacket(packet, recipients, { current: valid, channelCurrent: value => resources.connections[value.peer] === value, send: (value, data) => value.send(data) }),
            state: state => states.push(structuredClone(state))
        }, createP2pControlView());
    }
    const f = { root, resources, remote, channel, states, sent, follows, relayed, connected, identityReads, verifies, behavior,
        share: () => controller.share(remote),
        display: target => controller.peerDisplay(target||remote),
        admitted: (proof,verified) => controller.admittedIdentity(remote,proof,verified),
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
 ['disclosed identity replaces Anonymous only on its owned channel, with distinct verification status',async check=>{
    const f=controlFixture(),did='did:web:peer.invalid:users:alice';
    await f.receive({type:'username-update',username:'Anonymous'});
    check(f.root.textContent.includes('Anonymous (unverified) has joined'),'anonymous before disclosure');
    f.admitted({did},false);
    check(f.display().name===did&&!f.display().verified&&f.root.textContent.includes(did+' (unverified) has joined'),'shared claim visible but not verified');
    check(!f.verifies.length&&f.display(f.resources.connections.other).name==='other','no implicit verification or cross-channel identity');
    await f.buttons().find(b=>b.textContent==='Verify identity').onclick();
    check(f.display().verified&&f.root.textContent.includes(did+' (verified identity) has joined'),'explicit verification updates label');
    await f.receive({type:'username-update',username:'New alias'});
    check(f.display().name===did&&f.display().verified,'alias cannot overwrite disclosed identity');
    const replacement=f.channel('remote');
    check(!f.display(replacement).verified&&f.display(replacement).name!==did,'replacement channel does not inherit disclosure');
 }],

 ['private sharing reports progress, duplicate and failed invitation locally',async check=>{
    const f=controlFixture();f.handshake(false);
    await f.receive({type:'username-update',username:'Remote'});
    const button=f.buttons().find(b=>b.textContent==='Test private sharing');
    const gate=controlGate();f.behavior.preparePws=()=>gate.promise;
    const pending=button.onclick();
    check(f.root.textContent.includes('Preparing private sharing test invitation'),'immediate feedback before readiness');
    await button.onclick();
    check(f.root.textContent.includes('already active')&&!f.sent.some(e=>e.packet.type==='pws-share-invite'),'duplicate provides feedback and does not send');
    gate.resolve(false);await pending;
    check(f.root.textContent.includes('PWS identity support could not be loaded')&&!f.sent.some(e=>e.packet.type==='pws-share-invite'),'failed readiness reported and no send');
    delete f.behavior.preparePws;await button.onclick();
    check(f.root.textContent.includes('Private sharing test invitation sent')&&f.sent.filter(e=>e.packet.type==='pws-share-invite').length===1,'explicit retry succeeds once');
    check(f.root.scrollTop===f.root.scrollHeight||Math.abs(f.root.scrollHeight-f.root.clientHeight-f.root.scrollTop)<=1,'new status scrolls into view');
    f.dispose();
 }],
 ['blocked recipient dialog reports local feedback without identity read or reply',async check=>{
    const f=controlFixture();f.handshake(false);
    const modal=document.createElement('div');modal.id='generic-modal';document.body.appendChild(modal);
    const count=f.sent.length;
    try{
       await f.receive({type:'pws-share-invite',sender:'remote',recipient:'self',invite:'blocked',challenge:'nonce'});
       check(f.root.textContent.includes('invitation could not be displayed'),'blocked local dialog is explained');
       check(f.sent.length===count&&!f.identityReads.length&&document.getElementById('generic-modal')===modal,'no automatic reply, identity read or modal replacement');
    }finally{modal.remove();f.dispose();}
 }],

 ['PWS grants require separate local actions and exact accepted invitation',async check=>{
    const sent=[],offers=[],checks=[],opens=[],revokes=[],prompts=[],errors=[];
    let issued=0,read=0,opened=0,revoke=0,serial=0,active=true;
    const peer={peer:'remote'},other={peer:'other'},did='did:key:z6Mk'+'A'.repeat(44),signature='A'.repeat(86)+'==';
    const receipt={capability:{invocationTarget:'https://pws.mooc.ca/space/test/clist-shared/private-test.html',expires:'test'},neighbor:'synthetic'};
    const controller=createP2pPwsConsentController({
        current:c=>active&&(c===peer||c===other),local:()=> 'self',id:()=> 'id-'+ ++serial,now:()=>0,timer:()=>1,clearTimer(){},
        send:(c,p)=>{sent.push({c,p});return true;},prepare:async()=>true,
        prove:async p=>({...p,did,signature}),verify:async()=>true,
        grantAccounts:()=>[{}],issueGrant:async()=>{issued++;return receipt;},checkGrant:async()=>{read++;return {allowed:true};},openGrant:async()=>{opened++;},revokeGrant:async()=>{revoke++;}
    },{prompt:(c,decide)=>{prompts.push(decide);return ()=>{};},notice(){},verified(){},error:e=>errors.push(e),
        offerGrant:(accounts,did,action)=>{offers.push(action);return ()=>{};},
        checkGrant:action=>{checks.push(action);return ()=>{};},openGrant:action=>{opens.push(action);return ()=>{};},revokeGrant:(expires,action)=>{revokes.push(action);return ()=>{};}});
    const invite={type:'pws-share-invite',sender:'remote',recipient:'self',invite:'incoming',challenge:'nonce'};
    const grant={...invite,type:'pws-share-grant',receipt};
    await controller.receive(peer,grant);check(!checks.length&&!read,'unsolicited grant has no effect');
    await controller.receive(peer,invite);await controller.receive(peer,grant);check(!checks.length&&!read,'pending invite cannot deliver grant');
    await prompts[0](true);await controller.receive(other,grant);await controller.receive(peer,{...grant,challenge:'wrong'});
    check(!checks.length&&!read,'wrong channel or challenge rejected');
    await controller.receive(peer,grant);await controller.receive(peer,grant);
    check(checks.length===1&&!read&&opens.length===1&&!opened,'accepted invite enables check and Open, never automatic read');
    await opens[0](()=>false);check(!opened,'stale Open does not reach service');
    await opens[0](()=>true);check(opened===1&&!read,'explicit Open is independent of diagnostics');
    await checks[0](()=>false);check(!read,'stale UI cannot read');
    await checks[0](()=>true);check(read===1,'explicit check invokes service');
    await controller.invite(peer,()=>true);const packet=sent.at(-1).p;
    await controller.receive(peer,{...packet,type:'pws-share-proof',sender:'remote',recipient:'self',did,signature});
    check(offers.length===1&&!issued,'verified proof only offers owner action');
    await offers[0]({},()=>true);
    check(issued===1&&sent.at(-1).p.type==='pws-share-grant'&&sent.at(-1).c===peer&&revokes.length===1,'local action sends exact grant and offers revocation');
    await offers[0]({},()=>true);check(issued===1,'duplicate issue blocked');
    await revokes[0](()=>true);await revokes[0](()=>true);check(revoke===1,'only one explicit revoke');
    controller.closed(peer);await checks[0](()=>true);await opens[0](()=>true);check(read===1&&opened===1,'closed channel cannot check or open');
    check(!errors.length,'no unexpected errors');controller.dispose();
 }],

 ['PWS invitation and proof exchange is consent scoped, replay safe and direct',async check=>{
  const sent=[],notices=[],verified=[],errors=[],timers=[],pending=[];let now=0,serial=0,reads=0,prepares=0,active=true;
  const peer={peer:'remote'},other={peer:'other'};
  const did='did:key:z6Mk'+'A'.repeat(44),sig='A'.repeat(86)+'==';
  const controller=createP2pPwsConsentController({
    current:c=>active&&(c===peer||c===other),local:()=> 'self',id:()=> 'nonce-'+ ++serial,now:()=>now,
    timer:fn=>{timers.push(fn);return timers.length;},clearTimer(){},
    send:(c,p)=>{sent.push({c,p});return true;},prepare:async()=>{prepares++;return true;},
    prove:async(p,valid)=>{reads++;return {...p,did,signature:sig};},
    verify:async(p,valid)=>p.signature===sig&&valid()
  },{prompt:(c,decide,valid)=>{pending.push({c,decide,valid});return ()=>{};},
    notice:t=>notices.push(t),verified:d=>verified.push(d),error:e=>errors.push(e)});
  const invite={type:'pws-share-invite',sender:'remote',recipient:'self',invite:'i',challenge:'n',url:'https://hostile.invalid',did:'secret'};
  await controller.receive(peer,{...invite,type:'pws-share-proof',did,signature:sig});
  check(!prepares&&!reads&&!sent.length&&!pending.length,'unsolicited proof ignored');
  await controller.receive(other,invite);
  check(!pending.length,'wrong peer cannot invite');
  await controller.receive(peer,invite);
  check(pending.length===1&&!prepares&&!reads&&!sent.length,'invitation only prompts; no identity read or load');
  await pending[0].decide(false);
  check(sent.length===1&&sent[0].p.type==='pws-share-decline'&&!reads&&!prepares,'decline discloses no DID');
  await controller.receive(peer,invite);check(pending.length===1,'declined request cannot replay');
  await controller.receive(peer,{...invite,invite:'i2'});
  await pending[1].decide(true);
  check(reads===1&&prepares===1&&sent.at(-1).p.did===did&&sent.at(-1).c===peer,'accept authorizes a proof only to exact peer');
  check(!('url' in sent.at(-1).p)&&!('token' in sent.at(-1).p),'untrusted extra fields never reflected');
  await pending[1].decide(true);check(reads===1,'duplicate acceptance cannot disclose again');
  await controller.invite(peer,()=>true);
  const out=sent.at(-1).p;
  check(out.type==='pws-share-invite'&&!out.did&&!out.signature&&reads===1,'sender sends invitation without own identity');
  const proof={...out,type:'pws-share-proof',sender:'remote',recipient:'self',did,signature:sig};
  await controller.receive(other,proof);await controller.receive(peer,{...proof,challenge:'wrong'});
  check(!verified.length,'wrong peer and nonce cannot authorize');
  await controller.receive(peer,proof);await controller.receive(peer,proof);
  check(verified.length===1&&verified[0]===did,'exact matching proof verified once');
  await controller.receive(peer,{...invite,invite:'i3'});
  now=120001;await pending[2].decide(true);
  check(reads===1,'expired invitation cannot read identity');
  timers.at(-1)();await controller.receive(peer,{...invite,invite:'i4'});
  controller.closed(peer);await pending[3].decide(true);
  check(reads===1,'closed channel cannot disclose');
  await controller.receive(peer,{...invite,invite:'i4'});check(pending.length===4,'consumed invitation cannot replay after channel close');
  controller.dispose();active=false;
 }],
 ['chat row initiates a synthetic private invitation for one exact channel',async check=>{
  const f=controlFixture();f.handshake(false);
  await f.receive({type:'username-update',username:'Remote'});
  const button=f.buttons().find(b=>b.textContent==='Test private sharing');
  check(!!button&&!f.sent.some(e=>e.packet.type==='pws-share-invite'),'no automatic invitation');
  await button.onclick();
  const packets=f.sent.filter(e=>e.packet.type==='pws-share-invite');
  check(packets.length===1&&packets[0].peer==='remote'&&Object.keys(packets[0].packet).sort().join()==='challenge,invite,recipient,sender,type','one direct invitation without document or identity');
 }],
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

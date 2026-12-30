function messageGate() { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; }
let previousMessageFixture = null;
const browserMessageSanitizer = typeof DOMParser === 'function' ? sanitizeHTML : value => String(value).replace(/<[^>]*>/g, '');
function messageFixture(bridge = false) {
    previousMessageFixture?.dispose();
    const root = document.createElement('div'); root.id = 'chat-messages'; document.body.appendChild(root);
    const sent = [], relayed = [], states = [], behavior = {};
    let current = true, sequence = 0, controller, sender = { id: 'local', username: 'Original sender', did: 'did:key:original' };
    const resources = { peer: { id: 'local' }, connections: {}, processedMsgIds: new Set(), usernames: { remote: 'Known peer' } };
    const channel = id => {
        const value = { peer: id, open: true, send(packet) { if (behavior.transport) behavior.transport(value); sent.push({ peer: id, packet: structuredClone(packet) }); } };
        resources.connections[id] = value; return value;
    };
    const remote = channel('remote'); channel('recipient');
    const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    Object.assign(globalThis, { showServiceError(container, title, message) { const node = document.createElement('div'); node.className = 'error-message'; node.textContent = title + ': ' + message; container.appendChild(node); } });
    const sign = async text => behavior.sign ? behavior.sign(text) : 'signed';
    const verify = async (...args) => behavior.verify ? behavior.verify(...args) : true;
    const relay = packet => { if (behavior.relay) behavior.relay(); relayed.push(structuredClone(packet)); };
    if (bridge) {
        _p2pSession = { resources, isCurrent: () => current }; peer = resources.peer; myUsername = sender.username; myDidKey = sender.did; chatBc = { postMessage: relay };
        Object.assign(globalThis, { captureP2pSessionGuard: () => () => current, sanitizeHTML: browserMessageSanitizer,
            chatOptions: html => '<b>' + html + '</b>', escapeHtml: escape, signMessage: sign, verifySignature: verify });
    } else {
        controller = createP2pMessagesController({ current: () => current, resources: () => resources, peerDisplay: channel=>behavior.peerDisplay?.(channel), sender: () => ({ ...sender }), id: () => 'message-' + ++sequence, sign, verify,
            state: state => states.push(structuredClone(state)), broadcast: (packet, recipients, valid) => broadcastP2pPacket(packet, recipients, { current: valid,
                channelCurrent: value => resources.connections[value.peer] === value, send: (value, data) => value.send(data) })
        }, createP2pMessageView(document, { sanitize: browserMessageSanitizer, decorate: html => '<b>' + html + '</b>', escape, relay }));
    }
    const f = { root, resources, remote, channel, sent, relayed, states, behavior,
        receive: data => bridge ? handleP2pData(remote, data, () => current && resources.connections.remote === remote) : controller.receive(remote, data, () => current && resources.connections.remote === remote),
        send: text => bridge ? sendMessage(text, () => current) : controller.send(text, () => current),
        expire: () => { current = false; }, close: () => { delete resources.connections.remote; }, sender: value => { sender = value; },
        state: () => bridge ? window.CList.state.chatMessages : states.at(-1),
        dispose() { if (bridge) _p2pMessages?.dispose(); else controller.dispose(); root.remove(); }
    };
    previousMessageFixture = f; return f;
}
const p2pMessageCases = [
 ['message displays the channel identity but does not claim a message signature',async check=>{
    const f=messageFixture(),did='did:web:peer.invalid:users:alice';
    f.behavior.peerDisplay=channel=>channel===f.remote?{name:did,verified:false}:null;
    await f.receive({type:'message',message:'claim',msgId:'claim',username:'Impersonator'});
    check(f.root.textContent.includes('Unverified \u2014 '+did+': claim')&&!f.root.textContent.includes('Impersonator'),'unverified disclosed DID uses channel not payload');
    f.behavior.peerDisplay=()=>({name:did,verified:true});
    await f.receive({type:'message',message:'hello',msgId:'verified'});
    check(f.root.textContent.includes('Verified peer \u2014 '+did+': hello')&&!f.sent.length,'verified peer identity displayed, no extra network or signature');
 }],

 ['remote name, credentials, signature and extensions cannot impersonate or relay',async check=>{
  const f=messageFixture();let verifies=0;f.behavior.verify=()=>{verifies++;return true;};
  const packet={type:'message',msgId:'once',username:'Impersonator',message:'Original body',signature:'sig',secret:'synthetic'};
  await f.receive(packet);await f.receive(packet);
  check(!verifies&&!f.sent.length&&f.relayed.length===1,'no peer relay or identity trust; duplicate suppressed');
  check(f.root.textContent.includes('Known peer: Original body')&&!f.root.textContent.includes('Impersonator'),'use channel alias not packet claim');
  check(!JSON.stringify(f.relayed).includes('synthetic'),'extensions not rendered');
 }],
 ['outgoing messages disclose alias and text only to captured connected peers',async check=>{
  const f=messageFixture();let signs=0;f.behavior.sign=()=>{signs++;return 'signature';};
  await f.send('outgoing');check(!signs&&f.sent.length===2&&f.sent.every(entry=>Object.keys(entry.packet).sort().join()==='message,msgId,type,username'),'no primary DID/signature');
  f.expire();await f.send('stale');check(f.sent.length===2,'expired source sends nothing');
 }],
 ['malformed and oversized input rejected visibly, no relay',async check=>{
  const f=messageFixture();await f.receive({type:'message',message:5});await f.receive({type:'message',message:'x'.repeat(65537)});
  check(f.root.textContent.includes('invalid chat message')&&f.root.textContent.includes('too large')&&!f.sent.length,'invalid content never forwarded');
 }],
    ['partial transport and popup errors do not retry or erase local output', async check => {
        const f = messageFixture(); f.behavior.transport = value => { if (value.peer === 'recipient') throw Error('uncertain send'); };
        await f.send('partial'); check(f.sent.length === 1 && f.root.textContent.includes('uncertain') && f.relayed.length === 1, 'one attempt per recipient and persistent feedback');
        const g = messageFixture(); g.behavior.relay = () => { throw Error('popup failed'); }; await g.send('local remains');
        check(g.root.textContent.includes('local remains') && g.root.textContent.includes('popup failed') && g.sent.length === 2, 'popup failure does not cancel/repeat peer dispatch');
    }],
 ['sanitizer strips unsafe resources and retains safe formatting',async check=>{
  const f=messageFixture();await f.receive({type:'message',msgId:'html',username:'<img src=x>',message:'<a href="javascript:bad()" onclick="bad()">link</a><img src=x onerror="bad()"><b>bold</b>'});
  check(!f.root.textContent.includes('<img src=x>')&&!f.sent.length,'packet sender ignored and no relay');
  if(typeof DOMParser==='function')check(!f.root.querySelector('img')&&!f.root.querySelector('[onclick]')&&!f.root.querySelector('a[href]')&&!!f.root.querySelector('b'),'inert template allows safe formatting only');
  if(typeof DOMParser==='function'){const template=document.createElement('template');template.innerHTML=sanitizeHTML('<a href="https://example.invalid">Safe</a>');const link=template.content.querySelector('a');check(link.target==='_blank'&&link.rel==='noopener noreferrer','plain chat link opens an isolated window');}
 }],
 ['real dispatcher keeps direct-only chat and invalidates expired source',async check=>{
  const f=messageFixture(true);await f.receive({type:'message',msgId:'bridge',message:'bridged body'});
  check(f.root.textContent.includes('Known peer: bridged body')&&!f.sent.length,'no unsolicited peer relay');
  await f.send('bridged outgoing');check(f.sent.length===2&&f.relayed.length===2,'explicit send only');
  f.expire();await f.receive({type:'message',msgId:'expired',message:'never'});check(f.sent.length===2,'expired source cannot dispatch');
 }]
];

// Session fixture mocks directory resolution; real async account ownership is S10h1.
function getDiscussionsUrl(){return Promise.resolve(window.CList.defaults.DISCUSSIONS);}
class SessionEmitter {
    constructor() { this.handlers = new Map(); this.sent = []; this.open = false; this.closed = 0; }
    on(event, callback) { if (!this.handlers.has(event)) this.handlers.set(event, new Set()); this.handlers.get(event).add(callback); }
    off(event, callback) { this.handlers.get(event)?.delete(callback); }
    async emit(event, value) {
        if(event==='open'){this.open=true;if(value)this.id=value;}
        for (const callback of [...(this.handlers.get(event) || [])]) await callback(value);
        if(event==='open'&&this.role==='joiner'&&!this.offered){
            this.offered=true; await this.emit('data',{type:'admission-challenge',sender:this.peer,recipient:this.local.id,offer:'remote-offer'});
        }
        await p2pFlush();
    }
    first(event) { return [...(this.handlers.get(event) || [])][0]; }
    send(value) {
        this.sent.push(value);
        const reply = {sender:this.peer,recipient:this.local?.id,offer:value.offer,challenge:value.challenge};
        let packet;
        if(this.role==='host'&&value.type==='admission-challenge'){
            reply.challenge='remote-challenge';
            packet={...reply,type:'admission-request',proof:this.signed?this.proof(reply):null};
        } else if(this.role==='host'&&value.type==='admission-accept') packet={...reply,type:'admission-confirm'};
        else if(this.role==='joiner'&&value.type==='admission-request')packet={...reply,type:'admission-accept',proof:this.signed?this.proof(reply):null};
        else if(this.role==='joiner'&&value.type==='admission-confirm')packet={...reply,type:'admission-ready'};
        if(packet&&!this.pauseReply)Promise.resolve().then(()=>this.emit('data',packet));
    }
    proof(reply){return {...reply,type:'admission-proof',did:'did:web:fixture.invalid:users:remote',signature:'A'.repeat(86)};}
    close() { this.open = false; this.closed++; for (const callback of [...(this.handlers.get('close') || [])]) callback(); }
}
class SessionPeer extends SessionEmitter {
    constructor() { super(); this.id = 'synthetic-local'; this.targets = []; this.destroyed = 0; this.reconnected = 0; }
    connect(id) { const channel = new SessionEmitter(); channel.peer = id; channel.role='joiner';channel.local=this;this.targets.push(channel); return channel; }
    reconnect() { this.reconnected++; }
    destroy() { this.destroyed++; }
}
function p2pGate() { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; }
async function p2pFlush() { for (let i = 0; i < 12; i++) await Promise.resolve(); }
let previousP2pFixture = null;
function p2pFixture(bridge = false, loadPeer = null) {
    previousP2pFixture?.dispose();
    const root = document.createElement('div'); root.id = 'chat-section'; document.body.appendChild(root);
    const add = (tag, id) => { const node = document.createElement(tag); node.id = id; root.appendChild(node); return node; };
    const input = add('textarea', 'messageInput'), send = add('button', 'sendButton');
    const advancedButton = add('button', 'chat-advanced-button'), advanced = add('div', 'chat-advanced');
    advanced.hidden = true;
    const joinInput = add('input', 'peerIdInput'), join = add('button', 'connectButton'), label = add('span', 'my-peer-id');
    const advancedClose = add('button', 'chat-advanced-close'), shareIdentity = add('input', 'chat-share-identity-on-connect');
    shareIdentity.type='checkbox'; shareIdentity.checked=false;
    const requireSigned=add('input','chat-require-signed');requireSigned.type='checkbox';
    advanced.append(joinInput, join, label, shareIdentity, requireSigned, advancedClose);
    add('div', 'chat-messages');
    let source = 'synthetic-token', instance = null;
    const errors = [], states = [], peers = [], events = [], timers = [], fetches = [], behavior = {};
    const makePeer = () => { if (behavior.create) return behavior.create(); const value = new SessionPeer(); peers.push(value); return value; };
    const view = createP2pSessionView();
    Object.assign(globalThis, { showErrorModal: message => errors.push(message), showStatusMessage: message => events.push(['status', message]),
        showLeftOverlaySection: () => { root.style.display = 'block'; }, openLeftPane() {} });
    if (bridge) {
        Object.assign(globalThis, {
            Peer: class { constructor() { return makePeer(); } },
            getSiteSpecificCookie: (_url, key) => key === window.CList.keys.USERNAME ? (behavior.cookieUsername===undefined?'tester':behavior.cookieUsername) : source,
            appendMessage: text => events.push(['message', text]), sanitizeHTML: value => value, chatOptions: value => value,
            escapeHtml: value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
            _sendServiceAnnounce: channel => events.push(['announce', channel.peer]), propagatePeerList() {},
            toggleDiv() {}, setInterval: callback => { timers.push(callback); return timers.length; }, clearInterval() {},
            fetch: async (url, options) => { fetches.push({ url, options }); return behavior.fetch ? behavior.fetch(url, options) : { ok: false, status: 404 }; },
            loadIdentityKey: async () => behavior.key ? behavior.key() : null,
            verifySignature: async () => behavior.verify ? behavior.verify() : true,
            signMessage: async () => behavior.sign ? behavior.sign() : null
        });
    }
    let sequence=0;
    const deps = { id:()=> 'fixture-id-'+ ++sequence,readIdentity:async()=>({did:'did:web:fixture.invalid:users:owner',key:{}}),signIdentity:async()=> 'A'.repeat(86),verifyIdentity:async proof=>{events.push(['verify',proof]);return behavior.verifyAdmission!==false;},loadPeer, source: () => source, createPeer: makePeer, state: state => states.push(structuredClone(state)),
        activate() {}, ready: id => events.push(['ready', id]), connecting: id => events.push(['connect', id]),
        open: (channel, inbound, share, proof, verified) => events.push(['open', channel.peer, inbound, share, proof, verified]), closed: channel => events.push(['closed', channel.peer]),
        receive: async (channel, data, current) => { if (behavior.receive) await behavior.receive(); if (current()) events.push(['data', channel.peer, data]); },
        connectionError: (_channel, error) => errors.push(error.message), peerError: error => errors.push(error.message),
        reconnecting: () => events.push(['reconnecting']), send: async (text, current) => { if (behavior.send) await behavior.send(); if (current()) events.push(['send', text]); },
        dispose: () => events.push(['disposed']) };
    const start = () => {
        if (bridge) return instance = playChat();
        if (!instance) instance = createP2pSessionController(deps, view);
        instance.start(); return instance;
    };
    const click = async button => {
        if (button.dispatchEvent) { button.dispatchEvent(new MouseEvent('click', { bubbles: true })); await p2pFlush(); }
        else await button.listeners.click?.();
    };
    const key = async options => {
        const event = { key: 'Enter', preventDefault() { this.prevented = true; }, ...options };
        if (input.dispatchEvent) { const native = new KeyboardEvent('keydown', { key: event.key, shiftKey: !!event.shiftKey, isComposing: !!event.isComposing, bubbles: true, cancelable: true }); input.dispatchEvent(native); await p2pFlush(); event.prevented = native.defaultPrevented; }
        else await input.listeners.keydown?.(event);
        return event;
    };
    const f = { root, input, send, join, joinInput, label, advancedButton, advanced, advancedClose, shareIdentity, requireSigned, errors, states, peers, events, behavior, timers, fetches, view, start, click, key,
        session: () => instance, source: () => { source += '-new'; },
        inbound: (id,signed=false) => { const channel = new SessionEmitter(); channel.peer = id;channel.local=peers[0];channel.role='host';channel.open=true;channel.signed=signed; return channel; },
        identity: () => ({ did: myDid, key: myIdentityKey }),
        dispose() { instance?.dispose(); root.remove(); } };
    previousP2pFixture = f; return f;
}
const p2pSessionCases = [
 ['account identity never becomes chat alias automatically',async check=>{
  const saved=window.CList.state.username;
  try {const f=p2pFixture(true);window.CList.state.username='Local user';f.start();await p2pFlush();check(myUsername==='Anonymous','account name hidden');
  f.peers[0].id='local-peer';await f.peers[0].emit('open','local-peer');setUsername('Chosen alias');await sendMessage('hello');
  check(f.root.querySelector('#chat-messages').textContent.includes('You (Chosen alias):'),'explicit chosen alias used');
  const old=f.session();window.CList.state.username='Other user';f.start();check(f.session()!==old&&myUsername==='Anonymous','source change resets alias');
  }finally{window.CList.state.username=saved;}
 }],
    ['lazy PeerJS coalesces startup and queues one join while retaining unsent text', async check => {
        const gate=p2pGate();let loads=0;const f=p2pFixture(false,()=>{loads++;return gate.promise;});
        const session=f.start();session.start();await p2pFlush();
        check(loads===1&&f.peers.length===0,'one pending library load');
        f.input.value='Keep draft';await f.click(f.send);check(f.input.value==='Keep draft','no pre-library send consumes draft');
        session.connect('remote','Captured discussion');session.connect('remote','Duplicate');
        gate.resolve();await p2pFlush();
        check(f.peers.length===1&&f.peers[0].targets.length===1,'one queued join replayed');
        check(f.events.some(e=>e[0]==='connect'&&e[1]==='remote'),'captured join delivered');f.dispose();
    }],
    ['late library completion cannot initialize a replaced source or disposed panel', async check => {
        for(const dispose of [false,true]){
            const gate=p2pGate(),f=p2pFixture(false,()=>gate.promise);const session=f.start();await p2pFlush();
            session.connect('remote');if(dispose)session.dispose();else f.source();
            gate.resolve();await p2pFlush();check(f.peers.length===0,'stale library cannot construct Peer');f.dispose();
        }
    }],
    ['lazy library failure is visible and an explicit new session can retry', async check => {
        let fail=true;const f=p2pFixture(false,async()=>{if(fail)throw Error('PeerJS unavailable');});
        f.start();await p2pFlush();check(f.errors.includes('PeerJS unavailable')&&!f.session().isCurrent(),'visible failure and retired session');
        fail=false;f.dispose();const retry=p2pFixture(false,async()=>{});retry.start();await p2pFlush();check(retry.peers.length===1,'explicit retry constructs Peer');retry.dispose();
    }],
    ['initialization is single-use and hidden controls retain their live session', async check => {
        const f = p2pFixture(), session = f.start(); session.start(); check(f.peers.length === 1, 'one Peer instance');
        await f.peers[0].emit('open', 'peer-private'); check(f.label.textContent === 'peer-private' && f.states.at(-1).phase === 'ready', 'open updates view/summary');
        f.root.style.display = 'none'; check(session.isCurrent(), 'hiding panel does not disconnect');
        check(!JSON.stringify(f.states).includes('peer-private') && !JSON.stringify(f.states).includes('synthetic-token'), 'safe summary excludes identity/session');
    }],
    ['captured Send/Enter controls clear once and ignore Shift/composition', async check => {
        const f = p2pFixture(); f.start(); f.input.value = 'hello'; await f.click(f.send); await f.key({});
        check(f.events.filter(event => event[0] === 'send').length === 1 && f.input.value === '', 'Send and empty Enter dispatch once');
        f.input.value = 'draft'; await f.key({ shiftKey: true }); await f.key({ isComposing: true });
        check(f.input.value === 'draft' && f.events.filter(event => event[0] === 'send').length === 1, 'typing controls retain draft');
        await f.key({}); check(f.events.at(-1)[1] === 'draft', 'plain Enter sends captured text');
        f.input.value = 'line one\nline two'; await f.click(f.send);
        check(f.events.at(-1)[1] === 'line one\nline two' && f.input.value === '', 'multiline draft sent intact');
    }],
    ['duplicate outgoing connections and duplicate open callbacks are guarded', async check => {
        const f = p2pFixture(), session = f.start(); f.joinInput.value = 'remote'; await f.click(f.join); await f.click(f.join);
        check(f.peers[0].targets.length === 1, 'one pending connection per target');
        const channel = f.peers[0].targets[0]; await channel.emit('open'); await channel.emit('open');
        check(f.events.filter(event => event[0] === 'open').length === 1 && session.resources.knownPeers.has('remote'), 'open side effects once');
        channel.close(); check(!session.resources.connections.remote && f.states.at(-1).connectionCount === 0, 'close removes owned target');
        const named = session.connect('constructor'); await named.emit('open'); check(!!named && session.resources.connections.constructor === named, 'peer IDs do not collide with inherited object keys');
    }],
    ['advanced opens an owned dialog without invalidating the session',async check=>{
        const f=p2pFixture(),session=f.start();
        await f.peers[0].emit('open','local-id');
        await f.click(f.advancedButton);
        const modal=document.getElementById('generic-modal');
        check(modal?.contains(f.advanced)&&!f.advanced.hidden&&session.isCurrent(),'actual advanced controls move to modal with live session');
        check(f.label.textContent==='local-id'&&document.activeElement===f.joinInput,'peer ID preserved and connect input focused');
        f.joinInput.value='remote';await f.click(f.advancedClose);
        check(!document.getElementById('generic-modal')&&f.root.contains(f.advanced)&&f.advanced.hidden&&f.joinInput.value==='remote','close returns original controls and draft');
        await f.click(f.advancedButton);const incoming=f.inbound('incoming');await f.peers[0].emit('connection',incoming);
        const consent=document.getElementById('generic-modal-stacked');
        check(consent?.contains(document.getElementById('chat-connection-request'))&&session.isCurrent(),'incoming consent can stack above advanced');
        await Array.from(consent.querySelectorAll('button')).find(b=>b.textContent==='Decline').onclick();
        check(incoming.closed===1&&document.getElementById('generic-modal').contains(f.advanced),'declining restores advanced');
        await f.click(f.join);
        check(f.peers[0].targets.length===1&&!document.getElementById('generic-modal')&&f.advanced.hidden&&session.isCurrent(),'connect dispatches once and closes modal');
        await f.click(f.advancedButton);session.dispose();
        check(!document.getElementById('generic-modal')&&f.root.contains(f.advanced)&&f.advanced.hidden,'dispose closes and returns advanced controls');
    }],
    ['join identity choice is unchecked, scoped and captured only on acceptance',async check=>{
        const f=p2pFixture();f.start();
        await f.click(f.advancedButton);
        check(f.shareIdentity.checked===false,'outgoing checkbox unchecked');
        f.shareIdentity.checked=true; f.joinInput.value='chosen';await f.click(f.join);
        await f.peers[0].targets[0].emit('open');
        check(f.peers[0].targets[0].sent.some(p=>p.type==='admission-request'&&p.proof?.signature)&&!f.shareIdentity.checked,'outgoing local choice captured and reset');
        const declined=f.inbound('declined');await f.peers[0].emit('connection',declined);
        let prompt=document.getElementById('chat-connection-request'), choice=prompt.querySelector('input');
        check(choice.checked===false,'incoming checkbox unchecked');
        choice.checked=true;await Array.from(prompt.querySelectorAll('button')).find(b=>b.textContent==='Decline').onclick();
        check(declined.closed===1&&!f.events.some(e=>e[0]==='open'&&e[1]==='declined'),'decline does not authorize identity');
        const accepted=f.inbound('accepted');await f.peers[0].emit('connection',accepted);
        prompt=document.getElementById('chat-connection-request');prompt.querySelector('input').checked=true;
        await Array.from(prompt.querySelectorAll('button')).find(b=>b.textContent==='Accept').onclick();await accepted.emit('open');
        check(accepted.sent.some(p=>p.type==='admission-accept'&&p.proof?.signature),'incoming consent captured only for accepted channel');
    }],
    ['PWS invitation modal is explicit, scoped and cannot survive replacement',async check=>{
        const f=p2pFixture(),session=f.start(),view=createP2pControlView();
        const decisions=[];
        let cleanup=view.pwsPrompt('<remote>',(accepted,current)=>decisions.push([accepted,current]),()=>session.isCurrent());
        let prompt=document.getElementById('chat-pws-invitation');
        check(!!prompt&&prompt.textContent.includes('<remote>')&&!decisions.length,'peer rendered literally and no implicit consent');
        let buttons=[...prompt.querySelectorAll('button')];
        check(buttons.every(b=>b.classList.contains('btn-interior'))&&document.activeElement.textContent==='Decline','visible modal with safe default focus');
        await buttons.find(b=>b.textContent==='Accept').onclick();
        check(decisions.length===1&&decisions[0][0]===true&&decisions[0][1](),'explicit accept is owned');
        showModal(document.createElement('p'));check(!decisions[0][1](),'replaced modal invalidates in-flight signing consent');
        const replacement=document.getElementById('generic-modal');cleanup();
        check(document.getElementById('generic-modal')===replacement,'cleanup preserves unrelated modal');replacement.remove();
        cleanup=view.pwsPrompt('remote',(accepted,current)=>decisions.push([accepted,current]),()=>true);
        prompt=document.getElementById('chat-pws-invitation');
        await [...prompt.querySelectorAll('button')].find(b=>b.textContent==='Decline').onclick();cleanup();
        check(decisions.length===2&&decisions[1][0]===false&&!document.getElementById('generic-modal'),'explicit decline and owned cleanup');
    }],
    ['signed-only host requires local verification and rejects unsigned without lookup',async check=>{
        const f=p2pFixture(),session=f.start();
        f.requireSigned.checked=true;
        if(f.requireSigned.dispatchEvent)f.requireSigned.dispatchEvent(new Event('change'));else f.requireSigned.listeners.change();
        const unsigned=f.inbound('unsigned');await f.peers[0].emit('connection',unsigned);
        check(unsigned.closed===1&&!document.getElementById('chat-connection-request'),'unsigned rejected without prompt');
        const signed=f.inbound('signed',true);await f.peers[0].emit('connection',signed);
        const prompt=document.getElementById('chat-connection-request'),buttons=[...prompt.querySelectorAll('button')];
        const accept=buttons.find(b=>b.textContent==='Accept'),verify=buttons.find(b=>b.textContent==='Verify identity');
        check(accept.disabled&&!f.events.some(e=>e[0]==='verify'),'no automatic lookup and accept disabled');
        await accept.onclick();check(!session.resources.connections.signed,'cannot bypass required verification');
        f.behavior.verifyAdmission=false;await verify.onclick();check(accept.disabled,'invalid signature cannot admit');
        f.behavior.verifyAdmission=true;await verify.onclick();check(!accept.disabled,'verified signature enables accept');
        signed.pauseReply=true;await accept.onclick();await signed.emit('data',{type:'message',message:'early'});
        check(!session.resources.connections.signed&&!f.events.some(e=>e[0]==='data'),'host waits for joiner confirmation');
        const packet=signed.sent.find(p=>p.type==='admission-accept');
        check(packet.proof===null,'host does not automatically disclose');
        await signed.emit('data',{type:'admission-confirm',sender:'signed',recipient:packet.sender,offer:packet.offer,challenge:packet.challenge});
        check(session.resources.connections.signed===signed&&f.events.some(e=>e[0]==='open'&&e[5]===true),'verified admission binds only confirmed channel');
    }],
    ['joiner can verify host before admitting without automatic identity request',async check=>{
        const f=p2pFixture(),session=f.start(),channel=session.connect('host');channel.signed=true;await channel.emit('open');
        const prompt=document.getElementById('chat-connection-request'),buttons=[...prompt.querySelectorAll('button')];
        check(!session.resources.connections.host&&!f.events.some(e=>e[0]==='verify'),'signed host not admitted or looked up automatically');
        check(channel.sent.find(p=>p.type==='admission-request').proof===null,'anonymous join does not disclose identity');
        await buttons.find(b=>b.textContent==='Verify identity').onclick();
        check(f.events.filter(e=>e[0]==='verify').length===1&&!session.resources.connections.host,'verification does not admit');
        await buttons.find(b=>b.textContent==='Continue').onclick();await p2pFlush();
        check(session.resources.connections.host===channel&&f.events.some(e=>e[0]==='open'&&e[5]===true),'explicit continue admits verified host');
    }],
    ['incoming requires local acceptance; duplicate peer cannot replace admitted channel',async check=>{
        const f=p2pFixture(),session=f.start(),old=f.inbound('same'),next=f.inbound('same');
        await f.peers[0].emit('connection',old);await old.emit('data',{text:'unsolicited'});
        check(!session.resources.connections.same&&!f.events.some(e=>e[0]==='data'),'no data before acceptance');
        const buttons=Array.from(document.getElementById('chat-connection-request').querySelectorAll('button'));const accept=buttons.find(b=>b.textContent==='Accept');
        const modal=document.getElementById('generic-modal');
        check(modal?.contains(accept)&&!f.root.contains(accept)&&modal.getAttribute('role')==='dialog','consent visible outside chat scroll');
        check(buttons.every(b=>b.classList.contains('btn-interior'))&&document.activeElement.textContent==='Decline','interior actions with safe focus');
        const parallel=f.inbound('another');await f.peers[0].emit('connection',parallel);
        check(parallel.closed===1&&document.getElementById('generic-modal')===modal,'parallel request cannot replace consent prompt');
        await accept.onclick();old.open=true;await old.emit('open');
        check(session.resources.connections.same===old&&f.events.some(e=>e[0]==='open'&&e[2]===true),'local acceptance admits exactly that channel');
        await f.peers[0].emit('connection',next);check(next.closed===1&&session.resources.connections.same===old,'duplicate cannot replace accepted channel');
        const declined=f.inbound('decline');await f.peers[0].emit('connection',declined);await Array.from(document.getElementById('chat-connection-request').querySelectorAll('button')).find(b=>b.textContent==='Decline').onclick();
        check(declined.closed===1&&!session.resources.connections.decline&&!document.getElementById('generic-modal'),'decline closes channel and modal');
        showModal(document.createElement('p'));const existing=document.getElementById('generic-modal');
        const stacked=f.inbound('<unverified>');await f.peers[0].emit('connection',stacked);
        const prompt=document.getElementById('chat-connection-request');
        check(document.getElementById('generic-modal')===existing&&document.getElementById('generic-modal-stacked').contains(prompt),'existing dialog preserved');
        check(prompt.querySelector('p').textContent.includes('<unverified>'),'peer identifier stays literal');
        const stale=Array.from(prompt.querySelectorAll('button')).find(b=>b.textContent==='Accept').onclick;
        showStackedModal(document.createElement('p'));const replacement=document.getElementById('generic-modal-stacked');
        await stale();check(stacked.closed===1&&!session.resources.connections['<unverified>']&&document.getElementById('generic-modal-stacked')===replacement,'replaced consent cannot admit or remove replacement');
        replacement.remove();existing.remove();
        const pending=f.inbound('pending');await f.peers[0].emit('connection',pending);session.dispose();
        check(!document.getElementById('chat-connection-request')&&pending.closed===1,'session disposal removes prompt and closes pending channel');
    }],
    ['expired source and rebuilt controls reject pending and saved callbacks', async check => {
        const f = p2pFixture(), session = f.start(), channel = session.connect('remote'), gate = p2pGate();
        await channel.emit('open'); f.behavior.receive = () => gate.promise; const pending = channel.emit('data', 'late');
        const staleOpen = f.peers[0].first('open'); f.source(); await staleOpen('old-id'); gate.resolve(); await pending;
        check(!session.isCurrent() && f.peers[0].destroyed === 1 && !f.events.some(event => event[0] === 'data'), 'expired callbacks reject and dispose');
        const g = p2pFixture(), current = g.start(); g.input.remove(); check(!current.isCurrent(), 'replaced controls expire view ownership');
    }],
    ['unavailable old discussion releases only its connection and permits explicit retry', async check => {
        const f=p2pFixture(),session=f.start(),peer=f.peers[0],failures=[];
        const old=session.connect('expired','test',false,error=>failures.push(error.message));
        const lateOpen=old.first('open');
        const next=session.connect('available','test2',false,error=>failures.push(error.message));
        await peer.emit('error',{type:'peer-unavailable',message:'Could not connect to peer expired'});
        check(old.closed===1&&next.closed===0&&failures.length===1,'only unavailable connection cancelled');
        check(failures[0].includes('no longer available'),'failure reaches selected join');
        await lateOpen();
        check(old.sent.length===0&&!session.resources.connections.expired,'old channel cannot negotiate or admit');
        await next.emit('open');
        check(session.resources.connections.available===next,'different discussion still admits');
        const retry=session.connect('expired','test',false,error=>failures.push(error.message));
        check(!!retry&&retry!==old,'explicit retry creates fresh connection');
        await retry.emit('error',Error('Negotiation failed'));
        check(retry.closed===1&&failures.at(-1)==='Negotiation failed'&&!session.resources.connections.expired,'negotiation failure releases target and reports exact failure');
        check(!!session.connect('expired'),'can retry negotiation failure without reload');
    }],
    ['failed named join does not change active discussion', async check => {
        const f=p2pFixture(true),session=f.start(),peer=f.peers[0];
        activeDiscussionName=null;
        const expired=session.connect('expired','test');
        check(activeDiscussionName===null,'request is not active discussion');
        await peer.emit('error',{type:'peer-unavailable',message:'Could not connect to peer expired'});
        check(expired.closed===1&&activeDiscussionName===null,'failed request leaves active discussion unchanged');
        const next=session.connect('available','test2');
        await next.emit('open');
        check(activeDiscussionName==='test2','active discussion changes only after admission');
    }],
    ['reconnect events are coalesced and transport failures are visible', async check => {
        const f = p2pFixture(); f.start(); await f.peers[0].emit('disconnected'); await f.peers[0].emit('error', { type: 'disconnected' });
        check(f.peers[0].reconnected === 1, 'one reconnect while pending');
        await f.peers[0].emit('open', 'ready'); await f.peers[0].emit('disconnected'); check(f.peers[0].reconnected === 2, 'later disconnect may reconnect');
        f.peers[0].connect = () => { throw Error('connection refused'); }; f.session().connect('broken');
        check(f.errors.includes('connection refused'), 'transport exception visible');
        f.session().dispose(); f.session().dispose(); check(f.peers[0].destroyed === 1 && !f.send.listeners?.click, 'idempotent resource/listener cleanup');
    }],
    ['real bridge reuses session, tears down source replacement and allows initialization retry', async check => {
        const f = p2pFixture(true), first = f.start(); f.start(); check(f.peers.length === 1, 'bridge reuses active session');
        const stale = f.peers[0].first('open'); f.source(); const next = f.start(); await stale('old');
        check(next !== first && f.peers[0].destroyed === 1 && f.peers.length === 2 && f.label.textContent === '', 'new source owns new session');
        f.dispose(); const g = p2pFixture(true); g.behavior.create = () => { throw Error('Peer unavailable'); };
        check(g.start() === null && g.errors.includes('Peer unavailable'), 'constructor failure visible');
        delete g.behavior.create; check(!!g.start() && g.peers.length === 1, 'explicit reopen retries initialization');
    }],
    ['real chat never loads account identity or sends primary DID',async check=>{
        const f=p2pFixture(true);f.start();await p2pFlush();
        check(!f.fetches.length&&f.identity().did===null&&f.identity().key===null,'no identity read');
        const channel=f.session().connect('recipient');channel.open=true;await channel.emit('open');await sendMessage('captured text');
        check(channel.sent.every(p=>!p.did&&!p.didWeb&&!p.publicKeyJwk&&!p.signature),'actual transport no account identity');
        f.source();f.start();check(myUsername==='Anonymous','fresh session reset');
    }],
    ['real packet handling rejects post-verification output from a closed channel', async check => {
        const f = p2pFixture(true); f.start(); const channel = f.session().connect('remote'), gate = p2pGate();
        await channel.emit('open'); f.behavior.verify = () => gate.promise;
        const pending = channel.emit('data', { type: 'message', msgId: 'once', message: 'stale payload', signature: 'synthetic' });
        channel.close(); gate.resolve(true); await pending;
        check(!f.events.some(event => String(event[1]).includes('stale payload')), 'no stale message rendering or relay');
    }],
    ['real heartbeat timer rejects stale sources and cannot stop a newer timer', async check => {
        const f = p2pFixture(true); f.start(); f.peers[0].id = 'local'; activeDiscussionName = 'old discussion'; await startHeartbeat(); const old = f.timers[0];
        f.source(); f.start(); f.peers[1].id = 'new-local'; activeDiscussionName = 'new discussion'; await startHeartbeat();
        await p2pFlush(); // Settle the separately scheduled identity read before measuring heartbeat traffic.
        const count = f.fetches.length; old(); await p2pFlush(); check(f.fetches.length === count && heartbeatInterval === 2, 'old callback leaves newer timer untouched');
        f.source(); f.timers[1](); await p2pFlush(); check(f.fetches.length === count && heartbeatInterval === null, 'expired source stops without network');
        f.start(); await p2pFlush(); f.peers[2].id = 'third'; activeDiscussionName = 'captured';
        await startHeartbeat({ url: 'https://captured.invalid/api/discussions', token: 'captured-test-token' }); f.timers[2](); await p2pFlush();
        check(f.fetches.at(-1).url === 'https://captured.invalid/api/discussions' && f.fetches.at(-1).options.headers.Authorization === 'Bearer captured-test-token', 'heartbeat uses captured endpoint and token');
        const service = window.CList.defaults.DISCUSSIONS, before = f.fetches.length;
        window.CList.defaults.DISCUSSIONS = 'https://changed.invalid'; f.timers[2](); await p2pFlush();
        check(f.fetches.length === before && heartbeatInterval === null, 'changed service expires timer'); window.CList.defaults.DISCUSSIONS = service;
    }]
];

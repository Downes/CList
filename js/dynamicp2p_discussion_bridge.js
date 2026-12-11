let _p2pDiscussionActions = null;
function ownsP2pDiscussionAction(op) {
    if (!op?.session.isCurrent()) return false;
    if(op.directoryCurrent&&!op.directoryCurrent())return false;
    if (op.session.resources.peer?.id !== op.peerId) return false;
    const expected = op.effects.active ? (op.kind === 'create' ? op.name : null) : op.before;
    if (activeDiscussionName !== expected) return false;
    const channels = op.session.resources.connections;
    return Object.entries(channels).every(([id, channel]) => op.channels[id] === channel)
        && Object.entries(op.channels).every(([id, channel]) => channels[id] === channel || op.effects.closed?.has(channel));
}
function getP2pDiscussionActions() {
    const view = createP2pDiscussionActionView();
    if (_p2pDiscussionActions?.sameSource()) { _p2pDiscussionActions.attach(view); return _p2pDiscussionActions; }
    _p2pDiscussionActions?.dispose();
    const controller = createP2pDiscussionActionsController({
        source: () => JSON.stringify([p2pSessionSource(), window.CList.defaults.DISCUSSIONS]),
        state: state => { if (_p2pDiscussionActions === controller) window.CList.state.chatDiscussionAction = state; },
        captureNamePrompt() {
            const session=ensureP2pSession(),peerId=session?.resources.peer?.id,before=activeDiscussionName,
                accounts=JSON.stringify(window.CList.accounts||[]),channels={...session?.resources.connections};
            return ()=>!!session?.isCurrent()&&session.resources.peer?.id===peerId&&activeDiscussionName===before
                &&JSON.stringify(window.CList.accounts||[])===accounts
                &&Object.keys(session.resources.connections).length===Object.keys(channels).length
                &&Object.entries(channels).every(([id,channel])=>session.resources.connections[id]===channel);
        },
        async capture(kind, values, captureCurrent=()=>true) {
            const session = ensureP2pSession();
            if (!session?.isCurrent()) throw Error('Reopen Chat before changing a discussion.');
            const name = kind === 'leave' ? activeDiscussionName || values.name : values.name;
            if (!name) throw Error('Please enter a discussion name.');
            if (kind === 'create' && !session.resources.peer?.id) throw Error('Peer ID not available yet. Wait for the connection to establish.');
            const before = activeDiscussionName, channels = { ...session.resources.connections }, peerId = session.resources.peer?.id;
            const captured={kind,name,public:values.public,peerId,session,before,channels,effects:{}};
            if(!captureCurrent())return null;
            // Keep directory ownership private and separate from the controller source:
            // an old write receipt may still need explicit review at its captured URL.
            const request=await captureDiscussionsRequest(()=>ownsP2pDiscussionAction(captured));
            if(!request||!captureCurrent())return null;
            return {...captured,url:request.url,token:request.token,directoryCurrent:request.current};
        },
        owns: ownsP2pDiscussionAction,
        write(op) {
            if (op.kind === 'leave' && ownsP2pDiscussionAction(op) && !op.effects.heartbeatPaused) {
                stopHeartbeat(); op.effects.heartbeatPaused = true;
            }
            return writeP2pDiscussion(op, { fetch });
        },
        read: op => fetchP2pDiscussions({ url: op.url, token: op.token }, { fetch }),
        async apply(op) {
            if (!ownsP2pDiscussionAction(op)) return;
            if (op.kind === 'leave') {
                stopHeartbeat(); op.effects.closed ||= new Set();
                for (const channel of Object.values(op.channels)) {
                    if (op.effects.closed.has(channel)) continue;
                    try { channel.close(); op.effects.closed.add(channel); }
                    catch (error) { if (op.session.resources.connections[channel.peer] !== channel) op.effects.closed.add(channel); throw error; }
                }
            }
            if (!ownsP2pDiscussionAction(op)) return;
            activeDiscussionName = op.kind === 'create' ? op.name : null; op.effects.active = true;
            if (op.kind === 'create') startHeartbeat({ url: op.url, token: op.token });
            if (!op.effects.notice) { op.effects.notice = true; appendMessage((op.kind === 'create' ? 'Created discussion: ' : 'Left discussion: ') + op.name, false, true); }
            if (op.kind === 'leave' && !op.effects.refreshed) { await refreshDiscussions(); op.effects.refreshed = true; }
        }
    }, view);
    _p2pDiscussionActions = controller; controller.present(); return controller;
}

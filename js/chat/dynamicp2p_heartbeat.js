function createP2pHeartbeatController(deps, view) {
    let run = null;
    const publish = (phase, busy = false) => {
        /** @type {CListChatHeartbeatState} */
        const state = { phase, busy }; deps.state(state);
    };
    function stop() {
        const old = run; run = null;
        if (old) deps.clear(old.timer);
        deps.timer(null); publish('idle');
    }
    const owned = op => run === op && deps.current(op.target);
    async function tick(op) {
        if (run !== op) return;
        if (!owned(op)) { stop(); return; }
        if (op.busy) return;
        op.busy = true; publish('sending', true);
        try {
            const result = await deps.send(op.target);
            if (run !== op) return;
            if (!owned(op)) { stop(); return; }
            if (result === 'expired' || result === 'lease-expired') { if(op.target.member)op.target.member.expired=true;stop(); publish('expired'); view.expired(result); }
        } catch (error) {
            if (run !== op) return;
            if (!owned(op)) { stop(); return; }
            view.error(error);
        } finally {
            op.busy = false;
            if (run === op) publish('waiting');
        }
    }
    return {
        start(target) {
            if (!deps.current(target)) return; stop();
            const op = { target: { ...target }, timer: null, busy: false }; run = op;
            try { op.timer = deps.every(() => tick(op), target.member ? 30000 : 60000); deps.timer(op.timer); publish('waiting'); }
            catch (error) { stop(); view.error(error); }
        },
        stop
    };
}
let _p2pHeartbeat = null;
let _p2pHeartbeatSetup = 0;
function stopP2pHeartbeat(){++_p2pHeartbeatSetup;getP2pHeartbeat().stop();}
function getP2pHeartbeat() {
    if (!_p2pHeartbeat) _p2pHeartbeat = createP2pHeartbeatController({
        current: target => target.current() && peer === target.owner && peer?.id === target.peerId && !peer?.disconnected &&
            (!target.member||(!target.member.leaving&&!target.member.expired&&target.member.current())) && activeDiscussionName === target.name && window.CList.defaults.DISCUSSIONS === target.service,
        send: target => sendP2pHeartbeat(target, { fetch: (...args) => fetch(...args) }),
        every: (callback, delay) => setInterval(callback, delay), clear: timer => clearInterval(timer),
        timer: value => { heartbeatInterval = value; },
        state: value => { window.CList.state.chatHeartbeat = value; }
    }, createP2pHeartbeatView());
    return _p2pHeartbeat;
}
async function startP2pHeartbeat(target = {}) {
    const id=++_p2pHeartbeatSetup;
    if (!activeDiscussionName || !peer?.id) return;
    const owner=peer,peerId=peer.id,name=activeDiscussionName,directoryCurrent=target.directoryCurrent,
        service=window.CList.defaults.DISCUSSIONS,session=captureP2pSessionGuard(),source=discussionsAccountSource();
    const owned=()=>session()&&peer===owner&&peer?.id===peerId&&activeDiscussionName===name
        &&discussionsAccountSource()===source&&(!directoryCurrent||directoryCurrent());
    try{
        const token=target.token??getSiteSpecificCookie(window.CList.config.flaskSiteUrl,window.CList.keys.ACCESS_TOKEN);
        const request=target.url?{url:target.url,token,current:owned}:await captureDiscussionsRequest(owned);
        if(id!==_p2pHeartbeatSetup||!request||!owned()||!request.current())return;
        getP2pHeartbeat().start({current:()=>owned()&&request.current(),owner,peerId,name,service,url:request.url,token:request.token,member:target.member});
    }catch(error){if(id===_p2pHeartbeatSetup&&owned()){
        console.error('Could not start discussion heartbeat:',error);createP2pHeartbeatView().error(error);
    }}
}

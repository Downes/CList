/// <reference path="../core/clist-types.js" />
// Generic directory account schema/resolution lives in discussions-account.js.

function createP2pDiscussionsController(deps, view) {
    let version = 0, source = '', disposed = false, abort = null, items = [], phase = 'empty';
    let capturedRequest=null, refreshTimer=null;
    const pending = new Set(), accepted = new Set(), unavailable = new Set();
    const live = () => !disposed && view.alive();
    const current = id => live() && id === version && deps.source() === source;
    const publish = () => {
        /** @type {CListDiscussionListState} */
        const state = { phase, count: items.filter(item=>!unavailable.has(item.peerId)).length, joiningCount: pending.size };
        if (live()) deps.state(state);
    };
    const indices = peerId => items.flatMap((item, index) => item.peerId === peerId ? [index] : []);
    const removeUnavailable=peerId=>{
        if(unavailable.size>=256)unavailable.delete(unavailable.values().next().value);
        unavailable.add(peerId);
        accepted.delete(peerId);view.remove(indices(peerId));
        if(items.some(item=>item.peerId===peerId&&item.participants?.some(p=>!unavailable.has(p.peerId)&&p.expiresAt>Date.now()/1000))) {
            // Refresh the listing, never automatically contact another peer.
            void controller.refresh();return;
        }
        if(items.every(item=>unavailable.has(item.peerId))){phase='empty';view.empty();}
    };
    const join = async (id, index, shareIdentity = false) => {
        if (!current(id) || !view.current(index)) return;
        const item = items[index];
        if (!item || unavailable.has(item.peerId) || pending.has(item.peerId) || accepted.has(item.peerId)) return;
        if(item.roomId&&!item.participants.some(p=>p.peerId===item.peerId&&p.expiresAt>Date.now()/1000)){return controller.refresh();}
        pending.add(item.peerId); view.joining(indices(item.peerId), true); publish();
        let failure = null, dispatched = false;
        const onFailure = error => {
            if (failure || !current(id) || !view.current(index)) return;
            failure = error;
            if (dispatched) {
                accepted.delete(item.peerId);
                if(error?.code==='peer-unavailable')removeUnavailable(item.peerId);
                else {view.joinFailed(index, error);view.joining(indices(item.peerId), false);}
                publish();
            }
        };
        try {
            const result = await deps.join({ ...item }, () => current(id) && view.current(index), shareIdentity === true, onFailure, capturedRequest);
            if (!current(id) || !view.current(index)) return;
            if (failure) throw failure;
            if (!result) throw Error('Could not start the connection. Try joining again.');
            dispatched = true;
            accepted.add(item.peerId); view.joined(index, result.existing);
        } catch (error) {
            if (current(id) && view.current(index)) { console.error('Could not join discussion:', error); if(error?.code==='peer-unavailable')removeUnavailable(item.peerId);else view.joinFailed(index, error); }
        } finally {
            if (current(id)) { pending.delete(item.peerId); view.joining(indices(item.peerId), accepted.has(item.peerId)); publish(); }
        }
    };
    const controller = {
        alive: live,
        startLeaseRefresh() {
            if(refreshTimer!==null||!deps.every)return;
            refreshTimer=deps.every(()=>{
                if(!live()){controller.dispose();return;}
                if(!pending.size&&!accepted.size&&phase!=='loading'&&deps.directoryVisible?.())void controller.refresh();
            },15000);
        },
        async refresh() {
            if (!live()) return;
            const id = ++version; abort?.abort(); const myAbort = abort = new AbortController();
            const nextSource=deps.source();if(source!==nextSource)unavailable.clear();source=nextSource; items = []; pending.clear(); accepted.clear(); phase = 'loading';
            view.loading(); publish();
            try {
                const request = await deps.capture(() => current(id));
                if(!current(id)||!request||(request.current&&!request.current()))return;
                const result = await deps.read(request, myAbort.signal);
                if (!current(id)) return;
                capturedRequest=request;
                items = result.items.flatMap(item=>{
                    if(!item.roomId)return unavailable.has(item.peerId)?[]:[{...item}];
                    const available=item.participants.filter(p=>!unavailable.has(p.peerId));
                    return available.length?[{...item,peerId:available[0].peerId,participants:available}]:[];
                });
                phase = result.kind === 'login' ? 'login' : items.length ? 'ready' : 'empty';
                if (phase === 'login') view.login(); else if (phase === 'empty') view.empty();
                else view.show(items, (index,shareIdentity) => join(id, index, shareIdentity));
                publish();
            } catch (error) {
                if (!current(id)) return;
                console.error('Could not load discussions:', error); phase = 'error'; publish();
                view.failed(error, () => { if (current(id)) return controller.refresh(); });
            }
        },
        dispose() { if (disposed) return; disposed = true;if(refreshTimer!==null)deps.clear(refreshTimer);version++; abort?.abort(); pending.clear(); accepted.clear(); view.dispose(); }
    };
    return controller;
}
let _p2pDiscussionsController = null;
function refreshP2pDiscussions() {
    if (!_p2pDiscussionsController?.alive()) {
        _p2pDiscussionsController?.dispose();
        const controller = createP2pDiscussionsController({
            source: discussionsAccountSource,
            every:(callback,delay)=>setInterval(callback,delay),clear:timer=>clearInterval(timer),
            directoryVisible:()=>!activeDiscussionName&&!_p2pGuestDiscussion&&document.getElementById('discussionListDiv')?.style.display!=='none'
                &&document.getElementById('chat-section')?.style.display!=='none'&&document.visibilityState!=='hidden',
            capture: current => captureDiscussionsRequest(current),
            read: (request, signal) => fetchP2pDiscussions(request, { fetch, signal }),
            join(item, current, shareIdentity, onFailure, request) {
                const session = ensureP2pSession();
                if (!current() || !session?.isCurrent()) return null;
                if (session.resources.connections[item.peerId]) return { existing: true };
                if(item.roomId&&(activeDiscussionName||!request?.current()))return null;
                const detail=item.roomId?{name:item.name,roomId:item.roomId,request, current}:item.name;
                return session.connect(item.peerId, detail, shareIdentity === true, onFailure) ? { existing: false } : null;
            },
            state: state => { if (_p2pDiscussionsController === controller) window.CList.state.chatDiscussions = state; }
        }, createP2pDiscussionsView());
        _p2pDiscussionsController = controller;
    }
    if(window.CList.defaults.DISCUSSIONS_PARTICIPANT_LEASES===true)_p2pDiscussionsController.startLeaseRefresh();
    return _p2pDiscussionsController.refresh();
}

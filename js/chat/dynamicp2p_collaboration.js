function createP2pCollaborationController(deps, view) {
    let disposed = false, pending = null, sharedOperation = null;
    const owned = () => !disposed && deps.current() && view.alive();
    const state = busy => {
        /** @type {CListChatCollaborationState} */
        const summary = { busy }; if (owned()) deps.state(summary);
    };
    return {
        owned,
        start(requested=null,callerCurrent=()=>true) {
            if (!owned()||!callerCurrent()) return Promise.resolve(false);
            if (pending) return pending;
            const shared = deps.shared?.();
            if (typeof shared === 'function') {
                state(true);
                const job = Promise.resolve().then(async () => {
                    if (!owned()||!callerCurrent()) return false;
                    if (!sharedOperation) {
                        const selection = requested || await view.choose(deps.discussion(),owned);
                        if (!selection || !owned()||!callerCurrent()) return false;
                        sharedOperation = {selection};
                    }
                    if(requested&&(sharedOperation.selection.format!==requested.format||sharedOperation.selection.title!==requested.title))throw Error("Complete the previous shared editor request first.");
                    const result = await shared(sharedOperation,()=>owned()&&callerCurrent());
                    if (result === true || (result === false && !sharedOperation.documentReceipt)) sharedOperation = null;
                    return result === true;
                }).catch(error => {if(sharedOperation && (!sharedOperation.documentReceipt || sharedOperation.documentReceipt.receipt==='rejected'))sharedOperation=null;if(owned())view.error(error);return false;})
                    .finally(()=>{if(pending===job){pending=null;state(false);}});
                pending=job;return job;
            }
            // Legacy compatibility callers retain their captured transcript API.
            let open, model;
            try {
                open = deps.open();
                if (typeof open !== 'function') throw Error('Collab editor not available.');
                model = prepareP2pCollaboration(view.capture(), deps.discussion());
            } catch (error) { if (owned()) view.error(error); return Promise.resolve(false); }
            state(true);
            const job = Promise.resolve().then(async () => {
                if (!owned()) return false;
                const result = await open(model.html, model.discussion, owned);
                if (result === false) return false;
                return owned();
            }).catch(error => { if (owned()) view.error(error); return false; })
                .finally(() => { if (pending === job) { pending = null; state(false); } });
            pending = job; return job;
        },
        dispose() { disposed = true; }
    };
}
let _p2pCollaboration = null;
function startP2pCollaboration(selection=null,current=()=>true) {
    if (!_p2pCollaboration?.owned()) {
        _p2pCollaboration?.dispose();
        const guard = captureP2pSessionGuard(), discussion = activeDiscussionName;
        const controller = createP2pCollaborationController({
            current: () => guard() && activeDiscussionName === discussion,
            discussion: () => discussion, open: () => window.openCollabFromChat,
            shared: () => window.createSharedDocumentFromChat,
            state: value => { if (_p2pCollaboration === controller) window.CList.state.chatCollaboration = value; }
        }, createP2pCollaborationView());
        _p2pCollaboration = controller;
    }
    return _p2pCollaboration.start(selection,current);
}

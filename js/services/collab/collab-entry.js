// Common Collab entry readiness. Private caller captures never enter presentation state.
function createCollabEntryController(deps) {
    let pending = null;
    return { open(kind, input, callerCurrent = () => true) {
        let captured, owner;
        try {
            captured = deps.input(kind, input);
            owner = deps.capture(callerCurrent);
            if (!owner.waiting()) return Promise.resolve(false);
        } catch (error) { if (callerCurrent()) deps.error(error); return Promise.resolve(false); }
        const dispatch = handler => deps.dispatch(handler, kind, captured, owner.current);
        const handler = deps.handler();
        if (handler) { pending = null; return dispatch(handler); }
        const key = JSON.stringify([kind, captured]);
        if (pending?.key === key && pending.current()) return pending.promise;
        const operation = {key, current:null, promise:null};
        const current = operation.current = () => pending === operation && owner.waiting();
        pending = operation;
        operation.promise = Promise.resolve().then(async () => {
            try {
                if (!current() || !await deps.prepare(current) || !current()) return false;
                const ready = deps.handler();
                if (!ready) throw Error('Collab editor could not be prepared. Try again.');
                // The existing controller owns intentional editor changes after handoff.
                return await dispatch(ready);
            } catch (error) { if (current()) deps.error(error); return false; }
            finally { if (pending === operation) pending = null; }
        });
        return operation.promise;
    }};
}
function captureCollabEntryOwner(caller) {
    const C = window.CList, source = JSON.stringify([readerSession(), C.state.authEpoch || 0, C.accounts || []]);
    const editor = currentEditor, account = currentEditorAccount, switchId = C.state.editorSwitching?.id, handler = editorHandlers[editor];
    const current = () => caller() && window.CList === C && source === JSON.stringify([readerSession(), C.state.authEpoch || 0, C.accounts || []]);
    return {current, waiting: () => current() && currentEditor === editor && currentEditorAccount === account && C.state.editorSwitching?.id === switchId && editorHandlers[editor] === handler};
}
let _collabOpeningEntry = null;
function openCollabEntry(kind, input, callerCurrent) {
    _collabOpeningEntry ||= createCollabEntryController({
        input(kind, input) {
            const target = normalizeCollabOpening(kind, input);
            return kind === 'url' ? String(input) : {docId:target.docId, mode:target.mode, server:target.server, title:target.title};
        },
        dispatch: (handler, kind, input, current) => handler.open(kind, input, current),
        handler: () => window.CList.collabOpeningHandler,
        capture: captureCollabEntryOwner,
        prepare: current => window.CList.startup.ensureGroups(['collab-core'], current),
        error(error) {
            console.error('Could not open collaboration document:', error);
            showErrorModal('Could not open collab document: ' + error.message, {title:'Could not open collab document'});
        }
    });
    return _collabOpeningEntry.open(kind, input, callerCurrent);
}
window.openCollabUrl = (href, current) => openCollabEntry('url', href, current);
window.openCollabInvite = (invite, current) => openCollabEntry('invite', invite, current);
// Preserve the existing /doc/ recognition; validation remains in the shared normalizer.
function handleCollabLinkClick(event) {
    const anchor = event.target.closest('a[href]');
    if (!anchor) return;
    let matches = false;
    try { matches = new URL(anchor.href).pathname.startsWith('/doc/'); } catch { return; }
    if (!matches) return;
    event.preventDefault();
    const href = anchor.href;
    return window.openCollabUrl(href, () => anchor.isConnected && anchor.href === href).catch(error => {
        console.error('Could not open collaboration link:', error);
        showErrorModal(error.message || String(error), {title:'Could not open collab document'});
    });
}
document.addEventListener('click', handleCollabLinkClick);

// Chat/collection compatibility APIs reuse the same readiness and capture controller.
let _collabCreationEntry = null;
function createCollabFromEntry(kind, input, callerCurrent) {
    _collabCreationEntry ||= createCollabEntryController({
        input: captureCollabCreationInput, capture: captureCollabEntryOwner,
        handler: () => window.CList.collabCreationHandler,
        dispatch: (handler, kind, captured, current) => handler.create(kind, captured, current),
        prepare: current => window.CList.startup.ensureGroups(['collab-core'], current),
        error(error) {
            console.error('Collaboration document creation failed:', error);
            showErrorModal(error.message || String(error), {title:'Could not complete collaboration document'});
        }
    });
    return _collabCreationEntry.open(kind, input, callerCurrent);
}
window.openCollabWithCollection = (name, items, current) => createCollabFromEntry('collection', {name, items}, current);
window.openCollabFromChat = (html, name, current) => createCollabFromEntry('chat', {html, name}, current);

// Keep Load discovery independent of implementation registration.
window.CList.loaders ||= [];
window.CList.loaders.push({
    label:'Collab documents', icon:'group', requiresLogin:true, requiresAccount:false,
    async load() {
        const C = window.CList, owner = captureCollabEntryOwner(() => true);
        const controls = C.state.editorControls?.id, load = C.state.editorLoading?.id;
        const current = () => owner.waiting() && C.state.editorControls?.id === controls && C.state.editorLoading?.id === load;
        if (!current()) return false;
        if (!C.collabDocumentsLoader && (!await C.startup.ensureGroups(['collab-core'], current) || !current())) return false;
        if (!C.collabDocumentsLoader) throw Error('Collab documents could not be prepared. Try again.');
        return C.collabDocumentsLoader.load();
    }
});

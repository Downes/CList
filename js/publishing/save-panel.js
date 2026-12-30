/// <reference path="../core/clist-types.js" />
// Generic Save controller. Existing saver methods still own their export/service UI.
let _savePanel = null;
let _saveContinuation = null;
window.CList.savers ||= [];
function savePanelState() {
    window.CList.state ||= {};
    return window.CList.state.saving ||= {panelId:0, operationId:0, busy:false, phase:'ready', destination:null, error:null};
}
function captureSavePanelOwner() {
    return { editor: typeof currentEditor === 'undefined' ? null : currentEditor,
        account: typeof currentEditorAccount === 'undefined' ? null : currentEditorAccount,
        switchId: window.CList.state.editorSwitching?.id, loadId: window.CList.state.editorLoading?.id,
        username: window.CList.state.username, storeUrl: window.CList.config?.flaskSiteUrl };
}
function savePanelOwnerMatches(panel) {
    const now = captureSavePanelOwner();
    return Object.keys(now).every(key => now[key] === panel.owner[key]);
}
function ownsSavePanel(panel) {
    return _savePanel === panel && savePanelState().panelId === panel.id && savePanelOwnerMatches(panel);
}
function finishSaveContinuation(result = null) {
    const continuation = _saveContinuation;
    if (!continuation) return false;
    _saveContinuation = null;
    let accepted = false;
    try { accepted = !!result && continuation.current(); }
    catch (error) { window.CList.ui.saving.staleError(error); }
    continuation.resolve(accepted ? result : null);
    return accepted;
}
function invalidateSavePanel() { _savePanel = null; finishSaveContinuation(); }
// Wait for an explicit saver receipt; opening the panel is not a completed save.
function playSaveAndWait(current) {
    if (!current()) return Promise.resolve(null);
    if (savePanelState().busy) { showStatusMessage('Wait for the current save to finish.'); return Promise.resolve(null); }
    finishSaveContinuation();
    return new Promise(resolve => {
        const continuation = _saveContinuation = {current, resolve};
        playSave().then(opened => {
            if (_saveContinuation === continuation && (opened === false || !_savePanel || !current())) finishSaveContinuation();
        }).catch(error => {
            console.error('Could not prepare Save:', error); window.CList.ui.saving.error(error);
            if (_saveContinuation === continuation) finishSaveContinuation();
        });
    });
}
async function playSave() {
    try {
        if (window.CList.state?.collectionPublishing?.busy) { showStatusMessage('Wait for collection publication to finish.'); return false; }
        if (typeof currentEditor !== 'undefined' && currentEditor === 'collection' && typeof window.playCollectionSave === 'function') {
            if (savePanelState().busy) { showStatusMessage('Wait for the current save to finish.'); return; }
            invalidateSavePanel(); await window.playCollectionSave(); return;
        }
        populateSaveOptions(); window.CList.ui.saving.open(); return true;
    } catch (error) { window.CList.ui.saving.error(error); return false; }
}
function populateSaveOptions() {
    const state = window.CList.state.saving = openSavePanelState(savePanelState());
    const panel = _savePanel = {id: state.panelId, owner: captureSavePanelOwner()};
    try {
        const options = window.CList.savers.filter(handler => window.CList.ui.isHandlerVisible(handler))
            .flatMap(handler => (handler.destinations ? handler.destinations() : [null]).map(destination => ({
                label: destination?.label || handler.label, icon: handler.icon, logoSrc: handler.logoSrc,
                select: () => selectSaveDestination(panel, handler, destination)})));
        window.CList.ui.saving.mount(options, state.busy);
    } catch (error) { window.CList.ui.saving.error(error); }
}
async function selectSaveDestination(panel, handler, destination = null) {
    if (!ownsSavePanel(panel) || savePanelState().busy) return;
    if (window.CList.state.collectionPublishing?.busy) { showStatusMessage('Wait for collection publication to finish.'); return; }
    let operation;
    try {
        if (!window.CList.savers.includes(handler) || !window.CList.ui.isHandlerVisible(handler)) return;
        if (typeof handler.save !== 'function') throw new Error('This save destination is unavailable.');
        operation = window.CList.state.saving = startSaveState(savePanelState(), destination?.label || handler.label);
        window.CList.ui.saving.busy(true);
        // Preserve the no-argument saver contract and its user gesture. The
        // guard covers dispatch/completion, not a legacy saver's internal writes.
        const result = await (destination ? handler.save(destination) : handler.save());
        window.CList.state.saving = finishSaveState(savePanelState(), operation.operationId);
        if (_savePanel && ownsSavePanel(_savePanel)) window.CList.ui.saving.busy(false);
        const confirmed = ['saved','downloaded'].includes(result?.status) && !result.metadataError;
        const continued = confirmed && savePanelOwnerMatches(panel) && finishSaveContinuation(result);
        if ((continued || ownsSavePanel(panel)) && (continued || !result?.keepOpen)) {
            invalidateSavePanel(); window.CList.ui.saving.close();
        }
    } catch (error) {
        if (operation) window.CList.state.saving = finishSaveState(savePanelState(), operation.operationId, error?.message || String(error));
        if (_savePanel && ownsSavePanel(_savePanel)) window.CList.ui.saving.busy(false);
        if (ownsSavePanel(panel)) window.CList.ui.saving.error(error);
        else window.CList.ui.saving.staleError(error);
    }
}

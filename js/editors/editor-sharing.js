/// <reference path="../core/clist-types.js" />
// Shared entry point for access/link sharing. Captured resources and credentials stay private.
/** @param {CListEditorShareResource|null} resource */
function openEditorSharing(resource) {
    if (!resource) return Promise.resolve(false);
    const C = window.CList;
    const type = currentEditor, handler = editorHandlers[type], account = currentEditorAccount;
    const switchId = window.CList.state.editorSwitching?.id, source = JSON.stringify([readerSession(), window.CList.state.authEpoch || 0]);
    const session = readerSession();
    const contextCurrent = () => window.CList === C && editorHandlers[type] === handler && resource.current() && account === currentEditorAccount && switchId === window.CList.state.editorSwitching?.id && source === JSON.stringify([readerSession(), window.CList.state.authEpoch || 0]);
    const current = () => currentEditor === type && contextCurrent();
    if (!current()) return Promise.resolve(false);
    const links = {...(resource.links || {edit:getRealtimeDocShareLink(resource.server,resource.docId,'edit'),read:getRealtimeDocShareLink(resource.server,resource.docId,'read')})};
    for(const link of Object.values(links)) {
        const url=new URL(link);
        if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw new Error('Share links must be public HTTP(S) URLs without embedded credentials.');
    }
    const target = {...resource, links, editorType:type, editorName:resource.editorName || handler.label || type, token:session.token, source,
        discussion:typeof activeDiscussionName!=='undefined'?activeDiscussionName:null,
        chatOwner:typeof _p2pSession!=='undefined'?_p2pSession:null};
    const dispatch = () => {
        if (!current()) return false;
        if (typeof C.editorSharingHandler !== 'function') throw new Error('Editor sharing could not be prepared. Try again.');
        return C.editorSharingHandler(target, {current, contextCurrent});
    };
    if (typeof C.editorSharingHandler === 'function') return dispatch();
    return Promise.resolve().then(async () => {
        if (!current()) return false;
        if (!C.startup?.ensureGroups) throw new Error('Editor sharing could not be prepared. Try again.');
        if (!await C.startup.ensureGroups(['editor-sharing'], current) || !current()) return false;
        return dispatch();
    });
}

function refreshEditorShareButton() {
    const button=document.getElementById('editor-share-button');if(!button)return;
    try { const resource=editorHandlers[currentEditor]?.getSharing?.();button.hidden=!resource || !resource.current(); }
    catch(error){button.hidden=true;console.error('Editor sharing unavailable:',error);showStatusMessage('Sharing is unavailable: '+error.message);}
}
async function shareActiveEditor() {
    try {const resource=editorHandlers[currentEditor]?.getSharing?.();if(!resource||!resource.current()){refreshEditorShareButton();return false;}return await openEditorSharing(resource);}
    catch(error){console.error('Could not share editor:',error);showErrorModal(error.message||String(error),{title:'Could not share editor'});return false;}
}
// Resource owners notify after committing connections/documents; the observer is a fallback.
let _editorShareRefreshQueued=false;
function notifyEditorSharingChanged() {
    if(_editorShareRefreshQueued)return;
    _editorShareRefreshQueued=true;
    queueMicrotask(()=>{_editorShareRefreshQueued=false;refreshEditorShareButton()});
}
if (typeof MutationObserver !== 'undefined') {
    const pane=document.getElementById('write-pane');
    if(pane)new MutationObserver(notifyEditorSharingChanged).observe(pane,{childList:true,subtree:true,characterData:true});
}
refreshEditorShareButton();

// Private forwarding resource: the resolved editing invitation, never owner authority.
/** @returns {CListEditorShareResource|null} */
function createEditorInvitationForwarding(target, link, current) {
    return captureInvitationForwarding(target,link,current,'edit');
}
/** @returns {CListEditorShareResource|null} */
function createReadingInvitationForwarding(target, link, current) {
    return captureInvitationForwarding(target,link,current,'read');
}
function captureInvitationForwarding(target, link, current, role) {
    if (!link || target.mode !== role || target.authorization?.kind !== 'invitation' || target.authorization.role !== role) return null;
    const locator = parseSharedInvitationLink(link);
    if (locator.invitationId !== target.authorization.invitationId) throw new Error('The invitation does not match this document opening.');
    return {docId:target.docId,server:target.wsUrl,title:target.title || target.document?.title || target.docId,
        format:target.document?.format,accessSettings:false,invitationHolder:true,links:{[role]:link},current};
}

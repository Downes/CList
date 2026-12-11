/// <reference path="../core/clist-types.js" />
// Existing panel dispatch; the common entry supplies the original private capture.
function openCapturedEditorSharing(target, {current, contextCurrent}) {
    const {links, source} = target;
    if (!current()) return Promise.resolve(false);
    return openCollabSharePanel(target, {
        current, contextCurrent, accessSettings:target.accessSettings !== false,
        writeKey:JSON.stringify([source,target.server,target.docId]),
        read:(captured,assertCurrent)=>readCollabAccess(captured,{assertCurrent,restBase:wsUrlToRestBase,fetch:(...args)=>fetch(...args)}),
        write:(captured,value,operation,assertCurrent)=>writeCollabAccess(captured,value,operation,{assertCurrent,restBase:wsUrlToRestBase,fetch:(...args)=>fetch(...args)}),
        link:mode=>links[mode],
        copy:(link,isCurrent)=>copyToClipboard(link,{successMsg:'Link copied to clipboard.',isCurrent}),
        chatCurrent:()=>!!target.discussion && target.discussion===(typeof activeDiscussionName!=='undefined'?activeDiscussionName:null) && target.chatOwner===(typeof _p2pSession!=='undefined'?_p2pSession:null),
        chat:invite=>typeof window.sendCollabInvite==='function'&&window.sendCollabInvite(invite),
        post:captured=>window.openCollabSharePost(captured.mode,captured),
        state:value=>{window.CList.state.collabSharing=value},
    });
}
window.CList.editorSharingHandler = openCapturedEditorSharing;

// Common menu/feed-share readiness; session/resources remain owned by the existing Chat handlers.
function createChatMenuEntry(deps){
    let pending=null;
    return {open(){
        if(pending?.current())return pending.promise;
        const ready=deps.handler();if(ready)return ready.open();
        const owner=deps.capture(),operation={current:null,promise:null};
        const current=operation.current=()=>pending===operation&&owner();pending=operation;
        operation.promise=Promise.resolve().then(async()=>{
            try{
                if(!current()||!await deps.prepare(current)||!current())return false;
                const handler=deps.handler();if(!handler)throw Error('Chat could not be prepared. Reload and try again.');
                return await handler.open();
            }catch(error){if(current())deps.error(error);return false;}
            finally{if(pending===operation)pending=null;}
        });return operation.promise;
    }};
}
let _chatMenuEntry=null;
function openChatFromMenu(){
    _chatMenuEntry ||= createChatMenuEntry({
        handler:()=>window.CList.chatEntryHandlers,
        capture(){const C=window.CList,source=discussionsAccountSource();return()=>window.CList===C&&discussionsAccountSource()===source;},
        prepare:current=>window.CList.startup.ensureGroups(['chat'],current),
        error(error){console.error('Chat preparation failed:',error);showStatusMessage('Chat could not open: '+(error.message||String(error)));},
    });
    return _chatMenuEntry.open();
}
function toggleChatFromMenu(){
    const pane=document.getElementById('chat-section');
    if(window.CList.chatEntryHandlers||(pane&&pane.style.display!=='none'))return toggleLeftOverlaySection('chat-section');
    return openChatFromMenu();
}
function createChatItemEntry(deps){
    let pending=null;
    return {share(itemId){
        let captured,owner;
        try{captured=deps.captureItem(itemId);owner=deps.captureOwner();}
        catch(error){deps.error(error);return Promise.resolve(false);}
        if(pending?.key===captured.key&&pending.current())return pending.promise;
        const operation={key:captured.key,current:null,promise:null};
        const current=operation.current=()=>pending===operation&&owner()&&captured.current();pending=operation;
        operation.promise=Promise.resolve().then(async()=>{
            try{
                if(!current())return false;
                let handler=deps.handler();
                if(!handler){if(!await deps.prepare(current)||!current())return false;handler=deps.handler();}
                if(typeof handler?.share!=='function')throw Error('Chat sharing could not be prepared. Reload and try again.');
                // Keep source ownership after handoff while the existing controller waits for PeerJS.
                return await handler.share({...captured,current:()=>owner()&&captured.current()});
            }catch(error){if(current())deps.error(error);return false;}
            finally{if(pending===operation)pending=null;}
        });return operation.promise;
    }};
}
let _chatItemEntry=null;
function shareItemToChat(itemId){
    _chatItemEntry ||= createChatItemEntry({
        captureItem:id=>createP2pShareView().capture(id),
        captureOwner(){const C=window.CList,source=discussionsAccountSource();return()=>window.CList===C&&discussionsAccountSource()===source;},
        handler:()=>window.CList.chatEntryHandlers,
        prepare:current=>window.CList.startup.ensureGroups(['chat'],current),
        error:error=>createP2pShareView().error(error),
    });
    return _chatItemEntry.share(itemId);
}

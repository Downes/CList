/// <reference path="../core/clist-types.js" />
// Find controller. Provider/session/abort captures stay outside plain UI state.
let _findPanel=null, _findRequest=null, _findPreparation=null, _findQueryPrompt=null;
function findState(){return window.CList.state.find ||= createFindState();}
function findSession(){const storeUrl=window.CList.config.flaskSiteUrl;return{storeUrl,username:window.CList.state.username,
    token:getSiteSpecificCookie(storeUrl,window.CList.keys.ACCESS_TOKEN)};}
function sameFindSession(session){const now=findSession();return Object.keys(now).every(key=>now[key]===session[key]);}
function invalidateFindPanel(){_findPanel=null;_findQueryPrompt?.close();_findQueryPrompt=null;if(_findPreparation){_findPreparation=null;window.CList.ui.find.busy(false);}}
function invalidateFindRequest(){
    _findRequest?.abort.abort();_findRequest=null;
    if(window.CList.state.find?.status==='loading')window.CList.state.find={...findState(),status:'cancelled'};
    window.CList.ui.find.busy(false);
}
// Legacy providers can still ask for the current Find term. The state, rather
// than a live DOM input, owns that value; migrated providers receive a snapshot.
function finderString(){const query=findState().query.trim();if(!query){window.CList.ui.find.invalidQuery();return;}return query;}
function playFind(){openLeftInterface(findPanel());}
function findPanel(){
    _findQueryPrompt?.close();_findQueryPrompt=null;
    const state=window.CList.state.find=openFindState(findState());
    const panel=_findPanel={id:state.panelId,session:findSession()};
    const current=()=>_findPanel===panel&&sameFindSession(panel.session);
    const candidates=typeof findProviderCandidates==='function'?findProviderCandidates():Object.entries(window.CList.readers)
        .filter(([,handler])=>typeof handler.search==='function'&&window.CList.ui.isHandlerVisible(handler))
        .map(([key,handler])=>({key,label:handler.label||key,icon:handler.icon,logoSrc:handler.logoSrc}));
    const options=candidates.map(candidate=>({...candidate,
            select:()=>current()?selectFindProvider(panel,candidate.key):Promise.resolve()}));
    return window.CList.ui.find.mount(options,state.query,value=>{if(_findPanel===panel){
        // Editing a live input is local work even if a token just expired.
        // Rebind future explicit searches; keep already-dispatched requests captured.
        panel.session=findSession();window.CList.state.find={...findState(),query:value};
    }});
}
async function selectFindProvider(panel,key,prepared=false){
    if(_findPanel!==panel||!sameFindSession(panel.session))return;
    let handler=window.CList.readers[key];
    const metadata=window.CList.searchProviders?.get(key);
    if(handler?(typeof handler.search!=='function'||!window.CList.ui.isHandlerVisible(handler)):
        (!metadata||!window.CList.ui.isHandlerVisible(metadata)))return;
    const query=findState().query.trim();if(!query){
        _findQueryPrompt?.close();
        const session=findSession(),readerId=readerState().requestId,target=window.CList.ui.find.target(),accounts=JSON.stringify(window.CList.accounts||[]);
        const prompt={close:()=>{}};_findQueryPrompt=prompt;
        const current=()=>_findQueryPrompt===prompt&&_findPanel===panel&&sameFindSession(session)
            &&readerState().requestId===readerId&&window.CList.ui.find.target()===target
            &&JSON.stringify(window.CList.accounts||[])===accounts&&!findState().query.trim();
        prompt.close=window.CList.ui.find.requestQuery({providerLabel:(handler||metadata).label||key,isCurrent:current,
            submit:value=>{
                const entered=value.trim();if(!entered||!current())return;
                prompt.close();_findQueryPrompt=null;
                window.CList.state.find={...findState(),query:entered};window.CList.ui.find.setQuery(entered);
                selectFindProvider(panel,key).catch(error=>{if(_findPanel===panel&&sameFindSession(session))window.CList.ui.find.error(error);});
            }});
        return;
    }
    _findQueryPrompt?.close();_findQueryPrompt=null;
    if(_findRequest&&findRequestCurrent(_findRequest)&&findState().status==='loading'
        &&_findRequest.selection.key===key&&_findRequest.selection.query===query)return;
    const markRequested=()=>{if(!prepared&&metadata?.partialSearch===true)window.performance?.mark?.('clist:findSearchRequested');};
    if(!handler){
        if(_findPreparation?.key===key&&_findPreparation.query===query&&_findPreparation.current())return _findPreparation.promise;
        markRequested();
        const session=findSession(),readerId=readerState().requestId,target=window.CList.ui.find.target(),accounts=JSON.stringify(window.CList.accounts||[]);
        const preparation={key,query,promise:null,current:null};
        const current=preparation.current=()=>_findPreparation===preparation&&_findPanel===panel&&sameFindSession(session)
            &&readerState().requestId===readerId&&window.CList.ui.find.target()===target
            &&JSON.stringify(window.CList.accounts||[])===accounts&&findState().query.trim()===query;
        _findPreparation=preparation;
        preparation.promise=Promise.resolve().then(async()=>{
            if(!current()){if(_findPreparation===preparation)_findPreparation=null;return;}
            window.CList.ui.find.busy(true,key);
            try{
                if(!window.CList.startup?.ensureGroups)throw new Error('The search provider loader is unavailable. Reload and try again.');
                const partial=metadata.partialSearch===true && !session.token && typeof isRegistered==='function' && !isRegistered()
                    && window.CList.startup.phase?.()==='guest-ready';
                if(!await window.CList.startup.ensureGroups(partial?['navigation',metadata.group]:[metadata.group],current,partial?{partial:true}:undefined)||!current())return;
                const ready=window.CList.readers[key];
                if(typeof ready?.search!=='function')throw new Error('The search provider could not be prepared. Retry from Find.');
                if(!window.CList.ui.isHandlerVisible(ready))return;
                // Dispatch only after the captured panel/query/account/source still owns selection.
                _findPreparation=null;return selectFindProvider(panel,key,true);
            }catch(error){if(current())window.CList.ui.find.error(error);}
            finally{
                if(_findPreparation===preparation){_findPreparation=null;
                    if(_findPanel===panel&&window.CList.ui.find.target()===target)window.CList.ui.find.busy(false,key);
                }
            }
        });return preparation.promise;
    }
    _findPreparation=null;markRequested();
    if(metadata?.partialSearch===true && window.CList.startup?.phase?.()==='guest-ready' && typeof navigationController==='function')navigationController();
    // Reuse the reader lifetime: Find supersedes account reads, and subsequent
    // account/feed requests supersede Find. Do not introduce a second dispatcher.
    invalidateReader('find');
    const selection={key,handler,query,session:findSession(),readerId:readerState().requestId,target:window.CList.ui.find.target()};
    return runFindRequest(selection,context=>handler.supportsFindContext
        ?handler.search(query,context):handler.search());
}
function findRequestCurrent(request){
    const selection=request.selection;
    return _findRequest===request&&!request.abort.signal.aborted&&sameFindSession(selection.session)
        &&readerState().requestId===selection.readerId&&window.CList.readers[selection.key]===selection.handler
        &&window.CList.ui.find.target()===selection.target
        &&window.CList.ui.isHandlerVisible(selection.handler);
}
async function runFindRequest(selection,load){
    _findRequest?.abort.abort();
    const state=window.CList.state.find=beginFindRequest(findState(),selection.key,selection.query);
    const request=_findRequest={id:state.requestId,selection,abort:new AbortController()};
    const isCurrent=()=>findRequestCurrent(request),view=window.CList.ui.find;
    let continuationId=null;
    /** @type {CListFindContext} */
    const selectionCurrent=()=>sameFindSession(selection.session)&&_findRequest?.selection===selection
        &&readerState().requestId===selection.readerId&&window.CList.readers[selection.key]===selection.handler
        &&window.CList.ui.find.target()===selection.target&&window.CList.ui.isHandlerVisible(selection.handler);
    const context={requestId:request.id,query:selection.query,signal:request.abort.signal,isCurrent,
        isAccountCurrent:selectionCurrent,
        navigate:loadNext=>selectionCurrent()?runFindRequest(selection,loadNext):Promise.resolve(),
        render:(items,options)=>isCurrent()?view.render(items,{...options,rowContext:context},isCurrent):Promise.resolve(),
        empty:title=>{if(isCurrent())view.empty(title,isCurrent);},
        fail:(title,error)=>{if(isCurrent()){
            window.CList.state.find=finishFindRequest(findState(),request.id,error?.message||String(error));
            view.requestError(title,error,isCurrent);
        }},
        next:next=>{
            const retry=continuationId!==null&&_findRequest?.id===continuationId&&_findRequest.selection===selection
                &&findRequestCurrent(_findRequest)&&findState().status==='failed';
            if(!(isCurrent()&&findState().status!=='loading')&&!retry)return Promise.resolve();
            const pending=runFindRequest(selection,next);continuationId=_findRequest.id;return pending;
        },
    };
    view.busy(true,selection.key);
    try{
        window.performance?.mark?.('clist:findSearchCodeReady');
        await load(context);
        if(isCurrent()&&findState().status!=='failed')window.CList.state.find=finishFindRequest(findState(),request.id);
    }catch(error){if(isCurrent()){
        window.CList.state.find=finishFindRequest(findState(),request.id,error?.message||String(error));view.error(error);
    }}finally{
        if(isCurrent()){view.busy(false,selection.key);window.performance?.mark?.('clist:findSearchSettled');}
        else if(_findRequest===request)invalidateFindRequest();
    }
}

/// <reference path="../core/clist-types.js" />
// Editor/request capture and standalone page publication controller.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.

function _webPagePublishingState() {
    return window.CList.state.webPagePublishing ||= { busy: false, status: 'idle', result: null };
}

async function _getWebPageEditorContent(handler, fallbackType) {
    const result = typeof handler?.getPublishContent === 'function'
        ? await handler.getPublishContent()
        : { type: fallbackType || handler?.contentTypes?.[0] || 'text/plain', value: typeof handler?.getContent === 'function' ? await handler.getContent() : '' };
    if (!result || typeof result.value !== 'string' || typeof result.type !== 'string') throw new Error('The editor returned invalid web-page content.');
    return result;
}

async function postToWebPage() { return _runStandaloneWebPageAction(false); }
async function _republishStandalonePage() { return _runStandaloneWebPageAction(true); }

// Batch Post publishes a new page for each explicitly selected page account.
// Direct Republish continues to overwrite only the original resource.
function capturePostPagePublisher(rows) {
    const C = window.CList, storeUrl = C.config.flaskSiteUrl;
    const token = getSiteSpecificCookie(storeUrl, C.keys.ACCESS_TOKEN);
    const user = C.state.username, epoch = C.state.authEpoch || 0, kv = C.storage?.kv;
    const source = currentLoadedPage, editor = currentEditor;
    const page = source ? structuredClone(source) : null, authorDid = _currentAuthorDid();
    const selected = new Map(rows.map(row => [row.key, row.value]));
    const creators = (C.accounts || []).filter(row => {
        const data = parseAccountValue(row); return data?.type === 'ORCID' && data.includeCreator === true;
    }).map(row => structuredClone(row));
    const current = () => C.config.flaskSiteUrl === storeUrl && C.storage?.kv === kv
        && C.state.username === user && (C.state.authEpoch || 0) === epoch
        && getSiteSpecificCookie(storeUrl, C.keys.ACCESS_TOKEN) === token
        && creators.every(row => C.accounts?.some(current => current.key === row.key && current.value === row.value));
    let adopted = false;
    return async (account, key, serviceUse, request) => {
        const stillCurrent = () => current() && (!serviceUse || serviceUse.current())
            && C.accounts?.some(row => row.key === key && row.value === selected.get(key));
        const assertCurrent = () => {
            if (!stillCurrent()) throw Error('The page destination or session changed. Reopen Post.');
            serviceUse?.assert();
        };
        assertCurrent();
        if (JSON.stringify(account) !== selected.get(key)) throw Error('The saved page destination changed. Reopen Post.');
        const output = request.pageOutput;
        if (!output?.value.trim()) throw Error('Nothing to publish - the editor is empty.');
        const session = { storeUrl, token, authorDid, encKey: await getEncKey(storeUrl), isCurrent: stillCurrent };
        assertAccountSession(session);
        const pageRequest = { title: request.title, content: output.value, mimeType: output.type, page:request.localPageId?page:null, authorDid, service: account.type };
        if (output.type === 'text/html' && creators.length) {
            if (creators.length !== 1) throw Error('Enable creator credit on only one ORCID account.');
            if (!await C.startup.ensureGroups(['orcid-account'], stillCurrent, {partial:true})) throw Error('ORCID metadata tools could not be prepared.');
            assertCurrent();
            pageRequest.creatorOrcid = C.accountHooks.ORCID.didAlias(parseAccountValue(creators[0]));
            pageRequest.creatorDid = authorDid;
        }
        let adapter = C.binPublishers?.[account.type];
        if (account.type === 'PWS') {
            if (!['text/html','text/plain'].includes(output.type)) throw Error('PWS publication supports HTML and plain text.');
            if (!await C.startup.ensureGroups(['pws-publication'], stillCurrent, {partial:true})) throw Error('PWS publication tools could not be prepared.');
            assertCurrent();
            adapter = pwsCreateWebPageAdapter(stillCurrent);
        }
        if (!adapter) throw Error('Web-page publishing is not available for this destination.');
        const result = await runWebPagePublication(pageRequest, 'new', {
            adapter, account, captureService: () => serviceUse,
            createId: () => `urn:uuid:${crypto.randomUUID()}`, now: () => new Date().toISOString(),
            embedIdentity: _embedWebPageIdentity, assertSession: () => { assertCurrent(); assertAccountSession(session); },
            saveRecord: record => _saveWebPageRecord(record, session),
            recordLocalPublication: (id, publication) => C.pageStore.recordPublication(id, publication),
        });
        try {
            if (!adopted && current() && currentEditor === editor && currentLoadedPage === source) {
                if (result.loadedPage) { adopted = true; setLoadedPage(result.loadedPage); }
                else if (result.localPublication) { Object.assign(source, result.localPublication); adopted = true; if (typeof updateLoadedPageUI === 'function') updateLoadedPageUI(); }
            }
        } catch (error) { result.metadataError ||= 'Could not refresh the loaded page: ' + error.message; }
        return result;
    };
}

async function playRepublish() {
    if (window.CList.state.collectionPublishing?.busy) { showStatusMessage('Wait for collection publication to finish.'); return; }
    if (!currentLoadedPage) return;
    if (currentLoadedPage.kind === 'collection') {
        if (typeof window.republishCollection === 'function') await window.republishCollection();
        return;
    }
    return _republishStandalonePage();
}

async function _runStandaloneWebPageAction(republish) {
    const state = _webPagePublishingState();
    if (state.busy) return;
    const view = window.CList.ui.webPagePublishing;
    if (window.CList.state.publishing?.busy || window.CList.state.collectionPublishing?.busy) {
        const kind = window.CList.state.publishing?.busy ? 'post' : 'collection';
        view.fail(new Error('Wait for the current ' + kind + ' publication to finish before publishing a web page.'), republish);
        return;
    }
    const sourcePage = currentLoadedPage;
    const sourceEditor = currentEditor;
    const page = sourcePage ? structuredClone(sourcePage) : null;
    const handler = editorHandlers[sourceEditor];
    const title = republish ? (page?.title || '') : view.readTitle();
    let service = republish ? page?.service : 'CListBin';
    const serviceUses=new Map((republish?[service]:['CListBin','PWS']).filter(Boolean).map(type=>[type,window.CList.serviceAccess?.capture(type)]));
    let serviceUse=serviceUses.get(service);
    const storeUrl = window.CList.config.flaskSiteUrl;
    const token = getSiteSpecificCookie(storeUrl, window.CList.keys.ACCESS_TOKEN);
    const authorDid = _currentAuthorDid();
    const originalUser=window.CList.state.username,originalEpoch=window.CList.state.authEpoch||0;
    // Private snapshot before content/crypto awaits; the saved ORCID setting owns consent.
    const creatorCandidates=republish?[]:(window.CList.accounts||[]).flatMap(row=>{const data=parseAccountValue(row);return data?.type==='ORCID'&&data.includeCreator===true?[{key:row.key,value:row.value,data:structuredClone(data)}]:[];});
    let creatorKey=null,creatorSource=null,creatorData=null;
    const creatorCurrent=()=>storeUrl===window.CList.config.flaskSiteUrl&&token===getSiteSpecificCookie(storeUrl,window.CList.keys.ACCESS_TOKEN)
        &&originalUser===window.CList.state.username&&originalEpoch===(window.CList.state.authEpoch||0)
        &&(!creatorKey||window.CList.accounts?.some(row=>row.key===creatorKey&&row.value===creatorSource));
    state.busy = true; state.status = 'preparing'; state.result = null; delete state.error;
    try {
        if(republish)serviceUse?.assert();
        view.begin(republish); view.setBusy(true);
        const output = await _getWebPageEditorContent(handler, republish ? page?.mimeType : undefined);
        if (!output.value.trim()) throw new Error('Nothing to publish - the editor is empty.');
        if(output.type==='text/html'&&creatorCandidates.length){
            if(creatorCandidates.length>1)throw new Error('More than one ORCID account is enabled for creator credit. Edit ORCID accounts and enable only the one to use.');
            const candidate=creatorCandidates[0];creatorKey=candidate.key;creatorSource=candidate.value;creatorData=candidate.data;
        }
        const session = { storeUrl, token, encKey: await getEncKey(storeUrl), authorDid };
        assertAccountSession(session);
        const accounts = await ensureAccountsLoaded();
        assertAccountSession(session);
        let account;
        if(republish)account=findWebPageAccount(page,accounts,parseAccountValue);
        else{
            const available=accounts.map(parseAccountValue).filter(Boolean).filter(data=>canUseStandaloneWebPageAccount(data)&&serviceUses.has(data.type)&&serviceUses.get(data.type)?.current()!==false);
            const bin=available.find(data=>data.type==='CListBin');
            const spaces=['text/html','text/plain'].includes(output.type)?available.filter(data=>data.type==='PWS'):[];
            const choices=structuredClone([...(bin?[bin]:[]),...spaces]);
            if(spaces.length){
                state.status='awaiting-destination';
                const selected=await view.chooseDestination(choices.map(data=>({title:data.title||data.type,instance:data.instance,service:data.type})));
                if(selected===null){state.status='cancelled';return null;}
                account=choices[selected];
                if(!account)throw Error('Invalid publication destination.');
            }else account=choices[0];
            if(account){service=account.type;serviceUse=serviceUses.get(service);}
        }
        if (!account) throw new Error('No web-page destination is set up. Log out and back in to add one.');
        serviceUse?.assert();assertAccountSession(session);
        if(!creatorCurrent())throw Error('Your login or creator account changed. Reopen Post.');
        const request = { title, content: output.value, mimeType: output.type, page, authorDid, service };
        let mode = republish ? 'overwrite' : 'new';
        if (!republish && page?.kind === 'page') {
            state.status = 'awaiting-choice';
            mode = await view.chooseVersion(canOverwriteWebPage(request, account));
            if (mode === 'cancel') { state.status = 'cancelled'; return null; }
        }
        const retainedCreator=mode==='overwrite'?page?.creatorOrcid:null;
        if(creatorKey||retainedCreator){
            if(output.type!=='text/html')throw new Error('The saved ORCID creator credit requires HTML output.');
            if(!creatorCurrent())throw new Error('The ORCID account or login changed. Reopen Post.');
            if(window.CList.startup?.ensureGroups&&!await window.CList.startup.ensureGroups(['orcid-account'],creatorCurrent,{partial:true}))throw new Error('ORCID metadata tools could not be prepared.');
            if(!creatorCurrent())throw new Error('The ORCID account or login changed. Reopen Post.');
            const normalize=window.CList.accountHooks?.ORCID?.didAlias;
            if(typeof normalize!=='function')throw new Error('ORCID metadata tools are unavailable. Reload CList.');
            request.creatorOrcid=normalize(creatorData||{orcidId:retainedCreator});
            request.creatorDid=creatorKey?authorDid:(Object.prototype.hasOwnProperty.call(page,'creatorDid')?page.creatorDid:page.authorDid||null);
        }
        let adapter=window.CList.binPublishers?.[service];
        if(service==='PWS'){
            if(!['text/html','text/plain'].includes(output.type))throw Error('PWS web-page publication supports HTML and plain text only.');
            const current=()=>creatorCurrent()&&serviceUse?.current()!==false;
            if(!await window.CList.startup.ensureGroups(['pws-publication'],current,{partial:true})||!current())throw Error('PWS publication tools could not be prepared or your session changed.');
            adapter=pwsCreateWebPageAdapter(current);
        }
        if(!adapter)throw Error('Web-page publishing is not available for this destination.');
        state.status = 'publishing';
        const result = await runWebPagePublication(request, mode, {
            adapter, account, captureService: () => serviceUse, createId: () => `urn:uuid:${crypto.randomUUID()}`, now: () => new Date().toISOString(),
            embedIdentity: _embedWebPageIdentity, assertSession: () => { serviceUse?.assert(); assertAccountSession(session);if((creatorKey||request.creatorOrcid)&&!creatorCurrent())throw new Error('The ORCID account or login changed.'); },
            saveRecord: record => _saveWebPageRecord(record, session),
            touchRecord: (key, id, extra) => _touchOrForkWebPageRecord(key, id, extra, session),
            recordLocalPublication: (id, publication) => window.CList.pageStore.recordPublication(id, publication),
        });
        state.result = structuredClone(result); state.status = result.status;
        const sourceStillActive = currentEditor === sourceEditor && currentLoadedPage === sourcePage;
        if (sourceStillActive) {
            if (result.loadedPage) setLoadedPage(result.loadedPage);
            else if (result.localPublication) {
                Object.assign(currentLoadedPage, result.localPublication);
                if (typeof updateLoadedPageUI === 'function') updateLoadedPageUI();
            }
        }
        view.published(result, republish && sourceStillActive);
        return result;
    } catch (error) {
        state.status = 'failed'; state.error = error.message;
        view.fail(error, republish && currentEditor === sourceEditor && currentLoadedPage === sourcePage);
        return null;
    } finally { state.busy = false; view.setBusy(false); }
}

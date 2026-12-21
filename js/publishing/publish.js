/// <reference path="../core/clist-types.js" />
//  publish.js  -  Functions to publish content to various platforms
//  Part of CList, the next generation of learning and connecting with your community
//
//  Version version 0.1 created by Stephen Downes on January 27, 2025
//
//  Copyright Stephen Downes 2025
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.
//
//

//
// Define handlers for each publisher
//
// Definition:
//
//      The publishers registry maps account types to publisher objects.
//      Each publisher must implement:
//
//          publish: async (accountData, title, content) => publishedURL | null
//
//      accountData — the full parsed account object (type, instance, id, permissions, title, …)
//      title       — the write-pane title (may contain HTML; strip if the service requires plain text)
//      content     — the post body (may contain HTML; handler is responsible for any stripping)
//      returns     — the URL of the published post as a string, or null if not applicable
//
//      Register a publisher in the relevant service .js file:
//
//          (function () {
//              window.CList.publishers = window.CList.publishers || {};
//              window.CList.publishers['ServiceType'] = {
//                  publish: async (accountData, title, content) => {
//                      // call the service API …
//                      return publishedURL; // or null
//                  }
//              };
//          })();
//

window.CList.publishers = window.CList.publishers || {};

//
// Define handlers for each save destination
//
//      The savers registry is an ordered array of saver objects displayed
//      in the right-pane Save list. Each saver must have:
//
//          label  {string}   Display name shown in the list
//          icon   {string}   Material Icons name (or logoSrc for a masked SVG)
//          save   async () => void
//
//      Register a saver from any service .js file:
//
//          (function () {
//              window.CList.savers = window.CList.savers || [];
//              window.CList.savers.push({
//                  label: 'Save to My Service',
//                  icon:  'cloud_upload',
//                  save:  async () => { /* save logic here */ }
//              });
//          })();
//

window.CList.savers = window.CList.savers || [];

async function playPost() {
    if (window.CList.state?.collectionPublishing?.busy) { showStatusMessage('Wait for collection publication to finish.'); return; }

    if (typeof currentEditor !== 'undefined' && currentEditor === 'collection') {
        if (typeof window.playCollectionPublish === 'function') {
            await window.playCollectionPublish();
            return;
        }
    }

    if (!Array.isArray(window.CList.accounts)) {
        throw new Error('Error: Accounts array not found; maybe you need to log in.');
    }

    try {
        await ensureAccountsLoaded();
    } catch (error) {
        showErrorModal('Error getting accounts: ' + error.message, { title: 'Could not load accounts' });
    }

    populatePostOptions(window.CList.accounts);
    openRightInterface('post-instructions');

}

function reconcilePublishSelection(accounts, allowPages = true, allowPws = true) {
    const eligibleKeys = new Set(
        accounts.filter(account => {
            const value = parseAccountValue(account);
            return value && canSelectPostAccount(value, allowPages, allowPws);
        }).map(account => account.key)
    );

    const publishing = window.CList.state.publishing;
    publishing.selectedAccountKeys = publishing.selectedAccountKeys
        .filter(key => eligibleKeys.has(key));

    return [...publishing.selectedAccountKeys];
}

function togglePublishSelection(key) {
    const publishing = window.CList.state.publishing;
    const selected = publishing.selectedAccountKeys.includes(key);

    publishing.selectedAccountKeys = selected
        ? publishing.selectedAccountKeys.filter(value => value !== key)
        : [...publishing.selectedAccountKeys, key];
}

// Compatibility entry point used by account refresh and the Post action.
function populatePostOptions(accounts) {
    if (typeof availableServiceAccounts === 'function') accounts = availableServiceAccounts(accounts);
    // An editor may supply its own destinations (e.g. Survey, before it is posted to a survey account)
    const handler = typeof currentEditor !== 'undefined' && typeof editorHandlers !== 'undefined' ? editorHandlers[currentEditor] : null;
    const allowPages = !handler?.getPublicationDraft || !!handler.getPublishContent;
    // PWS serves sandboxed content, not interactive survey forms.
    const allowPws = !handler || (!handler.getPublicationDraft && (!!handler.getPublishContent || ['text/html','text/plain'].includes(handler.contentTypes?.[0])));
    const selectedKeys = reconcilePublishSelection(accounts, allowPages, allowPws);
    const editorOptions = typeof handler?.getPostOptions === 'function' ? handler.getPostOptions() : null;
    window.CList.ui.publishing.mount(accounts, {
        selectedKeys, busy: window.CList.state.publishing.busy, editorOptions, allowPages, allowPws,
        onToggle: key => { togglePublishSelection(key); return [...window.CList.state.publishing.selectedAccountKeys]; },
        onPublish: postAll,
    });
}

// Standalone web-page publishing is implemented by web-page-*.js.

function reportPublisherError(accountData, error) {
    const destination = accountData.title || accountData.type;

    console.error('Publishing to ' + destination + ' failed:', error);
    showPublicationError(destination, error.message);
}

/** @returns {Promise<CListPublicationRequest|null>} */
async function capturePublicationRequest(pageAccountKeys = []) {
    // Optional editor-owned announcements supply their own complete draft. Capture
    // destinations/store before awaiting; never inherit another document's metadata.
    const selectedAccountKeys=[...window.CList.state.publishing.selectedAccountKeys];
    const accountStoreUrl=window.CList.config.flaskSiteUrl;
    const handler=typeof currentEditor!=='undefined'&&typeof editorHandlers!=='undefined'?editorHandlers[currentEditor]:null;
    if(typeof handler?.getPublicationDraft==='function') {
        if(pageAccountKeys.length && !handler.getPublishContent) throw Error('This announcement editor does not export standalone pages. Reopen Post.');
        const draft=await handler.getPublicationDraft({selectedAccountKeys:[...selectedAccountKeys], ...(pageAccountKeys.length ? {includePageOutput:true}: {})});
        if(!draft||typeof draft.title!=='string'||typeof draft.content!=='string'||!Array.isArray(draft.references)||!Array.isArray(draft.tags)||(draft.localPageId!==null&&typeof draft.localPageId!=='string'))throw Error('The editor returned an invalid publication draft.');
        if(!draft.content)return null;
        if(pageAccountKeys.length && (typeof draft.pageOutput?.type!=='string' || typeof draft.pageOutput?.value!=='string' || !draft.pageOutput.value.trim())) throw Error('The editor did not return a standalone page representation.');
        return {...structuredClone(draft),selectedAccountKeys,accountStoreUrl,...(pageAccountKeys.length?{pageAccountKeys:[...pageAccountKeys]}:{})};
    }
    const fields = readPublicationFields();

    const request = {
        title: fields.title.trim(),
        references: structuredClone(getReferences()),
        tags: structuredClone(window.getWriteTags?.() || []),
        selectedAccountKeys: [
            ...window.CList.state.publishing.selectedAccountKeys
        ],
        accountStoreUrl: window.CList.config.flaskSiteUrl,
        localPageId: typeof currentLoadedPage !== 'undefined' && currentLoadedPage?.kind === 'local-page'
            ? currentLoadedPage.id : null,
    };

    // Keep native page output separate from ordinary packaged posts. Reuse the
    // same body when the editor has no specialized export representations.
    const packageContent = content => packagePost({
        forPublishing: true,
        title: fields.title,
        referenceHtml: fields.referenceHtml,
        ...(handler ? {editorHandler: handler} : {}),
        ...(content !== undefined ? {content} : {})
    });
    let pageOutput, content;
    if (pageAccountKeys.length) {
        if (pageAccountKeys.length === selectedAccountKeys.length) {
            pageOutput = await _getWebPageEditorContent(handler); content = pageOutput.value;
        } else if (handler?.getPostContent || handler?.getPublishContent) {
            // Start both editor-specific export calls before waiting for either.
            [pageOutput, content] = await Promise.all([_getWebPageEditorContent(handler), packageContent()]);
        } else {
            pageOutput = await _getWebPageEditorContent(handler); content = await packageContent(pageOutput.value);
        }
        if (!pageOutput.value.trim()) throw Error('Nothing to publish - the editor is empty.');
    } else content = await packageContent();

    if (!content) return null;

    return { ...request, content, ...(pageOutput ? {pageOutput, pageAccountKeys:[...pageAccountKeys]} : {}) };
}

/** @returns {Promise<CListPublishingOutcome|null|undefined>} */
async function postAll() {
    const publishing = window.CList.state.publishing;
    if (publishing.busy) return;
    const view = window.CList.ui.publishing;
    if (window.CList.state.webPagePublishing?.busy || window.CList.state.collectionPublishing?.busy) {
        view.fail(new Error('Finish or cancel the current publication before publishing to other destinations.'));
        return;
    }
    const completion = typeof window._onPostAllComplete === 'function' ? window._onPostAllComplete : null;
    publishing.busy = true;
    publishing.operation = { status: 'capturing', primaryUrl: null, destinations: [] };
    try {
        view.setBusy(true);
        const annotationSession = typeof captureAnnotationSession === 'function' ? captureAnnotationSession() : undefined;
        // Capture before editor APIs or account refresh can wait. Never revive old work.
        const access = window.CList.serviceAccess, serviceUses = new Map();
        if (access) for (const key of publishing.selectedAccountKeys) {
            const record = window.CList.accounts.find(account => account.key === key);
            const data = record && parseAccountValue(record);
            if (data) serviceUses.set(data.type, access.capture(data.type));
        }
        const selectedPages = (window.CList.accounts || []).filter(row => publishing.selectedAccountKeys.includes(row.key)
            && isPostPageAccount(parseAccountValue(row) || {}));
        const handler = typeof currentEditor !== 'undefined' && typeof editorHandlers !== 'undefined' ? editorHandlers[currentEditor] : null;
        if (handler?.getPublicationDraft && selectedPages.some(row => parseAccountValue(row)?.type === 'PWS')) throw Error('This editor’s form or announcement is not supported by PWS. Reopen Post.');
        const publishPage = selectedPages.length ? capturePostPagePublisher(selectedPages) : undefined;
        const request = await capturePublicationRequest(selectedPages.map(row => row.key));
        if (request) return await _postAllSelected(request, annotationSession, completion, access ? type => {
            const guard = serviceUses.get(type);
            if (!guard) throw new Error('The selected publishing account changed. Review destinations before publishing.');
            return guard;
        } : undefined, publishPage);
        publishing.operation = { ...publishing.operation, status: 'cancelled' };
        return null;
    } catch (error) {
        console.error('Publishing did not complete:', error);
        publishing.operation = { ...publishing.operation, status: 'failed', error: error.message };
        view.fail(error);
        return null;
    } finally {
        publishing.busy = false;
        view.setBusy(false);
        view.finish();
    }
}

/**
 * Controller: account loading and post-publication effects stay outside the workflow.
 * @param {CListPublicationRequest} request
 * @returns {Promise<CListPublishingOutcome>}
 */
async function _postAllSelected(request, annotationSession, completion, captureService, publishPage) {
    const view = window.CList.ui.publishing;
    const publishing = window.CList.state.publishing;
    view.begin();
    const loaded = await getAccounts(request.accountStoreUrl);
    if (!Array.isArray(loaded)) throw new Error('Could not load publishing accounts. Please log in again.');
    const accounts = structuredClone(loaded);
    const outcome = await runPublishingWorkflow(request, {
        accounts, publishers: window.CList.publishers, parseAccount: parseAccountValue, annotationSession,
        captureService,
        publishPage: publishPage && ((account, key, guard) => publishPage(account, key, guard, request)),
        toText: html => removeHtml(html),
        onUpdate: update => {
            publishing.operation = applyPublishingUpdate(publishing.operation || {
                status: 'publishing', primaryUrl: null, destinations: [],
            }, update);
            view.update(update);
        },
    });
    publishing.operation = { ...structuredClone(outcome), status: 'complete' };

    // Record against the page captured before the editor API was awaited. A
    // different page opened during publication must not acquire its URL.
    if (request.localPageId) {
        for (const result of outcome.destinations.filter(result => result.status === 'published' && result.url && !request.pageAccountKeys?.includes(result.key))) {
            const account = parseAccountValue(accounts.find(record => record.key === result.key));
            try {
                await window.CList.pageStore.recordPublication(request.localPageId, {
                    service: result.service, accountId: account.id || null, url: result.url,
                });
                if (typeof currentLoadedPage !== 'undefined' && currentLoadedPage?.kind === 'local-page'
                    && currentLoadedPage.id === request.localPageId) {
                    currentLoadedPage.publicationUrl = result.url;
                }
            } catch (error) {
                console.error('[postAll] failed to record publication', error);
                view.notice("Published, but could not update the local page's publication status: " + error.message);
            }
        }
    }
    if (annotationSession && typeof offerCollectionForAnnotation === 'function') {
        for (const result of outcome.destinations.filter(r => r.service === 'Annotate')) {
            const created = (result.targetResults || []).filter(r => r.outcome === 'created');
            if (created.length === 1) await offerCollectionForAnnotation(
                request.references.find(ref => ref.url === created[0].targetUrl), annotationSession);
        }
    }
    if (outcome.primaryUrl && typeof sendWebMentions === 'function') {
        try { await sendWebMentions(outcome.primaryUrl, structuredClone(request.references)); }
        catch (error) { view.notice('Published, but could not send WebMentions: ' + error.message); }
    }
    if (typeof completion === 'function') {
        if (window._onPostAllComplete === completion) window._onPostAllComplete = null;
        try { completion(structuredClone(outcome)); }
        catch (error) { view.notice('Publication finished, but its completion action failed: ' + error.message); }
    }
    return outcome;
}

// Dispatch publishing to the registered handler for the account type
async function postContentByType(accountData, title, content) {
    const handler = window.CList.publishers[accountData.type];
    if (!handler || typeof handler.publish !== 'function') {
        showErrorModal('No publish handler registered for account type: ' + accountData.type, { title: 'No publish handler found' });
        return null;
    }
    try {
        return await handler.publish(accountData, title, content, structuredClone(getReferences()), {
            tags: structuredClone(window.getWriteTags?.() || []),
            annotationSession: typeof captureAnnotationSession === 'function' ? captureAnnotationSession() : undefined,
            onTargetResult: receipt => window.CList.ui.annotations.target(receipt),
            onWarning: message => window.CList.ui.publishing.notice(message),
        });
    } catch (error) {
        reportPublisherError(accountData, error);
        return null;
    }
}


    // Makes sure posts that need a title get one
    function checkTitleAndProceed(title) {
        if (title === "Title (Optional)") {
            const userResponse = confirm("Would you like to add a proper title?");
            if (userResponse) {
                // User clicked "Yes"
                alert("Please enter a title (top of the 'write' pane) and then click 'Publish' again.");
                return; // Stop function execution
            }
            // If user clicked "No", continue execution
        }
    }


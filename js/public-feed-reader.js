// Captured public/account collection reader; no current-account globals in requests.
async function loadPublicFeedImpl(slug, title, serviceUrl = PUBLIC_FEEDS_BASE_URL, database = '', context = null) {
    context ||= captureReaderSurface('public');
    if (!context.isCurrent()) return;
    let accountBase = serviceUrl.replace(/\/$/,'');
    if (database && window.CList.isLocalMode?.()) throw new Error('Reading a personal LocalRSS collection requires a server-backed CList login.');
    if (database && window._launcherConfig?.proxyBase && /^https?:\/\//i.test(accountBase)) accountBase = `${window._launcherConfig.proxyBase}/${base64UrlEncode(accountBase)}`;
    const request = { slug,title,serviceUrl,database,accountBase,signal:context.signal,
        headers: database ? { ..._localrssAuthHeaders() } : {}, feeds: structuredClone(PUBLIC_CHANGELOG_FEEDS) };
    try {
        const result = await requestPublicFeedItems(request,{ fetch,escape:escapeHtml });
        if (!context.isCurrent()) return;
        await context.render(result.items,{ title:title || slug,normalize:normalizePublicFeedItem });
        context.commit(()=>{
            for (const failure of result.errors) { console.error('[public feeds]',failure.error); showServiceError('feed-container',`Could not load ${failure.title}`,failure.error?.message || String(failure.error)); }
            if (!result.items.length && !result.errors.length) showPublicFeedNotice(window.CList.ui.view.feedContainer,'No items found.');
        });
    } catch (error) {
        if (context.isCurrent()) { console.error('[public feeds]',error); context.commit(()=>showServiceError('feed-container','Could not load feed',error.message)); }
    }
}
window.CList.publicFeedReading = {load:loadPublicFeedImpl};
window.CList.readers.PublicFeed.supportsRequestContext = true;
window.CList.readers.PublicFeed.statusActions = () => '';
window.CList.readers.PublicFeed.bindRow = bindPublicFeedRow;

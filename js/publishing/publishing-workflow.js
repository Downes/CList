/// <reference path="../core/clist-types.js" />
// Ordinary multi-destination publication. No controls, renderers, or global state.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.

/** @param {CListAccountData} account */
function isPostPageAccount(account) {
    return account.type === 'CListBin' ? (account.permissions || '').includes('b')
        : account.type === 'PWS' && account.pwsStage === 'connected' && !!account.pwsOwnerDid;
}

function canSelectPostAccount(account, allowPages = true, allowPws = true) {
    if (account.type === 'PWS' || account.type === 'CListBin') return allowPages && (account.type !== 'PWS' || allowPws) && isPostPageAccount(account);
    return (account.permissions || '').includes('w');
}

/**
 * @param {CListPublicationRequest} request
 * @param {CListPublishingDependencies} dependencies
 * @returns {Promise<CListPublishingOutcome>}
 */
async function runPublishingWorkflow(request, { accounts, publishers, parseAccount, toText, annotationSession, captureService, publishPage, onUpdate = () => {} }) {
    const snapshot = structuredClone(request);
    const capturedSession = annotationSession && structuredClone(annotationSession);
    const handlers = { ...publishers };
    const targets = snapshot.selectedAccountKeys.map(key => {
        const record = accounts.find(account => account.key === key);
        const data = record && parseAccount(record);
        const page = !!snapshot.pageAccountKeys?.includes(key);
        if (!data || (page ? !isPostPageAccount(data) : !(data.permissions || '').includes('w'))) return null;
        const limit = parseInt(data.maxlength, 10);
        return { key, page, data: structuredClone(data), serviceUse: captureService?.(data.type), charLimit: !isNaN(limit) && limit > 0 ? limit : Infinity };
    }).filter(Boolean).sort((a, b) => Number(b.page) - Number(a.page) || (a.page ? 0 : b.charLimit - a.charLimit));
    if (!targets.length) throw new Error('No valid publishing account is selected.');

    const results = targets.map(target => ({
        key: target.key, destination: target.data.title || target.data.type,
        service: target.data.type, status: 'pending', warnings: [],
    }));
    onUpdate({ type: 'started', destinations: structuredClone(results) });
    let primaryUrl = null, pageUrl = null;
    for (let index = 0; index < targets.length; index++) {
        const { key, data, charLimit, serviceUse, page } = targets[index];
        const result = results[index];
        const handler = handlers[data.type];
        if (page) {
            result.status = 'publishing';
            onUpdate({ type: 'destination', result: structuredClone(result) });
            try {
                serviceUse?.assert();
                const receipt = await publishPage(data, key, serviceUse);
                result.status = receipt.url ? 'published' : 'unconfirmed';
                if (receipt.url) {
                    result.url = receipt.url; pageUrl ||= receipt.url; primaryUrl ||= receipt.url;
                }
                if (receipt.metadataError) {
                    const message = 'Published, but could not record the page: ' + receipt.metadataError;
                    result.warnings.push(message);
                    onUpdate({ type: 'warning', key, destination: result.destination, message });
                }
            } catch (error) { result.status = 'failed'; result.error = error.message; }
            onUpdate({ type: 'destination', result: structuredClone(result) });
            continue;
        }
        if (typeof handler?.publish !== 'function') {
            result.status = 'skipped';
            result.error = `No publish handler registered for account type: ${data.type}`;
            onUpdate({ type: 'destination', result: structuredClone(result) });
            continue;
        }

        result.status = 'publishing';
        onUpdate({ type: 'destination', result: structuredClone(result) });
        let candidate, content, requiredLink = snapshot.requiredLink;
        try {
            candidate = typeof handler.construct === 'function'
                ? handler.construct(snapshot.title, snapshot.content) : snapshot.content;
            if (typeof candidate !== 'string') throw new Error('The publisher did not construct text content.');
            if (!requiredLink && snapshot.pageAccountKeys?.length && (Number.isFinite(charLimit) || ['Mastodon','Bluesky'].includes(data.type))) {
                if (!pageUrl) throw Error('No selected web page was confirmed. Link announcement was not published.');
                requiredLink = pageUrl;
                if (requiredLink.length > charLimit) throw Error('The page link exceeds this destination’s content limit.');
                const prefix = toText(snapshot.title).substring(0, Math.max(0, charLimit - requiredLink.length - 1));
                content = (prefix ? prefix + ' ' : '') + requiredLink;
            } else if (snapshot.requiredLink) {
                const text=toText(candidate),link=snapshot.requiredLink;
                if(typeof link!=='string'||!text.includes(link))throw Error('The announcement must contain its selected invitation link.');
                if(link.length>charLimit)throw Error('The invitation link exceeds this destination’s content limit. It was not truncated or published.');
                if(text.length<=charLimit)content=candidate;
                else {
                    const prefix=toText(snapshot.title).substring(0,Math.max(0,charLimit-link.length-1));
                    content=(prefix?prefix+' ':'')+link;
                    result.warnings.push('Announcement shortened to preserve its complete invitation link.');
                }
            } else if (candidate.length <= charLimit) {
                content = candidate;
            } else if (primaryUrl) {
                const link = `see ${primaryUrl}`;
                const base = toText(snapshot.title || snapshot.content);
                const maxLength = charLimit - link.length - 1;
                const prefix = maxLength > 0 ? base.substring(0, maxLength) : '';
                content = (prefix ? prefix + ' ' : '') + link;
            } else {
                result.warnings.push(`Post exceeds the ${charLimit}-character limit for "${result.destination}" and will be truncated.`);
                content = candidate.substring(0, charLimit);
            }
        } catch (error) {
            result.status = 'failed'; result.error = error.message;
            onUpdate({ type: 'destination', result: structuredClone(result) });
            continue;
        }
        for (const message of result.warnings) onUpdate({ type: 'warning', key, destination: result.destination, message });

        let url;
        try {
            serviceUse?.assert();
            url = await handler.publish(data, snapshot.title, content, structuredClone(snapshot.references), {
                assertCurrent: () => serviceUse?.assert(),
                ...(requiredLink ? {requiredLink} : {}),
                tags: structuredClone(snapshot.tags || []), annotationSession: capturedSession && structuredClone(capturedSession),
                onTargetResult: receipt => {
                    (result.targetResults ||= []).push(structuredClone(receipt));
                    onUpdate({ type: 'target-result', key, destination: result.destination, receipt: structuredClone(receipt) });
                },
                onWarning: message => {
                    result.warnings.push(message);
                    onUpdate({ type: 'warning', key, destination: result.destination, message });
                },
                onProgress: progress => onUpdate({
                    type: 'progress', key, destination: result.destination,
                    progress: { stage: progress.stage, completed: progress.completed, total: progress.total },
                }),
            });
        } catch (error) {
            result.status = 'failed'; result.error = error.message;
            onUpdate({ type: 'destination', result: structuredClone(result) });
            continue;
        }
        if (url || result.targetResults?.some(receipt => receipt.outcome === 'created')) {
            result.status = 'published';
            if (url) result.url = url;
            if (!primaryUrl && url) primaryUrl = url;
        } else {
            result.status = 'unconfirmed';
        }
        onUpdate({ type: 'destination', result: structuredClone(result) });
    }
    return { primaryUrl, destinations: structuredClone(results) };
}

/**
 * Plain-data operation updates; credentials and controls never enter this state.
 * @param {CListPublishingOperation} operation
 * @param {CListPublishingUpdate} update
 * @returns {CListPublishingOperation}
 */
function applyPublishingUpdate(operation, update) {
    if (update.type === 'started') return { ...operation, status: 'publishing', destinations: structuredClone(update.destinations) };
    if (update.type === 'destination') {
        return { ...operation, primaryUrl: operation.primaryUrl || update.result.url || null,
            destinations: operation.destinations.map(result => result.key === update.result.key ? structuredClone(update.result) : result) };
    }
    if (update.type === 'target-result') {
        return { ...operation, destinations: operation.destinations.map(result => result.key === update.key
            ? { ...result, targetResults: [...(result.targetResults || []), structuredClone(update.receipt)] } : result) };
    }
    if (update.type === 'progress') {
        return { ...operation, destinations: operation.destinations.map(result => result.key === update.key
            ? { ...result, progress: structuredClone(update.progress) } : result) };
    }
    if (update.type === 'warning') {
        return { ...operation, destinations: operation.destinations.map(result => result.key === update.key
            ? { ...result, warnings: [...result.warnings, update.message] } : result) };
    }
    return operation;
}

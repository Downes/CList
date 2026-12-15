/// <reference path="../core/clist-types.js" />
// Discovery metadata only. No searches, credentials, accounts or fake handlers.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
/** @returns {CListSearchProviderCatalog} */
function createSearchProviderCatalog() {
    const entries = new Map();
    return Object.freeze({
        /** @param {CListSearchProviderDescriptor} value */
        register(value) {
            if (!value || !['key','group','label'].every(key => typeof value[key] === 'string' && value[key].trim())
                || (value.partialSearch !== undefined && typeof value.partialSearch !== 'boolean')
                || (value.partialSearch === true && (value.requiresLogin || value.requiresAccount))
                || typeof value.requiresLogin !== 'boolean' || typeof value.requiresAccount !== 'boolean'
                || (value.icon !== undefined && typeof value.icon !== 'string')
                || (value.logoSrc !== undefined && typeof value.logoSrc !== 'string')) throw new Error('Invalid search provider metadata.');
            if (entries.has(value.key)) throw new Error('Duplicate search provider: ' + value.key);
            const entry = Object.freeze({key:value.key,group:value.group,label:value.label,
                ...(value.icon !== undefined ? {icon:value.icon} : {}), ...(value.logoSrc !== undefined ? {logoSrc:value.logoSrc} : {}),
                requiresLogin:value.requiresLogin,requiresAccount:value.requiresAccount,
                ...(value.partialSearch !== undefined ? {partialSearch:value.partialSearch} : {})});
            entries.set(entry.key, entry); return entry;
        },
        get(key) { return entries.get(key) || null; },
        list() { return [...entries.values()]; },
    });
}
window.CList.searchProviders = createSearchProviderCatalog();
for (const entry of [
    {key:'google',group:'search-google',label:'Google',logoSrc:'assets/icons/google.svg',requiresLogin:true,requiresAccount:true},
    {key:'duckduckgo',partialSearch:true,group:'search-duckduckgo',label:'DuckDuckGo',logoSrc:'assets/icons/duckduckgo.svg',requiresLogin:false,requiresAccount:false},
    {key:'commons',partialSearch:true,group:'search-commons',label:'Wikimedia Commons',icon:'image',requiresLogin:false,requiresAccount:false},
    {key:'oasis',partialSearch:true,group:'search-oasis',label:'OASIS OERs',icon:'school',requiresLogin:false,requiresAccount:false},
    {key:'openalex',partialSearch:true,group:'search-openalex',label:'OpenAlex',icon:'auto_stories',requiresLogin:false,requiresAccount:false},
]) window.CList.searchProviders.register(entry);
function findProviderCandidates() {
    const readers = window.CList.readers || {}, catalogue = window.CList.searchProviders;
    return [...new Set([...Object.keys(readers), ...catalogue.list().map(entry => entry.key)])].flatMap(key => {
        const handler = readers[key], metadata = catalogue.get(key);
        if (handler && typeof handler.search !== 'function') return [];
        const presentation = handler || metadata;
        return presentation && window.CList.ui.isHandlerVisible(presentation)
            ? [{key,label:presentation.label || key,icon:presentation.icon,logoSrc:presentation.logoSrc}] : [];
    });
}

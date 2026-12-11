// Guest/editor entry point. The shared startup loader owns delivery and retries.
function captureEtherpadEntry() {
    const C = window.CList, store = C.config.flaskSiteUrl;
    const username = C.state.username, epoch = C.state.authEpoch;
    const token = getSiteSpecificCookie(store, C.keys.ACCESS_TOKEN);
    return () => store === C.config.flaskSiteUrl && username === C.state.username
        && epoch === C.state.authEpoch && token === getSiteSpecificCookie(store, C.keys.ACCESS_TOKEN);
}
async function ensureEtherpadEntry(current) {
    if (!current()) return false;
    if (window.CList.startup?.ensureGroups && !await window.CList.startup.ensureGroups(['etherpad'], current)) return false;
    if (!current()) return false;
    if (typeof mountEtherpadConnection !== 'function') throw new Error('Etherpad could not be loaded. Reload and try again.');
    return true;
}
editorHandlers.etherpad = {
    label: 'Etherpad', icon: 'group', contentTypes: ['text/html', 'text/plain'], requiresAccount: true,
    isActive: () => false,
    async initialize(account) {
        const current = captureEtherpadEntry(), serviceUse = account ? window.CList.serviceAccess?.capture('Etherpad') : null;

        serviceUse?.assert();
        if (!await ensureEtherpadEntry(() => current() && serviceUse?.current() !== false)) return false;
        return mountEtherpadConnection(account);
    },
    getContent: () => etherpadDocuments().read('html'),
    loadContent: (content, itemId) => etherpadDocuments().append(content, itemId),
};
let _etherpadEntryOpening = 0;
async function showPadShare(link) {
    const intent = ++_etherpadEntryOpening, source = captureEtherpadEntry();

    const editor = typeof currentEditor === 'undefined' ? null : currentEditor;
    const current = () => intent === _etherpadEntryOpening && source()
        && (typeof currentEditor === 'undefined' || currentEditor === editor);
    try {

        if (!await ensureEtherpadEntry(current)) return false;
        return await openLoadedEtherpadShare(link);
    } catch (error) {
        console.error('[Etherpad opening]', error);
        if (current()) showErrorModal(error.message, { title: 'Etherpad session failed' });
        return false;
    }
}

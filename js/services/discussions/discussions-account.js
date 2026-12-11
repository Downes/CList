/// <reference path="../../core/clist-types.js" />

// Account schema — lets users configure a custom discussions/room-listing server via kvstore
window.CList.schemas = window.CList.schemas || {}
window.CList.schemas['Discussions'] = {
    type: 'Discussions',
    instanceFromKey: true,
    kvKey: { label: 'Room directory URL', placeholder: 'https://discussions.mooc.ca' },
    fields: [
        { key: 'title',       label: 'Server name', editable: true, inputType: 'text', placeholder: 'My room directory', default: '' },
        { key: 'permissions', label: 'Permissions', editable: true, inputType: 'text', placeholder: 'd',                     default: 'd' },
    ]
}

// --- Account config: resolve room-listing server URL from kvstore ---
async function getDiscussionsUrl() {
    try {
        const accts = (Array.isArray(window.CList.accounts) && window.CList.accounts.length)
            ? window.CList.accounts
            : await getAccounts(window.CList.config.flaskSiteUrl)
        const found = findAccountByType('Discussions', { accounts: accts })
        if (found && found.parsedValue.instance) return found.parsedValue.instance
    } catch (e) {
        console.warn('Could not look up Discussions account, using default server:', e)
    }
    return window.CList.defaults.DISCUSSIONS
}

// Private ownership fingerprint; never publish this credential-bearing value in UI state.
function discussionsAccountSource() {
    const C=window.CList,url=C.config.flaskSiteUrl;
    return JSON.stringify([url,C.state.username,C.state.authEpoch||0,
        getSiteSpecificCookie(url,C.keys.USERNAME),getSiteSpecificCookie(url,C.keys.ACCESS_TOKEN),
        C.defaults.DISCUSSIONS,C.accounts||[]]);
}
// Resolving storage cannot recapture another session's token or selected directory.
/** @param {function():boolean} [owner]
 * @returns {Promise<{url:string,token:(string|null|undefined),current:function():boolean}|null>} */
async function captureDiscussionsRequest(owner=()=>true) {
    const C=window.CList,source=discussionsAccountSource(),store=C.config.flaskSiteUrl;
    const token=getSiteSpecificCookie(store,C.keys.ACCESS_TOKEN);
    const current=()=>window.CList===C&&owner()&&discussionsAccountSource()===source;
    if(!current())return null;
    const directory=await getDiscussionsUrl();
    return current()?{url:directory+'/api/discussions',token,current}:null;
}

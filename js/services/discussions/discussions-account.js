/// <reference path="../../core/clist-types.js" />

// Account schema — lets users configure a custom discussions/room-listing server via kvstore
window.CList.schemas = window.CList.schemas || {}
window.CList.schemas['Discussions'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your Discussions account",
                "text": "Choose the room-directory server. Open its site to check registration or invitation requirements. CList-compatible deployments may use your existing identity; there is no universal signup page for all directories.",
                "links": [
                    {
                        "label": "Open room directory",
                        "path": ""
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Return to Account and enter the same room-directory URL, choose a server name, retain the directory permission and save. Use Chat to create or join rooms. Joining a listed discussion advertises your transport PeerID to directory users (publicly for public rooms); sharing your public CList identity is a separate choice. Obtain any required access from the directory operator; this account form does not create a remote login.",
                "links": [
                    {
                        "label": "Open directory access information",
                        "path": ""
                    }
                ]
            },
            "instance": {
                "label": "Instance or server URL",
                "placeholder": "https://your-server.example",
                "suggestions": []
            }
        },
        fields: [
            {"label": "Room directory URL", "text": "The HTTPS server URL of the live-chat room directory. Use only a directory operator you trust with your CList account token."},
            {"label": "Server name", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new Discussions settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this Discussions account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New Discussions Account", "text": "Create another Discussions account while keeping this form available."},
        ],
    },
    type: 'Discussions',
    instanceFromKey: true,
    keyIsOrigin: true, // the key is the service's plain https origin, so a suggested service can fill it
    kvKey: { label: 'Room directory URL', placeholder: 'https://discussions.example.org' },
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

// Validate the locally configured URL again at every authenticated dispatch.
// Preserve HTTPS deployments under a base path; never silently upgrade HTTP,
// follow redirects, or fall back to a different server for an invalid URL.
function discussionsHttpsUrl(value) {
    const invalid = () => new Error('Discussions requires a valid HTTPS URL without credentials, query or fragment. Check Manage Accounts.');
    if (typeof value !== 'string' || !/^https:\/\/[^/]+/i.test(value) || /[\s\\?#]/.test(value)) throw invalid();
    let url;
    try { url = new URL(value); } catch { throw invalid(); }
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) throw invalid();
    return url.href;
}

function fetchDiscussionsAuthenticated(url, init, send) {
    return send(discussionsHttpsUrl(url), {...init, redirect:'error', credentials:'omit',
        referrerPolicy:'no-referrer', cache:'no-store'});
}

window.CList.accountHooks ||= {};
window.CList.accountHooks.Discussions = {
    prepareSave(data) { discussionsHttpsUrl(data.instance); return data; }
};

// Private ownership fingerprint; never publish this credential-bearing value in UI state.
function discussionsAccountSource() {
    const C=window.CList,url=C.config.flaskSiteUrl;
    return JSON.stringify([url,C.state.username,C.state.authEpoch||0,
        getSiteSpecificCookie(url,C.keys.USERNAME),getSiteSpecificCookie(url,C.keys.ACCESS_TOKEN),
        C.defaults.DISCUSSIONS,C.defaults.DISCUSSIONS_PARTICIPANT_LEASES,C.accounts||[]]);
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
    if(!current())return null;
    const base=discussionsHttpsUrl(directory).replace(/\/+$/, '');
    return {url:base+'/api/discussions'+(C.defaults.DISCUSSIONS_PARTICIPANT_LEASES===true?'/p2p':''),token,current};
}

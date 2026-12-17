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
                "text": "Return to Account and enter the same room-directory URL, choose a server name, retain the directory permission and save. Use Chat to create or join rooms. Obtain any required access from the directory operator; this account form does not create a remote login.",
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
                "suggestions": [
                    {
                        "label": "https://discussions.mooc.ca",
                        "value": "https://discussions.mooc.ca"
                    }
                ]
            }
        },
        fields: [
            {"label": "Room directory URL", "text": "The server URL of the live-chat room directory."},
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

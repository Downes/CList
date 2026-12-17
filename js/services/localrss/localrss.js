/// <reference path="../../core/clist-types.js" />
//  localrss.js  -  LocalRSS personal-database reader for CList
//  Part of CList, the next generation of learning and connecting with your community
//
//  Version 0.1 created by Stephen Downes on October 31, 2026
//
//  Copyright Stephen Downes 2026, downes.ca
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.
//
//  Reads a single (serviceUrl, database) pair against a LocalRSS instance's own
//  /api/items, /api/mark_read, /api/toggle_bookmark routes -- no local storage,
//  the server is the store. One CList account = one LocalRSS database (see
//  /srv/apps/localrss_reader/CLAUDE.md, "Architecture: Global Harvest Store").

// ---- Account schema ----

window.CList.schemas = window.CList.schemas || {};
window.CList.accountHooks = window.CList.accountHooks || {};
window.CList.accountHooks.LOCALRSS = {
    /** @param {CListAccountFormContext} context */
    decorateForm(context) {
        if (context.mode === 'create') context.container.appendChild(_localrssBuildAccountOpmlSection(context.root));
    },
};

window.CList.schemas['LOCALRSS'] = {
    accountHelp: {
        onboarding: {
            "instance": {"label": "Instance or server URL", "placeholder": "https://your-server.example", "suggestions": []},
            "create": {
                "label": "1. Create or access your LOCALRSS account",
                "text": "Choose a LocalRSS service. Open it to check available databases and access rules, or use the bundled local service if installed. Remote deployments may require an existing login or operator provisioning rather than public signup.",
                "links": [
                    {
                        "label": "Open LocalRSS service",
                        "path": ""
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Obtain the LocalRSS service URL and database name from its operator or your local installation. In Account enter those values, a title and read permission, then save. This form does not create a remote login or database; use the service’s own setup tools when required.",
                "links": [
                    {
                        "label": "Open service/database information",
                        "path": ""
                    }
                ]
            }
        },
        fields: [
            {"label": "Account Name", "text": "The saved name of this LocalRSS feed account."},
            {"label": "Title", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
            {"label": "LocalRSS Service URL", "text": "The LocalRSS service endpoint hosting this feed collection."},
            {"label": "Database", "text": "The LocalRSS database used for this feed account."},
            {"label": "Has audio episodes", "text": "A derived indicator that the feed account mainly contains audio episodes; CList manages this value."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new LOCALRSS settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this LOCALRSS account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New LOCALRSS Account", "text": "Create another LOCALRSS account while keeping this form available."},
        ],
    },
    type: 'LOCALRSS',
    instanceFromKey: true,
    kvKey: { label: 'Account Name', placeholder: 'My Feeds' },
    fields: [
        { key: 'title',       label: 'Title',               editable: true, inputType: 'text', placeholder: 'My Feeds',                   default: '' },
        { key: 'permissions', label: 'Permissions',         editable: true, inputType: 'text', placeholder: 'r',                           default: 'r' },
        { key: 'serviceUrl',  label: 'LocalRSS Service URL', editable: true, inputType: 'text', placeholder: window.CList.defaults.LOCALRSS, default: window.CList.defaults.LOCALRSS },
        { key: 'database',    label: 'Database',            editable: true, inputType: 'text', placeholder: 'rss',                         default: 'rss' },
        { key: 'collectionItems', inputType: 'hidden', default: '' },
        { key: 'collectionId', inputType: 'hidden', default: '' },
        // Set automatically from the database-wide audio-majority test -- see
        // syncLocalrssReaderAudio() -- never user-edited. Drives the podcast
        // icon in the sidebar account list (accountIcon() in reader.js/kvstore.js).
        { key: 'hasAudio',    label: 'Has audio episodes',  editable: false, inputType: 'text', placeholder: '',                            default: false },
    ]
};

// ---- Reader handler ----

(function () {
    window.CList.readers = window.CList.readers || {};
    window.CList.readers['LOCALRSS'] = {
        name: 'LOCALRSS', display: 'LocalRSS', icon: 'rss_feed',
        description: 'Read a personal LocalRSS database',
        type: 'feed',
        supportsRequestContext: true,
        uiActions: ['Options'],
        initialize: async (accountData, context) => initializeLocalrss(accountData, context),
        editCollection: async (key, account) => {
            const serviceUse = window.CList.serviceAccess?.capture('LOCALRSS');
            serviceUse?.assert();
            const resolved = { ...account };
            await _localrssResolveServiceUrl(resolved);
            serviceUse?.assert();
            await openPublicFeedCollection(key, account, resolved._effectiveServiceUrl, () => serviceUse?.assert());
        },
        saveCollection: (request, session) => savePublicFeedCollection(request.feedAccount,
            request.name, request.items, request.identity.id, session.token, session.encKey),
        feedFunctions: {
            'Unread':     context => loadLocalrssView(context, { filter: 'unread', kind: 'items' }),
            'All':        context => loadLocalrssView(context, { filter: 'all', kind: 'items' }),
            'Bookmarked': context => loadLocalrssView(context, { filter: 'bookmarked', kind: 'items' }),
            'Feeds':      context => loadLocalrssView(context, { kind: 'feeds' }),
            'Refresh':    context => loadLocalrssView(context),
            'Options':    context => localrssOptionsOverlay(context),
        },
        onFeedClick:   null,
        onAuthorClick: null,
        statusActions: () => '',
        bindRow: (item,row,context) => bindLocalrssRow(item,row,context),
    };

    // Pseudo-service used only as the item.service tag for rows in the "Feeds" list
    // view (a feed's own title/url/description, not its entries) -- never a
    // switchable account type (no schema, no initialize/feedFunctions). Needs its
    // own entry rather than reusing 'LOCALRSS' because makeListing() resolves
    // statusActions by service, and LOCALRSS's own statusActions wires Mark-read/
    // Bookmark to item.entryId -- an entry id. Reusing it here would send a feed's
    // numeric id to the entry-toggle endpoints.
    window.CList.readers['LOCALRSS_FEED'] = {
        name: 'LOCALRSS_FEED', display: 'LocalRSS Feeds', icon: 'rss_feed',
        description: 'A single feed (not its entries) in a LocalRSS database feed list',
        type: 'feed',
        initialize: null,
        feedFunctions: null,
        onFeedClick:   null,
        onAuthorClick: null,
        statusActions: () => '',
        bindRow: (item,row,context) => bindLocalrssFeedRow(item,row,context),
    };
})();

// ---- Module state ----

let localrssCurrentAccount = null;
let localrssFilter = 'unread';
let localrssOffset = 0;
const LOCALRSS_PAGE_SIZE = 50;

function localrssReportLoadError(e) {
    console.error(e);
    showErrorModal('Could not load LocalRSS items: ' + e.message, { title: 'LocalRSS error' });
}

// ---- Auth / request helpers ----
// A kvstore-issued bearer token plus the issuing instance, verified locally by the server.

// ---- Local-first / remote-fallback resolution ----
// LocalRSS is meant to run on the user's own machine. Every account probes the
// conventional local port first, regardless of its configured serviceUrl -- if
// something answers there, it's used for this session in place of serviceUrl.
// Resolved once per account activation (initializeLocalrss), not re-probed on
// every request; _localrssReconnect() re-probes on demand since local
// availability can change mid-session (e.g. the user starts/stops their own
// LocalRSS container after CList is already open).
const LOCALRSS_LOCAL_URL = 'http://localhost:8787';
const LOCALRSS_PROBE_TIMEOUT_MS = 1500;

async function _localrssProbeLocal() {
    window.CList.serviceAccess?.capture('LOCALRSS').assert();
    try {
        // Any HTTP response -- even a 401 from the unauthenticated probe request --
        // means a LocalRSS instance is listening and answering. Only a network
        // error or timeout (fetch throws) means "not there".
        await fetch(`${LOCALRSS_LOCAL_URL}/api/config`, { signal: AbortSignal.timeout(LOCALRSS_PROBE_TIMEOUT_MS) });
        return true;
    } catch (err) {
        return false;
    }
}

// base64url-encodes an origin for the launcher's generic proxy path
// (/proxy/<encoded-origin>/...) -- must match _decode_proxy_origin in launcher.py.
function _localrssProxyEncodeOrigin(origin) {
    return base64UrlEncode(origin);
}

async function _localrssResolveServiceUrl(accountData) {
    const serviceUse = window.CList.serviceAccess?.capture('LOCALRSS');
    serviceUse?.assert();
    const usingLocal = await _localrssProbeLocal();
    serviceUse?.assert();
    if (usingLocal) {
        accountData._effectiveServiceUrl = LOCALRSS_LOCAL_URL;
    } else if (window._launcherConfig && window._launcherConfig.proxyBase && accountData.serviceUrl) {
        // Running under the desktop launcher and falling back to a remote instance:
        // route through the launcher's local proxy so the browser's same-origin
        // request bypasses CORS, while the launcher forwards it to the real
        // serviceUrl server-side. Works for any remote LocalRSS the user has
        // configured, not just a built-in default.
        const encoded = _localrssProxyEncodeOrigin(accountData.serviceUrl.replace(/\/$/, ''));
        accountData._effectiveServiceUrl = `${window._launcherConfig.proxyBase}/${encoded}`;
    } else {
        accountData._effectiveServiceUrl = accountData.serviceUrl;
    }
    accountData._usingLocal = usingLocal;
}

// Manual re-probe + reload, for when local availability changes mid-session.
async function _localrssReconnect() {
    return reloadReader('LOCALRSS', context => loadLocalrssView(context, { reconnect: true }));
}

function _localrssConnectionStatusText(accountData) {
    if (accountData._usingLocal) return `Connected to local instance (${LOCALRSS_LOCAL_URL})`;
    const viaProxy = accountData._effectiveServiceUrl
        && accountData._effectiveServiceUrl !== accountData.serviceUrl;
    const target = accountData.serviceUrl || '(no service URL)';
    return viaProxy ? `Connected to ${target} (via launcher proxy)` : `Connected to ${target}`;
}

function _localrssPlainText(html) {
    const d = document.createElement('div');
    d.innerHTML = html || '';
    return d.textContent || '';
}

// Shared LocalRSS panel helpers.
function _localrssSectionHeading(text) {
    const h = document.createElement('h4');
    h.textContent = text;
    return h;
}

function _localrssConfirm(message, title, onConfirm) {
    const msg = document.createElement('p');
    msg.textContent = message;

    buildDialogModal(title, msg, [
        { label: 'OK', onClick: (close) => { close(); onConfirm(); } },
        { label: 'Cancel', secondary: true, onClick: (close) => close() }
    ]);
}

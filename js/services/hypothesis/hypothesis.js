/// <reference path="../../core/clist-types.js" />
//  hypothesis.js  -  Hypothes.is annotation account type for CList
//  Part of CList, the next generation of learning and connecting with your community
//
//  Copyright Stephen Downes 2025, downes.ca
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.

window.CList.schemas = window.CList.schemas || {};
window.CList.accountHooks = window.CList.accountHooks || {};
window.CList.accountHooks.Hypothesis = {
    /**
     * Verify the claimed username against the API key without form access.
     * @param {CListAccountData} data
     * @returns {Promise<CListAccountData>}
     */
    async prepareSave(data) {
        const serviceUse = window.CList.serviceAccess?.capture('Hypothesis');
        serviceUse?.assert(); data = structuredClone(data);
        if (!data.apiKey) throw new Error('Hypothes.is account requires an API key.');
        if (!data.username) throw new Error('Hypothes.is account requires a username.');
        const apiBase = data.instance?.includes('hypothes.is')
            ? 'https://api.hypothes.is/api'
            : (data.instance || 'https://hypothes.is').replace(/\/$/, '') + '/api';
        const response = await fetch(`${apiBase}/profile`, {
            headers: { Accept: 'application/json', Authorization: `Bearer ${data.apiKey}` },
        });
        if (!response.ok) throw new Error(`Hypothes.is rejected the API key (HTTP ${response.status}). Check your token and try again.`);
        const profile = await response.json(); serviceUse?.assert();
        const returnedUser = (profile.userid || '').match(/^acct:([^@]+)@/)?.[1] || '';
        const enteredUser = data.username.split('@')[0];
        if (returnedUser.toLowerCase() !== enteredUser.toLowerCase()) {
            throw new Error(`Username mismatch: API key belongs to "${returnedUser}", not "${enteredUser}". Correct the username and try again.`);
        }
        return { ...data, username: returnedUser };
    },
};
window.CList.schemas['Hypothesis'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your Hypothesis account",
                "text": "Choose the Hypothesis server. Create an account on its signup page and complete its email verification. Private deployments may require an invitation.",
                "links": [
                    {
                        "label": "Create a Hypothesis account",
                        "path": "/signup"
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Sign in and open the server’s Developer account page to generate or copy an API token. In Account enter the same server URL, username and API Key, give it a title, retain the desired permissions and save.",
                "links": [
                    {
                        "label": "Open Developer account page",
                        "path": "/account/developer"
                    }
                ]
            },
            "instance": {
                "label": "Instance or server URL",
                "placeholder": "https://your-server.example",
                "suggestions": [
                    {
                        "label": "https://hypothes.is",
                        "value": "https://hypothes.is"
                    }
                ]
            }
        },
        fields: [
            {"label": "Server", "text": "The Hypothes.is server used by this account."},
            {"label": "Title", "text": "The name shown for this account in CList menus."},
            {"label": "Username", "text": "Your username on this service."},
            {"label": "API Key", "text": "The Hypothesis credential used for API requests. Keep it private; use the eye control to reveal hidden text."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
            {"label": "Make public", "text": "Include this account as an Also Known As link in your public DID document. This does not publish its credentials."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new Hypothesis settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this Hypothesis account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New Hypothesis Account", "text": "Create another Hypothesis account while keeping this form available."},
        ],
    },
    type: 'Hypothesis',
    instanceFromKey: true,
    kvKey: { label: 'Server', placeholder: 'https://hypothes.is', default: 'https://hypothes.is' },
    fields: [
        { key: 'title',       label: 'Title',       editable: true, inputType: 'text', placeholder: 'Hypothes.is',              default: 'Hypothes.is' },
        { key: 'username',    label: 'Username',    editable: true, inputType: 'text', placeholder: 'Your Hypothes.is username', default: '' },
        { key: 'apiKey',      label: 'API Key',     editable: true, inputType: 'text', placeholder: 'Your personal API token',   default: '' },
        { key: 'permissions', label: 'Permissions', editable: true, inputType: 'text', placeholder: 'rw',                       default: 'rw' },
    ]
};

// ── Translation ────────────────────────────────────────────────────────────────

// Convert a Hypothes.is API row to the W3C annotation shape CList's render
// functions expect. creator.id is set to the acct: URI here; hypothesisFetch
// replaces it with the DID when the mapping is known.
function _hypothesisToW3c(row) {
    const user = row.user || '';
    const nameMatch = user.match(/^acct:([^@]+)@/);
    const displayName = nameMatch ? nameMatch[1] : user;

    return {
        '@context': 'http://www.w3.org/ns/anno.jsonld',
        id:         row.links?.html || `https://hypothes.is/a/${row.id}`,
        type:       'Annotation',
        motivation: (row.references && row.references.length) ? 'replying' : 'commenting',
        creator: {
            id:   user,
            type: 'Person',
            name: displayName,
        },
        created:  row.created || null,
        modified: row.updated || null,
        body: {
            type:   'TextualBody',
            value:  row.text || '',
            format: 'text/markdown',
        },
        target: {
            source:   row.uri || row.target?.[0]?.source || '',
            selector: row.target?.[0]?.selector || null,
        },
        tag: Array.isArray(row.tags) ? row.tags : [],
    };
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function _hypothesisApiBase(server) {
    try {
        const url = new URL(server);
        if (url.hostname === 'hypothes.is') return 'https://api.hypothes.is/api';
        return server.replace(/\/$/, '') + '/api';
    } catch {
        return 'https://api.hypothes.is/api';
    }
}

function _hypothesisHeaders(acct) {
    const h = { Accept: 'application/json' };
    if (acct.apiKey) h['Authorization'] = `Bearer ${acct.apiKey}`;
    return h;
}

// Collect acct: URIs to query for a given account: own username + followed users
// whose DID documents advertise a Hypothes.is AnnotationService entry.
// Returns a Map<acctUri, did> so callers can replace acct: creator IDs with DIDs.
async function _hypothesisCollectUsers(acct, assertCurrent = () => {}) {
    const serviceUse = window.CList.serviceAccess?.capture('Hypothesis');
    const assert = () => { serviceUse?.assert(); assertCurrent(); }; assert();
    const host    = new URL(acct.instance).hostname;
    const userMap = new Map(); // acct:URI → DID ('' if own DID can't be determined)

    if (acct.username) {
        const safeUser = acct.username.split('@')[0];  // strip accidental @host suffix
        const acctUri = `acct:${safeUser}@${host}`;
        let ownerDid;
        if (acct._did) {
            // Federated pseudo-account — the DID was stored when the pseudo-account was created
            ownerDid = acct._did;
        } else {
            // Configured own account — derive from logged-in user's kvstore identity
            const myDomain = (typeof window.CList.config.flaskSiteUrl !== 'undefined' && window.CList.config.flaskSiteUrl)
                ? window.CList.config.flaskSiteUrl.replace(/^https?:\/\//, '') : '';
            const myUser = window.CList.state.username || '';
            ownerDid = myDomain && myUser ? `did:web:${myDomain}:users:${myUser}` : '';
        }
        userMap.set(acctUri, ownerDid);
    }

    if (acct.apiKey && typeof window._getFollowedDids === 'function') {
        const followedDids = await window._getFollowedDids(); assert();
        await Promise.all([...followedDids].map(async did => {
            try {
                const m = did.match(/^did:web:([^:]+):users:(.+)$/);
                if (!m) return;
                assert();
                const resp = await fetch(`https://${m[1]}/users/${m[2]}/did.json`,
                    { headers: { Accept: 'application/json' } });
                if (!resp.ok) return;
                const doc = await resp.json(); assert();
                (doc.service || [])
                    .filter(s => s.type === 'AnnotationService' &&
                                 s.serviceEndpoint &&
                                 s.serviceEndpoint.includes('hypothes.is'))
                    .forEach(s => {
                        const m2 = s.serviceEndpoint.match(/\/users\/([^/]+)$/);
                        if (m2) userMap.set(`acct:${m2[1]}@${host}`, did);
                    });
            } catch (e) {
                if (e.code === 'ServiceUseExpired') throw e;
                console.error('[hypothesis] DID doc fetch failed for', did, e);
            }
        }));
    }
    assert(); return userMap;
}

// ── Read ───────────────────────────────────────────────────────────────────────

// Fetch annotations for a URL from a Hypothesis account. Queries for the
// logged-in user's own annotations plus annotations from followed users whose
// DID documents advertise a Hypothes.is AnnotationService entry.
window.hypothesisFetch = async function(acct, url) {
    const serviceUse = window.CList.serviceAccess?.capture('Hypothesis');
    serviceUse?.assert(); acct = structuredClone(acct);
    const apiBase = _hypothesisApiBase(acct.instance);
    const host    = new URL(acct.instance).hostname;
    const userMap = await _hypothesisCollectUsers(acct, () => serviceUse?.assert());
    serviceUse?.assert();

    if (!userMap.size) return [];

    const headers = _hypothesisHeaders(acct);

    const rows = [];
    await Promise.all([...userMap.keys()].map(async user => {
        try {
            const params = new URLSearchParams({ uri: url, user, limit: 50 });
            serviceUse?.assert();
            const resp = await fetch(`${apiBase}/search?${params}`, { headers });
            serviceUse?.assert();
            if (resp.ok) {
                const data = await resp.json(); serviceUse?.assert();
                rows.push(...(data.rows || []));
            } else {
                console.error('[hypothesis] search returned', resp.status, 'for', user);
                showErrorModal(`Hypothes.is: could not load annotations (HTTP ${resp.status}) — check your API key under Accounts.`, { title: 'Could Not Load Annotations' });
            }
        } catch (e) {
            if (e.code === 'ServiceUseExpired') throw e;
            console.error('[hypothesis] search error for', user, e);
        }
    }));

    // Deduplicate (same annotation could appear from multiple followed users)
    serviceUse?.assert();
    const seen = new Set();
    return rows
        .filter(r => { if (seen.has(r.id)) return false; seen.add(r.id); return true; })
        .map(row => {
            const anno = _hypothesisToW3c(row);
            // Replace acct: creator with the DID so downstream display and follow logic
            // treats Hypothesis annotations the same as native W3C annotations.
            const did = userMap.get(row.user || '');
            if (did) {
                anno._sourceCreatorId = anno.creator.id;  // keep acct: URI for hover
                anno.creator.id       = did;
                anno.creator.name     = did.replace(/^did:web:[^:]+:users:/, '');
            }
            // Tag the source service so the display can show "hypothes.is" even after
            // the creator.id has been replaced with a DID.
            anno._sourceService = host;
            return anno;
        });
};

// ── Batch check ────────────────────────────────────────────────────────────────

// Check a list of URLs for annotation counts across own + followed users.
// Uses limit=1 per request (existence check only). Returns { url: totalCount }.
window.hypothesisBatchCheck = async function(acct, urls) {
    const serviceUse = window.CList.serviceAccess?.capture('Hypothesis');
    serviceUse?.assert(); acct = structuredClone(acct);
    const apiBase = _hypothesisApiBase(acct.instance);
    const userMap = await _hypothesisCollectUsers(acct, () => serviceUse?.assert());
    serviceUse?.assert();
    if (!userMap.size || !urls.length) return {};

    const headers = _hypothesisHeaders(acct);

    const counts = {};
    await Promise.all(urls.flatMap(url =>
        [...userMap.keys()].map(async user => {
            try {
                const params = new URLSearchParams({ uri: url, user, limit: 1 });
                serviceUse?.assert();
                const resp = await fetch(`${apiBase}/search?${params}`, { headers });
                serviceUse?.assert();
                if (resp.ok) {
                    const data = await resp.json(); serviceUse?.assert();
                    if ((data.total || 0) > 0) counts[url] = (counts[url] || 0) + data.total;
                } else {
                    console.error('[hypothesis] batch check returned', resp.status, 'for', user, url);
                }
            } catch (e) {
                if (e.code === 'ServiceUseExpired') throw e;
                console.error('[hypothesis] batch check error for', url, user, e);
            }
        })
    ));
    serviceUse?.assert(); return counts;
};

// ── Feed ───────────────────────────────────────────────────────────────────────

// Fetch recent annotations by own + followed users without filtering by URL.
// Used by showAnnotationFeed. Returns W3C annotation objects.
window.hypothesisFeedFetch = async function(acct, since) {
    const serviceUse = window.CList.serviceAccess?.capture('Hypothesis');
    serviceUse?.assert(); acct = structuredClone(acct);
    const apiBase = _hypothesisApiBase(acct.instance);
    const host    = new URL(acct.instance).hostname;
    const userMap = await _hypothesisCollectUsers(acct, () => serviceUse?.assert());
    serviceUse?.assert();
    if (!userMap.size) return [];

    const headers = _hypothesisHeaders(acct);
    const rows    = [];

    await Promise.all([...userMap.keys()].map(async user => {
        try {
            const params = new URLSearchParams({ user, limit: 50, sort: 'created', order: 'desc' });
            serviceUse?.assert();
            const resp   = await fetch(`${apiBase}/search?${params}`, { headers });
            serviceUse?.assert();
            if (resp.ok) {
                const items = (await resp.json()).rows || []; serviceUse?.assert();
                rows.push(...(since ? items.filter(r => r.created >= since) : items));
            } else {
                console.error('[hypothesis] feed fetch returned', resp.status, 'for', user);
            }
        } catch (e) {
            if (e.code === 'ServiceUseExpired') throw e;
            console.error('[hypothesis] feed fetch error for', user, e);
        }
    }));

    serviceUse?.assert();
    const seen = new Set();
    return rows
        .filter(r => { if (seen.has(r.id)) return false; seen.add(r.id); return true; })
        .map(row => {
            const anno = _hypothesisToW3c(row);
            const did  = userMap.get(row.user || '');
            if (did) {
                anno._sourceCreatorId = anno.creator.id;
                anno.creator.id       = did;
                anno.creator.name     = did.replace(/^did:web:[^:]+:users:/, '');
            }
            anno._sourceService = host;
            return anno;
        });
};

// ── Write ──────────────────────────────────────────────────────────────────────

// Post a new annotation to Hypothes.is. payload matches the CList annotation
// editor output: { target_url, body, tags, visibility }.
// Returns the created annotation translated to W3C shape, or throws on failure.
window.hypothesisCreate = async function(acct, payload) {
    const serviceUse = window.CList.serviceAccess?.capture('Hypothesis');
    serviceUse?.assert(); acct = structuredClone(acct);
    const apiBase = _hypothesisApiBase(acct.instance);
    const host     = new URL(acct.instance).hostname;
    const safeUser = acct.username.split('@')[0];  // strip accidental @host suffix
    const userUri  = `acct:${safeUser}@${host}`;

    const body = {
        uri:    payload.target_url,
        text:   payload.body || '',
        tags:   payload.tags || [],
        group:  '__world__',
        permissions: {
            read:   payload.visibility === 'private' ? [userUri] : ['group:__world__'],
            update: [userUri],
            delete: [userUri],
            admin:  [userUri],
        },
        target:     [{ source: payload.target_url }],
        // Hypothesis shows this as the annotated page's title in its own UI; without it the
        // target_url is shown instead. Comes from the CList-side title field (the Annotate
        // editor's own Title input, or a feed item's title) via target_selector, not window
        // title/document.title of this page.
        document:   payload.target_selector?.title ? { title: [payload.target_selector.title] } : {},
        references: [],
    };

    if (!acct.apiKey) throw new Error("No Hypothesis API key - check Account Settings.");
    let resp;
    try { resp = await fetch(`${apiBase}/annotations`, {
        method:  'POST',
        headers: {
            'Content-Type':  'application/json',
            'Accept':        'application/json',
            'Authorization': `Bearer ${acct.apiKey}`,
        },
        body: JSON.stringify(body),
    }); } catch (error) {
        throw Object.assign(new Error('Connection lost; check Hypothesis before retrying.'), { outcome: 'uncertain' });
    }

    if (!resp.ok) {
        const err = await resp.text().catch(() => resp.status);
        throw new Error(`Hypothesis POST failed: ${err}`);
    }

    const data = await resp.json().catch(() => null);
    return data && (data.id || data.links?.html) ? _hypothesisToW3c(data) : {};
};

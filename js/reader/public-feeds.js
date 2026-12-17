/// <reference path="../core/clist-types.js" />
//  public-feeds.js  -  public, no-login RSS collections served by localrss_reader
//  Part of CList, the next generation of learning and connecting with your community
//
//  Not to be confused with collections.js (personal, kvstore-backed saved items).
//  These are curated, server-side RSS collections (e.g. "News") that anyone can
//  read without an account — listed in the left pane for logged-out visitors.
//
//  Copyright Stephen Downes 2025, downes.ca
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.

(function () {
    window.CList.schemas = window.CList.schemas || {};
    window.CList.schemas.PublicFeed = {
    accountHelp: {
        onboarding: {
            "instance": {"label": "Instance or server URL", "placeholder": "https://your-server.example", "suggestions": []},
            "create": {
                "label": "1. Create or access your PublicFeed account",
                "text": "Choose the server hosting a public feed collection. Public reading normally does not require a new remote account; confirm that the collection is actually public.",
                "links": [
                    {
                        "label": "Open collection service",
                        "path": ""
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "From the service or its operator, obtain the collection service URL and collection identifier. In Account select or enter that collection, give it a title and save. This adds a CList connection to the collection; it does not register a remote user.",
                "links": [
                    {
                        "label": "Find public collections",
                        "path": ""
                    }
                ]
            }
        },
        fields: [
            {"label": "Account Name", "text": "The saved name of this public feed collection."},
            {"label": "Title", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
            {"label": "Collection Service URL", "text": "The LocalRSS service endpoint hosting this feed collection."},
            {"label": "Collection", "text": "The identifier of the public collection on the collection service."},
        ],
        create: [
            {"label": "Collection", "text": "Select or edit the feed collection using the collection controls."},
            {"label": "Add Account", "text": "Save the new PublicFeed settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this PublicFeed account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New PublicFeed Account", "text": "Create another PublicFeed account while keeping this form available."},
        ],
    },
        type: 'PublicFeed',
        instanceFromKey: true,
        kvKey: { label: 'Account Name', placeholder: 'Public collection' },
        fields: [
            { key: 'title', label: 'Title', editable: true, inputType: 'text', default: '' },
            { key: 'permissions', label: 'Permissions', editable: false, inputType: 'text', default: 'r' },
            { key: 'serviceUrl', label: 'Collection Service URL', editable: true, inputType: 'text', default: window.CList.defaults.LOCALRSS },
            { key: 'collectionSlug', label: 'Collection', editable: true, inputType: 'text', default: '' },
            { key: 'database', inputType: 'hidden', default: '' },
            { key: 'collectionItems', inputType: 'hidden', default: '' },
            { key: 'collectionId', inputType: 'hidden', default: '' },
        ],
    };
    window.CList.readers = window.CList.readers || {};
    window.CList.readers['PublicFeed'] = {
        name: 'PublicFeed', display: 'Feeds', icon: 'public',
        description: 'Read public, curated RSS collections',
        type: 'feed',
        supportsRequestContext: true,
        initialize: async (accountData, context) => {
            await loadPublicFeed(accountData.collectionSlug, accountData.title, accountData.serviceUrl, accountData.database, context);
        },
        feedFunctions: {},
        editCollection: async (key, account) => {
            const personal = await ensurePersonalPublicFeedAccount(key, account);
            await openPublicFeedCollection(key, personal);
        },
        saveCollection: (request, session) => savePublicFeedCollection(request.feedAccount,
            request.name, request.items, request.identity.id, session.token, session.encKey),
        onFeedClick: null,
        onAuthorClick: null,
        statusActions: () => '',
    };
})();

// Admin-configurable via defaults.js (see defaults.js, index.html) -- the
// server admin can point logged-out visitors' public collections at a
// different LocalRSS instance without editing this file.
const PUBLIC_FEEDS_BASE_URL = window.CList.defaults.LOCALRSS;

// Companion service repositories documented in README.md.
const PUBLIC_CHANGELOG_FEEDS = [
    { slug: 'clist-changelog', title: 'CList Changelog', repo: 'CList', summary: 'Changes to CList, the browser application for reading, writing, publishing, and collaboration.' },
    { slug: 'localrss-changelog', title: 'LocalRSS Changelog', repo: 'localrss_reader', summary: 'Changes to LocalRSS, the feed harvesting service and RSS collection reader.' },
    { slug: 'proxyp-changelog', title: 'proxyp Changelog', repo: 'proxyp', summary: 'Changes to proxyp, the cross-domain HTTP relay used by CList.' },
    { slug: 'kvstore-changelog', title: 'kvstore Changelog', repo: 'kvstore', summary: 'Changes to kvstore, the credential storage and identity service used by CList.' },
    { slug: 'discussions-changelog', title: 'Discussions Changelog', repo: 'Discussions', summary: 'Changes to Discussions, the peer discovery and signaling service for CList chat.' },
    { slug: 'collab-changelog', title: 'collab Changelog', repo: 'collab', summary: 'Changes to collab, the collaborative editing service for rich text and LaTeX.' },
    { slug: 'latex-compile-changelog', title: 'latex_compile Changelog', repo: 'latex_compile', summary: 'Changes to latex_compile, the service that compiles LaTeX documents into PDF.' },
    { slug: 'opml2json-changelog', title: 'opml2json Changelog', repo: 'opml2json', summary: 'Changes to opml2json, the OPML parsing and feed aggregation service.' },
].map(feed => ({ ...feed, author_name: 'Stephen Downes', url: `https://github.com/Downes/${feed.repo}`, feed: `https://github.com/Downes/${feed.repo}/commits.atom` }));

// Fill older collection entries too, without adding back removed feeds or
// replacing the user's entry order and descriptions.
function publicChangelogCollectionItems(items) {
    return items.map(item => {
        const source = PUBLIC_CHANGELOG_FEEDS.find(feed => feed.feed === item.feed || feed.feed === item.url || feed.url === item.url);
        return source ? {
            ...item, url: !item.url || item.url === source.feed ? source.url : item.url,
            author_name: source.author_name,
            feed: item.feed || source.feed, summary: item.summary || source.summary,
        } : { ...item };
    });
}

// Shared captured descriptors/discovery for registration seeding and the compatibility helper.
function publicFeedSetupAccount(base, slug, title) {
    return {key:`public-feed:${base}:${slug}`,label:title,data:{type:'PublicFeed',title,permissions:'r',serviceUrl:base,collectionSlug:slug}};
}
async function discoverPublicFeedSetup(base, deps) {
    deps.assertCurrent();const response=await deps.fetch(`${base}/api/collections`);deps.assertCurrent();
    if(!response.ok)throw new Error(`Could not discover public collections (HTTP ${response.status})`);
    const collections=await response.json();deps.assertCurrent();
    if(!Array.isArray(collections))throw new Error('Unexpected public collections response');
    return collections.filter(collection=>collection&&typeof collection.slug==='string'&&collection.slug).map(collection=>publicFeedSetupAccount(base,collection.slug,typeof collection.title==='string'&&collection.title?collection.title:collection.slug));
}
// Existing standalone callers retain their Promise contract. Post-login setup uses explicit deps.
async function seedPublicFeedAccounts() {
    const encKey=await getEncKey(window.CList.config.flaskSiteUrl);
    if(!encKey)throw new Error('Encryption key not available');
    const existing=new Set((await window.CList.storage.kv.list()).map(account=>account.key));
    const add=async descriptor=>{
        if(existing.has(descriptor.key))return;
        const encrypted=await encryptWithKey(encKey,JSON.stringify(descriptor.data));
        await window.CList.storage.kv.add(descriptor.key,encrypted);existing.add(descriptor.key);
    };
    await add(publicFeedSetupAccount(PUBLIC_FEEDS_BASE_URL,'clist-changelog','CList Changelog'));
    for(const descriptor of await discoverPublicFeedSetup(PUBLIC_FEEDS_BASE_URL,{assertCurrent(){},fetch}))await add(descriptor);
}

function _publicFeedPlainText(html) {
    const d = document.createElement('div');
    d.innerHTML = html || '';
    return d.textContent || '';
}

// Common compatibility entry; implementation owns existing operations after handoff.
function callPublicFeedMembership(method, args, callerCurrent = () => true) {
    const C = window.CList;
    if (!callerCurrent()) return Promise.reject(Error('The feed collection request expired. Reopen it to continue.'));
    const ready = C.publicFeedMembership;
    if (typeof ready?.[method] === 'function') return ready[method].apply(ready, args);
    const captured = args.slice();
    if (method === 'save') { captured[0] = structuredClone(args[0]); captured[2] = structuredClone(args[2]); }
    else captured[1] = structuredClone(args[1]);
    const source = () => JSON.stringify([C.config?.flaskSiteUrl, C.state?.username, C.state?.authEpoch || 0,
        typeof readerSession === 'function' ? readerSession() : null, C.accounts || [], C.isLocalMode?.(),
        typeof currentEditor === 'undefined' ? 'texteditor' : currentEditor, typeof currentEditorAccount === 'undefined' ? null : currentEditorAccount,
        C.state?.editorSwitching?.id, C.state?.editorLoading?.id, window._launcherConfig?.proxyBase]);
    const original = source(), type = (method === 'save' ? captured[0] : captured[1])?.type;
    const access = type ? C.serviceAccess?.capture(type) : null;
    const current = () => window.CList === C && callerCurrent() && source() === original && (!access || access.current());
    const assert = () => { if (!current()) throw Error('The feed collection request expired. Reopen it to continue.'); access?.assert(); };
    return Promise.resolve().then(async () => {
        assert();
        if (!C.startup?.ensureGroups) throw Error('Feed collection editing could not be prepared. Try again.');
        if (!await C.startup.ensureGroups(['public-feed-membership'], current)) { assert(); throw Error('Feed collection editing could not be prepared. Try again.'); }
        assert();
        const handler = C.publicFeedMembership;
        if (typeof handler?.[method] !== 'function') throw Error('Feed collection editing could not be prepared. Try again.');
        return handler[method].apply(handler, captured);
    });
}
/** @param {string} key @param {CListAccountData} account */
async function ensurePersonalPublicFeedAccount(key, account, current) { return callPublicFeedMembership('ensure', [key, account], current); }
/** @param {string} key @param {CListAccountData} account */
async function openPublicFeedCollection(key, account, requestBase, assertOwner) {
    return callPublicFeedMembership('open', [key, account, requestBase, assertOwner], () => { assertOwner?.(); return true; });
}
/** @param {string} name @param {CListCollectionMember[]} items */
async function savePublicFeedCollection(binding, name, items, id, token, encKey) {
    return callPublicFeedMembership('save', [binding, name, items, id, token, encKey]);
}

window.CList.accountHooks = window.CList.accountHooks || {};
window.CList.accountHooks.PublicFeed = {
    /** @param {CListAccountFormContext} context */
    decorateForm(context) {
        if (context.mode !== 'edit') return;
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'btn btn-small';
        button.textContent = 'Edit Feed Collection';
        const status = document.createElement('div'); context.container.append(button, status);
        button.onclick = async () => {
            const C = window.CList, session = typeof readerSession === 'function' ? JSON.stringify(readerSession()) : null;
            const owned = () => window.CList === C && button.parentNode === context.container && context.container.isConnected !== false && context.root.isConnected !== false && (typeof readerSession !== 'function' || JSON.stringify(readerSession()) === session);
            if (!owned()) return;
            if (context.isDirty()) {
                showErrorModal('Save your account changes before editing feeds.', { title: 'Unsaved account changes' }); return;
            }
            revealEditorPane(); button.disabled = true; status.textContent = 'Preparing your feed collection.';
            try {
                const account = await ensurePersonalPublicFeedAccount(context.key, context.data, () => owned() && !context.isDirty());
                if (!owned() || context.isDirty()) return;
                Object.assign(context.data, account); context.updateAccount(account);
                context.root.querySelector('#databaseInput').value = account.database;
                await openPublicFeedCollection(context.key, account, undefined, () => { if (!owned()) throw Error('The account form expired.'); }); if (owned()) context.close();
            } catch (error) {
                console.error('Could not open feed editor:', error);
                if (!owned()) { showStatusMessage('An earlier feed collection request failed: ' + error.message); return; }
                status.innerHTML = '';
                showServiceError(status, 'Could not edit feeds', error.message);
            } finally { button.disabled = false; }
        };
    },
};

const _publicFeedLists = new WeakMap();
async function renderPublicFeedsList(container) {
    if (!container) return;
    const session = readerSession(), owner = {}; _publicFeedLists.set(container, owner);
    let wrap;
    const current = () => _publicFeedLists.get(container) === owner && container.isConnected !== false && wrap?.isConnected !== false
        && JSON.stringify(session) === JSON.stringify(readerSession());
    wrap = mountPublicFeedList(container);
    const add = (slug, title) => {
        appendPublicFeedChoice(wrap,title,() => { if (current()) return loadPublicFeed(slug,title); });
    };
    add('clist-changelog', 'CList Changelog');
    try {
        const response = await fetch(`${PUBLIC_FEEDS_BASE_URL}/api/collections`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const collections = await response.json(); if (!current()) return;
        for (const entry of Array.isArray(collections) ? collections : []) add(entry.slug,entry.title || entry.slug);
    } catch (error) { if (current()) { console.error('[public feeds]',error); showServiceError(container,'Could not load public feed collections',error.message); } }
}

// Preserve a captured reader request before code readiness; implementation owns transport.
async function loadPublicFeed(slug, title, serviceUrl = PUBLIC_FEEDS_BASE_URL, database = '', context = null) {
    context ||= captureReaderSurface('public');
    if (!context.isCurrent()) return;
    const C = window.CList;
    const current = () => window.CList === C && context.isCurrent();
    try {
        if (!C.publicFeedReading) {
            if (!C.startup?.ensureGroups) throw Error('Public-feed reading could not be prepared. Try again.');
            const partial=!database && C.startup.phase?.()==='guest-ready' && typeof isRegistered==='function' && !isRegistered() && !readerSession().token;
            if (!await C.startup.ensureGroups(partial?['navigation','public-feeds']:['public-feeds'], current, partial?{partial:true}:undefined) || !current()) return;
        }
        if (!current()) return;
        if (typeof C.publicFeedReading?.load !== 'function') throw Error('Public-feed reading could not be prepared. Try again.');
        if(C.startup?.phase?.()==='guest-ready' && typeof navigationController==='function')navigationController();
        window.performance?.mark?.('clist:publicFeedCodeReady');
        const result=await C.publicFeedReading.load(slug, title, serviceUrl, database, context);
        if(current())window.performance?.mark?.('clist:publicFeedSettled');
        return result;
    } catch (error) {
        if (current()) {
            console.error('Could not prepare public-feed reading:', error);
            context.commit(() => showServiceError('feed-container', 'Could not load feed', error.message));
        }
    }
}
window.renderPublicFeedsList = renderPublicFeedsList;
window.loadPublicFeed = loadPublicFeed;

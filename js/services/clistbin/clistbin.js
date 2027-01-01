// clistbin.js — Publishes content to a CListBin instance (pastebin.mooc.ca or self-hosted)
// Part of CList, the next generation of learning and connecting with your community

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['CListBin'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your CListBin account",
                "text": "Choose a CListBin server. Open its site and check whether it accepts your existing CList login or requires access from its operator. There is no universal public registration route across deployments.",
                "links": [
                    {
                        "label": "Open CListBin instance",
                        "path": ""
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Copy the instance URL into Account, enter a label, keep storage permission and save. This adapter has no separate API-key field. If access is refused, confirm the server’s authentication policy with its operator.",
                "links": [
                    {
                        "label": "Open instance access information",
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
            {"label": "Instance URL", "text": "The URL of the CListBin instance used to store published content."},
            {"label": "Label", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new CListBin settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this CListBin account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New CListBin Account", "text": "Create another CListBin account while keeping this form available."},
        ],
    },
    type: 'CListBin',
    instanceFromKey: true,
    keyIsOrigin: true, // the key is the service's plain https origin, so a suggested service can fill it
    kvKey: { label: 'Instance URL', placeholder: 'https://pastebin.example.org' },
    fields: [
        { key: 'title',       label: 'Label',       editable: true, inputType: 'text', placeholder: 'My CListBin', default: '' },
        { key: 'permissions', label: 'Permissions', editable: true, inputType: 'text', placeholder: 'b',           default: 'b' },
    ]
};

(function () {
    // The CListBin server receives a short-lived service token naming it
    // alone, never the kvstore login token (service-authentication.md §10.1).
    // The account's instance must be a plain https origin.
    function _origin(accountData) {
        const origin = serviceAuthCanonicalOrigin(accountData.instance || '');
        if (!origin) throw new Error(`The CListBin address "${accountData.instance || ''}" must be a plain https origin, such as https://pastebin.example.org. Edit the account to fix it.`);
        return origin;
    }
    function _send(origin, path, init) {
        if (!window.CList.serviceTokens) throw new Error('Service authentication is not available.');
        return window.CList.serviceTokens.fetchWithServiceToken(origin, origin + path, init);
    }

    window.CList.binPublishers = window.CList.binPublishers || {};
    window.CList.binPublishers['CListBin'] = {
        acceptedFormats: null, // any format

        async publish(content, mimeType, title, accountData) {
            window.CList.serviceAccess?.capture('CListBin').assert();
            const origin = _origin(accountData);
            const resp = await _send(origin, '/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, mime_type: mimeType, title }),
            });
            await assertOk(resp, 'CListBin error');
            const data = await resp.json();
            return { url: data.url, serviceId: data.id };
        },

        async update(serviceId, content, mimeType, accountData) {
            window.CList.serviceAccess?.capture('CListBin').assert();
            const origin = _origin(accountData);
            const resp = await _send(origin, `/${encodeURIComponent(serviceId)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, mime_type: mimeType }),
            });
            await assertOk(resp, 'CListBin update error');
            const data = await resp.json();
            return { url: data.url };
        },

        async delete(serviceId, accountData) {
            window.CList.serviceAccess?.capture('CListBin').assert();
            const origin = _origin(accountData);
            const resp = await _send(origin, `/${encodeURIComponent(serviceId)}`, { method: 'DELETE' });
            await assertOk(resp, 'CListBin delete error');
        },
    };
})();

function assertCatalogPublication(result,existingId) {
    if(!result||typeof (existingId||result.serviceId)!=='string'||!(existingId||result.serviceId))throw Error('The catalog write returned no resource identity. Its outcome needs review.');
    let url;try{url=new URL(result.url);}catch{throw Error('The catalog write returned no valid public URL. Its outcome needs review.');}
    if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.hash)throw Error('The catalog write returned an invalid public URL.');
}

// Captured CListBin pages-catalog transport; serializers stay shared with collections.
let _pagesCatalogLastReceipt = null;
const _pagesCatalogWriteLocks = new Set();
async function _updatePagesCatalog(token, encKey, binAccount, { assertSession = () => {}, throwOnError = false, existingOnly = false } = {}) {
    const lockKey=JSON.stringify([window.CList.config.flaskSiteUrl,token]);
    if(_pagesCatalogWriteLocks.has(lockKey)){const error=Error('The public catalog is already being updated. Its writes were not repeated.');if(throwOnError)throw error;console.error('[pages catalog]',error);return;}
    const serviceUse = window.CList.serviceAccess?.capture('CListBin');
    _pagesCatalogWriteLocks.add(lockKey);
    const originalAssert = assertSession;
    assertSession = () => { serviceUse?.assert(); originalAssert(); };
    binAccount = structuredClone(binAccount);
    const receipt = { opml: null, activityPub: null, metadataSaved: false };
    _pagesCatalogLastReceipt = receipt;
    try {
        assertSession();
        let kvs;
        try {
            kvs = await window.CList.storage.kv.list();
        } catch (error) {
            if (throwOnError) throw error;
            return;
        }

        // Load existing catalog serviceIds (so we can update in place)
        let catalogMeta = {};
        const catalogKv = (kvs || []).find(kv => kv.key === window.CList.keys.PAGES_CATALOG);
        if (catalogKv) {
            catalogMeta = await decryptKVJson(encKey, catalogKv.value);
            if(!catalogMeta||typeof catalogMeta!=='object'||Array.isArray(catalogMeta))throw Error('The public catalog metadata is invalid.');
        }

        // Bind the existing catalog IDs to their original destination. Older
        // metadata can be adopted only when its published URLs identify this origin.
        if(catalogMeta.accountInstance && catalogMeta.accountInstance!==binAccount.instance)
            throw Error('The public catalog belongs to another CListBin destination.');
        if(!catalogMeta.accountInstance && (catalogMeta.apServiceId||catalogMeta.opmlServiceId)) {
            const origin=new URL(binAccount.instance).origin;
            for(const [id,url] of [[catalogMeta.apServiceId,catalogMeta.apUrl],[catalogMeta.opmlServiceId,catalogMeta.opmlUrl]])
                if(id&&(!url||new URL(url).origin!==origin))throw Error('The existing public catalog destination could not be confirmed.');
        }
        if(existingOnly&&(!catalogMeta.apServiceId||!catalogMeta.opmlServiceId))throw Error('An existing stream is not confirmed. No new catalog resource was created.');
        catalogMeta.accountInstance=binAccount.instance;

        // Collect all published URLs across all collections and standalone pages —
        // this doubles as CList's page/UUID/authorship index.
        const pageMimeToFormat = {
            'application/rss+xml': 'rss', 'text/x-opml': 'opml', 'application/json': 'json',
            'text/html': 'html', 'text/markdown': 'md', 'text/plain': 'text',
        };
        const pages = [];
        for (const kv of (kvs || [])) {
            if (kv.key.startsWith(window.CList.keys.DOCUMENT_ANNOUNCEMENT_PREFIX)) {
                const record=await decryptKVJson(encKey,kv.value);assertSession();
                if(record.accountInstance!==binAccount.instance)continue;
                if(record.version!==1)throw Error('Unsupported saved public announcement version.');
                const announcement=normalizeDocumentAnnouncement(record.announcement);
                pages.push({name:announcement.document.title,url:announcement.invitation.link,id:announcement.id,
                    format:'json',publishedAt:announcement.publishedAt,announcement});
            } else if (kv.key.startsWith('collection:')) {
                try {
                    const raw = await decryptKVJson(encKey, kv.value);
                    const col = _parseCollectionData(raw);
                    if (!col.publishedUrls?.length) continue;
                    const colName = col.title || kv.key.replace(/^collection:/, '');
                    for (const pub of col.publishedUrls) {
                        pages.push({ name: colName, ...pub, id: col.id });
                    }
                } catch {}
            } else if (kv.key.startsWith('page:')) {
                try {
                    const rec = await decryptKVJson(encKey, kv.value);
                    if (!rec.url) continue;
                    pages.push({
                        name: rec.title || kv.key.replace(/^page:/, ''),
                        url: rec.url,
                        serviceId: rec.serviceId,
                        format: pageMimeToFormat[rec.mimeType] || 'html',
                        service: rec.service,
                        accountInstance: rec.accountInstance,
                        publishedAt: rec.publishedAt,
                        id: rec.id,
                    });
                } catch {}
            }
        }
        if (!pages.length) {if(throwOnError)throw Error('No public entries were available to publish.');return;}
        pages.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));

        const binPublisher = window.CList.binPublishers?.['CListBin'];
        if (!binPublisher) {if(throwOnError)throw Error('The public stream destination is not available.');return;}

        const opmlContent = _generateCatalogOPML(pages);
        const apContent   = _generateCatalogAP(pages);

        assertSession();
        if (catalogMeta.opmlServiceId) {
            const r = await binPublisher.update(catalogMeta.opmlServiceId, opmlContent, 'application/xml', binAccount);
            receipt.opml = structuredClone(r);
            assertCatalogPublication(r,catalogMeta.opmlServiceId);
            catalogMeta.opmlUrl = r.url;
        } else {
            const r = await binPublisher.publish(opmlContent, 'application/xml', 'pages.opml', binAccount);
            receipt.opml = structuredClone(r);
            assertCatalogPublication(r,null);
            catalogMeta.opmlServiceId = r.serviceId;
            catalogMeta.opmlUrl = r.url;
        }

        assertSession();
        if (catalogMeta.apServiceId) {
            const r = await binPublisher.update(catalogMeta.apServiceId, apContent, 'application/json', binAccount);
            receipt.activityPub = structuredClone(r);
            assertCatalogPublication(r,catalogMeta.apServiceId);
            catalogMeta.apUrl = r.url;
        } else {
            const r = await binPublisher.publish(apContent, 'application/json', 'pages.json', binAccount);
            receipt.activityPub = structuredClone(r);
            assertCatalogPublication(r,null);
            catalogMeta.apServiceId = r.serviceId;
            catalogMeta.apUrl = r.url;
        }

        receipt.catalogMetadata=structuredClone(catalogMeta);
        receipt.originalMetadataValue=catalogKv?.value??null;
        // Save catalog meta so the next publish can update in place and DID update can read the URLs
        const encrypted = await encryptWithKey(encKey, JSON.stringify(catalogMeta));
        assertSession();
        await window.CList.storage.kv.put(window.CList.keys.PAGES_CATALOG, encrypted);
        receipt.metadataSaved = true;
        return structuredClone(receipt);
    } catch (e) {
        e.catalogReceipt = structuredClone(receipt);
        console.error('[pages catalog] update failed:', e);
        if (throwOnError) throw e;
    } finally { _pagesCatalogWriteLocks.delete(lockKey); }
}

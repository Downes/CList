// clistbin.js — Publishes content to a CListBin instance (pastebin.mooc.ca or self-hosted)
// Part of CList, the next generation of learning and connecting with your community

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['CListBin'] = {
    type: 'CListBin',
    instanceFromKey: true,
    kvKey: { label: 'Instance URL', placeholder: 'https://pastebin.mooc.ca' },
    fields: [
        { key: 'title',       label: 'Label',       editable: true, inputType: 'text', placeholder: 'My CListBin', default: '' },
        { key: 'permissions', label: 'Permissions', editable: true, inputType: 'text', placeholder: 'b',           default: 'b' },
    ]
};

(function () {
    function _token() {
        return getSiteSpecificCookie(window.CList.config.flaskSiteUrl, window.CList.keys.ACCESS_TOKEN) || '';
    }

    window.CList.binPublishers = window.CList.binPublishers || {};
    window.CList.binPublishers['CListBin'] = {
        acceptedFormats: null, // any format

        async publish(content, mimeType, title, accountData) {
            window.CList.serviceAccess?.capture('CListBin').assert();
            const base = (accountData.instance || '').replace(/\/$/, '');
            const resp = await fetch(`${base}/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${_token()}`,
                    'Content-Type':  'application/json',
                },
                body: JSON.stringify({ content, mime_type: mimeType, title }),
            });
            await assertOk(resp, 'CListBin error');
            const data = await resp.json();
            return { url: data.url, serviceId: data.id };
        },

        async update(serviceId, content, mimeType, accountData) {
            window.CList.serviceAccess?.capture('CListBin').assert();
            const base = (accountData.instance || '').replace(/\/$/, '');
            const resp = await fetch(`${base}/${serviceId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${_token()}`,
                    'Content-Type':  'application/json',
                },
                body: JSON.stringify({ content, mime_type: mimeType }),
            });
            await assertOk(resp, 'CListBin update error');
            const data = await resp.json();
            return { url: data.url };
        },

        async delete(serviceId, accountData) {
            window.CList.serviceAccess?.capture('CListBin').assert();
            const base = (accountData.instance || '').replace(/\/$/, '');
            const resp = await fetch(`${base}/${serviceId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${_token()}` },
            });
            await assertOk(resp, 'CListBin delete error');
        },
    };
})();

// Captured CListBin pages-catalog transport; serializers stay shared with collections.
let _pagesCatalogLastReceipt = null;
async function _updatePagesCatalog(token, encKey, binAccount, { assertSession = () => {}, throwOnError = false } = {}) {
    const serviceUse = window.CList.serviceAccess?.capture('CListBin');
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
        const catalogKv = (kvs || []).find(kv => kv.key === 'clist:pages-catalog');
        if (catalogKv) {
            try { catalogMeta = await decryptKVJson(encKey, catalogKv.value); } catch {}
        }

        // Collect all published URLs across all collections and standalone pages —
        // this doubles as CList's page/UUID/authorship index.
        const pageMimeToFormat = {
            'application/rss+xml': 'rss', 'text/x-opml': 'opml', 'application/json': 'json',
            'text/html': 'html', 'text/markdown': 'md', 'text/plain': 'text',
        };
        const pages = [];
        for (const kv of (kvs || [])) {
            if (kv.key.startsWith('collection:')) {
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
        if (!pages.length) return;
        pages.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));

        const binPublisher = window.CList.binPublishers?.['CListBin'];
        if (!binPublisher) return;

        const opmlContent = _generateCatalogOPML(pages);
        const apContent   = _generateCatalogAP(pages);

        assertSession();
        if (catalogMeta.opmlServiceId) {
            const r = await binPublisher.update(catalogMeta.opmlServiceId, opmlContent, 'application/xml', binAccount);
            receipt.opml = structuredClone(r);
            catalogMeta.opmlUrl = r.url;
        } else {
            const r = await binPublisher.publish(opmlContent, 'application/xml', 'pages.opml', binAccount);
            catalogMeta.opmlServiceId = r.serviceId;
            receipt.opml = structuredClone(r);
            catalogMeta.opmlUrl = r.url;
        }

        assertSession();
        if (catalogMeta.apServiceId) {
            const r = await binPublisher.update(catalogMeta.apServiceId, apContent, 'application/json', binAccount);
            receipt.activityPub = structuredClone(r);
            catalogMeta.apUrl = r.url;
        } else {
            const r = await binPublisher.publish(apContent, 'application/json', 'pages.json', binAccount);
            catalogMeta.apServiceId = r.serviceId;
            receipt.activityPub = structuredClone(r);
            catalogMeta.apUrl = r.url;
        }

        // Save catalog meta so the next publish can update in place and DID update can read the URLs
        const encrypted = await encryptWithKey(encKey, JSON.stringify(catalogMeta));
        assertSession();
        await window.CList.storage.kv.put('clist:pages-catalog', encrypted);
        receipt.metadataSaved = true;
    } catch (e) {
        e.catalogReceipt = structuredClone(receipt);
        console.error('[pages catalog] update failed:', e);
        if (throwOnError) throw e;
    }
}

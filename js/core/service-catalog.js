/// <reference path="./clist-types.js" />
// Account recognition metadata only: no service execution, UI or persistence.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.

/** @returns {CListServiceCatalog} */
function createServiceCatalog() {
    const accounts = new Map();
    return Object.freeze({
        /** @param {CListAccountTypeDescriptor} descriptor */
        registerAccountType(descriptor) {
            if (!descriptor || typeof descriptor.type !== 'string' || !descriptor.type.trim() ||
                typeof descriptor.label !== 'string' || !descriptor.label.trim() ||
                typeof descriptor.icon !== 'string' || !descriptor.icon.trim()) {
                throw new Error('Account type metadata requires a type, label and icon.');
            }
            if (accounts.has(descriptor.type)) throw new Error('Account type is already registered: ' + descriptor.type);
            const entry = Object.freeze({type: descriptor.type, label: descriptor.label, icon: descriptor.icon,
                ...(typeof descriptor.readerGroup==='string'&&descriptor.readerGroup ? {readerGroup:descriptor.readerGroup} : {})});
            accounts.set(entry.type, entry);
            return entry;
        },
        /** @param {unknown} type @returns {CListAccountTypeDescriptor|null} */
        getAccountType(type) { return typeof type === 'string' ? accounts.get(type) || null : null; },
        /** @returns {CListAccountTypeDescriptor[]} */
        listAccountTypes() { return [...accounts.values()]; }
    });
}

window.CList.serviceCatalog = createServiceCatalog();
const auditedReaderGroups=Object.freeze({Mastodon:'mastodon-core',Bluesky:'bluesky',Survey:'survey'});
for (const [type, label, icon] of [
    ['Mastodon', 'Mastodon', 'forum'],
    ['Bluesky', 'Bluesky', 'cloud'],
    ['WordPress', 'WordPress', 'article'],
    ['Blogger', 'Blogger', 'article'],
    ['Etherpad', 'Etherpad', 'edit'],
    ['Collab', 'Collab', 'groups'],
    ['AI', 'AI', 'psychology'],
    ['Proxyp', 'Proxyp', 'vpn_key'],
    ['Annotate', 'Annotate', 'rate_review'],
    ['Hypothesis', 'Hypothes.is', 'rate_review'],
    ['ORCID', 'ORCID', 'badge'],
    ['gRSShopper', 'gRSShopper', 'article'],
    ['JSONBin', 'JSONBin', 'inventory_2'],
    ['Gist', 'Gist', 'code'],
    ['0x0', '0x0', 'upload'],
    ['CListBin', 'CListBin', 'storage'],
    ['PWS', 'Portable Web Spaces', 'storage'],
    ['Dropbox', 'Dropbox', 'cloud_download'],
    ['Discord', 'Discord', 'forum'],
    ['Discussions', 'Room directory', 'forum'],
    ['LOCALRSS', 'LocalRSS', 'rss_feed'],
    ['Calendar', 'Calendar', 'event_available'],
    ['Survey', 'Survey', 'poll'],
    ['PublicFeed', 'Public feeds', 'public']
]) window.CList.serviceCatalog.registerAccountType({type, label, icon, ...(auditedReaderGroups[type]?{readerGroup:auditedReaderGroups[type]}:{})});

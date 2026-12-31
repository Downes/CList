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
                ...(typeof descriptor.readable==='function'?{readable:descriptor.readable}:{}),
                ...(typeof descriptor.readerGroup==='string'&&descriptor.readerGroup ? {readerGroup:descriptor.readerGroup} : {}),
                ...(typeof descriptor.defaultsKey==='string'&&descriptor.defaultsKey ? {defaultsKey:descriptor.defaultsKey} : {})});
            accounts.set(entry.type, entry);
            return entry;
        },
        /** @param {unknown} type @returns {CListAccountTypeDescriptor|null} */
        getAccountType(type) { return typeof type === 'string' ? accounts.get(type) || null : null; },
        /** @returns {CListAccountTypeDescriptor[]} */
        listAccountTypes() { return [...accounts.values()]; },
        // Whether this server offers the type: false only when the type depends on a
        // server address (defaultsKey) that the admin left blank in Admin → KVStore.
        // Hides the type from "add account" only; existing accounts keep working.
        /** @param {unknown} type @returns {boolean} */
        offered(type) {
            const key = typeof type === 'string' ? accounts.get(type)?.defaultsKey : null;
            return !key || serviceDefaultSet(key);
        }
    });
}
// True when defaults.js holds a non-blank address for this key (e.g. 'PASTEBIN').
/** @param {string} key @returns {boolean} */
function serviceDefaultSet(key) {
    return !!String(window.CList.defaults?.[key] ?? '').trim();
}
window.serviceDefaultSet = serviceDefaultSet;

window.CList.serviceCatalog = createServiceCatalog();
// Hosted PWS pilot eligibility uses the configured provider, never a peer-selected origin.
function isConnectedHostedPwsAccount(account) {
    if(account?.type!=='PWS'||account.pwsStage!=='connected'||!account.pwsOwnerDid||typeof account.instance!=='string')return false;
    try {
        const provider=new URL(String(window.CList.defaults?.PWS ?? '').trim());
        if(provider.protocol!=='https:'||provider.username||provider.password||provider.search||provider.hash)return false;
        const target=new URL(account.instance);
        return target.origin===provider.origin&&/^\/space\/[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}\/$/.test(target.pathname)&&account.instance===provider.origin+target.pathname;
    }catch{return false;}
}
const accountReadEligibility=Object.freeze({PWS:isConnectedHostedPwsAccount});
const auditedReaderGroups=Object.freeze({Mastodon:'mastodon-core',Bluesky:'bluesky',Survey:'survey'});
// Account types that need this server's own service, keyed to their defaults.js address.
const serviceDefaultsKeys=Object.freeze({CListBin:'PASTEBIN',Survey:'SURVEY',Annotate:'ANNOTATIONS',Collab:'COLLAB',
    Discussions:'DISCUSSIONS',Proxyp:'PROXYP',PWS:'PWS',Discord:'DISCORD_BRIDGE',LOCALRSS:'LOCALRSS'});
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
    ['Group', 'Group', 'groups'],
    ['PublicFeed', 'Public feeds', 'public']
]) window.CList.serviceCatalog.registerAccountType({type, label, icon, ...(accountReadEligibility[type]?{readable:accountReadEligibility[type]}:{}), ...(auditedReaderGroups[type]?{readerGroup:auditedReaderGroups[type]}:{}),
    ...(serviceDefaultsKeys[type]?{defaultsKey:serviceDefaultsKeys[type]}:{})});

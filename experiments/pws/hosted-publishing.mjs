import { generateIdentity, signedHostedPilotRequest } from './pws-client.mjs';

const origin = 'https://pws.mooc.ca';
const html = '<!doctype html><html lang="en"><meta charset="utf-8"><title>CList PWS publication test</title><h1>CList PWS publication test</h1><p>This is a synthetic HTML resource published from CList using Portable Web Spaces.</p></html>';
const content = new TextEncoder().encode(html);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// Persist only the synthetic nonextractable DID key pair and its locator, not
// any CList session credentials. Single receipt prevents orphaning prior tests.
export async function openHostedReceipt(indexedDB = globalThis.indexedDB) {
    const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open('clist-pws-hosted-pilot-experiment', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('receipt');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error('Experiment database blocked.'));
    });
    function tx(mode, action) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction('receipt', mode);
            const req = action(transaction.objectStore('receipt'));
            transaction.oncomplete = () => resolve(req.result);
            transaction.onabort = () => reject(transaction.error || new Error('Transaction aborted.'));
            transaction.onerror = () => reject(transaction.error);
        });
    }
    return { get: () => tx('readonly', s => s.get('current')), add: record => tx('readwrite', s => s.add(record, 'current')), remove: () => tx('readwrite', s => s.delete('current')), close: () => db.close() };
}

export async function runHostedPublishing({ getAdminToken, receipt, report, crypto = globalThis.crypto, fetcher = globalThis.fetch }) {
    if (await receipt.get()) throw new Error('A previous test receipt exists; inspect or delete that Space first.');
    let passed = 0;
    const check = (label, condition = true) => { if (!condition) throw new Error(`${label}: assertion failed`); report(`PASS ${label}`); passed++; };
    async function call(label, url, init, expected) {
        if (new URL(url).origin !== origin || init.redirect !== 'error') throw new Error('Unexpected request target.');
        let result;
        try { result = await fetcher(url, init); }
        catch { throw new Error(`${label}: ${init.method === 'GET' ? 'read failed' : 'write outcome unknown; do not replay'}`); }
        report(`${label}: HTTP ${result.status}`);
        // Never print response bodies or credentials in this hosted test.
        if (!expected.includes(result.status)) throw new Error(`${label}: expected ${expected.join(' or ')}, got ${result.status}`);
        return result;
    }
    const anonymous = { method: 'GET', credentials: 'omit', redirect: 'error', cache: 'no-store' };
    const discovered = await (await call('HTTPS discovery', origin + '/service', anonymous, [200])).json();
    check('PWS v0.5 service and policy feature', discovered.specs?.['https://w3id.org/pws']?.some(x => x.version === '0.5' && x.spaces === origin + '/spaces/' && ['collection-management', 'policy'].every(f => x.features?.includes(f))));
    const identity = await generateIdentity(crypto), id = crypto.randomUUID();
    const space = `${origin}/space/${id}/`, collection = space + 'published/', page = collection + 'page.html';
    const metadata = { id, type: ['Space'], name: 'CList hosted synthetic publishing pilot', controller: identity.did };
    report(`Test DID: ${identity.did}\nTest Space: ${space}`);
    // Confirm a session exists before creating any persistent local receipt.
    const token = getAdminToken();
    if (typeof token !== 'string' || !token || /[\s,]/.test(token)) throw new Error('Log into local CList as the configured KVStore administrator first.');
    await receipt.add({ id, identity });
    const stored = await receipt.get();
    check('Synthetic owner key saved before remote creation', stored?.id === id && stored.identity.did === identity.did && stored.identity.privateKey?.extractable === false);
    const sign = (method, url, options = {}) => signedHostedPilotRequest(identity, method, url, { ...options, crypto });
    await call('Signed provisioning without administrator session', origin + '/spaces/', await sign('POST', origin + '/spaces/', { body: metadata }), [403]);
    check('Native DID signature alone cannot provision hosted Space');
    const init = await sign('POST', origin + '/spaces/', { body: metadata });
    if (getAdminToken() !== token) throw new Error('Administrator session changed; stop before provisioning.');
    init.headers['X-CList-Authorization'] = 'Bearer ' + token;
    await call('Administrator plus DID-signed provisioning', origin + '/spaces/', init, [201]);
    check('Hosted Space created with independent DID');
    await call('Create Collection using DID only', space, await sign('POST', space, { body: { id: 'published', type: ['Collection'], name: 'Synthetic published content' } }), [201]);
    await call('Store native HTML using DID only', page, await sign('PUT', page, { content, contentType: 'text/html', precondition: ['If-None-Match', '*'] }), [201, 204]);
    check('Native storage operations require no admin credential');
    await call('Anonymous read before publication', page, anonymous, [404]);
    check('HTML remains private until explicitly published');
    await call('Publish synthetic HTML collection', collection + 'policy', await sign('PUT', collection + 'policy', { body: { type: 'PublicCanRead' } }), [201, 204]);
    const published = await call('Anonymous HTTPS read', page, anonymous, [200]);
    check('Original HTML and media type received anonymously', published.headers.get('Content-Type')?.split(';')[0] === 'text/html' && await published.text() === html);
    report(`Public page: ${page}\nPASS: ${passed} hosted publishing live checks. Test Space remains on pws.mooc.ca.`);
    return { passed, page };
}

export async function deleteHostedTest({ receipt, report, fetcher = globalThis.fetch }) {
    const item = await receipt.get();
    if (!item || !uuid.test(item.id) || !item.identity?.did || !item.identity?.privateKey) throw new Error('No valid test receipt available.');
    const url = `${origin}/space/${item.id}/`;
    let result;
    try { result = await fetcher(url, await signedHostedPilotRequest(item.identity, 'DELETE', url)); }
    catch { throw new Error('Delete outcome unknown; receipt retained. Do not replay automatically.'); }
    if (![200, 204].includes(result.status)) throw new Error(`Delete not confirmed (HTTP ${result.status}); receipt retained.`);
    await receipt.remove();
    report(`Deleted only the test Space: ${url}`);
}

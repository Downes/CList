// Experimental storage boundary only. CList's real crypto helpers are injected.
import { localServer, generateIdentity, signedRequest } from './pws-client.mjs';

// Keep the existing arbitrary CList key in the record, not in the URL path.
// JSON string encoding preserves all JS string distinctions, even lone surrogates.
export async function resourceIdForKey(key, crypto = globalThis.crypto) {
    if (typeof key !== 'string' || !key.length) throw new Error('Expected a non-empty KV key.');
    const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(key))));
    return 'kv-' + Array.from(bytes, x => x.toString(16).padStart(2, '0')).join('');
}

/** @param {CListEncryptedKVRecord} record */
function validateRecord(record) {
    if (!record || typeof record.key !== 'string' || !record.key || typeof record.value !== 'string' || !record.value) {
        throw new Error('Expected a CList encrypted {key, value} record.');
    }
    return record;
}

export async function runEncryptedKvExperiment(serverInput, report, {
    fetcher = globalThis.fetch, crypto = globalThis.crypto, deriveEncKey, encryptWithKey, decryptWithKey
} = {}) {
    const server = localServer(serverInput);
    if ([deriveEncKey, encryptWithKey, decryptWithKey].some(fn => typeof fn !== 'function')) {
        throw new Error('CList crypto_utils.js has not loaded.');
    }
    const owner = await generateIdentity(crypto);
    const spaceId = crypto.randomUUID();
    const space = `${server}/space/${spaceId}/`;
    const collectionId = 'clist-encrypted-kv-test';
    const collection = `${space}${collectionId}/`;
    // Ephemeral synthetic password and username, never read CList session/storage.
    const password = crypto.randomUUID() + crypto.randomUUID();
    const username = 'pws-test-' + crypto.randomUUID();
    const originalKey = await deriveEncKey(password, username);
    const rederivedKey = await deriveEncKey(password, username);
    const wrongKey = await deriveEncKey(crypto.randomUUID(), username);
    const samples = [
        ['mastodon:test-account', { type: 'Mastodon', title: 'Synthetic café account', permissions: 'r', instance: 'https://example.invalid', access_token: 'synthetic-not-a-credential' }],
        [`collection:${crypto.randomUUID()}`, [{ title: 'Synthetic collection member — 日本語', url: 'https://example.invalid/item', membershipId: crypto.randomUUID(), extension: { retained: true } }]]
    ];
    const records = [];
    for (const [key, data] of samples) {
        const plaintext = JSON.stringify(data);
        records.push({ key, plaintext, value: await encryptWithKey(originalKey, plaintext), id: await resourceIdForKey(key, crypto) });
    }
    let passed = 0;
    report(`Controller: ${owner.did}\nDisposable Space: ${space}`);

    function check(label, condition) {
        if (!condition) throw new Error(`${label}: assertion failed`);
        passed++;
        report(`PASS ${label}`);
    }
    async function request(label, method, url, statuses, options = {}, anonymous = false) {
        const init = anonymous ? { method, credentials: 'omit', redirect: 'error', cache: 'no-store' } :
            await signedRequest(owner, method, url, { ...options, crypto });
        let response;
        try {
            response = await fetcher(url, init);
        } catch (error) {
            const outcome = method === 'GET' ? 'Read failed' : 'Write outcome unknown; do not replay';
            throw new Error(`${label}: ${outcome}: ${error.message}`);
        }
        if (!statuses.includes(response.status)) throw new Error(`${label}: expected HTTP ${statuses.join(' or ')}, received ${response.status}`);
        report(`${label}: HTTP ${response.status}`);
        return response;
    }
    async function readId(id) {
        if (!/^kv-[a-f0-9]{64}$/.test(id)) throw new Error('Unexpected resource ID in test Collection.');
        const response = await request('Read KV', 'GET', collection + id, [200]);
        const record = validateRecord(await response.json());
        if (await resourceIdForKey(record.key, crypto) !== id) throw new Error('KV key does not match its resource ID.');
        return { record, etag: response.headers.get('ETag') };
    }
    function envelope({ key, value }) { return { key, value }; }

    const description = await (await request('Service discovery', 'GET', `${server}/service`, [200], {}, true)).json();
    const entries = description.specs?.['https://w3id.org/pws'];
    check('PWS v0.5 listing and management available', Array.isArray(entries) && entries.some(entry => entry.version === '0.5' &&
        entry.spaces === `${server}/spaces/` && ['listing', 'collection-management'].every(feature => entry.features?.includes(feature))));
    await request('Create Space', 'POST', `${server}/spaces/`, [201], { body: { id: spaceId, type: ['Space'], name: 'CList disposable encrypted KV test', controller: owner.did } });
    await request('Create Collection', 'POST', space, [201], { body: { id: collectionId, type: ['Collection'], name: 'Encrypted KV records' } });
    check('Independent KV Collection created', true);
    check('Stable distinct URL-safe key IDs', records[0].id !== records[1].id && records[0].id === await resourceIdForKey(records[0].key, crypto));
    for (const record of records) {
        await request('Add encrypted KV', 'PUT', collection + record.id, [201, 204], { body: envelope(record), precondition: ['If-None-Match', '*'] });
    }
    check('Two encrypted KV records added', true);
    await request('Duplicate add', 'PUT', collection + records[0].id, [412], { body: envelope(records[0]), precondition: ['If-None-Match', '*'] });
    check('Duplicate KV add refused', true);
    const listing = await (await request('List KV resources', 'GET', collection, [200])).json();
    check('Listing discovers both record IDs', Array.isArray(listing.items) && !listing.next && listing.items.length === records.length &&
        records.every(record => listing.items.some(item => item.id === record.id)));
    const retrieved = [];
    for (const item of listing.items) retrieved.push(await readId(item.id));
    check('Original KV keys and ciphertext bytes preserved', records.every(expected => retrieved.some(({ record }) => record.key === expected.key && record.value === expected.value)));
    for (const expected of records) {
        const actual = retrieved.find(({ record }) => record.key === expected.key).record;
        check(`CList decrypts ${expected.key === records[0].key ? 'account-shaped' : 'collection-shaped'} record`, await decryptWithKey(rederivedKey, actual.value) === expected.plaintext);
    }
    let rejected = false;
    try { await decryptWithKey(wrongKey, retrieved[0].record.value); } catch { rejected = true; }
    check('Wrong encryption key cannot decrypt retrieved value', rejected);
    const selected = records[0];
    const original = await readId(selected.id);
    check('Direct key lookup returns expected encrypted record and ETag', original.record.value === selected.value && !!original.etag);
    const changedPlaintext = JSON.stringify({ ...samples[0][1], title: 'Updated synthetic account' });
    const changedValue = await encryptWithKey(originalKey, changedPlaintext);
    await request('Update encrypted KV', 'PUT', collection + selected.id, [200, 204], { body: { key: selected.key, value: changedValue }, precondition: ['If-Match', original.etag] });
    const updated = await readId(selected.id);
    check('Updated ciphertext and decrypted JSON preserved', updated.record.value === changedValue && await decryptWithKey(rederivedKey, updated.record.value) === changedPlaintext && !!updated.etag && updated.etag !== original.etag);
    await request('Anonymous encrypted KV read', 'GET', collection + selected.id, [404], {}, true);
    check('Encrypted KV remains private at HTTP layer', true);
    await request('Remove encrypted KV', 'DELETE', collection + selected.id, [200, 204], { precondition: ['If-Match', updated.etag] });
    await request('Read removed KV', 'GET', collection + selected.id, [404]);
    const surviving = await readId(records[1].id);
    check('Removal leaves the other ciphertext unchanged', surviving.record.value === records[1].value);
    report(`PASS: ${passed} encrypted KV live checks. Test Space remains in disposable server storage.`);
    return { passed, space };
}

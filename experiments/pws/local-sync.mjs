import { generateIdentity, localServer, signedRequest } from './pws-client.mjs';
import { resourceIdForKey } from './encrypted-kv.mjs';

// Unique experiment database; never opens CList's application database.
export async function openScratchStore(name, indexedDB = globalThis.indexedDB) {
    if (!name.startsWith('clist-pws-sync-experiment-')) throw new Error('Not a scratch database name.');
    const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open(name, 1);
        request.onupgradeneeded = () => request.result.createObjectStore('records', { keyPath: 'key' });
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error('Scratch database blocked.'));
    });
    function transact(mode, operation) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction('records', mode);
            const request = operation(tx.objectStore('records'));
            tx.oncomplete = () => resolve(request.result);
            tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted.'));
            tx.onerror = () => reject(tx.error);
        });
    }
    return { get: key => transact('readonly', store => store.get(key)), put: value => transact('readwrite', store => store.put(value)), close: () => db.close() };
}

// Single-record, explicit synchronization. ETags are opaque validators,
// not clocks. Never overwrite a dirty local record with a remote pull.
export function syncRecord({ store, key, readRemote, writeRemote }) {
    async function pull() {
        const local = await store.get(key);
        if (local?.dirty) throw new Error('Dirty local record cannot be replaced by pull.');
        const remote = await readRemote();
        const next = { ...remote, dirty: false, conflict: null };
        await store.put(next);
        return next;
    }
    async function edit(value) {
        const local = await store.get(key);
        if (local?.conflict) throw new Error('Resolve conflict before editing.');
        await store.put({ key, value, etag: local?.etag ?? null, dirty: true, conflict: null });
    }
    async function push() {
        const local = await store.get(key);
        if (!local?.dirty || local.conflict) throw new Error('No unconflicted pending local edit.');
        const status = await writeRemote({ key, value: local.value }, local.etag === null ? ['If-None-Match', '*'] : ['If-Match', local.etag]);
        const remote = await readRemote();
        if (status === 412 || remote.value !== local.value) {
            // Keep both encrypted versions and the original base ETag.
            await store.put({ ...local, conflict: remote });
            return 'conflict';
        }
        await store.put({ ...remote, dirty: false, conflict: null });
        return 'synced';
    }
    return { edit, pull, push };
}

export async function runLocalSyncExperiment(serverInput, report, {
    crypto = globalThis.crypto, fetcher = globalThis.fetch, openStore = openScratchStore,
    deriveEncKey, encryptWithKey, decryptWithKey
} = {}) {
    const server = localServer(serverInput);
    if ([deriveEncKey, encryptWithKey, decryptWithKey].some(fn => typeof fn !== 'function')) throw new Error('CList crypto helpers unavailable.');
    const owner = await generateIdentity(crypto), id = crypto.randomUUID();
    const database = `clist-pws-sync-experiment-${id}`;
    const space = `${server}/space/${id}/`, collection = `${space}local-sync/`;
    const key = `collection:${id}`, url = collection + await resourceIdForKey(key, crypto);
    const encKey = await deriveEncKey(crypto.randomUUID() + crypto.randomUUID(), 'pws-sync-' + id);
    const encrypt = title => encryptWithKey(encKey, JSON.stringify({ title }));
    const title = async value => JSON.parse(await decryptWithKey(encKey, value)).title;
    let passed = 0, networkCalls = 0, offline = true;
    report(`Scratch IndexedDB: ${database}\nOwner: ${owner.did}\nDisposable Space: ${space}`);
    function check(label, condition = true) {
        if (!condition) throw new Error(`${label}: assertion failed`);
        report(`PASS ${label}`); passed++;
    }
    async function call(label, method, target, expected, options = {}) {
        if (offline) throw new Error('Experiment is offline; no network requests allowed.');
        const init = await signedRequest(owner, method, target, { ...options, crypto });
        networkCalls++;
        let response;
        try { response = await fetcher(target, init); }
        catch (error) { throw new Error(`${label}: ${method === 'GET' ? 'Read failed' : 'Write outcome unknown; do not replay'}: ${error.message}`); }
        if (!expected.includes(response.status)) throw new Error(`${label}: expected ${expected.join(' or ')}, got ${response.status}: ${await response.text()}`);
        report(`${label}: HTTP ${response.status}`);
        return response;
    }
    async function readRemote() {
        const response = await call('Read remote KV', 'GET', url, [200]);
        const data = await response.json(), etag = response.headers.get('ETag');
        if (data.key !== key || typeof data.value !== 'string' || !etag || etag.startsWith('W/')) throw new Error('Invalid remote KV or missing strong ETag.');
        return { key, value: data.value, etag };
    }
    async function writeRemote(body, precondition) {
        return (await call('Conditional remote write', 'PUT', url, [200, 201, 204, 412], { body, precondition })).status;
    }
    let store = await openStore(database);
    let sync = syncRecord({ store, key, readRemote, writeRemote });
    try {
        await sync.edit(await encrypt('Created offline'));
        check('Local encrypted record created with no network requests', networkCalls === 0 && (await store.get(key)).dirty);
        store.close(); store = await openStore(database);
        sync = syncRecord({ store, key, readRemote, writeRemote });
        let local = await store.get(key);
        check('Pending record survives IndexedDB close and reopen', local.dirty && local.etag === null && await title(local.value) === 'Created offline');
        offline = false;
        await call('Create Space', 'POST', `${server}/spaces/`, [201], { body: { id, type: ['Space'], name: 'Disposable local sync', controller: owner.did } });
        await call('Create Collection', 'POST', space, [201], { body: { id: 'local-sync', type: ['Collection'], name: 'Encrypted sync' } });
        check('Initial sync creates remote KV', await sync.push() === 'synced');
        local = await store.get(key);
        check('Remote ciphertext unchanged and local ETag saved', !local.dirty && !!local.etag && local.value === (await readRemote()).value);
        const callsBefore = networkCalls;
        offline = true;
        await sync.edit(await encrypt('Edited offline'));
        check('Offline edit retains base ETag and makes no network calls', networkCalls === callsBefore && (await store.get(key)).etag === local.etag);
        offline = false;
        check('Reconnect pushes conditional update', await sync.push() === 'synced' && await title((await readRemote()).value) === 'Edited offline');
        local = await store.get(key);
        check('Remote-side edit succeeds', [200, 204].includes(await writeRemote({ key, value: await encrypt('Remote edit') }, ['If-Match', local.etag])));
        check('Clean local record pulls and decrypts remote edit', await title((await sync.pull()).value) === 'Remote edit');
        const base = await store.get(key);
        offline = true;
        await sync.edit(await encrypt('Conflicting local edit'));
        offline = false;
        if (![200, 204].includes(await writeRemote({ key, value: await encrypt('Conflicting remote edit') }, ['If-Match', base.etag]))) throw new Error('Simulated remote edit did not apply.');
        check('Stale conditional push detects conflict', await sync.push() === 'conflict');
        store.close(); store = await openStore(database);
        local = await store.get(key);
        check('Both encrypted versions and base ETag survive reopening IndexedDB', local.dirty && local.etag === base.etag && await title(local.value) === 'Conflicting local edit' && await title(local.conflict.value) === 'Conflicting remote edit');
        check('Remote version not overwritten', (await readRemote()).value === local.conflict.value);
        report(`PASS: ${passed} local sync live checks. Scratch database and disposable Space remain.`);
        return { passed };
    } finally { store.close(); }
}

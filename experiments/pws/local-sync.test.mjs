import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { webcrypto as crypto } from 'node:crypto';
import { runLocalSyncExperiment, syncRecord, openScratchStore } from './local-sync.mjs';

const origin = 'http://localhost:3002';
const ctx = vm.createContext({ window: { crypto }, crypto, TextEncoder, TextDecoder, Uint8Array, btoa, atob });
vm.runInContext(readFileSync(new URL('../../js/core/crypto_utils.js', import.meta.url), 'utf8'), ctx);
const helpers = { crypto, deriveEncKey: ctx.deriveEncKey, encryptWithKey: ctx.encryptWithKey, decryptWithKey: ctx.decryptWithKey };

test('offline creation, conditional push, pull and persisted conflict with mocked store and HTTP', async () => {
    const records = new Map();
    let opens = 0, closes = 0, remote, generation = 0;
    const openStore = async name => {
        assert.match(name, /^clist-pws-sync-experiment-/); opens++;
        return { get: async key => structuredClone(records.get(key)), put: async value => records.set(value.key, structuredClone(value)), close: () => closes++ };
    };
    const conditions = [];
    const etag = () => `"${generation}"`;
    const fetcher = async (url, init) => {
        assert.equal(new URL(url).origin, origin);
        if (init.method === 'POST') return new Response(null, { status: 201 });
        if (init.method === 'PUT') {
            conditions.push(init.headers['If-Match'] ?? init.headers['If-None-Match']);
            if ((remote && init.headers['If-None-Match'] === '*') || (init.headers['If-Match'] && init.headers['If-Match'] !== etag())) return new Response(null, { status: 412 });
            const payload = JSON.parse(init.body);
            assert.deepEqual(Object.keys(payload).sort(), ['key', 'value']);
            assert.ok(!init.body.includes('offline') && !init.body.includes('Conflicting'));
            remote = payload; generation++;
            return new Response(null, { status: generation === 1 ? 201 : 204 });
        }
        return new Response(JSON.stringify(remote), { status: 200, headers: { ETag: etag() } });
    };
    const result = await runLocalSyncExperiment(origin, () => {}, { ...helpers, fetcher, openStore });
    assert.equal(result.passed, 11);
    assert.equal(opens, 3); assert.equal(closes, 3);
    assert.deepEqual(conditions, ['*', '"1"', '"2"', '"3"', '"3"']);
    const local = [...records.values()][0];
    assert.equal(local.conflict.value, remote.value);
    assert.notEqual(local.value, remote.value);
    assert.equal(generation, 4);
});

test('dirty local record cannot be pulled over; uncertain write preserves pending edit', async () => {
    let record, writes = 0, reads = 0;
    const store = { get: async () => record, put: async value => { record = value; } };
    const sync = syncRecord({ store, key: 'test', readRemote: async () => { reads++; }, writeRemote: async () => { writes++; throw new Error('unknown'); } });
    await sync.edit('ciphertext');
    await assert.rejects(sync.pull(), /Dirty/);
    await assert.rejects(sync.push(), /unknown/);
    assert.equal(writes, 1); assert.equal(reads, 0);
    assert.deepEqual(record, { key: 'test', value: 'ciphertext', etag: null, dirty: true, conflict: null });
    await assert.rejects(openScratchStore('CList'), /scratch/);
});

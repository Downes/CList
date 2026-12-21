import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { webcrypto as crypto } from 'node:crypto';
import { resourceIdForKey, runEncryptedKvExperiment } from './encrypted-kv.mjs';

const origin = 'http://localhost:3002';
const cryptoFile = new URL('../../js/core/crypto_utils.js', import.meta.url);
const context = vm.createContext({ window: { crypto }, crypto, TextEncoder, TextDecoder, Uint8Array, btoa, atob });
vm.runInContext(readFileSync(cryptoFile, 'utf8'), context);
const helpers = { crypto, deriveEncKey: context.deriveEncKey, encryptWithKey: context.encryptWithKey, decryptWithKey: context.decryptWithKey };

function mockServer() {
    const calls = [];
    const records = new Map();
    let space, collection, owner, counter = 0;
    function response(status, body, etag) { return new Response(body === undefined ? null : JSON.stringify(body), { status, headers: etag ? { ETag: etag } : {} }); }
    async function fetcher(url, init) {
        calls.push({ url, init });
        if (url === `${origin}/service` && init.method === 'GET') return response(200, { specs: { 'https://w3id.org/pws': [{ version: '0.5', spaces: `${origin}/spaces/`, features: ['listing', 'collection-management'] }] } });
        const keyId = init.headers?.Authorization?.match(/keyId="([^"]+)"/)?.[1];
        if (url === `${origin}/spaces/` && init.method === 'POST') {
            const body = JSON.parse(init.body);
            assert.equal(body.controller, keyId.split('#')[0]);
            owner = keyId;
            space = `${origin}/space/${body.id}/`;
            return response(201);
        }
        if (!keyId || keyId !== owner) return response(404);
        if (url === space && init.method === 'POST') {
            collection = `${space}${JSON.parse(init.body).id}/`;
            return response(201);
        }
        if (url === collection && init.method === 'GET') return response(200, { items: [...records.keys()].map(id => ({ id })) });
        assert.ok(url.startsWith(collection));
        const id = url.slice(collection.length);
        const existing = records.get(id);
        if (init.method === 'PUT') {
            const body = JSON.parse(init.body);
            assert.deepEqual(Object.keys(body).sort(), ['key', 'value']);
            assert.equal(id, await resourceIdForKey(body.key, crypto));
            assert.ok(Buffer.from(body.value, 'base64').length >= 28);
            assert.ok(!init.body.includes('Synthetic café') && !init.body.includes('synthetic-not-a-credential') && !init.body.includes('日本語'));
            if (init.headers['If-None-Match'] === '*' && existing) return response(412);
            if (init.headers['If-Match'] && init.headers['If-Match'] !== existing?.etag) return response(412);
            records.set(id, { body, etag: `"${++counter}"` });
            return response(204);
        }
        if (init.method === 'DELETE') {
            assert.equal(init.headers['If-Match'], existing.etag);
            records.delete(id);
            return response(204);
        }
        if (init.method === 'GET') return existing ? response(200, existing.body, existing.etag) : response(404);
        assert.fail(`Unexpected ${init.method} ${url}`);
    }
    return { calls, records, fetcher };
}

test('arbitrary legacy keys map to stable bounded path segments', async () => {
    const keys = ['a:b', 'a/b', 'meta', '日本語', '\ud800', '\ufffd', 'a'.repeat(1000)];
    const ids = await Promise.all(keys.map(key => resourceIdForKey(key, crypto)));
    assert.equal(new Set(ids).size, keys.length);
    assert.ok(ids.every(id => /^kv-[a-f0-9]{64}$/.test(id)));
    assert.equal(ids[0], await resourceIdForKey(keys[0], crypto));
    await assert.rejects(resourceIdForKey('', crypto), /non-empty/);
});

test('actual CList crypto helpers and KV envelopes round-trip through mocked PWS', async () => {
    const mock = mockServer();
    const log = [];
    const result = await runEncryptedKvExperiment(origin, line => log.push(line), { ...helpers, fetcher: mock.fetcher });
    assert.equal(result.passed, 14);
    assert.match(log.at(-1), /^PASS: 14 encrypted KV/);
    assert.equal(mock.records.size, 1);
    assert.equal(mock.calls.filter(call => call.init.method === 'DELETE').length, 1);
    assert.ok(!log.join('\n').includes('synthetic-not-a-credential'));
});

test('wrong key or changed ciphertext is rejected by the actual CList crypto helper', async () => {
    const key = await helpers.deriveEncKey('synthetic-password', 'synthetic-user');
    const wrong = await helpers.deriveEncKey('different-password', 'synthetic-user');
    const ciphertext = await helpers.encryptWithKey(key, 'synthetic JSON');
    const bytes = Buffer.from(ciphertext, 'base64');
    bytes[bytes.length - 1] ^= 1;
    await assert.rejects(helpers.decryptWithKey(wrong, ciphertext));
    await assert.rejects(helpers.decryptWithKey(key, bytes.toString('base64')));
});

test('mismatched listed key and resource ID stops without further writes', async () => {
    const mock = mockServer();
    let corrupted = false;
    const fetcher = async (url, init) => {
        const response = await mock.fetcher(url, init);
        if (init.method === 'GET' && /\/kv-[a-f0-9]{64}$/.test(url) && response.ok && !corrupted) {
            corrupted = true;
            const record = await response.json();
            return new Response(JSON.stringify({ ...record, key: 'wrong-key' }), { status: 200 });
        }
        return response;
    };
    await assert.rejects(runEncryptedKvExperiment(origin, () => {}, { ...helpers, fetcher }), /key does not match/);
    assert.equal(mock.calls.filter(call => call.init.method === 'PUT').length, 3); // two adds + refused duplicate
    assert.equal(mock.calls.filter(call => call.init.method === 'DELETE').length, 0);
});

test('uncertain write is not replayed', async () => {
    const mock = mockServer();
    let attempts = 0;
    const fetcher = async (url, init) => {
        if (init.method === 'PUT') { attempts++; throw new Error('lost connection'); }
        return mock.fetcher(url, init);
    };
    await assert.rejects(runEncryptedKvExperiment(origin, () => {}, { ...helpers, fetcher }), /Write outcome unknown/);
    assert.equal(attempts, 1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { webcrypto as crypto } from 'node:crypto';
import { createPersistentTest, recoverPersistentTest } from './persistent-identity.mjs';

const context = vm.createContext({ window: { crypto }, crypto, TextEncoder, TextDecoder, Uint8Array, btoa, atob });
vm.runInContext(readFileSync(new URL('../../js/core/crypto_utils.js', import.meta.url), 'utf8'), context);
const helpers = { crypto, deriveEncKey: context.deriveEncKey, encryptWithKey: context.encryptWithKey, decryptWithKey: context.decryptWithKey };
const password = 'test only passphrase';

test('protected recovery receipt survives serialization and restores original signed access', async () => {
    let saved, owner, record, target;
    const calls = [];
    const fetcher = async (url, init) => {
        assert.ok(saved);
        calls.push(init.method);
        const id = init.headers.Authorization.match(/keyId="([^"]+)"/)[1];
        if (!owner) owner = id;
        assert.equal(id, owner);
        if (init.method === 'POST') return new Response(null, { status: 201 });
        if (init.method === 'PUT') { record = JSON.parse(init.body); target = url; return new Response(null, { status: 204 }); }
        assert.equal(url, target);
        return new Response(JSON.stringify(record), { status: 200 });
    };
    await createPersistentTest('http://localhost:3002', password, receipt => { saved = JSON.stringify(receipt); }, () => {}, { ...helpers, fetcher });
    assert.deepEqual(Object.keys(JSON.parse(saved)).sort(), ['encrypted', 'username', 'version']);
    assert.ok(!saved.includes(password) && !saved.includes(owner));
    const log = [];
    await recoverPersistentTest(JSON.parse(saved), password, line => log.push(line), { ...helpers, fetcher });
    assert.deepEqual(calls, ['POST', 'POST', 'PUT', 'GET']);
    assert.match(log.at(-1), /PASS: 4 persistent identity live checks/);
    await assert.rejects(recoverPersistentTest(JSON.parse(saved), 'wrong test passphrase', () => {}, { ...helpers, fetcher }));
    assert.equal(calls.length, 4);
});

test('failure saving receipt prevents remote writes', async () => {
    let calls = 0;
    await assert.rejects(createPersistentTest('http://localhost:3002', password, () => { throw new Error('storage failure'); }, () => {}, { ...helpers, fetcher: async () => { calls++; } }), /storage failure/);
    assert.equal(calls, 0);
});

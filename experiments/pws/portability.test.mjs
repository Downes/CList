import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { webcrypto as crypto, createHash, createPublicKey, verify } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { generateIdentity, signedRequest } from './pws-client.mjs';
import { runPortabilityExperiment } from './portability.mjs';

const source = 'http://localhost:3002', destination = 'http://localhost:3003';
const ctx = vm.createContext({ window: { crypto }, crypto, TextEncoder, TextDecoder, Uint8Array, btoa, atob });
vm.runInContext(readFileSync(new URL('../../js/core/crypto_utils.js', import.meta.url), 'utf8'), ctx);
const helpers = { crypto, deriveEncKey: ctx.deriveEncKey, encryptWithKey: ctx.encryptWithKey, decryptWithKey: ctx.decryptWithKey };

test('archive signature covers exact binary bytes and content type', async () => {
    const owner = await generateIdentity(crypto);
    const archive = Uint8Array.of(0, 128, 255, 10);
    const url = `${destination}/space/example/import`;
    const request = await signedRequest(owner, 'POST', url, { archive, crypto, now: 1800000000000 });
    assert.deepEqual(request.body, archive);
    assert.equal(request.headers['Content-Type'], 'application/x-tar');
    const digest = 'mh=u' + Buffer.concat([Buffer.from([0x12, 0x20]), createHash('sha256').update(archive).digest()]).toString('base64url');
    assert.equal(request.headers.Digest, digest);
    const values = { '(key-id)': owner.keyId, '(created)': '1800000000', '(expires)': '1800000120', '(request-target)': 'post /space/example/import', host: 'localhost:3003', 'capability-invocation': request.headers['Capability-Invocation'], 'content-type': 'application/x-tar', digest };
    const headers = request.headers.Authorization.match(/headers="([^"]+)"/)[1].split(' ');
    assert.ok(headers.includes('digest') && headers.includes('content-type'));
    const key = createPublicKey({ key: Buffer.from(await crypto.subtle.exportKey('spki', owner.publicKey)), type: 'spki', format: 'der' });
    assert.ok(verify(null, Buffer.from(headers.map(h => `${h}: ${values[h]}`).join('\n')), key, Buffer.from(request.headers.Authorization.match(/signature="([^"]+)"/)[1], 'base64')));
    await assert.rejects(signedRequest(owner, 'POST', url, { archive, body: {}, crypto }), /Invalid archive/);
});

test('two-origin portability workflow passes archive unchanged and reissues URL-bound grant', async () => {
    const spaces = new Map(), calls = [];
    let archive, sourceRecord, owner;
    const response = (status, data) => new Response(data === undefined ? null : JSON.stringify(data), { status });
    async function fetcher(url, init) {
        calls.push({ url, init });
        const u = new URL(url), origin = u.origin;
        if (u.pathname === '/service') return response(200, { specs: { 'https://w3id.org/pws': [{ version: '0.5', spaces: `${origin}/spaces/`, features: ['export'], originId: origin }] } });
        const invoker = init.headers.Authorization.match(/keyId="([^"]+)"/)[1].split('#')[0];
        if (u.pathname === '/spaces/') {
            const body = JSON.parse(init.body);
            owner ??= invoker;
            assert.equal(body.controller, owner);
            spaces.set(origin, { ...body });
            return response(201);
        }
        const space = spaces.get(origin);
        const grant = init.headers['Capability-Invocation'].match(/capability="([^"]+)"/)?.[1];
        if (invoker !== owner) {
            if (!grant || init.method !== 'GET') return response(404);
            const capability = JSON.parse(gunzipSync(Buffer.from(grant, 'base64url')));
            return capability.invocationTarget === url && capability.controller === invoker ? response(200, space.record) : response(404);
        }
        if (url.endsWith('/export')) {
            archive = Buffer.from(JSON.stringify(space));
            return new Response(archive, { status: 200, headers: { 'Content-Type': 'application/x-tar' } });
        }
        if (url.endsWith('/import')) {
            assert.deepEqual(Buffer.from(init.body), archive);
            assert.equal(init.headers['Content-Type'], 'application/x-tar');
            Object.assign(space, JSON.parse(Buffer.from(init.body).toString()));
            return response(200, { collectionsCreated: 1, resourcesCreated: 1, spaceMetadata: 'restored' });
        }
        if (init.method === 'POST') return response(201);
        if (init.method === 'PUT') {
            assert.equal(origin, source);
            sourceRecord = space.record = JSON.parse(init.body);
            return response(201);
        }
        if (url.endsWith('/meta')) return response(200, space);
        return space.record ? response(200, space.record) : response(404);
    }
    const result = await runPortabilityExperiment(source, destination, () => {}, { ...helpers, fetcher });
    assert.equal(result.passed, 11);
    assert.deepEqual(spaces.get(destination).record, sourceRecord);
    assert.equal(calls.filter(c => c.url.endsWith('/import')).length, 1);
    assert.equal(calls.filter(c => c.init.method === 'DELETE').length, 0);
    await assert.rejects(runPortabilityExperiment(source, source, () => {}, { ...helpers, fetcher }), /two different/);
});

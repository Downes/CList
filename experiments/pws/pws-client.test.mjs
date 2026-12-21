import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto, createHash, verify, createPublicKey } from 'node:crypto';
import { base58, generateIdentity, localServer, signedRequest, runExperiment } from './pws-client.mjs';

const origin = 'http://localhost:3002';
const crypto = webcrypto;

test('base58 known vectors and DID multikey public bytes', async () => {
    assert.equal(base58(Uint8Array.of(0, 0, 1)), '112');
    assert.equal(base58(new TextEncoder().encode('Hello World')), 'JxF12TrwUP45BMd');
    const identity = await generateIdentity(crypto);
    assert.match(identity.did, /^did:key:z6Mk[1-9A-HJ-NP-Za-km-z]+$/);
    assert.equal(identity.keyId, `${identity.did}#${identity.did.split(':').pop()}`);
    assert.equal(identity.privateKey.extractable, false);
});

test('local-only endpoint validation', () => {
    assert.equal(localServer(origin), origin);
    for (const url of ['https://example.com', 'http://localhost.evil.test', 'http://user@localhost', 'http://localhost/spaces/', 'http://localhost/?x=y']) {
        assert.throws(() => localServer(url), /loopback/);
    }
});

test('signed JSON body and conditional header verify using independent Node crypto', async () => {
    const identity = await generateIdentity(crypto);
    const target = `${origin}/space/foo/records/bar`;
    const init = await signedRequest(identity, 'PUT', target, { body: { value: 'é' }, precondition: ['If-Match', '"1"'], now: 1700000000000, crypto });
    const h = init.headers;
    const digest = 'mh=u' + Buffer.concat([Buffer.from([18, 32]), createHash('sha256').update(init.body).digest()]).toString('base64url');
    assert.equal(h.Digest, digest);
    assert.equal(h['Capability-Invocation'], `zcap id="urn:zcap:root:${encodeURIComponent(target)}",action="PUT"`);
    const signature = Buffer.from(h.Authorization.match(/signature="([^"]+)"/)[1], 'base64');
    const canonical = [`(key-id): ${identity.keyId}`, '(created): 1700000000', '(expires): 1700000120', '(request-target): put /space/foo/records/bar', 'host: localhost:3002', `capability-invocation: ${h['Capability-Invocation']}`, 'content-type: application/json', `digest: ${digest}`, 'if-match: "1"'].join('\n');
    const pub = createPublicKey({ key: Buffer.from(await crypto.subtle.exportKey('spki', identity.publicKey)), format: 'der', type: 'spki' });
    assert.equal(verify(null, Buffer.from(canonical), pub, signature), true);
    assert.equal(verify(null, Buffer.from(canonical.replace('if-match: "1"', 'if-match: "2"')), pub, signature), false);
    assert.equal(init.redirect, 'error');
    assert.equal(init.credentials, 'omit');
});

test('bodyless GET signs the query but roots the capability at the path', async () => {
    const identity = await generateIdentity(crypto);
    const path = `${origin}/space/foo/records/`;
    const init = await signedRequest(identity, 'GET', `${path}?limit=1`, { crypto });
    assert.equal(init.headers['Capability-Invocation'], `zcap id="urn:zcap:root:${encodeURIComponent(path)}",action="GET"`);
    assert.equal(init.headers.Digest, undefined);
    assert.equal(init.body, undefined);
});

function mockServer() {
    let space, collection, resource, owner, body, version = 0;
    const calls = [];
    const response = (status, data, etag) => new Response(data === undefined ? null : JSON.stringify(data), { status, headers: etag ? { ETag: etag } : {} });
    const etag = () => `"${version}"`;
    async function fetcher(url, init) {
        calls.push([url, init]);
        const auth = init.headers?.Authorization;
        const key = auth?.match(/keyId="([^"]+)"/)?.[1];
        if (url === `${origin}/service` && init.method === 'GET') return response(200, { specs: { 'https://w3id.org/pws': [{ version: '0.5', features: ['listing', 'collection-management'], spaces: `${origin}/spaces/` }] } });
        if (url === `${origin}/spaces/` && init.method === 'POST') {
            const data = JSON.parse(init.body);
            owner = key;
            assert.equal(data.controller, owner.split('#')[0]);
            space = `${origin}/space/${data.id}/`;
            return response(201);
        }
        if (key !== owner) return response(404);
        if (url === space && init.method === 'POST') {
            collection = `${space}${JSON.parse(init.body).id}/`;
            return response(201);
        }
        if (url === collection && init.method === 'GET') return response(200, { items: [{ id: resource.split('/').pop() }] });
        assert.ok(url.startsWith(collection));
        if (init.method === 'PUT') {
            if (init.headers['If-None-Match'] === '*' && body) return response(412);
            if (init.headers['If-Match'] && init.headers['If-Match'] !== etag()) return response(412);
            resource = url;
            body = JSON.parse(init.body);
            version++;
            return response(204);
        }
        if (init.method === 'DELETE') {
            assert.equal(init.headers['If-Match'], etag());
            assert.equal(url, resource);
            body = null;
            return response(204);
        }
        if (init.method === 'GET') return body ? response(200, body, etag()) : response(404);
        assert.fail(`Unexpected request: ${init.method} ${url}`);
    }
    return { fetcher, calls };
}

test('complete workflow against a mocked HTTP server, including denial and conflicting writes', async () => {
    const { fetcher, calls } = mockServer();
    const lines = [];
    const result = await runExperiment(origin, line => lines.push(line), { fetcher, crypto });
    assert.equal(result.passed, 14);
    assert.equal(calls.filter(([, init]) => init.method === 'DELETE').length, 1);
    assert.match(lines.at(-1), /^PASS: 14/);
});

test('uncertain write stops workflow without replay', async () => {
    const { fetcher, calls } = mockServer();
    let writes = 0;
    const failWrite = async (url, init) => {
        if (init.method === 'POST') { writes++; throw new Error('connection lost'); }
        return fetcher(url, init);
    };
    await assert.rejects(runExperiment(origin, () => {}, { fetcher: failWrite, crypto }), /Write outcome unknown/);
    assert.equal(writes, 1);
    assert.equal(calls.length, 1);
});

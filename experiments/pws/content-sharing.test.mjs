import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto as crypto, createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { generateIdentity, signedRequest } from './pws-client.mjs';
import { runContentSharingExperiment } from './content-sharing.mjs';

const origin = 'http://localhost:3002';
test('native content uses exact binary bytes and signed media type/digest', async () => {
    const identity = await generateIdentity(crypto), content = Uint8Array.of(0, 128, 255);
    const request = await signedRequest(identity, 'PUT', `${origin}/space/test/docs/image.png`, { content, contentType: 'image/png', crypto });
    assert.deepEqual(request.body, content);
    assert.equal(request.headers['Content-Type'], 'image/png');
    assert.equal(request.headers.Digest, 'mh=u' + Buffer.concat([Buffer.from([0x12, 0x20]), createHash('sha256').update(content).digest()]).toString('base64url'));
    assert.match(request.headers.Authorization, /headers="[^"]*content-type digest/);
    await assert.rejects(signedRequest(identity, 'PUT', `${origin}/space/test/docs/image.png`, { content, contentType: 'application/json', crypto }), /Invalid experimental content/);
});

test('content workflow exercises public policy, scoped read/write grant and revocation', async () => {
    const resources = new Map(); let owner, publicCollection, revoked, writes = 0;
    const reply = (status, body, headers) => new Response(body, { status, headers });
    async function fetcher(url, init) {
        const key = init.headers?.Authorization?.match(/keyId="([^"]+)"/)?.[1].split('#')[0];
        if (url === `${origin}/spaces/`) { owner = key; return reply(201, null); }
        if (url.includes('/zcaps/revocations/')) {
            assert.equal(key, owner);
            const grant = JSON.parse(init.body);
            assert.ok(url.endsWith(encodeURIComponent(grant.id)));
            revoked = grant.id;
            return reply(204, null);
        }
        if (init.method === 'POST' && key === owner) return reply(201, null);
        if (url.endsWith('/policy') && key === owner) {
            assert.deepEqual(JSON.parse(init.body), { type: 'PublicCanRead' });
            publicCollection = url.slice(0, -'policy'.length);
            return reply(201, null);
        }
        const encoded = init.headers?.['Capability-Invocation']?.match(/capability="([^"]+)"/)?.[1];
        const grant = encoded && JSON.parse(gunzipSync(Buffer.from(encoded, 'base64url')));
        const authorized = key === owner || (grant && grant.id !== revoked && grant.controller === key && grant.invocationTarget === url && grant.allowedAction.includes(init.method));
        if (init.method === 'GET' && (authorized || (publicCollection && url.startsWith(publicCollection)))) {
            if (url === publicCollection) return reply(200, JSON.stringify({ items: [...resources.keys()].filter(path => path.startsWith(url)).map(path => ({ id: path.slice(url.length) })) }));
            const record = resources.get(url);
            return record ? reply(200, record.body, { 'Content-Type': record.type, ETag: record.etag }) : reply(404, null);
        }
        if (init.method === 'PUT' && authorized) {
            if (grant) { assert.equal(init.headers['If-Match'], resources.get(url).etag); assert.deepEqual(grant.allowedAction, ['GET', 'PUT']); }
            const existed = resources.has(url);
            resources.set(url, { body: init.body, type: init.headers['Content-Type'], etag: `"${++writes}"` });
            return reply(existed ? 204 : 201, null);
        }
        return reply(404, null);
    }
    assert.equal((await runContentSharingExperiment(origin, () => {}, { fetcher, crypto })).passed, 13);
    assert.equal(writes, 6);
    assert.ok(revoked);
});

// Run only inside the image with the exact upstream runtime installed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createCListApp } from './server.mjs';
import { Ed25519VerificationKey } from '@interop/ed25519-verification-key';
import { signCapabilityInvocation } from '@interop/http-signature-zcap-invoke';

test('pinned PWS runtime composition: admin settings, CORS, fail-closed provisioning and native signature required', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'clist-pws-integration-'));
    const server = 'https://pilot.example';
    const { app } = createCListApp({ logger: false, env: { SERVER_URL: server, WAS_DATA_DIR: join(dir, 'pws'), CLIST_ADMIN_DATA_DIR: join(dir, 'admin'), KVSTORE_URL: 'https://kvstore.mooc.ca', ADMIN_USERNAMES: 'downes', STORAGE_LIMIT_PER_SPACE: '67108864', MAX_UPLOAD_BYTES: '16777216', MAX_SPACES_PER_CONTROLLER: '5', MAX_COLLECTIONS_PER_SPACE: '20' }, fetcher: async (url, options) => {
        assert.equal(url, 'https://kvstore.mooc.ca/auth/verify');
        return Response.json({ username: options.headers.Authorization === 'Bearer test-admin' ? 'downes' : 'user' });
    } });
    try {
        await app.ready();
        const headers = { authorization: 'Bearer test-admin', origin: 'https://ple.mooc.ca' };
        const admin = (method, payload, auth = headers) => app.inject({ method, url: '/admin/settings', headers: auth, payload });
        assert.equal((await admin('GET', undefined, {})).statusCode, 401);
        assert.equal((await admin('GET', undefined, { authorization: 'Bearer test-user' })).statusCode, 403);
        const read = await admin('GET');
        assert.equal(read.statusCode, 200);
        assert.equal(read.headers['access-control-allow-origin'], '*');
        assert.equal(read.json().values.PROVISIONING_ENABLED, 'false');
        assert.equal((await app.inject({ method: 'OPTIONS', url: '/spaces/', headers: { origin: 'https://ple.mooc.ca', 'access-control-request-method': 'POST', 'access-control-request-headers': 'authorization,capability-invocation,digest,content-type,x-clist-authorization' } })).statusCode, 204);
        const payload = { id: randomUUID(), type: ['Space'], name: 'Synthetic' };
        assert.equal((await app.inject({ method: 'POST', url: '/spaces/', payload })).statusCode, 403);
        assert.equal((await admin('PUT', { PROVISIONING_ENABLED: 'true' })).statusCode, 200);
        assert.equal((await app.inject({ method: 'POST', url: '/spaces/', payload })).statusCode, 403);
        assert.equal((await app.inject({ method: 'POST', url: '/spaces/', payload, headers: { 'x-clist-authorization': 'Bearer test-user' } })).statusCode, 403);
        assert.notEqual((await app.inject({ method: 'POST', url: '/spaces/', payload, headers: { 'x-clist-authorization': 'Bearer test-admin' } })).statusCode, 201);
        assert.equal((await app.inject({ method: 'POST', url: '/kms/keystores', payload, headers })).statusCode, 404);
        assert.equal((await app.inject({ method: 'GET', url: '/service' })).statusCode, 200);
        const key = await Ed25519VerificationKey.generate({ seed: crypto.getRandomValues(new Uint8Array(32)) });
        const signer = key.didKeySigner();
        const controller = `did:key:${key.fingerprint()}`;
        const body = { ...payload, controller };
        async function signed(method, path, json, extra = {}) {
            const url = server + path;
            const signedHeaders = await signCapabilityInvocation({ url, method, headers: { date: new Date().toUTCString() }, ...(json === undefined ? {} : { json }), capability: 'urn:zcap:root:' + encodeURIComponent(url), capabilityAction: method, invocationSigner: signer });
            return app.inject({ method, url: path, headers: { ...signedHeaders, ...extra, host: new URL(server).host }, ...(json === undefined ? {} : { payload: JSON.stringify(json) }) });
        }
        assert.equal((await signed('POST', '/spaces/', body)).statusCode, 403);
        const created = await signed('POST', '/spaces/', body, { 'x-clist-authorization': 'Bearer test-admin' });
        assert.equal(created.statusCode, 201, created.body);
        assert.equal((await admin('PUT', { PROVISIONING_ENABLED: 'false' })).statusCode, 200);
        const meta = await signed('GET', `/space/${body.id}/meta`);
        assert.equal(meta.statusCode, 200, meta.body);
        assert.equal(meta.json().controller, controller);
        assert.equal((await signed('POST', '/spaces/', { ...body, id: randomUUID() }, { 'x-clist-authorization': 'Bearer test-admin' })).statusCode, 403);
    } finally { await app.close(); rmSync(dir, { recursive: true, force: true }); }
});

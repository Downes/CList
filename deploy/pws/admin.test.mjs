import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openSettings, createAdminVerifier, createProvisioningGate, registerAdminSettings } from './admin.mjs';

test('configured KVStore verification pins origin, rejects unavailable and non-admin', async () => {
    let called = 0;
    const verify = createAdminVerifier({ kvstoreUrl: 'https://kvstore.mooc.ca', adminUsernames: 'downes', fetcher: async (url, options) => {
        called++;
        assert.equal(url, 'https://kvstore.mooc.ca/auth/verify');
        assert.equal(options.redirect, 'error');
        if (options.headers.Authorization === 'Bearer unavailable') throw Error('network');
        if (options.headers.Authorization === 'Bearer invalid') return new Response(null, { status: 401 });
        return Response.json({ username: options.headers.Authorization === 'Bearer admin' ? 'downes' : 'other' });
    } });
    assert.equal(await verify(null), 401);
    assert.equal(await verify('Bearer x, Bearer admin'), 401);
    assert.equal(called, 0);
    assert.equal(await verify('Bearer invalid'), 401);
    assert.equal(await verify('Bearer unavailable'), 503);
    assert.equal(await verify('Bearer user'), 403);
    assert.equal(await verify('Bearer admin'), 200);
    assert.throws(() => createAdminVerifier({ kvstoreUrl: 'http://kvstore.mooc.ca', adminUsernames: 'downes' }));
});

test('admin settings default closed, persist, validate, and gate never skips DID verification', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'clist-pws-admin-'));
    const file = join(dir, 'settings.sqlite');
    let settings = openSettings(file);
    try {
        const verifyAdmin = async header => header === 'Bearer admin' ? 200 : 403;
        const routes = new Map();
        registerAdminSettings({ get: (path, fn) => routes.set('GET', fn), put: (path, opts, fn) => routes.set('PUT', fn) }, { settings, verifyAdmin });
        async function call(method, token, body) {
            let status = 200, output;
            const reply = { header: () => reply, code: n => { status = n; return reply; }, send: data => { output = data; return reply; } };
            const result = await routes.get(method)({ headers: { authorization: token }, body }, reply);
            return { status, data: output ?? result };
        }
        const request = { routeOptions: { url: '/spaces/' }, headers: { 'x-clist-authorization': 'Bearer admin' } };
        const gate = createProvisioningGate({ settings, verifyAdmin });
        assert.equal(await gate({ request }), 'deny');
        assert.equal((await call('GET', 'Bearer user')).status, 403);
        assert.equal((await call('GET', 'Bearer admin')).data.values.PROVISIONING_ENABLED, 'false');
        assert.equal((await call('PUT', 'Bearer user', { PROVISIONING_ENABLED: 'true' })).status, 403);
        assert.equal((await call('PUT', 'Bearer admin', { PROVISIONING_ENABLED: 'true', extra: 'oops' })).status, 400);
        assert.equal(settings.enabled(), false);
        assert.equal((await call('PUT', 'Bearer admin', { PROVISIONING_ENABLED: 'true' })).data.values.PROVISIONING_ENABLED, 'true');
        assert.equal(await gate({ request }), 'verify');
        assert.equal(await gate({ request: { ...request, headers: { authorization: 'Bearer admin' } } }), 'deny');
        assert.equal(await gate({ request: { ...request, routeOptions: { url: '/kms/keystores' } } }), 'deny');
        settings.close(); settings = openSettings(file);
        assert.equal(settings.enabled(), true);
    } finally { settings.close(); rmSync(dir, { recursive: true, force: true }); }
});

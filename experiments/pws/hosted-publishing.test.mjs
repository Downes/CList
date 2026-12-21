import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto as crypto } from 'node:crypto';
import { generateIdentity, signedRequest, signedHostedPilotRequest } from './pws-client.mjs';
import { runHostedPublishing } from './hosted-publishing.mjs';

const origin = 'https://pws.mooc.ca';
test('hosted signer is fixed to pilot host and UUID Space paths, local signer stays loopback-only', async () => {
    const identity = await generateIdentity(crypto);
    await assert.rejects(signedRequest(identity, 'POST', origin + '/spaces/', { body: {}, crypto }), /loopback/);
    for (const url of ['https://evil.invalid/spaces/', 'https://pws.mooc.ca.evil.invalid/spaces/', origin + '/admin/settings', origin + '/space/not-uuid/']) await assert.rejects(signedHostedPilotRequest(identity, 'POST', url, { body: {}, crypto }), /target/);
    const init = await signedHostedPilotRequest(identity, 'POST', origin + '/spaces/', { body: {}, crypto });
    assert.equal(init.redirect, 'error');
    assert.equal(init.credentials, 'omit');
});

test('hosted publication sends admin token exactly once after saving only synthetic key', async () => {
    let saved, published = false, html, calls = 0, adminCalls = 0;
    const receipt = { get: async () => saved, add: async value => { assert.equal(saved, undefined); saved = structuredClone(value); } };
    const fetcher = async (url, init) => {
        calls++;
        assert.equal(new URL(url).origin, origin);
        assert.equal(init.redirect, 'error');
        if (url.endsWith('/service')) return Response.json({ specs: { 'https://w3id.org/pws': [{ version: '0.5', spaces: origin + '/spaces/', features: ['collection-management', 'policy'] }] } });
        assert.ok(saved?.identity.privateKey);
        const header = init.headers?.['X-CList-Authorization'];
        if (header) { adminCalls++; assert.equal(url, origin + '/spaces/'); assert.equal(init.method, 'POST'); assert.equal(header, 'Bearer synthetic-session'); assert.match(init.headers.Authorization, /^Signature /); }
        if (url === origin + '/spaces/') return new Response(null, { status: header ? 201 : 403 });
        if (url.endsWith('/policy')) { published = true; return new Response(null, { status: 201 }); }
        if (init.method === 'POST') return new Response(null, { status: 201 });
        if (init.method === 'PUT') { html = init.body; return new Response(null, { status: 201 }); }
        return published ? new Response(html, { headers: { 'Content-Type': 'text/html' } }) : new Response(null, { status: 404 });
    };
    const lines = [];
    const options = { getAdminToken: () => 'synthetic-session', receipt, report: line => lines.push(line), crypto, fetcher };
    assert.equal((await runHostedPublishing(options)).passed, 7);
    assert.equal(adminCalls, 1);
    assert.equal(calls, 8);
    assert.deepEqual(Object.keys(saved).sort(), ['id', 'identity']);
    assert.ok(!lines.join('\n').includes('synthetic-session'));
    await assert.rejects(runHostedPublishing(options), /previous test receipt/);
    assert.equal(calls, 8);
});

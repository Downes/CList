// Service tokens (docs/service-authentication.md §5, §6.1–6.2, §10.1–10.5): the real
// module with a scripted fetch. No network; the session token must reach only the issuer.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');

const ctx = vm.createContext({
    window: { CList: { keys: {}, config: {}, state: {} }, location: { protocol: 'https:' } },
    getSiteSpecificCookie: () => null,
    URL, URLSearchParams, Headers, Response, AbortController, TextEncoder, TextDecoder, setTimeout, clearTimeout, Promise, JSON, Date,
});
vm.runInContext(fs.readFileSync('js/accounts/service-tokens.js', 'utf8'), ctx, { filename: 'service-tokens.js' });
const { createServiceTokens, serviceAuthCanonicalOrigin } = ctx;

const ISSUER = 'https://kv.example', SERVICE = 'https://bin.example';
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const metadata = (over = {}) => ({ issuer: ISSUER, token_endpoint: ISSUER + '/auth/token', revocation_endpoint: ISSUER + '/auth/revoke',
    jwks_uri: ISSUER + '/.well-known/jwks.json', grant_types_supported: ['urn:ietf:params:oauth:grant-type:token-exchange'], ...over });
const serviceDoc = (entry = {}, url = SERVICE + '/.well-known/clist-service.json') => ({ url,
    specs: { 'https://w3id.org/clist/service-auth': [{ version: '1.0', credentials: ['service-token'], issuerTrust: 'allowlist', issuers: [ISSUER], ...entry }] } });

// A scripted world: routes map URL → handler(init) returning a Response.
function world({ routes = {}, session = {} } = {}) {
    let now = 1_000_000, issued = 0;
    const calls = [], state = { issuer: ISSUER, account: 'alice', token: 'session-secret', epoch: 0, local: false, fileProtocol: false, ...session };
    const table = {
        [ISSUER + '/.well-known/oauth-authorization-server']: () => json(metadata()),
        [ISSUER + '/.well-known/clist-service.json']: () => new Response('missing', { status: 404 }),
        [SERVICE + '/.well-known/clist-service.json']: () => json(serviceDoc()),
        [ISSUER + '/auth/token']: () => json({ access_token: 'svc-' + (++issued), issued_token_type: 'urn:ietf:params:oauth:token-type:access_token', token_type: 'Bearer', expires_in: 600 }),
        [ISSUER + '/auth/revoke']: () => json({}),
        [SERVICE + '/']: () => json({ id: 'p1', url: SERVICE + '/alice/p1' }),
        ...routes,
    };
    const fetch = async (url, init = {}) => {
        const headers = new Headers(init.headers || {});
        calls.push({ url, method: init.method || 'GET', auth: headers.get('Authorization'), body: init.body ? String(init.body) : '', init });
        const handler = table[url];
        if (!handler) throw new Error('Unexpected request ' + url);
        return handler(init, calls.length);
    };
    const tokens = createServiceTokens({ fetch, now: () => now, session: () => ({ ...state }), timeoutMs: 30 });
    return { tokens, calls, state, advance: ms => { now += ms; }, exchanges: () => calls.filter(c => c.url === ISSUER + '/auth/token') };
}
// The session token may appear only in requests to the issuer's token and revocation endpoints.
function assertSessionTokenOnlyAtIssuer(calls) {
    for (const c of calls) if (JSON.stringify([c.auth, c.body, c.url]).includes('session-secret'))
        assert.ok([ISSUER + '/auth/token', ISSUER + '/auth/revoke'].includes(c.url), 'session token leaked to ' + c.url);
}
async function code(promise) { try { await promise; } catch (error) { return error.code; } return 'no error'; }

test('canonical origins: https, no path, query, fragment or user info', () => {
    assert.equal(serviceAuthCanonicalOrigin('https://bin.example'), 'https://bin.example');
    assert.equal(serviceAuthCanonicalOrigin('https://bin.example/'), 'https://bin.example');
    for (const bad of ['http://bin.example', 'https://bin.example/sub', 'https://bin.example?x=1', 'https://u:p@bin.example', 'https://bin.example#f', 'bin.example', '', null])
        assert.equal(serviceAuthCanonicalOrigin(bad), null, String(bad));
});

test('exchange sends the RFC 8693 form to the issuer and only the service token to the service', async () => {
    const w = world();
    const resp = await w.tokens.fetchWithServiceToken(SERVICE, SERVICE + '/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    assert.equal(resp.status, 200);
    const form = new URLSearchParams(w.exchanges()[0].body);
    assert.equal(form.get('grant_type'), 'urn:ietf:params:oauth:grant-type:token-exchange');
    assert.equal(form.get('client_id'), 'clist');
    assert.equal(form.get('subject_token'), 'session-secret');
    assert.equal(form.get('subject_token_type'), 'urn:ietf:params:oauth:token-type:access_token');
    assert.deepEqual(form.getAll('resource'), [SERVICE]);
    assert.equal(form.get('requested_token_type'), 'urn:ietf:params:oauth:token-type:access_token');
    assert.equal(w.calls.find(c => c.url === SERVICE + '/').auth, 'Bearer svc-1');
    for (const c of w.calls.filter(c => c.method === 'GET')) {
        assert.equal(c.init.credentials, 'omit'); assert.equal(c.init.redirect, 'error'); assert.equal(c.auth, null);
    }
    assertSessionTokenOnlyAtIssuer(w.calls);
});

test('tokens are cached, renewed at 80% of their lifetime, and concurrent requests share one exchange', async () => {
    const w = world();
    const [a, b] = await Promise.all([w.tokens.tokenFor(SERVICE), w.tokens.tokenFor(SERVICE)]);
    assert.equal(a, 'svc-1'); assert.equal(b, 'svc-1'); assert.equal(w.exchanges().length, 1);
    w.advance(479_000); assert.equal(await w.tokens.tokenFor(SERVICE), 'svc-1');
    w.advance(2_000); assert.equal(await w.tokens.tokenFor(SERVICE), 'svc-2'); assert.equal(w.exchanges().length, 2);
});

test('a 401 renews once and retries once, never more', async () => {
    let n = 0;
    const w = world({ routes: { [SERVICE + '/']: () => json({}, ++n < 3 ? 401 : 200) } });
    const resp = await w.tokens.fetchWithServiceToken(SERVICE, SERVICE + '/', { method: 'POST' });
    assert.equal(resp.status, 401);
    assert.equal(w.calls.filter(c => c.url === SERVICE + '/').length, 2);
    assert.deepEqual(w.calls.filter(c => c.url === SERVICE + '/').map(c => c.auth), ['Bearer svc-1', 'Bearer svc-2']);
});

test('file:// and Local mode never obtain or send tokens', async () => {
    for (const [session, expected] of [[{ fileProtocol: true }, 'file_protocol'], [{ local: true }, 'local_mode'], [{ token: null }, 'no_session'], [{ issuer: 'http://kv.example' }, 'bad_issuer']]) {
        const w = world({ session });
        assert.equal(await code(w.tokens.fetchWithServiceToken(SERVICE, SERVICE + '/', {})), expected);
        assert.equal(w.calls.length, 0, expected);
    }
});

test('services refused before any token is requested', async () => {
    const cases = [
        ['no_discovery', { [SERVICE + '/.well-known/clist-service.json']: () => new Response('', { status: 404 }) }],
        ['no_service_token', { [SERVICE + '/.well-known/clist-service.json']: () => json(serviceDoc({ credentials: ['signed-request'] })) }],
        ['no_service_token', { [SERVICE + '/.well-known/clist-service.json']: () => json(serviceDoc({ version: '2.0' })) }],
        ['issuer_not_trusted', { [SERVICE + '/.well-known/clist-service.json']: () => json(serviceDoc({ issuers: ['https://other.example'] })) }],
        ['issuer_not_trusted', { [SERVICE + '/.well-known/clist-service.json']: () => json(serviceDoc({ issuerTrust: undefined })) }],
        ['service_mismatch', { [SERVICE + '/.well-known/clist-service.json']: () => json(serviceDoc({}, 'https://evil.example/.well-known/clist-service.json')) }],
        ['issuer_mismatch', { [ISSUER + '/.well-known/oauth-authorization-server']: () => json(metadata({ issuer: 'https://evil.example' })) }],
        ['endpoint_origin', { [ISSUER + '/.well-known/oauth-authorization-server']: () => json(metadata({ token_endpoint: 'https://evil.example/token' })) }],
        ['no_token_exchange', { [ISSUER + '/.well-known/oauth-authorization-server']: () => json(metadata({ grant_types_supported: ['password'] })) }],
        ['issuer_misconfigured', { [ISSUER + '/.well-known/clist-service.json']: () => json(serviceDoc({ tokenEndpoint: ISSUER + '/other' }, ISSUER + '/.well-known/clist-service.json')) }],
        ['redirect', { [SERVICE + '/.well-known/clist-service.json']: () => new Response('', { status: 302, headers: { Location: 'https://evil.example/' } }) }],
        ['too_large', { [SERVICE + '/.well-known/clist-service.json']: () => new Response(JSON.stringify({ pad: 'x'.repeat(70000) })) }],
        ['bad_json', { [SERVICE + '/.well-known/clist-service.json']: () => new Response('<html>') }],
        ['unreachable', { [SERVICE + '/.well-known/clist-service.json']: (init) => new Promise((_r, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))) }],
    ];
    for (const [expected, routes] of cases) {
        const w = world({ routes });
        assert.equal(await code(w.tokens.fetchWithServiceToken(SERVICE, SERVICE + '/', {})), expected, expected);
        assert.equal(w.exchanges().length, 0, expected + ': no exchange');
        assert.ok(!w.calls.some(c => c.url === SERVICE + '/'), expected + ': no service request');
        assertSessionTokenOnlyAtIssuer(w.calls);
    }
});

test('open issuer trust is accepted', async () => {
    const w = world({ routes: { [SERVICE + '/.well-known/clist-service.json']: () => json(serviceDoc({ issuerTrust: 'open', issuers: undefined })) } });
    assert.equal(await w.tokens.tokenFor(SERVICE), 'svc-1');
});

test('refused or malformed token responses are errors, never a fallback', async () => {
    for (const [expected, body, status] of [['exchange_refused', { error: 'invalid_target' }, 400], ['bad_token_response', { access_token: 'x', token_type: 'mac', issued_token_type: 'urn:ietf:params:oauth:token-type:access_token', expires_in: 600 }, 200]]) {
        const w = world({ routes: { [ISSUER + '/auth/token']: () => json(body, status) } });
        assert.equal(await code(w.tokens.fetchWithServiceToken(SERVICE, SERVICE + '/', {})), expected);
        assert.ok(!w.calls.some(c => c.url === SERVICE + '/'));
    }
});

test('a token arriving after logout or an account switch is discarded', async () => {
    let release;
    const w = world({ routes: { [ISSUER + '/auth/token']: () => new Promise(r => { release = () => r(json({ access_token: 'late', issued_token_type: 'urn:ietf:params:oauth:token-type:access_token', token_type: 'Bearer', expires_in: 600 })); }) } });
    const pending = w.tokens.fetchWithServiceToken(SERVICE, SERVICE + '/', {});
    while (!release) await new Promise(r => setTimeout(r, 1));
    w.state.epoch = 1; release();
    assert.equal(await code(pending), 'session_changed');
    assert.ok(!w.calls.some(c => c.url === SERVICE + '/'));
});

test('a service token is only sent to the origin it names', async () => {
    const w = world();
    assert.equal(await code(w.tokens.fetchWithServiceToken(SERVICE, 'https://evil.example/', {})), 'audience_mismatch');
    assert.equal(await code(w.tokens.tokenFor('https://bin.example/sub')), 'bad_service');
    assert.equal(w.calls.length, 0);
});

test('revocation posts the session token to the issuer and reports the outcome', async () => {
    const snapshot = { serverUrl: ISSUER, token: 'session-secret', local: false };
    let w = world();
    assert.deepEqual({ ...await w.tokens.revokeSessionToken(snapshot) }, { confirmed: true });
    const form = new URLSearchParams(w.calls.find(c => c.url === ISSUER + '/auth/revoke').body);
    assert.equal(form.get('token'), 'session-secret'); assert.equal(form.get('token_type_hint'), 'access_token');
    w = world({ routes: { [ISSUER + '/auth/revoke']: () => json({}, 500) } });
    assert.equal((await w.tokens.revokeSessionToken(snapshot)).confirmed, false);
    w = world({ routes: { [ISSUER + '/auth/revoke']: () => new Promise(() => {}) } });
    const slow = await w.tokens.revokeSessionToken(snapshot);
    assert.equal(slow.confirmed, false); assert.match(slow.reason, /did not answer in time/);
    w = world({ routes: { [ISSUER + '/.well-known/oauth-authorization-server']: () => new Response('', { status: 404 }) } });
    assert.equal((await w.tokens.revokeSessionToken(snapshot)).confirmed, false);
    w = world();
    assert.equal((await w.tokens.revokeSessionToken({ ...snapshot, local: true })).skipped, true);
    assert.equal(w.calls.length, 0);
});

test('revocation discards cached service tokens', async () => {
    const w = world();
    await w.tokens.tokenFor(SERVICE);
    await w.tokens.revokeSessionToken({ serverUrl: ISSUER, token: 'session-secret', local: false });
    assert.equal(await w.tokens.tokenFor(SERVICE), 'svc-2');
});

// Host agreements draft §5.3.5: suggestions come from the user's own issuer's document only.
const hostDoc = (entry = {}, url = ISSUER + '/.well-known/clist-service.json') => ({ url, specs: { 'https://w3id.org/clist/host-agreements': [{
    version: '1.0', name: 'Kv Example', requestEndpoint: ISSUER + '/hosts/requests', accepts: [],
    services: [{ origin: SERVICE, type: 'CListBin' }, { origin: 'https://survey.example', type: 'Survey' }], ...entry }] } });

test('host suggestions list the issuer\'s own services and acceptedBy hosts without contacting them', async () => {
    const w = world({ routes: { [ISSUER + '/.well-known/clist-service.json']: () => json(hostDoc({
        acceptedBy: [{ issuer: 'https://other.example', name: 'Other <b>host</b>', services: [{ origin: 'https://bin.other.example', type: 'CListBin' }] }] })) } });
    const list = await w.tokens.hostSuggestions();
    assert.deepEqual(JSON.parse(JSON.stringify(list)), [
        { origin: SERVICE, type: 'CListBin', hostName: 'Kv Example', own: true },
        { origin: 'https://survey.example', type: 'Survey', hostName: 'Kv Example', own: true },
        { origin: 'https://bin.other.example', type: 'CListBin', hostName: 'Other <b>host</b>', own: false }]);
    assert.deepEqual(w.calls.map(c => c.url), [ISSUER + '/.well-known/clist-service.json']);
    assert.equal(w.calls[0].auth, null); assert.equal(w.calls[0].init.credentials, 'omit');
});

test('host suggestions drop malformed entries, cap names, and default a missing name to the host', async () => {
    const w = world({ routes: { [ISSUER + '/.well-known/clist-service.json']: () => json(hostDoc({ name: '', services: [
        { origin: 'http://plain.example', type: 'CListBin' }, { origin: 'https://x.example/path', type: 'CListBin' },
        { origin: 'https://ok.example', type: 'bad type!' }, { origin: 'https://ok.example', type: 'Survey' },
        { origin: 'https://ok.example/', type: 'Survey' }, null],
        acceptedBy: [{ issuer: 'not-an-origin', name: 'x', services: [{ origin: 'https://y.example', type: 'Survey' }] },
            { issuer: ISSUER, name: 'self', services: [{ origin: 'https://z.example', type: 'Survey' }] },
            { issuer: 'https://long.example', name: 'n'.repeat(200) + '\u0007', services: [{ origin: 'https://l.example', type: 'Survey' }] }] })) } });
    const list = await w.tokens.hostSuggestions();
    assert.deepEqual(JSON.parse(JSON.stringify(list.map(s => [s.origin, s.type]))), [['https://ok.example', 'Survey'], ['https://l.example', 'Survey']]);
    assert.equal(list[0].hostName, 'kv.example'); assert.equal(list[1].hostName, 'n'.repeat(80));
});

test('host suggestions: no document or no host entry gives none; a mismatched url is refused', async () => {
    assert.deepEqual(Array.from(await world().tokens.hostSuggestions()), []);
    const none = world({ routes: { [ISSUER + '/.well-known/clist-service.json']: () => json({ url: ISSUER + '/.well-known/clist-service.json', specs: {} }) } });
    assert.deepEqual(Array.from(await none.tokens.hostSuggestions()), []);
    const wrong = world({ routes: { [ISSUER + '/.well-known/clist-service.json']: () => json(hostDoc({}, 'https://evil.example/.well-known/clist-service.json')) } });
    assert.equal(await code(wrong.tokens.hostSuggestions()), 'issuer_mismatch');
});

test('host suggestions are refused logged out, in local mode and as a file, with no request', async () => {
    for (const session of [{ token: null }, { local: true }, { fileProtocol: true }]) {
        const w = world({ session });
        assert.notEqual(await code(w.tokens.hostSuggestions()), 'no error');
        assert.equal(w.calls.length, 0);
    }
});

test('issuer acceptance check: allowlist without the issuer is refused; open, listed or unknown are not', async () => {
    const check = async (route, session) => {
        const w = world({ routes: route ? { [SERVICE + '/.well-known/clist-service.json']: route } : {}, session });
        const result = await w.tokens.checkIssuerAccepted(SERVICE);
        assertSessionTokenOnlyAtIssuer(w.calls);
        assert.equal(w.exchanges().length, 0);
        return JSON.parse(JSON.stringify(result));
    };
    assert.deepEqual(await check(() => json(serviceDoc({ issuers: ['https://other.example'] }))), { accepted: false, issuer: ISSUER });
    assert.deepEqual(await check(), { accepted: true });
    assert.deepEqual(await check(() => json(serviceDoc({ issuerTrust: 'open', issuers: [] }))), { accepted: true });
    assert.deepEqual(await check(() => json(serviceDoc({ issuerTrust: 'none' }))), { accepted: null });
    assert.deepEqual(await check(() => new Response('missing', { status: 404 })), { accepted: null });
    assert.deepEqual(await check(() => json(serviceDoc({}, 'https://evil.example/.well-known/clist-service.json'))), { accepted: null });
    assert.deepEqual(await check(() => { throw new Error('offline'); }), { accepted: null });
    assert.deepEqual(await check(undefined, { local: true }), { accepted: null });
    assert.deepEqual(JSON.parse(JSON.stringify(await world().tokens.checkIssuerAccepted('https://bin.example/path'))), { accepted: null });
});

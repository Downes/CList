// service-tokens.js — Short-lived service tokens for CList services
// (docs/service-authentication.md §5, §6.1–6.2, §10.1–10.5).
//
// The kvstore session token is sent only to the user's own issuer. Each
// service instead receives a 10-minute token naming that service alone,
// obtained by token exchange. Tokens live in memory only, keyed by
// [CList account, issuer, service origin]; nothing is written to storage.
// No DOM: callers show errors at their UI boundary.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.

const SERVICE_AUTH_SPEC = 'https://w3id.org/clist/service-auth';
const SERVICE_AUTH_TOKEN_TYPE = 'urn:ietf:params:oauth:token-type:access_token';
const SERVICE_AUTH_GRANT = 'urn:ietf:params:oauth:grant-type:token-exchange';
// Draft host agreements (docs/host-agreements.md §5.3): suggestions only, never trust.
const HOST_AGREEMENTS_SPEC = 'https://w3id.org/clist/host-agreements';
const HOST_SUGGESTIONS_MAX = 100;
const HOST_NAME_MAX = 80;

// A canonical origin is an https URL with no user info, path, query or
// fragment. Returns the origin string, or null for anything else.
function serviceAuthCanonicalOrigin(value) {
    if (typeof value !== 'string') return null;
    let url;
    try { url = new URL(value); } catch { return null; }
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return null;
    if (url.pathname !== '/' && url.pathname !== '') return null;
    if (value.replace(/\/$/, '') !== url.origin) return null;
    return url.origin;
}

// An endpoint must be an https URL on the issuer's own origin (§5.2).
function serviceAuthEndpointOnOrigin(value, origin) {
    if (typeof value !== 'string') return false;
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && url.origin === origin && !url.username && !url.password && !url.hash;
    } catch { return false; }
}

// A host's name is untrusted display text: control characters removed, length capped,
// and the host's own address used when it gives none.
function serviceAuthDisplayName(value, fallback) {
    const text = typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim() : '';
    return (text || fallback).slice(0, HOST_NAME_MAX);
}

function serviceAuthError(message, code) {
    const error = new Error(message);
    error.code = code;
    return error;
}

/**
 * Factory with injected I/O so the module can be tested without a browser.
 * deps: fetch(url, init), now() ms, session() → {issuer, account, token,
 * epoch, local, fileProtocol}, timeoutMs, maxBytes.
 */
function createServiceTokens(deps) {
    const timeoutMs = deps.timeoutMs ?? 5000;
    const maxBytes = deps.maxBytes ?? 65536;
    const documents = new Map(); // public JSON documents, per URL, for this page
    const tokens = new Map();    // [account, issuer, service] → {accessToken, renewAt, session}
    const pending = new Map();   // same key → in-flight exchange (single renewal)

    // Fetch a public JSON document: no credentials, no redirects, 5 s, 64 KiB (§5.2).
    // A 404 resolves to null only when allowMissing is set.
    async function fetchPublicJson(url, { allowMissing = false } = {}) {
        if (!url.startsWith('https://')) throw serviceAuthError(`Refused a non-https address: ${url}`, 'not_https');
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            let resp;
            try {
                resp = await deps.fetch(url, { method: 'GET', credentials: 'omit', redirect: 'error',
                    cache: 'no-store', headers: { Accept: 'application/json' }, signal: controller.signal });
            } catch (error) {
                throw serviceAuthError(`Could not reach ${url} (${controller.signal.aborted ? 'timed out' : error.message}).`, 'unreachable');
            }
            if (resp.status === 404 && allowMissing) return null;
            if (resp.type === 'opaqueredirect' || (resp.status >= 300 && resp.status < 400))
                throw serviceAuthError(`${url} redirected; redirects are not followed.`, 'redirect');
            if (!resp.ok) throw serviceAuthError(`${url} returned HTTP ${resp.status}.`, 'http_error');
            const declared = Number(resp.headers?.get?.('Content-Length'));
            if (declared > maxBytes) throw serviceAuthError(`${url} is larger than ${maxBytes} bytes.`, 'too_large');
            let text;
            if (resp.body?.getReader) {
                const reader = resp.body.getReader(), chunks = [];
                let size = 0;
                for (;;) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    size += value.byteLength;
                    if (size > maxBytes) { reader.cancel().catch(() => {}); throw serviceAuthError(`${url} is larger than ${maxBytes} bytes.`, 'too_large'); }
                    chunks.push(value);
                }
                const all = new Uint8Array(size);
                let offset = 0;
                for (const chunk of chunks) { all.set(chunk, offset); offset += chunk.byteLength; }
                text = new TextDecoder().decode(all);
            } else {
                text = await resp.text();
                if (new TextEncoder().encode(text).byteLength > maxBytes) throw serviceAuthError(`${url} is larger than ${maxBytes} bytes.`, 'too_large');
            }
            let doc;
            try { doc = JSON.parse(text); } catch { throw serviceAuthError(`${url} is not valid JSON.`, 'bad_json'); }
            if (!doc || typeof doc !== 'object' || Array.isArray(doc)) throw serviceAuthError(`${url} is not a JSON object.`, 'bad_json');
            return doc;
        } finally { clearTimeout(timer); }
    }

    // Cache successful documents for the life of the page; failures are retried.
    async function cachedDocument(url, options) {
        if (!documents.has(url)) {
            const promise = fetchPublicJson(url, options);
            documents.set(url, promise);
            promise.catch(() => documents.delete(url));
        }
        return documents.get(url);
    }

    // The current session, refused where tokens must not be obtained (§10.5).
    function currentSession() {
        const s = deps.session();
        if (s.fileProtocol) throw serviceAuthError('CList opened as a file cannot sign in to services. Use the CList desktop launcher.', 'file_protocol');
        if (s.local) throw serviceAuthError('Local mode has no account server to vouch for you at this service.', 'local_mode');
        if (!s.token || !s.account || s.account === 'none') throw serviceAuthError('Log in to CList before using this service.', 'no_session');
        const issuer = serviceAuthCanonicalOrigin(s.issuer);
        if (!issuer) throw serviceAuthError(`The account server ${s.issuer} is not an https origin, so it cannot issue service tokens.`, 'bad_issuer');
        return { ...s, issuer };
    }

    function sameSession(a, b) {
        return a.issuer === b.issuer && a.account === b.account && a.token === b.token && a.epoch === b.epoch && !b.local && !b.fileProtocol;
    }

    // The issuer's OAuth metadata, validated per §5.2.
    async function issuerMetadata(issuer) {
        const meta = await cachedDocument(`${issuer}/.well-known/oauth-authorization-server`);
        if (meta.issuer !== issuer) throw serviceAuthError(`The account server's metadata names ${meta.issuer}, not ${issuer}.`, 'issuer_mismatch');
        for (const field of ['token_endpoint', 'revocation_endpoint', 'jwks_uri'])
            if (meta[field] !== undefined && !serviceAuthEndpointOnOrigin(meta[field], issuer))
                throw serviceAuthError(`The account server's ${field} is not on ${issuer}.`, 'endpoint_origin');
        if (Array.isArray(meta.grant_types_supported) && !meta.grant_types_supported.includes(SERVICE_AUTH_GRANT))
            throw serviceAuthError('The account server does not support token exchange.', 'no_token_exchange');
        // The issuer's own discovery entry may copy token_endpoint; a mismatch means misconfiguration (§5.1).
        const own = await cachedDocument(`${issuer}/.well-known/clist-service.json`, { allowMissing: true });
        const ownEntries = own?.specs?.[SERVICE_AUTH_SPEC];
        if (Array.isArray(ownEntries)) for (const entry of ownEntries)
            if (entry?.tokenEndpoint !== undefined && entry.tokenEndpoint !== meta.token_endpoint)
                throw serviceAuthError('The account server is misconfigured: its two token endpoint settings differ.', 'issuer_misconfigured');
        return meta;
    }

    // The service's discovery entry, validated per §5.1, for this issuer.
    async function serviceEntry(serviceOrigin, issuer) {
        const doc = await cachedDocument(`${serviceOrigin}/.well-known/clist-service.json`, { allowMissing: true });
        if (!doc) throw serviceAuthError(`${serviceOrigin} does not support CList service authentication (no discovery document). Ask its operator to update it. Your login was not sent.`, 'no_discovery');
        let docOrigin = null;
        try { docOrigin = new URL(doc.url).origin; } catch { /* reported below */ }
        if (docOrigin !== serviceOrigin) throw serviceAuthError(`${serviceOrigin}'s discovery document names a different address.`, 'service_mismatch');
        const entries = doc.specs?.[SERVICE_AUTH_SPEC];
        const entry = Array.isArray(entries) && entries.find(e => typeof e?.version === 'string' && /^1(\.|$)/.test(e.version)
            && Array.isArray(e.credentials) && e.credentials.includes('service-token'));
        if (!entry) throw serviceAuthError(`${serviceOrigin} does not accept service tokens. Your login was not sent.`, 'no_service_token');
        const trusted = entry.issuerTrust === 'open'
            || (entry.issuerTrust === 'allowlist' && Array.isArray(entry.issuers) && entry.issuers.includes(issuer));
        if (!trusted) throw serviceAuthError(`${serviceOrigin} does not accept accounts from ${issuer}.`, 'issuer_not_trusted');
        return entry;
    }

    // One token exchange (§6.1–6.2). The response is discarded if the session changed meanwhile.
    async function exchange(session, serviceOrigin) {
        const meta = await issuerMetadata(session.issuer);
        await serviceEntry(serviceOrigin, session.issuer);
        if (!meta.token_endpoint) throw serviceAuthError('The account server publishes no token endpoint.', 'no_token_endpoint');
        if (!sameSession(session, deps.session())) throw serviceAuthError('The account session changed. The request was stopped.', 'session_changed');
        const body = new URLSearchParams({
            grant_type: SERVICE_AUTH_GRANT, client_id: 'clist', subject_token: session.token,
            subject_token_type: SERVICE_AUTH_TOKEN_TYPE, resource: serviceOrigin, requested_token_type: SERVICE_AUTH_TOKEN_TYPE,
        });
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        let resp, data;
        try {
            resp = await deps.fetch(meta.token_endpoint, { method: 'POST', credentials: 'omit', redirect: 'error', cache: 'no-store',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body: body.toString(), signal: controller.signal });
            data = await resp.json().catch(() => null);
        } catch (error) {
            throw serviceAuthError(`Could not reach the account server for a service token (${controller.signal.aborted ? 'timed out' : error.message}).`, 'unreachable');
        } finally { clearTimeout(timer); }
        if (!sameSession(session, deps.session())) throw serviceAuthError('The account session changed. The token was discarded.', 'session_changed');
        if (!resp.ok) throw serviceAuthError(`The account server refused a token for ${serviceOrigin}: ${data?.error_description || data?.error || 'HTTP ' + resp.status}.`, 'exchange_refused');
        if (!data || typeof data.access_token !== 'string' || !data.access_token || String(data.token_type).toLowerCase() !== 'bearer'
            || data.issued_token_type !== SERVICE_AUTH_TOKEN_TYPE || !(Number(data.expires_in) > 0))
            throw serviceAuthError('The account server sent an invalid token response.', 'bad_token_response');
        const lifetime = Math.min(Number(data.expires_in), 600) * 1000;
        return { accessToken: data.access_token, renewAt: deps.now() + lifetime * 0.8, session };
    }

    // A valid token for one service: cached until 80% of its lifetime, one renewal at a time (§10.3).
    async function tokenFor(serviceOrigin, { renew = false } = {}) {
        const origin = serviceAuthCanonicalOrigin(serviceOrigin);
        if (!origin) throw serviceAuthError(`The service address ${serviceOrigin} must be a plain https origin, such as https://pastebin.example.org.`, 'bad_service');
        const session = currentSession();
        const key = JSON.stringify([session.account, session.issuer, origin]);
        const cached = tokens.get(key);
        if (cached && (renew || !sameSession(cached.session, session) || deps.now() >= cached.renewAt)) tokens.delete(key);
        else if (cached) return cached.accessToken;
        if (!pending.has(key)) {
            const run = exchange(session, origin).then(entry => {
                if (sameSession(entry.session, deps.session())) tokens.set(key, entry);
                return entry.accessToken;
            }).finally(() => pending.delete(key));
            pending.set(key, run);
        }
        return pending.get(key);
    }

    // Fetch with a service token; on 401, renew once and retry (§10.3). Never sends the session token (§10.4).
    async function fetchWithServiceToken(serviceOrigin, url, init = {}) {
        const send = token => {
            const headers = new Headers(init.headers || {});
            headers.set('Authorization', `Bearer ${token}`);
            return deps.fetch(url, { ...init, headers });
        };
        const origin = serviceAuthCanonicalOrigin(serviceOrigin);
        let target;
        try { target = new URL(url).origin; } catch { target = null; }
        if (!origin || target !== origin) throw serviceAuthError('A service token may only be sent to the service it names.', 'audience_mismatch');
        const resp = await send(await tokenFor(origin));
        if (resp.status !== 401) return resp;
        return send(await tokenFor(origin, { renew: true }));
    }

    function discardServiceTokens() { tokens.clear(); pending.clear(); }

    // Revoke the session token at the issuer (§10.4). Resolves to
    // {confirmed: true} or {confirmed: false, reason}; never throws, and never
    // keeps the token for a later retry.
    async function revokeSessionToken(snapshot) {
        discardServiceTokens();
        try {
            if (deps.session().fileProtocol || snapshot.local || !snapshot.token) return { confirmed: true, skipped: true };
            const issuer = serviceAuthCanonicalOrigin(snapshot.serverUrl);
            if (!issuer) return { confirmed: false, reason: 'The account server is not an https origin.' };
            const work = (async () => {
                const meta = await issuerMetadata(issuer);
                if (!meta.revocation_endpoint) return { confirmed: false, reason: 'The account server publishes no revocation endpoint.' };
                const resp = await deps.fetch(meta.revocation_endpoint, { method: 'POST', credentials: 'omit', redirect: 'error', cache: 'no-store',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams({ token: snapshot.token, token_type_hint: 'access_token' }).toString() });
                return resp.ok ? { confirmed: true } : { confirmed: false, reason: `The account server returned HTTP ${resp.status}.` };
            })();
            let timer;
            const timeout = new Promise(resolve => { timer = setTimeout(() => resolve({ confirmed: false, reason: 'The account server did not answer in time.' }), timeoutMs); });
            try { return await Promise.race([work, timeout]); } finally { clearTimeout(timer); }
        } catch (error) {
            return { confirmed: false, reason: error.message };
        }
    }

    // "Services you can use with this account" (host-agreements draft §5.3.5), read from the
    // user's own issuer's document only. The listed origins are suggestions: nothing here
    // fetches, contacts or authenticates to them, and the hosts' documents are not read.
    // Resolves to [{origin, type, hostName, own}]; an issuer without the document gives [].
    async function hostSuggestions() {
        const session = currentSession();
        const doc = await cachedDocument(`${session.issuer}/.well-known/clist-service.json`, { allowMissing: true });
        if (!sameSession(session, deps.session())) throw serviceAuthError('The account session changed. The request was stopped.', 'session_changed');
        if (!doc) return [];
        let docOrigin = null;
        try { docOrigin = new URL(doc.url).origin; } catch { /* reported below */ }
        if (docOrigin !== session.issuer) throw serviceAuthError("The account server's host document names a different address.", 'issuer_mismatch');
        const entries = doc.specs?.[HOST_AGREEMENTS_SPEC];
        const entry = Array.isArray(entries) && entries.find(e => typeof e?.version === 'string' && /^1(\.|$)/.test(e.version));
        if (!entry) return [];
        // The issuer's own services first, then each host that accepts its users.
        const groups = [{ name: entry.name, fallback: new URL(session.issuer).host, services: entry.services, own: true }];
        if (Array.isArray(entry.acceptedBy)) for (const host of entry.acceptedBy) {
            const hostIssuer = serviceAuthCanonicalOrigin(host?.issuer);
            if (hostIssuer && hostIssuer !== session.issuer)
                groups.push({ name: host.name, fallback: new URL(hostIssuer).host, services: host.services, own: false });
        }
        const seen = new Set(), suggestions = [];
        for (const group of groups) {
            if (!Array.isArray(group.services)) continue;
            const hostName = serviceAuthDisplayName(group.name, group.fallback);
            for (const service of group.services) {
                const origin = serviceAuthCanonicalOrigin(service?.origin);
                const type = typeof service?.type === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(service.type) ? service.type : null;
                const key = origin && type ? JSON.stringify([origin, type]) : null;
                if (!key || seen.has(key)) continue;
                seen.add(key);
                suggestions.push({ origin, type, hostName, own: group.own });
                if (suggestions.length >= HOST_SUGGESTIONS_MAX) return suggestions;
            }
        }
        return suggestions;
    }

    // After the user adds a service (§5.3.5): does its description refuse this account server?
    // {accepted: false, issuer} only for an allowlist that leaves the issuer out; {accepted: true}
    // for open or listed; {accepted: null} for anything else, which surfaces on first use instead.
    // Never throws, so it cannot turn a saved account into a failed save.
    async function checkIssuerAccepted(serviceOrigin) {
        const origin = serviceAuthCanonicalOrigin(serviceOrigin);
        if (!origin) return { accepted: null };
        try {
            const session = currentSession();
            const doc = await cachedDocument(`${origin}/.well-known/clist-service.json`, { allowMissing: true });
            let docOrigin = null;
            try { docOrigin = new URL(doc?.url).origin; } catch { /* no usable description */ }
            if (!doc || docOrigin !== origin) return { accepted: null };
            const entries = doc.specs?.[SERVICE_AUTH_SPEC];
            const entry = Array.isArray(entries) && entries.find(e => typeof e?.version === 'string' && /^1(\.|$)/.test(e.version)
                && Array.isArray(e.credentials) && e.credentials.includes('service-token'));
            if (!entry) return { accepted: null };
            if (entry.issuerTrust === 'open') return { accepted: true };
            if (entry.issuerTrust !== 'allowlist') return { accepted: null };
            return Array.isArray(entry.issuers) && entry.issuers.includes(session.issuer)
                ? { accepted: true } : { accepted: false, issuer: session.issuer };
        } catch { return { accepted: null }; }
    }

    return { tokenFor, fetchWithServiceToken, discardServiceTokens, revokeSessionToken, fetchPublicJson, hostSuggestions, checkIssuerAccepted };
}

// The page-wide instance, reading the current tab's session each time.
window.CList = window.CList || {};
window.CList.serviceTokens = createServiceTokens({
    fetch: (...args) => fetch(...args),
    now: () => Date.now(),
    session: () => {
        const issuer = window.CList.config?.flaskSiteUrl;
        return {
            issuer, epoch: window.CList.state?.authEpoch || 0,
            local: !!window.CList.isLocalMode?.(), fileProtocol: window.location?.protocol === 'file:',
            account: getSiteSpecificCookie(issuer, window.CList.keys.USERNAME),
            token: getSiteSpecificCookie(issuer, window.CList.keys.ACCESS_TOKEN),
        };
    },
});

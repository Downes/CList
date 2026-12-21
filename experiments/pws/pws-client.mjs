// Standalone PWS v0.5 experiment. No CList session, storage or dependencies.
const encoder = new TextEncoder();
const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

export function base58(bytes) {
    let number = 0n;
    for (const byte of bytes) number = number * 256n + BigInt(byte);
    let encoded = '';
    while (number > 0n) {
        encoded = alphabet[Number(number % 58n)] + encoded;
        number /= 58n;
    }
    for (const byte of bytes) {
        if (byte !== 0) break;
        encoded = '1' + encoded;
    }
    return encoded;
}

function base64(bytes) {
    return btoa(String.fromCharCode(...bytes));
}

export async function generateIdentity(crypto = globalThis.crypto) {
    const pair = await crypto.subtle.generateKey('Ed25519', false, ['sign', 'verify']);
    const publicBytes = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
    // Multicodec ed25519-pub (0xed, varint encoded), followed by raw public key.
    const multikey = 'z' + base58(Uint8Array.of(0xed, 0x01, ...publicBytes));
    const did = `did:key:${multikey}`;
    return { did, keyId: `${did}#${multikey}`, privateKey: pair.privateKey, publicKey: pair.publicKey };
}

export function localServer(input) {
    const url = new URL(input);
    if (!['http:', 'https:'].includes(url.protocol) ||
        !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
        url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
        throw new Error('Use the origin of a disposable loopback PWS server only.');
    }
    return url.origin;
}

export async function signedRequest(identity, method, target, { body, archive, content, contentType, precondition, capability, crypto = globalThis.crypto, now = Date.now() } = {}) {
    const url = new URL(target);
    localServer(url.origin);
    return buildSignedRequest(identity, method, url, { body, archive, content, contentType, precondition, capability, crypto, now });
}

// Explicit, narrowly scoped exception for the hosted CList pilot only. The
// existing loopback experiments never call this and retain their origin guard.
export async function signedHostedPilotRequest(identity, method, target, options = {}) {
    const url = new URL(target);
    if (url.origin !== 'https://pws.mooc.ca' || url.search || url.hash || !(url.pathname === '/spaces/' && method === 'POST') && !/^\/space\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/(?:published\/(?:page\.html|policy)?)?$/.test(url.pathname)) throw new Error('Invalid hosted pilot target.');
    return buildSignedRequest(identity, method, url, options);
}

async function buildSignedRequest(identity, method, url, { body, archive, content, contentType, precondition, capability, crypto = globalThis.crypto, now = Date.now() } = {}) {
    if (url.username || url.password || url.hash) throw new Error('Invalid target URL.');
    if (!['GET', 'POST', 'PUT', 'DELETE'].includes(method)) throw new Error('Unsupported method.');
    const created = Math.floor(now / 1000);
    const expires = created + 120;
    const capabilityTarget = url.origin + url.pathname;
    let invocation;
    if (capability) {
        const compressed = await new Response(new Blob([JSON.stringify(capability)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
        const encoded = base64(new Uint8Array(compressed)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        invocation = `zcap capability="${encoded}",action="${method}"`;
    } else {
        invocation = `zcap id="urn:zcap:root:${encodeURIComponent(capabilityTarget)}",action="${method}"`;
    }
    const headers = { Accept: 'application/json', 'Capability-Invocation': invocation };
    const covered = [
        ['(key-id)', identity.keyId], ['(created)', String(created)], ['(expires)', String(expires)],
        ['(request-target)', `${method.toLowerCase()} ${url.pathname}${url.search}`],
        ['host', url.host], ['capability-invocation', invocation]
    ];
    let payload;
    if (archive !== undefined && (body !== undefined || !(archive instanceof Uint8Array) || !archive.length || method !== 'POST' || !url.pathname.endsWith('/import'))) throw new Error('Invalid archive upload.');
    if (content !== undefined && (body !== undefined || archive !== undefined || !(content instanceof Uint8Array) || !content.length || !['text/html', 'image/png'].includes(contentType))) throw new Error('Invalid experimental content upload.');
    if (content === undefined && contentType !== undefined) throw new Error('Content bytes required.');
    if (body !== undefined || archive !== undefined || content !== undefined) {
        if (!['POST', 'PUT'].includes(method)) throw new Error('Unexpected request body.');
        payload = content !== undefined ? content.slice() : archive === undefined ? JSON.stringify(body) : archive.slice();
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', typeof payload === 'string' ? encoder.encode(payload) : payload));
        const digest = 'mh=u' + base64(Uint8Array.of(0x12, 0x20, ...hash)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        headers['Content-Type'] = content !== undefined ? contentType : archive === undefined ? 'application/json' : 'application/x-tar';
        headers.Digest = digest;
        covered.push(['content-type', headers['Content-Type']], ['digest', digest]);
    }
    if (precondition) {
        const [name, value] = precondition;
        if (!['If-Match', 'If-None-Match'].includes(name) || /[\r\n]/.test(value)) throw new Error('Invalid precondition.');
        headers[name] = value;
        covered.push([name.toLowerCase(), value]);
    }
    const signingString = covered.map(([name, value]) => `${name}: ${value}`).join('\n');
    const signature = new Uint8Array(await crypto.subtle.sign('Ed25519', identity.privateKey, encoder.encode(signingString)));
    headers.Authorization = `Signature keyId="${identity.keyId}",headers="${covered.map(([name]) => name).join(' ')}",signature="${base64(signature)}",created="${created}",expires="${expires}"`;
    // Host is derived from the URL: browsers do not permit setting Host directly.
    return { method, headers, body: payload, credentials: 'omit', redirect: 'error', cache: 'no-store' };
}

export async function runExperiment(serverInput, report, { fetcher = globalThis.fetch, crypto = globalThis.crypto } = {}) {
    const server = localServer(serverInput);
    const owner = await generateIdentity(crypto);
    const stranger = await generateIdentity(crypto);
    const spaceId = crypto.randomUUID();
    const collectionId = 'clist-pws-test';
    const space = `${server}/space/${spaceId}/`;
    const collection = `${space}${collectionId}/`;
    const resource = `${collection}${crypto.randomUUID()}`;
    let passed = 0;
    report(`Controller: ${owner.did}\nDisposable Space: ${space}\nResource: ${resource}`);

    async function call(label, method, target, statuses, options = {}, identity = owner) {
        const init = identity ? await signedRequest(identity, method, target, { ...options, crypto }) :
            { method, credentials: 'omit', redirect: 'error', cache: 'no-store' };
        let response;
        try {
            response = await fetcher(target, init);
        } catch (error) {
            const outcome = method === 'GET' ? 'Read failed' : 'Write outcome unknown; do not replay';
            throw new Error(`${label}: ${outcome} (network, CORS or redirect): ${error.message}`);
        }
        if (!statuses.includes(response.status)) {
            throw new Error(`${label}: expected HTTP ${statuses.join(' or ')}, received ${response.status}. ${await response.text()}`);
        }
        report(`${label}: HTTP ${response.status}`);
        return response;
    }
    function check(label, condition) {
        if (!condition) throw new Error(`${label}: assertion failed`);
        passed++;
        report(`PASS ${label}`);
    }
    const discovery = await call('Service discovery', 'GET', `${server}/service`, [200], {}, null);
    const description = await discovery.json();
    const entries = description.specs?.['https://w3id.org/pws'];
    check('PWS v0.5 advertises listing and management', Array.isArray(entries) && entries.some(entry =>
        entry.version === '0.5' && ['listing', 'collection-management'].every(feature => entry.features?.includes(feature)) && entry.spaces === `${server}/spaces/`));

    await call('Create Space', 'POST', `${server}/spaces/`, [201], { body: { id: spaceId, type: ['Space'], name: 'CList disposable PWS test', controller: owner.did } });
    check('Space created', true);
    await call('Create Collection', 'POST', space, [201], { body: { id: collectionId, type: ['Collection'], name: 'Disposable records' } });
    check('Collection created', true);
    const first = { title: 'Synthetic CList record', value: 'first' };
    const second = { ...first, value: 'updated' };
    const matches = (actual, expected) => actual?.title === expected.title && actual?.value === expected.value;
    await call('Create Resource', 'PUT', resource, [201, 204], { body: first, precondition: ['If-None-Match', '*'] });
    check('Resource created', true);
    await call('Duplicate create', 'PUT', resource, [412], { body: second, precondition: ['If-None-Match', '*'] });
    check('Duplicate create refused', true);
    const list = await call('List Collection', 'GET', collection, [200]);
    const items = (await list.json()).items;
    check('Resource listed', Array.isArray(items) && items.some(item => item.id === resource.split('/').pop()));
    const read = await call('Read Resource', 'GET', resource, [200]);
    const etag = read.headers.get('ETag');
    check('Resource content round-trips', matches(await read.json(), first));
    check('ETag exposed to browser', !!etag && !etag.startsWith('W/'));
    await call('Anonymous read', 'GET', resource, [404], {}, null);
    check('Anonymous read refused', true);
    await call('Other DID read', 'GET', resource, [404], {}, stranger);
    check('Other DID read refused', true);
    await call('Conditional update', 'PUT', resource, [200, 204], { body: second, precondition: ['If-Match', etag] });
    const updated = await call('Read updated Resource', 'GET', resource, [200]);
    const newEtag = updated.headers.get('ETag');
    check('Update returned new content and ETag', matches(await updated.json(), second) && !!newEtag && newEtag !== etag);
    await call('Stale update', 'PUT', resource, [412], { body: first, precondition: ['If-Match', etag] });
    check('Stale write refused', true);
    const afterConflict = await call('Read after conflict', 'GET', resource, [200]);
    check('Stale write did not change content', matches(await afterConflict.json(), second));
    await call('Delete Resource', 'DELETE', resource, [200, 204], { precondition: ['If-Match', newEtag] });
    await call('Read deleted Resource', 'GET', resource, [404]);
    check('Resource deleted', true);
    // Deliberately leave the test Space for operator inspection. Never delete a container implicitly.
    report(`PASS: ${passed} live checks. Test Space remains in disposable server storage.`);
    return { passed, space, resource };
}

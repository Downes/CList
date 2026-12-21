import { localServer, generateIdentity, signedRequest } from './pws-client.mjs';
import { delegateActions } from './delegation.mjs';

const encoder = new TextEncoder();
// A synthetic, small valid PNG fixture; not a user-supplied picture.
const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMwb7YBAAHrAPcQ9imEAAAAAElFTkSuQmCC'), c => c.charCodeAt(0));
const html = '<!doctype html><html lang="en"><meta charset="utf-8"><title>Shared learning resource</title><h1>Shared learning resource</h1><p>A synthetic CList page.</p></html>';
const equalBytes = (a, b) => a.length === b.length && a.every((byte, i) => byte === b[i]);

export async function runContentSharingExperiment(serverInput, report, { crypto = globalThis.crypto, fetcher = globalThis.fetch } = {}) {
    const origin = localServer(serverInput), owner = await generateIdentity(crypto), recipient = await generateIdentity(crypto);
    const id = crypto.randomUUID(), space = `${origin}/space/${id}/`;
    const published = `${space}published/`, restricted = `${space}restricted/`;
    const page = published + 'page.html', image = published + 'image.png', manifest = published + 'collection.json';
    const draft = restricted + 'draft.html', neighbor = restricted + 'neighbor';
    const initialDraft = encoder.encode('<h1>Private synthetic draft</h1>');
    const revised = encoder.encode('<h1>Edited by delegated recipient</h1>');
    const description = { id: `urn:uuid:${crypto.randomUUID()}`, type: 'Collection', title: 'Synthetic learning resources', members: [{ id: `urn:uuid:${crypto.randomUUID()}`, url: page, mediaType: 'text/html' }, { id: `urn:uuid:${crypto.randomUUID()}`, url: image, mediaType: 'image/png' }] };
    let passed = 0;
    report(`Owner: ${owner.did}\nRecipient: ${recipient.did}\nDisposable Space: ${space}`);
    function check(label, condition = true) {
        if (!condition) throw new Error(`${label}: assertion failed`);
        report(`PASS ${label}`); passed++;
    }
    async function call(label, identity, method, url, expected, options = {}) {
        const init = identity ? await signedRequest(identity, method, url, { ...options, crypto }) : { method, credentials: 'omit', redirect: 'error', cache: 'no-store', ...options };
        let res;
        try { res = await fetcher(url, init); }
        catch (error) { throw new Error(`${label}: ${method === 'GET' ? 'Read failed' : 'Write outcome unknown; do not replay'}: ${error.message}`); }
        if (!expected.includes(res.status)) throw new Error(`${label}: expected ${expected.join(' or ')}, got ${res.status}: ${await res.text()}`);
        report(`${label}: HTTP ${res.status}`);
        return res;
    }
    function put(label, identity, url, bytes, contentType, extra = {}) {
        return call(label, identity, 'PUT', url, [200, 201, 204], { content: bytes, contentType, precondition: ['If-None-Match', '*'], ...extra });
    }
    async function compareContent(res, bytes, type) {
        return res.headers.get('Content-Type')?.split(';')[0].toLowerCase() === type && equalBytes(new Uint8Array(await res.arrayBuffer()), bytes);
    }
    await call('Create content Space', owner, 'POST', `${origin}/spaces/`, [201], { body: { id, type: ['Space'], name: 'Disposable content-sharing test', controller: owner.did } });
    for (const [collection, name] of [['published', 'Published resources'], ['restricted', 'Restricted resources']]) {
        await call('Create ' + collection, owner, 'POST', space, [201], { body: { id: collection, type: ['Collection'], name } });
    }
    await put('Store native HTML', owner, page, encoder.encode(html), 'text/html');
    await put('Store native PNG', owner, image, png, 'image/png');
    await call('Store collection description', owner, 'PUT', manifest, [201, 204], { body: description, precondition: ['If-None-Match', '*'] });
    await put('Store private draft', owner, draft, initialDraft, 'text/html');
    await call('Store neighboring private resource', owner, 'PUT', neighbor, [201, 204], { body: { title: 'Private neighbor' } });
    check('Native content and separate restricted resources stored');
    await call('Anonymous HTML before publishing', null, 'GET', page, [404]);
    await call('Anonymous PNG before publishing', null, 'GET', image, [404]);
    check('Resources private by default');
    await call('Publish read-only collection', owner, 'PUT', published + 'policy', [201, 204], { body: { type: 'PublicCanRead' } });
    check('Anonymous HTML retains media type and bytes', await compareContent(await call('Public HTML', null, 'GET', page, [200]), encoder.encode(html), 'text/html'));
    check('Anonymous PNG retains media type and bytes', await compareContent(await call('Public PNG', null, 'GET', image, [200]), png, 'image/png'));
    const actual = await (await call('Public collection JSON', null, 'GET', manifest, [200])).json();
    check('Public collection description retains identifiers and links', actual.id === description.id && actual.members?.length === 2 && description.members.every((member, i) => actual.members[i].id === member.id && actual.members[i].url === member.url && actual.members[i].mediaType === member.mediaType));
    const listing = await (await call('Public container listing', null, 'GET', published, [200])).json();
    check('Anonymous listing discovers all public content', ['page.html', 'image.png', 'collection.json'].every(id => listing.items?.some(item => item.id === id)));
    await call('Anonymous write on public JSON', null, 'PUT', manifest, [404], { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'Forbidden edit' }) });
    const after = await (await call('Public JSON after denied write', null, 'GET', manifest, [200])).json();
    check('Public read policy does not grant write', after.id === description.id && after.title === description.title);
    await call('Anonymous private draft after publishing', null, 'GET', draft, [404]);
    await call('Recipient before delegation', recipient, 'GET', draft, [404]);
    check('Publishing does not expose restricted collection');
    const grant = await delegateActions(owner, recipient.did, space, draft, ['GET', 'PUT'], crypto);
    const read = await call('Recipient reads draft', recipient, 'GET', draft, [200], { capability: grant });
    const etag = read.headers.get('ETag');
    check('Recipient reads private draft with strong ETag', !!etag && !etag.startsWith('W/') && await compareContent(read, initialDraft, 'text/html'));
    await put('Recipient edits private draft', recipient, draft, revised, 'text/html', { capability: grant, precondition: ['If-Match', etag] });
    check('Owner sees delegated edit', await compareContent(await call('Owner reads draft', owner, 'GET', draft, [200]), revised, 'text/html'));
    await call('Recipient reads neighboring resource', recipient, 'GET', neighbor, [404], { capability: grant });
    check('Read/write capability remains confined to the draft');
    await call('Revoke delegated capability', owner, 'POST', `${space}zcaps/revocations/${encodeURIComponent(grant.id)}`, [204], { body: grant });
    await call('Recipient after revocation', recipient, 'GET', draft, [404], { capability: grant });
    await call('Recipient write after revocation', recipient, 'PUT', draft, [404], { content: initialDraft, contentType: 'text/html', capability: grant });
    check('Revoked capability no longer allows read or write');
    check('Owner retains edited draft after revocation', await compareContent(await call('Owner reads after revocation', owner, 'GET', draft, [200]), revised, 'text/html'));
    report(`Public page: ${page}\nPublic PNG: ${image}\nPublic collection: ${manifest}\nPASS: ${passed} content-sharing live checks. Disposable Space remains.`);
    return { passed };
}

import { generateIdentity, localServer, signedRequest } from './pws-client.mjs';
import { delegateRead } from './delegation.mjs';
import { resourceIdForKey } from './encrypted-kv.mjs';

export async function runPortabilityExperiment(sourceInput, destinationInput, report, {
    crypto = globalThis.crypto, fetcher = globalThis.fetch, deriveEncKey, encryptWithKey, decryptWithKey
} = {}) {
    const source = localServer(sourceInput), destination = localServer(destinationInput);
    if (source === destination) throw new Error('Choose two different disposable server origins.');
    if ([deriveEncKey, encryptWithKey, decryptWithKey].some(fn => typeof fn !== 'function')) throw new Error('CList crypto helpers unavailable.');
    const owner = await generateIdentity(crypto), recipient = await generateIdentity(crypto);
    const id = crypto.randomUUID(), name = 'Synthetic portable Space';
    const a = `${source}/space/${id}/`, b = `${destination}/space/${id}/`;
    const collection = 'portable-kv/';
    const key = await deriveEncKey(crypto.randomUUID() + crypto.randomUUID(), 'pws-portability-' + id);
    const plaintext = JSON.stringify({ title: 'Portable synthetic collection', items: [{ id: crypto.randomUUID(), title: 'Example item' }] });
    const record = { key: `collection:${id}`, value: await encryptWithKey(key, plaintext) };
    const path = collection + await resourceIdForKey(record.key, crypto);
    let passed = 0;
    report(`Owner: ${owner.did}\nRecipient: ${recipient.did}\nSource: ${a}\nDestination: ${b}`);
    function check(label, condition = true) {
        if (!condition) throw new Error(`${label}: assertion failed`);
        report(`PASS ${label}`); passed++;
    }
    async function call(label, identity, method, url, expected, options = {}) {
        const init = identity ? await signedRequest(identity, method, url, { ...options, crypto }) : { method, credentials: 'omit', redirect: 'error', cache: 'no-store' };
        let response;
        try { response = await fetcher(url, init); }
        catch (error) { throw new Error(`${label}: ${method === 'GET' ? 'Read failed' : 'Outcome unknown; do not replay'}: ${error.message}`); }
        if (!expected.includes(response.status)) throw new Error(`${label}: expected ${expected.join(' or ')}, got ${response.status}: ${await response.text()}`);
        report(`${label}: HTTP ${response.status}`);
        return response;
    }
    async function discover(origin) {
        const description = await (await call('Discover server', null, 'GET', `${origin}/service`, [200])).json();
        const entry = description.specs?.['https://w3id.org/pws']?.find(x => x.version === '0.5' && x.spaces === `${origin}/spaces/` && x.features?.includes('export'));
        if (!entry?.originId) throw new Error('Server must advertise PWS v0.5 export and an origin ID.');
        return entry.originId;
    }
    check('Distinct server origin IDs', await discover(source) !== await discover(destination));
    const createBody = { id, type: ['Space'], name, controller: owner.did };
    await call('Create source Space', owner, 'POST', `${source}/spaces/`, [201], { body: createBody });
    await call('Create source Collection', owner, 'POST', a, [201], { body: { id: collection.slice(0, -1), type: ['Collection'], name: 'Portable encrypted records' } });
    await call('Store encrypted KV', owner, 'PUT', a + path, [201, 204], { body: record, precondition: ['If-None-Match', '*'] });
    await call('Recipient before grant', recipient, 'GET', a + path, [404]);
    const grant = await delegateRead(owner, recipient.did, a, a + path, crypto);
    const shared = await (await call('Recipient reads source grant', recipient, 'GET', a + path, [200], { capability: grant })).json();
    check('Source delegation permits reading exact ciphertext', shared.key === record.key && shared.value === record.value);
    await call('Recipient export denied', recipient, 'POST', a + 'export', [404]);
    check('Only owner can export among these identities');
    const exported = await call('Export source Space', owner, 'POST', a + 'export', [200]);
    const archive = new Uint8Array(await exported.arrayBuffer());
    check(`Native tar archive received (${archive.length} bytes)`, /^application\/x-tar(?:;|$)/i.test(exported.headers.get('content-type') || '') && archive.length > 0);
    await call('Create destination Space with same UUID and DID', owner, 'POST', `${destination}/spaces/`, [201], { body: { ...createBody, name: 'Before import' } });
    await call('Destination resource absent before import', owner, 'GET', b + path, [404]);
    const result = await (await call('Import unmodified native archive', owner, 'POST', b + 'import', [200], { archive })).json();
    check('Import created Collection and Resource and restored Space metadata', result.collectionsCreated === 1 && result.resourcesCreated === 1 && result.spaceMetadata === 'restored');
    const metadata = await (await call('Read destination Space metadata', owner, 'GET', b + 'meta', [200])).json();
    check('Destination has original owner DID and Space name', metadata.controller === owner.did && metadata.name === name);
    const restored = await (await call('Owner reads destination resource', owner, 'GET', b + path, [200])).json();
    check('Original KV key and ciphertext unchanged', restored.key === record.key && restored.value === record.value);
    check('Original CList key decrypts imported record', await decryptWithKey(key, restored.value) === plaintext);
    await call('Recipient without destination grant', recipient, 'GET', b + path, [404]);
    await call('Original source grant at destination', recipient, 'GET', b + path, [404], { capability: grant });
    check('Source grant is bound to source URL, not transferable');
    const newGrant = await delegateRead(owner, recipient.did, b, b + path, crypto);
    const newShared = await (await call('Recipient invokes new destination grant', recipient, 'GET', b + path, [200], { capability: newGrant })).json();
    check('Owner can reissue equivalent permission to same recipient DID', newShared.key === record.key && newShared.value === record.value);
    const stillThere = await (await call('Owner reads unchanged source', owner, 'GET', a + path, [200])).json();
    check('Source still retains original data', stillThere.key === record.key && stillThere.value === record.value);
    report(`PASS: ${passed} portability live checks. Both disposable Spaces remain.`);
    return { passed };
}

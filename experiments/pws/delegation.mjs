import { base58, generateIdentity, localServer, signedRequest } from './pws-client.mjs';

// JCS for the deliberately narrow generated proof objects (strings, arrays,
// plain objects, no arbitrary external JSON or numbers).
function canonical(value) {
    if (typeof value === 'string') return JSON.stringify(value);
    if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
    if (value && typeof value === 'object') return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
    throw new Error('Unexpected value in proof document.');
}

export async function delegateRead(owner, recipientDid, space, target, crypto = globalThis.crypto, now = Date.now()) {
    return delegateActions(owner, recipientDid, space, target, ['GET'], crypto, now);
}

export async function delegateActions(owner, recipientDid, space, target, actions, crypto = globalThis.crypto, now = Date.now()) {
    localServer(new URL(space).origin);
    if (!space.endsWith('/') || !target.startsWith(space) || !recipientDid.startsWith('did:key:')) throw new Error('Invalid delegation scope.');
    if (!Array.isArray(actions) || !actions.length || actions.some(action => !['GET', 'PUT'].includes(action)) || new Set(actions).size !== actions.length) throw new Error('Unsupported experiment delegation actions.');
    const root = 'urn:zcap:root:' + encodeURIComponent(space);
    const timestamp = time => new Date(time).toISOString().replace(/\.\d{3}Z$/, 'Z');
    const document = {
        '@context': ['https://w3id.org/zcap/v1', 'https://w3id.org/security/data-integrity/v2'],
        id: 'urn:uuid:' + crypto.randomUUID(),
        parentCapability: root,
        controller: recipientDid,
        invocationTarget: target,
        allowedAction: [...actions],
        expires: timestamp(now + 15 * 60 * 1000)
    };
    const proof = {
        type: 'DataIntegrityProof', cryptosuite: 'eddsa-jcs-2022',
        created: timestamp(now), verificationMethod: owner.keyId,
        proofPurpose: 'capabilityDelegation', capabilityChain: [root],
        '@context': document['@context']
    };
    const encoder = new TextEncoder();
    const proofHash = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(canonical(proof))));
    const documentHash = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(canonical(document))));
    const signature = new Uint8Array(await crypto.subtle.sign('Ed25519', owner.privateKey, Uint8Array.of(...proofHash, ...documentHash)));
    return { ...document, proof: { ...proof, proofValue: 'z' + base58(signature) } };
}

export async function runDelegationExperiment(serverInput, report, { crypto = globalThis.crypto, fetcher = globalThis.fetch } = {}) {
    const server = localServer(serverInput);
    const owner = await generateIdentity(crypto);
    const recipient = await generateIdentity(crypto);
    const outsider = await generateIdentity(crypto);
    const spaceId = crypto.randomUUID();
    const space = `${server}/space/${spaceId}/`;
    const collection = `${space}delegation-test/`;
    const shared = `${collection}shared`;
    const neighbor = `${collection}neighbor`;
    const data = { message: 'Synthetic shared resource' };
    const other = { message: 'Synthetic neighboring resource' };
    let passed = 0;
    report(`Owner: ${owner.did}\nRecipient: ${recipient.did}\nDisposable Space: ${space}`);
    function check(label, result = true) {
        if (!result) throw new Error(`${label}: assertion failed`);
        ++passed;
        report(`PASS ${label}`);
    }
    async function call(label, identity, method, url, statuses, options = {}) {
        const init = await signedRequest(identity, method, url, { ...options, crypto });
        let response;
        try { response = await fetcher(url, init); }
        catch (error) { throw new Error(`${label}: ${method === 'GET' ? 'Read failed' : 'Write outcome unknown; do not replay'}: ${error.message}`); }
        if (!statuses.includes(response.status)) throw new Error(`${label}: expected HTTP ${statuses.join(' or ')}, received ${response.status}: ${await response.text()}`);
        report(`${label}: HTTP ${response.status}`);
        return response;
    }
    await call('Create Space', owner, 'POST', `${server}/spaces/`, [201], { body: { id: spaceId, type: ['Space'], name: 'Disposable delegation test', controller: owner.did } });
    await call('Create Collection', owner, 'POST', space, [201], { body: { id: 'delegation-test', type: ['Collection'], name: 'Delegation test' } });
    await call('Add shared resource', owner, 'PUT', shared, [201, 204], { body: data, precondition: ['If-None-Match', '*'] });
    await call('Add neighboring resource', owner, 'PUT', neighbor, [201, 204], { body: other, precondition: ['If-None-Match', '*'] });
    check('Owner created two private resources');
    await call('Recipient before delegation', recipient, 'GET', shared, [404]);
    check('Recipient denied before grant');
    const capability = await delegateRead(owner, recipient.did, space, shared, crypto);
    check('Owner signed a time-limited read-only grant for the recipient', capability.controller === recipient.did && capability.allowedAction.join() === 'GET');
    const read = await call('Recipient invokes grant', recipient, 'GET', shared, [200], { capability });
    check('Recipient reads shared resource', (await read.json()).message === data.message);
    await call('Recipient attempts write', recipient, 'PUT', shared, [404], { capability, body: { message: 'Forbidden change' } });
    check('Read-only grant cannot write');
    await call('Recipient attempts neighboring read', recipient, 'GET', neighbor, [404], { capability });
    check('Read-only grant cannot access neighbor');
    await call('Outsider invokes copied grant', outsider, 'GET', shared, [404], { capability });
    check('Copied grant is tied to recipient DID');
    const altered = { ...capability, allowedAction: ['GET', 'PUT'] };
    await call('Recipient invokes altered grant', recipient, 'GET', shared, [404], { capability: altered });
    check('Altered delegation proof refused');
    const ownerRead = await call('Owner verifies resource', owner, 'GET', shared, [200]);
    check('Owner resource remains unchanged', (await ownerRead.json()).message === data.message);
    report(`PASS: ${passed} delegation live checks. Disposable Space remains.`);
    return { passed };
}

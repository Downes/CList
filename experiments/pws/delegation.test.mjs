import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto as crypto, createHash, createPublicKey, verify } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { generateIdentity, signedRequest } from './pws-client.mjs';
import { delegateRead, runDelegationExperiment } from './delegation.mjs';

const origin = 'http://localhost:3002';
const space = `${origin}/space/example/`;
const target = `${space}docs/shared`;
function decode58(value) {
    const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    let n = 0n;
    for (const c of value) n = n * 58n + BigInt(alphabet.indexOf(c));
    const hex = n.toString(16);
    return Buffer.concat([Buffer.alloc(value.match(/^1*/)[0].length), Buffer.from(hex.length % 2 ? '0' + hex : hex, 'hex')]);
}
function verifyProof(capability, publicKey) {
    const { proof, ...document } = capability;
    const { proofValue, ...options } = proof;
    const config = options;
    const hash = object => createHash('sha256').update(JSON.stringify(object, Object.keys(object).sort())).digest();
    return verify(null, Buffer.concat([hash(config), hash(document)]), publicKey, decode58(proofValue.slice(1)));
}

test('reference grant from the installed @interop/ezcap client verifies', () => {
    const context = ['https://w3id.org/zcap/v1', 'https://w3id.org/security/data-integrity/v2'];
    const fingerprint = 'z6MkoFjVRgV2f6D2oHWzHtTWDXYogc8NsEMzsLNErUS7Yst1';
    const root = 'urn:zcap:root:http%3A%2F%2Flocalhost%3A3002%2Fspace%2Fexample%2F';
    const grant = {
        '@context': context,
        id: 'urn:uuid:4753e100-4bb8-44c9-a111-50a1ece08f60',
        controller: 'did:key:z6Mkry7AkUv81wNYFotQz8wnF1vWiwb2wppuR3YpnuPvKH7C',
        parentCapability: root, invocationTarget: `${space}shared`,
        expires: '2026-12-19T15:17:51Z', allowedAction: ['GET'],
        proof: {
            type: 'DataIntegrityProof', created: '2026-12-19T15:02:51Z',
            verificationMethod: `did:key:${fingerprint}#${fingerprint}`,
            cryptosuite: 'eddsa-jcs-2022', proofPurpose: 'capabilityDelegation',
            capabilityChain: [root], '@context': context,
            proofValue: 'zwgCJefKaft3WVewgWJ6KXuEZTgkYf43fqhHtLGWbVtA4pCaHss3V2d33kfB4dS2yLZKY2PCuDCgqt7xRs4HA2vS'
        }
    };
    const multikey = decode58(fingerprint.slice(1));
    assert.deepEqual(multikey.subarray(0, 2), Buffer.from([0xed, 0x01]));
    const publicKey = createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: multikey.subarray(2).toString('base64url') }, format: 'jwk' });
    assert.equal(verifyProof(grant, publicKey), true);
});

test('single-resource JCS grant verifies and alteration breaks the proof', async () => {
    const owner = await generateIdentity(crypto);
    const recipient = await generateIdentity(crypto);
    const grant = await delegateRead(owner, recipient.did, space, target, crypto, 1800000000123);
    assert.equal(grant.controller, recipient.did);
    assert.equal(grant.invocationTarget, target);
    assert.deepEqual(grant.allowedAction, ['GET']);
    assert.deepEqual(grant.proof.capabilityChain, [grant.parentCapability]);
    assert.deepEqual(grant.proof['@context'], grant['@context']);
    assert.match(grant.proof.created, /:\d{2}Z$/);
    assert.match(grant.expires, /:\d{2}Z$/);
    const publicKey = createPublicKey({ key: Buffer.from(await crypto.subtle.exportKey('spki', owner.publicKey)), format: 'der', type: 'spki' });
    assert.equal(verifyProof(grant, publicKey), true);
    assert.equal(verifyProof({ ...grant, allowedAction: ['GET', 'PUT'] }, publicKey), false);
});

test('delegated HTTP header contains gzip/base64url proof, not root ID', async () => {
    const owner = await generateIdentity(crypto);
    const recipient = await generateIdentity(crypto);
    const capability = await delegateRead(owner, recipient.did, space, target, crypto);
    const request = await signedRequest(recipient, 'GET', target, { capability, crypto });
    const match = request.headers['Capability-Invocation'].match(/^zcap capability="([A-Za-z0-9_-]+)",action="GET"$/);
    assert.ok(match);
    assert.deepEqual(JSON.parse(gunzipSync(Buffer.from(match[1], 'base64url'))), capability);
    assert.ok(request.headers.Authorization.includes(recipient.keyId));
    assert.ok(request.headers.Authorization.includes('capability-invocation'));
});

test('workflow exercises delegated read and negative requests without repeated writes', async () => {
    const calls = [];
    let owner, shared, record;
    const fetcher = async (url, request) => {
        calls.push({ url, request });
        const id = request.headers.Authorization.match(/keyId="([^"]+)"/)[1];
        if (!owner) owner = id;
        if (id === owner) {
            if (request.method === 'POST') return new Response(null, { status: 201 });
            if (request.method === 'PUT') {
                if (url.endsWith('/shared')) { shared = url; record = JSON.parse(request.body); }
                return new Response(null, { status: 204 });
            }
            return new Response(JSON.stringify(record), { status: 200 });
        }
        const encoded = request.headers['Capability-Invocation'].match(/capability="([^"]+)"/)?.[1];
        if (encoded) {
            const capability = JSON.parse(gunzipSync(Buffer.from(encoded, 'base64url')));
            if (id.split('#')[0] === capability.controller && url === shared && request.method === 'GET' && capability.allowedAction.length === 1) {
                return new Response(JSON.stringify(record), { status: 200 });
            }
        }
        return new Response(null, { status: 404 });
    };
    const result = await runDelegationExperiment(origin, () => {}, { fetcher, crypto });
    assert.equal(result.passed, 9);
    assert.equal(calls.filter(call => call.request.method === 'PUT').length, 3);
});

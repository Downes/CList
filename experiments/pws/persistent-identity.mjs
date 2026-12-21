import { base58, localServer, signedRequest } from './pws-client.mjs';
import { resourceIdForKey } from './encrypted-kv.mjs';

const encoder = new TextEncoder();
const recordKey = 'clist:pws-persistence-test';
const plaintext = JSON.stringify({ title: 'Persistent synthetic CList record', version: 1 });
const collectionId = 'persistent-kv-test';

async function digest(value, crypto) {
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))), b => b.toString(16).padStart(2, '0')).join('');
}

async function identityFromJwk(jwk, crypto) {
    if (jwk?.kty !== 'OKP' || jwk.crv !== 'Ed25519' || typeof jwk.x !== 'string') throw new Error('Invalid recovery key.');
    const publicKey = await crypto.subtle.importKey('jwk', { kty: 'OKP', crv: 'Ed25519', x: jwk.x }, 'Ed25519', true, ['verify']);
    const raw = new Uint8Array(await crypto.subtle.exportKey('raw', publicKey));
    const multikey = 'z' + base58(Uint8Array.of(0xed, 0x01, ...raw));
    const did = `did:key:${multikey}`;
    const privateKey = await crypto.subtle.importKey('jwk', jwk, 'Ed25519', false, ['sign']);
    return { did, keyId: `${did}#${multikey}`, privateKey };
}

async function request(identity, method, url, expected, options, fetcher, crypto) {
    const init = await signedRequest(identity, method, url, { ...options, crypto });
    let response;
    try { response = await fetcher(url, init); }
    catch (error) { throw new Error(`${method} failed: ${method === 'GET' ? 'read unavailable' : 'write outcome unknown; never replay'} (${error.message})`); }
    if (!expected.includes(response.status)) throw new Error(`${method} ${new URL(url).pathname}: HTTP ${response.status}`);
    return response;
}

export async function createPersistentTest(serverInput, password, saveRecovery, report, helpers) {
    const { crypto = globalThis.crypto, fetcher = globalThis.fetch, deriveEncKey, encryptWithKey } = helpers;
    const server = localServer(serverInput);
    if (typeof password !== 'string' || password.length < 12) throw new Error('Choose a test-only passphrase of at least 12 characters.');
    const username = 'pws-persistent-' + crypto.randomUUID();
    const encKey = await deriveEncKey(password, username);
    const pair = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
    const jwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
    const identity = await identityFromJwk(jwk, crypto);
    const spaceId = crypto.randomUUID();
    const space = `${server}/space/${spaceId}/`;
    const collection = space + collectionId + '/';
    const id = await resourceIdForKey(recordKey, crypto);
    const ciphertext = await encryptWithKey(encKey, plaintext);
    const recovery = { server, spaceId, did: identity.did, jwk, hash: await digest(ciphertext, crypto) };
    // The encrypted recovery receipt MUST be saved before dispatching writes.
    await saveRecovery({ version: 1, username, encrypted: await encryptWithKey(encKey, JSON.stringify(recovery)) });
    report('PASS: encrypted recovery record saved locally before writes.');
    await request(identity, 'POST', `${server}/spaces/`, [201], { body: { id: spaceId, type: ['Space'], name: 'Disposable persistent identity test', controller: identity.did } }, fetcher, crypto);
    await request(identity, 'POST', space, [201], { body: { id: collectionId, type: ['Collection'], name: 'Persistence test' } }, fetcher, crypto);
    await request(identity, 'PUT', collection + id, [201, 204], { body: { key: recordKey, value: ciphertext }, precondition: ['If-None-Match', '*'] }, fetcher, crypto);
    report(`PASS: test record created.\nDID: ${identity.did}\nSpace: ${space}\nREADY: close Chrome completely, reopen the same page, and recover using the same test passphrase.`);
}

export async function recoverPersistentTest(receipt, password, report, helpers) {
    const { crypto = globalThis.crypto, fetcher = globalThis.fetch, deriveEncKey, decryptWithKey } = helpers;
    if (receipt?.version !== 1 || typeof receipt.username !== 'string' || typeof receipt.encrypted !== 'string') throw new Error('No valid recovery record exists.');
    const encKey = await deriveEncKey(password, receipt.username);
    const recovery = JSON.parse(await decryptWithKey(encKey, receipt.encrypted));
    const server = localServer(recovery.server);
    if (!/^[a-f0-9-]{36}$/.test(recovery.spaceId) || typeof recovery.hash !== 'string') throw new Error('Invalid recovery locator.');
    const identity = await identityFromJwk(recovery.jwk, crypto);
    if (identity.did !== recovery.did) throw new Error('Recovered identity does not match original DID.');
    report(`PASS: original DID recovered.\nDID: ${identity.did}`);
    const url = `${server}/space/${recovery.spaceId}/${collectionId}/${await resourceIdForKey(recordKey, crypto)}`;
    const response = await request(identity, 'GET', url, [200], {}, fetcher, crypto);
    report('PASS: server accepted signed request from recovered identity.');
    const record = await response.json();
    if (record.key !== recordKey || typeof record.value !== 'string' || await digest(record.value, crypto) !== recovery.hash) throw new Error('Retrieved ciphertext differs from originally stored record.');
    report('PASS: original ciphertext retrieved unchanged.');
    if (await decryptWithKey(encKey, record.value) !== plaintext) throw new Error('Recovered encryption key did not decrypt original record.');
    report('PASS: original content decrypted.\nPASS: 4 persistent identity live checks.');
}

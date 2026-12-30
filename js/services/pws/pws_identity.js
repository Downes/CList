/// <reference path="../../core/clist-types.js" />
// One independent PWS controller per user account. No Space or network calls.
// Loading this file does not generate, unlock or store a key.
const PWS_IDENTITY_RECORD = '_pws_identity_key';

/** @returns {CListPwsIdentityStorage} Private, session-bound storage context. */
function capturePwsIdentityStorage(isCurrent = () => true) {
    const clist = window.CList;
    const snapshot = () => ({
        url: clist.config.flaskSiteUrl,
        token: getSiteSpecificCookie(clist.config.flaskSiteUrl, clist.keys.ACCESS_TOKEN),
        cookieUser: getSiteSpecificCookie(clist.config.flaskSiteUrl, clist.keys.USERNAME),
        username: clist.state.username, mode: clist.storage.mode,
        epoch: clist.state.authEpoch || 0,
    });
    const session = snapshot();
    const kv = clist.storage.kv;
    function assertCurrent() {
        if (!session.username || session.cookieUser !== session.username || !session.token || !isCurrent() ||
            JSON.stringify(snapshot()) !== JSON.stringify(session) || clist.storage.kv !== kv) {
            throw new Error('The PWS identity account session changed or is not signed in.');
        }
    }
    assertCurrent();
    return Object.freeze({
        assertCurrent,
        getKey: async () => { assertCurrent(); return getEncKey(session.url); },
        get: async () => { assertCurrent(); return kv.get(PWS_IDENTITY_RECORD); },
        add: async value => { assertCurrent(); return kv.add(PWS_IDENTITY_RECORD, value); },
    });
}

async function readPwsIdentityRecord(storage) {
    storage.assertCurrent();
    let row;
    try { row = await storage.get(); }
    catch (error) {
        storage.assertCurrent();
        if (error.code === 'NotFound') return null;
        throw error;
    }
    storage.assertCurrent();
    if (row === null) return null;
    if (!row || row.key !== PWS_IDENTITY_RECORD || typeof row.value !== 'string' || !row.value) {
        throw new Error('Invalid stored PWS identity. No replacement key was generated.');
    }
    return row;
}

async function pwsIdentityEncryptionKey(storage) {
    const key = await storage.getKey();
    storage.assertCurrent();
    if (!key) throw new Error('Unlock the CList account before using its PWS identity.');
    return key;
}

/** @returns {Promise<CListPwsSigner>} No private key or plaintext JWK escapes this function. */
async function unlockPwsIdentity(row, key, storage) {
    storage.assertCurrent();
    const jwk = JSON.parse(await decryptWithKey(key, row.value));
    storage.assertCurrent();
    if (!jwk || jwk.kty !== 'OKP' || jwk.crv !== 'Ed25519' || typeof jwk.x !== 'string' ||
        typeof jwk.d !== 'string' || base64UrlDecodeToBytes(jwk.x).length !== 32) {
        throw new Error('The stored PWS signing key is invalid.');
    }
    const did = _didKeyFromJwkX(jwk.x);
    const privateKey = await crypto.subtle.importKey('jwk', jwk, {name:'Ed25519'}, false, ['sign']);
    const publicJwk = {kty:'OKP', crv:'Ed25519', x:jwk.x};
    const challenge = 'CList PWS key validation ' + crypto.randomUUID();
    const proof = await signWithIdentityKey(privateKey, challenge);
    if (!await verifyIdentitySignature(publicJwk, challenge, proof)) throw new Error('PWS signing key does not match its public DID.');
    storage.assertCurrent();
    return Object.freeze({did, keyId: did + '#' + did.slice('did:key:'.length),
        async sign(message) {
            storage.assertCurrent();
            // Do not continue signing if the original key record was replaced/deleted.
            const current = await readPwsIdentityRecord(storage);
            if (current?.value !== row.value) throw new Error('The stored PWS identity changed. Reopen the destination.');
            if (typeof message !== 'string') throw new Error('PWS signing requires a string.');
            const signature = await signWithIdentityKey(privateKey, message);
            storage.assertCurrent();
            return signature;
        },
        async signProofBytes(bytes) {
            storage.assertCurrent();
            if (!(bytes instanceof Uint8Array) || bytes.length !== 64) throw Error('Invalid PWS proof hash input.');
            const current = await readPwsIdentityRecord(storage);
            if (current?.value !== row.value) throw Error('The stored PWS identity changed.');
            const signature = await crypto.subtle.sign('Ed25519', privateKey, bytes);
            storage.assertCurrent();
            return btoa(String.fromCharCode(...new Uint8Array(signature)));
        }});
}

/** @param {CListPwsIdentityStorage} storage @returns {Promise<CListPwsSigner|null>} Read only. */
async function readPwsIdentity(storage) {
    const row = await readPwsIdentityRecord(storage);
    if (!row) return null;
    return unlockPwsIdentity(row, await pwsIdentityEncryptionKey(storage), storage);
}

/** @param {CListPwsIdentityStorage} storage @returns {Promise<CListPwsSigner>} Explicit setup only. */
async function ensurePwsIdentity(storage) {
    const existing = await readPwsIdentity(storage);
    if (existing) return existing;
    const key = await pwsIdentityEncryptionKey(storage);
    const generated = await generateIdentityKeyPair();
    storage.assertCurrent();
    const value = await encryptIdentityPrivateKey(generated.keyPair.privateKey, key);
    storage.assertCurrent();
    // Add-if-absent only. A competing tab's key wins; never overwrite.
    const concurrent = await readPwsIdentity(storage);
    if (concurrent) return concurrent;
    try { await storage.add(value); }
    catch (error) {
        storage.assertCurrent();
        if (error.code === 'AlreadyExists') {
            const winner = await readPwsIdentity(storage);
            if (winner) return winner;
        }
        throw new Error('PWS key storage was not confirmed. Check the stored identity before another setup attempt.');
    }
    storage.assertCurrent();
    const saved = await readPwsIdentityRecord(storage);
    if (saved?.value !== value) throw new Error('PWS key storage could not be verified. No Space was provisioned.');
    return unlockPwsIdentity(saved, key, storage);
}

// Verify a dedicated Ed25519 did:key directly, without DID resolution or HTTP.
async function verifyPwsIdentityProof(did, message, signature) {
    if (typeof did !== 'string' || !/^did:key:z6Mk[1-9A-HJ-NP-Za-km-z]{44}$/.test(did) ||
        typeof signature !== 'string' || !/^[A-Za-z0-9+/]{86}==$/.test(signature)) return false;
    try {
        const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
        let n = 0n;
        for (const ch of did.slice(9)) n = n * 58n + BigInt(alphabet.indexOf(ch));
        const bytes = [];
        while (n) { bytes.unshift(Number(n & 255n)); n >>= 8n; }
        if (bytes.length !== 34 || bytes[0] !== 0xed || bytes[1] !== 1) return false;
        const x = btoa(String.fromCharCode(...bytes.slice(2))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
        if (_didKeyFromJwkX(x) !== did) return false;
        if (typeof message === 'string') return await verifyIdentitySignature({kty:'OKP',crv:'Ed25519',x},message,signature);
        if (!(message instanceof Uint8Array) || message.length !== 64) return false;
        const key = await crypto.subtle.importKey('jwk',{kty:'OKP',crv:'Ed25519',x},'Ed25519',false,['verify']);
        return await crypto.subtle.verify('Ed25519',key,Uint8Array.from(atob(signature),c=>c.charCodeAt(0)),message);
    } catch { return false; }
}

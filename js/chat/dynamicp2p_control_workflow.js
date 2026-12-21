// Detached control-packet validation; no DOM, PeerJS, cookies or storage.
function normalizeP2pControlPacket(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value) || typeof value.type !== 'string') throw Error('Received an invalid chat control packet.');
    if (!['peer-list', 'username-update', 'request-username', 'service-announce'].includes(value.type)) return null;
    const packet = structuredClone(value);
    if (packet.type === 'peer-list') {
        if (typeof packet.id !== 'string' || !packet.id || !Array.isArray(packet.peers)
            || packet.peers.some(id => typeof id !== 'string' || !id.trim())) throw Error('Received an invalid peer list.');
        packet.peers = [...new Set(packet.peers)];
    } else if (packet.type === 'username-update') {
        if (typeof packet.username !== 'string' || !packet.username.trim() || packet.username.length > 80) throw Error('Received an invalid peer username.');
        for (const field of ['did', 'didWeb']) {
            if (packet[field] != null && typeof packet[field] !== 'string') throw Error('Received an invalid peer identity.');
            packet[field] ||= null;
        }
        if (packet.publicKeyJwk != null && (typeof packet.publicKeyJwk !== 'object' || Array.isArray(packet.publicKeyJwk))) throw Error('Received an invalid peer public key.');
        packet.publicKeyJwk ||= null;
    } else if (packet.type === 'service-announce') {
        if (packet.annotationStore == null || packet.annotationStore === '') packet.annotationStore = null;
        else {
            if (typeof packet.annotationStore !== 'string') throw Error('Received an invalid annotation service URL.');
            let url; try { url = new URL(packet.annotationStore); } catch (_) { throw Error('Received an invalid annotation service URL.'); }
            if (!['http:', 'https:'].includes(url.protocol)) throw Error('Received an invalid annotation service URL.');
        }
    }
    return packet;
}
function makeP2pIdentityPacket(identity) {
    return { type: 'username-update', username: identity.username || 'Anonymous' };
}


// The offer/challenge contains no account identity. The proof binds the
// deliberately disclosed public profile to this exact direct connection.
const P2P_PUBLIC_IDENTITY_TYPES = ['identity-offer','identity-challenge','identity-proof'];
function p2pPublicProfileUrl(did) {
    const match = typeof did === 'string' && did.length <= 512 && /^did:web:([a-z0-9.-]+):users:([^:]+)$/i.exec(did);
    if (!match) throw Error('A published CList did:web identity is required.');
    let name;
    try { name = decodeURIComponent(match[2]); } catch { throw Error('Invalid public identity.'); }
    if (!name || /[\/\\\u0000-\u001f]/.test(name) || ['.','..'].includes(name)) throw Error('Invalid public identity.');
    const url = new URL('https://' + match[1] + '/users/' + encodeURIComponent(name) + '/did.json');
    if (url.username || url.password || url.port || url.hostname !== match[1].toLowerCase()) throw Error('Invalid public identity host.');
    return url.href;
}
function p2pIdentityProofText(packet) {
    return JSON.stringify([packet.type === 'admission-proof' ? 'clist-chat-admission-v1' : 'clist-public-identity-v1', packet.sender, packet.recipient, packet.offer, packet.challenge, packet.did]);
}
function normalizeP2pPublicIdentityPacket(value) {
    if (!value || !P2P_PUBLIC_IDENTITY_TYPES.includes(value.type)) return null;
    const fields = ['sender','recipient','offer', ...(value.type === 'identity-offer' ? [] : ['challenge'])];
    if (fields.some(k => typeof value[k] !== 'string' || !value[k] || value[k].length > 256)) return null;
    const packet = {type:value.type};
    for (const key of fields) packet[key] = value[key];
    if (value.type === 'identity-proof') {
        try { p2pPublicProfileUrl(value.did); } catch { return null; }
        if (typeof value.signature !== 'string' || !/^[A-Za-z0-9_-]{86}$/.test(value.signature)) return null;
        packet.did = value.did; packet.signature = value.signature;
    }
    return packet;
}
async function verifyP2pPublicIdentity(packet, deps, current) {
    if (!current()) return false;
    const response = await deps.fetch(p2pPublicProfileUrl(packet.did), {
        method:'GET', headers:{Accept:'application/json'}, credentials:'omit',
        referrerPolicy:'no-referrer', redirect:'error', cache:'no-store'
    });
    if (!current()) return false;
    if (!response.ok) throw Error('Could not read the public identity (HTTP ' + response.status + ').');
    const doc = await response.json();
    if (!current()) return false;
    if (doc?.id !== packet.did || !Array.isArray(doc.verificationMethod) || !Array.isArray(doc.authentication)) return false;
    for (const method of doc.verificationMethod.slice(0, 16)) {
        const key = method?.publicKeyJwk;
        if (method?.controller !== packet.did || typeof method.id !== 'string' ||
            !doc.authentication.includes(method.id) || key?.kty !== 'OKP' || key.crv !== 'Ed25519' ||
            typeof key.x !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(key.x) || key.d != null) continue;
        const verified = await deps.verify({kty:'OKP',crv:'Ed25519',x:key.x}, p2pIdentityProofText(packet), packet.signature);
        if (!current()) return false;
        if (verified === true) return true;
    }
    return false;
}


// Admission messages are distinct from post-admission control. Never apply
// identity assertions or arbitrary payloads to an unadmitted channel.
function p2pAdmissionProof(value, sender, recipient, offer, challenge) {
    if (!value || value.type !== 'admission-proof') return null;
    const proof = normalizeP2pPublicIdentityPacket({type:'identity-proof',sender:value.sender,recipient:value.recipient,offer:value.offer,challenge:value.challenge,did:value.did,signature:value.signature});
    if (!proof || proof.sender !== sender || proof.recipient !== recipient ||
        proof.offer !== offer || proof.challenge !== challenge) return null;
    return {...proof,type:'admission-proof'};
}

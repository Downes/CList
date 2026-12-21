# DID Identity System

## Overview

CList uses `did:web` as a user's canonical decentralized identity, hosted on their kvstore
instance. The DID document is public, links the user's social accounts as verifiable service
endpoints, and uses an Ed25519 keypair generated in the browser.

---

## Design decisions

**Canonical DID method: `did:web`** — hosted on the user's kvstore instance. Simpler to
implement than did:dht, no external infrastructure, and sufficient for self-hosted use. Unlike
`did:key`, the DID URL is stable across key rotations.

**Upgrade path: `did:dht`** — Mainline DHT (BEP44), portable and server-independent. Adding
did:dht support requires only a gateway addition; the key types and document format are already
compatible. No rewrite needed.

**Blend with `did:key`**: the DID document's `alsoKnownAs` field always includes the `did:key`
derived from the user's Ed25519 public key (prepended by the server). Systems that prefer
did:key can use this without any server dependency.

**Bluesky as `alsoKnownAs`**: Bluesky handles are added as `at://handle` entries in
`alsoKnownAs` rather than service endpoints, matching the AT Protocol convention.

---

## DID identifier format

`did:web:kvstore.mooc.ca:users:alice`

Resolves to: `https://kvstore.mooc.ca/users/alice/did.json`

Each kvstore instance hosts DID documents for its users. Multiple kvstore instances resolve
their own users independently.

**Username constraints:** usernames must match `[a-z0-9][a-z0-9._-]{2,31}` — enforced at
registration on both client and server. This ensures the username is safe in DID identifiers,
URL paths, and the filesystem (SQLite DB filename).

---

## Key types

Two distinct keys per user — separate concerns, separate algorithms:

| Key | Algorithm | Purpose |
|-----|-----------|---------|
| Identity key | Ed25519 | DID verification method; basis for did:key and did:dht |
| Auth key | EC P-256 | kvstore JWT signing — not exposed in DID document |

Ed25519 is chosen for the identity key because did:dht uses it natively (upgrade path
compatibility), and it is well-supported in WebCrypto and DID tooling.

The identity private key is generated in the browser via the WebCrypto API, encrypted with the
user's AES-GCM `encKey`, and stored as the system KV entry `_did_identity_key`. The server
never sees the private key.

---

## DID document structure

The server assembles the full document at serve time from the stored profile + `ISSUER_URL`.
Only the user-controlled parts are stored in the `did_document` column.

```json
{
  "@context": [
    "https://www.w3.org/ns/did/v1",
    "https://w3id.org/security/suites/jws-2020/v1"
  ],
  "id": "did:web:kvstore.mooc.ca:users:alice",
  "alsoKnownAs": [
    "did:key:z6Mk...",
    "at://alice.bsky.social"
  ],
  "verificationMethod": [{
    "id": "did:web:kvstore.mooc.ca:users:alice#key-1",
    "type": "JsonWebKey2020",
    "controller": "did:web:kvstore.mooc.ca:users:alice",
    "publicKeyJwk": { "kty": "OKP", "crv": "Ed25519", "x": "..." }
  }],
  "authentication": ["did:web:kvstore.mooc.ca:users:alice#key-1"],
  "assertionMethod": ["did:web:kvstore.mooc.ca:users:alice#key-1"],
  "service": [
    {
      "id": "did:web:kvstore.mooc.ca:users:alice#kvstore",
      "type": "KVStore",
      "serviceEndpoint": "https://kvstore.mooc.ca"
    },
    {
      "id": "did:web:kvstore.mooc.ca:users:alice#alice-mastodon-social",
      "type": "SocialWebAccount",
      "serviceEndpoint": "alice@mastodon.social"
    }
  ]
}
```

The `KVStore` service entry is always injected by the server. All other service entries come
from the user's stored profile (social accounts marked public in the Me panel).

---

## kvstore endpoints (live)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/users/<username>/did.json` | none | Returns DID document; 404 if not registered |
| `PUT` | `/auth/did` | Bearer | Register or update Ed25519 public key and service endpoints |
| `DELETE` | `/auth/did` | Bearer | Remove DID profile; document returns 404 |

Content-Type for `GET` is `application/did+ld+json` as required by the DID spec.

---

## CList Me panel

The Me panel (`me.html`, opened via the Me button in `#left-command`) provides:

- **DID status** — shows the current DID and did:key, with a link to the live document
- **Generate / Regenerate Key** — generates a new Ed25519 keypair in the browser, stores the
  encrypted private key in kvstore, and registers the public key with the server
- **Public Accounts** — checkboxes for Mastodon, Bluesky, WordPress, and Blogger accounts;
  "Update DID" saves the public flag to each account's encrypted entry and pushes the updated
  service list to the server. Only shown when a DID exists.
- **Remove DID** — deletes `_did_identity_key` and clears the server-side DID document.
  Requires an inline confirmation. Only shown when a DID exists.

---

## Key rotation

Because the canonical identity is `did:web` (not `did:key`), the DID URL is stable across key
rotations. Clicking "Regenerate Key" in the Me panel:

1. Generates a new Ed25519 keypair client-side
2. Overwrites `_did_identity_key` with the new encrypted private key
3. Fetches the existing DID document to preserve service endpoints and `alsoKnownAs` entries
4. PUTs the new public key to `/auth/did` — same DID URL, new verification method
5. Resolvers re-fetch the document and get the new key automatically (no caching in DID resolution)

---

## Portability between kvstore instances

Moving from `kvstore.mooc.ca` to `kvstore.downes.ca`:

1. Export the Ed25519 private key from the old kvstore (`_did_identity_key`, encrypted)
2. Register on the new kvstore instance, import the key
3. The new kvstore publishes the same DID document at the new did:web URL
4. Add the new did:web to `alsoKnownAs` on the old instance
5. Systems using `did:key` (derived from the same Ed25519 key) need no update

---

## Data ownership and annotation visibility policy

A core principle of the CList identity system is that **a person owns their own data** — including their social graph. This shapes how annotation visibility works:

- A user knows who they follow (stored encrypted in their own kvstore, readable only to them).
- A user does **not** know who follows them. Follow relationships are private to the follower.

As a consequence, the annotation server supports only two visibility levels:

| Visibility | Meaning |
|------------|---------|
| `public` | Visible to anyone, no authentication required |
| `private` | Visible only to the creator (not returned by any public endpoint) |

There is no `followers` visibility tier. Implementing it correctly would require the annotation server to query the follower's private social graph — which violates the data ownership principle (the follow list belongs to the follower, not to the annotation server or the person being followed). Any server-side enforcement of "followers-only" would require centralising that relationship in a way the design deliberately avoids.

---

## did:dht upgrade path

did:dht identifiers are Ed25519-based. Since the identity key is already Ed25519, enabling
did:dht requires only:

1. A gateway component that publishes BEP44 mutable records to Mainline DHT
2. Adding `did:dht:...` to `alsoKnownAs` in the DID document

No client-side key changes, no document format changes.


## Voluntary identity sharing in CList chat

Chat admission and alias selection do not disclose the account DID.
The optional, initially unchecked Share my public CList identity choice on
an incoming acceptance or an outgoing connection authorizes only that
particular peer. A connected participant can also use Share identity beside
a peer's join event. There is no automatic sharing with later participants.

The chat sends an identity-free offer, receives a fresh challenge from that
direct peer, and signs a domain-separated proof binding the sender and
recipient peer IDs, offer, challenge and the sender's public CList did:web
identity. The sender reads its own published account profile and stored key
only for a locally authorized exchange; neither keys nor credentials are
included in the packet. Pending consent/challenges expire after two minutes;
replays and replaced channels are rejected. Private PWS keys and DIDs do not
enter this exchange.

A received claim is unverified. Verify identity explicitly authorizes a
credential-free HTTPS read of the indicated public profile; the profile's
authentication key must verify the proof. No remote profile is fetched
automatically. A verified proof establishes control of that public identity,
not the human behind a chat alias or the authenticity of every chat message.
Follow then adds the DID to the existing private Following collection; public
announcement discovery is the existing Following workflow, not a new
centralized directory or a subscription to all possible activity streams.
An independently published CList did:web profile and its matching private key
are required to share a followable identity. Local-only identities without a
published profile cannot use this feature yet.

Identity disclosure is not reversible once received; a recipient may retain
the public profile. Following does not notify the person being followed.

### Chat admission proofs (2026-12-21)

Transport connection is not admission. Before normal chat packets, the host issues a fresh challenge and the joiner optionally signs a distinct admission-domain proof binding both peer IDs and fresh nonces to the public CList DID. Host Accept is local, and host disclosure is a separate unchecked choice. The joiner can verify a disclosed host proof before Continue. Verification is a deliberate credential-free DID document GET (no redirect or referrer), never automatic. The Advanced signed-only option is off by default, session-scoped, closes unsigned or structurally invalid requests without a lookup or prompt, and requires successful explicit verification before accepting a signed request. The receiving peer must not auto-follow or expose PWS identity. Updated clients use a new admission handshake; older clients cannot bypass it and must refresh. Anonymous standalone guest chat supports this handshake. Pending requests expire after two minutes.

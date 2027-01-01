# CList Groups Specification

**Version:** 1.0 draft (2026-12-31)
**Status:** Proposal, not yet implemented.
**Applies to:** CList, KVStore, Portable Web Spaces (PWS), collaborative editors (`collab`), peer-to-peer chat (`discussions`), and services that accept group-based authorization.

> **Note for reviewers.** This document describes target behaviour, offered for
> design review. It builds on the
> [CList Service Authentication Specification](service-authentication.md) (v1.0
> draft), the [DID Identity System](identity-did.md), the
> [CList Account Schema System](accounts-structure.md), and the
> [Host Agreements proposal](host-agreements.md). Authentication remains
> strictly separate from authorization: services first establish which
> identity made a request under `service-authentication.md`, and then apply
> this specification to verify whether that identity belongs to an authorized
> group.

The key words MUST, MUST NOT, REQUIRED, SHOULD, SHOULD NOT and MAY are to be
interpreted as described in BCP 14 (RFC 2119, RFC 8174) when, and only when,
they appear in all capitals.

## 1. Purpose

A CList **group** is a decentralized collection of identities without a central
group server or global registry. It is a graph of cryptographic delegations
connecting a **Group DID** to the DIDs of its members, governed by explicit
consent:

- **No unilateral addition.** Nobody can be added to a group by another
  person. Every member joins by signing a countersigned acceptance receipt.
- **Unilateral departure.** Any member can leave a group at any time without
  needing permission from the group's owner or stewards.
- **Configurable visibility.** A group's membership list may be public,
  readable by authorized services, or private (proven solely by presenting a
  cryptographic proof bundle).
- **Zero-dependency client execution.** Every signature and capability chain in
  this specification can be created and verified in pure browser JavaScript
  using the Web Crypto API (`Ed25519`, `X25519`, and `SHA-256`) and canonical JSON
  (RFC 8785).

## 2. Principles

This specification is read subject to the principles in
[service-authentication.md](service-authentication.md) (section 2) and
[CList first principles](ai/first-principles.md), with four group-specific
corollaries:

| # | Principle | Rule |
|---|---|---|
| G1 | Active consent to join | A capability delegating membership is an invitation, not membership. A user becomes a member only when their client signs an acceptance receipt. |
| G2 | Unilateral opt-out | Leaving a group rests exclusively with the member. Services and peers MUST honour a member's departure even if the group manifest is unmaintained. |
| G3 | Identity independence | Joining a group MUST NOT force a user to expose a universal personal identifier across unrelated services. By default, CList binds a group membership to a dedicated shared identity (`did:key`), or to a `did:web` identity only when the user chooses it. |
| G4 | Separation of auth and authz | Services authenticate the caller's `memberDid` first (via RFC 9421 or `clist.auth.*`), and verify group membership second. Group proofs never replace request authentication. |

## 3. Terms

- **Group**: an entity identified by its own DID (`did:key` or `did:web`),
  governed by a signed **group manifest**.
- **Group DID**: the persistent identifier of the group (`did:key:z6Mk…` or
  `did:web:…`), to which services grant access in their ACLs or document state.
- **Steward**: an identity authorized via a `group/govern` capability chain
  (or holding the group's founding key) to update the group manifest and
  delegate roles. A group may have one founding owner or multiple co-stewards.
- **Member identity (`memberDid`)**: the DID under which a user participates
  in the group—either a dedicated **shared identity** (`did:key`,
  `service-authentication.md` section 4.3, whose private key is stored inside
  the `type: 'Group'` KVStore record) or the user's **`did:web` identity**
  (`identity-did.md`, e.g. `did:web:kvstore.mooc.ca:users:alice`, backed by the
  encrypted Ed25519 key stored at `_did_identity_key`). A per-service
  `did:key` MUST NOT be used as a `memberDid` for a multi-service group,
  because other services cannot observe that key. A `memberDid` may also be
  presented to hosts as group-membership evidence (`individual-access.md`
  §5.4.7); any host that accepts it can correlate the user's activity under
  that group identity.
- **Group account record (`type: 'Group'`)**: a registered CList account entry
  in the user's encrypted KVStore (`accounts-structure.md`, recognized via
  `serviceCatalog` and `window.CList.schemas['Group']` under key
  `group:<groupDid>`). Standard account properties (`instance`, `title`,
  `permissions`, `id`) integrate the group into CList's UI pickers, while
  `inputType: 'hidden'` fields store keys, steward credentials,
  `MembershipProofBundle`, and `GroupKeyBundle`s so the membership syncs and
  backs up like any other CList account.
- **Group capability token**: a compact JWT signed with `EdDSA`
  (Ed25519) delegating a specific group ability (`group/govern`, `group/invite`,
  `group/moderate`, or `group/join`) from an issuer DID to an audience DID.
  *Note: CList uses a lightweight, UCAN-inspired JWT profile serialized with
  standard JSON and `sha256:` content identifiers for zero-dependency Web
  Crypto execution; it is not wire-compatible with UCAN v1.0 DAG-CBOR tokens
  or standard UCAN SDKs.*
- **Membership proof bundle**: the self-contained JSON object held inside the
  group account record proving an unbroken delegation chain from the Group DID
  to `memberDid`, paired with the member's signed acceptance receipt.
- **Content identifier (`cid`)**: a deterministic hash string formatted as
  `sha256:<unpadded base64url digest>` computed over a raw token string or the
  RFC 8785 canonical JSON serialization of an object.

## 4. Group Identity and Manifest

### 4.1 Group creation

When a user creates a group, CList generates a fresh Ed25519 key pair for the
group (`did:key:z6Mk…`) or configures a `did:web` document on a host the user
controls.

- By default, the creator stores the group's founding private key inside the
  `stewardPrivateKey` hidden field of their `type: 'Group'` KVStore account
  record (`group:<groupDid>`) so it encrypts with `encKey`, syncs across
  devices, and backs up with their account export (`accounts-structure.md`).
- To participate as a member and appear in `roster.json`, a founder or
  steward uses the exact same `MembershipProofBundle` and `acceptance` receipt
  flow as any other member (section 5.3)—referencing their `group/govern`
  token (or a self-issued `group/join` token signed by the founding key) as
  `inviteCid`.
- To create an **ownerless (self-perpetuating) group**, the creator mints
  `group/govern` capability tokens for two or more stewards and clears
  `stewardPrivateKey` from their `Group` account record. From that point on,
  any steward with a valid `group/govern` chain can sign updates to the group
  manifest.
- When configuring a `did:web` group, the group's DID Document follows
  `identity-did.md` (`@context`, `Multikey` verification method `#key-1`,
  `authentication`, `assertionMethod`) and MAY include `alsoKnownAs` URIs and a
  `service` entry with `type: "CListGroupManifest"` whose `serviceEndpoint`
  points to the group's `manifest.json`. This allows services and peers to
  discover `manifestUrl` directly from the Group DID while keeping the
  manifest schema identical to `did:key` groups:

```json
{
  "@context": [
    "https://www.w3.org/ns/did/v1",
    "https://www.w3.org/ns/cid/v1"
  ],
  "id": "did:web:pws.example.org:groups:wg-open",
  "alsoKnownAs": [
    "https://pws.example.org/groups/wg-open"
  ],
  "verificationMethod": [
    {
      "id": "did:web:pws.example.org:groups:wg-open#key-1",
      "type": "Multikey",
      "controller": "did:web:pws.example.org:groups:wg-open",
      "publicKeyMultibase": "z6Mk..."
    }
  ],
  "authentication": ["did:web:pws.example.org:groups:wg-open#key-1"],
  "assertionMethod": ["did:web:pws.example.org:groups:wg-open#key-1"],
  "service": [
    {
      "id": "did:web:pws.example.org:groups:wg-open#group-manifest",
      "type": "CListGroupManifest",
      "serviceEndpoint": "https://pws.example.org/groups/wg-open/manifest.json"
    }
  ]
}
```

### 4.2 Group manifest

The group's current policy, metadata, and revocation list are published in a
**group manifest** (`manifest.json`), hosted on a PWS node or any HTTPS origin
under the steward's control:

```json
{
  "version": "1.0",
  "id": "did:key:z6MkGroup…",
  "name": "Working Group on Open Learning",
  "description": "Shared reading and drafting group.",
  "visibility": "service-readable",
  "joinPolicy": {
    "mode": "invite-only",
    "allowMemberInvites": false
  },
  "rosterUrl": "https://pws.example.org/groups/wg-open/roster.json",
  "rosterInboxUrl": "https://pws.example.org/groups/wg-open/inbox",
  "revocations": [
    {
      "targetCid": "sha256:9f86d081884c7d659a2feaa0c55ad015…",
      "revokedBy": "did:key:z6MkSteward…",
      "revokedAt": "2026-12-31T15:00:00Z"
    }
  ],
  "updatedAt": "2026-12-31T15:00:00Z",
  "signedBy": "did:key:z6MkSteward…",
  "signerProofChain": ["<compact EdDSA capability JWT>"],
  "signature": "<unpadded base64url Ed25519 signature>"
}
```

Rules:
- `version` MUST be `"1.0"`.
- `id` is the Group DID (`did:key` or `did:web`).
- `name` (at most 100 characters) and `description` (at most 500 characters)
  are untrusted display text.
- `visibility` MUST be one of:
  - `public`: anyone with `rosterUrl` may fetch the signed member roster;
  - `service-readable`: services configured with the Group DID in an ACL may
    fetch `rosterUrl` to verify membership;
  - `private`: `rosterUrl` and `rosterInboxUrl` are omitted; membership is
    never published and is proven solely by presenting a membership proof
    bundle (section 6.2).
- `joinPolicy` governs how invitations are issued:
  - `mode` is `"invite-only"`, `"domain-restricted"` (with `allowedDomains`
    listing permitted `did:web` issuer origins), or `"open"` (where a steward
    or automated endpoint issues `group/join` tokens on request).
  - `allowMemberInvites` is a boolean indicating whether standard members may
    sub-delegate `group/join`.
- `signedBy` is the DID that signed this manifest revision. If `signedBy`
  differs from `id`, `signerProofChain` MUST contain a valid delegation chain
  granting `group/govern` on `clist:group:<id>` to `signedBy`.
- `signature` is an Ed25519 signature over the UTF-8 bytes of the manifest's
  RFC 8785 (JCS) canonical JSON serialization with the `signature` field
  omitted.

### 4.3 Signed roster (`roster.json`)

When `visibility` is `public` or `service-readable`, the manifest's
`rosterUrl` serves a signed JSON document listing active members:

```json
{
  "version": "1.0",
  "groupDid": "did:key:z6MkGroup…",
  "updatedAt": "2026-12-31T15:05:00Z",
  "members": [
    {
      "memberDid": "did:key:z6MkMember…",
      "acceptanceCid": "sha256:4b227777d4dd1fc61c6f884f48641d02…",
      "joinedAt": "2026-12-31T14:30:00Z",
      "acceptance": { "...": "..." }
    }
  ],
  "signedBy": "did:key:z6MkSteward…",
  "signerProofChain": ["<compact EdDSA capability JWT>"],
  "signature": "<unpadded base64url Ed25519 signature>"
}
```

Every entry in `members` MUST include the member's countersigned `acceptance`
object (section 5.3) so that any service reading `roster.json` independently
verifies that the member consented to join and was not forged by the host.

## 5. Capabilities, Invitations and Consent

### 5.1 Group capability tokens

Group authority is delegated using compact JWTs (a UCAN-inspired capability
profile modeled on UCAN v0.10 semantics) signed with `alg: "EdDSA"` (Ed25519).
Every token MUST carry:

| Claim | Value |
|---|---|
| `iss` | Delegating DID (`did:key` or `did:web`) |
| `aud` | Receiving DID (`did:key`, `did:web`, or an ephemeral invite `did:key`) |
| `iat` | Issue time (Unix seconds) |
| `exp` | Expiry time (Unix seconds); REQUIRED on `group/join` tokens |
| `nnc` | Unique nonce string |
| `att` | Array of capability objects `{"with": "clist:group:<groupDid>", "can": "<ability>", "nb": {…}}` |
| `prf` | Array of parent token `cid`s (`sha256:…`), empty only when `iss` equals `groupDid` |

Valid `can` abilities, ordered from highest to lowest privilege:
1. `group/govern`: update manifest, change policy, delegate or revoke any
   ability.
2. `group/invite`: issue `group/join` invitations.
3. `group/moderate`: add member acceptance or invite `cid`s to `revocations`.
4. `group/join`: base capability required to sign a membership acceptance.

Optional caveats in `nb`:
- `expiresAt` (integer Unix timestamp): upper bound on validity;
- `maxUses` (integer >= 1): maximum redemptions (enforced by `rosterInboxUrl`
  for `service-readable` groups);
- `allowedDomains` (array of canonical origins): restricts `aud` (or the
  final redeemer) to `did:web` identities on those issuers;
- `canDelegate` (boolean): if `false`, the recipient MUST NOT sub-delegate.

A child token in a delegation chain MUST NOT widen `with`, escalate `can`,
extend `exp`, or drop caveats present on its parent token.

### 5.2 Invitations and onboarding

Invitations map directly onto CList's KVStore account model
(`accounts-structure.md`)—either binding a group capability to the user's
existing `did:web` identity or provisioning a new `type: 'Group'` account
entry:

1. **Direct DID invitation.** When the invitee's `memberDid` is already known
   (an existing shared `did:key` or their `did:web` identity from
   `identity-did.md`), the inviter signs a `group/join` token with `aud` set
   to that `memberDid` and delivers `{manifestUrl, proofChain}` via chat or a
   PWS inbox.
2. **Ephemeral invite link.** When the invitee's DID is not yet known—or the
   invitee does not yet have a CList installation—the inviter's client:
   - generates a fresh, single-purpose Ed25519 key pair (`did:key:z6MkInvite…`);
   - signs a `group/join` token with `aud: "did:key:z6MkInvite…"` and an
     expiry (`exp`);
   - encodes `{manifestUrl, proofChain, invitePrivateKey}` as unpadded
     base64url inside the **URL fragment** (`#invite=…`) of the user's
     configured CList origin (never in the URL path or query string, and never
     logged; `service-authentication.md` section 11.1).

When the invitee opens the invite link in CList:
- If CList is opened from `file://`, it MUST refuse to redeem the invite
  (`service-authentication.md` section 10.5).
- If the user is not yet logged in or registered, they initialize a CList
  account first (`kvstore.js`, either hosted or `"Local - nothing leaves your
  computer"` mode via `kvstore-local.js`). Local-mode users can store `Group`
  account records in IndexedDB for offline inspection or export, though
  fetching remote manifests and posting to `rosterInboxUrl` requires network
  connectivity.
- CList MUST NOT fetch `manifestUrl` or contact any remote host until the user
  explicitly chooses to inspect or accept the invitation (Principle 7).

### 5.3 Joining with active consent

To accept an invitation, the user chooses which identity (`memberDid`) to
present to the group:

- **Default (recommended):** CList generates a fresh **shared identity**
  (`did:key`, `service-authentication.md` section 4.3) dedicated to this group
  and stores its private key inside the new `type: 'Group'` account record, so
  the user's membership cannot be linked to other services.
- **Optional:** The user selects their personal `did:web` identity
  (`identity-did.md`, when required by a `domain-restricted` group), signing
  with the encrypted Ed25519 key already stored in their KVStore under
  `_did_identity_key`.

The user's client then:

1. If redeeming an ephemeral invite link, signs a final `group/join` capability
   token from `did:key:z6MkInvite…` to `memberDid` using `invitePrivateKey`,
   appends it to `proofChain`, and immediately discards `invitePrivateKey`
   from memory.
2. Builds a **membership acceptance receipt** (optionally including a
   `Multikey` `encryptionKey`, such as an `X25519` public key, for end-to-end
   encrypted `private` groups; see section 7.4):

```json
{
  "memberDid": "did:key:z6MkMember…",
  "groupDid": "did:key:z6MkGroup…",
  "inviteCid": "sha256:7d865e959b2466918c9863afca942d0f…",
  "encryptionKey": {
    "type": "Multikey",
    "publicKeyMultibase": "z6LSi..."
  },
  "joinedAt": "2026-12-31T14:30:00Z",
  "signature": "<unpadded base64url Ed25519 signature by memberDid>"
}
```

3. Saves the membership as a standard encrypted **`type: 'Group'` KVStore
   account record** (`accounts-structure.md`) under key `group:<groupDid>`:

```json
{
  "type": "Group",
  "instance": "did:key:z6MkGroup…",
  "title": "Working Group on Open Learning",
  "permissions": "ed",
  "id": "did:key:z6MkMember…",
  "memberPrivateKey": "<encrypted/JWK Ed25519 key if dedicated did:key; omitted for did:web>",
  "encryptionPrivateKey": "<optional JWK X25519 private key>",
  "manifestUrl": "https://pws.example.org/groups/wg-open/manifest.json",
  "proofChain": ["<root-to-inviter JWT>", "<inviter-to-member JWT>"],
  "acceptance": { "...": "..." },
  "hostMemberships": [
    { "host": "https://kvstore.example.org", "since": "2027-01-15T10:00:00Z" }
  ]
}
```

   - `instance` equals `groupDid` (`instanceFromKey: true`), `title` defaults
     to `manifest.name` (user-editable in `account-form.js`), `permissions`
     carries the CList capability flags unlocked by the group (such as `e` for
     Collab, `d` for Discussions, `w` for PWS publishing), and `id` holds
     `memberDid`.
   - Cryptographic fields (`memberPrivateKey`, `encryptionPrivateKey`,
     `manifestUrl`, `proofChain`, `acceptance`, and optional `stewardPrivateKey`,
     `stewardProofChain`, `keyBundles`) are declared with `inputType: 'hidden'`
     in `window.CList.schemas['Group']` so they round-trip untouched across
     account edits (`accounts-structure.md`).
   - `hostMemberships` (optional, also `inputType: 'hidden'`) lists the hosts
     where this `memberDid` was used to request host membership
     (`individual-access.md` §5.4.7), with the time each began, so leaving the
     group (section 5.4) can offer to withdraw from them first.

> **Design note on W3C Verifiable Credentials.** Conceptually, the
> membership proof bundle and countersigned acceptance receipt serve the same
> role as a W3C Verifiable Credential paired with a holder-signed Verifiable
> Presentation (proving issuer delegation, holder binding, and consent, while
> per-request RFC 9421 or WebSocket challenge signatures prevent cross-service
> replay). CList intentionally uses compact JWTs and RFC 8785 canonical JSON
> rather than JSON-LD VCs to avoid `@context` resolution and RDF graph
> canonicalization (`URDNA2015`/`RDFC-1.0`), preserving zero-dependency
> browser execution.

4. If `visibility` is `public` or `service-readable`, submits the proof
   bundle via an RFC 9421 signed `POST` (authenticated as `memberDid`) to
   `rosterInboxUrl` so the group host can append the verified acceptance to
   `roster.json`. `rosterInboxUrl` MUST require RFC 9421 request authentication
   and MUST NOT accept `service-token` bearer authentication (`service-authentication.md`
   section 6), because Principle G1 requires the member's local client signing
   key (held in KVStore) to sign both `acceptance.signature` and the
   submission request directly.

**Signature formats for `memberDid`.** The `memberDid` key signs only three
things: RFC 8785 canonical JSON objects defined by this specification (such
as the acceptance receipt), group capability JWTs (section 5.1), and RFC 9421
HTTP request signatures (`service-authentication.md` section 7, including
`individual-access.md` access requests). These formats cannot be mistaken for
one another. Implementations MUST NOT use the `memberDid` key to sign anything
in any other format.

### 5.4 Leaving a group and revocation

- **Member departure (unilateral opt-out):** A user leaves a group at any time
  by deleting the `type: 'Group'` account record (`group:<groupDid>`) in
  CList's Accounts panel (`account-panel.js`):
  1. CList sends a fire-and-forget RFC 9421 signed `POST` (authenticated as
     `memberDid`) to `rosterInboxUrl` (if present) and to any active `collab`
     or `discussions` sessions, requesting removal.
  2. CList deletes `group:<groupDid>` from the user's encrypted KVStore. When
     `memberDid` is a dedicated `did:key`, deleting the account record
     permanently wipes `memberPrivateKey`, providing immediate cryptographic
     cut-off even if a private group's steward is offline or unresponsive.
     When `memberDid` is the user's personal `did:web`, deleting the `Group`
     account record removes the group membership while leaving
     `_did_identity_key` (`identity-did.md`) intact for other services (or the
     user may rotate `_did_identity_key` in the Me panel to sever all prior
     key bindings).
     Deleting `group:<groupDid>` (and with it `memberPrivateKey`) orphans any
     host membership bound to that `memberDid`
     ([individual-access.md](individual-access.md) §5.4.7) unless CList first
     offers to withdraw from those hosts.
- **Steward revocation:** A steward with `group/govern` or `group/moderate`
  removes a member by adding the member's `acceptanceCid` or `inviteCid` to
  `revocations` in `manifest.json`, updating `updatedAt`, and re-signing the
  manifest.

## 6. Verification Rules

Every service and peer client verifies group membership using the same
deterministic rules (implemented in pure browser/service JavaScript without
external cryptographic dependencies).

### 6.1 Safe network fetching

`manifestUrl`, `rosterUrl`, and any `CListGroupManifest` `serviceEndpoint`
resolved from a `did:web` DID Document come from unverified client or remote
input. Every HTTP fetch of a manifest, roster, or `did:web` document MUST obey
`service-authentication.md` section 8:

- HTTPS only (except local loopback services during local testing);
- refuse loopback, private, link-local, unique-local, and non-public IP
  addresses;
- do not follow redirects;
- timeout of 5 seconds or less and response body cap of 64 KiB;
- bounded cache with short TTL (at most 5 minutes, matching
  `service-authentication.md` section 7.5).

### 6.2 Verifying membership, in order

Given `(groupDid, authenticatedMemberDid, proofBundle?)`:

1. **Authenticate the caller first.** `authenticatedMemberDid` MUST already be
   established by `service-authentication.md` (via an RFC 9421 signed request
   or a `clist.auth.*` WebSocket handshake). Never trust an unauthenticated
   DID inside a proof bundle.
2. **Apply issuer trust and host agreements.** If `authenticatedMemberDid` is
   a `did:web` identity, the service MUST verify that its issuer is trusted
   under the rules of the route being used before resolving the DID document.
   For an ordinary service route, that is the service's local `allowlist`
   (including any active host agreements; `host-agreements.md` section 5.3.4).
   For an individual access request, it is that route's own rule, which
   accepts any issuer (`individual-access.md` §5.4.2 and §5.4.7).
3. **Mode check:**
   - If the service already holds a verified, cached `roster.json` for
     `groupDid` (in `public` or `service-readable` mode), check that
     `authenticatedMemberDid` appears in `members`, verify its embedded
     `acceptance` signature, and confirm its `acceptanceCid` is not in the
     manifest's `revocations`.
   - Otherwise (or in `private` mode), require `proofBundle`.
4. **Verify bundle bindings:** Confirm `proofBundle.groupDid === groupDid`,
   `proofBundle.acceptance.memberDid === authenticatedMemberDid`, and
   `proofBundle.acceptance.groupDid === groupDid`.
5. **Verify member consent:** Verify `proofBundle.acceptance.signature` using
   `authenticatedMemberDid`'s public key over the RFC 8785 canonical JSON of
   `acceptance` (excluding `signature`). Compute `acceptanceCid`.
6. **Fetch and verify the group manifest:** Locate `manifestUrl` (from
   `proofBundle.manifestUrl`, or via the `CListGroupManifest` `serviceEndpoint`
   in `groupDid`'s DID Document when `groupDid` is a `did:web`) and fetch it
   under section 6.1. Verify `manifest.id === groupDid` and verify
   `manifest.signature` using `manifest.signedBy`. If `manifest.signedBy !==
   groupDid`, verify `manifest.signerProofChain` grants `group/govern` on
   `clist:group:<groupDid>` to `manifest.signedBy`.
7. **Check manifest revocations:** Reject if `acceptanceCid` or any token
   `cid` in `proofBundle.proofChain` appears in `manifest.revocations`.
8. **Verify the capability delegation chain:** Walk `proofBundle.proofChain`
   from index `0` to `n`:
   - `proofChain[0].iss` MUST equal `groupDid`;
   - each token's `EdDSA` signature MUST verify against its `iss` public key
     (`did:key` or `did:web` `Multikey` under `authentication`), and `iat` /
     `exp` / `nbf` MUST be valid within 60 seconds of clock skew;
   - for `i > 0`, `token.iss` MUST equal `proofChain[i - 1].aud`, `token.prf`
     MUST include the `cid` of `proofChain[i - 1]`, and the parent token MUST
     NOT have `nb.canDelegate === false`;
   - every token MUST grant at least `group/join` on `clist:group:<groupDid>`
     and satisfy all caveats in `nb`;
   - the final token's `aud` MUST equal `authenticatedMemberDid`, and its
     `cid` MUST equal `proofBundle.acceptance.inviteCid`.

If any step fails, the service refuses group access (`403 Forbidden` over HTTP,
or close code `4403` over WebSocket).

## 7. Service Integration

Because a `type: 'Group'` KVStore record holds (or references via
`_did_identity_key`) a standard local Ed25519 signing key, clients authenticate
to every service using their standard `service-authentication.md` account
signer for `memberDid`—requiring zero changes to service authentication
layers, and presenting `MembershipProofBundle` solely as an authorization
artifact when needed.

- **Separate identities, separate scopes:** Host membership
  (`did:web:<host>:users:<id>`, `individual-access.md` §5.4) governs general
  account access on a host, whereas group resource authorization (this
  section) applies strictly to requests authenticated as the group's
  `memberDid` (`did:key` or `did:web`). A service token issued to a host
  member account does not satisfy a group ACL, and host membership is not
  required to present `memberDid` to a service.
- **Service key-user policy:** A `memberDid` that is a `did:key` is a key user
  at every service (`service-authentication.md` section 5), so that service's
  key-user policy and limits apply. Consequently, a service configured to
  reject `did:key` callers cannot grant group ACL access to members who joined
  with a dedicated `did:key` (unless a future private key-binding extension is
  used; see section 8).

### 7.1 Portable Web Spaces (PWS)

- A space owner adds `groupDid` to the space's access control list (ACL) with
  the granted capabilities (e.g., `space/read`, `space/write`).
- The client authenticates its HTTP request using RFC 9421
  (`service-authentication.md` section 7.1) under `memberDid`.
- For `private` groups, the client attaches the base64url-encoded
  `MembershipProofBundle` in the `CList-Group-Proof` request header. When
  `CList-Group-Proof` is present on a request, the client MUST include
  `"clist-group-proof"` in the RFC 9421 `Signature-Input` covered components
  list, and PWS MUST reject requests where `CList-Group-Proof` is unsigned.
  PWS exposes `CList-Group-Proof` in CORS preflight responses alongside
  `Signature` and `Signature-Input` (`service-authentication.md` section 7.3).
- PWS runs section 6.2 and grants access if valid.

### 7.2 Collaborative editors (`collab`)

- A document creator delegates `doc/edit` or `doc/view` to `groupDid` in the
  document's root metadata.
- The client authenticates the WebSocket connection using `clist.auth.signature`
  (`service-authentication.md` section 11.2) under `memberDid`.
- Immediately after receiving `clist.auth.ok`, the client sends:

```json
{
  "type": "clist.group.present",
  "groupDid": "did:key:z6MkGroup…",
  "proofBundle": { "...": "..." }
}
```

- The `collab` server validates the bundle under section 6.2, binds the
  connection to the document session until `expiresAt`, and closes the socket
  with `4403` if the membership expires or is revoked on manifest refresh.

### 7.3 Peer-to-peer chat (`discussions`)

- Peers use `sha256:<base64url(sha256(groupDid))>` as the rendezvous topic for
  signaling and peer discovery.
- Group rooms integrate directly with CList's two-step peer chat admission
  handshake (`identity-did.md`, *"Chat admission proofs"*): transport
  connection is not admission. Once a WebRTC data channel opens, the host
  issues a fresh challenge and the joiner signs the admission-domain proof
  (`clist-ws-auth-v1`) under `memberDid` paired with its
  `MembershipProofBundle`.
- Consistent with CList's voluntary identity-sharing policy (`identity-did.md`),
  joining a group room under a dedicated `did:key` `memberDid` does NOT
  disclose the user's public `did:web` profile unless the user explicitly
  triggers **Share identity**.
- Each peer runs section 6.2 locally in the browser before admitting the peer
  or decrypting/displaying messages, and drops the data channel if the remote
  peer's membership expires or appears in `manifest.revocations`.

### 7.4 End-to-end encryption for `private` groups

To protect content transmitted over untrusted `collab` relays or storage nodes
using zero-dependency Web Crypto, `private` groups MAY use an epoch-based
symmetric **Group Content Key (`GCK`)** (`AES-256-GCM`) wrapped per member:

1. **Key advertisement:** Each member publishes an asymmetric key-agreement
   public key via `encryptionKey` (`Multikey`) in their signed `acceptance`
   receipt (section 5.3).
2. **Per-member key wrapping:** A steward generates a 256-bit `AES-256-GCM`
   `GCK` tagged with a monotonically increasing `epoch` integer (`1, 2, …`),
   wraps the raw `GCK` separately for each active member's `encryptionKey`
   using `X25519` key agreement + `HKDF-SHA256` + `AES-KW` (or `AES-GCM`), and
   distributes a signed **Group Key Bundle** (stored in the `keyBundles` hidden
   field of the member's `type: 'Group'` KVStore record):

```json
{
  "version": "1.0",
  "groupDid": "did:key:z6MkGroup…",
  "epoch": 1,
  "contentAlg": "AES-256-GCM",
  "wrappedKeys": {
    "did:key:z6MkMember…": {
      "alg": "X25519-HKDF-SHA256-AES256GCM",
      "ephemeralPublicKey": "<base64url X25519 ephemeral key>",
      "iv": "<base64url 96-bit IV>",
      "ciphertext": "<base64url wrapped GCK>"
    }
  },
  "signedBy": "did:key:z6MkSteward…",
  "signerProofChain": ["<compact EdDSA capability JWT>"],
  "signature": "<unpadded base64url Ed25519 signature>"
}
```

3. **Crypto-agility & revocation:** Explicit `contentAlg` and per-entry `alg`
   identifiers allow groups to introduce post-quantum or hybrid key-wrapping
   algorithms (such as `X25519MLKEM768`) in future epochs without changing the
   bundle schema. When a member departs or is revoked, a steward increments
   `epoch` and distributes a fresh `GCK` wrapped solely for the remaining
   active members.

## 8. Open Questions

- Whether high-churn `discussions` rooms should optionally support IETF MLS
  (RFC 9420) as an alternative encryption profile when per-message forward
  secrecy and post-compromise security are required alongside external WASM/JS
  dependencies.
- Whether to add a private key-binding extension, so that a host's kvstore
  can confirm to its own services (without publishing the link) that a
  `did:key` `memberDid` belongs to one of its member accounts, letting
  services that reject key users still honour group ACLs for those members
  (`individual-access.md` §5.4.7). Deferred: it needs a new kvstore route,
  service changes, and discloses the link to the host's services.

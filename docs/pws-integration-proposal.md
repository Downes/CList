# CList Portable Web Spaces integration proposal

**Version 0.2 - 2026-12-19**

**Status:** Partly implemented (2026-12-30). The content-sharing
track is live on clist.mooc.ca: private encrypted text documents
saved to a hosted PWS Space, Read listing, and sharing by copy or
by revocable read access through chat (C03.10–C03.11; user-
confirmed 2026-12-29). The storage/synchronization track (sections
4–7, phases PWS-01 to PWS-05) is still a proposal, not approved
or implemented.

**Scope:** Two independent applications of Portable Web Spaces (PWS): optional interoperable storage/synchronization and content publishing/sharing. Existing CList infrastructure remains in place.

## 1. Recommendation

Adopt PWS incrementally as an optional storage provider. Preserve IndexedDB as the first point of persistence for local-first operation and retain the existing KVStore service and account system. Do not require PWS to run CList, change its content model, or migrate users' existing data.

Provide PWS as an optional content-sharing and publishing service as well. The two applications are independent: a user may keep all account KV data local and still publish or selectively share content to a PWS provider. Conversely, private backup/sync does not imply publication or sharing. Both may reuse the discovery, signed transport and identity infrastructure without sharing private collections, policies or encryption keys. A default hosted provider (for example, `https://pws.mooc.ca`) is a deployment option, not a required CList dependency; compatible third-party and self-hosted providers remain possible. No deployment has been approved or performed.

The first implementation should be an independently callable, scoped PWS KV adapter, followed by opt-in synchronization of selected local records. A direct PWS-backed account/storage mode can be considered later, after identity bootstrap, recovery, and the complete KV contract are established. This separates a storage protocol from an authentication service and from a synchronization policy.

## 2. Evidence from experiments

The browser experiments are in [experiments/pws](../experiments/pws/README.md), isolated from normal CList runtime. They used the Interop Alliance `@interop/web-spaces-server` v0.48.0, checked out at `bdf48c80e5fc5014c7822a6658c35ef0e3d62825`; the observed service advertised PWS v0.5 and authorization profile v0.1/v0.2. These are results for that implementation and protocol version, not a general interoperability certification.

| Capability | Evidence | Architectural implication |
|---|---|---|
| Basic storage | 14 live checks | Signed CRUD, listing, conditional operations and private resources are feasible in browser JavaScript. |
| Encrypted KV | 14 live checks | Existing CList `{key,value}` envelopes and actual encryption helpers work unchanged; no PWS-specific encryption scheme is required for this mapping. |
| Persistent identity | User confirmed recovery after Chrome restart; exact PASS4 log not supplied | A protected test key can be recovered; production identity recovery is separate and not solved by the experiment. |
| Delegation | 9 live checks | A recipient DID can read one resource via a time-limited signed capability; neighboring access, unauthorized writes, copied and altered grants were rejected. Actual expiry and revocation were not tested. |
| Portability | 11 live checks across two independent server instances | Native tar export/import preserves encrypted data; the same owner DID can create the destination Space. Original URL-bound grants are not valid at the new origin and must be reissued. |
| Server replication | 50 upstream tests passed | Incremental pull, updates/deletes, selected collections, conflict ordering and two-way convergence were tested using two filesystem-backed servers and injected transport. No public-network or PostgreSQL/mixed-backend test. |
| Local-first sync | 11 live checks | Real IndexedDB can persist an offline edit, reconnect with conditional PWS writes, pull a remote edit and retain both encrypted versions after conflict. One record, serial workflow, simulated offline operation. |
| Native content sharing | 13 live checks | HTML and PNG bytes/media types, JSON collection links, anonymous read-only publication, private DID-specific editing and revocation demonstrated. |

All 23 combined CList experimental Node tests passed; tests include independent signature checks and mocked HTTP/storage. No CList application accounts, data, or runtime modules were changed. Full protocol conformance, interoperability across different implementations, browser-wide offline/restart synchronization, and production operations remain unverified.

## 3. Relationship to the current CList architecture

The existing [storage model](storage-model.md) and [storage architecture plan](storage-architecture-plan.md) define `window.CList.storage.kv.{list,get,add,update,remove,put}` in `js/accounts/storage.js`. It snapshots the active mode, base URL, and session token and chooses `kvstore-local.js` or `kvstore-remote.js`. Local KV rows live in `clist_local_kvstore`, store `kv`, keyed by `[username,key]`; Flask KVStore is the other backend. The facade is encryption-agnostic. PageStore (`js/files/page-store.js`, `js/files/page-store-idb.js`) is independent and remains local-only in this proposal.

Recommended initial structure (new names are proposals):

```text
Application callers
        |
  storage.js (unchanged public KV API)
        |--------------------> kvstore-remote.js -> existing Flask KVStore
        v
  kvstore-local.js -> local IndexedDB KV rows
        |
        | opt-in transactional change recording (later phase)
        v
  pws-sync.js <-----> sync state/outbox/conflicts (IndexedDB)
        |
  kvstore-pws.js  (scoped KV adapter, opaque values)
        |
  pws-client.js (discovery, signing, HTTP, protocol validation)
        |
  PWS provider / Space / Collection / Resource
```

`pws-client.js`, `kvstore-pws.js` and `pws-sync.js` are responsibilities, not a reason to duplicate existing crypto or storage helpers. Existing classic-script/module delivery conventions should be followed, without requiring Node or npm for end users. Keep service/transport modules independent of UI/DOM. Establish typed JSDoc contracts in the existing data-contracts documentation when implementing.

In the first phase, the PWS adapter is not selected by the normal facade. In an opt-in local sync profile, the application still reads and writes local KV, and the sync worker uses explicit adapter contexts. Keep `storage.mode` as `local` or `remote` so existing consumers and login flows are not broken. Existing local-only behavior continues to mean nothing leaves the computer when sync is not enabled. A later direct PWS provider must change the facade's authentication/context snapshot deliberately, not simply add a boolean to `isLocalMode()` or send the KVStore token to a PWS endpoint.

## 4. PWS storage mapping

Create an explicitly named/provisioned Space under an authorized DID. Use one private Collection for the initial eligible CList KV records (proposed ID: `clist-kv`). A PWS Collection is a storage container, not necessarily a CList conceptual Collection. CList membership, member IDs, external identifiers and provenance are unchanged. See [CList Identification Model](identification-model-v1.01.md).

| CList concept | PWS representation |
|---|---|
| Profile storage location | Configured server origin plus Space UUID and Collection ID |
| KV key | Literal key inside the JSON resource body |
| Resource path segment | `kv-` + lowercase SHA-256 hex of UTF-8 `JSON.stringify(key)`, as tested |
| KV value | Original opaque (normally encrypted) nonempty string, without re-encryption or normalization |
| Resource body | `{ "key": "...", "value": "..." }` |
| Remote revision validator | Strong HTTP ETag, treated as an opaque string; stored in sync metadata only |

The hashed path supports arbitrary keys and stable addressing, not anonymity: key names and sizes remain visible to the provider. Verify key-to-path mapping on retrieval and never treat a PWS URL, resource hash or ETag as the authoritative CList identifier. The same UUID and relative paths can be preserved when moving providers, but the full resource URL changes.

An explicit eligibility policy is needed before enabling sync for real data. Start with an allowlist of synthetic/non-sensitive collection records, then audit every key category. Do not automatically mirror identity private-key records, session/auth material, signing secrets, service credentials or system entries; decide separately whether encrypted secret records should ever be permitted in a private remote backup. A shared resource's ciphertext does not itself give the recipient a decryption key. Do not expose the private `clist-kv` container as a general sharing surface.

## 5. Proposed adapter contract

The adapter accepts an immutable operation context containing provider origin, Space and Collection locators, signer/key ID, authenticated profile binding, advertised feature/version selection and authorization capability (if applicable). The existing facade continues to validate key/value types. Direct scoped use must apply the same validation. Resolve credentials once per operation; never switch accounts or servers midway.

| Operation | PWS strategy |
|---|---|
| `list(ctx)` | List collection pages and fetch each mapped resource if the list provides only metadata. Validate URL/ID, envelope and completeness; reject duplicates, unexpected or incomplete pages. |
| `get(ctx,key)` | GET deterministic resource path; verify matching key and strong ETag where required. |
| `add(ctx,key,value)` | PUT with `If-None-Match: *`; distinguish known collision from other failures. |
| `update(ctx,key,value)` | GET the current validator, then conditional PUT with `If-Match`; fail on intervening changes or missing/ambiguous resource. Sync uses its stored base validator, not a refreshed one. |
| `remove(ctx,key)` | Read a validated resource and conditionally DELETE using its ETag; preserve missing/ambiguous/error semantics. |
| `put(ctx,key,value)` | Explicit upsert, conditionally create or update according to validated state. Do not overwrite after a race or retry an uncertain write. |

Public facade return shapes remain `{key,value}[]`, `{key,value}` or null for confirmed absence, and existing void mutation promises. Synchronization uses an additional versioned internal API for reads, conditional writes/deletes and conflict results; ETags do not leak into callers' KV values.

PWS masks resource absence and unauthorized access alike as HTTP 404. Do not automatically map a masked 404 to `NotFound`, null, or an instruction to create/delete local records. A successful authorized listing and verified scope can establish absence under documented conditions; otherwise expose a distinct ambiguous result (proposed `NotFoundOrNotAuthorized`) and preserve local data. A 412 on conditional update/delete is a proposed `RevisionConflict`; on an add, report `AlreadyExists` only where known. Map confirmed 400/401/403, quota and other errors according to documented response semantics, using the existing `{code,operation,cause}` contract. Distinguish pre-send unavailability from an indeterminate post-send write; no blind retries. A full mapping and recovery table must be verified against the pinned server before the adapter is wired into the application.

## 6. Authentication, discovery and recovery

Existing CList identity and session remain separate from PWS authentication. The current [DID identity reference](identity-did.md) describes the browser's Ed25519 identity key and the distinct P-256 KVStore authentication key. Audit the current identity modules under `js/identity/` before choosing how to obtain a PWS signer. The experiment's disposable `did:key` is not a new production CList identity. A candidate is to use the existing unlocked Ed25519 identity via its corresponding `did:key` if compatible, without exporting the private key or changing the canonical DID; verify this with the actual CList identity lifecycle. Never use the KVStore bearer token as PWS authorization.

Provisioning and connection settings should be explicit and scoped. Discover `/service`, accept a supported PWS and authorization-profile combination, validate advertised collection-management/listing/conditional operation capabilities, and fail closed on incompatible features. Require HTTPS for non-loopback providers, restrict origin and redirect behavior, satisfy CORS for signed headers and ETag exposure, and do not forward signatures, capabilities or secrets to unexpected origins. Verify implemented cryptosuite and signature conformance; do not treat the experiment's narrow handcrafted canonicalization as a production generic zCap library.

The profile must retain or securely recover the signing key and data encryption key independently of the target Space: no circular dependency where the only copy of the key needed to open the Space is inside that Space. Recovery, key loss, rotation (including changed `did:key`), revocation, device onboarding and backup are release gates. No plaintext private key or password in localStorage, logs, remote records or configuration. A user can disable sync without deleting the remote copy. Do not silently switch or migrate their existing account backend.

## 7. Client-side synchronization model

The local IndexedDB KV record is authoritative for the application while local-sync mode is active. Network availability must not determine whether a local edit can be committed. The proposed sync metadata is separate from the public KV value, and indexed by a stable profile/provider+Space+Collection binding and key (not by key alone):

```text
SyncRecord { profileId, targetId, key, localRevision, baseETag,
             state, pendingOperation, pendingValue?, remoteConflict?, attemptId? }
state: clean | pending | inFlight | conflict | indeterminate | blocked
operation: add | update | delete
```

This is a proposed shape, not a final database schema. Keep local data changes and pending-sync metadata in one IndexedDB read-write transaction (same database, additional object store or stores; schema migration and backup first). Record deletion as a durable pending tombstone until confirmed, rather than forgetting it locally. Clear an outbox item only when the exact local revision and remote outcome are confirmed. Do not hold IndexedDB transactions open during network requests. Serialize sync per profile/key, coordinate tabs, and use revision/attempt checks when applying a response to avoid erasing edits made during an in-flight request.

- **Push:** add with `If-None-Match: *`; update/delete with the stored last-confirmed `If-Match` validator. After a known success, record the new validator and acknowledged revision. Where a response is lost, mark indeterminate and reconcile with a read; do not replay blindly. A later local edit remains pending.
- **Pull:** obtain a consistent change set with complete paging/checkpoints; only apply remote edits and verified deletions to clean records. Advance a durable checkpoint only after corresponding local changes commit. First implement explicit bounded snapshot/pull for a small selected Collection; evaluate the advertised PWS changes feed in a separate test before relying on it. Never infer deletion from an incomplete list or a masked 404.
- **Conflict:** 412 or independently observed divergent revision is not a destructive overwrite. Preserve local/base/remote information and offer explicit resolution (keep local, keep remote, or user/domain-specific merge) with another conditional write if needed. Encrypted ciphertext cannot be automatically merged by the server. Simultaneous deletion, re-creation, missing authorization and expired capability need explicit tests. No silent last-writer-wins policy for client-side data.

Synchronization is not backup: a replicated deletion can propagate. Provide explicit backup/export and restore workflows. Local-only mode and stopped/revoked sync must be visibly distinct from errors. A user-facing status can show pending/conflicts/blocked/last successful sync using existing CList UI conventions without moving protocol state into DOM.

## 8. Sharing, mobility and server replication

### 8.1 Independent content-sharing application

PWS provides a general resource storage and authorization protocol, not only a KV API. Preserve the CList conceptual distinction between Collection, Membership and Member, independent of the PWS containers holding their representations. Possible uses include learning-resource collections, articles/pages, annotations, media, presentations and other files. Content representations should retain their authoritative CList identifiers and appropriate media types, with the PWS URL recorded as a storage/publication location rather than substituted for identity.

Use a dedicated content Space or Collection, separate from private KV storage. Integrate with CList's existing save/publish/load and account/service mechanisms, rather than making PWS content publication depend on the KV storage facade or local synchronization. A future scoped content adapter can reuse `pws-client.js` to create/read/update resources, resolve content locations, and manage explicit sharing. Do not route arbitrary binary or HTML through the `{key,value}` KV mapping. Content can remain private, be explicitly public via access policy, or be selectively available to recipients via zCaps. Publication and sharing must be explicit user actions; private account data is never implicitly published.

The live delegation and content-sharing experiments demonstrate a private JSON resource shared read-only with a specified DID; native HTML and PNG with exact bytes/media types; public read-only policy and listing; private HTML editing via a scoped GET/PUT grant; and actual revocation of that grant. Actual expiry remains untested. Before implementing a CList publishing destination, evaluate CList collection/document representations, publication tracking, real public HTTPS deployment and cross-application format compatibility. Encrypted selective sharing needs a separate decryption-key distribution design. Multi-user collaborative editing is a distinct capability and not implied by shared write access.

PWS resource-level capability delegation is useful for CList's generalized collections and resources, but sharing encrypted records requires separate key distribution and a deliberate decision about which representation to publish. Grant the minimum target/action, bind to the recipient DID, and support expiry/revocation. Do not automatically delegate access to credentials, an entire private KV collection or the owner's signing key. Test actual revocation and key distribution before enabling sharing.

Native archive export/import is a migration/backup tool, not the normal sync loop. Provision the destination with the intended controller, verify archive contents and provenance where available, validate the imported data against the source, and retain source until the user explicitly approves removal. Destination URL-bound grants must be reissued; users may need to update resource locators. Unattested exports are not authenticated provenance. Test archives with more than one record, policies, deletions/tombstones, and interrupted import before production.

Server replication is a distinct optional feature. This implementation requires an enabled server identity (`did:webvh` with an invocation-authorized signing key) and publicly reachable HTTPS peers on port 443. Do not bypass the private-network restrictions. The upstream suite shows useful behavior but does not replace an actual public deployment test. Server write stamps are not the client's optimistic concurrency validators or a user-level merge policy. Neither server replication nor PWS-native encrypted collections are prerequisites for the initial adapter.

## 9. Implementation phases and gates

Each phase is independently reviewable; preserve existing edits and test baselines. Do not proceed to the next phase merely because a mock passes.

| Phase | Deliverable | Exit gate |
|---|---|---|
| PWS-01 | Scoped read-only discovery and KV adapter in isolated test harness | Supported feature validation, loopback/live and independent fixture tests, full pagination and key/path validation; no existing runtime changes. |
| PWS-02 | Complete conditional mutation contract | `add`,`update`,`remove`,`put` semantics, masked 404, quotas, duplicate/race/deletion/uncertain outcomes, actual PWS integration checks. |
| PWS-03 | Production identity binding and connection setup, still opt-in | Existing CList identity key audited, safe provisioning and recovery across restart, CORS/HTTPS, explicit profile scoping; no stored account secrets transferred. |
| PWS-04 | Local sync pilot for selected non-sensitive records | Transactional outbox/tombstones, full change paging, concurrent tabs, real browser offline/restart and failures, conflict UI, backup/restore, disable/re-enable isolation. |
| PWS-05 | Optional expansion | Decide whether direct PWS-backed KV mode, PageStore support, independent implementations or public-server replication provide sufficient value. Separate approvals. |
| PWS-C01 (independent track) | Isolated content-sharing experiment | PASS13 live on 2026-12-19: native JSON/HTML and PNG transfer, private/public policies, selective read/write grants and revocation. No private KV access or runtime changes; actual CList format/independent-client interoperability pending. |
| PWS-C02 (independent track) | Opt-in CList content destination | Integrate save/publish/load and publication tracking with scoped PWS content adapter; explicit user-selected publication/sharing, correct media types, no dependence on PWS KV mode. Requires separate approval after PWS-C01. |

Acceptance tests must demonstrate that existing local and Flask remote modes still work unchanged; no unsolicited network requests from local-only mode; no credentials/auth or wrong-profile records leave the intended context. Continue using the existing test conventions in `docs/testing.md`, `docs/ai/testing.md`, `tests/README.md` and `experiments/pws/README.md`. Run targeted contract/regression tests and a full suite before changing the runtime facade or storage schema.

## 10. Questions requiring a decision

1. Is the initial PWS role an optional synchronized copy of local KV (recommended), or is direct PWS remote storage also an immediate requirement?
2. Which CList record categories may be selected for remote sync, and which must remain local? Initial recommendation: opt-in non-sensitive Collections only, not identity/auth/account secrets.
3. Should the first provider be the existing Interop implementation deployed under a dedicated CList test host, or should the next gate include another independent implementation? The protocol remains exploratory.
4. What identity and encrypted-key recovery guarantees are required before first use with actual user data, especially if KVStore becomes unavailable?

**Recommended next action:** review and approve either PWS-01 (the storage-adapter boundary) or PWS-C01 (independent content-sharing experiments). Neither requires changes to CList's normal storage runtime or commitment to deployment.

## 11. Hosted administration pilot (agreed 2026-12-19)

The user approved a dedicated `pws.mooc.ca` test deployment and admin-only
Space provisioning through existing CList App Settings. The new
[`deploy/pws`](../deploy/pws/README.md) composition preserves the upstream
server image and uses the documented provisioning callback, never its
signature-bypassing `grant` result. A KVStore-verified administrator controls
a persistent, default-off `PROVISIONING_ENABLED` setting; creating a new Space
requires both the administrator's hosted session and native PWS DID proof.
Ordinary Space access remains native PWS. No separate shared onboarding secret
or secret in Compose. Local wrapper policy and CList admin tests pass (13);
actual Docker composition test passed 1/1 on the VPS with network disabled and
mocked KVStore verification (2026-12-19). VPS container started and user confirmed
public HTTPS `/service` on `pws.mooc.ca` on the same date after Caddy recreation.
Live CList admin GET/PUT succeeded: user reported the default disabled setting,
then enabled it and checked current settings. Hosted publishing PASS7 confirmed
the signed creation gate (403 without admin session, 201 with session and DID),
native DID-only writes and anonymous exact HTML read following explicit policy.
Live non-admin session denial remains pending. Only synthetic public content,
no production content or storage adapter enabled.

## 12. Dedicated PWS identity (approved 2026-12-20)

One Ed25519 PWS key per CList user profile (not per provider, account destination
or Space). The pinned server accepts Ed25519 `did:key` on Space creation, not
CList's canonical `did:web`. Reusing the primary DID key would risk orphaning
Spaces on ordinary identity regeneration. Keep the dedicated key independently
in `_pws_identity_key` using existing account encryption (the same encrypted KV
representation as `_did_identity_key`). Save and confirm the key before any
Space creation. PWS receives only the DID and signatures, not the private key.

Phase C02a prepares `js/services/pws/pws_identity.js`: explicit add-if-absent,
session-bound read and sign, encrypted readback, nonextractable signing key and
no automatic retries. The helper is not loaded by normal CList yet. It has no
PWS network calls. Six focused identity tests use real WebCrypto and simulated
account KV; 88 related Node tests pass. No real account key was created.

Before live setup: protect the reserved key from ordinary account edits and
conflicting account imports/migrations; provide explicit recovery/backup guidance
and test actual persistence across login/device. Never provision a Space until
the persisted identity is confirmed, never rotate it as a side effect of primary
DID rotation, and never silently create a replacement for a known Space owner.
Next: explicit account connection and administrator-gated provisioning, then
the optional `b` destination in the existing To Web Page workflow. Do not change
the normal CList storage provider. No automatic default account.

### C02b — accounts and provisioning (2026-12-21)

PWS account setup uses the existing generic Accounts form and service preferences.
All service JS is under `js/services/pws/`. `pws-account` has two thin form files,
only loaded for account selection/configuration; `pws-setup` is action-only and
loads identity, transport and setup workflow. No new eager/foundation/common
scripts, external packages or automatic network requests. Manifest assertions
cover guest, unrelated, configured and disabled PWS profiles and explicit demand.

New hosted Space: Prepare creates/retrieves the single encrypted per-user key
and generates a locator. Save records the locator and controller DID, but does
not create remote content. Reopen the saved account and explicitly Create Space;
only the exact hosted issuer's token goes to the fixed hosted PWS provisioning
endpoint. The server verifies admin rights and DID proof. An attempt is written
and read back before POST; `attempted` blocks another POST, `denied` (HTTP 403)
permits an explicit same-ID retry, and signed metadata verification establishes
`connected`. A 404 remains ambiguous. Existing HTTPS Spaces are verified using
only the saved DID; no admin token is sent to third-party providers or on reads.

Reserved-key ordinary account edits/deletion are blocked. Encrypted account
exports retain the key; import and migration refuse a conflicting destination
PWS identity and never substitute it silently. Keep an encrypted account backup
with its password independently of the Space. No key rotation or owner transfer
UI; losing the original key can cause loss of control. If an attempted write
cannot be resolved with Check connection, inspect the server before further
action. KV stage updates are not cross-device compare-and-swap; concurrent requests
address the same ID and the pinned server rejects duplicate creates (409).

149 targeted Node tests pass, including mocked providers with real signing,
account transfer protection, form handlers and loading. Live normal-application
setup/relogin/recovery still user-pending. No new real Space or key created by
the agent; no PWS publishing adapter enabled. General non-admin provisioning,
collection management, and public content publishing remain separate steps.

User accepted completion of the account Help and backup-interface step
(2026-12-21). The 97 focused Node checks include on-demand export, password
confirmation and the preserved account dialog. Actual hosted Space connection
and live backup recovery have not been explicitly reported. Confirm the saved
Space is connected before proceeding with the C02 publishing destination.

User confirmed **Space was created and connected** on 2026-12-21. This
clears the live account provisioning gate (not a live recovery test).

### C02c - standalone HTML publication (2026-12-21)

The action-only `pws-publication` group uses the dedicated DID, existing
signed transport and stored connected Space. To Web Page offers connected PWS
accounts alongside CListBin for HTML, with an explicit public destination choice.
PWS is not yet a general `b` destination: collection publication, ordinary
Post, private sharing, and storage/sync are unchanged. Native HTML is written
to `clist-published/page-<uuid>.html` in the selected Space, not to a KV envelope.
Only a freshly confirmed empty collection created by this action receives
PublicCanRead; an existing private collection is never changed. The collection
is intended for public pages only. Other concurrent owner operations are not
locked by this client. A failed or uncertain operation is not automatically
retried; inspect the URL in the error. New pages use If-None-Match and overwrite
uses the observed strong ETag and existing public visibility. Anonymous read
checks the returned HTML and media type before My Pages metadata is saved.
No admin bearer token is sent. No automatic account permission upgrade.

101 focused Node tests pass using real signing and simulated HTTP/KV, including
the existing CListBin/collection paths. User confirmed successful hosted HTML
publication on 2026-12-21. Live republish remains pending.

### C02d - unified Post destinations (2026-12-21)

Select connected PWS and CListBin accounts alongside social destinations.
The native page is published first; character-limited announcements receive
the title and the first confirmed page URL, and are not sent without one.
PWS also accepts native plain text (`.txt`) without HTML wrapping; a resource
cannot change media type on overwrite. The adapter remains action-only, and
PWS permissions remain unchanged. Batch Post creates new publications; the
existing Republish control updates the original page. Collection publication,
private sharing and KV/sync remain separate. User confirmed combined hosted
PWS/Mastodon publication worked perfectly on 2026-12-21; precise editor
format and live Republish were not separately reported.

### C03 - consent-based private content sharing (design agreed 2026-12-22)

Implement one-to-one, read-only sharing first, independently of public
publication and KV synchronization. Design the sharing service around a
resource and a set of independently authorized recipients, initially of size
one. A future group will be a list of DIDs, not itself an authorization or
capability. No group-specific implementation, group directory, membership
management, or automatic membership-to-permission mapping is in C03 scope.

**Separation of concerns.** Chat is one means of exchanging an invitation,
consent and a recipient's PWS identity. Keep that consent workflow separate
from the PWS resource and grant service, so other explicitly authorized
workflows can supply recipients in the future. A public CList DID is not a
PWS DID, and knowledge of the former does not authorize disclosure of the
latter. There is no centralized PWS identity directory. A recipient need not
own a Space merely to receive access.

**Grant model.** Store one resource, with independently managed records for
each recipient: resource identifier, recipient PWS DID, allowed actions,
expiration, capability identifier and revocation status. The records must
remain subject to the owner's local authorization and private storage
boundary; neither an incoming message nor a group membership claim grants
authority. Multiple recipients may share the resource without creating
multiple document copies. Policies for additions/removals from future groups,
retroactive access and key distribution remain open.

**Initial workflow.** Stephen explicitly chooses a document and a directly
connected peer. Send an invitation containing only the necessary metadata,
not the document or PWS identity. Alice explicitly accepts or declines.
Acceptance permits disclosure of her dedicated PWS DID to Stephen for this
particular invitation, using a fresh, recipient- and invitation-bound proof
of key possession. No automatic disclosure, key generation, profile
resolution, external request, or content upload based on a peer message.
Stephen can then explicitly authorize storage and a scoped grant. Alice
explicitly opens the resource using her own PWS signer and the grant. Either
party may decline; stale sessions, replayed requests or proofs and changed
accounts fail closed.

**Implementation stages and validation gates:**

1. Consent-only invitation and identity exchange over the existing guarded
   direct peer channel. No PWS storage writes or capability creation yet.
   Test accept/decline, malformed and unsolicited packets, replay, wrong
   recipients, expired invitations, session changes and proof validation.
2. Private native content storage in a dedicated `clist-shared` collection,
   separate from `clist-published` and any private KV collection. Never make
   an existing private collection public. Use synthetic content initially.
3. Scope delegated GET capability to one exact resource and one recipient
   DID; verify actual expiration and revocation against the hosted server.
   No implicit write authority, parent collection access or public policy.
4. Explicit Open in the CList reader; constrain signing and requests to the
   validated resource and provider, and render untrusted content without
   executing scripts or automatically loading external resources.
5. Owner sharing management: inspect recipient grants and revoke individually.
   Revoking one authorization must not revoke other recipients' grants or
   claim to erase copies already obtained.
6. Client-side encryption and explicit per-recipient key distribution before
   treating the feature as end-to-end confidential. Until then, access
   control does not hide the document from its storage server. Do not use
   real confidential documents in the unencrypted pilot.

All new PWS service JavaScript belongs under `js/services/pws/` and must be
loaded only through the appropriate existing on-demand feature boundary;
chat transport and consent interaction remain in their existing chat layers.
Keep the generic resource/grant service independent of any chat or future
group UI. Existing public publishing and KV infrastructure are unchanged.

#### C03.1 - consent-only pilot (2026-12-22)

The synthetic Test private sharing action is on the admitted peer row. It sends
only a fresh invitation ID and challenge to the exact channel; the recipient
accepts or declines in an owned modal. The existing dedicated identity is read
and signs only after acceptance; no new identity is provisioned. Verification
decodes the Ed25519 public key from the DID locally, with no profile lookup.
The scoped proof is transient: no document selection, storage, grant, or
persistent recipient directory is implemented yet. Both endpoints must update
their clients. Incoming requests are bounded and expire; consumed invitation
IDs are retained for the lifetime of that session, including channel replacement.
Test with synthetic invitations only. See the testing guides for browser gates.

User confirmed C03.1 browser checks (50 controls, 82 sessions) and live
decline/accept with a verified PWS DID on 2026-12-22.

#### C03.2 - private synthetic storage pilot (2026-12-22)

The explicit Test private storage account action loads the independent
`pws-private-storage` group on demand. It uses the saved connected Space
and existing dedicated signer, verifies discovery and controller, checks
the inherited Space policy and the Collection policy, creates only
`clist-shared/` if missing, and conditionally writes a fresh synthetic native
HTML resource. It never modifies policy, grants access, or reads the editor.
The pinned server uses signed HTTP 404 to mask policy absence and denial,
so that check is not conclusive proof of absence. The pilot also checks
anonymous Collection and resource denial and confirms exact owner-read
content and type. Changes by other actors are not atomically excluded;
no assertion is made that no prior Space-wide capability exists. The
resource is not encrypted and remains on the server, even if verification
subsequently fails. Report the exact URL and do not automatically retry.
No general document upload or grant management until later stages.

User confirmed the hosted C03.2 synthetic write, exact owner read and
anonymous denial on 2026-12-22.

#### C03.3 - explicitly delegated synthetic access pilot (2026-12-22)

After an accepted, verified C03.1 invitation, the owner selects a connected
hosted Space and explicitly confirms creation of two fresh synthetic
resources. The recipient must have a distinct existing PWS identity.
A signed eddsa-jcs-2022 capability permits only GET on one exact resource
for five minutes; the neighbor is exclusively a negative test target.
No credentials, main CList DID or key material accompany the grant.
The receiving client stores the grant transiently in the accepted channel
record and performs no HTTP or loading on receipt. A separate Check delegated
access action verifies the capability proof offline, then signs requests only
to the configured hosted pilot. It checks root denial, exact synthetic HTML,
neighbor/collection denial and conditional PUT denial (never overwrite).
Content is compared as text, never rendered. Revocation is an explicit
owner operation against the exact capability ID; the recipient must manually
recheck. No automatic retries, polling, public policy, persistent grants,
directory, real documents or group implementation. Session closure loses
the pilot controls; expiry still limits authorization. The server verifier
may allow clock skew, so test expiration beyond five minutes plus its
five-minute grace. A 404 is evidence of denial, not proof of the specific
cause; compare before and after the explicit revoke or expiry. Synthetic
resources remain unencrypted on the hosted server.

User-reported hosted C03.3 live checks on 2026-12-22: distinct identities,
verified recipient, exact delegated read PASS, root/neighbor/collection/write
denied, explicit owner revocation PASS and recipient recheck HTTP 404. An
earlier same-account attempt correctly refused self-delegation. Natural
expiration without revocation also passed on a fresh grant expiring at
15:38 UTC; recipient reported denied read after waiting. Exact recheck time
was not reported. All planned C03.3 hosted live checks are now passed.

#### C03.4 - explicit Open in the reader (2026-12-22)

Once a matching accepted invitation delivers a grant, a separate Open test
document button is presented beside the diagnostic Check delegated access
action. Open confirms with the local recipient and captures the reader
generation before any asynchronous work. It uses the existing action-only
pws-delegation group and current service/account/session guards. The service
revalidates the grant offline, checks local expiration and invokes only one
signed GET at its exact hosted resource (no root, neighbor, list or write
diagnostics). Response length, native media type and exact synthetic bytes
must match; the service projects the verified heading and paragraph to
plain text. The reader displays text nodes only, not arbitrary HTML, remote
images, links, scripts, external requests or regular feed actions. Replaced
reader generations cannot receive late content, and reader invalidation
removes the owned article. A later Open after revocation/expiration displays
denial instead of a previously displayed document; already read content
cannot be recalled. Existing test-only storage restriction remains; no
actual confidential content, real document selection or generalized HTML
renderer is introduced before the encryption design is agreed and tested.

User-reported hosted C03.4 live checks on 2026-12-22 passed: recipient
Open displayed the exact synthetic heading and paragraph in the Read pane;
the follow-up Open displayed delegation denial rather than prior content.
The displayed denial does not distinguish revocation from expiration.

#### C03.5 - persistent owner grant management (2026-12-22)

Before a synthetic grant is sent, the owner saves its signed capability as
an encrypted, add-if-absent KV record and confirms the saved ciphertext.
The existing dedicated identity and current unlocked account are required.
Opaque grant UUIDs identify reserved records; recipient DID, resource URL
and capability are encrypted with the existing account encryption key.
These records are not service accounts, a directory, or a group model.

Manage Accounts > connected hosted PWS Space > Manage sharing grants
explicitly loads the delegation group and reads the current account's
encrypted records. It verifies the signed scope and lists only grants for
the selected Space, without contacting PWS or a peer. Saved grants are
not claimed to have been delivered. Local expiration is not a server
denial check. Revocation is a separate confirmed action on the exact
grant: an add-if-absent attempt marker is persisted before the signed
POST, and a confirmation marker is persisted only after HTTP 204.
A lost or unconfirmed response is not retried automatically. The history
survives closure of the chat; recipient grant controls remain transient.
Existing pre-C03.5 grants are not reconstructed, new grants are synthetic
and unencrypted on PWS, and revocation does not erase copies already read.
User-reported hosted live test on 2026-12-22: recipient access remained
denied after owner refresh, and the reopened grant list still reported
Revocation confirmed. Persistent revocation and grant history passed.

#### C03.6 - encrypted one-to-one text document pilot (2026-12-22)

A separate Share document action sends an encrypted-sharing invitation with
no resource URL, filename, or content. On explicit acceptance the recipient
creates a transient nonextractable P-256 ECDH private key and signs the public
point with their dedicated PWS identity, binding it to sender, recipient,
invitation and challenge. The sender verifies the proof before displaying a
Space/file chooser. The sender selects a local UTF-8 .txt file and explicitly
confirms its name, recipient DID and hosted destination. The document limit is
256 KiB including its serialized title and text. No editor content or account
credentials are automatically read from a peer request.

A fresh random AES-256-GCM content key encrypts the document (including its
filename) with a random 96-bit IV and authenticated document URL and owner.
A distinct ephemeral sender P-256 key and the accepted recipient public point
derive a wrapping key via ECDH and HKDF-SHA-256 with a random salt and
grant-specific authenticated context. Only the wrapped content key, public
points, salt, wrapping IV, ciphertext digest and signed capability/receipt
are sent through the accepted chat. The owner signs the receipt; the
recipient verifies both signatures and its own exchange key before any HTTP.
The durable owner grant record encrypts the content key and receipt with the
existing account encryption key and confirms persistence before uploading the
JSON ciphertext envelope. PWS sees no plaintext document or raw content key.
The document context is independent of recipient, and key wrapping is
per-recipient; no groups or central directory are implemented.

Explicit Open document invokes the five-minute exact-resource GET capability,
bounds the JSON response and checks the signed digest before decrypting and
displaying title/text as literal text in the owned reader. It does not render
active markup, use external URLs or auto-fetch. The sender can revoke the
same capability in chat or in Manage sharing grants. Revocation and expiration
deny future authorized fetches; neither can recall content or keys already
received. At this stage recipient exchange keys/grant controls were transient, and closing
the chat or refreshing the recipient lost them. Owner key recovery metadata
was retained, but no separate owner decrypt/re-share interface existed. New documents and failed/expired grants can remain on the PWS
server and in the encrypted owner account history. No automatic retry.

This is a CList-defined encrypted JSON envelope stored using ordinary PWS
resources, not an implementation of the PWS Encrypted Collections profile.
PWS observes resource addresses, sizes, timing and authorization metadata.
The crypto construction uses browser-native WebCrypto operations; no new
third-party cryptographic dependency is introduced. A compromised client can
still disclose content or keys. User-reported hosted live test PASS on
2026-12-22: invitation acceptance, encrypted file sharing, recipient Open
and post-revocation denial all completed successfully. Separate browser
fixture results were not reported. This is not an independent security audit.

#### C03.7 - persistent shared document access (2026-12-22)

Manage Accounts > Shared documents loads an account-scoped, demand-loaded
library of encrypted owner and explicitly saved recipient records. An owner
can reopen an encrypted resource using their own PWS identity even after the
recipient grant expires or is revoked. A recipient can explicitly Save access
in chat before expiry; this stores the verified receipt and unwrapped content
key encrypted under their account key, without downloading the document or
saving the ephemeral exchange private key. The recipient record uses its own
random local UUID, not the shared capability UUID; the account provider can
still observe record kinds, sizes and timing. Repeated sequential saves reuse
the existing matching record. Concurrent saves on different clients could
create duplicate local records.

The library lists without contacting PWS. Each Open is a separate local
action, checks recipient expiry and invokes the original signed GET grant
(or owner authorization), verifies the signed ciphertext digest, decrypts
and renders literal text in the Read pane. No persistent plaintext document
cache is introduced. The recipient grant remains five minutes; saving it
does not extend access. Owner Revoke uses the durable revocation path, with
a connected saved Space required; recipient Forget removes only the local
encrypted access record and cannot recall prior copies. Owners have filename
metadata for newly issued grants; recipients who save before opening see a
short document ID instead. Older owner records without a title also use a
short ID. No re-sharing, owner deletion, groups, or central identity directory
is introduced. Hosted live verification remains pending.

#### C03.8 - one immutable encrypted document, independent recipients (2026-12-22)

After the existing consent invitation and proof verification, the sender can
upload a new text file or explicitly choose a saved owned document in the
selected connected Space. The saved-source chooser is demand-loaded only
on the sender's local button action; it reads account records without PWS
requests or disclosing the list to a peer. The list deduplicates by resource
URL; a received grant is never a source for sharing. The sender confirms
the exact document, recipient, Space and selected grant duration. The
pilot offers five minutes (default/test), one hour or 24 hours for encrypted
documents; unencrypted synthetic diagnostics remain five minutes. Both
clients must run the revised grant validator for longer durations.

For existing resources the service revalidates the signed owner record,
saved connected Space, default-policy checks and anonymous denial, then
reads the original encrypted envelope using owner authorization and verifies
the signed digest and content key. It creates a new independent exact GET
capability, wraps the same document key for the new recipient's accepted
ephemeral public key, and signs a new receipt bound to its grant, expiry,
recipient and digest. The encrypted owner grant record is confirmed before
delivery. No second resource PUT, overwrite, policy change, or automatic
retry. A revoked or expired previous recipient grant does not prevent the
owner authorizing a new recipient. Each grant remains individually visible
and revocable, including multiple grants for the same identity. Recipient
Save access and Open use the original grant lifetime; save does not renew it.
Revocation cannot recall previously received ciphertext/plaintext or keys.
A shared content key is inherent in the single immutable ciphertext design;
separate key wrapping does not protect against deliberate recipient copying.
No group implementation or directory is added. The longer grant durations
and independent revocation on the hosted service remain live-test gates.

#### C03.9 - private storage from the Text editor (2026-12-22)

The existing Save panel offers Save to PWS (private) only for the Text
editor, a signed-in user, an enabled PWS service and a connected hosted
Space. The explicit chooser confirms title, Space and a new immutable
copy; the editor API supplies plain text, not HTML, native files or
separate references. No editor state or account credentials are sent to a
peer, and no grant is created. Normal local and other Save destinations
are unchanged. The lightweight saver registration is in the existing
PWS account group; document crypto/storage remains action-demand-loaded.

New private documents use the same encrypted resource format and
URL/owner-key authenticated context as C03.6. A separate owner-signed
descriptor binds record UUID, resource URL, owner key ID and ciphertext
digest; a random content key and descriptor are encrypted into an owner
document record before the conditional PUT. A separate stored marker is
confirmed after owner readback, anonymous denial and policy checks. An
unconfirmed outcome is visible in the library, not automatically retried,
and cannot be selected for sharing; the owner may explicitly attempt Open
to inspect it. No automatic recovery or deletion is introduced. Existing
chat-created documents and grant records remain compatible.

Manage Accounts > PWS documents (formerly Shared documents) lists
owner-only private records as well as individual issued and received
grants. Owners can explicitly open the text in the Read pane without
any grant. When sharing in chat, Choose saved document includes confirmed
private documents in the selected Space; its independently signed grant
and key-wrapping receipt reference the same immutable ciphertext.
The private ownership record remains available after grant revocation.
No overwrite/update, separate reference storage, native rich formats,
group functionality, or centralized directory is included in this pilot.
Hosted verification remains pending.

#### C03.10 - normal Save, Read and Chat workflow (2026-12-28)

Supersedes the pilot interfaces in C03.7-C03.9. Save lists each connected
hosted PWS account by its configured title, captures that specific Space,
and uses the editor title (asks only if blank). Save remains an immutable
private text document write without a grant. The standard Read menu lists
connected hosted PWS accounts by name, including legacy accounts with
empty permission strings via trusted catalog eligibility. Read shows one
row per CList-managed encrypted document using the encrypted account
index, not a general-purpose listing of all native PWS resources. Expand
explicitly fetches, verifies and decrypts literal text. Manage sharing
permissions on the document; individual grants can be revoked without
deleting the resource. The former Manage Accounts > PWS documents
interface is removed.

Chat has one PWS Share document action for a direct peer. The sender
selects a named account, an existing owned document and access duration
(default one hour; five minutes and 24 hours selectable) in a small modal
before sending the invitation. No document identifier, title, URL or
identity is in the invitation. Explicit recipient acceptance authorizes
the invitation-bound identity proof and saving one verified recipient
access record; the sender automatically creates the independently
scoped read grant for the captured resource only after proof verification.
The grant may carry the sender's bounded display-only title after consent;
it is not an authorization field or authenticated content metadata.
The actual document title is verified with the document on Open.
No content fetch or upload is triggered by the invitation or by saving
access. Recipient Open is explicit; Read > Shared with me lists saved
receipts and keys under the recipient's encrypted account data without
requiring the original chat. A failed save offers explicit retry rather
than automatically repeating a write. Old diagnostic UI is not part of
normal chat; Start document retains its separate collaborative editing
purpose. Existing grant expiry, revocation, owner/recipient separation,
service/session guards and no centralized identity directory remain.
Independent subsequent invitations preserve prior chat grant controls
within their bounded session lifetime.

The current scope is the hosted text-only encrypted-document pilot,
not arbitrary native or published resources, group sharing, write grants,
overwrites or subspace navigation. On 2026-12-29 the user reported all
live workflow steps worked. Follow-up: standard reader actions and editor
loading, references omitted by the current title/text format, clarification
of copy versus expiring delegated access, and named-discussion verification.
These follow-up design decisions and implementation remain open.

### C03.11 - Storage-independent document sharing (2026-12-29)

User design decision: **Send a copy** is the default, independent of PWS.
The single Share document action on an admitted direct chat peer offers a
location, document, and method. The initial source adapters are CList local
PageStore, explicitly selected UTF-8 files, connected named PWS accounts, and
configured Dropbox accounts. Adapter registration is local; no source listing
or read is triggered by a remote packet. Other storage services can register
additional copy providers without changing the peer protocol.

The selected document is captured before invitation. The invitation carries
no account, location, document title/body, or DID. The recipient explicitly
accepts or declines; acceptance supplies a fresh channel-bound challenge,
authorizing one copy transfer. No PWS identity or capability is required.
The recipient may explicitly Open a literal preview or Save copy to CList,
which creates a new local PageStore record, never an overwrite. The copy does
not expire or depend on the sender or storage server after receipt. The
invitation handshake itself has a two-minute lifetime; this is not a content
expiry. There is no automatic relay, remote fetch, write, or opening on receipt.

For a PWS source only, Share access remains an optional existing signed,
read-only, revocable capability workflow. Its current supported lifetimes
remain 5 minutes, 1 hour, and 24 hours. Revocation cannot recall a copy.
The chooser displays all returned saved documents in a scrollable list with wrapped titles; local files use only the file picker. Sharing method is shown only for sources offering alternatives, and expiry only for delegated access. Collaborative editing may become another method when the selected source and editor support it; it is not offered by this document-copy workflow.
Future groups are out of scope. Named Create/Join discussions already use
admitted direct peer channels; the normal workflow must be live-tested.

New PWS text saves include structured descriptive references in authenticated
ciphertext. Older title/text saves remain readable; omitted historical
references cannot be reconstructed. Reader rows use standard status/CList
arrow actions, literal expanded content and citations, and the shared local
editor-loading review path. No credential or storage authority enters the
editor. Copy payloads preserve title, textual native MIME/body and descriptive
references; DOM IDs, reply actions and unrecognized metadata are excluded.
Textual files preserve their original body, including embedded CList metadata;
opening a copy in Read displays source text, not active markup. The initial
transfer is bounded at 192 KiB encoded copy data, not arbitrary binary or
large-file transfer. The existing 256 KiB encrypted PWS storage bound includes
references. The peer protocol and source selection require updated clients.
Browser fixture evidence is recorded in the test catalogue; live PWS copy validation is below.

### 2026-12-29 - Live PWS document copy through named chat (agent-run, user authorized)

PASS for hosted save/read and direct copy transfer: downes saved a synthetic
Text document with one structured public-feed reference to My Web Space.
Read > My Web Space listed it; standard Expand displayed the exact synthetic
text and complete reference, and Load into editor was present. Two signed-in
clients (downes and louielouie) joined a named private discussion through
Create/Join and explicit admission, without sharing public identity. The
single Share document chooser listed the PWS document, defaulted to Send a
copy and did not show expiry. The recipient explicitly accepted, opened the
copy and saw the same body and full reference. Chat items > Save copy to CList
reported Copy saved. Both participants left the discussion. No PWS grant,
recipient PWS identity exchange or publishing was selected. Synthetic source
and saved copy remain.

Incomplete: reopening the saved copy after leaving chat was blocked by
"Encryption key not found. Please log in again" in the recipient's in-app
browser session (two accounts in separate tabs of the same origin). Cause
not established. The UI save acknowledgement was observed, but independent
reopening after refresh and editor loading were not verified live. The sender
also saw an off-screen Read navigation after using the editor at the narrow
viewport; refresh restored Read. Other storage sources and independent
browser profiles were not tested in this run.

Follow-up: the shared cookie/localStorage auth and tab-specific encryption key
mismatch was reproduced in Node and corrected by tab-scoping the entire login
session. The user confirmed that refreshing the first tab retained its identity, and
that the independent received copy loaded into the editor with its reference
intact after fresh independent logins. See the test catalogue for results.

## References

- [PWS specification](https://github.com/w3c-ccg/portable-web-spaces-spec/) and [authorization profile](https://w3c-ccg.github.io/portable-web-spaces-spec/authz-profile/).
- [Interop Alliance Web Spaces server](https://github.com/interop-alliance/web-spaces-server), pinned implementation source and its `docs/export-import.md`, `docs/replication.md`, `docs/server-identity-and-provenance.md` in the local checkout.
- [CList experimental instructions and evidence](../experiments/pws/README.md).
- [CList storage model](storage-model.md), [storage architecture plan](storage-architecture-plan.md), [DID identity reference](identity-did.md), [identification model](identification-model-v1.01.md).

# Claude implementation request:SH03 invitation-based document access

Please implement and test SH03 on the Collab server using the adopted
[shared contract](document-sharing-contract.md). This request prepares server
capabilities for subsequent CList integration; do not modify CList in this task.
The contract includes future DID-group readiness but does not require group support.

## Preserve the deployed baseline

Worktree:/srv/apps/collab; running container:collab. Inspect actual current
status/diffs/container before editing. Preserve SH01a's connection.readOnly repair,
existing verifyIdentity {ok,identity,message} refactor/diagnostic messages, API
boolean coercions and every other pre-existing uncommitted/backup file. Public
GitHub HEAD is not the deployed source of truth. Back up source, schema/data and
dirty diffs through the existing safe procedure. No reset/stash/overwrite, unrelated
dependency upgrade, commit or push requested.

Implement in reviewable internal steps, then run the combined server regression
set. Reuse current authentication/storage/protocol machinery and split new concerns
sensibly; preserve the real installed Hocuspocus enforcement, not just UI flags.

## Required semantics

1. Add explicit document format, access-policy version and per-document
   hostedEditingEnabled (true by default for new contract-v1 documents). Optional
   document expiry is distinct from invitation expiry. No type inference from IDs.
2. Introduce one document authorization boundary with typed subjects/principals.
   Current owner identity and link proofs are supported; future group grants are
   representable without another document-permission engine. Return explicit rights
   and grant/session linkage for invalidation. Never trust client-supplied roles.
3. Link invitations bind immutable document/role with random-secret hash, management
   ID, operation ID, created/expiry/revoked times. Read/edit grants are distinct.
   Edit holders need no CList account and cannot administer sharing or policy.
4. Read mode can only reduce granted authority. Read invitation+edit request fails;
   edit invitation+read request uses connection.readOnly=true. Explicit invitation
   context never upgrades using an ambient valid account token. Account and
   invitation credentials are discriminated before verifyIdentity; no invitation
   may reach the opaque kvstore fallback.
5. Revoke/expire both new and already-connected holder sessions. Stop future writes
   and synchronization through revalidation/disconnection; don't delete content.
   Reject missing documents without creating records through a holder connection.
6. Host availability is separate:hostedEditingEnabled=false suppresses the provided
   standalone editor and offers CList opening; embedded valid edit grants still
   work and hosted reading remains independent. No Origin/User-Agent trust.
7. Protect contract-v1 metadata/content/WS consistently. The hosted fragment-link
   shell may be public but must not reveal protected title/content before resolution.
   No new static content renderer is required in SH03; advertise only implemented
   reader/render capabilities. Adapt the existing rich-text hosted path to grants;
   Slides/LaTeX viewers/editors/compile freshness remain SH04 work.
8. Preserve legacy documents/links until explicit migration. Invitation-v1 cannot
   be accessed through the old allow_anonymous/any-authenticated fallback, including
   old routes. Use additive schema changes, not destructive table replacement.

## Proposed wire surface - report exact implemented details

These versioned paths isolate new behavior from current CList. Keep semantics;
report technical naming deviations with examples before the client is changed.
Encode the whole opaque document ID consistently; namespaced IDs must round-trip.

| Operation | Proposed route/auth |
|---|---|
| Capabilities | GET /api/capabilities, public |
| Create document | POST /api/v1/documents, owner Bearer identity |
| Document metadata/policy | GET/PATCH /api/v1/documents/<encodedId>, owner; invitation GET as separately authorized |
| Create invitation | POST /api/v1/documents/<encodedId>/invitations, owner |
| List invitations | GET /api/v1/documents/<encodedId>/invitations, owner, nonsecret results |
| Inspect/revoke invitation | GET/DELETE /api/v1/invitations/<id>, owner; DELETE revokes the grant only, never document deletion |
| Resolve holder invitation | GET /api/v1/invitations/<id>/resolve, invitation credential |
| Hosted invitation shell | GET /share/<id>; secret only in #key= fragment |
| Live sync | Existing WS endpoint with explicitly tagged invitation auth and requested read/edit mode |

Document creation includes id/format/title/hostedEditingEnabled/expiresAt/operationId;
server assigns invitation-v1 policy for new contract documents. Use recoverable
operation identity for creation; do not create documents as a side effect of GET.

Invitation create includes operationId, role, secretHash, optional expiresAt.
Recommend32 random bytes generated in client and SHA-256 hash of those decoded raw
bytes, base64url encoded. Validate sizes/encoding and bounded inputs. Reply includes
id/documentId/role/subject:{type:"link"}/createdAt/expiresAt/revokedAt and operationId,
never secretHash or secret. Same owner/document/operationId and identical parameters
return the same invitation; changed parameters conflict. Support owner read-only
lookup by operationId if creation response was lost. Do not store plaintext secrets
or issue another invitation merely because a response was lost.

Use explicit invitation credential envelopes. Suggested HTTP authorization scheme:
`Authorization: CListInvitation <base64url JSON {version:1,invitationId,secret}>`.
Suggested WS token string:prefix `clist-invite-v1:` followed by JSON of the same
fields. Parse as invitation before account auth; distinguish unsupported/malformed
envelopes from legacy opaque account tokens and reject them without kvstore calls.
Requested mode is separate and cannot increase the envelope's validated grant.
These spellings are proposed:document the exact client-facing protocol implemented.

Resolve returns contract version, authorized document metadata, effective role,
expiry, applicable hosted policy and supported server opening endpoints. No hidden
edit credential in read responses. Validate document binding on every operation.
Safe request IDs/errors; redact secret/auth/body/credential-bearing URLs in logs.
Apply necessary CORS handling through existing server/proxy conventions if needed,
without changing unrelated origins or sending secrets in URL queries.

## Future groups - architecture only

Groups will be lists of people identified by DID. Reserve typed grant subjects
such as {type:"group",groupId:"<stable authority-qualified ID>"}; separate group
definition/membership from document metadata. Future proof requires verified DID
control and trusted membership, not a DID/group string supplied by the caller.

Current capability must state groupGrants:false. Reject group grant creation and
unsupported principal types explicitly. Do not add group UI/APIs, membership stores,
remote group fetches, DID resolution or nested/snapshot/live membership semantics
now. An appropriate single initial table is fine; readiness means typed subject
and common authorization/session-invalidation boundaries, not speculative features.
Never expose future membership lists in announcements or repurpose follower lists.

## Rollout boundary

Current CList still uses legacy creation, metadata and account auth. Preserve that
explicit legacy compatibility for legacy documents while adding contract-v1 routes.
New v1 creation uses invitation policy. Do not silently activate a global legacy
cutover or migrate existing documents. Any temporary legacy creation compatibility
must be named, isolated and reported. If deployment cannot preserve current CList
without weakening invitation-v1, stop before cutover and report the integration
dependency; do not disguise a bypass as compatibility.

## Required tests and return evidence

Retain a sanitized reproducible regression harness/tests in the server working
tree, including SH01a cases. Isolated databases/test identities only; no production
document/permission changes or live user credentials for write tests. Use actual
Hocuspocus/provider/Yjs and independent observer plus durable SQLite checks for:

- Read invite sync succeeds; edits fail even with mode=edit, no mode, changed
  /read suffix or unrelated valid ambient account credentials. No role escalation.
- Edit invite reads/edits without login; mode=read still rejects updates. Cannot
  create/revoke grants or change policy; document binding cannot be substituted.
- Owner operations require verified ownership. Metadata and hosted content cannot
  bypass grants. Unknown/malformed invite auth never reaches kvstore verification.
- Revocation, invitation expiry and document expiry reject new sessions and stop
  active updates/sync; unrelated invitations/owner remain usable as appropriate.
- Same create operation yields one grant; conflicting replay fails; lost response
  can be checked without a new grant/secret. Owner listings expose no secret/hash.
- Hosted editing off suppresses hosted editor while embedded invitation editing
  still works; hosted reading is unaffected. Format/capability reporting truthful.
- Legacy documents preserve existing behavior; invitation-v1 has no legacy-route
  fallback. Unsupported group subjects fail and capabilities report groups=false.
- Namespace/encoded-ID compatibility, migrations, restart persistence and all
  existing authentication/admin/readOnly regressions remain correct.

Use explicit pass/fail outcomes. Record mocked identity boundaries separately from
actual protocol/storage evidence. Do not infer browser editor behavior from HTTP
status or claim Slides/LaTeX hosted support merely from stored format metadata.

After tests pass, deploy only the additive/backward-compatible portion through the
normal safe procedure, preserving dirty changes and flushing documents gracefully.
No user-document edits or access migration required. Verify running-container source,
health and capabilities. Explain reconnection requirements. No global cutover or
production smoke-test writes without separate explicit approval.

Return:files/diff separated from existing changes; additive schema/migration;
exact endpoints/auth envelopes/JSON examples/capabilities/errors; test commands and
matrix/results; active-session invalidation method; legacy boundaries; backup and
deployment status; unsupported/pending items. Do not mark SH03 complete unless
all required semantics are tested or a gap is explicitly reported for discussion.

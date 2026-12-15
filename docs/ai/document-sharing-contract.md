# Shared document and invitation contract - adopted v1

2026-12-11. User adopted SH02's proposed contract and requested SH03 implementation
instructions for the Collab maintainer. This document specifies intended behavior,
not implemented guarantees. SH01a read-mode enforcement is deployed; the wider
invitation contract is not yet implemented. No runtime typedef/API change is made
by saving this contract.

## 1. Separate document, authority and announcement

- Document:stable resource identity and format, independent of links/destinations.
- Access grant:server-enforced authority for one document. Link invitations are
  the first supported subject. Future DID-group grants use the same authorization
  boundary rather than a parallel document permission system.
- Announcement:explicitly distributes a selected invitation through Chat, a
  discoverable activity stream or publication accounts. Never changes access by
  itself, recreates a document or includes an unselected editing invitation.

This is a protocol contract, not a universal data model. Preserve open-ended
metadata/extensions and existing CList plain-JS MVC/service architecture.

## 2. Document

| Field | Meaning |
|---|---|
| id | Existing opaque document ID; preserve namespaced IDs and identity |
| format | richtext, slides or latex initially; capabilities advertise support |
| title | Human title independent of ID |
| accessPolicy | Explicit legacy versus invitation-v1 policy |
| hostedEditingEnabled | Per-document availability of the provided standalone editor |
| expiresAt | Optional document expiry; null means no expiry, not deletion |
| contentRevision | Opaque content revision where supported; rendered output identifies its source revision |

Server is authoritative. Changing title, issuing links or selecting views does not
rename/create the resource. Format changes requiring content migration are not
ordinary metadata edits. Unknown formats never silently open as rich text.
Protected metadata/content requires owner or grant authorization. Capability
discovery and a non-disclosing hosted landing shell may be public.

Defaults for new invitation-v1 documents:invitation policy, hosted editing enabled,
no expiry unless explicitly chosen. Rich text/Slides/LaTeX reading means current
document, presentation and live read-only LaTeX source respectively; snapshots/publication
remain distinct. Do not advertise rendering/freshness before it is implemented.

## 3. Access grants and future DID groups

Common grant semantics:id, documentId, role(read/edit), typed subject, createdAt,
optional expiresAt, revokedAt. First implementation supports subject.type=link.
A link invitation has a nonsecret management ID and server-held secret hash.
Role and document binding are immutable; issue a new grant to change them.

Future requirement:groups are lists of people identified by DID. Reserve a subject
variant such as {type:"group",groupId:"<stable authority-qualified group ID>"}.
Group definitions/membership lists are separate from document records. Group grants
reference the group rather than copying its people into each document/invitation.
The membership authority, update rules, nesting and live-versus-snapshot semantics
are future decisions; do not implement or assume them now.

Current implementation requirements for readiness:

- One authorization boundary accepts a typed principal/proof, evaluates active
  document grants and returns effective read/edit rights, expiry and revocation
  linkage. Avoid a permanent two-way owner-or-anonymous boolean design.
- Bearer link proof needs no identity/account. Future group access will require
  verified proof of DID control plus trusted membership resolution; a client-supplied
  DID or groupId string is never proof of membership.
- Capabilities explicitly report groupGrants=false. Unsupported subject/credential
  types are refused; never ignored, downgraded to legacy anonymous, or interpreted
  as a bearer link. Keep arbitrary user/group metadata out of authority decisions.
- No group creation UI, membership API, DID resolver, remote group fetching, member
  list storage or group authorization is required in SH03. A typed grant abstraction
  does not require multiple new physical tables; appropriate additive storage is fine.
- Membership lists are not public announcement data or follower lists. Future
  group changes must define active-session invalidation before claiming revocation.

## 4. Authorization contexts and modes

Select one explicit context:owner identity or invitation proof. Do not silently
combine ambient CList login with an invitation. A logged-in recipient opening a
read invitation remains read-only; switching to owner access is a deliberate action.

| Authority | Requested mode | Result |
|---|---|---|
| Read invitation | read | Server-enforced read-only connection |
| Read invitation | edit | Refuse |
| Edit invitation | read | Server-enforced read-only connection |
| Edit invitation | edit | Editable connection |
| Invalid/expired/revoked grant or expired document | either | Refuse |

Edit permits document reading/content editing, not sharing administration, grant
issuance, policy/format/identity changes or document deletion. Owner operations use
verified ownership. Existing broad authenticated access cannot bypass invitation-v1.
Mode/client labels/URL suffixes never grant rights. Apply the same authorization
to metadata, content/rendered reads, hosted pages and live synchronization.

Distinguish invitation credentials from account JWT/opaque tokens before identity
verification. Never send an invitation secret to kvstore for verification. Use
connection.readOnly for live read connections, as established by SH01a.

## 5. Links, creation and recovery

Portable HTTPS invitation link shape recommended:/share/<invitationId>#key=<secret>.
This shape is proposed, not an existing route. Keep the secret out of ordinary
query/path/access logs, referrers, public presentation state and canonical citations.
The document-specific invitation secret is intentionally distributable authority;
it is not an owner/account credential.

HTTP cannot read the fragment. Serve a minimal landing shell; client resolves the
invitation using protected HTTP/WS authentication before protected metadata/content
is returned. CList handles the same link internally using its selected instance.
An outside browser cannot reliably detect an arbitrary person's CList installation.

Client generates a cryptographically strong random secret and retains it privately
before dispatch; sends its hash in owner-authorized creation with unique operation
ID. Server stores only hash and returns nonsecret invitation metadata. Repeated
same operation/parameters yields the same result; changed parameters conflict.
Uncertain results reconcile through owner read/check, not a new secret or automatic
write replay. A failed notice never creates another grant/document.

Owner lists return nonsecret grant metadata only. CList may keep links in its
encrypted owner storage for later reuse; otherwise explain replacement rather
than pretending the server can recover the secret. Raw secrets must not be stored
unencrypted to make idempotent responses recoverable.

Revoke individual invitations without deleting the document or other invitations.
Revocation and configured expiry affect existing sessions through disconnection/
revalidation before further content updates/sync. Both document and invitation
expiry apply. Neither implies deletion. Revoked grants do not silently reactivate.

## 6. Hosted-editor availability

hostedEditingEnabled controls the server-provided standalone editing surface,
independent of invitation role, embedded CList editing and hosted reading. When
off, hosted edit requests offer opening in a recipient-selected CList instance.
Do not silently redirect a reading invitation to an editable surface.

This is a real route/UI availability boundary, not proof that authorized users
run unmodified CList. Do not claim exclusion of arbitrary compatible clients or
use Origin/User-Agent/client labels as authorization proofs.

## 7. Server operations and capability reporting

Capability discovery:contract version, formats and provided reader/editor surfaces,
invitation/grant support, expiry/revocation behavior, hosted-editor policy support,
groupGrants=false. Unsupported operations fail visibly; do not promise future tools.

Owner:create/manage document; create/list/revoke invitations; inspect operation
results. Holder:resolve invitation, read authorized metadata/content/render, open
role-enforced live session and supported hosted interface. Operation results keep
accepted/rejected/uncertain outcomes and safe request IDs distinct.

SH03 request defines a proposed versioned wire surface. Maintainer must return
the exact implemented schema, endpoints/auth envelopes and capability examples
before CList implementation consumes them. Semantic changes require discussion.

## 8. CList integration and announcements

Keep getSharing() with a shared normalization adapter for existing docId/server/
mode/link descriptors. Editor supplies current document/server/format/title,
remote-preparation need and private current-owner guard. Shared controller captures
Chat and publication destinations, creates/resolves grants and owns operation
lifetime; views own controls/feedback. No per-editor permission implementations.
Update typedefs/data-contract docs when runtime producers/consumers actually change.

Announcement fields:version,id,document(identity/server/title/format),selected
invitation(link/role),message,publishedAt,author where available. Include only
chosen authority. Canonical resource references and grant-bearing URLs are distinct.
Chat, activity stream and publishers consume one captured announcement and retain
per-destination results. Followers pull explicitly published announcements; no
inverse follower list, membership disclosure or automatic draft publication.

## 9. Legacy rollout

User clarification:only a few old documents exist, all owned by the user. Prefer
a small explicit migration/reissue over a general compatibility framework. Preserve
content/identity and report link/access changes; coordinate the client cutover.

Keep existing documents explicitly legacy until owner-reviewed migration. Inventory
old anonymous and broad-authenticated access; do not silently issue public edit
grants, break links or migrate live content. Invitation-v1 documents never fall
back to those legacy rules, even through old API/WS routes.

Versioned rollout must preserve current CList until its SH04/SH05 integration.
New contract-v1 document creation uses invitation policy. Any temporary legacy
creation compatibility must be explicit, isolated and reported; global cutover is
a separate coordinated action. No advertised support for groups until implemented.

LaTeX clarification (2026-12-12): shared reading means source, not PDF. PDF is
strictly an optional export which a read-only holder may generate through an
available compiler; it does not replace or define the shared reading view.

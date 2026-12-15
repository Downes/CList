# Sharing server recommendations after SH01

2026-12-11. User subsequently authorized the narrow SH01a repair and a maintainer
request; see document-sharing-sh01a-server-request.md. Broader recommendations
below are not implementation authorization.
Maintainer report is recorded in document-sharing-sh01-audit.md. Preserve all
uncommitted deployed server work, especially verifyIdentity result/error changes.

## SH01a:repair current read-mode enforcement first

Set connection.readOnly rather than connection.isReadOnly in onAuthenticate.
Use the installed Hocuspocus version to test actual incoming Yjs update rejection
and unchanged server document state, not merely a mocked property assignment or
disabled editor UI. Cover anonymous and authenticated read connections; legitimate
edit sessions still work. Coordinate deployment/reconnection since already-open
connections may retain their original rights. Use isolated disposable test data
only after explicitly authorized; do not test writes against user documents.

This is a narrow repair. Read-link holders can still request edit mode under the
old coarse policy; never describe the hotfix as distinct read-invitation security.

## SH02/SH03:agree a shared client/server contract before building UI

- Server owns document identity, format, authorization, invitation state and hosted
  editor availability. CList owns choices and presentation. Do not infer rights
  from a URL suffix or trust a client-supplied editor/client label.
- Introduce document-scoped read/edit invitations redeemable without account login.
  Prefer opaque random invitation secrets with server-stored hashes and role,
  revocation and optional expiry records. Concrete URL/transport shape is undecided.
  An edit-mode request never increases rights granted by a read invitation.
  Owners retain verified ownership-based document administration. A nonowner's
  unrelated valid account login is not automatically an edit grant in the new model.
- Enforce expiry/revocation when connecting and for active sessions, through
  revalidation or disconnection. Document expiry is distinct from invitation expiry;
  neither implies deletion. Make expiry optional unless a policy is explicitly set.
- Inventory legacy anonymous/shared documents and existing links; propose an
  explicit compatibility/migration policy. Do not silently create public edit grants,
  change live sharing flags or strand existing collaborators.
- Add format metadata (rich text/Slides/LaTeX) and versioned capability discovery
  so CList offers only operations the selected server supports.

## Editing environment choice

Recommend a per-document Allow hosted standalone editing setting, independent of
invitation role and standalone reading. When off, hosted editing routes should
offer opening in the recipient's selected CList instance instead. Embedded editing
still requires a valid editing grant/owner identity. This controls the provided
hosted surface, not the software an authorized invitation holder can implement.
Do not advertise strict exclusion of arbitrary clients. Default remains undecided.

## Rendering and standalone tools

Keep Collab as the common real-time storage/access layer. Reuse the existing rich
text, Slides and LaTeX editor/viewer components through thin adapters, rather than
building independent document models or duplicate toolbars. Any extraction of
reusable standalone components is separate planned work, not part of the hotfix.
Agree typed content/reading representations. A protected snapshot/read endpoint
is recommended for efficient reading where suitable; live viewing may use a truly
read-only session. Rendered LaTeX must identify its source revision/freshness.
Hosting/routing of Slides and LaTeX tools can be coordinated with their services;
do not assume Collab must perform LaTeX compilation itself.

## Diagnostics and publication separation

Add minimal request correlation:request ID, route class, HTTP status and safe
diagnostic reason; show request ID in relevant client errors. Redact invitation
secrets, auth headers, raw credential-bearing URLs, bodies/content and unnecessary
personal identifiers. No follower list or activity tracking needed.

Keep anonymous collaboration rights separate from public announcement publication.
The later follower stream reuses suitable catalogue/outbox infrastructure and
explicit user-selected publication, not editor-server connection logs. Server
work and CList work require their own scoped tests and evidence.

# SH01: sharing capabilities and settings diagnostic

2026-12-11. Investigation only; no application behavior, hosted document, access
setting, registration or publication changed. SH02-SH10 remain planned.

## Evidence and limits

1. Client code at local HEAD84463e6, reorganized paths under js/services/collab,
   js/editors, js/chat, js/identity and slides/clist-slides-poc.
2. Public server repository main inspected through the GitHub connector. Latest
   listed commit:ec0a2692ae5598c6fa13c267fead9e5c41a93102 (2026-10-24).
   Sources:[server.js](https://github.com/Downes/collab/blob/ec0a2692ae5598c6fa13c267fead9e5c41a93102/server.js),
   [api.js](https://github.com/Downes/collab/blob/ec0a2692ae5598c6fa13c267fead9e5c41a93102/api.js),
   [auth.js](https://github.com/Downes/collab/blob/ec0a2692ae5598c6fa13c267fead9e5c41a93102/auth.js).
   This is published source, not proof of the version deployed on collab.mooc.ca.
   Repository instructions were not applied to CList; source was evidence only.
3. Live unauthenticated GET probes:health200; metadata200 for the user's previously
   reported /7y3eua document; allow_anonymous=false; reflected localhost CORS.
   Both hosted read/edit HTML routes returned200. No page scripts were executed;
   no WebSocket was opened. HTML200 does not establish editing/rendering rights.
   Evidence:outputs/sh01-live-read-evidence.json. Raw content/credentials not logged.
4. Published server onAuthenticate evaluated with a mocked DB:8 assertions passed
   across anonymous flag false/true and mode read/edit. No network/real DB/writes.
   Evidence:outputs/sh01-server-auth-evidence.json. Not live permission evidence. These assertions checked the assigned isReadOnly
   property only; the maintainer subsequently confirmed the library ignores that
   property. They establish neither framework enforcement nor read-only access.
5. Focused client Node selection:21 tests passed, zero failures/skips. Includes
   existing Share/composer/editor-sharing tests and new diagnostic14 assertions
   using real controller/view/transport/composer and extracted production showModal.
   Initial fixture lacked URL in its VM; supplied it, reran selection successfully.
   Evidence:outputs/sh01-client-validation.txt. User subsequently confirmed PASS:14
   browser checks and normal Check current settings does not open the composer.

## Server findings

| Capability | Published implementation | Consequence |
|---|---|---|
| Anonymous reading/editing | One allow_anonymous flag admits anonymous WebSocket connections. mode=read sets connection.isReadOnly; absent/edit mode does not. | The flag covers editing too, whereas CList labels it read-only public access. Changing /read to /edit is not an independently authorized invitation. Verify deployed source before changing UI/permissions. |
| Authenticated editing | Existing documents may be joined by authenticated identities other than their owner; ownership protects metadata changes. | Sharing rights need an explicit server contract; don't infer them from owner or URL presentation. |
| Read-only enforcement (corrected after deployed audit) | Application assigns connection.isReadOnly, but installed Hocuspocus checks connection.readOnly. Hosted editor editable=false is only client-side. | Current read-mode connections are not server-enforced read-only. Correct the property and test actual update rejection; mode still cannot substitute for distinct read/edit grants. |
| Hosted experience | /doc/.../{read,edit} emits one Tiptap rich-text page when anonymous access is enabled; otherwise an informational page. | Published code has no format-specific Slides/LaTeX hosted dispatch. Unknown whether deployed code has additional support. |
| Document metadata | id/title/allow_anonymous/timestamps/expiry; no document type, distinct invitation rights or client-environment policy. | SH02/SH03 need client/server contract work. Existing public metadata is not a document-content reader endpoint. |
| Access updates | Owner-authorized PATCH accepts allow_anonymous/title. | No published separate anonymous-read/edit or standalone-editor policy setting. Existing uncertain-write receipts in CList should be retained. |
| CList-only editing | No published per-document editor-environment policy. Both hosted and embedded clients use the same WebSocket protocol. | Can offer/disable hosted editing routes with server support. Cannot reliably establish the software someone uses from a public client label or Origin alone. Default and policy scope remain open. |

Recommended SH03 direction:separate document-scoped read/edit invitation authority
and hosted-editor availability. An edit invitation grants its holder edit rights;
reading must not yield that authority by changing a suffix. No account credentials
in links. Concrete representation, revocation and legacy transition require server
coordination; this audit does not implement or approve endpoints.

## Client findings

- openEditorSharing captures document/editor/session but Chat context currently
  comes from the editor descriptor. Collab supplies it; LaTeX/Slides do not.
- Incoming /doc/ links normalize server/id/mode without type and open rich-text
  Collab. Read mode is a read-only editor in Write, not a dedicated Reader path.
- Slides sharing describes a connected document; local-to-hosted preparation
  remains inconsistent with Collab's header Share creation path.
- Check current settings invokes controller.load (GET). Post invokes the separate
  composer. Composer mount intentionally removes the modal and installs the small
  editor containing the link. No direct settings-to-Post call was found.
- New diagnostic reproduces initial404 and subsequent GET recovery through the
  actual modal shell and Share view, then opens/cancels the actual composer only
  via Post. It does NOT reproduce the unwanted live transition. Do not claim a fix
  or attribute the original report to a mistaken click.
- Chat Start document seeds last15 transcript rows and ignores the invitation's
  boolean result; eventual blank/type-choice flow and separate creation/send
  outcomes remain SH06/SH07. Pop-out invitations lose actionable card controls.
- Followers currently retrieve annotations, not general document announcements.
  Existing DID-advertised catalogues/outbox may be extended in SH09; no follower
  list or automatic draft publication is needed.

## Maintainer and user confirmation - SH01 complete

User supplied a read-only server inspection report on2026-12-11. Treat this as
maintainer-reported deployed evidence, distinct from agent-run GETs or mock tests:

- /srv/apps/collab HEAD matches ec0a269, but api.js/auth.js/server.js/CLAUDE.md/
  README.md have uncommitted/unpushed changes matching the running container.
  Preserve them. Auth now returns {ok,identity,message}; API coerces anonymous flag
  to boolean. These explain why public source is not the exact deployed snapshot.
- Installed Hocuspocus checks connection.readOnly when creating connections and
  applying incoming Yjs updates. isReadOnly assignment has no effect. No fix applied.
- One anonymous flag admits anonymous edits; authenticated nonowners knowing an
  existing document ID may edit. No distinct invitation roles or revocation.
- expires_at is stored but not enforced in authentication or hosted routes.
- No document format metadata, hosted Slides/LaTeX renderer or separate content
  read endpoint exists. Hosted editor is Tiptap only.
- Hosted route availability can be controlled separately from embedded WS use;
  software identity cannot be established from spoofable Origin/User-Agent/labels.
- No ID-encoding mismatch identified. Logs lack HTTP access evidence for original
  metadata404; original historical cause remains unknown.
- User confirmed diagnostic PASS:14 and normal settings check works without
  opening an extra composer. Do not claim a behavior fix or reproduce the old event.

Recommend proposed SH01a repair, then SH02/SH03 contract work. See
[server recommendations](document-sharing-server-recommendations.md).

## Completed SH01 confirmation checklist

- User confirmed diagnostic and normal Share/check sequence without extra composer.
- Claude supplied deployed-source/capability inspection. Original [request](document-sharing-server-check.md) retained for context.
- SH01 closed with historical symptom cause explicitly unknown; no server/app behavior changed.

Diagnostic URL:
https://localhost:51888/tests/sharing-settings-diagnostic.browser.html?v=2026-12-11.3
User reported PASS:14 checks. No live service or write calls in fixture. Agent did not run browser.

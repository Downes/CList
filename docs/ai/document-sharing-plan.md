# Shared documents: AI implementation plan and progress

Multi-file LaTeX is a new, separate [LP implementation plan](latex-project-plan.md).
Its project-model/compiler/hosted-editor changes are planned,not part of the confirmed
single-source hosted-editing implementation described here.

Current review2026-12-15:[hosted editor report review](document-sharing-hosted-editors-report-review-2026-12-15.md).
Claude reports Slides/LaTeX editing deployed with105 server tests and isolated browser
checks. Independent public health/capabilities confirm advertised all-format support;
user confirms the hosted Share editing-link workflow;targeted policy/enforcement
checks retain separate evidence. No CList runtime change needed
from report review. Startup phase is closed separately;do not reopen its optimization.


Updated2026-12-12. The adopted contract, server handoff and incremental client
implementation are recorded below. User confirmed invitation opening, Chat workflows,
announcement Cancel, Following and public reading-link publication/stream inspection.
SH10b current client checkpoint is confirmed:2239 Node tests, user22 fixtures/481
checks and normal-app smoke. CList readers are confirmed, while hosted tools and unverified server/
live-service cases remain separate. Historical evidence follows the map.
Preserve the existing service/feature directories and on-demand loading policy.

## Confirmed intent

- Share any supported collaborative document:Collab, Slides or LaTeX.
- Anyone possessing the editing invitation can edit without a CList account.
  Reading links must not grant editing merely by changing a URL suffix.
- Additional user requirement:offer an editing-environment choice, CList only or
  also allow the hosted standalone editor. Adopted:per-document setting, enabled
  by default for new invitation-v1 documents. Keep it independent of recipient rights
  and notification destinations. SH01 must distinguish UI/route availability from
  enforceable server policy; do not claim blocking arbitrary alternative clients
  merely by hiding a standalone route or checking a client-supplied label.
- CList handles recognized links in the correct editor or reader; external users
  use a portable hosted standalone reader/editor. Do not assume an arbitrary
  recipient's CList installation can be detected from an external browser tab.
- Announcements can target the captured active discussion, a discoverable activity
  stream for followers, and one/more selected publication accounts.
- Future groups are lists of people identified by DID. Adopt typed grant subjects
  and a shared authorization boundary now; group membership/proofs/resolution and
  group grants are not required in SH03. Never use follower lists as groups.
- Followers retrieve announcements; never require an inverse follower list,
  recipient tracking or a central notification service. Publication is explicit;
  ordinary draft edits do not automatically publish announcements.
- Chat can create a blank shared document, then announce it in that discussion.
  Preserve existing Start/Save/Cancel review. Recent transcript seeding is not the
  intended default; an optional inclusion control is a later explicit choice.

## Adopted SH02 contract and defaults

Authoritative specification:[shared document and invitation contract](document-sharing-contract.md).
This is an adopted design, not a claim of current server/client support.

Reading means the current document:rich text, slide viewer/presentation, live LaTeX source with optional PDF export and stale-export labeling. Published/exported snapshots remain distinct.
Default social/follower announcements to reading links, Chat collaboration to
editing invitations. Keep access changes explicit and separate from copying or
announcing a link. Show confirmed server access, not inferred permission from URLs.
Initial follower retrieval on opening/refresh; background polling/push is separate.

## Progress map

| Step | Status | Work and exit condition |
|---|---|---|
| SH01 | complete:client tests, user browser/normal confirmation, maintainer deployed-code inspection | Inspect actual server capabilities/standalone routes/permissions, CList-only versus standalone-enabled editing, and reproduce settings-to-composer report. Separate code, mock, HTTP and user-browser evidence; identify server gaps. |
| SH01a | complete:maintainer before/after protocol+SQLite tests and deployment confirmed | Server hotfix:use connection.readOnly, validate against shipped Hocuspocus with actual update-rejection regression; preserve uncommitted server changes and plan reconnect/deployment. Not a substitute for invitation authorization. |
| SH02 | complete:contract adopted;runtime metadata/transport/announcement contracts implemented | Document/grant/announcement contract, explicit formats/rights, hosted-editor default and future DID-group readiness agreed. Runtime producers/consumers now implement the documented sharing subset. |
| SH03 | deployed; capabilities/API confirmed; passive-reader timer fix reported deployed;API states5-second bound;protocol test report not supplied | Server-enforced role-bound invitations, expiry/revocation/active sessions, hosted-editor policy and versioned legacy isolation; typed grant boundary ready for future DID groups, group support explicitly disabled now. |
| SH02a | client preparation complete:42 focused Node pass;user browser PASS21 | Explicit formats, detached descriptor, private syntactic invitation parse and Web Crypto proof. Server protocol/Share behavior not activated. |
| SH03a | complete:31 focused Node pass;user browser PASS36 | Validate/publicly read actual server capability shape; explicit404 legacy only, no credential forwarding or error/schema downgrade. Exact API handoff received;owner/invitation integration recorded below. |
| SH04 | CList and hosted Share editing-link workflow user confirmed;105 server checks reported;public capabilities confirmed;targeted policy/concurrency evidence separate | Type-aware CList read/edit dispatch and hosted equivalents; read goes to reader/presenter/rendered output, never an editable connection. |
| SH05 | owner v1 panel user browser/normal confirmed; toolbar correction confirmed | Unified Share interface:document/access/link/announcement choices, active Chat captured centrally, explicit preparation of local-only documents. Settings checks never invoke Post. |
| SH05a | complete:74 focused Node pass; user PASS:33 and Share confirmed | Retain local CRDT/body/references through first Share; staged editor handoff and source ownership, guarded new owner metadata. |
| SH06 | complete:user PASS2 fixtures and main/pop-out Open in CList confirmed | Actionable document cards in main/pop-out Chat, consistent across editors; truthful sent/not-sent results and provider capability boundaries. |
| SH07 | complete:user PASS24 and no-peer creation/Copy editing link confirmed | Chat Start document:type/title, blank creation, existing draft review, one creation plus independent invitation outcome. |
| SH08 | complete:user PASS31 and Share/Post/Cancel source preservation confirmed | Reuse announcement composer and existing multi-account publishers; preserve document/draft and per-destination results/recovery. |
| SH09 | core complete:user PASS22/14,Following and public reading-link publication/inspection confirmed;live DID discovery round trip not yet confirmed | Extend suitable existing catalogue/outbox into discoverable announcement stream, identity advertisement, follower retrieval/rendering and shared opening. |
| SH10 | implemented-path checkpoint complete:user PASS12 and normal CList confirmed;remaining scope open | Consolidate human/AI docs and regression coverage; combined automated and user browser/normal checks, live rights/write evidence separate. |

Recommended revised order:SH01a enforcement repair, then document/access/opening
foundation through SH05, then Chat, external
publishing and activity stream. Re-scope after SH01 findings; do not invent server
APIs or claim hosted support from client URL generation.

## Architecture and recovery

Reuse editor sharing descriptors/controller, Collab access requests/receipts,
ordinary publication workflow and Chat controllers/adapters. No per-editor parallel
sharing system. Data operations return results/errors; controllers capture original
document/editor/session/Chat/destinations and own lifetime; views own feedback.
Update js/core/clist-types.js and docs/data-contracts.md with any changed contracts.

Never include account credentials in invitations. Editing invitations are intended
document-scoped access grants; forwarding grants the recipient that access. Check
actual server support and possible revocation before selecting a representation.
Preserve identity of the original document and accepted/uncertain write receipts.
Creation, permission changes and each announcement destination have independent
outcomes. Never recreate a document or replay successful/uncertain writes to recover
a failed announcement. Loading code is not authorization to publish or change access.

## Validation and work boundaries

Follow docs/ai/testing.md and docs/ai/publishing.md. Focused relevant Node checks
per implementation step, user-run scoped browser checkpoints, final combined SH10
regression. No agent browser checks unless explicitly delegated. Anonymous edit,
read-only enforcement, synchronization and standalone hosted rendering require
actual server evidence. Mocked client tests establish only their described scope.
Do not create/delete/edit hosted documents or change permissions during SH01.
No commit/push/deployment authorized by saving this plan or beginning SH01.

## SH01 evidence

See [SH01 audit](document-sharing-sh01-audit.md) and the
[read-only server-maintainer request](document-sharing-server-check.md).
21 focused client Node tests passed;14 diagnostic assertions cover404/GET recovery
and explicit Post/composer separation.8 published-source mock assertions checked
anonymous admission and property assignment only; they did not verify Hocuspocus
enforcement. Maintainer deployed-code findings below supersede that inference.
Live metadata for the earlier document now returns200/allow_anonymous=false.
No live permission or content writes. User confirmed PASS:14 diagnostic checks and normal Check current settings does
not open the composer. Claude confirmed deployed code matches five uncommitted
server working-tree files, not GitHub HEAD. Read-only property is wrong and
expiry is unenforced. SH01 complete; original historical composer cause unknown.
No CList/server behavior fix or deployment performed. See the audit update and
[server recommendations](document-sharing-server-recommendations.md).

User subsequently authorized SH01a and requested a Claude fix/test request:
[SH01a server request](document-sharing-sh01a-server-request.md). User then supplied
the maintainer's successful before/after protocol+SQLite test and deployed-fix
report. [SH01a results](document-sharing-sh01a-results.md). SH01a complete; no server
changes/tests/deployment were performed by this agent. Broader SH02+ work remains
planned and requires its next agreed scope. Preserve the legacy-policy limitation.

## SH02 adoption and SH03 handoff

User adopted [contract v1](document-sharing-contract.md), including future DID-group
readiness, and requested [Claude SH03 implementation instructions](document-sharing-sh03-server-request.md).
SH02 design/documentation complete. User sent the request to Claude and authorized
independent client progress while waiting. [Client preparation](document-sharing-client-preparation.md)
adds descriptive formats/typedefs and pure private helpers; existing sharing/links
remain active. HTTP/WS integration and hosted renderers await server results.
User clarified legacy documents are few and theirs:prefer simple explicit migration
over a general compatibility framework; preserve content and report access changes.
No server action, commit or push performed by this agent.

## SH03 deployment review and integration handoff

User supplied deployment summary and authorized CList integration. Live capabilities
confirmed independently; [review and completed client discovery](document-sharing-sh03-review.md).
Hosted rich text only is advertised, not hosted Slides/LaTeX. Exact request/response/
HTTP/WS invitation authentication and operation lookup are missing from the report;
user clarification requested asynchronously. Do not activate speculative access calls.

## Current invitation integration checkpoint

See [implementation and evidence](document-sharing-integration.md). Published API handoff
received; user confirmed36 capability browser checks. Full Node2148 pass. Owner controls,
new-document v1 preparation, invitation-only connections, draft review and richtext Reader
are implemented. Combined browser/manual gate pending. Slides/LaTeX readers remain later
SH04 work. Passive-reader revoke/expiry gap acknowledged by maintainer; periodic revalidation
fix in progress. Confirm interval and tests before server acceptance.


## User confirmation and toolbar correction (2026-12-11)

User confirmed PASS:5 combined browser fixtures. In normal CList, reading and editing
links work and Check current settings does not open the composer. This is user-run
client/live opening evidence, not full server revocation/expiry enforcement evidence.
Removed the unrequested Share button from the top-right command menu in index.html.
Document editor Share controls and their common sharing implementation remain.


## SH06 checkpoint (2026-12-11)

User confirmed the extra main-menu Share button is gone. Main and pop-out Chat now
show actionable document invitations (Open in CList), including format metadata.
Main retains the original private invitation; popup receives only display metadata
and an opaque card ID. Row/session/client lifetime and pending/deduplicated request
guards apply. Cancel/refused opening is not acknowledged as success. A pop-out
opened later does not replay earlier Chat history (unchanged existing limitation).
Chat notifications still require an open peer connection; no offline delivery claim.

Browser URL:https://localhost:51888/tests/document-sharing-chat.browser.html?v=2026-12-11.7
Expected PASS:2 fixtures. Node/client mocks separate from user-run live Chat evidence.
Normal check:with Chat connected and pop-out open, send a document invitation and
confirm Open in CList works from both views, with draft review where required.
No server or publication writes were performed by the agent.

User reports Claude finished passive-reader repair. Independently read updated API:
https://collab.mooc.ca/api/index.md now documents per-message enforcement plus a
proactive5-second revalidation timer, force-closing silent revoked/expired holders
within one interval. This confirms documented behavior, not agent-run protocol
validation; no maintainer test results were included in this handoff.


## SH07 blank creation from Chat (2026-12-11)

User confirmed SH06 PASS:2 fixtures and Open in CList from both Chat views.
Start document now asks title and Collab/Slides/LaTeX type, creates a new blank
v1 resource, opens the correct owner editor and sends its editing invitation to
the captured discussion. It does not copy transcript messages. Existing destination
content uses the shared Open/Save/Cancel review and unchanged-body checks.

Chat controller retains private accepted/uncertain document and invitation receipts.
A failed send leaves the created resource and grant intact; Start document again
explicitly continues the same operation. Lost document responses use owner GET;
lost invitation responses use operation-ID list lookup and the same private proof.
Absent/unconfirmed reads do not trigger automatic POST replay. Session/account/Chat,
editor/draft/resource replacements stop stale work. Public state remains busy only.
Receipts are in-memory, not durable across browser reload or Chat session disposal;
inspect owner document/Share settings after either rather than assuming no write.
Original legacy openCollabFromChat compatibility and transcript helpers remain,
but the normal Chat button selects the new staged creator when available.

Production Slides embed rebuilt; explicit owner opening uses account auth and
captured v1 metadata, while invitation opening stays invitation-only. No new script
files/groups or initial loading policy changes. Core uses the existing preparation,
sharing transport, editor mounting and Chat send interfaces.

Validation:186 focused Node tests pass, zero failures/skips
(outputs/sh07-validation.txt). New staged workflow23 assertions plus actual modal/
creator tests, legacy creation/review, popup, transport, Slides/LaTeX and directory
checks. These mock service/provider boundaries; no agent live document/grant writes,
Chat sends or browser execution. Build succeeds, not proof of live synchronization.

User fixture:https://localhost:51888/tests/chat-document-creation.browser.html?v=2026-12-11.8
Expected PASS:23 checks. Workflow/controller with synthetic HTTP, mounting, review,
Chat delivery and receipts. Actual title/type modal has separate Node coverage.
Normal check:in connected Chat, Start document; choose title/type, confirm blank
content and a new editing invitation card. Test draft Cancel and Save continuation.
With another connected peer, open the card from Chat; repeat with Slides/LaTeX.
Pop-out Start doc uses the same main-window creation flow. Normal actions create
real resources only when the user explicitly chooses Create and share.


## SH07 no confirmed peer delivery correction (2026-12-11)

User confirmed PASS:23 browser checks, then normal creation showed an error although
its document and editing grant had already been created. The Chat sender boolean
means no peer send was accepted; it does not prove peers were absent or delivery.
Creation now succeeds independently of that result. Show Document created with
Copy editing link/Close and a local invitation card; do not claim remote delivery
or automatically retry. The next Start document is a new explicit creation, not an
implicit resend. Uncertain document/grant creation still uses retained read recovery.
This supersedes earlier instructions to retry Start document after no-peer delivery.

42 focused Node tests pass (outputs/sh07-no-peers-validation.txt). User browser:
https://localhost:51888/tests/chat-document-creation.browser.html?v=2026-12-11.9
Expected PASS:24 checks. Then create from Chat with no connected peer:document
opens, a local card and Document created notice appear, and Copy editing link works.
No agent browser execution or live document/grant writes.


## SH08 announcement publishing checkpoint (2026-12-11)

User confirmed SH07 PASS:24 checks, normal creation without a peer and Copy editing
link. Announcement Post reuses existing account selection, publishers, limits and
per-destination results. No publishing adapters or extra Share controls added.

Share composer supplies an editor-owned publication draft with original title,
announcement body and required complete invitation link. References/tags are empty
and localPageId is null:do not inherit source-document reply targets, private tags,
references or local-page publication receipts. The document and its draft remain.

Completion now receives a detached CListPublishingOutcome. Keep composer on partial,
failed, skipped/unconfirmed destinations and newer draft edits. Close only unchanged
owned composer after all destinations are confirmed published. Existing no-argument
completion consumers remain compatible; actual ordinary publication passes outcomes.
Within a retained composer, previously attempted destinations (including ambiguous
failures) cannot be silently resubmitted. Review existing result rows and select only
unattempted destinations, or close/reopen Share to deliberately prepare another
announcement. No automatic publication, grant creation or permission changes.

The shared publishing workflow's optional requiredLink preserves the exact invitation
and fragment at every destination. Shortening uses title plus original full link,
not another destination's post URL. Missing link/oversized link fails that destination
before publish; ordinary posts keep existing limiting behavior. Composer identifies
whether the selected link grants reading or editing.

Validation:51 focused Node pass (outputs/sh08-validation.txt), including actual
controller isolation/completion, composer ownership/partial results, required-link
limits, existing transport/panel/dispatch and directory checks. Mocked publisher/
TinyMCE/service boundaries; no agent browser or live account posts.

User browser:https://localhost:51888/tests/collab-composer.browser.html?v=2026-12-11.10
Expected PASS:31 checks. Real composer/controller/view, simulated publication results,
TinyMCE/session/timers; no external requests or writes. Additional workflow and
publication-controller cases are Node-only.
Normal app:Share a reading link -> Post; check captured link/title and edit the
announcement. Cancel must restore the source editor without losing its content.
If deliberately publishing, select intended account(s) and confirm normal result
rows. Successful unchanged completion restores the document; partial results keep
the announcement. A real post occurs only after the user's final Publish action.


## SH09a explicit follower reads and public announcement projection

2026-12-11. User confirmed SH08 PASS:31, Share -> Post/Cancel and unchanged source.
SH09 is split incrementally:SH09a projection/discovery/reader now; SH09b explicit
publication into the existing catalog/outbox next. This does not complete SH09.

Existing DID #pages-outbox OrderedCollection service is reused. Following adds Read
announcements per person. Only explicit user action reads that one public profile
and its advertised outbox; no inverse follower list, fan-out, background polling,
credentials or invitation resolution. Initial supported discovery is CList did:web
host:users:username profiles; did:key, arbitrary method/path/port profiles, pagination
and signature verification remain unsupported. Missing outbox gets an explanation.
These are public author claims, not proof of identity or current grant authority.

CListDocumentAnnouncement projects only version/id/document identity/server/title/
format, selected invitation link/role, message, publishedAt and optional public
DID/name. Extra fields and unselected authority are dropped. Public serialization
uses existing Create/Document entries with explicit clistAnnouncement extension;
ordinary catalog Article records are ignored by this reader. Server resolve, not
advertised role/format, controls eventual opening. No automatic public projection
or write is triggered by private drafts or by reading.

Discovery bounds processing to200 inline entries and warns about omitted entries;
malformed/mismatched activity, author, resource or selected-link records are skipped
with visible warning. Duplicate IDs are deduplicated. Public reads omit credentials,
reject redirects and suppress referrers; selected-follow/session/reader replacement
expires pending results. Accepted feed ownership transfers to Reader, so closing
Following afterward does not disable its document buttons. Literal cards reuse the
shared invitation-opening path. No new scripts/groups/loading policy changes.

User fixture:https://localhost:51888/tests/document-announcement.browser.html?v=2026-12-11.11
Expected PASS:22 checks. Actual projection/discovery; synthetic HTTP and ownership.
Additional Node cases exercise actual Following/Reader DOM commitment, row transfer,
literal cards and click-only opening. No agent browser/live public reads/writes.
Normal check:Following -> Read announcements. Existing streams will normally show
no shared-document announcements until SH09b publishes them; missing advertised
outbox is explained. Following/Unfollow still work. No live grant/post is needed.


## SH09b explicit public-stream publication (2026-12-11)

User confirmed SH09a PASS:22, Read announcements and unchanged Following/Unfollow.
Invitation rows now offer Public stream. Opening only loads the configured CListBin
implementation and a confirmation panel; no source/public write occurs. The panel
states the selected reading/editing role and that this is public, not followers-only.
The user selects a CListBin account, enters a message and clicks Publish publicly.
Owner metadata and invitation list are reread; revoked/expired/mismatched grants,
changed document/editor/session/account and disabled services block pending writes.
No document/grant is created and no access setting or DID is changed by this flow.

The versioned normalized announcement and target instance are stored encrypted under
CList.keys.DOCUMENT_ANNOUNCEMENT_PREFIX + announcement.id. This is durable explicit
public-disclosure intent, not an ordinary private draft. Existing catalog rebuild
includes these committed intents for its captured target, preserving existing
collection/page entries. OPML contains the selected link; the existing ActivityStreams
outbox contains Create/Document plus clistAnnouncement. Unknown/private fields and
unselected invitation authority never enter the public projection. Later explicit
catalog rebuilds also regenerate this committed public source; no polling added.

Existing pages-catalog metadata now records accountInstance. Existing IDs cannot be
silently redirected to another destination; legacy metadata requires same-origin
published URLs before adoption. Corrupt metadata/announcement sources fail before
remote writes, returned identities/public URLs are validated, and concurrent catalog
updates in one owner session are blocked. Receipt stages retain accepted OPML/AP
results independently of final encrypted metadata saving. Existing catalog transport
is reused, not a second upload implementation. No loading groups/file counts changed.

The selected link's in-memory publication attempt is locked after dispatch. Check
published stream is read-only. Save stream settings can reconcile accepted catalog
metadata without uploading again; it checks original/newer stored values, retains
uncertain saves and does not repeat an unconfirmed settings write. Update existing
stream is an explicit rebuild from the accepted encrypted source, only when both
catalog IDs are already known; it cannot create replacement resources. An accepted
create with lost identity/URL still needs inspection:there is no server operation
lookup for those legacy CListBin creates. This flow never guesses or replays it.
The legacy catalog service lacks remote compare-and-swap; browser locks/source checks
are not a cross-device concurrency guarantee.

If the public outbox URL is already advertised in the DID, followers reuse it. For a
first stream, use the existing Me -> Update DID action explicitly to advertise the
new catalog URL. Nothing edits identity automatically. A failed discovery-metadata
save is distinct from an already-public announcement. Private receipts survive panel
rebuilds in this app instance, not browser reload. Durable source remains encrypted.
Public history/retraction UI is future work; revoking its grant still stops document
access, but cannot withdraw public copies of the announcement or grant-bearing URL.

Validation:206 focused Node tests pass, zero failures/skips
(outputs/sh09b-validation.txt). Includes real controller/view confirmation, encrypted
source/catalog boundaries, metadata-only recovery, existing-only recovery guard,
malformed accepted response, wrong destination/corrupt source rejection, public
catalog -> actual Following parser round trip, collection/page/DID/service regressions
and script invariants. Crypto/storage/publish/HTTP mocked; no agent browser/live writes.

Browser:https://localhost:51888/tests/public-document-announcement.browser.html?v=2026-12-11.12
Expected PASS:14 checks. Actual workflow and confirmation view; simulated grant checks,
source storage/catalog publishing. Additional controller/catalog round-trip/recovery
cases are Node-only. Normal:Share -> reading invitation -> Public stream. Confirm
opening/Close creates nothing. For a document deliberately intended to be public,
Publish publicly, inspect its public stream and Read announcements via an advertised
DID. Final Publish publicly is the user's explicit disclosure/write action.


## Collab editor Share routing correction (2026-12-11)

User confirmed local https://localhost:51888/ and a brand-new document created
in the Collab editor still showed Co-edit link/Read-only link. Root cause was
not document age:mountCollabHeader passed its captured target directly to the
legacy openCollabSharePanel, bypassing the unified invitation-aware dispatcher.
Header now checks the captured original document/server/resource ownership and
calls openEditorSharing with the current owned resource/metadata. No new account,
public write, grant, access-policy conversion or toolbar button is introduced.
New editor-created v1 documents should show Create reading link/Create editing link;
confirmed legacy documents still use their existing panel. Chat creation is not
required. Collab runtime cache bumped to2026-12-11.13.

29 focused Node tests pass (outputs/collab-header-sharing-fix.txt):actual Collab
header glue reaches unified sharing for the same captured resource, rejects stale
auth ownership, plus header/controller/panel/dispatch and directory regressions.
No agent browser/live service writes. User normal gate:reload the local app, open
Share from the Collab editor on the new document, confirm Create reading link and
Create editing link, then Public stream beside the selected created invitation.
Earlier public-stream fixture PASS:14 is user-confirmed; live publication remains
pending this routing correction.


## SH10 implemented-path regression checkpoint (2026-12-11)

User confirmed corrected Collab header shows Create reading/editing link, public
reading-link publication succeeds and the public stream can be inspected. This is
live user evidence; do not relabel the preceding mocked checks as live integration.

Full Node suite:2187/2187 pass, zero failures/skips
(outputs/document-sharing-final-node-validation.txt). Initial sweep had seven failures
because two isolated editor test setups omitted collab_creation's new factory;
updated their dependency loading to match production. Both repaired files pass13
checks and the full rerun passes. Closing fixture cache refresh and new wrapper have
separate asset/reference/inline syntax verification:5/5 pass
(outputs/document-sharing-final-assets.txt). No runtime behavior changes in SH10.

One user closing browser URL:
https://localhost:51888/tests/document-sharing-final.browser.html?v=2026-12-11.14
Expected PASS:12 fixtures, plus aggregate assertions. Real client controllers/views/
workflows; service/network, storage/crypto, publishers/peers/editor libraries mocked
as described by each child. No live service requests, grants, posts or stream writes.
Agent did not execute browsers. User browser/normal closing gate remains pending.

Current user guide:../document-sharing.md. All stages preserve existing service
filenames/loading policy; no commit, push or production deployment performed.

### Remaining implementation and evidence (do not mark the overall plan complete)

- SH04:CList richtext, Slides and LaTeX source readers are user-confirmed. Hosted
  Slides/LaTeX tools remain server/client work. PDF is optional LaTeX export only.
- Reading-holder Copy reading link confirmed (SH05b1:PASS12 and copied link). Editing copy forwarding implemented (SH05b2), gate pending;
  Editing-holder Chat/Post user-confirmed (SH05b3:PASS11 and normal check); reading-holder
  Chat/Post user-confirmed (SH05b4:PASS13, normal and live updates). Owner administration must
  never be exposed through holder credentials. Legacy document conversion/reissue
  remains explicit, not a silent policy change.
- Owner document directory format routing user-confirmed (SH05c1:PASS17 and normal);
  richer title/preview/empty metadata and
  retained link UX remain separate follow-ups.
- Local Collab draft promotion:74 focused Node tests and user PASS:33/share confirmation;
  no claim of general migration, merge or every editor format's local promotion.
- Invitation role/anonymous/owner/hosted-policy/revocation/expiry protocol matrix:
  server API documents proactive5-second revalidation; detailed maintainer results
  for silent reader revoke/expiry were not supplied. Legacy SH01a tests are separate.
- Live multi-person/guest/editor-type synchronization, social-account announcement
  writes and DID-advertised Following-to-new-publication round trip are not established
  by Node or mocked browser tests. User confirmed only the live cases listed above.
- Public history retraction UI, broader DID discovery, pagination and cross-device
  catalog concurrency remain future work. No privacy claim beyond selected explicit
  disclosure and actual server authority; copies of public links cannot be recalled.


## SH05a local-draft promotion (2026-12-12)

User confirmed final SH10 PASS:12 fixtures and normal CList functions. Next priority
is body/reference preservation before finishing remaining readers. Inspection found
that first Share on a local Collab editor called ordinary connection replacement,
which destroyed its local editor/Y.Doc and constructed an empty document. This slice
adds a guarded promotion path only for that local-header Share action.

The same live Y.Doc and clist_refs map become the remote document. Current global
references are mirrored through existing mirrorCollabReference without clearing the
reference list or replacing its live objects. Edits made while preparation waits
remain in that live document. Existing connection/provider/editor construction is
shared with ordinary connections; no parallel transport or server change.

A candidate TipTap editor is built on a detached native surface with the retained
Y.Doc and existing collaboration/cursor extensions. Only after construction and
ownership checks succeed does the view commit its DOM, aliases transfer and old
local editor release. The retained Y.Doc is never destroyed by candidate rollback.
Setup failure releases candidate resources and keeps the original editable surface;
retired callbacks cannot repaint it. Failures after handoff retain accepted shared
content. Later authentication feedback does not discard the editor body; connection
status/persistence remain separate from in-memory preservation.

Promotion requires logged-in invitation-v1 owner metadata. A private WeakMap binds
confirmed creation to that exact local resource/server/store/token. Another existing
remote or legacy document with the same name is rejected, not overwritten or merged
silently. Anonymous/unsupported server promotion is visibly blocked with draft kept.
Confirmed metadata can be reused after client setup failure without another POST;
an unconfirmed create is not replayed or assumed to belong to this draft. Other
explicit Blank/open/Chat creation and ordinary remote connections keep their existing
semantics. This does not add a general migration/merge or undo/caret-history guarantee.

Validation:74 focused Node tests pass, zero failures/skips
(outputs/collab-local-promotion-validation.txt). New lifecycle cases use actual
bundled Yjs and a second independent Y.Doc; provider/editor/DOM handoff mocked in
Node. They check text/reference identity, updates in both directions, late edits,
setup/authentication failure, retired callbacks and post-commit chrome failure.
Actual Collab header glue is executed in the preparation fixture through owner
metadata creation and unified sharing, verifying retained body/Y.Doc/ref list.
No agent browser execution or live service/document/grant writes.

User fixture:
https://localhost:51888/tests/collab-local-promotion.browser.html?v=2026-12-12.1
Expected PASS:33 checks (27 shared Yjs/provider-fixture assertions plus6 real bundled
TipTap/native DOM cases). Network/provider and independent-peer transport simulated;
no real accounts, servers or invitations. Node73 earlier run was superseded by74.
Normal:reload local CList, open Collab while status is local document, type distinctive
text BEFORE first Share and add a reference. Share should retain the text and Refs.
Create/open a reading link in CList to verify the shared body reached the real server.
Existing remote documents should still open and share normally. User confirmed PASS:33 checks and Share works properly (2026-12-12). The local
Collab promotion gate is complete; other formats and the entire sharing plan are separate.


## SH04a shared Slides reader (2026-12-12)

SH05a user confirmed PASS:33 and sharing works. Slides reading invitations now use
CList's existing shared Reader connection (invitation proof only, mode=read, no
ambient owner token or kvstore parameters). Renderer loads on demand, mounts no
Write editor, creates no seed content and makes no Yjs writes. Read replacement,
navigation/authentication failure and stale dependency loads use existing cleanup.

Extracted the existing presenter renderer/style/image/shape helpers to Slides
src/presentation.js. Editor previews/exports and the new src/reader.js share them;
current-document lookup preserves editor snapshot replacement. Viewer shows current
slides, Previous/Next and live updates; deletion selects the remaining first slide.
Destroy removes update listeners and controls. Existing image/shape/text validation
is reused. Create reading link is enabled for Slides; no claim of server-hosted
Slides support (server advertises hosted richtext only). LaTeX reader remains next.

Validation:136 focused Node tests pass, zero failures/skips, including all Slides
Node tests, shared Reader, invitation entry/panel, opening, sharing dispatch and
script inventory. outputs/slides-shared-reader-validation.txt. Built embed assets
with npm run build:embed --prefix slides/clist-slides-poc. Real bundled renderer/Yjs
and independent peer; Node DOM/provider/network simulated. No agent browser or
live service writes. Prior full-suite baseline remains separate.

User gate pending:
https://localhost:51888/tests/slides-shared-reader.browser.html?v=2026-12-12.2
Expected PASS:16 checks, native DOM and real bundled renderer/Yjs, simulated peer.
Normal:reload CList; create/open a Slides document with text, Share -> Create reading
link -> Open in CList. It must display in Read with navigation and no editing tools,
while Write retains its document. Existing Slides editing/presentation/export should
still work. Live synchronization/authorization beyond reported checks remains separate.


## Slides startup correction (2026-12-12)

User reported PASS:16 for the read-only viewer, but normal Slides startup failed:
sharedTarget is not defined. A connection-only parameter had been referenced in
the editor's local initialization branch. Removed that check only at startup;
invitation connection seeding restrictions remain unchanged. A Node regression
executes the actual startup block: reproduced the ReferenceError before the fix,
passes afterward for default local, seed:false and remote-connect startup.
137 focused Node tests pass; embed rebuilt. Evidence:
outputs/slides-shared-reader-startup-validation.txt. No agent browser execution.

Updated browser fixture also mounts/destroys the real full editor in both local
seed modes, in addition to the previously confirmed16 reader assertions:
https://localhost:51888/tests/slides-shared-reader.browser.html?v=2026-12-12.3
Expected PASS:22 checks. User run pending. Reload normal CList and retry opening
Slides, editing and Share -> Create reading link -> Open in CList. Normal Slides
and live sharing remain pending; the earlier viewer PASS does not establish them.



## Slides editor Share control (2026-12-12)

User noted there was no Share control in Slides. The removed global header button
was not a replacement for a service-owned control. Slides now has a labelled Share
button in its own toolbar, through options.onShare and the captured Slides controller.
It prepares collab-core on demand, preserves the current Y.Doc/body/references and
uses openEditorSharing/the existing invitation panel. No global Share button added.

First Share uses prepareCollabOwnedDocument's localDraft guard with the actual Y.Doc:
reject another existing v1/legacy identity and unsupported/anonymous creation; retain
confirmed creation receipts and do not replay uncertain writes. Existing owned remote
resources reuse their connection. Invitation-held decks cannot create owner grants;
forwarding remains deferred. Session/editor/document replacement expires preparation.

151 focused Node tests pass, zero failures/skips:
outputs/slides-share-control-validation.txt. All Slides tests plus sharing adapters,
owned preparation, Reader, entry/panel, opening, dispatch and script inventory.
Actual startup and connection/controller paths execute with mocked provider/HTTP/DOM;
real bundled Yjs checks retain deck identity/content. Embed rebuilt. No agent browser
or live service writes. Recovery initializer fixture supplies the new callback dependency.

Updated user fixture:
https://localhost:51888/tests/slides-shared-reader.browser.html?v=2026-12-12.4
Expected PASS:28 checks:16 reader assertions,6 real editor startup/cleanup assertions,
6 toolbar Share visibility/dispatch/release assertions. The fixture's onShare callback
is simulated; normal CList validates actual document preparation and invitation UI.
Reload CList, open Slides, add distinctive text, click Share in the Slides toolbar.
Confirm text remains, Create reading link appears, and Open in CList shows the deck
in Read while Write remains unchanged. If a remote name already exists, local draft
is retained with an error; choose a fresh document name in connection settings.
Browser/normal gate remains pending; previous user PASS:16 covers only the reader.



## Slides first-Share identity and feedback (2026-12-12)

User confirmed PASS:28, but live Share failed because the default presentation name
matched an existing legacy server document. The collision guard correctly kept the
local deck. The Share controller received false instead of the error, so feedback
was too easy to miss.

First local Share now allocates a UUID-based name through existing expandDocId/slides
namespace. Wrapper-private WeakMap keys the name by exact Y.Doc and destination/
authentication source; retries retain that identity (including unconfirmed creation),
not a new automatic attempt. Different local decks get distinct names. Ordinary
Connect/existing owner resources retain their explicit naming. Existing collision,
uncertain-write and session guards remain. Metadata uses the presentation title or
Untitled presentation independently of its storage identity. The mapping is transient,
not a new persisted cross-reload migration/receipt guarantee.

Local Share connection failures propagate to the captured controller's visible error
modal, with console logging and the original deck kept. Other Connect feedback is
unchanged. No old legacy content or server settings changed; no live writes by agent.
153 focused Node tests pass, zero failures/skips; embed rebuilt:
outputs/slides-sharing-identity-validation.txt. All Slides Node tests and sharing/
owner preparation/entry/panel/reader/opening/dispatch/inventory checks. New cases
execute actual wrapper name allocation and controller error feedback with mocks.

User fixture:
https://localhost:51888/tests/slides-shared-reader.browser.html?v=2026-12-12.5
Expected PASS:32 checks (previous28 plus4 real-editor preparation-failure/content
preservation assertions). No real server writes. Reload normal CList; open Slides,
add text, Share -> Create reading link -> Open in CList. Share should open its panel
without colliding with the old presentation document, and body should remain.
User browser/normal gate pending; earlier PASS:28 is recorded separately.



## Reading invitation Open in CList (2026-12-12)

User confirmed PASS:32 for Slides fixture. Create reading link worked, but the share
panel had no Open in CList action despite earlier manual instructions. Added that
button for active retained reading invitations in supported richtext/Slides formats.
It calls existing window.openCollabUrl with the exact link and captured lifetime,
rejects duplicate pending opening and stale/revoked controls, and closes the original
panel only after accepted opening. Errors remain visible. No editing-link shortcut,
new invitation, automatic announcement or Write replacement is added by the button.

32 focused Node tests pass, zero failures/skips:
outputs/sharing-open-reading-link-validation.txt. Actual panel controller/view,
entry/Reader, sharing dispatch, Slides reader/controller and script inventory.
New panel checks include Slides reading action, exact-link handoff, close after
success, visible failure, stale controls and no editing-link action. Transport/opening
is mocked in panel checks; existing Reader/entry cases are separate. No agent browser
or live writes. Normal user confirmation remains pending.

User fixture:
https://localhost:51888/tests/collab-invitation-panel.browser.html?v=2026-12-12.6
Expected PASS:28 checks. Reload normal CList, Slides -> Share -> Create reading link.
Open in CList should appear in that reading invitation's row. Click it and confirm
Read shows the slides, navigation works and Write retains the deck.



## Read in CList and pane visibility (2026-12-12)

User confirmed PASS:28 sharing-panel checks and button presence. Reader was hidden
because Write was maximized. Renamed the reading invitation action Read in CList.
Accepted richtext/Slides reader mounting now calls revealReaderPane through the
existing pane controller. Generalized existing reveal(surface='write') rather than
adding service-specific layout code. Desktop hidden Read restores split and closes
its left drawer; existing visible split is retained. Mobile closes drawers and shows
Read. Write DOM/content are retained; existing revealEditorPane keeps default behavior.

44 focused Node tests pass, zero failures/skips:
outputs/shared-reading-pane-validation.txt. Pane state/controller/view, shared reader
reveal after accepted mount, panel/entry, dispatch, Slides and script inventory.
Geometry/viewports/provider/network are simulated; no agent browser/live writes.

User browser fixture:
https://localhost:51888/tests/collab-invitation-panel.browser.html?v=2026-12-12.7
Expected PASS:34 checks (28 panel plus6 pane reveal assertions). Real DOM; pane
geometry/preferences/viewport simulated. Reload CList; maximize Slides Write,
Share -> Create reading link -> Read in CList. Confirm Read is visible with shared
slides and Write retains its deck. Normal app/mobile visual confirmation pending.
Recipient intent:another CList user can open the reading invitation in their own
Read pane; richtext/Slides currently supported. LaTeX reading and extending this
invitation contract to collections/lists remain further work, not implemented here.



## Slides reading confirmation (2026-12-12)

User confirmed PASS:34 checks for collab-invitation-panel.browser.html?v=2026-12-12.7
and that Read in CList works. This completes the scoped Slides reader/pane visibility
browser and normal-app gate. Automated evidence remains44 focused Node tests in
outputs/shared-reading-pane-validation.txt, separate from user browser evidence.
No broader multi-user/server authorization or full-suite claim. Next remaining
reader slice is LaTeX; hosted Slides/LaTeX tools remain separate server work.


## Shared LaTeX source reader (2026-12-12)

User clarified: shared LaTeX reading means live source, not rendered PDF. PDF is
strictly an optional export which a read-only holder may generate. Contract updated;
this overrides earlier rendered-LaTeX plans. Source stays visible, literal and
noneditable, updated from Y.Text latex-source. No CodeMirror/Write mounting, seeding,
reference clearing or shared-data writes. Read in CList reveals Read using the same
invitation-only connection and pane controller as richtext/Slides.

Reuse latex_controls.js/controller and latex_controls_view.js for source reading
and optional PDF export, with compileLatexSource unchanged. Existing latex feature
registration loads on demand, without initializing its editor/vendor CodeMirror.
Export is explicit and sends the captured source to the existing texcompile service
using the reader's own CList sign-in, never the invitation proof. Guests can read
source without login; current compiler requires sign-in. No automatic compilation,
PDF preview or source disclosure to the compiler on opening. Generated PDF is a
separate download with freshness text; source edits mark an earlier export stale.
In-flight exports keep captured source/revision. Duplicate exports share one job;
failed/non-PDF responses keep previous export; navigation/closed viewers discard
late completions, unobserve source and release object URLs. No automatic retry.

82 focused Node tests pass, zero failures/skips:
outputs/latex-shared-reader-validation.txt. All LaTeX tests, invitation connection/
entry/panel/Reader, sharing adapters/dispatch, panes and script inventory. Real Yjs
and independent peer; compiler/PDF bytes/provider/DOM and sign-in boundaries mocked.
Actual reader glue checks optional compile sign-in separately from invitation auth.
No agent browser, production document/grant/compile/export writes or visual PDF proof.

User browser:
https://localhost:51888/tests/latex-shared-reader.browser.html?v=2026-12-12.8
Expected PASS:25 checks:19 controller/Yjs/export lifetime plus6 native view checks.
Peer/compiler/PDF output simulated, no account/service writes.
Normal:reload CList; open an existing connected LaTeX document, Share -> Create
reading link -> Read in CList. Confirm literal source in Read updates with edits,
is not editable there, and Write retains its document. Optional Export PDF should
produce a download (requires CList login); no PDF replaces the source. Change source
after export and confirm stale-export label. Export is an explicit real compiler
request; no automatic one occurs on reading. Browser/normal gate pending.


## LaTeX browser fixture markup correction (2026-12-12)

User saw inline test code printed instead of results. A literal closing script tag
inside the source-escaping sample prematurely terminated the HTML module. Split the
sample string so the HTML parser cannot treat it as markup; production code unchanged.
Added a regression that extracts the actual HTML module, checks its complete result
code and parses its async body.9 focused Node tests pass (LaTeX reader and script
inventory), outputs/latex-reader-fixture-markup-validation.txt. Earlier82-test reader
validation is separate. No agent browser execution.

Corrected URL:
https://localhost:51888/tests/latex-shared-reader.browser.html?v=2026-12-12.9
Expected PASS:25 checks. Browser/normal source-reading confirmation remains pending.



## LaTeX editor startup title correction (2026-12-12)

User confirmed PASS:25 source-reader fixture twice, but normal editor startup failed.
Console identified server Invalid document title. captureLatexConnectionTarget retains
title as a DOM identity and titleValue as captured text; the owner metadata adapter
incorrectly forwarded the DOM element as title. Fixed that adapter to pass trimmed
captured titleValue, falling back to the document's local name. Captured DOM identity
and preparation lifetime guards are retained; no stored data shape changes.

Startup popup now displays the actual error rather than always claiming a network
failure. Expired preparation remains silent; console logging remains.82 focused
Node tests pass: all LaTeX tests, owner preparation, invitation transport/reader/entry/
panel and script inventory. outputs/latex-startup-title-validation.txt. New actual-
adapter tests check DOM/title text distinction, fallback and original capture; actual
startup catch tests check visible cause and expired silence. No agent browser/live
service writes. Existing source-reader fixture PASS:25 remains separate evidence.

Reload normal CList (latex.js cache marker2026-12-12.10), open LaTeX and confirm it
starts. Then Share -> Create reading link -> Read in CList; source should appear in
Read while Write retains its document. Normal app confirmation remains pending.
No request to repeat the unchanged25-check fixture for this adapter-only correction.



## LaTeX source reading confirmation (2026-12-12)

User confirmed the LaTeX reading link works properly after the startup-title fix.
Together with their earlier PASS:25 source-reader fixture, this completes the scoped
LaTeX source-reading browser/normal gate. Latest targeted automated evidence is82
Node tests in outputs/latex-startup-title-validation.txt; different earlier82-test
reader run is separate. Optional live PDF export, anonymous/multi-user authorization
matrix and hosted tools are not established by this confirmation. Source, not PDF,
is the shared reading document. No agent browser/live writes.


## SH05b1 reading-holder link forwarding (2026-12-12)

LaTeX user confirmed normal reading after PASS:25. Next incremental holder step:
shared richtext/Slides/LaTeX readers offer Copy reading link. The original resolved
portable reading invitation is passed privately through entry -> shared reader ->
clipboard closure, never presentation state, references or DOM text. No link is
reconstructed from document identity; no owner token/API, grant creation, role
upgrade, settings or publication. Explicit copying forwards the same authority.
Editor invitation forwarding and Chat/Post holder controls remain separate work.

Copy button near Reader header uses existing clipboard helper and captured reader
lifetime. Duplicate clicks share one pending copy; old/closed/auth-refused readers
cannot copy. Late feedback is suppressed after replacement. Clipboard dispatch
already accepted cannot be recalled. Server revocation still governs future use of
any copied invitation. Only resolved read-role entry exposes this labelled control;
a higher-authority editing invitation is never mislabeled as a reading link.

Shared clipboard helper now returns true/false while retaining existing feedback;
logs failure without copied text. This permits caller-owned feedback without false
success when clipboard rejects. Prior callers ignoring its result retain behavior.

61 focused Node tests pass, zero failures/skips:
outputs/shared-reading-forward-validation.txt. Forwarding controller/view and
clipboard return semantics, actual Reader lifecycle/entry, sharing/preparation,
editor dispatch, LaTeX/Slides and script inventory. Clipboard/provider/transport/
Node DOM mocked; no agent browser, clipboard, grants or live writes. Existing
source-reader confirmations remain separate. No full-suite claim.

User fixture:
https://localhost:51888/tests/shared-reading-forward.browser.html?v=2026-12-12.11
Expected PASS:12 checks. Real DOM/action/view; clipboard and authorization simulated.
Normal:reload CList; open a reading invitation for a shared document. Copy reading
link should appear near its title. Copy and paste into an unsent plain-text draft
to confirm the original invitation, then open that reading link through existing
CList opening/Chat flow. No owner settings or new invitation should be offered.
Switch Read to another feed/document: old controls must no longer work. Browser/
normal gate pending. A newly copied link retains original revocation/expiry limits.



## Reading-link copy confirmation and hosted-viewer follow-up (2026-12-12)

User confirmed PASS:12 forwarding fixture and that the original reading link copies
correctly. SH05b1 scoped browser/normal copy gate is complete. External copied links
reach the Collab server landing page; missing hosted Slides/LaTeX viewers are separate
from CList Read and do not invalidate the copy result. Owner-setting restrictions
and lifecycle behavior have automated/fixture evidence; no new live authorization
matrix or full-suite claim.

User requests a future Claude implementation request to finish server viewers.
Prepare it at a later agreed step:Slides read-only presentation/navigation, live
read-only LaTeX source (PDF strictly optional export), existing invitation-only
role/expiry/revocation enforcement including passive connections, no ambient owner
credentials, and preservation of server uncommitted changes. Reuse existing renderer/
contracts where practical; retain server/client and real/mock test distinctions.
No request sent and no server changes made in this confirmation turn.



## SH05b2 editing-holder copy forwarding (2026-12-12)

Shared editing entry passes the original portable invitation privately to Collab,
Slides or LaTeX openSharedDocument as an optional third argument. A shared resource
factory checks edit mode/role/kind and matching invitation ID, then returns an
accessSettings:false,forwardOnly:true resource with only the exact editing link.
No manufactured read link, new grant, owner metadata/access request, role upgrade or
announcement. Resource links are intentionally forwardable authority, not account
credentials. No proofs are added to presentation state or document content.

Collab/LaTeX resources are pinned to their live lifecycle/editor identity and reset
on replacement. Slides captures provider/document/auth ownership in the bundle;
registry handles forwarding through the same Share controller. Share on an invitation
now opens a copy-only panel, bypassing owner capability/access discovery. Settings
controls are hidden and data operations refuse access writes. Chat/Post/activity
are explicitly refused for forwardOnly resources; those holder workflows remain
separate. Missing link roles cannot copy. Clipboard rejection is not a success.
Owner documents keep their existing invitation administration.

97 focused Node tests pass, zero failures/skips:
outputs/editing-invitation-forward-validation.txt. All LaTeX tests plus forwarding,
actual Collab/Slides/LaTeX opening adapters/resource guards, entry exact-link handoff,
owner-dispatch bypass, sharing/preparation, Slides reader/connection capture, reading
copy and script inventory. Embed build passes. Provider/HTTP/clipboard/Node DOM
mocked; no agent browser or live service/clipboard writes. No full-suite claim.

User fixture:
https://localhost:51888/tests/editing-invitation-forward.browser.html?v=2026-12-12.12
Expected PASS:13 checks. Actual shared factory/controller/view; clipboard, owner
API and session simulated. No external requests/writes.
Normal:reload CList and use Open in CList on a Chat card containing an editing
invitation (existing card, or Chat -> Start document to create one explicitly).
After opening through the invitation, Share should show one editing link and Copy,
without owner settings or link creation. Copied link must match that invitation.
Try another editor format if available. Owner-mode Share should retain normal
Create reading/editing link and settings controls. Browser/normal gate pending.



## Share -> Chat local card and bounded invitation history (2026-12-12)

User could not test editing invitation forwarding because owner Share -> Chat with
no peers returned No connected peers to send to and showed no local card. New
sendCollabInviteReceipt / controller.inviteReceipt distinguish sent/failed peer
attempts from local card acceptance. Share opts into that receipt: always attempts
one local invitation card in the captured active chat, even with zero peers, and
reports local-only versus accepted/uncertain peer delivery truthfully. Preview
failure does not replay transport. Old sendCollabInvite synchronous boolean contract
and Chat Start document behavior are retained to avoid duplicate fallback cards.
No offline delivery queue or automatic future-peer replay is implied.

Each Create link is a separate invitation, not replacement. Share now shows total/
active counts, reuse guidance and a bounded scrollable history. Existing Copy/Chat/
Post rows can be reused when their private links remain available. No invitation
was automatically revoked/deleted or rewritten; owner may explicitly revoke extras.
The server cannot recover old private links after reload. User's existing grants
remain intact.

57 focused Node tests pass, zero failures/skips:
outputs/chat-invitation-local-validation.txt. Actual outgoing controller/bridge,
sharing controller/view and owner dispatch, Chat creation, editing forwarding,
cards and script inventory. Peers/transport/card preview/clipboard/HTTP and Node
DOM mocked; no live user messages, grants or server writes by agent.

User fixture:
https://localhost:51888/tests/chat-invitation-local.browser.html?v=2026-12-12.13
Expected PASS:11 checks (5 local/peer receipt plus6 panel/status/list checks), real
DOM/CSS; peers/transport and invitation API mocked. Contains an intentional local
preview failure case to verify no transport replay; a console error for that case
is expected. Normal:reload CList, join/create a Chat, open owner Share and reuse an
existing editing invitation's Chat button. With no peers, a local invitation card
should appear and status should say nobody received it. Open in CList on that card,
then Share should offer the original editing link/Copy without owner controls.
Invitation list should scroll within the panel and explain creating versus reuse.
New user browser/normal gate and previous SH05b2 gate remain pending.



## SH05b3 editing-holder Chat/Post (2026-12-12)

User confirmed PASS:11 and normal Chat local invitation behavior works perfectly.
Owner Share -> Chat receipt/list fix gate complete. Next holder slice enables Chat
and Post in the editing-invitation Share panel, with existing captured discussion,
local/peer receipt and announcement composer/publishing paths. Uses the exact original
edit link; no reading link manufacture, grant creation, owner capability/access
request or public-stream owner workflow. Actual publication still requires explicit
account selection/Publish; fixture/Post Cancel do not publish anything.

Shared resource adds invitationHolder:true (accessSettings:false, links.edit only).
forwardOnly remains an optional copy-only restriction, no longer the default for
editing holders. Slides Share recognizes invitationHolder and bypasses local owner
preparation. All three service lifecycle guards remain. UI explains that recipients
holding this edit link can edit and only owner can change access. No active discussion
means no Chat control. Changed discussion or expired document/session rejects old
handoffs. Holder public-stream publication remains explicitly refused.

93 focused Node tests pass, zero failures/skips:
outputs/editing-invitation-announcements-validation.txt. Actual holder resource/
controller/view, registry/owner bypass, Slides Share, entry, owner panel, composer,
Chat dispatch, publishing controller/workflow and script inventory. Boundaries for
Chat/HTTP/clipboard/TinyMCE/publication simulated; no agent browser or live posts,
grants, messages or writes. Historical copy-only tests still run explicitly.

User fixture:
https://localhost:51888/tests/editing-invitation-announcements.browser.html?v=2026-12-12.14
Expected PASS:11 checks:exact editing-link Chat/Post, local receipt, owner isolation,
missing read/public stream/access rejection, changed discussion and stale source.
Real DOM/controller/view; all external actions simulated. An intentional changed-
discussion error may appear in console. Normal:reload; use Open in CList on the local
Chat editing-invitation card from the previous check, then Share. Chat should add a
card locally with the same editing invitation. Post should open its announcement
composer with that editing link; Cancel should preserve the shared document. No
need to create a new invitation, publish to an account or open the server's standalone
viewer. Owner settings/new link controls remain absent. Browser/normal gate pending.



## SH05b3 confirmation and Chat test correction (2026-12-12)

User confirmed PASS:11 editing-invitation announcements fixture and that normal
Chat/Post behavior seems to work properly using a newly generated invitation.
Scoped browser/normal gate complete. Earlier instruction to reuse an existing
Chat card after reloading was incorrect: current Chat cards are session-only and
disappear on reload. This is a test-instruction correction, not authorization to
persist private Chat history. No repeat test required and no persistence added.

For future manual checks that require a reload, create/open the test chat and its
invitation card afterward. Within the same session, reuse an existing invitation
when its link is available rather than creating another solely to repeat an action.
Automated evidence remains93 focused Node tests in
outputs/editing-invitation-announcements-validation.txt, separate from user evidence.
No full-suite, remote receipt or durable Chat-history claim. Hosted server viewer
handoff to Claude remains pending for a later agreed step.



## SH05b4 reading-holder Chat/Post (2026-12-12)

After SH05b3 user confirmation, shared reading views now offer Share reading link
alongside Copy reading link. Opens the existing captured sharing panel with only
links.read; exact original invitation/mode/ID are retained. Shared factory supports
strict read or edit wrappers; a read holder cannot become an edit resource. Owner
access settings, new grants and public-stream owner publication remain unavailable.
No new invitation or announcement is created by opening Share.

Reuse openEditorSharing, generic sharing controller/view, local/peer Chat receipts,
existing announcement composer/publishing workflow. Optional resource.editorName
labels reading-link context while editorType captures the unrelated Write context
for existing composer ownership/restoration. links.edit/read are individually
optional for single-role holder resources. Public state has no private link proof.
Reader header action deduplicates readiness, expires with its reader and disables
on disposal; late failures cannot repaint another document. Generic notice now
states read versus edit authority accurately. Copy-only optional behavior retained.

95 focused Node tests pass, zero failures/skips:
outputs/reading-invitation-announcements-validation.txt. Reading-holder factory/
controller/view and actual Reader header lifecycle, unrelated Write capture, edit
forwarding, shared entry, composer, Chat, publishing controller/workflow and inventory.
Transport/clipboard/TinyMCE/provider/Node DOM mocked. No agent browser, real messages,
posts, grants or production writes. No full-suite claim.

User fixture:
https://localhost:51888/tests/reading-invitation-announcements.browser.html?v=2026-12-12.15
Expected PASS:13 checks; real sharing controller/view, external actions simulated.
An intentional changed-discussion error may be logged. Normal:reload, then join/create
Chat (cards/session disappear on reload). Open an owner document's reading invitation
inside CList via Read in CList, then Share reading link near the Read title. Chat
should add a local reading-invitation card. Post should open an announcement with the
same reading link; Cancel should leave both Read and unrelated Write intact. No
actual publication needed, no outside standalone viewer test. Create only one test
reading invitation if none is privately available in this session. Gate pending.



## SH05c1 owner document browser format routing (2026-12-12)

User confirmed PASS:13 reading-holder announcements, normal Chat/Post, and observed
live Read updates while editing. SH05b4 scoped browser/normal gate complete; this
is not a separate-user authorization matrix. Next selected directory rows now read
owner v1 metadata before mounting and route richtext/Slides/LaTeX to the matching
existing editor/openSharedDocument path. ID spelling never determines v1 format.
List endpoint remains unchanged; this only routes rows actually returned by server.
Richer list metadata/preview/empty indicators and any missing server listing remain
separate work. Current public API documentation read to outputs/collab-api-directory-
review.md; no owner credentials used by agent.

Only explicit404/409 can lead to legacy lookup; legacy existence is confirmed before
showing a Collab/Slides/LaTeX/Cancel format chooser. No silent legacy policy migration
or namespace inference. Deleted/inaccessible/mismatched/unknown-format rows stop
before opening rather than recreating a document. Existing draft Open/Save/Cancel
review and captured session/panel/row opening generation retained. Cancel propagates
false through document controller. No new document/grant write is added by browsing.

Mount-only initializeEditor gains optional captured openingExistingDocument hint,
passed to handler as second initialize argument only when explicitly selected.
Default calls retain their original one-argument account semantics. LaTeX uses this
hint to suppress fresh blank document creation while opening an existing/invited
document. Its getContent returns empty before a resource exists, allowing shared
review; ordinary editor startup is unchanged. This hint is not authorization or
cancellation of asynchronous service mounting. Existing editor queue guards remain.

164 focused Node tests pass, zero failures/skips:
outputs/collab-document-routing-validation.txt. All editor-* and latex-* tests plus
routing/directory, preparation, invitation entry/owner/Reader and script inventory.
New cases execute metadata choice/routing, legacy dialog, actual queued initializer
hint/account semantics and LaTeX startup block. Providers/HTTP/editor mounts/draft
review and Node dialog builder mocked; no agent browser/production document/grant
writes. No full-suite claim.

User fixture:
https://localhost:51888/tests/collab-document-routing.browser.html?v=2026-12-12.16
Expected PASS:17 checks; native choice UI/shared modal helper, metadata/editor mounts
simulated. No server calls or creation. Normal:reload, Load -> Collab documents;
open existing richtext, Slides and LaTeX entries if present and confirm correct
editor/content. Confirm Open/Save/Cancel review for content already in the selected
editor. Legacy entries ask which editor; Cancel should leave current editor intact.
If a newly created document is absent from list, report it rather than creating
another:server listing/preview support is not assumed. User gate pending.



## Document-routing fixture modal dependency correction (2026-12-12)

User browser failed at routing fixture line18: no generic-modal existed. Standalone
fixture loaded ui.js's buildDialogModal but omitted showModal, which main CList
normally supplies from interface.js. Added an explicitly simulated modal host before
the real builder. Production routing code unchanged. Node routing test now executes
the actual extracted interface showModal and actual shared dialog builder, rather
than substituting both; added fixture dependency-order regression.
15 focused Node tests pass (routing, document list and inventory), recorded in
outputs/collab-document-routing-fixture-validation.txt. Earlier164-test implementation
run remains separate. No agent browser/live writes.
Corrected user URL:
https://localhost:51888/tests/collab-document-routing.browser.html?v=2026-12-12.17
Expected PASS:17 checks. Browser/normal directory-routing gate remains pending.



## SH05c2 descriptive document icons (2026-12-12)

User confirmed PASS:17 corrected routing fixture and normal opening works perfectly;
SH05c1 scoped gate complete. Requested list icons matching document type. Reader now
preserves optional explicit format from list response, instead of discarding it.
View uses Collab/groups, Slides/slideshow, LaTeX/functions and neutral description
for missing/unknown formats, with type tooltip/accessible label. Never infer v1 or
legacy format from namespaced IDs. On-click authoritative metadata routing remains
unchanged. No extra per-row metadata requests or stored record writes introduced.

Coverage depends on actual server list metadata; client cannot truthfully label a
legacy row without recorded format. Add explicit format in list responses to pending
Claude server handoff for full typed coverage. Legacy unknown rows retain explicit
editor choice. Preview/title/empty detection remain separate server work.

16 focused Node tests pass: directory/view, routing and inventory,
outputs/collab-document-icons-validation.txt. Actual icon/label/selection view with
mocked list HTTP and Node DOM. No agent browser/live API writes.
User fixture:
https://localhost:51888/tests/collab-document-icons.browser.html?v=2026-12-12.18
Expected PASS:8 checks. Typed and unknown fixtures, real DOM, mocked list metadata.
Normal:reload, Load -> Collab documents; types supplied by server should have matching
icons. Missing format stays neutral. If every entry is neutral, server list format
metadata is not available; this client-only change does not manufacture it. Gate pending.



## SH05c3 server list metadata handoff (2026-12-12)

User confirms normal document-list icons remain neutral and requests one focused
Claude task now, in parallel with client work. Request prepared:
[Server list metadata request](document-sharing-list-metadata-server-request.md).
It covers explicit owner-list format, read-only legacy content classification,
unknown/ambiguous null cases, owner isolation, preserving all uncommitted/server
work, isolated tests, API docs and graceful deployment. Hosted Slides/LaTeX viewers
remain separate. No request transmitted by this agent and no server changes made;
user forwards the request to Claude. Await return report before claiming real icon
coverage. Client supports metadata already; no per-row network lookup was added.


## SH10b consolidated current sharing checkpoint (2026-12-12)

Current client sharing paths have incremental user confirmation through reading/
editing links, live Read updates, Chat local cards, holder Chat/Post and typed owner
opening. Server metadata/icon completion and hosted viewers remain separate pending
Claude work; no overall server/security completion claim.

Full Node command:node --test tests/*.test.cjs
Result:2239/2239 pass, zero failures/skips.
Evidence:outputs/document-sharing-current-node-validation.txt. Includes all current
root *.test.cjs tests, not Python, browser or live-service validation. No code fix
was required for this run. Combined wrapper paths (22 unique existing children)
and inline syntax checked separately; git diff --check passes. No agent browser,
clipboard, accounts, messages, grants or publication writes.

One user browser URL:
https://localhost:51888/tests/document-sharing-current.browser.html?v=2026-12-12.19
Expected PASS:22 fixtures, plus an aggregate assertion count. Sequential isolated
children cover prior12 sharing fixtures and10 additions:local promotion, Slides,
LaTeX source, reading copy, edit forwarding, local Chat, holder editing/reading
announcements, directory routing and icons. Real bundled libraries/Yjs/native DOM
where noted; accounts/storage/HTTP/peer delivery/compile/publication are simulated.
Intentionally rejected/failure cases may log console errors. Child failure names
and details remain visible in the combined page; no full live-service claim.

Normal smoke after reloading:startup, editor choices, existing shared Read/Write,
Share/Chat, Post -> Cancel and Load -> Collab documents remain usable. Create/join
Chat after reload; old cards are not restored. No need for an actual account post
or new invitation if an existing private link is available in the current session.
Neutral real list icons are expected until Claude supplies server format metadata;
icon fixture uses synthetic explicit formats. User consolidated gate pending.

Remaining:server format-list report and real icon confirmation; standalone hosted
Slides/LaTeX-source viewers; richer title/preview/empty list data; explicit legacy
migration/reissue if desired; detailed server authorization/revoke/expiry matrix;
live multi-user/guest/publication/discovery evidence and future public-history work.
Do not silently expand this checkpoint into those features or mark all work complete.



## SH10b user confirmation (2026-12-12)

User confirmed the consolidated browser run PASS:22 fixtures,481 checks, then normal
CList looks to be working after the requested smoke check. SH10b client checkpoint
is complete. Evidence is separate:full Node2239/2239, zero failures/skips
(outputs/document-sharing-current-node-validation.txt); user browser22/481; user
normal-app confirmation. No additional tests or production writes in this recording
turn. No commit/push requested.

This does not close server-list metadata/real icon coverage (Claude request prepared),
hosted Slides/LaTeX-source viewer handoff, richer previews/titles/empty data, explicit
legacy migration, or outstanding detailed server/live multi-user authorization and
delivery/discovery evidence. Do not mark the entire sharing plan complete.



## SH04 hosted reading viewer handoff prepared (2026-12-12)

Next server step prepared at user's request to continue:
[Hosted Slides/LaTeX source reader request](document-sharing-hosted-readers-server-request.md).
Self-contained handoff ZIP at outputs/collab-hosted-reader-handoff-2026-12-12.zip:
REQUEST.md, README, source dependency graph/catalogs, existing compiled ESM/CSS/worker,
shared Slides fixture, available license notice and SHA256SUMS. No account credentials,
real invitation proofs or user content. User sends package to Claude; agent sent no
external message and made no server changes.

Scope:standalone live read-only Slides navigation/presentation and literal live
LaTeX source. PDF strictly optional export, not reading view. Reuse existing renderer
and invitation-only protocol, preserve actual readOnly enforcement and passive
expiry/revocation bound. hostedReaders may expand only after working routes/tests;
hostedEditors does not gain Slides/LaTeX. Coordinate with pending list metadata work
before editing/rebuilding same service; preserve all dirty work/data. Separate
server/protocol/hosted-browser matrix and graceful deployment/report requested.

Artifact verification only (no client runtime changes):packaged ESM reader exports
load in Node without editor mounting;17 packaged files verified from ZIP against
SHA256SUMS. ZIP131778 bytes, SHA256:
70b48b93e36abf2c01d43ef0a8d930d3866f90abbdb53ad6bbe56f3069600321.
Existing client checkpoint remains2239 Node, user22 browser fixtures/481 checks and
normal-app confirmation. No extra browser run required for this handoff preparation.
Server implementation/deployment/user hosted-viewer confirmation remain outstanding.


## Hosted reader release review (2026-12-13)

Claude report reviewed:[review](document-sharing-hosted-readers-report-review-2026-12-13.md).
Maintainer reports deployed Slides/LaTeX source readers,97 server protocol/storage
tests (identity stubbed) and isolated Chrome tests. Agent independently verified
public health/capabilities only:hostedReaders all3, hostedEditors richtext, groups
false. List-format metadata also reported deployed; normal user icons/viewers remain
to be checked. User asked Claude directly to implement editing; no competing request.

Client Share reading/editing capability caption separated;16 focused Node tests
pass (outputs/hosted-reader-report-client-validation-2026-12-13.txt). No agent browser
or user document access. Earlier2239 Node and22/481 browser checkpoint is separate.
Normal:reload Share and verify accurate reader/editor wording; check existing valid
reading links in a separate browser tab for hosted Slides/live LaTeX source, and
Load -> Collab documents icons. No need to create invitations if valid saved links
are available. Existing panel fixture remains34 checks:
https://localhost:51888/tests/collab-invitation-panel.browser.html?v=2026-12-13.1
It is mocked and does not establish hosted server behavior. Editing remains Claude's
ongoing separate task, not implemented by this client caption change.



## Live icons/read confirmation and icon preference (2026-12-13)

User confirms real document types now display correctly and a standalone reading
link works perfectly (format not specified in that confirmation). Completes the
real list metadata/icon integration check; maintainer's separate hosted browser
matrix remains distinct. User requests a plain question mark for unknown types and
a Slides icon that does not resemble video. Changed unknown to question_mark and
Slides to co_present (presentation board); labels/tooltips retained, metadata-only
type selection unchanged.16 focused Node tests pass (directory/routing/inventory),
outputs/collab-document-icons-2026-12-13-validation.txt. No agent browser/live writes.
Reload Load -> Collab documents to check appearance. Optional affected fixture:
https://localhost:51888/tests/collab-document-icons.browser.html?v=2026-12-13.2
Expected PASS:8 checks. Final visual preference confirmation pending; no full-suite
rerun for icon-only change. Hosted editing remains Claude's independent task.

## Hosted editor completion review — 2026-12-15

Reviewed Claude's2026-12-13 report against adopted contract;see linked review above.
Reuse/roles/availability distinction align. Public GET health/capabilities confirmed
all3 hosted editors without touching documents. Existing client capability handling
needs no code change. Server tests/browser observations remain maintainer evidence;
no agent browser runs or production writes. contentRevision,groups,service resource
limits and server Git checkpoint remain distinct follow-ups. User production smoke
for Slides/LaTeX edit links,two-way updates,read-only links and hosted policy pending.

## Hosted Share workflow accepted — 2026-12-15

User confirms people outside CList can use the Share editing invitation in the
hosted editor. User reports server changes committed/pushed. Basic hosted editing
integration accepted; no additional client code required. Specific policy toggles,
revocation/expiry and exhaustive concurrency are not newly claimed user tests.
Client report-review/progress updates included in requested push;server repository
commit is separate. Other deferred sharing work remains recorded above.

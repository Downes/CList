# S10i Collab selective loading

2026-12-10; incremental children, reorder after evidence. Document Share behavior
(404/Check settings opening composer) is deferred in roadmap.md; loading work must
not redesign or diagnose that flow here. Preserve existing MVC and publication rules.

| Child | Status | Scope/gate |
|---|---|---|
| i1 | user confirmed PASS:19 and normal account/editor flows | Move setup-only workflow from core to Collab account group; remove setup's core dependency. Actual4-script registration without editor/network; fixture19 plus normal account/editor checks. |
| i2 | audit complete; i2b user confirmed PASS:20 and normal flows; i2c user confirmed PASS:27 and document links; i2d user confirmed PASS:25 and both creation paths; content review confirmed PASS:17; Save continuation user confirmed PASS:24; persistent confirmation user confirmed PASS:27 and normal flow | Audit/prepare common editor-sharing compatibility entry APIs and local/shared editor, file/link/invite/chat/Etherpad and LaTeX consumers. Capture original editor/resource/session/input before waits. Preserve loaded synchronous/boolean contracts and parked resources. Keep core eager while entry work is tested. |
| i3 | user confirmed PASS:14 and normal flows | Make editor-sharing implementation demand-only after its common entry/visibility hooks are covered, using existing loader and controllers. Preserve existing panel/actions without reviewing deferred behavior. No new loader or mount lifecycle. |
| i4 | i4a fixture21/editors user confirmed; i4b fixture22/cold editor and browser checks user confirmed; editor layout user confirmed PASS:8; document-list scrolling user confirmed PASS:6 and normal app | Mark remaining collab-core28 demand-only only after all common consumers use prepared entry points. LaTeX depends explicitly on core; account setup must not force editor code. Test production profile/order, first local/shared/native/link/invite use, errors/retry/stale captures and normal user flows. |
| i5 | complete within recorded scope | Consolidate actual selection/ownership evidence and normal confirmations. Do not infer remote synchronization, iframe/library success or live service behavior from mocks. |

Current groups: core28 is demand-only; editor-sharing dispatch1 is demand-only
and requires core + common entry. Setup4 is
account-scoped and depends only on account-registration-shared. Workflow functions
collabSetupRequest/requestCollabRegistration have only setup/account consumers.
No function bodies, URLs, account shapes, policies, service registration algorithm
or access/publication behavior changed in i1. No new editor mount cancellation claim.

## i2a audited consumers and preparation order

Audit only; no runtime edits or new validation claims. i1 fixture19 and normal
Collab account/Collab + LaTeX transfer checks are user-confirmed.

| Consumer | Current path and required preparation |
|---|---|
| Editor picker/direct initialization | editor-switch.js ensureEditorImplementation already uses the shared group loader and caller guard. Keep metadata discovery available before implementation. Verify Collab metadata/group and local/shared selection when core omission is proposed. |
| Native file representation | editor-load.js selectEditorRepresentation already ensures a missing handler with the captured file operation guard. Preserve content-first routing, representation selection, drafts and metadata. |
| Shared toolbar visibility | editor-sharing.js owns refreshEditorShareButton, notifyEditorSharingChanged, observer and shareActiveEditor. Keep visibility notifications common; they must not load Collab merely to decide whether a button is visible. |
| Shared toolbar/Etherpad/LaTeX Share | openEditorSharing currently captures resource/editor/account/switch/session before opening the existing panel; Etherpad and LaTeX call it. Keep that capture before any new readiness wait. Do not recapture a replacement resource after loading. Preserve Promise/error contracts; preserve deferred panel behavior. |
| Document links | collab.js installs the delegated /doc/ link interceptor and exports openCollabUrl. A common entry must keep the existing recognition/normalization behavior and capture the original link/owner before waiting. Remove the old listener when moving it to avoid double dispatch. |
| Chat invite cards | dynamicp2p_cards.js checks window.openCollabInvite at action time. Common compatibility entry must retain captured invite and row/session validity through readiness. Keep existing card controller and feedback. |
| Start document | dynamicp2p_collaboration.js captures open API, transcript and discussion before its microtask and has an owned guard. Its common entry must pass ownership through readiness, retaining those captured inputs and duplicate-action behavior. |
| Collection to Collab | collection-browser.js checks openCollabWithCollection, awaits flattening, checks current then dispatches. Retain original collection/session and flattened input through loading; propagate returned completion into the existing action wrapper so failures remain visible. |
| LaTeX implementation | Manifest already explicitly requires collab-core. Keep it: its preparation reuses createCollabConnectionPreparation and other core capabilities. Do not remove dependency merely to reduce counts. |

Implementation slices (each gets relevant Node checks, fixture and user gate):
1. i2b: separate common sharing visibility/compatibility entry from its panel dispatch
   implementation, keeping core eager. Reuse startup.ensureGroups; no second loader.
2. i2c: prepare common document URL/invite entries and move link listener once.
3. i2d: prepare chat/collection creation entries with captured input and caller guards.
4. i3: demand-load sharing implementation after common entry tests pass.
5. i4: demand-load core only after all cold-entry consumers above are covered.

Loaded entry paths must preserve existing return/dispatch semantics. Readiness
rejection must leave an explicit retry possible and never replay a service write.
Keep credentials and document bodies in private captures, not presentation state.
No generation guard cancels an editor mount, provider connection or accepted write.
This source audit does not prove browser initialization, remote sync or service API
behavior; future fixtures must distinguish mocked delivery from actual script evaluation.

## S10i2b common editor sharing entry - user validation pending (2026-12-10)

Split editor-sharing.js (common visibility, notifications, capture/readiness and
compatibility APIs) from editor-sharing-panel.js (existing captured panel dispatch).
New editor-sharing-entry group requires only editor-framework; editor-sharing still
requires that entry and collab-core. Both implementation groups remain eager.
Missing dispatch uses the existing startup.ensureGroups(['editor-sharing'], guard);
loaded dispatch keeps its immediate return. Capture original editor/handler/account/
switch/session/resource and copy public links before waiting; reject replaced owners.
Errors propagate to existing callers for feedback and explicit retry. No provider
request, publication behavior, account shape or deferred Share panel logic changed.

706 focused Node tests pass (outputs/editor-sharing-entry-validation.txt), including
all account profiles, startup/loading, editor and existing Share regressions. Shared
new fixture20 uses actual common entry with synthetic resources/session and mocked
readiness/dispatch. No actual lazy script delivery, panel, browser, live services,
clipboard or publication evidence from that fixture. Existing 18-check shared panel
regression passes in Node with external effects mocked. Inventory388/foundation15/
automatic common241/all configured328; ten demand groups still defer60 scripts.

User fixture: https://localhost:51888/tests/editor-sharing-entry.browser.html?v=2026-12-10.25
Expected PASS:20 checks. Reload local CList; confirm editor choices and normal
Collab/LaTeX opening/text transfer. Do not test the deferred document Share flow.
After confirmation: i2c common URL/invite entries; core omission still waits.


## S10i2c common Collab URL/invite entry - user validation pending (2026-12-10)

i2b user-confirmed: PASS:20, editor choices and Collab/LaTeX opening/text transfer.
Moved unchanged opening normalizer into common collab-entry with new collab-entry.js.
Core now requires this common entry; its29 implementation scripts remain eager.
The entry exports existing openCollabUrl/openCollabInvite APIs, keeps the original
public input/session/editor/account/switch/handler/caller before loading, and uses
startup.ensureGroups(['collab-core'], guard). Loaded calls retain the existing
opening controller. Duplicate waiting requests coalesce; newer intent expires old
waiting work; failures show existing-style modal feedback and permit explicit retry.

Moved the existing delegated /doc/ listener out of collab.js exactly once. Original
link attachment/href guards persist after handoff. Chat cards pass their existing
row/session guard through the common API and opening controller. Intentional editor
selection remains controller-owned; entry waiting guards are not carried across
that intentional switch. Provider preparation/lifecycle, parsing rules, connection
routing and document Share behavior remain unchanged. No new mount cancellation claim.

710 focused Node tests pass (outputs/collab-entry-validation.txt), including actual
Collab adapter preparation/connection routing with vendor/transport mocks, actual
chat-card caller bridge, account profiles/startup/loading and earlier editor/Chat
regressions. New shared fixture27 evaluates common entry/normalizer; implementation
opening and script readiness are mocked. No browser/live collaboration/provider or
external-write evidence is inferred. Inventory389/foundation15/common242/all configured329;
ten demand groups still defer60 scripts. Core29 + entry2 replaces core30 plus1 file.

User fixture: https://localhost:51888/tests/collab-entry.browser.html?v=2026-12-10.26
Expected PASS:27 checks. Reload local CList; confirm Collab/LaTeX opening and transfer,
and open an existing document link or chat invite if available. No document Share
workflow test requested. After confirmation:i2d chat/collection creation entries.


## S10i2d Chat/collection creation entries - user validation pending (2026-12-10)

i2c user-confirmed: PASS:27; Collab/LaTeX opening and text transfer work; document
links open correctly. Chat invite live use was not reported; retain its fixture/
Node ownership evidence separately.

Chat Start document and collection Open in Collab now have common compatibility
entries. They reuse the same createCollabEntryController and captured owner helper
as URL/invite entries, with input/dispatch supplied explicitly. No second loader:
startup.ensureGroups(['collab-core'], guard) remains the readiness mechanism.
Moved collab_creation_workflow.js to common entry3; core28 still stays eager. Its
existing collection presentation projection is shared by input capture and creation
preparation. Preserve detached transcript/name/member URL/title before waits, stored
membership extensions, and the existing slug/title/sanitized seed behavior.

Creation controller receives the caller guard through selection, connection, invite
and delayed seeding. Chat passes its existing session/discussion/transcript-surface
ownership and retains explicit false results. Collection action passes its existing
panel/session guard and awaits opening, retaining busy/error handling until settled.
Loaded dispatch retains existing return semantics; retry is explicit, never automatic.
The 800 ms seed delay remains heuristic. Guards do not cancel provider mounts, remote
connections or accepted writes; expired caller simply prevents later owned effects.
Document Share behavior remains deferred and unchanged.

723 focused Node tests pass, including account-profile/startup/loading regressions,
actual adapters with vendor/transport mocks, creation seed/ownership, Chat and
collection bridge/completion checks. Output:outputs/collab-creation-entry-validation.txt.
New shared fixture25 evaluates common entry and presentation capture with readiness/
creation implementation mocked. No agent browser, remote document, provider or live
chat evidence. Inventory unchanged389/foundation15/common242/all configured329;
core29->28 and common entry2->3. Ten demand groups still defer60 scripts.

User fixture: https://localhost:51888/tests/collab-creation-entry.browser.html?v=2026-12-10.27
Expected PASS:25 checks. In local CList, try Chat Start document and a collection's
Open in Collab control; confirm the expected transcript/collection content appears.
These normal checks use the existing creation behavior and can create documents.
No document Share workflow test requested. After confirmation:i3 demand-only shared
panel dispatch; keep core eager until its separate omission gate.


## Start document content review - user validation pending (2026-12-10)

User confirmed i2d PASS:25 and normal Chat Start document/collection Open in Collab
content, then requested a choice before replacing an editor with content. Selected
policy: Start, Save or Cancel; no transfer of the existing document into the new one.

Before creating/reconnecting, the creation adapter checks the actual selected
Collab resource. Empty resource proceeds; nonempty resource uses existing
buildDialogModal with Start/Save/Cancel and Cancel focus/Escape. Start authorizes
the existing creation action. Save calls the existing playSave controls and stops
creation; it does not assume saving completed or automatically resume. Cancel
keeps the resource. Both Chat and collection creation pass through this review.
Existing transcript/collection seed behavior is otherwise retained; the old
document body is not transferred. Link/invite opening and deferred Share untouched.

Review retains exact editor/docId/server and selected/caller ownership. Content
updates during review expire its Start/Save controls; old controls cannot act on a
new document. Listeners/observer are released on settlement and closing/replacing
the dialog cancels it. Connection preparation/writes only follow accepted Start.
No claim that a generation guard cancels already-dispatched provider operations.

51 focused Node tests pass: review, actual adapter with mocked vendor/transport/
dialog choices, existing creation/capture, Chat/collection and Save controller.
Output:outputs/collab-creation-review-validation.txt. New fixture17 exercises real
review helper/view/shared builder; editor resource and Save handoff are synthetic,
modal mounting mocked. Node uses a small dialog stand-in. No agent browser or live
provider, document/save writes. Manifest counts/loading policy unchanged.

User fixture: https://localhost:51888/tests/collab-creation-review.browser.html?v=2026-12-10.28
Expected PASS:17 checks. Normal CList: with content in Collab, Start document should
offer Start/Save/Cancel. Cancel retains content; Save opens normal Save controls
without starting a document; Start continues existing new-document behavior.
Confirm blank Collab does not prompt. Loading work waits for this correction gate.


## Save then create continuation - user validation pending (2026-12-10)

User confirmed content-review fixture17 and normal Start/Save/Cancel, then required
Save to resume the pending document creation after actual success. This supersedes
the earlier Save-and-stop policy.

Generic save-panel.js now offers playSaveAndWait(current), a private captured
continuation around the unchanged no-argument saver dispatch. Opening Save does
not count as completion. Explicit saved/downloaded results can settle it once;
failed/cancelled/unknown/metadata-error results cannot resume creation. Pending
service controls/keepOpen and explicit retry are preserved. Closing Save, stale
editor/document/session/caller or a superseding continuation cancels the old wait.
No credentials, callbacks, bodies or service receipts are added to presentation
state. Ordinary Save without a continuation retains its existing behavior.

Collab review awaits this continuation and rechecks its original resource/content
ownership. Confirmed Save shows 'Document saved. Creating the new document…' and
continues the captured creation once. Browser download receipt shows 'Download
started. Creating the new document…'; it is handoff, not proof of disk persistence.
Newer document edits during Save are preserved by rejecting automatic continuation.
Existing creation/seed/provider ownership and deferred Share behavior unchanged.

98 focused Node tests pass (outputs/save-continue-validation.txt): shared Save
completion/retry/cancellation, actual Collab adapter with mocked saves/vendor/
transport, review, existing creation/Chat/collection and local-page/file/Dropbox
save regressions. New review fixture24 uses actual review/view/shared dialog with
synthetic Save completion and editor resource. Node dialog is a small stand-in;
browser modal mount is mocked. No agent browser or live write evidence inferred.
Manifest inventory/loading policy unchanged.

User fixture: https://localhost:51888/tests/collab-creation-review.browser.html?v=2026-12-10.29
Expected PASS:24 checks. Normal local CList: with an existing document's content,
Start document > Save > choose destination and complete Save. Confirm success
message and automatic creation of the pending document. Cancelling Save must not
start it. Start/Cancel behavior remains available. Loading work awaits this gate.


## Save confirmation visibility - user validation pending (2026-12-10)

User confirmed review fixture24 and automatic Save-to-new-document continuation.
The transient identity-bar message was not noticed. Keep it and also render a
persistent role=status notice at the top of collabDiv, with shared Dismiss button.
It starts with 'Document saved. Creating the new document…' and becomes 'Document
saved. New document created.' after an owned connection succeeds. Download receipts
retain the accurate 'Download started' prefix. New creation/error clears old notice;
no timer hides it. No Save, creation, provider or selective-loading policy changes.

37 focused Node tests pass: review/controller/actual Collab adapter with mocked
provider and Save, plus shared Save controller. Output:outputs/save-message-validation.txt.
Shared fixture24->27 adds persistent location/accessibility, completion text and
dismissal assertions. No agent browser/live write evidence.

User fixture: https://localhost:51888/tests/collab-creation-review.browser.html?v=2026-12-10.30
Expected PASS:27 checks. Normal CList: Start document > Save > finish saving;
confirm a persistent confirmation above the Collab editor and its Dismiss button.
Automatic continuation is already user-confirmed; loading work waits for display gate.


## S10i3 shared panel dispatch demand loading - user validation pending (2026-12-10)

User confirmed persistent Save confirmation fixture27, visible message and automatic
continuation. Content review and Save continuation corrections are now user-confirmed.

Production change only: mark editor-sharing (editor-sharing-panel.js, one file)
onDemand. Common editor-sharing-entry remains eager, retaining toolbar visibility,
notifications and original-resource capture. Its existing shared ensureGroups call
loads dispatch on first action. Core28 remains eager; no new loader, service scripts,
Save/creation behavior or deferred document Share logic changed.

Inventory389/foundation15/common241/all configured328;11 demand groups defer61
scripts. This omits one dispatch script, not the core Share controller/view/request
files or Collab core. No measured latency improvement claim.

742 focused Node tests pass (outputs/editor-sharing-demand-validation.txt): account
profile matrices, startup/loading, real dispatch late evaluation and earlier
Collab/editor/Chat/Save regressions. Fixture14 uses production manifest/loader and
evaluates actual panel dispatch on first action, with common delivery/resources/
HTTP/clipboard/Post mocked. It renders the existing Etherpad panel without access
API, clipboard or publication action. Common toolbar refresh does not load code;
second action does not replay delivery. No agent browser or live integration evidence.

User fixture: https://localhost:51888/tests/editor-sharing-demand.browser.html?v=2026-12-10.31
Expected PASS:14 checks. Reload local CList; confirm editor choices, Collab/LaTeX
opening and normal document behavior including Save continuation/visible message.
No live document Share workflow test requested; that behavior remains deferred.
After confirmation:i4 audit/final cold-entry coverage before core omission.


## S10i4a Collab account schema ownership - user validation pending (2026-12-10)

User confirmed i3 fixture14 plus editor choices, Collab/LaTeX opening and Save
continuation/visible message. Final core-consumer audit found the Collab generic
account edit schema still registered only by collab.js. Account setup readiness
alone would not register that schema after future core omission.

Move the unchanged schema declaration/namespace initialization from collab.js into
collab_account.js, alongside its existing custom setup factory. Retain type,
instanceFromKey, WebSocket key, title/permissions definitions and defaults exactly.
No stored account shape or service behavior changes. Core28 stays eager for this
preparation slice; no further omission or inventory/count changes. Common account
catalogue/type selection still uses existing account readiness and generic form.

63 focused Node tests pass (outputs/collab-account-schema-validation.txt): actual
four-file setup registration without core now asserts real schema/fields, setup
and account form/panel/flow regressions, Collab adapter preparation with provider
mocks, configured profiles and manifest order. Shared boundary fixture19->21.
No agent browser, account save/registration or live editor/service evidence.

User fixture: https://localhost:51888/tests/collab-setup-boundary.browser.html?v=2026-12-10.32
Expected PASS:21 checks. In local CList, open an existing Collab account edit form
without saving (if available); confirm normal fields, and confirm Collab/LaTeX
still open. No new account/service writes required. After this gate: complete
cold-core evaluation/first-entry coverage, then core demand omission.


## S10i4b Collab core demand loading - user validation pending (2026-12-10)

i4a user-confirmed: boundary fixture21; Collab/Slides/LaTeX open normally. Existing
account edit form was not explicitly reported; schema registration/fields have Node
and fixture evidence. No account-write or live provider claim is inferred.

Mark core28 onDemand after common URL/invite/creation, editor discovery, account
schema and sharing readiness preparation. Final audit also found the Collab documents
Load descriptor in core: move discovery to common collab-entry.js, retain the real
implementation in CList.collabDocumentsLoader and delegate after existing shared
ensureGroups. Capture original session/editor/account/handler plus Load controls/
file-load ownership before waiting. Reject stale controls and propagate errors to
existing loader feedback; retry remains explicit. Late registration does not replace
the descriptor or create duplicates. Existing document browser internals unchanged.

Core28 evaluates on first editor/native-file/link/invite/Chat/collection/browser
request via existing readiness. LaTeX explicitly requires core; Slides/account
setup remain independent. Generic sharing dispatch can request core as its declared
dependency. No new loader algorithm, fake editor handler, provider lifecycle or
deferred Share behavior change. Schema stays in account module.

Inventory389/foundation15/common213/all configured300;12 demand groups defer89
scripts. Common and all-configured counts fall28 from241/328. Total unchanged;
no measured startup latency claim.

746 focused Node tests pass (outputs/collab-core-demand-validation.txt), including
all account profiles, actual28-script late core evaluation in production order,
metadata/dependency/Load discovery, existing connection/creation/Save/Chat regressions
with providers and transport mocked, stale Load controls and explicit retry.
New fixture22 evaluates actual core scripts through real graph/loader with common
delivery mocked; no editor mount, dynamic vendor import or live service/write.
It checks late registration, stable APIs/menu, delegated browser method binding
and no replay. Cold entry seam tests and actual adapter mocks remain separate.

User fixture: https://localhost:51888/tests/collab-core-demand.browser.html?v=2026-12-10.33
Expected PASS:22 checks. Reload before first-use paths: Collab editor; LaTeX editor;
Load > Collab documents. Confirm Slides/choices remain normal; check existing
document links, Chat Start document/collection Open in Collab and Save continuation
with visible confirmation. Fresh reloads distinguish first-use from already loaded
core. No live document Share workflow test requested. After confirmation:i5 evidence
consolidation and remaining dependency/startup review.


## Collab editor layout correction - user validation pending (2026-12-10)

User confirmed core demand fixture22 and fresh-reload Collab/LaTeX/Load Collab
documents. Reported editor extending below viewport and tags spanning bottom;
references could not be checked. Remaining normal paths were not explicitly
reported in that message. Pause consolidation for layout confirmation.

Collab mount declared column flex CSS but applied inline display:block, disabling
its scrolling flex child. Mount now applies flex; root and scrolling editor zone
have min-height/min-width0. Shared write pane can shrink in both axes; tags bar
and row have width constraints and tag input uses a shrinkable basis rather than
a hard minimum. Retain existing document DOM/resources and shared button styling.
No editor mounting lifecycle, references data, loading policy or Share changes.

56 focused Node tests pass (outputs/collab-layout-validation.txt): mount/controller,
actual adapter with vendor/provider mocks, editor switching and tags. They do not
measure browser geometry. New standalone layout fixture uses actual shared CSS/
Collab mount view and synthetic long content/tags in a bounded pane; it measures
scroll/containment and Refs visibility at normal/narrow widths. No live library,
service request or write; full application geometry remains user verification.

User fixture: https://localhost:51888/tests/collab-layout.browser.html?v=2026-12-10.34
Expected PASS:8 checks. Reload normal CList, open Collab and long content; confirm
editor scrolls inside its area, tags stay inside the write pane and Refs is visible
and opens references. Check at narrower pane width as well.


## Collab document-list scrolling - user validation pending (2026-12-10)

User confirmed editor layout fixture8: internal editor scrolling, contained tags
and visible/working Refs. New issue: Collab documents list extends below viewport;
server entries include opaque IDs and apparently empty documents.

Right drawer now uses column flex: command/status headers do not shrink and
right-content takes remaining height instead of100% plus headers. Internal overflow
remains on the existing shared content region, making final rows reachable.
Document view shows returned document count; missing title is labelled Untitled
document with local ID, and row title retains full identifier. This is display
only, not renaming or inferred content/empty metadata.

Current list request adapter retains id/title only; actual server metadata beyond
that is unverified. Client creation connects even when there is no seed content;
which operations caused stored empty records remains unconfirmed. Better saved
titles/previews/empty-state metadata need server-contract investigation (roadmap).
No changes to remote resources, document identity, writes or deferred Share behavior.

19 focused Node tests pass: document browser, cold core/Load entry and actual
adapter with transport/provider mocks (outputs/collab-documents-layout-validation.txt).
New fixture6 uses actual CSS/list view and50 synthetic rows to measure drawer
containment/internal scroll, final-row reachability/selection and count/title
fallback. Geometry and normal app confirmation remain user-run, not Node evidence.

User fixture: https://localhost:51888/tests/collab-documents-layout.browser.html?v=2026-12-10.35
Expected PASS:6 checks. Reload CList, Load > Collab documents, scroll to the end
and confirm every row is reachable. Server title/preview work remains outstanding.


## S10i5 consolidation complete; S10j1 video audit (2026-12-10)

User confirmed document-list fixture6 and scrolling to final Collab row in normal
CList. Close the Collab loading stage within recorded evidence: core fixture22 and
fresh-reload Collab/LaTeX/Load; earlier link/creation/transfer, Start/Save/Cancel,
Save continuation/visible message, editor layout8 and list layout6 confirmations.
Account edit-form manual result and live invitation/synchronization are not newly
claimed. Server titles/previews/empty-record investigation and deferred Share
behavior remain roadmap work, separate from selective loading.

29 focused Node consolidation tests pass (outputs/collab-consolidation-validation.txt):
production manifest/selection/loader and actual late core registration plus document
browser with service effects mocked. Current inventory probe:389 total,15 foundation,
213 automatic common,300 all configured,12 demand groups/89 deferred files. These
are script-selection counts, not measured latency or full-suite/live validation.
No production code changed in consolidation.

S10j1 audit: youtube.js + peertube.js total3261 bytes, register only synchronous URL
parsers consumed by ui.js getVideoEmbedUrl during feed-row rendering. They perform
no transport, player construction, account or session setup themselves. Retain them
common: deferring two parsers would require changing synchronous generic rendering
for negligible code omission. This does not change the renderer's existing lazy
iframe behavior or promise no external requests by rendered players. Future video
API/player implementations should use a separately audited demand group. No
service-specific enable/disable algorithm is introduced.

Next:S10j2 public-feed consumer/discovery audit before omission; preserve public
feed collections, reader/row contexts, account-free entry reasons and editor loading.
No new browser gate for this documentation/audit-only step.

# S10: independent feature loading

## Selective-loading closeout - complete: Node and user checks passed (2026-12-10)

User confirmed translation entry fixture19 and normal preference/toggle/translation,
then authorized completing remaining implementation before one combined test set.
This supersedes the intermediate per-child browser gates for this closeout.

Final runtime changes: translation workflow1 onDemand; Event editor1 onDemand.
Calendar publish helper moves to its own common group; calendar data/browser/ICS4
and account-scoped subscriptions2 retain behavior. Common Event opening entry uses
existing loader, captures owner/session/reader/editor/event/caller, preserves durable
event identity, coalesces duplicate waiting edits and rejects stale targets. Loaded
opening returns existing switch promise; actual handler/savers register late.
Calendar/collection actions return/await that completion. These guards cover code
readiness, not cancellation of queued or service-owned asynchronous editor mounting.
No event data/publishing/Save protocol change and no new enablement algorithm.

Audit of remaining common roots and explicit reasons:docs/ai/selective-loading-closeout.md.
Final inventory389 total/15 foundation/206 automatic common/293 all configured;
17 demand groups defer96 files. Counts are not latency measurements. Deferred
Collab Share, server titles/previews/empty documents and Google access remain roadmap
items; no server/deployment/git publication work in this closeout.

Full Node suite: PASS 2103/2103, zero failures/skips (outputs/selective-loading-final-validation.txt). Initial run found one outdated account-panel fixture loading the former Public Feed hook module; corrected it to use the common entry and reran the full suite successfully. User reported PASS:14 fixtures and all normal CList checks passed (2026-12-10). Command:

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | ForEach-Object { 'tests/' + $_.Name }
node --test @testFiles
```

One user browser URL: https://localhost:51888/tests/selective-loading-final.browser.html?v=2026-12-10.46
Expected PASS:14 fixtures, followed by aggregate assertion count. Runs isolated
fixtures sequentially in one visible iframe; no paid/live API, publishing, account
import or event writes. Actual local scripts/graph and layout geometry where stated;
HTTP/services/storage/contexts/editor mounting are mocked as each fixture describes.
Do not equate this with normal-app or live service coverage.

After browser fixture, normal CList checklist:reload; confirm translation preference/
toggle/first translation, Calendar view, first Event picker/Add/Edit and existing
collection event opening. Confirm Event/ICS choices remain independent of Calendar
subscription enablement. Spot-check Read/Find, public feeds, editors/Collab, summary,
Chat and Save as configured. No publish/delete/new import requested.

## S10j4b guarded translation entry - user confirmed (2026-12-10)

User confirmed translation boundary fixture14 and stored toggle preference/normal
translation after reload. Common API now prepares absent translation workflow via
existing ensureGroups(['translation'], current), reusing controller assertCurrent.
Workflow exports CList.translationImplementation run/step methods. Loaded dispatch
remains direct; preference/controller initialization and synchronous toggle stay
common. Disabled automatic/no-account fallbacks do not request workflow code.

Controller still owns captured key/source/service access/revision/form lifetime
and original-text fallback. Code readiness is inside its existing5-second timed
work, so timeout or expiry prevents late transport after script delivery. Explicit
detectLanguage/translateToEnglish capture key/session/service access before waiting
and reject an expired caller. Raw explicit APIs preserve their no-account defaults.
No API endpoint, detection/translation behavior, timeout duration or preference key
change. Code guards do not cancel already-dispatched remote calls. Workflow1 stays
eager pending its separate omission gate; counts389/208/295 and15 demand groups/94
files unchanged. Existing data workflow has no new UI side effects.

58 focused Node tests pass (outputs/translation-entry-validation.txt): real common
preference/controller/view/API with new readiness19 assertions, existing translation,
preference restoration, AI access, reader/row and graph regressions. New fixture19
mocks transport implementation, readiness, storage/account/session and timeout
delivery; no external requests or real preference writes. It checks loaded/cold
paths, stale key/reader/session/toggle/access, visible failure/explicit retry, direct
APIs, timeout/late delivery and changed form. No agent browser/live API evidence.

User fixture: https://localhost:51888/tests/translation-entry.browser.html?v=2026-12-10.45
Expected PASS:19 checks. Reload normal CList; confirm saved translation preference,
toggle and normal translation still work. Next:j4c workflow1 onDemand plus real
late workflow evaluation/transport mocks before its browser/normal gate.

## S10j4a translation boundaries - user confirmed (2026-12-10)

User confirmed summary demand fixture14 and normal first/subsequent thread
summaries after reload. Summarization loading complete within reported scope;
raw API transport/ownership evidence remains mocked, not new live AI coverage.

Translation audit: translate.js constructs its controller during evaluation,
restores stored preference and publishes enabled/pending state and toggle label.
That preference/toggle lifecycle must stay common. Controller run captures key/
source/access/revision and handles timeout/original-text fallback; explicit legacy
detect/translate APIs also need preparation before future workflow omission.

Manifest-only split: translation-entry3 holds existing view/controller/API;
translation1 holds request workflow and requires entry. Both remain eager. View/
controller/API now precede workflow; APIs/dependency closures defer references
until actual requests, and initialization does not call transport. No preference,
key/account, endpoint, prompt, response, timeout or translation behavior changed.
Counts389/common208/all configured295,15 demand groups/94 deferred unchanged.

42 focused Node tests pass (outputs/translation-boundary-validation.txt): actual
common preference/controller/view and late workflow registration, existing
translation, preference restoration, AI access and manifest-order regressions.
Fixture14 uses actual four scripts/production loader with common delivery,
localStorage, account/source and transport mocked. Storage is a global lexical
fixture binding; real browser preferences are not changed. Native local manifest
fetch is captured before HTTP guard. No live translation or agent browser evidence.

User fixture: https://localhost:51888/tests/translation-boundary.browser.html?v=2026-12-10.44
Expected PASS:14 checks. Reload normal CList; confirm translation toggle reflects
its stored preference and translation behaves as before if configured. Next:j4b
guarded transport readiness preserving synchronous toggle and controller timeout/
ownership, then j4c workflow1 demand flag after its own gate.

## S10j3c summary demand loading - user confirmed (2026-12-10)

User confirmed summary-entry fixture20 and normal thread summary after reload.
Production change only: summarization2 (request workflow/controller) becomes
onDemand. Common summary-entry2 retains view/capture, APIs and guarded readiness;
existing shared loader/controller handle first use. AI account presence/permission
z and service access remain separate from code selection. No prompt/model, account
configuration, HTTP/response, literal output or editor-load behavior changed.

Inventory389/foundation15/common208/all configured295;15 demand groups defer94
files. Common/configured selection falls2 from210/297; total unchanged. Counts
represent code selection, not measured latency or byte savings.

816 focused Node tests pass (outputs/summary-demand-validation.txt): account-profile
matrices, startup/loader, actual summary late evaluation/transport with mocks, entry
ownership and previous public/reader/editor/Chat/Save regressions. New fixture14
evaluates all four real summary files using production graph/loader; ordinary
profiles omit implementation, first explicit API request loads workflow then
controller and uses captured fake account through mocked HTTP, second request
reuses code. No live AI calls or agent browser evidence. Entry fixture20 separately
covers duplicate/stale UI/readiness failures. Existing summary fixture covers real
view input/output/Load bindings with browser DOM and mocked external effects.

User fixture: https://localhost:51888/tests/summary-demand.browser.html?v=2026-12-10.43
Expected PASS:14 checks. Reload normal CList; confirm the first Summarize thread
action works and subsequent summaries still work. No model/account changes
requested. After confirmation: summary consolidation, then translation audit.

## S10j3b guarded summary entry - user confirmed (2026-12-10)

User confirmed summary boundary fixture12 and normal Summarize thread. Common
summarize.js now owns first-use preparation through existing shared ensureGroups
(['summarization'], current). Existing controller registers summaryImplementation
show/request methods. Loaded calls delegate without waiting for code. Existing
summarySource helper moves to common entry and remains shared with controller.

Cold UI capture retains input/output view, excluded-output input snapshot, type,
account, reader/session/auth source and shared AI service-access guard before waits.
Identical waiting clicks coalesce; newer intent, changed input/account/session/reader
or replaced surface/application expires old dispatch and feedback. Preparation
errors use existing view feedback and explicit retry; no automatic AI request retry.
Direct summarizeText retains supplied text/account and guards auth/account/service
across code readiness; unlike a feed action, it is not scoped to reader navigation.
Credentials/text/callbacks remain transient, outside presentation state.

After handoff, existing summary controller owns requests, result and Load actions;
readiness guards do not cancel already-dispatched AI calls. Existing request
workflow/model/prompts/permission z and literal output are unchanged. Both groups
still eager:389 total/common210/all configured297,14 demand groups/92 deferred.

55 focused Node tests pass (outputs/summary-entry-validation.txt): entry20 plus
existing summary workflow/controller/view, AI access, reader/row ownership, dispatch
and manifest regressions. New fixture20 uses actual common API/readiness with
view/account/session/loader and AI handoff mocked; no AI calls or writes. Existing
summary fixture separately checks real DOM input exclusion/literal results in user
browser; its common/controller cache references are updated42. No agent browser.

User fixture: https://localhost:51888/tests/summary-entry.browser.html?v=2026-12-10.42
Expected PASS:20 checks. Reload normal CList; confirm Summarize thread still works
as before. After confirmation:j3c request/controller2 demand flag and actual late
registration coverage. No model or account configuration change requested.

## S10j3a summary boundaries - user confirmed (2026-12-10)

User confirmed public reading demand fixture18 and normal public choices/first-use
reading/existing personal collection editing after reload. Public-feed loading is
complete within reported scope: catalogue/presentation2 common, reading2 and
membership1 independently demand-only. Earlier mocks/live distinctions remain.

Summarization audit: ui.js thread actions call handleSummarize; legacy explicit
summarizeText and synchronous getInputText also remain public APIs. Existing
controller captures view text/account, coalesces identical busy requests and guards
reader/session/account/input lifetime. Future readiness must capture before waiting,
preserve exclusion of nested summary output from input and expire replaced DOM.
No model/prompt/API policy change authorized by this loading work.

Manifest-only preparation: common summary-entry2 contains existing view then API;
summarization2 contains workflow then controller and requires entry. Both groups
remain eager. Declarative API functions reference implementation only when called;
registration has no request. Flat-order regression explicitly updates this four-file
sequence. No service bodies, data shapes, account permission z or summary UI changed.
Inventory389/common210/all configured297;14 demand groups/92 deferred unchanged.

41 focused Node tests pass (outputs/summary-boundary-validation.txt): actual four
summary scripts in separate production closures, existing summary request/controller/
view regressions, manifest, reader dispatch and service policy. Fixture12 uses real
module evaluation with common dependency delivery and z account lookup mocked.
No AI calls, credentials in state, agent browser or live model evidence.

User fixture: https://localhost:51888/tests/summary-boundary.browser.html?v=2026-12-10.41
Expected PASS:12 checks. Reload normal CList; confirm Summarize thread remains
available and normal summarization works if configured/used. Next:j3b guarded
common summary readiness, then j3c demand implementation after its own gate.

## S10j2d2 public-feed reading demand loading - user confirmed (2026-12-10)

User confirmed reading-entry fixture16 and normal public choices/reading/personal
collection editing after reload. Production change only: public-feeds2 (requests
and reader controller) becomes onDemand. Public-feed-catalog1 and presentation1
remain common, preserving visitor discovery, schemas/form hook and post-login
setup; membership1 remains independently demand-only. Common loadPublicFeed
captures/retains reader context and uses existing shared ensureGroups. No new
transport, permissions, enablement, rendering or service write behavior changed.

Inventory389/foundation15/common210/all configured297;14 demand groups defer92
files. Common/configured counts decrease2 from212/299; total unchanged. Script
selection counts are not measured startup latency or byte savings.

806 focused Node tests pass (outputs/public-feed-reading-demand-validation.txt):
account matrices, startup/loader/demand/ownership, public/LocalRSS/post-login and
earlier feature regressions. New fixture18 evaluates actual common/reading modules
through production graph/loader; guest discovery stays available before reader
registration, first selection delivers request then controller once, actual mocked
HTTP result reaches captured context, second selection reuses code and membership
remains omitted. Common dependency delivery, HTTP, rendering/context are mocked.
No agent browser, live service or write evidence. Entry fixture16 separately
covers stale contexts/session/application, errors and explicit retry.

User fixture: https://localhost:51888/tests/public-feed-reading-demand.browser.html?v=2026-12-10.40
Expected PASS:18 checks. Reload CList; confirm public-feed choices, first selected
feed reading, and editing an existing already-personal collection. No import/save
requested. After this gate: consolidate public-feed selection/evidence, then
S10j3 summarization audit. Common discovery/presentation have intentional reasons.

## S10j2d1 public-feed reading entry - user confirmed (2026-12-10)

User confirmed membership demand fixture15 and normal public reading/first-use
personal collection editing. Audit: guest Read opens public discovery; feed loading
need not be present until a collection is selected. Prepare that boundary first.

Move unchanged discovery controller/WeakMap into common public-feeds.js and keep
public-feed-view.js in common public-feed-presentation1. Remaining public-feeds
implementation group now has request/controller2; both remain eager in this step.
Presentation precedes request/controller in manifest (declarations only); graph
order regression updated explicitly. No new files/count changes. Membership remains
demand-only and does not require reading/presentation implementation.

Common loadPublicFeed captures accountless reader surface before readiness or uses
provided account context unchanged. Common PublicFeed initialize forwards that
context and advertises supportsRequestContext. Use shared ensureGroups with original
reader guard; reject stale session/request/application, report owned readiness errors
through existing feed feedback and permit explicit retry. Existing implementation
loadPublicFeedImpl registers CList.publicFeedReading.load and retains transport,
private/public routes, credentials, normalizing/rendering and row binding. It no
longer overwrites common compatibility entries. No new cancellation/write claims.

115 focused Node tests pass (outputs/public-feed-reader-entry-validation.txt): new
common discovery/readiness16 assertions, real public/LocalRSS operations with mocks,
post-login/dispatch, reader ownership/row contexts, demand selection and manifest
order. New fixture16 uses actual common controller/presentation; discovery HTTP,
request contexts, readiness and reading implementation mocked. No agent browser,
live reading or write evidence. Inventory389/common212/all configured299;13 demand
groups/90 deferred files unchanged. Updated common/reader fixture caches39.

User fixture: https://localhost:51888/tests/public-feed-reading-entry.browser.html?v=2026-12-10.39
Expected PASS:16 checks. Reload CList; confirm public-feed choices/reading and
existing personal collection editing. Visitor discovery should remain available
where normally offered. Next:j2d2 demand flag for the two loading implementation
files after this gate; common discovery/presentation stay available.

## S10j2c public-feed membership demand loading - user confirmed (2026-12-10)

User confirmed common entry fixture26 and normal public reading/existing personal
feed collection editing. Production change only: public-feed-membership1 becomes
onDemand. Catalogue/schema/form hook, post-login setup and visitor reader3 remain
common. Existing wrappers use shared ensureGroups; no operation/transport/permission
or enablement code changed. Both PublicFeed and LOCALRSS consumers use the same
implementation; legacy internal write limitations remain as previously documented.

Inventory389/foundation15/common212/all configured299;13 demand groups defer90
files. Common/configured selection falls1 from213/300; total unchanged. These are
selection counts, not measured latency or byte savings.

804 focused Node tests pass (outputs/public-feed-demand-validation.txt): account
profile matrices, production graph/loader, startup/readiness, existing editor/
reader/Chat/Save and public-feed/post-login/LocalRSS regressions. New fixture15
evaluates real common metadata/reader scripts and late membership script, with
other common delivery mocked. First operation is real already-personal account
preparation (no import/write); verifies one-time delivery, both service consumers,
retained form/schema and visitor reader. No agent browser or live service evidence.

User fixture: https://localhost:51888/tests/public-feed-demand.browser.html?v=2026-12-10.38
Expected PASS:15 checks. Reload local CList; confirm public-feed reading, then
open an existing already-personal feed collection for editing as its first editing
action. No import/save requested. After confirmation:j2d visitor-reader/discovery
audit and readiness decision before any further omission.

## S10j2b public-feed editing entry - user confirmed (2026-12-10)

User confirmed boundary fixture18 and normal public-feed reading/existing personal
collection editing. Prepare editing readiness without omitting implementation yet.

Common public-feeds.js now owns the existing three compatibility functions and
PublicFeed account form hook. public-feed-editor.js retains existing data/request
operations with Impl names and registers CList.publicFeedMembership ensure/open/
save methods. Loaded dispatch preserves direct method binding and arguments; no
new delay/readiness request. Cold dispatch captures detached account/binding/member
inputs (preserving extensions), original credentials/key privately, caller/session/
account/editor ownership and shared serviceAccess capture; it uses existing
startup.ensureGroups(['public-feed-membership'], current), then checks before handoff.
Missing/failed preparation rejects to existing feedback and never automatically
retries imports or writes. LocalRSS effective requestBase/caller assertion preserved.
No new enablement algorithm, data contract or service transaction behavior.

Account Edit Feed Collection remains available before implementation registration.
Retired forms/dirty edits reject readiness and stale completion cannot update their
fields; existing account update and editor-opening paths remain reused. Transport/
legacy write internals still own their asynchronous work after handoff. Readiness
guards do not cancel dispatched writes or add full legacy session safety.

81 focused Node tests pass (outputs/public-feed-entry-validation.txt): new common
entry/capture/form checks, actual public editing/account/reader/post-login/LocalRSS
and dispatch/manifest regressions. Fixture26 uses actual common entry/form hook
with synthetic readiness, implementation, session/access and feedback. No service
request, database import/account save or editor mount in the new fixture; existing
operation tests remain mocked evidence. No agent browser/live validation.

All three groups remain eager; visitor reading and inventory389/213 common/300
configured,12 demand groups/89 deferred files unchanged. New browser asset version
2026-12-10.37 for common/editor modules and affected fixture references.

User fixture: https://localhost:51888/tests/public-feed-entry.browser.html?v=2026-12-10.37
Expected PASS:26 checks. Normal CList: public-feed reading and opening an already
personal feed collection for editing; no import/save requested. Next:j2c mark
membership implementation demand-only after this gate.

## S10j2a public-feed boundaries - user confirmed (2026-12-10)

Audit: public feeds5 combine visitor reading, account schema/post-login discovery
and personal collection editing used by both PublicFeed and LOCALRSS. PublicFeed
must not be scoped solely to saved accounts: guest collections are an intentional
entry. Editor file also registers account form decoration and exposes helpers used
by LocalRSS and collection Save; defer only after common compatibility is prepared.

Manifest-only production change: public-feed-catalog1 (existing public-feeds.js),
public-feeds3 (request/view/reader) and public-feed-membership1 (existing editor).
Reading and membership both require catalogue; neither requires the other. All
remain common/eager here, preserving exact five-file order, guest discovery,
post-login seeding, schemas, guarded readers/rows and existing edit/save operations.
No function bodies, data shapes, service policy, requests or write behavior changed.
Inventory unchanged389/15 foundation/213 automatic common/300 all configured;
12 demand groups still defer89 files. This is preparation, not a latency claim.

80 focused Node tests pass (outputs/public-feed-boundary-validation.txt): actual
five-file registration in separated production closures, public account/editor
regressions, other readers, LocalRSS, post-login setup, service dispatch and graph
order. LocalRSS test bootstrap now includes all three split groups, equivalent
to its previous five-file bootstrap. New fixture18 evaluates real public modules
with common dependency delivery mocked; no service operations, editor/reader
mounting, account or database writes. Browser/live evidence remains user-run.

User fixture: https://localhost:51888/tests/public-feed-boundary.browser.html?v=2026-12-10.36
Expected PASS:18 checks. Normal CList: read a public feed; verify visitor/public
feed choices and existing personal feed collection editing if already configured.
No creation/import/save requested for manual checks. Next:j2b common editing
entry/form-hook readiness, then j2c editing demand flag; reader/visitor work later.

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

## Collab document-list scrolling - user confirmed (2026-12-10)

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

## Collab editor layout correction - user confirmed (2026-12-10)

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

## S10i4b Collab core demand loading - cold fixture/editors/browser user confirmed; layout correction pending (2026-12-10)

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

## S10i4a Collab account schema ownership - fixture/editors user confirmed (2026-12-10)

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

## S10i3 shared panel dispatch demand loading - user confirmed (2026-12-10)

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

## Save confirmation visibility - user confirmed (2026-12-10)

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

## Save then create continuation - flow user confirmed; visible message correction pending (2026-12-10)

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

## Start document content review - user confirmed; Save continuation supersedes stop policy (2026-12-10)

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

## S10i2d Chat/collection creation entries - user confirmed; content review correction pending (2026-12-10)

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

## S10i2c common Collab URL/invite entry - user confirmed (2026-12-10)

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

## S10i2b common editor sharing entry - user confirmed (2026-12-10)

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

## S10i2a entry-point audit (2026-12-10)

S10i1 user-confirmed: PASS:19; Collab account form opens; Collab and LaTeX
editors open and transfer text. This is user browser/normal-flow evidence, separate
from the previously recorded 599 focused Node tests.

Completed the entry-point audit in docs/ai/collab-loading-plan.md. No runtime,
manifest, data or test coverage changes in this audit; no additional tests run.
Core30 remains eager. Next: i2b common editor-sharing visibility/entry preparation,
then separate link/invite/creation readiness slices before core omission.
Document Share behavior remains deferred; do not ask for its functional retest.

## S10i1 Collab account/editor dependency separation - user confirmed (2026-12-10)

User confirmed directory-visibility fixture PASS:54 and normal CList. Proceeding
from Chat loading with that reported evidence; original demand fixture29 was not
explicitly reported. Keep fixture/live evidence distinct. Document sharing and
Google access remain deferred in roadmap.md.

Moved unchanged collab_setup_workflow.js from collab-core into the Collab account
setup group, before its controller/view/account entry. Collab-setup now depends only
on account-registration-shared, not the whole editor core. Audit finds workflow
functions used only by setup/account code. Four setup files now follow configured/
enabled Collab account selection; the common account catalogue still discovers the
type and the existing type-selection readiness loads setup before opening its form.
Collab core30 and editor-sharing1 remain eager. No service function bodies, requests,
account data/contracts, registration receipts, MVC or editor/share behavior changed.
See docs/ai/collab-loading-plan.md for reorderable i1-i5 steps.

599 focused Node tests pass, including all262,144 account profiles, real Collab setup
registration/save controller regressions, previous services/editors/search/Chat and
startup/profile checks. New shared fixture19 assertions uses production graph and
actual4 setup scripts with common delivery mocked. It verifies setup closure excludes
editor core, configured/disabled selection, late custom factory/interface registration,
URL/account format/rejections and no service/editor initialization. Common account
form mounting still requires its existing modules; fixture does not pretend to mount
it without them. No agent browser, live registration or editor/service writes.

Inventory remains387/foundation15; automatic common241->240 when Collab is not
configured. All configured account groups remain327; ten demand groups still defer60
scripts. Setup4 replaces setup3, core30 replaces core31, preserving order of remaining
scripts. No measured latency improvement or core omission is claimed yet.

User fixture: https://localhost:51888/tests/collab-setup-boundary.browser.html?v=2026-12-10.24
Expected PASS:19 checks. Reload local CList; where Collab account setup is available,
confirm Accounts > Add New Account > Collab opens without submitting/registering.
Confirm normal Collab and LaTeX editors still open and transfer text. No document
Share test requested; that behavior stays deferred. After confirmation:S10i2 common
entry/consumer readiness audit and implementation, keeping editor core eager first.

## Discussion-list visibility correction (2026-12-10)

User reports normal Chat functions work after omission, but successful Create leaves
the discussion list/empty-status message visible. The action view now hides the
whole discussionListDiv only on accepted active-state completion and restores it
on accepted Leave. Pending/rejected Create retains existing directory/status. No
write/controller/receipt/loading changes. Late directory rendering cannot reveal
its hidden wrapper. Existing Join behavior is unchanged.

55 targeted Node tests pass: Create/Leave/name dialog, captured action ownership,
directory list and actual31-script demand evaluation. Added4 shared visibility
assertions; action fixture now54. No agent browser/live writes. User has reported
normal Chat operation; Chat demand fixture29 result has not been explicitly supplied.

Retest: https://localhost:51888/tests/p2p-discussion-actions.browser.html?v=2026-12-10.23
Expected PASS:54 checks. Reload local CList, create a discussion and confirm the list
or empty message disappears; Leave should restore the directory area. Remaining
Chat omission validation stays scoped to reported fixture/normal evidence. Google
and document Share remain deferred.

## S10h3d Chat demand loading - user validation pending (2026-12-10)

S10h3c user-confirmed: PASS:12 checks; Chat, Pop out and annotation reading work.
The31-file chat implementation group is now onDemand. No other production code
changed. Common Chat menu/toggle, captured feed-share view/entry and Room directory
schema/resolver remain automatic. First explicit menu/feed entry prepares the
existing ordered group through startup.ensureGroups, then hands off to the existing
owned session/share workflow. All31 scripts are delivered once per page; leaving or
hiding Chat does not unload them or change existing peer/session behavior.

580 focused Node tests pass, including all262,144 account profiles, every earlier
service/editor/search demand slice, startup/foundation, all P2P workflows, real
resolver ownership, passive annotation/invite and Etherpad boundaries. Final focused
49-test rerun also passes with added actual registered feed-share dispatch assertions.
New shared fixture29 assertions uses the real production graph/serialized loader and
evaluates all31 actual Chat scripts. Common script delivery, PeerJS/windows/DOM (Node)
and identity HTTP are mocked; browser uses native DOMParser while Node supplies a
strict plaintext-event stub. It verifies automatic omission across ordinary account
modes, no Peer construction during evaluation/passive discovery, first-use coalescing,
actual handler/session/name/ready rendering, feed dispatch without redelivery, menu
toggle, auth-source replacement and owned cleanup. No real room writes, message sends,
PeerJS connections or agent browser tests. Guest/pop-out pages retain separate scripts;
asset independence is not proof of live guest/WebRTC behavior.

Inventory remains387/foundation15. Automatic common272->241; all configured account
groups358->327. Ten demand groups defer60 scripts total (previous29 plus Chat31).
All profile selections preserve the current manifest order; no measured startup
latency/bytes improvement is claimed. Account discovery alone does not initialize
Chat or create PeerJS resources. Google and document Share investigations remain
deferred in roadmap.md.

User fixture: https://localhost:51888/tests/chat-demand.browser.html?v=2026-12-10.22
Expected PASS:29 checks. It reads only the local production manifest/scripts and
mocks service traffic/peer transport. After fresh local CList reload, confirm normal
reader/editor and annotation access before Chat, then first Chat open, username,
Join/Create/Leave, Pop out and a feed item's chat-bubble Share to chat. Keep a test
discussion open past one minute and check heartbeat/Leave. If using the standalone
guest chat page, report its behavior separately. User browser/live omission evidence
is pending. After confirmation, consolidate S10h and proceed to S10i Collab core/
editor-sharing loading audit without reopening deferred document Share behavior.

## S10h3c passive consumers and lifecycle coverage - user validation pending (2026-12-10)

S10h3b user-confirmed: PASS:18 checks; feed Share to chat and both Chat menus work.
Existing passive boundaries are correct; this increment adds evidence without
application changes. Actual annotation aggregation works with the peer-store API
absent, deduplicates currently announced peer stores and drops expired stores without
creating Chat state. Actual invite controller retains synchronous false when inactive
and true only for existing-peer dispatch, preserving extensions and stale-session
rejection. It requests the existing session only (open=false); no auto-initialization.
These low-level invite checks do not revisit the deferred document Share panel.

Added an actual Etherpad adapter test with Chat globals absent and loaders/session
creation trapped: its ordinary pad-link card works with no Chat load, message or
extra service request. Existing popup/session tests cover owned window/channel
replacement, cleanup, stale callbacks, source replacement, library readiness and
message ownership. Static entry checks confirm chat.html and chat-popup.html have
independent script bootstraps; this is not live guest/WebRTC/browser popup evidence.
Logout normally reloads the page; source guards reject stale activity and owned
controllers dispose on stale callbacks/replacement. Do not claim these checks prove
immediate network teardown independent of reload. Fresh loaded/unloaded entry and
auth/guest behavior still need S10h3d's omission matrix and user evidence.

96 targeted Node tests pass: new passive cases, existing annotation/Etherpad/share/
popup/session, common entries, startup/core and feature graph. New browser fixture12
assertions use real annotation/invite functions with mocked federation/session/peer
transport. No agent browser, live room/message/share or server changes. Inventory
unchanged387/foundation15/common272/all configured358;31-file Chat group stays eager.

User fixture: https://localhost:51888/tests/chat-passive-consumers.browser.html?v=2026-12-10.21
Expected PASS:12 checks. In normal local CList, confirm Chat and Pop out still open,
normal messaging/Join/Leave work, and annotation reading remains available. If using
Etherpad, its existing pad-link card should still work. Document Share behavior stays
deferred. After confirmation:S10h3d actual Chat omission through existing manifest/
loader, with explicit entry/guest/auth matrix and separate normal-service validation.

## S10h3b captured feed-share entry - user validation pending (2026-12-10)

User authorized moving on after chat-entry PASS:12; the separate collaborative
Share behavior is explicitly deferred in roadmap.md. No document-sharing code
changed in this increment.

Reader Share to chat now uses common shareItemToChat. Reused createP2pShareView
capture by moving its existing file from Chat to the common chat-entry group.
Capture detached reference/extensions, text and public choice before readiness;
retain original node/row binding and account/session ownership across delivery and
handoff while the existing share controller waits for PeerJS. Rebound row validators,
retired/replaced rows, changed source and superseded item selections expire old
preparation. Duplicate pending item clicks coalesce; failures require explicit retry.
The loaded implementation receives the captured item through its existing enqueue
workflow, preserving first-share Create, queued peer readiness, receipts/uncertainty
and no automatic write/message replay. Legacy shareToChat still captures normally.

Both Chat menu entry paths now have common readiness. Existing loaded toggle keeps
its hide/show helper; unloaded hidden toggle prepares through main-menu readiness.
No change to body.chat-active visibility policy for feed-share controls. Only start/
join a normal discussion exposes these buttons as before. Synchronous editor invites,
Etherpad sharing, annotation discovery, pop-out/guest and teardown remain S10h3c.

555 focused Node tests pass, including all262,144 account profiles, all P2P workflows,
room ownership, reader rows, startup/feature/editor and earlier demand cases. Shared
feed-entry fixture18 assertions use actual DOM capture/common readiness with mocked
registration/delivery/source and share handler. Additional existing share-fixture
cases exercise actual enqueue/Create/packet flow after captured handoff and verify
source expiry while waiting for peer sends/creates nothing. No agent browser or live
room/message writes. Document Share404/composer behavior remains uninvestigated.

Inventory unchanged387/foundation15/common272/all configured358. Chat group has31
implementation files, still eager; its one capture-view file is now common. Nothing
is newly omitted at startup and no startup speedup is claimed.

User fixture: https://localhost:51888/tests/chat-share-entry.browser.html?v=2026-12-10.20
Expected PASS:18 checks. Reload local CList; confirm both Chat menu opening/toggling
and normal Join/Create/Leave. Start/join a test discussion, then use a reader/feed
item's chat-bubble Share to chat icon and confirm that item appears in chat. This
is the feed action, separate from the deferred document Share panel. Record normal
results separately from mocks. Next after confirmation:S10h3c active-only consumers,
pop-out/guest and auth/teardown checks before S10h3d actual Chat omission.

## Collaborative Share investigation deferred by user (2026-12-10)

Recorded in docs/roadmap.md: initial access-settings404, followed by the user
report that Check current settings opened a posting editor with a co-edit link.
Do not attribute this to clicking Post; cause remains unconfirmed. User explicitly
set the whole document-sharing behavior aside until after the current selective-
loading exercise. No access/publication changes made. Resume Chat loading separately;
chat-entry fixture PASS:12 remains confirmed, normal main-menu/feed-share checks
remain distinct from this document-sharing panel. Next planned increment:S10h3b.

## S10h3a Chat menu readiness - user validation pending (2026-12-10)

S10h2 user-confirmed: PASS:39 checks; Join/Create/Leave and username work.
Recorded entry/consumer contracts and reorderable children in docs/ai/chat-loading-audit.md.
Added common chat-entry.js, dependent only on common directory account support.
Main Chat menu now uses it; the existing implementation registers its open handler
at the end of dynamicp2p.js evaluation. Ready opening keeps its synchronous session
return and binding. Missing implementation prepares existing chat group through
startup.ensureGroups; repeated clicks coalesce, changed source/account/session
expires opening/feedback, failures allow explicit retry. Registration does not
initialize PeerJS, create a session or connect peers. No second script loader.

All32 Chat implementation files remain eager. The existing-chat toggle, feed-share
capture, loaded-only editor/Etherpad helpers, pop-out/guest page and auth/teardown
need their mapped follow-ups before omission. Synchronous invite results must not
become Promises, and annotation discovery must not load/connect Chat. Existing
session mounting/library work is not cancelled by these script readiness guards.

542 focused Node tests pass, including all262,144 account profiles, P2P workflows,
room ownership, feature/startup and previous demand-loading checks. New menu shared
fixture has12 assertions with mocked registration/delivery/source and opening; Node
also checks common/eager manifest structure and late registration. This does not
establish missing-Chat behavior in production, where implementation is still eager.
No agent browser, live PeerJS/service or new connection checks were performed.
Inventory387/foundation15/common272/all configured358; demand groups still29 scripts.
The extra common entry file is preparation, not a measured startup saving.

User fixture: https://localhost:51888/tests/chat-entry.browser.html?v=2026-12-10.19
Expected PASS:12 checks. Reload local CList and confirm the main Chat menu opens;
normal Join/Create/Leave/name display and Share to chat should still work. Record
normal results separately from mocks. Next after confirmation:S10h3b captured feed
share and remaining menu readiness, initially retaining eager implementation.
Google live access remains deferred to roadmap.md.

## S10h2 directory application contract - user validation pending (2026-12-10)

Chat display-name fix user-confirmed: PASS:43 checks and normal username appears.
The existing directory transport/filter already preserves the intended boundary;
this step adds evidence rather than changing application code or the wire format.
The directory may contain other applications and opaque joinInfo. This P2P client
only exposes application p2p-chat with a nonempty string joinInfo.peerId, mapping it
to detached internal name/peerId entries. Other providers need their own future
adapters. No Jitsi/Zoom/other-app joining is invented by recognizing their records.

New shared cases cover mixed Jitsi/Zoom/unknown applications, malformed P2P targets,
all-unsupported/empty supported lists, unchanged original extension data, absence of
opaque join data from state/dispatch, and structurally invalid records retaining
visible error/explicit retry. Existing duplicate rows, stale callbacks, accepted
Create payload and heartbeat application/joinInfo contract tests remain in scope.
The legacy directory fixture now shares its resolver mock between Node/browser
instead of a private Node override; actual resolver ownership remains covered by
the separate S10h1 fixtures. No new transport, data shape, category or service policy.

91 targeted Node tests pass: directory contract, Create/Leave/heartbeat and real
resolver ownership/account fixtures. Shared directory page has39 assertions with
mocked HTTP, directory resolution, peer dispatch and listing feedback. No agent
browser or live room requests/writes performed. Chat remains eager; inventory
unchanged386/foundation15/common271/all configured357.

User fixture: https://localhost:51888/tests/p2p-discussions.browser.html?v=2026-12-10.18
Expected PASS:39 checks. In normal CList, confirm Join still lists P2P discussions,
Create/Leave/name dialog and your displayed username remain correct. Normal service
results stay separate from fixture evidence. After confirmation: S10h3 Chat entry-point
and demand-loading work, incrementally after the menu/invite/auth/lifecycle audit.
Google live access remains deferred to roadmap.md.

## Chat signed-in display name correction - user validation pending (2026-12-10)

S10h1c user-confirmed: PASS:34 checks; no heartbeat errors after one minute and
Leave works. S10h1 is complete within that recorded scope. Before S10h2, user reports
own messages displayed as You (Anonymous) while signed in.

Reproduced with a signed-in state username and no username cookie. Session opening
read only the cookie and identity announcement could preserve Anonymous before Peer
readiness. Added shared p2pSessionUsername in the existing session bridge: current
state username first, cookie fallback, then Anonymous for guests. Activation installs
the name before async identity loading; open/readiness and identity announcement
reuse it. Session source now includes state username so another signed-in identity
cannot reuse the previous chat source. Existing nonempty chat name at readiness is
preserved. No new name field, account shape, message wire format, crypto/signature
behavior or claim of verified identity; these are display/announced usernames.

139 targeted Node tests pass across session/identity/messages/control, heartbeat,
Create/Leave/list ownership, room account and feature graph. New shared session cases
failed before the fix and pass now, covering actual own-message rendering, identity
completion before Peer open, changed signed-in name, cookie fallback and guests.
All peers, transport, cookies/identity services and signing are mocked. No agent
browser, live message sends or service changes were performed. Inventory unchanged.

User fixture: https://localhost:51888/tests/p2p-session.browser.html?v=2026-12-10.17
Expected PASS:43 checks. Reload local CList while signed in, open Chat and confirm
your own message displays your current username instead of Anonymous. Check the
usual Join/Create/Leave flow still works. Fixture sends are mocked; live message
confirmation is separate user evidence. Next after confirmation remains S10h2
application-neutral directory/P2P filtering checks. Chat remains eager; Google live
access is deferred to roadmap.md.

## S10h1c captured heartbeat setup - user validation pending (2026-12-10)

S10h1b user-confirmed: PASS:64 checks; normal Create/Leave, name dialog and Join work.
Heartbeat setup now captures original peer object/ID, active name, session, directory
source/default and token before real asynchronous resolution, reusing the common
captured directory request. Only the newest setup can install a timer. Stop and a
new empty start expire pending setup. Invalid or late setup cannot stop/replace an
existing newer timer. Existing captured URL/token targets from accepted Create still
start without another directory lookup.

Running timer ownership checks the original directory/account/session/peer/name;
changed sources expire it before transport. Setup generations remain private and
separate from live timer ownership, so pending replacement resolution does not
itself stop a valid running timer. Controller start validates before stopping its
previous timer, and retired timer callbacks still cannot stop replacement timers.
Channel/participant growth does not invalidate the room heartbeat. The60-second
interval, wire payload, 401/error feedback and overlap prevention are unchanged.
No cancellation of already-dispatched heartbeats or automatic retry is claimed.

139 targeted Node tests pass: new real resolver/heartbeat bridge/controller/workflow,
Create/Leave and list ownership, legacy P2P session/heartbeat/actions/list, account
picker/catalogue/feature graph. Shared fixture34 assertions use mocked KV, timers,
transport/session and feedback; no real heartbeat requests or waits. Legacy Node
and browser session/heartbeat fixtures now load the common directory module too.
No agent browser/live service checks performed. Chat remains eager and inventory
unchanged386/foundation15/common271/all configured357.

User fixture: https://localhost:51888/tests/discussions-heartbeat-ownership.browser.html?v=2026-12-10.16
Expected PASS:34 checks. Reload local CList, confirm Create/Join/name dialog still
work; keep a test discussion open for at least one minute and check for heartbeat
errors, then confirm Leave still works. Fixture timing is mocked; user normal-service
evidence stays separate. After confirmation, complete S10h1 and proceed to S10h2
application-neutral directory contract/P2P filtering checks before Chat omission.
Google live access remains deferred in roadmap.md.

## S10h1b captured Create/Leave lookup - user validation pending (2026-12-10)

S10h1a user-confirmed: PASS:22 checks and normal Join/list loading still works.
Create/Leave now reuse captureDiscussionsRequest to capture directory/token before
awaiting the actual account resolver. The bridge captures original operation/name,
visibility, peer/session, active conversation and channels first. The controller
passes its captured controls/form guard and rechecks after resolution. Changed
account/default/token/session/peer/conversation/channels/input/visibility/panel or
rebound controls cannot dispatch a stale write. Cancelled preparation releases the
owned pending lock. The existing name dialog and generic write workflow remain.

Directory ownership stays separate from the controller's session/source lifetime.
Accepted/uncertain receipts stay on the original private operation; replacing an
account after dispatch cannot replay the write or apply effects to another chat.
Explicit uncertainty review still reads its original URL/token. A changed account
prevents retry; an unchanged account allows an explicit original-request retry after
view rebuild, preserving newer visible draft/name/visibility. Original endpoints,
receipts and payloads are not recaptured from replacement controls. No automatic
write retry or claim that an already-dispatched write was cancelled.

123 targeted Node tests pass: new actual resolver/action bridge/controller/view and
write-workflow checks plus directory-list/account, legacy Create/Leave/name dialog,
P2P session/heartbeat, account picker, catalogue and feature graph. New shared fixture
has64 assertions with mocked KV, directory requests, Peer resources and local effects.
It includes both operations across10 expiry sources, rebound controls, accepted
completion after account replacement and explicit uncertainty review/retry. No agent
browser or live Create/Leave/Send was performed. Existing pending-write rebuild test
now waits until transport has actually started; it retains its original lock/source
assertions. Node/browser legacy action fixtures both load the common account module.

User fixture: https://localhost:51888/tests/discussions-action-ownership.browser.html?v=2026-12-10.15
Expected PASS:64 checks. Reload local CList and confirm normal Create/Leave, the name
dialog, Join/list loading and small green controls still work in your usual test flow.
Fixture requests are mocked; normal live-service results remain separate user evidence.
Inventory unchanged386/foundation15/common271/all configured357; Chat remains eager.
Next after confirmation: S10h1c captured heartbeat setup/teardown across directory
resolution. Google live access stays deferred to roadmap.md.

## S10h1a captured directory-list lookup - user validation pending (2026-12-10)

User confirms Join works and the small green controls look good after Claude's
server fix. Claude reports /srv/proxy/Caddyfile now reflects the exact production
and localhost origins, including preflight/auth-failure responses and Vary:Origin;
unrelated origins receive no CORS headers. Backup:
/srv/shared/backups/Caddyfile.bak.20261210-103022. Claude reports health200 and no
room writes. These server checks are user/Claude evidence, not repeated by Codex.
S10h0 correction is confirmed within its recorded fixture/account/Join scope;
Google live access remains deferred to roadmap.md.

S10h1 is split incrementally: a=directory listing, b=Create/Leave, c=heartbeat.
This increment adds private discussionsAccountSource/captureDiscussionsRequest
helpers to the existing common account module. Capture store/token/login epoch,
username, default endpoint and account records before awaiting the real resolver.
A changed owner returns no request. Listing passes its generation/panel guard and
checks ownership after resolution before transport; configured-account changes now
also invalidate its results and Join callbacks. No private fingerprint/token enters
presentation state. The resolver's configured/default/storage fallback is unchanged.
An already-dispatched KV read is not cancelled; obsolete directory dispatch is
suppressed. Create/Leave and heartbeat still need their separately planned captures.

97 targeted Node tests pass: actual asynchronous resolver/list-controller cases,
room account schema, P2P list/actions/session/heartbeat/control, catalogue, account
picker and feature graph. New shared fixture uses real resolver and controller with
mocked KV, directory transport and view. It covers original endpoint/token, eight
expiry sources and overlapping refreshes. Existing transport-abort test now lets
the first GET dispatch before superseding it; new tests separately cover suppression
before dispatch. No agent browser, directory writes or PeerJS checks were performed.
Inventory unchanged386/foundation15/common271/all configured357; Chat remains eager.

User fixture: https://localhost:51888/tests/discussions-list-ownership.browser.html?v=2026-12-10.14
Expected PASS:22 checks. Reload local CList; Join should still load the configured
Room directory's list, refresh/retry should work, and normal Live chat/reader/editor
choices should remain available. No room Create/Leave or Send is required.
After confirmation: S10h1b Create/Leave asynchronous capture and receipt ownership.

## Live chat controls and server CORS handoff (2026-12-10)

User reports Join -> Could not load discussions: NetworkError; configured directory
is https://discussions.mooc.ca. Empirical live OPTIONS request to /api/discussions
with Origin https://localhost:51888, requested GET and authorization,content-type
returned204 but Access-Control-Allow-Origin https://clist.mooc.ca. This confirms a
server origin mismatch for local CList, separate from PeerJS or room join logic.
Read the Discussions Caddy block in proxy-caddy-1:/etc/caddy/Caddyfile on vps-158;
it sets that production-only origin in preflight and normal responses, proxying
requests to discussions:8082. Host persisted configuration location is unverified.
No server writes/reload occurred. User says Claude manages servers and requests a
handoff for allowing the exact local and production origins on both response paths.

Labelled controls inside Live chat now use shared btn-small, including Create,
Join, Leave, Start document, Send, Connect and dynamic room Join/Retry/status actions.
Standard icon buttons retain clist-action-btn. No custom button sizing/CSS was added.
37 focused Node discussion/actions/account/control tests pass; no agent browser
checks. Client script cache versions for changed views are2026-12-10.13. Normal
Live chat appearance remains user-pending. Recheck local Join after Claude's server
change, with API preflight/actual response headers verified independently of fixtures.
Prior user fixture results remain Create/Leave50 and Room directory18.

## Create/Leave browser fixture correction (2026-12-10)

User reports Room directory fixture PASS:18 and Create/Leave FAIL at keyboard Enter
write count. Reproduced that exact failure in Node by removing the Node-only
getDiscussionsUrl mock. The browser fixture lacked that resolver, so capture failed
before any request. Moved the existing mock into discussion-actions-fixture.js and
removed private Node bootstrap; both surfaces now share the same resolver setup.
No application/controller/view code changed for this correction. This fixture still
mocks directory resolution; it does not establish S10h1 actual async ownership.

124 targeted Node tests pass with shared setup (50 Create/Leave assertions). User
browser retest: https://localhost:51888/tests/p2p-discussion-actions.browser.html?v=2026-12-10.12
Expected PASS:50 checks. Room directory's18 checks are recorded separately. Browser
correction and normal Live chat dialog/account-picker validation remain pending;
no agent browser or live room-write checks were performed.

## S10h0 corrections and Live chat naming - user validation pending (2026-12-10)

User confirmed the discovery fixture PASS:18, but could not find the account form.
The schema existed while account-panel.js's picker list omitted Discussions; added
it to the existing generic picker/form path. Picker labels now use common catalogue
display labels, preserving the selected internal key and normal service filtering.
User adopted Live chat as the category and Room directory as this account's label.
Updated Chat menu/header labels, common catalogue, endpoint field and planning docs.
Internal Discussions type, stored records, permissions d and resolver are unchanged.
No Jitsi implementation or new permission letter is implied by the category name.

Empty Create now opens a small discussion-name dialog through buildDialogModal.
The view owns labelled input, Create/Cancel, Enter/Escape and owned cleanup. The
existing action controller captures the visibility choice, guards session/peer,
conversation/channels/accounts and controls, then passes the accepted trimmed name
through the existing Create workflow. Blank input remains in the dialog. Cancel,
source/replaced controls or newer input cause no write. Accepted input synchronizes
the main name field. A removed modal/disposed view cancels its pending choice.
Existing receipt/uncertainty/retry/Leave handling remains; no automatic create retry.
S10h1 must still cover ownership across actual asynchronous endpoint resolution.

124 targeted Node tests pass: actual Create/Leave workflow/bridge/view, prompt
keyboard/cancel/stale/private choices, room-account schema/resolver, real New Account
picker/form without saving, account readiness/flows/reconciliation/state/form,
P2P list/session/heartbeat and catalogue/feature graph. Modal shell, HTTP, sessions,
channels and storage are mocked. No browser or live room writes by the agent.
Inventory stays386/foundation15/common271/all configured357; no new Chat omission.

User fixtures:
- https://localhost:51888/tests/p2p-discussion-actions.browser.html?v=2026-12-10.11
  Expected PASS:50 checks. Real prompt/controller/view with mocked modal shell,
  requests, peers and completion effects; no live rooms are created.
- https://localhost:51888/tests/discussions-account.browser.html?v=2026-12-10.11
  Expected PASS:18 checks, now checking Room directory display metadata.

Reload local CList: confirm Live chat labels, empty Create opens the name dialog,
Cancel searches/creates nothing, and Accounts > Add New Account > Room directory
opens the URL/server/permissions form without saving. Confirm normal choices still
work. Creating a real room is separate live evidence, not inferred from fixtures.
Google access remains deferred in roadmap.md. S10h0 correction validation is pending;
next remains S10h1 after confirmation.

## S10h0 Discussions account separation - user validation pending (2026-12-10)

User explicitly deferred the live Google permission issue and authorized proceeding.
Recorded it in docs/roadmap.md, including key/project/eligibility checks and Google's
API transition deadline. Google fixture PASS:57 is confirmed; live Google success
is not. S10g loading is implemented and fixture-confirmed within that limitation.

Moved the unchanged Discussions schema and getDiscussionsUrl from the P2P controller
into common discussions-account.js. Its group depends on storage-account-data; Chat
explicitly depends on it. Account recognition remains in common service-catalog.js.
Schema fields, permission d, instanceFromKey, existing registry reuse, getAccounts
fallback, first matching directory and configured default/read-failure fallback are
unchanged. No data shapes, directory wire contract, room applications or service
switches changed. The module does not create PeerJS resources or issue directory
requests during discovery. All32 Chat files remain eager; no Chat omission yet.

423 focused Node tests pass, including actual generic resolver/schema/utilities,
Discussions/room actions/heartbeat/session/control, catalogue, startup, Find/editors
and all262,144 account profiles. The new fixture loads no Chat/PeerJS and mocks KV
reads only. Existing session heartbeat fixture lacked the incoming async resolver
and assumed synchronous timer setup; it now explicitly mocks that resolver and
awaits setup. Its original stale timer/captured endpoint assertions remain. This
does not test real async resolver ownership at Chat entry points; S10h1 still must.
No live directory writes, room Create/Leave or agent browser checks were performed.

Inventory386/foundation15/common271/all configured357. The extra common file is a
separation step, not startup savings. Nine demand groups still defer29 scripts.
User fixture: https://localhost:51888/tests/discussions-account.browser.html?v=2026-12-10.9
Expected PASS:18 checks. Reload local CList: verify Discussions remains in New
Account choices and its form opens without saving; confirm Chat/discussion listing
and normal reader/editor choices still open. An existing configured directory should
remain selected. No room Create/Leave, Send or new account is required.
After confirmation: S10h1 actual asynchronous directory resolution ownership at
list/Create/Leave/heartbeat entry points, before any Chat demand loading.

## S10g5 Google demand loading - user validation pending (2026-12-10)

S10g4 user-confirmed: PASS:54 checks and OASIS works. Google is now the fifth
and final demand-loaded search implementation. Only search-google's manifest flag
changed; googlesearch.js and shared controllers are unchanged. Audit found no external
consumers of Google's implementation helpers. Reuse shared discovery, query dialog,
reader lazy initialization and serialized startup readiness. No service-specific
loading, enable/disable or authorization code was added.

Metadata retains Google's existing login plus any-account visibility rule; actual
search still requires the existing Google Search account/API key/Search Engine ID.
First selection prepares the real handler once. Captured query/account credentials,
continuation indices, Web/Images modes, normalization, row binding, missing-account
feedback and API errors retain their existing behavior. Old mode callbacks cannot
recapture a changed account. All five provider implementations are now onDemand;
Find metadata/controller/view and search-provider-view remain common.

362 focused Node tests pass, including all262,144 account profiles, five deferred
providers, Find/query dialog, reader/controller/rows and startup/editor readiness.
The new fixture evaluates actual Google through shared loader/Find/reader without
pre-created reader state. Accounts/API/delivery/views are mocked. Checks cover
visibility, coalesced first use, ordered closure, credentials outside presentation
state, captured pagination/modes, changed-account rejection, explicit recapture,
script reuse and missing-account/API feedback. These are not live Google results.

Inventory385/foundation15; automatic common270/all configured356. Nine demand
groups defer29 scripts (24 editor scripts plus all five providers). No measured
startup speedup is claimed. No agent browser checks were run.

User fixture: https://localhost:51888/tests/google-demand.browser.html?v=2026-12-10.8
Expected PASS:57 checks (34 metadata plus23 late Google checks). Reload local CList;
with an existing Google Search account, confirm Google search, Load more if available,
and Web/Images switching. Confirm the query dialog, public provider choices and
normal reader/editor choices. No new account or live write is required. If no Google
Search account is configured, report that separately; fixture evidence does not prove
a live query. S10g5 and normal-app evidence remain pending. After confirmation,
complete S10g and proceed to planned S10h0 Discussions/Chat discovery separation.

## S10g4 OASIS demand loading - user validation pending (2026-12-10)

S10g3 user-confirmed: PASS:51 checks and CList works. OASIS is now the fourth
demand-loaded search provider. Only search-oasis's manifest flag changed. Audit
found no external consumers of its implementation helpers; oasis.js and shared
controllers are unchanged. Reuse the common metadata/Find query dialog, reader
lazy initialization and serialized startup loader. No service-specific loading,
enable/disable, proxy switch or authorization algorithm was added.

The public Find choice remains visible before registration. First selection loads
its implementation once, then runs the captured query through the existing proxyp
request with detached proxy headers and abort signal. HTML parsing, normalization,
row binding, empty/error feedback and existing start/append rules are unchanged.
No new pagination UI was added. Google is the only search implementation still
eager; the shared search-provider view remains common.

360 focused Node tests pass, including all262,144 account profiles, four demand-loaded
providers, Find/query dialog, reader/controller/rows and startup/editor readiness.
The new fixture evaluates actual OASIS through the real loader/Find/reader, initially
without reader state. Proxy responses, delivery and views are mocked. It checks
coalescing/order, encoded destination and method, header snapshots, signal, parsed
results/normalization, reuse, empty results, stale responses and HTTP failure.
Node uses a minimal DOMParser stub for synthetic fixture HTML; the browser page
uses native DOMParser. This does not establish live OASIS/proxy behavior.

Inventory385/foundation15; automatic common271/all configured357. Eight demand
groups defer28 scripts (24 editor scripts plus four providers). No measured startup
speedup is claimed. No agent browser checks were run.

User fixture: https://localhost:51888/tests/oasis-demand.browser.html?v=2026-12-10.7
Expected PASS:54 checks (34 metadata plus20 late OASIS checks). Reload local CList,
select OASIS OERs before opening Read and run a normal query. Check the query dialog,
other Find providers and normal reader/editor choices. No account setup or live write
is required. Browser/live evidence is pending. After confirmation: S10g5 Google.

## S10g3 DuckDuckGo demand loading - user validation pending (2026-12-10)

S10g2 user-confirmed: PASS:52 checks and Wikimedia Commons works. DuckDuckGo is
now the third demand-loaded search provider. Only the search-duckduckgo manifest
flag changed; no provider/transport/controller code changed. Audit found no external
consumers of its implementation helpers. Reuse shared discovery, Find query dialog,
reader lazy initialization and serialized startup readiness. No service-specific
loading, enable/disable or authorization algorithm was added.

The public Find choice remains available before its real handler registers.
Selection prepares the implementation once and runs the captured query. Existing
Instant Answer endpoint, abstract/nested-topic parsing, normalization, row binding,
empty-result and failure behavior are retained. DuckDuckGo has no continuation
interface here; this step does not invent pagination or general web-search results.
Google, OASIS and shared search-provider-view remain eager. OpenAlex/Commons remain
demand-loaded independently.

358 focused Node tests pass, including all262,144 account profiles, three deferred
providers, Find/query dialog, reader/controller/rows and startup/editor readiness.
The new fixture evaluates the actual DuckDuckGo module through real shared loader,
Find and reader controllers, initially without reader state. API/delivery/views are
mocked. It checks coalesced first use, dependency order, captured encoded query,
answer parsing, repeated search/script reuse, empty results, late response rejection
and owned failures. Existing Find tests cover nested topics, normalization and rows.
This does not establish browser or live DuckDuckGo behavior.

Inventory385/foundation15; automatic common272/all configured358. Seven demand
groups defer27 scripts:24 editor scripts plus three provider files. No measured
startup speedup is claimed. No agent browser checks were run.

User fixture: https://localhost:51888/tests/duckduckgo-demand.browser.html?v=2026-12-10.6
Expected PASS:51 checks (34 metadata plus17 late DuckDuckGo checks). Reload local
CList, select DuckDuckGo before opening Read and try a normal query; verify expected
answer or empty-result feedback. Check the query dialog, Commons/OpenAlex and normal
reader/editor choices. No account setup or live write is required. User browser/live
evidence is pending. After confirmation, proceed to S10g4 OASIS.

## S10g2 Commons demand loading - user validation pending (2026-12-10)

S10g1 correction is user-confirmed: PASS:52 checks; OpenAlex search and the new
query interface both work. Commons is now the second demand-loaded search provider.
Only its search-commons manifest flag changed; commons.js, transport, normalization,
row binding and continuation logic are unchanged. Audit found no external consumers
of its implementation helpers. Reuse the existing Find metadata/controller, reader
lazy initialization, query dialog and serialized startup loader; no service-specific
readiness, authorization or enable/disable code was added.

Discovery remains available before the real handler registers. Explicit selection
loads the provider once and searches the captured query. Pagination retains that
query and the API's continuation offset; repeated searches reuse the implementation.
Google, DuckDuckGo, OASIS and the shared search view remain eager. Existing stale
preparation, retry, reader/session/target ownership and query-dialog rules still apply.

356 focused Node tests pass, including all262,144 account profiles, both demand-loaded
providers, Find/query dialog, reader/controller/rows, startup and editor readiness.
The new shared fixture evaluates actual Commons after selection through the real
plan/loader/Find/reader controller, starting without reader state. Delivery, views,
sessions and API responses are mocked; it checks duplicate first use, dependency
order, original-query offsets, append, closed Find pagination, new-query invalidation,
script reuse and owned API errors. This does not establish live Commons behavior.

Inventory385/foundation15; automatic common273/all configured359. Six demand groups
defer26 scripts (24 editor scripts plus OpenAlex1 and Commons1). No measured startup
speedup is claimed. No agent browser tests were run.

User fixture: https://localhost:51888/tests/commons-demand.browser.html?v=2026-12-10.5
Expected PASS:52 checks (34 metadata plus18 late Commons checks). Reload local CList;
select Wikimedia Commons before opening Read, search for media and try Load more if
available. Confirm the empty-query dialog, OpenAlex and normal reader/editor choices
still work. No live write or account setup is required. Browser/live Commons evidence
is pending. After confirmation, proceed to S10g3 DuckDuckGo.

## S10g1 correction and Find query dialog - user validation pending (2026-12-10)

User reported PASS:51 for the OpenAlex fixture, but normal OpenAlex failed with
state.reader undefined. S10g1 is not confirmed complete. Reproduced the exact
requestId exception in Node by removing pre-created reader state. Find now uses
the existing readerState() lazy initializer; the shared fixture loads the actual
reader controller instead of replacing invalidation. No service-specific fix.

At the user's request, selecting a provider with an empty query opens a small
Search dialog rather than an error. find-view.js reuses buildDialogModal for a
labelled search input, Search/Cancel, Enter submission and Escape dismissal. The
controller captures provider/panel/session/reader/feed/accounts, rejects stale
submission and synchronizes the accepted term to the sidebar before dispatch.
Whitespace leaves the dialog open. Cancel sends nothing. It does not change an
already captured search or pagination. The dialog can later gain query fields
without putting query ownership into the view. Legacy direct finderString()
validation remains unchanged outside this provider-selection path.

105 targeted Node tests pass: Find/metadata/OpenAlex, feature graph, reader
controller/readiness/rows and startup/foundation. The regression failed before the
fix and passes afterward. Real view tests cover blank/Enter/Cancel/stale dialogs;
OpenAlex transport and modal shell/services remain mocked in automated evidence.
The previous 327-test profile run is historical, not a new full-suite claim.

Retest fixture: https://localhost:51888/tests/openalex-demand.browser.html?v=2026-12-10.4
Expected PASS:52 checks (34 metadata plus18 actual late-provider checks). Reload
local CList and select OpenAlex before opening Read; confirm an actual search and
pagination. Clear Find's input, select a provider, enter a term in the dialog and
submit; check that Cancel searches nothing and other Find/reader/editor choices
still work. Browser/live correction evidence is pending; no agent browser checks.
Inventory and provider flags are unchanged. Do not advance to Commons until these
checks pass.

## S10g1 OpenAlex demand loading - user validation pending (2026-12-10)

S10g0 user-confirmed: PASS: 34 checks and browser tests pass. OpenAlex is now the
first search provider omitted from ordinary startup. Its single search-openalex
group is onDemand; the other four provider implementations and shared search view
remain eager. Audit found no external callers of OpenAlex's implementation helpers.

No OpenAlex service code or transport changed. Existing metadata keeps its Find
choice visible before registration. The shared Find controller and serialized
startup loader prepare its real handler on explicit selection, then search the
captured query. No new service-specific readiness or enable/disable algorithm.
Existing result normalization, API error handling, pagination, row binding and
ownership rules remain in place. Scripts already delivered are reused; API errors
do not reload them. Closed Find controls still leave owned feed pagination usable.

327 focused Node tests pass, including all 262,144 account profiles. The new
fixture uses the actual OpenAlex module, shared feature plan/loader and Find
controller with mocked views, script transport, sessions and API responses. It
covers first selection, duplicate clicks, dependency order, repeated searches,
captured pagination, stale controls and owned API errors, alongside the 34 existing
metadata/controller checks. Node verifies the production manifest's omission and
explicit closure. These are not live OpenAlex or browser results.

Inventory remains385/foundation15; automatic common274/all configured360. Five
demand groups now defer25 scripts total (the previous24 editor scripts plus
OpenAlex1). This is script-selection evidence, not a measured startup speedup.

User fixture: https://localhost:51888/tests/openalex-demand.browser.html?v=2026-12-10.2
Expected PASS: 51 checks. Reload local CList, open Find and confirm OpenAlex is
listed; select it for a normal search and try another result page if available.
Confirm another provider and normal reader/editor choices still work. No account
creation, Send or other live write is required. Browser/live results remain pending;
no agent browser checks were performed.

After user confirmation, proceed to S10g2 Commons through the same shared mechanism.

## S10g0 Find provider metadata - user validation pending (2026-12-10)

S10f2 is user-confirmed: PASS: 21 checks and normal CList tests pass. The HTML
handler demand-loading increment is complete.

Added common search-provider-catalog.js with five immutable discovery descriptors
and shared JSDoc contracts. Find combines metadata with registered providers; real
handlers retain authority for labels, visibility and search behavior. Metadata
contains no credentials, account snapshots, callbacks or fake search handlers.
Google retains its existing login plus account requirement; four public providers
remain available without them. No new service category or authorization policy.

Split the old six-file search-providers group into its shared view and five named
provider groups, preserving script order. All five implementations remain eager.
Find's existing controller prepares a missing implementation through shared
startup.ensureGroups before dispatch, preserving captured query, panel, reader,
feed target, account records and session. Repeated selection coalesces; expired
preparations cannot search or report stale errors. Failures allow explicit retry.
Actual handlers are rechecked after preparation. Loaded legacy providers retain
method binding, no-argument search() and finderString(); their internal DOM work
is not newly protected. Closing Find controls still preserves owned pagination.

325 focused Node tests pass, including all 262,144 account profiles, provider
registration/visibility, Find transport/pagination/rows, editor readiness, demand
loading, foundation/startup and recovery. The shared fixture uses mocked delivery,
views, sessions and searches; actual provider evaluation and shared visibility are
also checked in Node. This does not establish browser or live-service behavior.
No agent browser tests were run.

Inventory: 385 scripts; foundation 15; automatic common 275; all configured account
groups 361. Four existing demand groups still defer 24 scripts. Adding one common
metadata file does not yet reduce provider loading or demonstrate faster startup.

User fixture: https://localhost:51888/tests/search-metadata.browser.html?v=2026-12-10.1
Expected PASS: 34 checks. Reload local CList, open Find and confirm the usual
provider choices and a normal search, including another result page if available.
Google remains dependent on its existing login/account/credential setup; no new
account or live write is required. Confirm normal reader/editor choices still work.
Record fixture and normal-app results separately from the Node evidence.

S10g0 awaits user confirmation. Next children: S10g1 OpenAlex, g2 Commons,
g3 DuckDuckGo, g4 OASIS, g5 Google, one provider omission and test gate at a time;
reorder if a consumer audit warrants it. Shared search-provider-view remains common.

## S10f2 HTML/TinyMCE handler demand loading - user validation pending (2026-12-08)

S10f1 user-confirmed: PASS: 27 checks and CList test passes. The shared-helper audit
found createReference, pushAndDisplayReference and displayReferences in tinymce.js,
used by Text, Event, Annotation, Collab, LaTeX and Etherpad. Moved these unchanged
compatibility APIs to existing common references.js, preserving argument/return values,
live identity, deduplication and extension/reply metadata. Updated annotation dependency
comment; no new shared module, reference shape, UI pattern or attribution algorithm.

The single html-editor implementation script is now onDemand. Local annotation-editor
now depends on external-libraries directly rather than forcing the main HTML handler.
Both use existing ensureTinyMCE for their library; annotation/Event body configurations
remain independent. tinymceConfig, insertion logic and TinyMCE_Intialized stay private
to the main HTML implementation; audit found no external consumers. Library loading,
assets, rich initialization, fallback, draft and captured session checks are unchanged.

Picker and HTML file selection use existing metadata/shared readiness. First selection
prepares the real handler before transfer choices; mounting then waits on its existing
library lifecycle. Common attribution works without either main HTML handler or library.
Opening Annotate no longer loads main HTML implementation just to get those helpers.
Service account discovery/authorization and native annotation publication are unchanged.

455 focused Node tests pass: 273 HTML/reference/annotation/Event/gRSShopper/collaborative/
editor/file/startup/group checks and 182 service/profile checks. All 262,144 profiles
preserve order and demand omission. Actual late main-handler evaluation registers its
configuration without loading TinyMCE or defining common reference APIs. Shared fixture
mocks mounts, library/script delivery, sessions and views; real iframe/assets and live
editor/service behavior require separate evidence. No agent browser checks performed.

Inventory stays384/foundation15. Common automatic scripts275->274; all configured account
groups select360. Four demand groups defer24 classic scripts total: HTML1, LaTeX8,
Slides7 and annotation-editor8. This is script-selection evidence, not measured latency.

User fixture: https://localhost:51888/tests/html-editor-demand.browser.html?v=2026-12-08.8
Expected PASS: 21 checks. Fresh local CList reload: confirm Text citations/Write about
this work before opening HTML; then first-open HTML (TinyMCE), edit/transfer text, switch
away/back and load an HTML file if available. Confirm Alt+A/annotation draft and Event
editor still work; normal Collab/LaTeX/Etherpad reference behavior may be checked when
used. No Send, publication or forced live service writes required.

S10f2 awaits user results, completing S10f after confirmation. Next is S10g: separate
search-provider discovery metadata, then demand loading one provider at a time while
retaining Find, queries, credentials/session captures and legacy provider semantics.

## S10f1 local annotation editor demand loading - user validation pending (2026-12-08)

S10e user-confirmed: PASS: 23 checks and CList tests pass. The local annotation editor's
eight files are now onDemand. Navigation now requires common annotation-context rather
than forcing annotation-editor. Keep HTML/TinyMCE handler common for this increment;
S10f2 must audit its other shared helpers before omitting that separate file.

Existing shared metadata/readiness prepares the real local handler for editor picker,
direct switching, captured Alt+A, reference-panel Annotate and native annotation files.
Those first-use entry points already await the switch, so no additional adapter or
policy engine was required. Common Write about this works in the active editor without
loading the dedicated annotation implementation. Common annotation reading/discovery,
native/Hypothesis/gRSShopper publication workflows and service controls remain independent.
Local editor is still available with native Annotate disabled; loading does not authorize
native service use. Body fallback, private drafts, citation/reference extensions, return
editor and accepted/uncertain Send rules retain their existing implementation.

406 distinct focused Node tests pass across focused runs: 224 annotation/body/Send/file/
references/navigation/editor/startup checks and 182 service/profile checks. All 262,144
account profiles preserve order and demand omission. New entry tests use real quote,
reference action and editor/file/loader controllers with mocked delivery/mounts/body/views.
Actual late script evaluation registers only local editor APIs, not native service schema
or publisher. TinyMCE/browser rendering and live Send are not established by these mocks.

Inventory stays 384 /15 foundation; common automatic scripts fall from 283 to 275 and
all configured account groups select 361. Three demand groups defer 23 classic scripts:
LaTeX8, Slides7, annotation-editor8. No measured startup latency claim; scripts/mounts
already dispatched are not cancelled by caller expiry. Source remains intact when
preparation fails/expires; explicit retry reuses accepted dependencies.

User fixture: https://localhost:51888/tests/annotation-editor-demand.browser.html?v=2026-12-08.7
Expected PASS: 27 checks. Fresh local CList reload: confirm Write about this works in the
active editor, Alt+A opens Annotate on first use with its quote/citation, reference-panel
Annotate works, drafts remain editable and native annotation files load if available.
Confirm annotation reading/ordinary CList still work. No Send/publication required.
S10f1 awaits user reports. Next after confirmation: S10f2 HTML/TinyMCE dependency audit,
then its independently verified omission if shared helpers can remain available.

## S10e LaTeX demand loading - user validation pending (2026-12-08)

S10d user-confirmed: PASS: 26 checks and normal CList all good. LaTeX is now the second
production onDemand editor: eight implementation files no longer enter ordinary startup
or account readiness. Shared Collab core remains common for independent callers; its
31 files are not claimed as removed here. No LaTeX implementation/connection/compile
code, account shape, publication transport or service preference changed.

Audit: LaTeX exposes its editor handler rather than a separate global opening API.
Picker/direct mount/text-file choices use common metadata and shared readiness. Keep
its existing isRegistered visibility both before download and on the real handler.
Transfer offers the handler's actual Insert support, not a fabricated Overwrite method.
Reference parking/reactivation retains handler-owned live resync. Doc-ID connection,
read/edit links, compile/PDF controls, bibliography, drag/drop and shared resources stay
inside the original lifecycle after implementation loading. Generic Share uses the
mounted handler; external REST share links remain external service entry points.

338 focused Node tests pass: 156 demand/editor/file/LaTeX preparation/resource/control/
sharing/startup checks and 182 service/profile checks. All 262,144 account profiles
retain order while omitting demand roots. Actual late evaluation registers LaTeX and
its resource/content/control/preparation factories without mounting/network; registration
visibility and unmounted sharing/doc identity are checked. Shared fixture mocks actual
mounts, delivery, resources and views; it does not establish CodeMirror, WebSocket,
compile/PDF or live shared-document behavior.

Full inventory stays 384 /15 foundation. Common automatic scripts fall from 291 to 283;
all configured account groups select 369. Slides and LaTeX together defer 15 scripts;
no measured startup latency claim. Existing profile expectations now reflect the eight
additional omitted files; Collab common-dependency coverage is retained.

User fixture: https://localhost:51888/tests/latex-demand.browser.html?v=2026-12-08.6
Expected PASS: 23 checks. Normal local CList, as a registered user: fresh-reload and open
LaTeX, insert text from another editor, edit, switch away/back, and open a text/TeX file
using LaTeX if available. Confirm usual connection/share/compile controls remain present
and normal Collab/Slides/CList behavior works. Live connection/compile results are
separate user evidence; no publication required. Guests should retain the existing
hidden LaTeX choice until registration, not a new behavior from demand loading.

S10e awaits user reports. Next after confirmation: S10f local annotation editor and
HTML/TinyMCE dependencies, preserving common quotes, native drafts, Alt+A and services.

## S10d Slides demand loading - user validation pending (2026-12-08)

S10c user-confirmed: PASS: 30 checks and normal CList tests pass. Slides is now the
first production onDemand group: its seven classic implementation scripts are omitted
from ordinary startup/readiness for guests and configured accounts. Metadata still
provides editor and native snapshot/layout/PowerPoint representation choices. No new
entry module, service switch, external library loader or data format was introduced.

Picker, direct switch/mount and saved-file selection reuse shared explicit group
readiness. Fixed the transfer prompt's assumption that its target handler was already
registered: capture source/content/references/ownership first, prepare missing target,
then offer its real supported transfer actions. Actual Slides offers Insert rather
than Overwrite. Expired picker/file waits cannot mount or replace the source; script
delivery already in progress can finish. Ready handlers keep their existing paths.

Audited implementation consumers: other modules refer to Slides through metadata/file
recognition or editor registration, not direct Slides APIs. Import/recovery/export/layout
controls register with the real implementation and are only visible for a mounted Slides
instance. Existing dynamic vendor/recovery imports, mount lifecycle, parking, native
loading, publication content and saver/loader APIs are unchanged. Do not infer cancelled
mounts, live rendering, recovery persistence or successful exports from mocked delivery.

345 distinct focused Node tests pass across focused runs: 163 editor/file/recovery/
layout/IO/startup/group tests and 182 service/profile tests. All 262,144 account profiles
preserve selection order with demand groups omitted. Corrected older profile expectations
for seven fewer automatic scripts, and an older recovery-startup fixture's extraction
boundary so it isolates initialize rather than including the newer getSharing property.

Production inventory stays 384 total /15 foundation. Common automatic scripts fall
from 298 to 291; all configured account groups plus common select 377 rather than 384.
Only Slides is demand-only. Explicit dependency closure and subsequent reuse load its
seven files once. This establishes script selection, not measured wall-clock improvement.
Actual late evaluation confirms Slides and its two loaders/four savers register without
mounting/network and remain hidden outside Slides. Shared fixture mocks mounting,
delivery/storage/views while exercising real picker/file/loader controllers.

User fixture: https://localhost:51888/tests/slides-demand.browser.html?v=2026-12-08.5
Expected PASS: 26 checks. Normal local CList: on a fresh reload, confirm Slides appears
and opens on first selection; Insert text from another editor, edit, switch away/back,
and check saved native Slides/layout loading if available. Import/recovery/export choices
should still appear inside Slides. Confirm other editors/normal CList work. No publication
needed; real recovery/export/live collaboration evidence is separate.

S10d awaits user reports. Next after confirmation: S10e LaTeX, with its actual registration
visibility, local/shared entry points and file/export paths audited before omission.

## S10c demand-only selection - user validation pending (2026-12-08)

S10b user-confirmed: PASS: 21 checks and all normal CList functions pass. This is
separate browser/manual evidence, not a live service or publication claim.

Extended trusted feature group metadata with optional onDemand boolean. Common/account
selection excludes independent demand-only roots, including null/conservative and
failed-discovery selection. Explicit ensureGroups IDs still resolve the full dependency
closure through the existing serialized loader. A common/account consumer that requires
a demand group still loads it: the flag controls automatic roots, not dependencies or
service authorization. Explicit loadAll retains its existing full-inventory meaning.

Demand-only groups cannot be foundation groups, accountType groups, or dependencies
of the foundation. Account groups retain their existing configured/disabled selection;
independent-feature demand is a separate reason. Validate bad flags and unused dependency
errors before delivery. Definitions are captured immutably. No second loader, policy,
preference, runtime state object or loading UI was introduced.

Existing download retry, shared-file deduplication, overlap serialization and permanent
reload-required state after unsafe evaluation remain. Caller ownership is checked before
and after explicit readiness; delivery already underway may finish and is not cancelled.
Expired callers receive false and may not mount/use the result. This does not cancel
legacy mounts or service requests already dispatched.

103 focused Node tests pass across demand/startup/foundation/preferences, editor and
reader readiness/metadata, groups and all 262,144 existing account profiles. Corrected
one older preference-restoration inventory assertion from 381 to the current 384 scripts.
Production manifest remains 384 total /15 foundation /298 common; no onDemand groups
are enabled in production yet, so there is no new startup omission or performance claim.

User fixture: https://localhost:51888/tests/demand-loading.browser.html?v=2026-12-08.4
Expected PASS: 30 checks. Production plan/loader/startup/session/account logic with
mocked delivery, KV, credentials and views; no native editor mount, browser network
failure or live-service evidence. Normal local CList: confirm startup completes and
editor/service choices and ordinary reading/editing still work. No publication needed.
S10c awaits user reports. Next after confirmation: S10d Slides as the first actual
independent demand-only implementation, after auditing all picker/file/import entry paths.

## S10b editor feature metadata - user validation pending (2026-12-08)

Added common editor-feature-catalog.js with immutable discovery metadata for Text,
HTML/TinyMCE, Collab, LaTeX, Slides, Annotate, Collection and Event. Fields describe
key, group, label/icon, content types and registration visibility; no credentials,
content or executable handlers. Service/extension editors continue through their
existing registry and policy; Discussions account metadata stays in the service catalogue.
Search/read metadata remains a separate S10g concern, not an invented editor interface.

Picker and file-representation discovery merge metadata with actual handlers. Loaded
handlers remain authoritative, retaining order/visibility/active service rules. No
fake handler is registered. For a genuinely missing implementation, selection uses
existing ensureGroups with the explicit metadata group and original ownership guard
before source parking, mounting or file review. Ready handlers retain their existing
mount timing; direct initializeEditor remains mount-only. Guards cannot cancel a
service editor mount already dispatched. Existing content-first/native routing stays.

All production implementations remain eager. This is metadata groundwork, not script
omission or a measured startup speedup. Existing ordered scripts plus one common file:
384 total /15 foundation /298 common, 18 account-selectable types. All 262,144 account
profiles preserve order. S10c still must implement demand-only group selection before
S10d can omit Slides.

307 distinct focused Node tests pass (125 editor/loading/recognition/references/controls/
startup/group tests across focused runs, 182 prior service/profile tests). Actual late
registration confirms all eight descriptors match production labels/icons/content types
without mounting or network. Shared metadata fixture has 21 assertions with mocked
script delivery, sessions, mounts and views; no browser or live editor evidence inferred.

User fixture: https://localhost:51888/tests/editor-metadata.browser.html?v=2026-12-08.3
Expected PASS: 21 checks. Normal local CList: confirm editor choices remain available,
Slides and LaTeX open as before, text/citation transfer works, and Load still offers
appropriate editors for a saved file (native Slides if available). No publishing needed.
S10b awaits user reports. Next after confirmation: S10c demand-only manifest selection.

AI planning context; 2026-12-08. Incremental, reorderable; see current checkpoint above.
Continue [selective-loading plan](selective-loading-plan.md). Read first principles,
testing and relevant publishing/contracts instructions before implementation.

## Incoming Discussions work incorporated (2026-12-08)

Pulled main through 0b69ad9 (PR #16, implementation 441f47b) by fast-forward.
The 13 incoming files did not overlap existing local work; no stash, reset or local
work commit was needed. Preserved the upstream implementation and fixtures.

Discussions is now an application-neutral room-listing service, not a synonym for
PeerJS. Its new configurable account has type Discussions, instance URL and supplied
permission d. getDiscussionsUrl resolves that account before the default service.
Listings use application/joinInfo; the current P2P client selects p2p-chat entries
with a usable joinInfo.peerId and normalizes those to its existing name/peerId shape.
Create/heartbeat requests send the same application-specific join information.

Integration fix: added Discussions to the existing common account catalogue so
saved accounts survive catalogue-based loading and remain discoverable. Extended
the unloaded-account recognition fixture. Updated affected asset versions. No new
service toggle, permission category, room application or server-side behavior added.
58 focused Node discussion/action/heartbeat/catalogue/startup/group tests pass.
No agent-run browser, live directory or PeerJS tests.

S10b remains next. Its metadata must preserve Discussions account discovery even
when Chat's schema producer is later unloaded. Before S10h omission, expand:

| ID | Status | Required scope |
|---|---|---|
| S10h0 | user confirmed within recorded scope | Separate configurable room-directory schema/resolution from P2P presentation and transport. Catalogue recognition stays common. Preserve configured server and default fallback without loading all Chat files merely to discover account choices. |
| S10h1 | user confirmed within recorded scope | Test actual asynchronous server resolution at list, Create/Leave and heartbeat entry points. Capture original account selection, endpoint/token/session/peer/discussion before waits and recheck afterward. Existing source fingerprints use defaults/session, so configured-account changes need explicit coverage. Preserve accepted receipts and captured destinations during recovery. |
| S10h1a | user confirmed | Directory-list asynchronous resolution;22 fixture checks plus normal Join confirmed. |
| S10h1b | user confirmed | Create/Leave captured resolution, pre-write control/domain guards and original receipt/review/retry ownership.64 shared fixture checks. |
| S10h1c | user confirmed | Capture heartbeat setup/stop ownership before async endpoint resolution; reject stale completions without stopping replacement timers. |
| S10h2 | user confirmed | Preserve the application-neutral wire contract and the P2P adapter's deliberate filtering. Add unknown-application/malformed P2P joinInfo tests; do not invent support for another application's join action. Keep generic room metadata separate from private peer/session resources. |
| S10h3 | a-c confirmed; d user validation pending | Then introduce demand loading for room-listing/Chat entry paths with menu, invite, peer-store discovery, login/logout and teardown coverage. No implicit PeerJS connection merely from discovering a Discussions account. |

Imported discussion/heartbeat fixtures mock getDiscussionsUrl in their bridges.
They establish their stated controller/wire behavior, not coverage of the real
configured-account resolver or its asynchronous ownership. S10h1 fills that gap.
Do not treat this pull as completing S10h or authorization to publish a room.

## Confirmed starting point

S09f9e user-confirmed: PASS: 31 shared Annotate checks; normal CList tests pass.
This is separate from mocked Node evidence, not proof of live Send/registration.
Current production graph: 383 scripts, 15 foundation, 297 common; 18 account types
select optional groups. Node graph probe and 45 focused startup/group/editor/reader
readiness tests pass. No browser checks performed by the agent.

Account types and independent features are different reasons to load code. A local
editor, shared link, imported file or explicit search may require a module without
a configured service account. Reuse the existing ordered loader and ownership
guards; do not create parallel loaders or service-specific preference engines.
Loading does not grant service access; existing service policy still governs use.
Do not add feature switches merely to support loading.

## Findings that determine order

- Built-in editor choices iterate loaded editorHandlers in editor-switch.js.
  Find choices iterate loaded readers with search functions in find.js. Removing
  their implementations now would silently remove choices.
- Generic ensureGroups(null) currently prepares the common runtime. Demand-only
  groups need explicit selection semantics; otherwise ordinary readiness would
  immediately reload everything omitted at startup.
- files.js uses editorHandlers for representation/routing. Recognition metadata
  must survive unloaded handlers; prepare the selected implementation before
  deciding a file is unsupported. Preserve content-first choices and rollback.
- navigation currently requires annotation-editor; html-editor is required by
  annotation-editor. Removing their scripts alone cannot make either optional.
- collab-core (31 files) is required by latex, editor-sharing and collab-setup.
  Its setup workflow is currently inside core; separate that setup-only dependency
  before treating configured Collab account setup as independent of editor code.
- Chat has 32 files and requires identity (21 files), which is also required by
  migration/following. Delaying chat does not by itself delay identity.
- Calendar local tools depend on collections; collections also serve files,
  publication and CListBin. Shared infrastructure remains common until its own
  callers have explicit readiness. File counts are scope, not promised savings.
- TinyMCE, PeerJS and Google Identity already use external-libraries.js lazy
  loading. Preserve that loader's asset paths, error/retry semantics and ownership.

## Progress map

| ID | Status | Increment and completion condition |
|---|---|---|
| S10a | complete | Graph/entry-point audit and this map. No runtime omission. |
| S10b | user confirmed | Lightweight independent-feature metadata, initially with every implementation still eager. Keep metadata separate from executable handlers; describe editor labels/icons/content types and explicit feature/group identity. Adapt editor discovery and supported file recognition to this metadata without changing mount semantics. Identify search/read metadata separately; do not invent one handler shape for all features. Test unchanged choices and unsupported/legacy inputs. |
| S10c | user confirmed | Extend existing manifest/plan/startup to express demand-only groups and explicit reasons. Ordinary common readiness must not pull them back; explicit selection prepares dependency closure in original order, once. Preserve foundation/account semantics, shared files, guest/session ownership, safe download retries and reload after uncertain evaluation. Keep all production groups eager until this mechanism is verified. |
| S10d | user confirmed | First actual omission: Slides (7 files). Audit all picker/direct/file/template/publication entry points before marking it demand-only. Keep discovery/recognition, captured transfer/content and drafts; reject stale mounts. User checks editor, native file loading and normal CList. |
| S10e | user confirmed | LaTeX (8 files), one complete editor increment. Preserve local/shared resources and native file/export behavior. collab-core remains common until S10i; no claim of removing its 31 files here. |
| S10f | user confirmed | Local annotation editor (8 files) and its HTML editor dependency (1 file) in separately tested children if necessary. Remove navigation's forced editor dependency only after Alt+A explicitly prepares its captured target. Common quote/discovery/publication helpers remain available; preserve drafts, citations, rich fallback and native formats. |
| S10g | implemented; fixtures confirmed; live Google deferred to roadmap | Search providers (6 files), provider metadata then one provider at a time. Keep Find available and preserve original queries/account/session captures, pagination and legacy no-argument providers. Do not omit Find's 4 common files merely because providers can be delayed. |
| S10h | user confirmed normal flows/correction54; demand29 not explicitly reported | Chat (31 implementation files plus common capture view): expand children after auditing direct menu, invites, peer discovery, identity, authentication, connection lifecycle and teardown. Guest/shared-link behavior and peer annotation discovery must retain explicit reasons. No omission until all entry points are covered. |
| S10i | i1 user confirmed; i2a audit complete; i2b user confirmed; i2c user confirmed; i2d user confirmed; content review confirmed; Save continuation user confirmed; visible message confirmed; i3 user confirmed; i4a fixture/editors user confirmed; i4b cold checks user confirmed; editor layout user confirmed; document-list scrolling user confirmed; i5 complete within recorded scope | Collab core (28), account setup (4) and editor-sharing (1): first split setup-only workflow dependency, then prepare local/shared editor, shared link, LaTeX and Share entry points. Preserve mounted/parked resources and library callbacks; loading guards cannot cancel provider mounts or live connections. |
| S10j | implemented; complete: Node and user checks passed | Remaining feature audit complete: translation transport and Event editor demand-only; intentional common roots documented in selective-loading-closeout.md. |
| S10k | implementation/docs complete; complete: Node and user checks passed | One full Node set and one consolidated user browser fixture; keep normal/live checks separate and deferred roadmap issues explicit. |

## Design constraints for S10b/c

Use plain JavaScript and the existing registries/controllers/views. Metadata is
discovery, not authorization or a replacement editor implementation. Prefer extending
the current catalogue pattern where appropriate; inspect current contracts first.
Keep credential/account bodies out of metadata and public presentation state.
Register executable handlers only when modules actually evaluate; preserve legacy
entry points through shared readiness adapters where required.

Do not create fake initialized handlers that can receive content before mounting.
Keep editor switching serialized; capture source/target/content/session before awaits,
expire stale controls, and preserve draft/park/restore and collaborative resync.
Do not preload every optional editor just to render its picker or identify a file.
An explicit feature dependency may still load a shared module used elsewhere.

Each runtime increment requires focused Node tests, a browser fixture URL and exact
expected count, then separate user-run fixture/normal-app evidence. Document mocked
effects and live-service limits. Keep this map and human/testing catalogue current.
Stop each actual omission at the user validation checkpoint; implementation choices
and order can change with evidence or user direction.

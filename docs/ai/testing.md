# Testing instructions for AI coding tools

## JavaScript directories (2026-12-11)

Moved410 owned files into service/feature directories while retaining filenames.
Main/standalone entries, source-relative imports/JSDoc, Node/browser test paths
and documentation are updated. Vendor bundles unchanged. Loading policy/order
retained:389 feature scripts/15 foundation/174 common/87 account-dependent/
261 all-account automatic/128 demand scripts in20 groups.

Full combined Node suite PASS:2109/2109, zero failures/skips (outputs/js-organization-validation.txt). Initial run found five remaining test path/stub assumptions (27 failed cases); corrected the test references and reran the full suite successfully. File/import/entry/inline-syntax checks passed; User confirmed PASS:18 combined browser fixtures and all normal CList checks (2026-12-11). Directory reorganization is complete. This is separate from automated Node evidence and does not assert untested live writes. Local server HTTP read of combined fixture returned200; this is asset delivery, not browser execution. One user browser URL:
https://localhost:51888/tests/js-organization.browser.html?v=2026-12-11.2
Expected PASS:18 fixtures plus aggregate count. Mocked services/peers/storage;
layout cases measure fixture geometry. Normal application confirmation remains
user-run. See [directory guide](../js-organization.md) and [AI progress plan](js-organization-plan.md).

## Identity, migration and administration loading (2026-12-11)

Implemented all three approved groups before one combined validation checkpoint.
Identity21, migration7 and App Settings4 now load on demand. Common entries retain
menus/loading/retry; migration is opened separately inside hosted Identity.
Following and Chat no longer depend on identity management; common crypto remains.
Existing operation coordination, write receipts and explicit recovery remain.

Current feature counts:389 total/15 foundation/174 common/87 account-dependent/
261 all-configured automatic;20 demand groups defer128 scripts. Foundation is
included in common; shell/vendor scripts are outside these feature counts.
No speed measurement or live-write claim. See [management loading plan](management-loading-plan.md).
Combined full Node suite PASS:2104/2104, zero failures/skips (outputs/management-loading-validation.txt). Initial run exposed missing methods in the new synthetic DOM fixture; corrected its HTML-model setup and reran the full suite successfully. User confirmed PASS:43 browser checks and normal CList:Identity, migration form and App Settings open correctly; Following and Chat still work (2026-12-11). This phase is complete. This confirms opening/reading behavior, not live identity mutations, migration execution or settings writes.

Browser URL: https://localhost:51888/tests/management-demand.browser.html?v=2026-12-11.1
Expected PASS:43 checks. Actual modules/controller/view mounting with synthetic
HTTP/storage/crypto; no identity, migration or administration writes.
Normal checks:Identity/status, explicit migration form (no Preview/Run), App Settings
picker if authorized, Following and Chat identity display. No destructive checks.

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

## S10h3a fixture confirmed; collaborative Share 404 under investigation (2026-12-10)

User reports chat-entry PASS:12. The reported sharing error came from
collab-invite-btn (document Share), not feed Share to chat. Co-edit link identifies
collab.mooc.ca and the captured did:key-namespaced document. A credential-free GET
to the exact /api/documents/encodeURIComponent(docId) returned200 with document
metadata and allow_anonymous:false. No document/access changes were made. This
does not reproduce the earlier authenticated404 or establish its cause. Requested
explicit Check current settings retry and, if needed, failed Request URL without
Authorization. Do not add fallback, change permissions or infer a missing server
route from the earlier404. Normal Chat-menu/feed-share gate remains separate.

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

## S10g5 live Google permission issue (2026-12-10)

User reports PASS:57 for google-demand fixture, but live Google returns
"Permission denied on the service." Fixture evidence is confirmed; live Google
search remains unresolved. Do not mark S10g fully validated or infer a loader
defect from this response alone. Account/API enablement, key restrictions and
project eligibility need verification. Google's official Custom Search JSON API
overview states that new customers are no longer accepted and existing customers
must transition by January 1, 2027:
https://developers.google.com/custom-search/v1/overview
The supplied hexadecimal identifier may be the search engine cx rather than a
Cloud project; do not assume it identifies the API key's project. No credentials
were requested or live API requests made by the agent.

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

## Discussions updates pulled and integrated (2026-12-08)

Fast-forwarded main to 0b69ad9 (PR #16 /441f47b). Incoming 13 files had no overlap
with local tracked/untracked work; existing changes remain. New Discussions accounts
configure an application-neutral room-listing server. P2P uses application p2p-chat
and joinInfo.peerId; its internal entry shape stays name/peerId. Added Discussions
recognition to the common catalogue, fixing an integration test and retaining saved
accounts. Refreshed affected asset versions; no new service switch or room publication.

58 focused Node discussion/action/heartbeat/catalogue/group/startup tests pass.
No agent browser or live directory/PeerJS evidence. S10b metadata remains next and
must retain this account type. The feature-loading plan now expands S10h0-h3 for
separate room-directory discovery, real asynchronous configured-server ownership,
application-specific adapters and eventual Chat demand loading. Imported fixtures
mock the resolver; actual account-resolution races remain explicit planned coverage.
See [S10 plan](feature-loading-plan.md). No other implementation increment started.

## S10a scoped; Annotate confirmed (2026-12-08)

User reported S09f9e PASS: 31 checks and normal CList tests pass. Annotate selective
loading and complete native service control are user-confirmed within that scope;
no live registration/Send evidence inferred.

S10 dependency/entry-point audit is complete. Production graph remains 383 total,
15 foundation, 297 common. 45 focused Node startup/group/editor/reader readiness
checks pass; no runtime changes or agent browser checks. Editor/search choices depend
on loaded registries, so metadata must precede omission. The phased map is in
[Independent feature loading](feature-loading-plan.md): S10b metadata with eager code,
S10c shared explicit-demand selection, then Slides as first omission, followed by
separate editor/search/chat/Collab/tool increments and user validation checkpoints.
Next implementation: S10b; no new feature switches or eager-module removal yet.

## S09f9e Annotate service control - user validation pending (2026-12-08)

Implemented the approved complete native Annotate policy using existing shared service
preferences, encrypted storage, settings view, account filtering and generation guards.
One Annotate control governs native configured/federated/peer/typeless stores, reads,
counts, health/registration and writes. Filter discovery at consumption, including
cached records; keep other providers and shared DID/follow discovery independent.
Unknown/failed preferences follow the existing audited-type fail-closed behavior.

Local Annotate editor, quotes, Alt+A, drafts, native files and references remain common.
Disabling immediately removes tracked native rows and native count contributions;
independent rows/counts remain. Re-enable does not resurrect stale rows/counts or start
native reads/writes. Shared Send choices refresh without changing draft/body/references
or privacy. Original capture guards stop expired sends, including disable/re-enable
during body preparation. Accepted/uncertain results and registration receipts remain;
no automatic write/registration replay. Native reads retain original service/session
ownership; provenance/guards stay private in WeakMaps, outside serialized records.

Setup uses shared accountSetupDependencies serviceType support and captured compatibility
operations. Health/direct registration and raw publication transport also enforce policy.
Post-login reads current preferences when needed, omits disabled native defaults and
captures service use per step; accepted registration recovery saves the account without
registering again. Login and independent default setup continue. No stored data-shape
change, new preference engine, service-specific toggle UI or server logic.

358 distinct focused Node tests pass across integration and existing service profiles
(183 integration checks across focused runs; 175 prior service/profile checks). All
262,144 production profiles retain order: 383 total scripts /15 foundation /297 common;
six optional Annotate files. Scope includes cached/peer sources, raw boundaries, delayed
readiness/HTTP/body, mixed provider completion, setup/default recovery, Send privacy and
acceptance, active row/count updates, publication, local editor/navigation and startup.
These are mocked/in-process checks; browser, real registration and live Send remain
separate evidence. No agent-run browser tests.

User fixture: https://localhost:51888/tests/annotate-enablement.browser.html?v=2026-12-08.1
Expected PASS: 31 checks. Uses real shared settings/policy and annotation workflows/view
availability with mocked KV/crypto/session/delivery/HTTP/row rendering; no live writes.

Normal local CList: confirm one Annotate control in Options. Disable it: native Annotate
must disappear from New Account, publication/Send destinations and discovered sources;
loaded native rows/count contributions disappear. Saved account management records and
local editor/draft/citations/Alt+A/Write about this remain. Independent Hypothesis/
gRSShopper choices/results follow their own controls; shared annotation reading controls
may remain available. Re-enable restores choices; explicitly request reading to refresh
native results. No Send or registration required. Report live reads separately.

S09f9e awaits user fixture and normal-app confirmation. After confirmation, scope S10
children for independent editor/search/Chat/accountless loading before changing runtime.
See the [original policy audit](annotate-service-policy-audit.md) for the consumer map.

## S09f9d native Annotate policy audit complete (2026-12-07)

S09f9c user-confirmed: PASS: 15 checks; annotation reading, Alt+A, drafts/citations
and Write about this work. Audit found native discovered/peer filtering, setup/direct
transport/post-login guards and active UI refresh need integration before a complete
Annotate control. Shared local editor and other providers must remain independent.

Read-only production probe confirms Annotate is not yet an audited toggle and an
opaque disabledTypes Annotate entry does not block configured/federated native stores.
75 focused Node tests pass; no new runtime code, switch, browser or live service tests.
See [native Annotate policy audit](annotate-service-policy-audit.md) for boundaries
and S09f9e implementation/verification sequence. Next: implement that full boundary
using existing shared service policy, then user fixture/normal-app confirmation.

## S09f9c native Annotate readiness - user validation pending (2026-12-07)

S09f9b user evidence: PASS: 21 checks; Alt+A, annotation drafts/citations and annotation
reading work. Write about this was not separately confirmed; retain that manual check.

The two native schema/publisher scripts now use accountType Annotate, alongside the
already optional four setup files. Configured accounts use existing startup readiness.
Discovered/peer reads and batch counts explicitly prepare only the annotate group,
not account setup. Original session/current-operation checks run after preparation
and native response/body reads; peer records without a type retain their native-store
loading reason. Common annotation context/editor/read controls remain independent.

Shared annotation publication prepares native transport inside the existing locked
workflow before its first write. One preparation promise is retained across targets;
loading failure cannot trigger repeated preparation or writes. Original account/body/
privacy/session captures, per-target failures, accepted/uncertain receipts and provider
routes are preserved. Hypothesis and gRSShopper writes keep their existing paths.
No new account shape, server behavior or UI; no Annotate switch is introduced here.

331 focused Node tests pass: 156 annotation/editor/navigation/setup/startup checks and
175 earlier service/profile checks. All 262,144 production profiles retain order:
383 total scripts, 15 foundation, 297 common; Annotate contributes six optional files.
Actual native-free editor evaluation and late native/setup registration pass. New
readiness fixture uses production request/publication workflows with mocked delivery,
HTTP, credentials and writes; native batch expiry has a separate Node test. No browser,
live annotation read/registration or publication evidence is inferred.

User fixture: https://localhost:51888/tests/annotation-readiness.browser.html?v=2026-12-07.28
Expected PASS: 15 checks. Normal local CList: confirm Annotate New Account and editor
open, Alt+A/citations/drafts still work, and annotation reading/count controls work.
Please also check Write about this inserts a quote in the active editor. No Send or
registration required. Report any user-directed live annotation read separately.

After S09f9c confirmation, S09f9d audits the complete native-service enable/disable
boundary (discovered/peer sources, reads, setup and writes) before adding any switch;
then proceed to remaining S10 independent feature-loading work. Do not equate optional
account setup/native loading with completed native-service policy enforcement.

## S09f9b shared annotation context - user validation pending (2026-12-07)

S09f9a is user-confirmed: PASS: 26 checks; Annotate New Account opens; Annotate editor
accepts citations and editable draft text. Separate from automated Node evidence.

Extracted annotation-quotes.js (quote formatting, Alt+A navigation and existing
clistAnnotate/openAnnotationEditor compatibility controllers) and annotation-context.js
(profile/source helpers, configured/federated/peer discovery, existing Flow feedback,
handle/feed-author lookup). Moved existing functions without changing their contracts,
provider selection, privacy or network behavior. annotate.js now owns the native account
schema only. Cross-provider requests/view/reader remain in their existing modules.
The common annotation-context group owns those three modules plus the two extractions;
annotation-editor depends on that group rather than native annotate. Setup requires
native metadata and common context. Shared publication workflow remains unchanged.

This prepares native service omission; it does not yet omit the two native scripts
or introduce an Annotate switch. Shared/local editor registration and quote helpers
now evaluate without native schema/publisher/transport/account setup. Drafts, native
files, reference identity/extensions, body fallback and captured navigation ownership
retain their existing APIs. Flow/discovery still have independent provider reasons.

325 focused Node tests pass: 150 annotation/editor/navigation/setup/startup tests and
175 earlier service profile tests. All 262,144 production account profiles preserve
existing script order plus the two new common modules. 383 total scripts, 15 foundation,
299 common. Native-free evaluation and 21 shared fixture assertions use mocked service,
editor and account effects; no browser, live service or publishing evidence inferred.

User fixture: https://localhost:51888/tests/annotation-context.browser.html?v=2026-12-07.27
Expected PASS: 21 checks. No native service scripts or live network/writes in fixture.
Normal CList: confirm Write about this still inserts a source quote in the active editor;
Alt+A opens Annotate with the selected source/quote; Annotate accepts editable draft text
and citations; annotation reading/New Account still open. No Send required.

S09f9b awaits user validation. Next S09f9c: make native schema/publisher optional through
captured readiness at actual read/write/discovered-provider boundaries. Preserve shared
annotation requests/Flow and accountless editor entry points; decide the full native
service policy only after auditing all native transport consumers. No partial switch.

## S09f9a Annotate account setup - user validation pending (2026-12-07)

S09f8 is complete: user reported PASS: 26 loading checks, Collab New Account works,
and Collab, Slides and LaTeX editors work. These are user-reported normal-app checks,
not evidence of live registration or WebSocket synchronization.

Split Annotate account setup from the shared annotation/editor path. The existing
four setup files (workflow, controller, view, factory) form annotate-setup with
accountType Annotate. Existing startup/account reconciliation/picker readiness loads
these once for configured/selected accounts. Guests and unconfigured startup omit
them. Moved annotationSetupAccount default metadata into common post-login.js so
new-user default registration remains independent of account setup UI loading.
Flat script order, saved account data and registration receipts are unchanged.

This is S09f9a, not completion of the whole Annotate integration. The five shared
annotation service files and eight editor files remain common because navigation,
quote insertion, discovery, readers and other annotation providers use them. No
Annotate switch was added. Preserve local drafts, native files, references, body
fallback and shared publication workflows. Next S09f9b: map/extract shared editor
and cross-provider helpers before making remaining native service code optional.
Do not make navigation force-load the optional account setup group.

314 focused Node tests pass: 139 annotation/setup/post-login/accounts/navigation/
startup tests and 175 previous service-loading/profile tests. Production ordering
passes all 262,144 combinations of 18 account types; 381 scripts total, 15 foundation,
297 common. Actual shared/editor script evaluation registers the local annotation
handler without setup code or network requests; late setup evaluation registers the
existing account factory. Delivery, credentials, storage and service effects are
mocked. Corrected an older annotation-file test's missing ensureTinyMCE stub; its
existing readiness/fallback checks now run against the declared editor dependency.

User fixture: https://localhost:51888/tests/annotate-loading.browser.html?v=2026-12-07.26
Expected PASS: 26 checks. This tests shared startup/picker delivery behavior with
mocks; it does not test live annotation service requests or registration.
Normal local CList: open Annotate New Account without saving; confirm Annotate editor
opens, accepts a citation/quote and retains editable draft text. Confirm normal
reading/editor choices remain available. No Send/publication or account write needed.
S09f9a awaits user confirmation before S09f9b.

## S09f8 Collab account setup - user validation pending (2026-12-07)

S09f7 completed: user reported PASS: 22 checks and normal Calendar functions worked.
Disabling Calendar removed subscriptions while retaining local Calendar reading and
Event editor, as intended. This is separate user evidence from the Node checks.

Collab's three account setup/controller/view/factory scripts now have accountType
Collab in the existing startup manifest. Configured accounts load them once; a first
account uses shared picker readiness; guests/unconfigured startup omit them.
Moved collabSetupAccount default metadata to common post-login.js, preserving new
registration/default-account setup without eager account UI. The registration data
workflow remains common in its original order. Full flat script order is unchanged.
No account data shape or registration receipt/recovery behavior changed.

This is an account-setup loading boundary, not a Collab enable/disable policy.
No Collab switch was added. Common editor/local document/shared link/LaTeX features
remain available independently. Their service-use policy belongs to the later S10
feature-readiness work; omitting those files now would break independent entry paths.

224 focused Node tests pass: 56 setup/loading/post-login/accounts/startup tests and
168 earlier service profile tests. Production order checked across all 131,072
combinations of 17 service types; 381 total scripts, 15 foundation, 301 common.
Actual late evaluation registers the existing Collab account factory without network
requests; shared startup/picker tests mock delivery and service effects.

User fixture: https://localhost:51888/tests/collab-loading.browser.html?v=2026-12-07.25
Expected PASS: 26 checks. Script delivery, account/session data and service effects
are mocked; this does not test live WebSocket collaboration or registration.
Normal local CList: confirm Collab remains in New Account and its setup form opens
without saving; confirm the Collab editor, an existing document/shared link if
available, and LaTeX still open normally. Report actual live collaboration separately.
S09f8 awaits user confirmation; next is S09f9 Annotate editor/service boundary.

## S09f7 Calendar subscriptions - user validation pending (2026-12-07)

Removed the obsolete relay-capability-policy.md at the user's request. Calendar
subscriptions now use the existing shared service preference, account filtering,
startup readiness and operation guards. Only calendar-subscription.js and
calendar-subscriptions.js are optional for account type Calendar. The six local
Calendar/ICS/Event editor modules remain common; full script order is unchanged.
No saved account shape, local event storage or publication behavior changed.

Disabling Calendar hides its subscription account choices and immediately removes
external sources/events from an open Calendar view. Saved accounts and local events
remain. Re-enabling restores availability without an automatic network request.
An expired readiness/key/feed operation cannot revive after disable/re-enable or
account replacement. Source failures remain separate from local event results.

**294 focused Node tests pass**: 132 Calendar/controller/transport/Event editor,
account/settings/startup/relay tests and 162 existing service-loading tests. The new
production graph check covers all 65,536 combinations of 16 service types:
381 scripts total, 15 foundation, 304 common, plus the selected optional scripts.
These are mocked/in-process checks, not browser or live subscription evidence.

User checks: https://localhost:51888/tests/calendar-enablement.browser.html?v=2026-12-07.24
Expected **PASS: 22 checks**. This fixture uses production policy/filter/controller/
transport with mocked HTTP, session and rendering. In normal local CList, confirm
Calendar and Event editor open; disable Calendar in Options and confirm it disappears
from New Account and any subscription sources while local events remain; re-enable
and confirm choices return. If a subscription is configured, explicitly refresh it
and report that live read separately. No publication or account deletion is required.

S09f7 awaits those user results. Next after confirmation: S09f8 Collab account setup
boundary, retaining independent local documents and shared-link/editor entry points.

## Web relay removal confirmed (2026-12-07)

User reported retained relay fixture **PASS:34 checks** and confirmed the Web relay
switch is gone from local CList Options. Removal is complete within259 focused Node
tests and these separate user reports. Endpoint-scoped cache/capture fixes and normal
account/service controls remain. Additional proxy servers besides Proxyp are planned
in docs/roadmap.md; no new provider implementation or routing change is inferred.
Next selective-loading item: S09f7 Calendar local/account boundary.

## Web relay switch removed; additional proxy providers planned (2026-12-07)

User requested removal of the Web relay switch and a roadmap note for additional
proxy servers besides Proxyp. Removed the separate capability model/controller
branches, guest visit policy/button, request guards and obsolete capability fixtures.
Existing account/service controls and their original ownership guards remain.
Old disabledCapabilities data is preserved as an opaque extension and ignored;
previously disabling web-relay cannot keep requests blocked. No user-record rewrite.
Retained endpoint-scoped key caching, captured destination/header/issuer checks,
Services placement and accepted-write receipts. No provider routing change.

**259 focused Node tests pass** across retained relay cache/consumers, service policy/
settings/lifecycle, accounts, Options/transfer, Calendar, collections, Etherpad, Find,
startup and feature groups. The former64-check capability fixture is withdrawn;
its reported PASS is historical, not validation of a current control.

[Run retained relay checks](https://localhost:51888/tests/proxy-relay.browser.html?v=2026-12-07.23)
now expects **PASS:34 checks**, including an old saved relay-off flag being ignored.
In updated local CList, reload Options and confirm Web relay is absent, ordinary
service-type controls remain, and normal reading/editing still work. No actual
proxy operation or settings write is required. No agent-run browser checks.

Future support for additional proxy servers is in the roadmap; it is not implemented.


## S09f6a complete - user confirmed 2026-12-07

User reported **PASS:32 checks** and that all CList functions are working. The
captured relay/cache increment is complete within150 focused Node tests and those
separate user reports. No specific live relay import or feed request is inferred.
No Proxyp toggle or relay-selection policy was added. Next planned item: concrete
S09f6b relay-capability policy design, coordinated with S10; provider selection
remains separate from stored Proxyp account recognition.

## S09f6a captured relay/cache fix - user validation pending, 2026-12-07

**150 focused Node tests pass** across relay cache/consumers, Calendar subscriptions/
sessions, collection import/browser/publication, Etherpad connection/documents,
account/settings and manifest/startup. No service toggle/default behavior changed.
Manifest381/foundation15/common306 counts unchanged; collections now explicitly
requires oauth-shared for its original-issuer guard.

[Run relay checks](https://localhost:51888/tests/proxy-relay.browser.html?v=2026-12-07.21).
Expected **PASS:32 checks**. Production public-key helper, Calendar subscription path,
From URL loader and issuer captures, with mocked HTTP/cookies/editor handoff. Covers
normalized endpoint coalescing, independent/out-of-order completions, default changes,
fresh returned headers, disabled/missing/null/HTTP/network no-key fallback without
retry, invalid endpoints, Bearer/public-header compatibility and stopped requests
following relay/session changes. No agent-run browser or live relay/feed request.

Focused rerun:
`node --test tests/proxy-relay.test.cjs tests/calendar-subscriptions.test.cjs tests/calendar-session.test.cjs tests/collection-import.test.cjs tests/collection-browser.test.cjs tests/collection-publishing.test.cjs tests/etherpad-connection.test.cjs tests/etherpad-document.test.cjs tests/account-state.test.cjs tests/service-settings.test.cjs tests/feature-groups.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/startup-assets.test.cjs`

Normal local CList: confirm startup, reading/editing, Load -> From URL form and
Calendar controls still open normally. No relay setting changes, URL import, account
save, publication or live feed test is required. Existing user-directed URL/Calendar
reads may be checked separately if desired. Report fixture and normal-app evidence
separately. S09f6a remains user-pending; no Proxyp service toggle was added.


## S09f6 proxy audit complete (2026-12-07)

Documentation-only dependency/policy audit: saved Proxyp accounts currently do not
select transport; default and fixed relays serve accountless features. No toggle or
module omission added. A mocked production-code probe confirms the public-key cache
is not scoped to changed default relay URLs and OASIS retains its fixed endpoint.
46 existing focused Node tests pass (Calendar subscriptions, collection import,
Etherpad connection/document). No agent browser, live proxy or write tests.
See [proxy audit](proxy-service-audit.md) for evidence and children. Next safe
increment: S09f6a endpoint-scoped cache/captured header preparation. Broader relay
capability policy and configured provider selection remain design work with S10.

## CListBin complete; Options report resolved by environment (2026-12-07)

User clarified the missing Services list was observed on the older public
clist.mooc.ca deployment, not the updated local app. User subsequently confirmed
local CList tests pass. Combined with the separately reported **PASS:30 checks**,
S09f5d is complete within recorded scope. No local missing-list defect or cache
failure is established; the earlier cache explanation was a possibility, not a
confirmed diagnosis. No public deployment, commit or push occurred.

During investigation, moved the Services section above account migration and
refreshed cache versions consistently after the catalogue module relocation.
**98 focused Node tests pass** across Options/settings/CListBin/post-login/
collection/local-entry publishing and feature groups. The real Options regression
checks all15 service controls and section ordering. The updated standalone Options
fixture expects28 checks, but no user-run result for that fixture is inferred.
No live CListBin writes or catalogue changes were required. Next: S09f6 proxy audit.

## CListBin fixture pass; normal Options issue unresolved (2026-12-07)

User reported **PASS:30 checks**, but normal Options no longer shows the service
enable/disable list. S09f5d remains normal-app-pending. No fix or root cause claimed.
23 focused personal-options/settings Node tests pass; an additional current-code
Options mount probe renders the Services section and all15 audited controls (policy
unavailable in that isolated fixture, with Read services recovery). This does not
reproduce or disprove the user's normal-browser failure. Requested whether Services
heading, error text or neither appears; further diagnosis awaits that evidence.

## S09f5d CListBin integration - user validation pending, 2026-12-07

0x0 S09f5c is complete: user reported **PASS:27 checks**, normal CList checks and
authorized proceeding. No real upload inferred.

**715 focused Node tests passed** across CListBin and prior services, page/collection/
local-entry publishing, My Pages, default post-login setup and shared startup/account/
settings/editor paths. After final catalogue relocation/dependency declaration, **53
focused Node tests pass** (CListBin enablement, collection publishing, feature groups).
All32768 fifteen-service profiles preserve order:381 total scripts,15 foundation,
306 common plus9/5/9/3/6/10/13/8/2/2/4/1/1/1/1 for Mastodon/Bluesky/Discord/Blogger/
WordPress/Dropbox/LOCALRSS/Etherpad/gRSShopper/Hypothesis/AI/JSONBin/Gist/0x0/CListBin.

[Run CListBin checks](https://localhost:51888/tests/clistbin-enablement.browser.html?v=2026-12-07.19).
Expected **PASS:30 checks**. Production shared loading/settings/policy, raw adapter,
page/collection workflows, default setup descriptor and catalogue sequence; delivery,
KV/crypto, HTTP and effects mocked. Covers one switch, retained accounts, disabled
create/update/delete, accepted results, original captures across preparation,
metadata-only deletion recovery, default descriptor without adapter code, original
endpoint/session headers and partial catalogue receipts. Separate Node local-entry
controller test checks expiry during content reads. No agent browser, live CListBin
writes, new login/registration, remote catalogue changes or deletion evidence.

Focused subset rerun:
`node --test tests/clistbin-enablement.test.cjs tests/collection-publishing.test.cjs tests/collection-entry-publishing.test.cjs tests/web-page-publishing.test.cjs tests/post-login.test.cjs tests/my-pages.test.cjs tests/feature-groups.test.cjs`

Normal CList: toggle CListBin off/on in Options -> Services. Confirm New Account
and configured collection publication destinations follow the flag; existing accounts
and My Pages listings remain accessible. Confirm normal reading/editing. No login,
publication, To Web Page, overwrite or deletion is required. Report fixture and
normal-app results separately; S09f5d awaits user reports. Next: S09f6 proxy policy audit.


## S09f5c 0x0 integration - user validation pending, 2026-12-07

Gist S09f5b is complete: user reported **PASS:30 checks**, normal CList behavior
and authorized proceeding. No live Gist writes inferred.

**702 focused Node tests pass** across0x0/Gist/JSONBin, page/collection publishing,
My Pages and earlier services/account/settings/editor/startup. All16384 fourteen-
service production profiles preserve order:381 total scripts,15 foundation,307 common
plus9/5/9/3/6/10/13/8/2/2/4/1/1/1 for Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/
LOCALRSS/Etherpad/gRSShopper/Hypothesis/AI/JSONBin/Gist/0x0. Real one-file late registration
adds schema/adapter without network. CListBin remains eager pending its separate pass.

[Run 0x0 checks](https://localhost:51888/tests/zero-bin-enablement.browser.html?v=2026-12-07.18).
Expected **PASS:27 checks**. Production shared loading/settings/policy,0x0 adapter,
collection/page workflows and My Pages delete handling; script delivery, KV/crypto,
HTTP and effects mocked. Native Blob/FormData exercised in Node and browser fixture.
Covers one switch, retained records, blocked operations, accepted upload URL, multipart
filename/MIME/content and anonymous headers, original captures across preparation,
metadata failure and unsupported deletion preserving saved-page metadata.0x0 has no
update/delete support; those errors now carry definite:true to avoid uncertain-write
classification. No agent browser or live0x0 upload/deletion/publication evidence.

Focused subset rerun:
`node --test tests/zero-bin-enablement.test.cjs tests/gist-enablement.test.cjs tests/jsonbin-enablement.test.cjs tests/collection-publishing.test.cjs tests/web-page-publishing.test.cjs tests/my-pages.test.cjs tests/service-settings.test.cjs`

Normal CList: toggle0x0 off/on in Options -> Services. Confirm New Account and,
if configured, collection publication destinations follow the flag; existing account
forms stay accessible. Confirm normal reader/editor and My Pages listings. No upload,
publication, update or deletion needed. Report fixture and normal-app results
separately; S09f5c awaits those reports. Next child: CListBin (S09f5d).


## S09f5b Gist integration - user validation pending, 2026-12-07

JSONBin S09f5a is complete: user reported **PASS:24 checks**, normal CList checks
passed and authorized the next service. No live JSONBin writes inferred.

**691 focused Node tests pass** across Gist/JSONBin enablement, page/collection
publishing, My Pages and prior service/startup/account/settings/editor paths.
All8192 thirteen-service production profiles preserve order:381 total scripts,
15 foundation,308 common plus9/5/9/3/6/10/13/8/2/2/4/1/1 for Mastodon/Bluesky/Discord/
Blogger/WordPress/Dropbox/LOCALRSS/Etherpad/gRSShopper/Hypothesis/AI/JSONBin/Gist.
Real one-file late Gist registration adds schema and create/update/delete without HTTP.

[Run Gist checks](https://localhost:51888/tests/gist-enablement.browser.html?v=2026-12-07.17).
Expected **PASS:30 checks**. Production shared loading/settings/policy, Gist adapter,
collection/page workflows and My Pages metadata recovery; delivery, KV/crypto, HTTP
and effects mocked. Covers single switch, retained records, disabled operations,
accepted create/update/delete receipts, original target expiry across preparation,
metadata-only delete recovery, GET-to-PATCH expiry, captured credentials/filename,
raw URL and HTML URL fallback, and unchanged public visibility. No agent browser,
real GitHub authentication, Gist creation/update/delete or live metadata writes.

Focused subset rerun:
`node --test tests/gist-enablement.test.cjs tests/jsonbin-enablement.test.cjs tests/collection-publishing.test.cjs tests/web-page-publishing.test.cjs tests/my-pages.test.cjs tests/service-settings.test.cjs`

Normal CList: toggle Gist off/on in Options -> Services. Confirm New Account and,
if configured, collection publication destinations follow the flag; existing account
forms remain accessible. Confirm normal reader/editor and My Pages listing behavior.
No publication, update or deletion required. Report fixture and normal-app results
separately; S09f5b awaits user reports. Next separate child:0x0 (S09f5c).


## S09f5a JSONBin integration - user validation pending, 2026-12-07

AI S09f4 is complete within591 focused Node tests and the user's **PASS:28 checks**
and confirmed normal CList behavior. No live AI processing is inferred.

**679 focused Node tests pass** across JSONBin enablement, collection/page publishing,
My Pages, local-entry publishing, prior service integrations and shared startup/
account/settings/editor paths. All4096 twelve-service production profiles preserve
order:381 total scripts,15 foundation,309 common plus9/5/9/3/6/10/13/8/2/2/4/1 for
Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/LOCALRSS/Etherpad/gRSShopper/Hypothesis/AI/JSONBin.

[Run JSONBin checks](https://localhost:51888/tests/jsonbin-enablement.browser.html?v=2026-12-07.16).
Expected **PASS:24 checks**. Production shared loading/settings/policy, JSONBin raw
adapter, collection/page workflows and My Pages metadata recovery, with mocked
script delivery, KV/crypto, HTTP and effects. Covers one switch, retained records,
disabled create/update/delete, accepted write receipts, original captures across
collection flatten/page preparation, metadata failure and metadata-only delete
recovery. Additional Node controller regression proves definite pre-dispatch expiry
does not set the uncertain-delete lock. Real one-file late registration is network-free.
No agent browser or live JSONBin create/update/delete; existing public saved-page
URL reads remain independent of credentialed JSONBin API operations.

Focused subset rerun:
`node --test tests/jsonbin-enablement.test.cjs tests/collection-publishing.test.cjs tests/web-page-workflow.test.cjs tests/web-page-publishing.test.cjs tests/my-pages.test.cjs tests/service-settings.test.cjs`

Normal CList: toggle JSONBin off/on under Options -> Services. Confirm New Account
and, if configured, collection publication destination choices follow the flag;
existing account forms remain accessible. Confirm ordinary editor/reader and My Pages
listing behavior. No publication, overwrite or deletion is required. Report fixture
and normal-app results separately; S09f5a awaits user reports. Gist follows separately.


## AI fixture result - user reported 2026-12-07

User reported **PASS:28 checks** for the AI enablement browser fixture. This is
separate from591 focused Node tests. Normal CList AI off/on, New Account/Generate
template availability and ordinary reader/editor checks have not yet been reported.
S09f4 remains normal-app-pending; no live AI requests or costs are inferred.

## S09f4 AI integration - user validation pending, 2026-12-07

Hypothesis S09f3 is complete: user reported **PASS:38 checks** and confirmed normal
CList behavior. No real annotation publication is inferred.

**591 focused Node tests pass** across AI enablement/templates/summary/translation,
session/account/settings, previous services and startup/editor/read paths. All2048
eleven-service production profiles preserve order:381 total scripts,15 foundation,
310 common plus9/5/9/3/6/10/13/8/2/2/4 for Mastodon/Bluesky/Discord/Blogger/WordPress/
Dropbox/LOCALRSS/Etherpad/gRSShopper/Hypothesis/AI.

[Run AI checks](https://localhost:51888/tests/ai-enablement.browser.html?v=2026-12-07.15).
Expected **PASS:28 checks**. Real shared policy/loading/account/settings, template
entry/request continuation, summary request and translation workflow/controller;
delivery, accounts, KV/crypto, HTTP and UI effects are mocked. Checks cover one
switch, retained records, permission filtering, disabled direct requests, stale
code waits, stopped continuation/detection sequences, expired output and explicit
non-AI permission accounts. Real common entry plus four-file template runtime late
registration is network-free. No agent browser or live AI request/cost/disclosure.

Focused subset rerun:
`node --test tests/ai-enablement.test.cjs tests/chatgpt-requests.test.cjs tests/template-form.test.cjs tests/summarize.test.cjs tests/translate.test.cjs tests/service-settings.test.cjs`

Normal CList: disable/re-enable AI under Options -> Services. Confirm New Account
and Generate template choices follow the setting when an AI account is configured,
and existing accounts stay manageable. Confirm normal reader/editor functions.
Summary/translation controls remain shared reader tools; their request paths are
blocked by AI disable. Their separate permissions/preferences remain unchanged.
No template generation, summary or translation request is needed. Report fixture
and normal-app results separately; S09f4 awaits those reports.


## S09f3 Hypothesis integration - user validation pending, 2026-12-07

**541 focused Node tests pass** across Hypothesis enablement, annotation reads/
publishing/Send, account hooks/settings, preceding service integrations, editor
controls and startup/loading. All1024 ten-service production profiles preserve order:
381 total scripts,15 foundation,314 common plus9/5/9/3/6/10/13/8/2/2 for
Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/LOCALRSS/Etherpad/gRSShopper/Hypothesis.
Real two-file late registration adds schema, validation hook, read APIs and publisher
without service requests. Historical service matrices keep Hypothesis configured
when isolating earlier groups.

[Run Hypothesis checks](https://localhost:51888/tests/hypothesis-enablement.browser.html?v=2026-12-07.14).
Expected **PASS:38 checks**. Production startup/settings/policy, profile validation,
DID/user discovery, fetch/feed/count functions, shared annotation loading/filtering
and convergent publication are exercised with mocked delivery, KV/crypto and HTTP.
Covers disabled direct boundaries, original credentials across waits, stale profile/
follow/DID/search responses, discovered accountless reads, independent native sources,
private publication permissions and accepted target receipts with later writes stopped.
No agent-run browser, live Hypothesis profile/search/publication or real identity-host
request is inferred. Shared native/identity discovery remains independent; dispatched
requests are not cancelled.

Focused rerun command (a subset of the541-test validation):
`node --test tests/hypothesis-enablement.test.cjs tests/annotation-reader.test.cjs tests/annotation-publishing.test.cjs tests/account-state.test.cjs tests/service-settings.test.cjs`

Normal CList: toggle Hypothesis off/on under Options -> Services. Confirm New Account,
Post and Annotation Send choices follow the flag, existing accounts remain inspectable,
and native annotations remain available. If configured or discovered through follows,
confirm annotation reading works after enabling. Hypothesis uses the annotation paths,
not a separate ordinary Read account button. No account save, token change or annotation
publication is required. Report fixture and normal-app results separately; S09f3 pending.


## gRSShopper completion - user confirmed 2026-12-07

User reported **PASS:27 checks** and confirmed normal CList behavior. S09f2 is
complete within521 focused Node tests and those separate user reports. No live
publication, image upload or real TinyMCE synchronization coverage is inferred.
Next planned service: S09f3 Hypothesis.

## S09f2 gRSShopper integration - user validation pending, 2026-12-07

**521 focused Node tests pass** across gRSShopper enablement/editor, annotation
workflow/Send, shared uploader panes, prior services, account/settings/lifecycle,
editor switching and startup/loading. All512 nine-service production profiles
preserve order:381 scripts,15 foundation,316 common plus9/5/9/3/6/10/13/8/2 for
Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/LOCALRSS/Etherpad/gRSShopper.
The real two-file group registers schema/publisher/uploader/editor without network.

[Run gRSShopper checks](https://localhost:51888/tests/grsshopper-enablement.browser.html?v=2026-12-07.13).
Expected **PASS:27 checks**. Real startup/account/settings/policy, raw post/upload
transport, convergent annotation workflow and shared upload controller; script
delivery, KV/crypto, HTTP and UI/editor effects mocked. Checks include duplicate
loading, one switch, retained records, disabled direct APIs/mounts, interrupted file
preparation, caller expiry, accepted results, later-target suppression and retired
upload controls. Separate Node editor tests use actual pane controllers with mock
TinyMCE/DOM to verify retained accepted receipts and stopped queued upload effects.
No agent-run browser, live gRSShopper API, publication, image upload or real TinyMCE.

Normal CList: toggle gRSShopper off/on under Options -> Services. Confirm New Account,
Post and its editor choice follow the flag; existing accounts remain editable.
If configured with write permission, confirm the editor opens after enabling and its
Write/Edit/Upload/Publish panes remain available. No Publish or upload is required.
Report fixture and normal-app results separately; S09f2 awaits those user reports.


## Etherpad completion - user confirmed 2026-12-07

User reported **PASS:35 checks** and confirmed normal CList now works, including
single Services control, account editor filtering and automatic list refresh.
S09f1 is complete within the recorded443-test integration run,114 focused correction
tests and user reports. No live pad creation/import/append or iframe synchronization
coverage is inferred. Next planned service: S09f2 gRSShopper.

## Automatic editor-choice refresh (2026-12-07)

User reported **PASS:34 checks** and correct filtering after manually reloading the
editor list. Shared service-setting completion now refreshes an existing editor
choice list automatically through `populateEditorList`. The view reports whether
its surface contains choices or a transfer prompt; refresh preserves transfer
controls and does not open a closed pane. Hidden cached choice lists also update.
**114 focused Node tests pass**, including settings-driven picker refresh and the
real view's transfer-preservation contract. The shared fixture now expects
**PASS:35 checks** at
[Etherpad checks](https://localhost:51888/tests/etherpad-enablement.browser.html?v=2026-12-07.12).
Reload CList once for updated scripts; disabling/re-enabling Etherpad should then
update the existing editor choices without manually reloading that list.
User confirmation remains pending; no agent browser or live pad writes.

## Etherpad editor-choice correction (2026-12-07)

User confirmed31 fixture checks and a single Services button, then reported disabled
Etherpad still appearing in account editor choices. Normal-app validation remains
pending. `_populateAccountEditors` now reuses `availableServiceAccounts`; captured
editor readiness also carries the shared service-use guard. Account records stay
editable, stale picker/mount intents cannot revive after disable/re-enable, and
account-free guest entries retain their existing behavior.
**113 focused Node tests pass**, including real editor-picker policy integration.
[Updated Etherpad fixture](https://localhost:51888/tests/etherpad-enablement.browser.html?v=2026-12-07.11)
now expects **PASS:34 checks**. Reload CList, disable Etherpad and reopen the editor
picker: its configured account must be absent. Re-enable and confirm it returns.
No browser checks were run by the agent; no remote content writes required.

## Etherpad duplicate-control correction (2026-12-07)

User reported **PASS:31 checks**, then identified duplicate Etherpad Services
buttons. Normal-app acceptance remains pending this correction. Removed the repeated
Etherpad entry from the shared audited type list; added a uniqueness invariant and
strengthened the same browser assertion to require exactly one Etherpad button.
**59 focused Node tests pass** (policy/settings/Etherpad enablement/connection/document).
Reload and rerun [31 Etherpad checks](https://localhost:51888/tests/etherpad-enablement.browser.html?v=2026-12-07.10),
then confirm exactly one Etherpad Services control and its off/on behavior.
No service writes or agent-run browser evidence. Cache version for the policy module
and fixture helper updated; no persisted preference changes or duplicate repair needed.

## S09f1 Etherpad integration - user validation pending, 2026-12-07

**443 focused Node tests pass** across Etherpad enablement/connection/documents,
editor readiness/switching/sharing, chat-link handling, account/settings and prior
service/startup/loading suites. All256 eight-service profile/order combinations
pass:381 total scripts,15 foundation,318 common plus9/5/9/3/6/10/13/8 for
Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/LOCALRSS/Etherpad.

[Run Etherpad integration checks](https://localhost:51888/tests/etherpad-enablement.browser.html?v=2026-12-07.9).
Expected **PASS:31 checks**. Production shared loader/settings/policy, account and
guest transport, entry readiness, connection controller and creation workflow are
exercised with mocked script delivery, KV/crypto, HTTP, UI surfaces and editor effects.
The fixture checks account omission/duplicates, encrypted toggles, definite blocked
requests, guest reads and mount, stale load/session/link intent, expired pad listing,
non-reviving connections and retained accepted Create receipts without welcome replay.
No agent-run browser, real iframe, relay, pad creation/import or live synchronization.

Normal CList: toggle Etherpad off/on under Options -> Services. If configured,
confirm its New Account/editor account choices follow the setting, its existing
account remains editable, and the editor opens after enabling. Confirm normal text
editing still works. If you have an existing guest/shared pad link, confirm opening
it while account access is disabled still works; this is a separate guest access
path. No pad creation, append, import or sharing write is required.
Report fixture and normal-app results separately; S09f1 remains user-pending.


## LocalRSS completion and remaining-service audit (2026-12-07)

User reported LocalRSS fixture **PASS:39 checks** and normal CList pass, alongside
382 focused Node tests. S09e is complete within that evidence. No live import,
database creation or backend/Python coverage is inferred.
S09f documentation-only dependency audit resolves the real380-script manifest
(15 foundation,325 common); see the [child map](selective-loading-plan.md#s09f-remaining-service-dependency-audit-2026-12-07).
Runtime children remain pending; no additional browser fixture for the audit.

## S09e LocalRSS integration - user validation pending, 2026-12-07

Dropbox S09d is complete within the user's reported **PASS: 40 checks** and normal
CList pass. No separate live authorization or file-operation evidence is inferred.

LocalRSS: **382 focused Node tests pass** across enablement, reader/options,
collection/public-feed paths, account/settings/lifecycle/dispatch, prior service
integrations and startup/loading. All128 seven-service production profiles preserve
order:380 scripts/foundation15,325 common plus9/5/9/3/6/10/13 for
Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/LOCALRSS.

[Run LocalRSS integration checks](https://localhost:51888/tests/localrss-enablement.browser.html?v=2026-12-07.8).
Expected **PASS: 39 checks**. Production loading/settings/service guards and LocalRSS
transport/workflows are exercised with mocked delivery, KV, crypto, HTTP and editor
effects. Node uses a minimal OPML parser double; browser uses native DOMParser.
Covers disabled direct requests, local-first resolution, expired rows/options/imports,
accepted import/membership receipts and independent PublicFeed access. No agent-run
browser, backend/Python changes, performance measurement or real service writes.

Normal CList: toggle LOCALRSS off/on in Options -> Services. Confirm Read, New Account
and personal collection choices follow the flag; existing accounts remain editable.
After enabling, confirm the reader opens. Public/guest feeds should remain available.
No import, new database, feed edit or Mark all as read is required. Report fixture and
normal-app results separately; S09e remains pending those reports.


## S09d Dropbox full integration - user validation pending, 2026-12-07

369 focused Node tests pass across Dropbox enablement/save/picker/views/setup,
WordPress/Blogger/Discord integration and affected setup, shared OAuth/account/
reauthorization, account readiness/reconciliation, Save/Load controllers, service
settings/lifecycle/dispatch/preferences/restoration, feature groups, loading and
startup foundation/core/assets. No agent-run browser or real Dropbox operations.

[Run Dropbox integration checks](https://localhost:51888/tests/dropbox-enablement.browser.html?v=2026-12-07.7).
Expected **PASS: 40 checks**. Production shared startup/settings/callback scheduling,
typed account lookup, Dropbox session/refresh/API and save/picker workflows. Delivery,
KV, crypto, sessions, transport and choice effects mocked. Covers configured/duplicate
loading, Save/Load availability and retained accounts, all direct APIs blocked while
disabled, setup/session expiry, refresh interruption, single explicit401 refresh,
folder continuation/overwrite expiry, accepted upload receipts, late callback handler
loading, idle-list updates and preservation of active/completed service forms. Node
separately checks common callback autostart with no provider registration and all64
six-service production profile/order combinations plus real ten-file registration.

Normal CList: toggle Dropbox off/on under Options -> Services. Confirm New Account
and, if configured, Save/Load availability follow the flag; its existing account stays
editable. Normal editor/account functions should work. No upload/download, token
refresh, authorization or account creation required. Report fixture and normal-app
results separately; Dropbox completion awaits those reports.

## WordPress completion - user confirmed 2026-12-07

User reported WordPress fixture **PASS: 38 checks** and that it passes CList tests.
S09c is complete within 291 focused Node tests and those user reports. No separate
real authorization, media upload or publication result is inferred. Dropbox follows.

## S09c WordPress full integration - complete within recorded scope, 2026-12-07

291 focused Node tests pass across WordPress enablement/auth/setup, shared OAuth
callback/account/readiness/reauthorization, account forms/flows, other affected setup
suites, Blogger/Discord integration, shared service settings/lifecycle/dispatch/
preferences/restoration, feature groups, social loading and startup foundation/core/
assets. No agent-run browser, live WordPress auth, credential writes, media or posts.

[Run WordPress integration checks](https://localhost:51888/tests/wordpress-enablement.browser.html?v=2026-12-07.6).
Expected **PASS: 38 checks**. Production core loading/settings/guards, WordPress
application-password authorization, callback pickup, mounted setup and post/media
requests. Script delivery, KV, crypto, sessions, navigation and HTTP are mocked.
Node uses a small HTML parser double; the user browser fixture uses native DOMParser.
Coverage: configured/duplicate/mixed/guest profiles, shared switch/action filtering,
blocked direct API/auth entry, hash/setup lifetime expiry, disabled and late-handler
callbacks, accepted post URLs, stopped later uploads/posts with retained media
receipts, image deduplication and prepared HTML. Node separately verifies all32
five-service production profile/order combinations and six-file late registration.

Normal CList: toggle WordPress off/on under Options -> Services. Confirm New Account
and Post choices follow the flag, and an existing WordPress account remains editable
if configured. Confirm normal reader/editor/account functions. No authorization,
credential change, media upload or post is required. Report fixture and normal-app
results separately; WordPress completion awaits user verification.

## Blogger completion - user confirmed 2026-12-07

User reported Blogger fixture **PASS: 36 checks** and that it passes live CList
tests. S09b is complete within its 254 focused Node tests and these user reports.
No separate Google authorization or posting result is inferred. WordPress is next.

## S09b Blogger full integration - complete within recorded scope, 2026-12-07

254 focused Node tests pass across Blogger enablement/publishing/setup, account
flows and all existing service setup suites, Discord enablement/setup/loading,
Mastodon/Bluesky loading, account readiness/panel/state, shared service settings/
lifecycle/dispatch/preferences/restoration, feature groups, external libraries
and startup foundation/core/assets. No agent-run browser or real Google/API work.

[Run Blogger integration checks](https://localhost:51888/tests/blogger-enablement.browser.html?v=2026-12-07.5).
Expected **PASS: 36 checks**. Production loading/settings/guards, Blogger publication
and shared setup with script delivery, KV, crypto, sessions, Google library/popup/
callbacks and transport mocked. Covers configured/duplicate/mixed/guest loading,
first-account readiness, shared flags/action filtering, blocked direct entry points,
library-wait/token/error-callback expiry, accepted POST receipts, queued/pending
setup ownership, fresh setup and publishing recovery. Node separately checks all
16 four-service production profile/order combinations and real three-file late
registration with network forbidden. Mock Google is not a real popup/OAuth test.

Normal CList: toggle Blogger off/on under Options -> Services. Confirm New Account
and Post choices follow the flag and its existing account stays editable, if one
is configured. Ordinary reader/editor/account functions should still work. No new
Blogger account, Google authorization or real post is required. Report fixture and
normal-app results separately; full Blogger completion awaits those reports.

## Discord completion - user confirmed 2026-12-07

User reported enablement fixture **PASS: 20 checks** and that it passes live
CList tests. Discord loading and enable/disable integration (S09a1/S09a2) are
complete within 207 focused Node tests, the recorded fixtures and user-confirmed
normal/live CList checks. This does not infer separate posting, subscription or
channel-admin write tests. Next: S09b Blogger, implemented as one complete service
pass with focused tests and user validation before advancing. S09 remains active.

## S09a2 Discord enable/disable - complete within recorded scope, 2026-12-07

207 focused Node tests pass across Discord loading/enablement/setup/publishing,
other readers, account readiness/flows/panel, reader readiness/controller, shared
service settings/lifecycle/dispatch/preferences/restoration, feature groups,
Mastodon/Bluesky loading and startup foundation/core/assets. No agent-run browser,
real bridge request, post, subscription, channel administration or authorization.

[Run Discord enablement checks](https://localhost:51888/tests/discord-enablement.browser.html?v=2026-12-07.4).
Expected **PASS: 20 checks**. Production core settings/storage/cache/guards and
Discord publisher/reader/setup/admin boundaries, controllers and views; KV, crypto,
sessions, bridge transport and choice effects mocked. Covers shared save/re-enable,
retained accounts and filtered choices, blocked direct requests, captured publisher
expiry, accepted post/admin receipts, stale subscription preparation, fresh setup
reopening, expired admin actions/reads and fresh management recovery.

Normal app: in Options -> Services toggle Discord off/on. Confirm Read/New Account/
Post choices follow the flag, the existing Discord account stays editable, and its
reader opens after re-enabling. No posting, subscription or channel-admin changes
are required. Report fixture and normal-app checks separately. Discord completion
remains pending this user verification; no additional service is marked complete.

## S09a1 completion - user confirmed 2026-12-07

User reported Discord loading fixture **PASS: 28 checks** and confirmed the
Discord reader opens. S09a1 is complete within 203 focused Node tests, the mocked
browser fixture and this normal-reader evidence. No additional normal-app, live
write/subscription/admin or timing result is inferred. Next: S09a2 audit Discord
bridge dispatch/lifetimes and reuse the central enable/disable controller before
exposing its Services switch. S09 as a whole remains active.

## S09a1 Discord selective loading - complete within recorded scope, 2026-12-07

203 focused Node tests pass across Discord loading/setup/publishing/other readers,
account flows/panel/readiness/reconciliation, reader readiness/controller, service
settings/lifecycle/dispatch, preference restoration, feature groups, social loading
and startup foundation/core/assets. Actual late evaluation of all nine Discord
files registered schema, reader, publisher, setup flow and hooks with network
forbidden. No agent-run browser, real bridge, credential or write checks.

[Run Discord loading checks](https://localhost:51888/tests/discord-loading.browser.html?v=2026-12-07.3).
Expected **PASS: 28 checks**. Real shared planner/loader/startup/account/reader
controllers with delivery, service registration, KV, crypto, sessions and views
mocked. Covers no-account/configured/duplicate/mixed/guest profiles, discovery
failure, candidate reconciliation, first-account custom setup, captured reader,
load-once and isolated download retry. Node separately checks all eight production
Mastodon/Bluesky/Discord profiles and real nine-file registration without effects.

Normal app: reload and confirm ordinary accounts, reader/editor/Post choices work.
If Discord is configured, open its existing reader; otherwise confirm Discord stays
available under Add New Account without authorizing or creating an account. No
posting, subscription changes or bridge admin actions are required. Report results
separately. This adds account-driven loading only; a Discord Services toggle/full
direct-adapter disable audit remains S09a2. Imported disabled flags constrain the
shared loader, but complete Discord use enforcement is not claimed in this child.

## S08 completion - confirmed 2026-12-07

User reported lifecycle fixture **PASS: 32 checks** and confirmed the requested
normal CList checks: draft preservation through disable/re-enable, existing-account
editing, and disabled preference persistence after reload. S08d and S08 are complete
for the audited Mastodon/Bluesky milestone, alongside 258 focused Node tests and
earlier recorded user checks. Mocked transfer/crypto/session tests remain distinct
from the user's normal-app evidence; no live migration or social-write claim.
Next is S09: split expansion into stable service-specific children before choosing
and implementing the next service. No other integration is marked complete.

## S08d lifecycle and transfer checks - complete within recorded scope, 2026-12-07

258 focused Node tests pass across service lifecycle/settings, personal options,
account state/readiness/reconciliation/transfer, session lifecycle, preference
model/storage/restoration, reader readiness/controller, service dispatch, social
publishing/Bluesky account preparation, ordinary/collection publishing controllers/
workflows, feature groups, social loading and startup foundation/core/assets.
No agent-run browser, live storage, real crypto, OAuth or service writes.

[Run lifecycle and transfer checks](https://localhost:51888/tests/service-lifecycle.browser.html?v=2026-12-07.2).
Expected **PASS: 32 checks**. Production settings/cache, account export/import,
account restoration and startup with mocked transports, keys/crypto, sessions,
script delivery and choice rendering. Idle controls expire for token/store/epoch/
username/local-mode/adapter changes. Old pending writes cannot block a replacement
scope or repaint its policy; the original caller retains accepted receipts.
Uncertain recovery is not inherited by another scope. Portable bundles carry the
preference system record/unknown extensions, while existing destination metadata
is skipped under the unchanged add-only import contract. Startup omits disabled
code; explicit management loading does not enable it. Draft preservation here is
sentinel metadata/API evidence, not a real editor-mount integration test.

Normal app: keep a short draft open, disable/re-enable Mastodon or Bluesky through
Options, and confirm the draft remains, Read/New Account choices follow the flag,
and the existing account is still editable in Manage Accounts. For persistence,
save the draft first, disable the service, reload and confirm it stays disabled,
then re-enable it. No account migration, sign-out or social publication required.
Report fixture and normal-app results separately. S08d/S08 remain open until user
verification; other services remain outside this audited two-service milestone.

## Disabled New Account choices follow-up - 2026-12-07

User verification (2026-12-07): account picker fixture **PASS: 29 checks**.
User confirmed disabled Mastodon does not appear in New Account choices.
This closes the reported picker defect within the recorded scope. Existing-account
editing and type reappearance after re-enable are covered by mocked checks but
were not separately confirmed in this report. S08d remains outstanding.


User reported Services fixture **PASS: 42 checks**, working disable/re-enable,
and disabled accounts correctly omitted from Read. They found disabled types
still offered under Add New Account. The picker now filters service availability;
its captured selection also expires across readiness/disable/re-enable waits.
Manage Accounts still lists and opens existing disabled accounts for editing.

51 focused Node tests pass: account-readiness, account-panel, account-flows and
service-settings. No agent-run browser checks or live writes.
[Run account picker checks](https://localhost:51888/tests/account-readiness.browser.html?v=2026-12-07.1)
expects **PASS: 29 checks**, with startup/KV/crypto/session effects mocked.
Normal app: disable a configured service, confirm Add New Account omits its type
and its existing account remains manageable, then re-enable and confirm the type
returns. User checks pending; no broader S08d completion claim.

## S08c2 Services controls - user validation pending, 2026-12-06

217 focused Node tests pass across service-settings, personal-options, account-state,
service-preferences, preference-restoration, reader readiness/controller, service-dispatch,
social-publishing, Bluesky publishing-account, collection publishing/republishing,
publishing workflow/controller, account reconciliation, feature groups, Mastodon/Bluesky
loading, startup foundation/core and assets. No agent-run browser or live writes.

```powershell
node --test tests/service-settings.test.cjs tests/personal-options.test.cjs tests/account-state.test.cjs tests/service-preferences.test.cjs tests/preference-restoration.test.cjs tests/reader-readiness.test.cjs tests/reader-controller.test.cjs tests/service-dispatch.test.cjs tests/social-publishing.test.cjs tests/bluesky-publishing-account.test.cjs tests/collection-publishing.test.cjs tests/collection-republishing.test.cjs tests/publishing-workflow.test.cjs tests/publishing-controller.test.cjs tests/account-reconciliation.test.cjs tests/feature-groups.test.cjs tests/bluesky-loading.test.cjs tests/mastodon-loading.test.cjs tests/startup-foundation.test.cjs tests/app-startup-core.test.cjs tests/startup-assets.test.cjs
```

[Run Services settings checks](https://localhost:51888/tests/service-settings.browser.html?v=2026-12-06.13).
Expected **PASS: 42 checks**. Actual settings controller/view, scoped policy cache,
encrypted preference workflows and startup, with KV, crypto, sessions, script delivery
and choice rendering mocked. Covers Local/hosted scope, initial no-write display,
add/update, preserved extensions/accounts, code-load failure before enablement,
panel replacement/pending lock, accepted completion after navigation, refresh-only
retry, uncertain ciphertext verification/mismatch, stale cache reads, session/store
changes and malformed explicit-read failure. No real service/crypto/storage evidence.

Normal app: open Options -> Services and confirm Mastodon/Bluesky controls appear.
If configured, disable then re-enable one of these services; confirm Read/Post choices
follow the flag and Manage Accounts retains the account. Each click saves the flag
to this user's existing encrypted account store. No social post, OAuth or credential
change is required. Confirm normal reader/editor/account functions afterward.
Report fixture and normal-app results separately. Full lifecycle/portable-import/
session-store integration acceptance remains S08d, not implied by these mocks.

S08c1b completion: user reported **PASS: 51 checks** and normal CList works.

## S08c1b publishing and authorization guards - complete within recorded scope

211 focused Node tests pass (2026-12-06): service-dispatch, social-publishing,
Bluesky publishing-account, publishing workflow/controller, collection publishing/
republishing, OAuth callback/readiness/reauthorization/account, account reauthorization,
Mastodon/Bluesky readers/loading, Mastodon setup, reader readiness, preference
restoration, startup-assets and feature-groups. The scoped fixture evaluation was
also checked in Node. No agent-run browser, live network, crypto or service writes.

```powershell
node --test tests/service-dispatch.test.cjs tests/social-publishing.test.cjs tests/bluesky-publishing-account.test.cjs tests/publishing-workflow.test.cjs tests/publishing-controller.test.cjs tests/collection-publishing.test.cjs tests/collection-republishing.test.cjs tests/oauth-callback.test.cjs tests/oauth-readiness.test.cjs tests/oauth-reauthorization.test.cjs tests/account-reauthorization.test.cjs tests/oauth-account.test.cjs tests/mastodon-reader.test.cjs tests/bluesky-reader.test.cjs tests/mastodon-setup.test.cjs tests/reader-readiness.test.cjs tests/preference-restoration.test.cjs tests/startup-assets.test.cjs tests/feature-groups.test.cjs tests/mastodon-loading.test.cjs tests/bluesky-loading.test.cjs
```

[Run service dispatch checks](https://localhost:51888/tests/service-dispatch.browser.html?v=2026-12-06.12).
Expected **PASS: 51 checks**. The fixture evaluates production sources against a
private mock window and local transport/storage/session/navigation doubles. It
fetches source files only from this test origin. It never replaces browser-native
storage or location and never contacts external services. Covers blocked direct
requests, preparation/authentication waits, multi-request readers, ordinary and
collection destinations, OAuth start/callback lifetime and accepted POST receipts.
Older account-form OAuth fixtures explicitly inject ready startup policy; real
policy restoration/failure is covered separately, without enabled-default fallbacks.

Normal CList: reload and confirm account, reader and Post controls still open/work.
No live post, authorization, credential or preference changes are required. Report
fixture and normal-app results separately. Settings switches/save/recovery remain
S08c2. A separately opened OAuth callback page may already exchange a code; these
guards gate main-app pickup/account preparation, not remote revocation or cancellation.

S08c1a completion: user reported **PASS: 32 checks**, then confirmed all normal
CList functions are OK. Complete within its recorded Node and user-reported scope.

## S08c1a reader service guards - complete within recorded scope, 2026-12-06

163 focused Node tests pass across reader readiness/controller/row contexts/state,
preference restoration/model/storage, account state/reconciliation, startup foundation/
core/launcher/assets, feature groups, catalogue, session lifecycle and Mastodon/Bluesky
loading/readers. No agent-run browser or live-service checks.

[Run service-aware reader checks](https://localhost:51888/tests/reader-readiness.browser.html?v=2026-12-06.11).
Expected **PASS: 32 checks**. Real policy, account-read, startup and reader controllers;
KV, crypto, script delivery, sessions and views are mocked. Covers disabled dispatch
before code loading, retained accounts, permanent expiry across disable/re-enable,
new explicit selection, unavailable policy and unrelated-service independence.

Normal app: reload; confirm Manage Accounts and reader choices remain available,
and open an existing reader. No preference or credential changes are needed.
Report fixture and normal-app results separately. Publishing/authorization/direct
adapter guards remain S08c1b; live switches and save/recovery controls remain S08c2.
This checkpoint does not claim complete disabling, write cancellation or unloading.

## S08b preference restoration - complete within recorded scope, 2026-12-06

376 distinct focused Node tests pass across preference-restoration, service-preferences,
account state/panel/readiness/reconciliation/transfer/flows, OAuth account/readiness/
reauthorization, post-login, personal-options, session-lifecycle, startup-foundation,
app-startup/core, feature-groups, service-catalog, Mastodon loading/setup/reader,
Bluesky loading/reader/publishing-account, LocalRSS reader, reader readiness/controller,
editor readiness/switch and startup-assets. No browser or live persistence tests
were run by the agent. Direct account-loader fixtures now load the model/workflow
before account-state and declare the preference-key constant; do not hide missing
prerequisites with enabled-default fallbacks.

```powershell
node --test tests/preference-restoration.test.cjs tests/service-preferences.test.cjs tests/account-state.test.cjs tests/startup-foundation.test.cjs tests/app-startup-core.test.cjs tests/mastodon-loading.test.cjs tests/bluesky-loading.test.cjs
```

[Run preference restoration checks](https://localhost:51888/tests/preference-restoration.browser.html?v=2026-12-06.10)
using the actual launcher origin. Expected **PASS: 44 checks**. Real preference/account/
startup code runs with mocked KV, crypto, sessions, script delivery and views. Coverage:
one-list Local/hosted restoration; system-key separation even with account-like fields;
missing defaults; malformed/future/colliding/duplicate data; explicit read retry; cache
scope and mutable-session guards; superseded decryption; default/candidate policy;
explicit management loading; known preferences with unreadable accounts; failed refresh.
No real preference writes, full dispatch enforcement, crypto or live service evidence.

Normal app: reload with the usual session and confirm Manage Accounts plus reader/
editor choices and an existing reader still work. A separate guest check is useful
if available; no settings, account data or credentials need changing. Report fixture
and normal-app results separately. This restores loading policy only: live controls
and complete dispatch enforcement remain S08c/d. All disabled account records are
retained; explicit management may load their code without enabling them.

Two preference foundation scripts bring the manifest to 377 (foundation 15).
With known default-enabled metadata: neither social type 363, Mastodon only 372,
Bluesky only 368, both 377. Failed/unknown preference reads select common groups
only; they are never treated as an empty disabled list. Unknown accounts with known
preferences remain conservative while respecting known disabled flags. Older S06/7
profile counts and failed-read assertions are historical. No timing improvement claim.
User reported **PASS: 44 checks** and a successful normal CList test (2026-12-06).
S08b is complete within 376 focused Node tests and these reports. No live preference
write or full disable-enforcement evidence is claimed. Next: S08c controls/dispatch.


## S08a preference model/storage - complete within recorded scope, 2026-12-06

54 distinct focused Node tests pass across service-preferences, account-transfer,
account-state, service-catalog, startup-assets and app-startup. The model is also
run without browser globals. Actual existing bundle export/import operations preserve
and re-encrypt the preference body while retaining add-only destination conflicts;
the normal preference body is excluded by existing account-type recognition. No
browser or live-storage tests were run by the agent.

```powershell
node --test tests/service-preferences.test.cjs tests/account-transfer.test.cjs tests/account-state.test.cjs tests/service-catalog.test.cjs tests/startup-assets.test.cjs tests/app-startup.test.cjs
```

[Run preference model/storage checks](https://localhost:51888/tests/service-preferences.browser.html?v=2026-12-06.9)
using the actual launcher origin. Expected **PASS: 32 checks**. Real pure model and
workflow logic use mocked encryption, in-memory KV and session guards. Coverage:
missing/default behaviour, unknown types/extensions, bad/future versions, explicit
disable/re-enable writes, unchanged no-op, read/crypto failures, expiry at async
boundaries, captured key/writer identity, observed conflicts, accepted versus
uncertain/rejected receipts and read-only confirmation. No real storage is written.

This is S08a groundwork. The new scripts are not in the application manifest and
no controls or active disabling are added. Normal app loading remains S07; no new
normal-app disable test is requested yet. S08b restores preferences with discovery;
S08c/d must enforce and validate disabling before exposing it. A read/compare/write
preflight is not a remote atomic concurrency guarantee. User reported
**PASS: 32 checks** on 2026-12-06. S08a is complete within 54 focused Node tests
and this mocked browser fixture; no live persistence or disabling is claimed. See [service preferences](../service-preferences.md).


## S07 Bluesky pilot - complete within recorded scope, 2026-12-06

281 distinct focused Node tests pass across Bluesky loading/reader/publishing-account,
Mastodon loading/reader/setup, feature-groups, startup-foundation, app-startup/core,
account state/panel/readiness/reconciliation, reader controller/readiness, editor
readiness/switch, OAuth readiness/account, post-login, personal-options, gRSShopper
editor and collection publishing. No browser or live-service tests were run by the agent.

```powershell
node --test tests/bluesky-loading.test.cjs tests/bluesky-reader.test.cjs tests/bluesky-publishing-account.test.cjs tests/mastodon-loading.test.cjs tests/feature-groups.test.cjs
```

[Run the Bluesky loading fixture](https://localhost:51888/tests/bluesky-loading.browser.html?v=2026-12-06.8)
using the actual launcher origin. Expected **PASS: 35 checks**. Actual startup/session/
selection, account form/data and reader controllers run with mocked script effects,
credentials, storage, service handlers and views. It checks social profile combinations,
guests/unknown discovery, load-once, first-account candidate/Add form, captured reader
credentials, cancelled requests, optional failure and explicit retry. Node also selects
the production manifest for every profile and evaluates the actual five Bluesky files
late without service effects. Separate existing publishing tests verify selected-account
authentication independent of reader globals. No real crypto/storage/service writes,
live authentication or browser script transport is established by this fixture.

Normal app: reload and confirm reader/editor/account choices work. With Bluesky
configured, open its reader and edit form without saving. Without Bluesky, open and
cancel Add Bluesky. Confirm Mastodon still works if configured; no account removal,
password entry, saving or publication is requested. Report unavailable paths separately.
Startup counts: neither social type 361; Mastodon only 370; Bluesky only 366; both or
unknown discovery 375. No-social source omission is 14 files/68,872 source bytes;
this is not measured transfer or startup-time improvement. The loading warning can
still appear because all other service groups remain eager. User reported
**PASS: 35 checks** and confirmed normal CList is OK (2026-12-06). S07 is complete
within 281 focused Node tests and those reports. No separate live-write, timing or
unreported alternate-account-path evidence is claimed. Next: S08 type preferences.


## S06 Mastodon pilot - complete within recorded scope, 2026-12-06

245 distinct focused Node tests pass across mastodon-loading, feature-groups,
app-startup/core, startup-foundation, account-reconciliation/readiness/panel/state,
service-catalog, OAuth readiness/callback/account/reauthorization, account
reauthorization, Mastodon setup/reader, reader readiness/controller, post-login,
personal-options, session-lifecycle and editor readiness/switch. No browser or
live-service checks were run by the agent. Older S05 entries describe historical
eager-all readiness; S06 changes the current null/default selection policy.

```powershell
node --test tests/mastodon-loading.test.cjs tests/feature-groups.test.cjs tests/startup-foundation.test.cjs tests/mastodon-reader.test.cjs tests/mastodon-setup.test.cjs
```

[Run the Mastodon loading fixture](https://localhost:51888/tests/mastodon-loading.browser.html?v=2026-12-06.7)
using the actual launcher origin. Expected **PASS: 25 checks**. Real startup/session/
loader, callback validation and account form/data boundaries run with mocked script
delivery, credentials, storage, registration effects and writes. It covers guest/
other-account omission, configured accounts, ordinary readiness, conservative
failure/corruption fallback, first-account Add/Save/callback/reconciliation, duplicate
requests and optional download retry. A separate Node check selects the production
manifest: exactly nine Mastodon files omitted, all other paths/order retained; actual
late evaluation of those nine files registers schema/reader/publisher/setup/callback
without service calls. Neither proves real browser transport or live OAuth/writes.

Normal app: reload, confirm startup and existing reader/editor/account choices work.
If a Mastodon account is configured, open its reader and edit form without saving.
If none is configured, open/cancel Add Mastodon without authorizing. A guest/private
window check is useful if available; do not delete accounts to manufacture a test.
Report unavailable paths separately. No publishing or real authorization is requested.
The manifest retains 375 files; known guest/non-Mastodon startup selects 366, while
configured Mastodon or unknown discovery selects all 375. Omitted source totals
35,988 bytes, not measured network transfer or startup-time savings. Other services
remain eager, so the five-second warning may still appear. User reported
**PASS: 25 checks** and confirmed normal CList Mastodon tests pass (2026-12-06).
S06 is complete within the 245 focused Node tests, mocked browser fixture and
reported normal-app Mastodon scope. No separate live authorization/write, network
measurement or unreported alternate-account/guest-path claim. Next: S07 Bluesky.


## S05e account reconciliation - complete within recorded scope, 2026-12-06

239 distinct focused Node tests pass: account-reconciliation, account-state/panel/
readiness/flows/transfer, oauth-account/readiness, post-login, personal-options,
Discord setup, LocalRSS reader, session-lifecycle, startup-foundation, app-startup/
core, reader-readiness and feature-groups. Browser/live-service checks were not
performed by the agent. The core startup fixture now loads the actual foundation
account helper after asserting identity does not need it; post-login fixtures load
the shared account-state prerequisite. Keep those dependencies explicit.

[Run the reconciliation fixture](https://localhost:51888/tests/account-reconciliation.browser.html?v=2026-12-06.6)
using the actual launcher origin. Expected **PASS: 24 checks**. Real reconciliation,
general account loading and OAuth/import/Discord controllers run with mocked
readiness, sessions/accounts, storage, writes and views. Coverage includes detached
snapshots, registration waits, session/adapter/registry changes, intervening installs,
current versus stale errors, partial installation errors, cache ownership/coalescing/
known-empty reuse and accepted-write refresh-only recovery. Node regressions also
cover already-stale panels, registry changes during Save/Delete, old auth epochs,
captured legacy store reads and startup snapshots superseded during runtime waits.
No real storage, imports, writes, OAuth or service connections are tested here.

Normal app: reload CList with the usual session; open Manage Accounts, an existing
reader and the editor choices. Confirm accounts/choices remain correct and existing
reader/editor functions work. No Save/Delete/import, store change or publication is
requested for this check. Report fixture and normal-app results separately. All
375 feature scripts remain eager; the startup delay warning may still appear.
S06 service selection follows validation of S05e; no performance saving is claimed.
User reported **PASS: 24 checks**, confirmed reader/editor choices are OK, and
subsequently confirmed Manage Accounts opens and displays correctly (2026-12-06).
S05e and the S05 preparation stage are complete within the recorded focused Node,
mocked browser and normal-app scope. No live-write or performance claim. Next: S06
Mastodon selective-loading pilot.


## S05d editor readiness - complete within recorded scope, 2026-12-06

132 distinct focused Node tests pass: editor-readiness, editor-switch,
editor-controls, editor-load-state, editor-references, editor-sharing,
editor-sharing-adapters, collection-opening, collab-mount, etherpad-document,
tags, external-libraries, reader-readiness and startup-foundation. Browser and
live editor/service checks have not been run by the agent.

[Run the editor readiness fixture](https://localhost:51888/tests/editor-readiness.browser.html?v=2026-12-06.5)
using the actual launcher origin. Expected **PASS: 28 checks**. Real editor state/
switch logic runs with mocked registration waits, handlers, session/accounts and
views. It covers late accountless choices/handlers, closed/expired pickers, detached
carried content, newer source edits, serialized/superseded requests, account/session
changes, mount-only initialization, explicit retry and library waits. Existing
editor-switch tests separately cover real view construction, transfer choices,
park/restore, draft storage/restore and dispatched-mount metadata behaviour. No
real editor library, file write, service connection or publishing is exercised.

Normal app: confirm editor choices appear, switch between two available local
editors with temporary text, and check the usual transfer choices preserve that
text. Preserve any existing work; do not publish or save for this check. If only
one editor is available, report the unavailable part. Keep normal-app and fixture
results separate. User reported **PASS: 28 checks** and confirmed editors work
and transfer text (2026-12-06). S05d is complete within 132 focused Node tests and
these reports. User also reported the existing five-second application-tools
recovery warning; this is retained as a startup-delay concern, not evidence of
failed editor checks or measured performance improvement. All groups remain eager.
Next: S05e account reconciliation.


## S05c OAuth readiness - complete within recorded scope, 2026-12-06

114 distinct focused Node tests pass: oauth-readiness, oauth-callback, oauth-account,
oauth-reauthorization, account-reauthorization, account-readiness, account-panel,
account-flows, account-state, app-startup, reader-readiness and startup-foundation.
No browser or live-service checks were run by the agent.

[Run the OAuth readiness fixture](https://localhost:51888/tests/oauth-readiness.browser.html?v=2026-12-06.4)
using the actual launcher origin. Expected **PASS: 29 checks**. Real callback
validation and account/form/reauthorization controllers run with mocked readiness,
storage, crypto, issuer fingerprints, service hooks and feedback. Coverage includes
late handlers, validation before loading, receipt/result/session/time changes during
loading, single consumption, coalesced pickup, explicit load retry, captured form
input, live hook lookup, stale forms and inline feedback. No token exchange, real
authorization, navigation, credential storage or publication occurs. Existing OAuth
account-save tests separately cover accepted/uncertain writes and refresh recovery.

Normal app: confirm Manage Accounts still opens an OAuth account's edit form and
shows its usual Re-authorize/manual-token controls, without starting authorization
or saving. If no suitable OAuth account exists, report that check unavailable.
Fixture and normal-app evidence remain separate; all groups still load eagerly.
User reported **PASS: 29 checks** and confirmed Re-authorize/manual-token
controls appear correctly (2026-12-06). S05c is complete within 114 focused Node
tests and these reports; no live authorization or account-write claim. Next: S05d
editor readiness.


## S05b account setup/form/Save readiness - complete within recorded scope, 2026-12-06

105 distinct focused Node tests pass across account-readiness, account-state,
account-panel, account-flows, account-reauthorization, oauth-account,
oauth-reauthorization, service-catalog, startup-foundation, reader-readiness and
feature-groups. Browser and live-service checks have not been run by the agent.

[Run the account readiness fixture](https://localhost:51888/tests/account-readiness.browser.html?v=2026-12-06.3)
using the actual launcher origin. Expected **PASS: 25 checks**. Real account
panel/form/data operations run with mocked script readiness, crypto, KV, service
hooks and feedback. Coverage includes delayed schemas/decorations/factories/hooks,
cancelled choices, replaced sessions/panels, newer input, duplicate Save locking,
visible current failures, stale-error suppression and explicit retries. Existing
account-panel tests separately cover accepted-write versus refresh failures.
This fixture does not exercise real storage/encryption, OAuth or service writes.

Normal app: open Manage Accounts, view an existing account's edit form without
saving, return to the list and inspect Add Account choices; open a setup/form and
cancel. Confirm forms/choices work and no unexpected errors appear. No real Save
or authorization is requested. Report this separately from the fixture result.
User reported **PASS: 25 checks** and confirmed the normal CList account checks
all work without error (2026-12-06). S05b is complete within the 105 focused Node
tests, mocked browser fixture and reported normal-app form scope. No live Save or
authorization evidence is claimed. All groups remain eager. Next: S05c OAuth
callback and reauthorization readiness.


## S05a guarded reader readiness - complete within recorded scope, 2026-12-06

159 distinct targeted Node tests pass: reader-readiness/controller, app-startup/core,
startup-foundation, feature-groups, session-lifecycle, startup-recovery/assets,
Mastodon reader, Bluesky reader and LocalRSS reader. No browser was operated.

[Run the reader readiness fixture](https://localhost:51888/tests/reader-readiness.browser.html?v=2026-12-06.2)
using the running launcher origin. Expected **PASS: 20 checks**. Real group/startup/
session/account/reader controllers run with mocked script delivery, storage, crypto,
views and service handlers. This checks delayed registration, load-once behaviour,
load failure/explicit retry, selection/session/account/navigation changes, missing
handlers and stale-error suppression. It does not test real script transport or
live services. Existing reader-controller cases retain standalone/legacy dispatch.

Normal app: reload, open an existing reader, use a feed button or Refresh, and
switch to another readable account if available. Confirm the selected account/feed
stays correct and choices remain available. Do not publish or change accounts for
this check. User reported fixture **PASS: 20 checks** and normal CList functions
OK on 2026-12-06. S05a is complete within focused Node, mocked browser fixture
and the reported normal-app scope. All groups remain eager; no startup savings
or live-write guarantee is claimed. Next: S05b account setup/form/hook readiness.


## S04 foundation/account readiness - complete within recorded scope, 2026-12-06

Run `node --test tests/startup-foundation.test.cjs` with the grouped-loader,
startup/core, recovery/session, startup-assets, account-state/panel, OAuth,
external-library and tag checks. Focused runs passed **129 distinct Node tests**;
the core bridge test was strengthened and rerun. No browser or live-service test
was run by the agent.

[Open the foundation fixture](https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-06.1)
(or use the actual running CList origin). Expected: **PASS: 36 checks**.
This uses real catalogue/account/group/startup/session logic with mocked script
delivery, storage, crypto, clocks and views. It checks hosted/Local discovery,
guests, key/read failures, download retries, expiry, logout and superseded restores;
it does not establish real service, encryption, storage or browser transport coverage.

User normal-app checks: reload CList with the usual saved session, confirm startup
completes, account/reader/editor choices remain available and an existing reader
opens. Check guest startup in a separate private window if available. Record Local
and hosted results separately; do not change accounts or publish for this check.
User reported **PASS: 36 checks** on 2026-12-06, followed by a normal-app
loading-tools warning. User subsequently confirmed startup finished after a delay.
User also confirmed account/reader/editor choices are available and an existing
reader opens. S04 is complete within this recorded scope. Guest-window and
separate Local/hosted comparisons were not reported. All 375 feature scripts
still load in order; no timing improvement or live-write guarantee is claimed.


S03 grouped loading: run feature-groups, app-startup, app-startup-core, startup-assets,
startup-recovery and session-lifecycle Node checks; pair affected account/OAuth,
editor/tag and external-library regressions. The new fixture
`https://localhost:51888/tests/feature-groups.browser.html?v=2026-12-05.1` expects
**PASS: 34 checks** (31 shared mocked-delivery assertions plus three real local-script
transport checks). Give a copyable URL using the actual launcher origin, not a
filesystem link. User reported **PASS: 34 checks** at `.1` on 2026-12-05; normal-app
startup, account/reader/editor choices and opening an existing reader also pass.
These are the specified S03 normal-app checks, not live-write evidence. Preserve
the 375 feature paths/order, load-once queue and reload-required poisoning; do not
interpret all-groups success as proof that arbitrary subsets can run service actions.

S02 catalogue recognition: use `tests/service-catalog.test.cjs` plus account-state,
account-panel, startup/session and affected OAuth/setup regressions. Shared account
fixtures and direct browser/Node consumers must load `service-catalog.js` before
calling the real account loader. Register synthetic extension metadata explicitly;
do not add schema fallbacks to hide missing dependencies. The browser fixture
`service-catalog.browser.html?v=2026-12-05.1` has user-reported **PASS: 19 checks**
(2026-12-05). The user also confirmed the specified normal-app account/Add/Edit/
reader/editor checks all pass; live-service writes remain separate.
Record its report separately from mocked Node results; no selective-load timing,
real crypto/storage or live-service guarantee follows from this slice.

Current user-directed testing cadence (2026-11-23): run only the immediately
relevant Node checks for each small refactor, and defer the full sweep until later.
This overrides the per-stage full-suite directions below. Report the exact tested
scope; do not describe focused checks as full validation.

Closing validation update (2026-11-23): the user subsequently authorized the deferred
full sweep. The pre-merge run passed 1288/1288. After pulling upstream commit
`d7e165d`, `node --test tests/*.test.cjs` passed 1396/1396, zero failures/skips
(2026-11-23). Browser and live-service checks were not run in that sweep.
Small-stage targeted testing remains the default; do not repeat an unchanged full
suite. Final normal-application checks are user-pending in docs/testing.md.

Read this before planning validation, adding/changing tests, or reporting that a
CList change works. Also read the affected implementation, the repository's
[AGENTS.md](../../AGENTS.md), the [human testing guide](../testing.md), and the
[detailed feature catalogue](../../tests/README.md). For publishing changes, read
[publishing.md](publishing.md); for data changes, consult
[data-contracts.md](../data-contracts.md) and `js/core/clist-types.js`.

## Discover the actual scope

Inspect the working tree and preserve unrelated edits. Inventory relevant
`tests/*.test.cjs`, `tests/*.browser.html`, helper fixtures and any tests outside
that directory before claiming complete coverage. Read the assertions and mocks;
do not infer coverage from a filename or a passing count alone.

The standard Node command is:

```powershell
node --test tests/*.test.cjs
```

It covers top-level `.test.cjs` files, not browser pages, manual flows, deployed
APIs or other service repositories. The recorded publishing-refactor baseline on
2026-11-14 was 222 passing Node tests, plus 12 separate browser fixture pages.
Re-discover counts when reporting: 222 is not a target to preserve or a permanent
claim about current results. Some files contain many checks or nested subtests.

The current `.github/workflows/build.yml` builds/releases; it does not execute
the Node suite. Do not use a green build, push or release as proof tests passed.

## Choose checks that establish behaviour

| Changed responsibility | Evidence to seek |
|---|---|
| Data/workflow | Explicit inputs, validation, outputs and rejected operations; no DOM/global-state dependency where separation requires it |
| Controller/state | Captured editor/account/session inputs, duplicates, cancellation, cleanup and completion against the original source |
| Service publisher | Selected-account payload/authentication, API/network failures, optional links and callbacks; no adapter-owned publication UI |
| View/panel | Correct controls, accessible state, rendering and action callbacks; selection must not be inferred from DOM attributes |
| Editor/content export | Real editor API use, HTML/native/viewable format differences, snapshots and newer-draft preservation |
| Local files / My Pages | Cancelled/failed writes never indexed, browser handoff distinct from native writes, stale filename/row/load callbacks, original destination checks and metadata-only delete retry; mock all filesystem and service writes |
| Collection/metadata | Identity, raw membership versus flattened export, correct destination overwrite, session switches and metadata-only failure |
| Slides/recovery | Affected Node tests plus relevant real-browser editor/worker/download fixtures; rebuild embedded source when necessary |

Prefer behavioural regression tests that fail for the reported defect and pass
for the fix. Do not add counts for their own sake, tests that merely repeat an
implementation, or production compatibility code solely to satisfy an obsolete
source-slicing fixture. Existing fixtures sometimes extract function source or
use small simulated DOM elements; update them deliberately after extraction,
while retaining the same behavioural assertions.

Reuse `node:test`, `node:assert/strict`, `node:vm` and existing helpers, including
`tests/helpers/account-fixture.cjs` and
`tests/helpers/collection-publishing-fixture.cjs` and
`tests/helpers/reader-fixture.cjs` where appropriate. Keep the
plain browser JavaScript architecture. Do not add a framework, bundler, browser
runner or end-user Node requirement simply to test a small change.

## Isolate external effects

Mock service/storage responses for automated regressions. Use synthetic accounts,
credentials and bodies. Fail unexpected network requests instead of letting mocks
fall through to live APIs. Do not send posts/messages, modify subscriptions or
perform real OAuth as an incidental verification step. A live action needs user
authorization for that action; a request to test a refactor does not by itself
require live publication.

Exercise both confirmed failure and uncertainty where relevant. Separate an
accepted remote write from a missing URL or later metadata/catalog failure.
Never automatically repeat the external write to recover metadata. Include
isolation cases: concurrent accounts, session changes, edits after capture,
removed members, switched editors/pages, duplicate clicks and rebuilt panels.
The request snapshot and safe operation results must not expose credentials.

## Prepare the environment without hiding failures

Run from the repository root. Check Node availability and dependencies rather
than guessing at failures. Slides find/replace and worker tests import Yjs from
`slides/clist-slides-poc/node_modules`; worker/browser tests also use
`slides/clist-slides-poc/dist-embed`. When missing, the documented preparation is:

```powershell
npm --prefix slides/clist-slides-poc ci
npm --prefix slides/clist-slides-poc run build:embed
```

Inspect the manifest/lockfile and working tree before installing/building. Use
the embedded project under `slides/`, not the root-level prototype. A source
change that relies on the embedded build must be checked against a current
bundle. Review generated changes separately; do not include them accidentally.
If dependencies, permissions or tooling prevent a check, report it as blocked,
not passed. Do not silently remove tests, weaken assertions or change expected
behaviour merely to obtain a green run.

For an implementation change, run the relevant targeted tests first. After they
pass, run the full Node suite for shared behaviour/refactoring, as required by
the publishing instructions. After a failure or further functional edit, rerun
affected checks. Avoid repeating an unchanged passing suite without a reason.
For documentation-only edits, check facts, paths and links; a new application
regression run is normally unnecessary unless code/test execution changed.

## Browser and manual validation

Serve browser fixtures through the local CList launcher; use the URL it actually
serves (normally `https://localhost:55888`, with HTTP fallback). Do not assume
`file://` is equivalent. The human guide inventories each fixture. Check imported
assets and deferred/module loading order, including new scripts, before reporting
integration success. Preserve `interface.js` ordering.

The user performs browser tests. Give them the affected fixture URLs and expected
results, and ask them to run the checks. Leave browser checks pending until they
report their results; use browser tools only when explicitly delegated. Record
what the user or delegated browser actually reports. Wait for an explicit
final PASS/FAIL: a blank page, timeout, missing module or partial progress is not
a pass. Keep the console error when a fixture fails. Do not infer that all
browsers pass from one tested browser, or that fixture success proves live OAuth.

Use normal-application checks for the affected editor/UI path. Keep them separate
from fixture checks and live-service authorization. Do not invent results from
automated mocks or older user reports. Investigate a browser regression before
calling the implementation stage validated; show proposed refactoring changes
before applying them, following the user's existing review preference.

## Report and maintain

State the command/scope, observed pass/fail/skip totals, browser fixtures actually
run, manual/live actions actually performed, and checks not run with reasons.
Distinguish a pre-existing baseline result from a fresh run. Describe an environment
failure accurately and retain useful error evidence without secrets. Never say
"all tests pass" when only a subset ran; name the suite. Passing assertions are
not a whole-application coverage measurement.

Update the human guide and these instructions when testing policy/commands change.
Update `tests/README.md` when feature coverage, fixture prerequisites or acceptance
checks change. Update JSDoc/data contracts with changed producers and consumers.
Keep feature-specific details in that catalogue rather than silently replacing
it with a shorter generic guide. Link new browser fixtures and test modules so
both humans and future agents can find them. Do not commit or push without the
user's instruction.

For bundled LocalRSS backend changes also run
`python -m unittest discover -s tests -p 'localrss_backend_test.py' -v`.
This isolated Python/SQLite suite extracts actual backend functions and mocks
network calls; report it separately from Node and deployed HTTP/auth checks.
Preserve the separation between harvest serialization and short database writes.
Never hold the database write lock or a write transaction across network awaits.

For bundle/build changes run all `localrss_*test.py` tests and the dependency
preflight through the source launcher and a finished executable where available.
Do not call a mocked import check proof of a working packaged backend. The
preflight does not start LocalRSS or exercise authentication. Source Python runs
need requirements installed; packaged users must not need pip.


Dropbox file-operation regressions are in `tests/dropbox-save.test.cjs`,
`dropbox-save-view.test.cjs`, `dropbox-picker.test.cjs`, plus the generic Save panel
and collection-export bridge checks in `public-feed-editor.test.cjs`. Run the
matching browser pages with all HTTP and credential persistence mocked. Preserve
ordered continuation updates/deletes, captured refresh writes and definite-401
versus uncertain-upload behavior. Do not use live OAuth or upload files as an
incidental refactor check.


Collection browsing/import/membership/opening checks use the `collection-browser`,
`collection-import`, `collection-members`, `collection-opening` and
`collection-entry` Node fixtures plus `public-feed-editor.test.cjs`. Their four
browser pages are prepared for the user; do not run them without delegation.
Retain latest-record/legacy duplicate ordinal assertions, no optimistic source
mutation after write failure, delayed encryption with same-container row replacement,
cycle guards, explicit import choices, native member routing and unsaved draft
restoration. A prepared browser page is pending evidence, not a pass.

Service-reader checks and six browser handoff pages are catalogued in
`tests/README.md` under "Service readers and row actions". Preserve the distinction
between shared-context real-renderer coverage and service fixtures that mock shared
chrome. Run targeted Node checks, then one full suite after the final functional
change. Browser checks remain the user's responsibility unless delegated. Scope
follow-up work to one small slice; do not expand the migration during final checks.


Slides saved-layout application-boundary checks are in `slides-layout.test.cjs`
and `slides-layout.browser.html`, using real PageStore and shared dialog APIs
with IndexedDB/editor/modal effects mocked. Pair the focused layout cases with
`slides-recovery-startup.test.cjs` and `page-store-save.test.cjs`, then run the full
Node suite after functional changes. The user runs the new browser fixture.
Host-module-only changes do not require rebuilding the unchanged embedded bundle;
embedded source changes still require its documented build and relevant checks.


Slides IO application-boundary checks use `slides-io.test.cjs` and
`slides-io.browser.html`, paired with saved-layout and recovery-startup checks.
Picker/editor/storage/download effects are mocked. Distinguish these from actual
embedded import/export/worker tests and native file-picker/download validation;
returning an embedded export promise is not proof of download durability. Keep
source guards before dispatch, and do not claim they cancel started vendor work.


Initial Dropbox setup uses `dropbox-setup.test.cjs` / `dropbox-setup.browser.html`,
paired with account-flow and account-panel tests. Mock registration, PKCE, storage
and navigation and disable callback dispatch in browser fixtures so tests cannot
redirect the real browser or consume real callback credentials. Preserve shared
OAuth runtime/parameter/state contracts and own-key cleanup. Do not infer callback
persistence or live authorization from guarded-start results.


OAuth callback account-save checks use `oauth-account.test.cjs` and
`oauth-account.browser.html` with the real shared account helper/loader. Pair them
with account-state and account-panel checks, then the full Node suite. Mock KV,
crypto, session and navigation; test accepted-write refresh failure separately from
unknown write outcomes and prohibit automatic replays. This fixture covers
save-time session capture, not callback pickup/exchange or original-flow binding.


Standard OAuth pickup uses `oauth-callback.test.cjs` and
`oauth-callback.browser.html`, paired with Dropbox setup and callback-save checks.
Mock callback/result/session storage and token exchange; do not invoke real page
listeners against actual credentials. Cover deferred registration, malformed and
old unbound state, denial/expiry, one-shot exchanges, original-session mismatch,
newer-result preservation and guard propagation into shared account encryption.
WordPress application-password binding has its own fixture; do not infer its
coverage or live OAuth correctness from these standard-provider fixtures. User browser validation remains separate.


WordPress authorization checks use `wordpress-auth.test.cjs` and
`wordpress-auth.browser.html`, paired with account-flows, callback and callback-save
tests. Mock navigation/random/session/crypto/storage; never dispatch real WordPress
authorization or consume real callback credentials. Test success/denial URLs, exact
canonical site/path, original-session save guards, changed form/Back, single-use
receipts and local relay bytes. Node additionally executes callback.html's real
inline router with mocked effects. The browser fixture exercises helpers/form and
handler, not full callback-page navigation, deployed relay or live authorization.


Mastodon setup uses `mastodon-setup.test.cjs` / `mastodon-setup.browser.html`, paired
with account-flows, callback-save, account-state and account-panel checks. The fixture
uses actual form DOM/controller, OAuth helper and shared save/loader operations;
OAuth login, storage/encryption and panel effects are mocked. Verify duplicate and
remounted locks, pre-write session/draft expiry, accepted-vs-refresh failures,
uncertain-write read-only checks, explicit retry and newer reader/draft protection.
The user runs the browser fixture; live OAuth/persistence and full app integration
are separate. Follow the focused testing cadence above.


Blogger setup uses `blogger-setup.test.cjs` / `blogger-setup.browser.html`. Pair with
Mastodon setup (shared account-setup controller/feedback), account-flows,
callback-save and Blogger publishing checks. Mock storage/encryption/session and
all panel effects; fail unexpected HTTP or Google authorization during setup.
Check unchanged account fields, safe help/origin, expiry/duplicate/remount guards
and read-only accepted/uncertain recovery. Do not infer publication-time live Google
authorization or full application integration from these setup fixtures.


WordPress setup uses `wordpress-setup.test.cjs` / `wordpress-setup.browser.html`,
paired with WordPress authorization and account-flows. Mock every redirect,
session/fingerprint/random/storage effect. Cover root/raw-input/session expiry,
remount/duplicate locks, inline error ownership and explicit retry. Keep the
existing auth fixture's callback/relay/account-save checks separate; setup fixture
success does not establish live authorization or full account-panel integration.


Collab setup uses `collab-setup.test.cjs` / `collab-setup.browser.html`, paired with
account-flows, callback-save and post-login checks. Mock registration HTTP and all
storage/session/crypto/panel effects. Distinguish accepted registration from its
JSON response, account encryption/write and list refresh; test that those failures
never repeat registration automatically. Uncertain service outcomes need an explicit
service retry after external review. No live registration, WebSocket/editor startup
or real cryptography is established by this fixture.


Annotate setup uses `annotate-setup.test.cjs` / `annotate-setup.browser.html`, paired
with Collab setup (shared registration lifecycle), account-flows, callback-save and
post-login checks. Mock all HTTP/KV/session/crypto/panel effects. Test default/custom
selection, literal labels, credential-free health reads, stale probe ordering,
registration's no-body/204 contract, accepted/uncertain receipt recovery and form
expiry. Keep live registration and annotation editor behavior outside these claims.


Discord setup/channel checks use `discord-setup.test.cjs` /
`discord-setup.browser.html`, paired with account-flows and Discord publishing.
Mock relay HTTP, KV, crypto and sessions; never create/delete real channels or
subscriptions incidentally. Cover both add-account and real edit-hook controls,
captured headers/bot token/IDs, literal metadata, add-only storage/exact removal,
pre-delete stored metadata, partial guild errors, duplicate/stale controls, newer
drafts, accepted refresh recovery and successful read-only review before an explicit
uncertain-command retry. No live Discord or full account/reader integration is proved.


Personal Options uses `personal-options.test.cjs` / `personal-options.browser.html`,
paired with password-confirmation. Mock storage, theme editor documents, session,
transfer APIs, picker and history; never trigger real downloads/import writes or
navigation. Check persisted formats, no-write reads, visible persistence/display
failure and display-only retry, replaced controls and file/password handoffs.
The fixture uses the real parser but mocks transfer operations: do not infer
captured-source safety or real encryption/durability inside account-transfer.js.


Account-transfer data checks use `account-transfer.test.cjs` /
`account-transfer.browser.html`, paired with Personal Options and confirmation.
Use synthetic ciphertext/crypto and a captured add-only mock store; forbid put.
Test concurrent existing keys, partial success, unknown accepted/absent/conflicting
writes, read-only review and explicit remaining retries, plus cookie/key/caller
expiry and accepted in-flight writes staying on their original destination.
Mock every download and confirmation. Do not infer real crypto or backend durability
from this fixture. Options' own fixture still mocks data APIs and is separate evidence.


Existing-account reauthorization uses `account-reauthorization.test.cjs` /
`account-reauthorization.browser.html`, paired with account-panel and the Mastodon/
Dropbox setup fixtures. Exercise real form, hooks, helpers and OAuth start bridge;
mock fingerprint/registration/PKCE/state/navigation so no redirect or real account
write can occur. Cover raw edits with/without events, edit-and-revert, replaced
nodes, manual-token mode, checkbox state, closed/hidden/rebuilt forms and session
expiry, plus pending/redirect locks and owned post-persist cleanup. Keep callback
exchange/save and live round-trip behavior separate from this preparation evidence.


Existing-account round-trip changes: use `tests/oauth-reauthorization.test.cjs`
and the `oauth-reauthorization.browser.html` fixture alongside immediately affected
callback/save/start/setup regressions. The fixture joins real modules but mocks
all external effects; it is not callback.html/startup, live OAuth or cryptographic
evidence. Ask the user to run the browser fixture and retain separate pending/PASS
status. Include removed accounts, extension preservation, refresh-token ownership,
pre-dispatch metadata changes, original-session expiry and uncertain-write checks.


Shared callback-save refresh changes: `tests/oauth-account.test.cjs` and
`tests/oauth-account.browser.html` cover overlapping list snapshots, superseded
failures, late provider-hook completion and accepted-receipt refresh-only retry.
Use immediately affected setup/reauthorization/callback regressions, with no live
storage or authorization. Browser fixture `.17` is pending until the user's report.
Do not claim this saver-local sequence is app-wide refresh coordination.


For calendar cache/range and gRSShopper upload changes, use the focused command in
the Calendar caches/ranges section of docs/testing.md. Include superseded/cleared
responses, session/feed cache identity, exclusive event ends and newer queued
upload protection. Keep mocked evidence separate from real browser/live checks.


Active-editor sharing: use tests/editor-sharing.test.cjs and the matching browser
fixture with the existing collab-share/composer, Etherpad document and LaTeX
controls tests. Mock all services, sessions, resource owners, clipboard and Post
handoffs. Verify unsupported service settings never issue Collab API requests;
normal app editor mounting and live collaborative sharing remain separate checks.


## Core-first startup and recovery

See [Startup sequence](../startup.md) for the core/feature boundary and manifest rules.
Run the focused checks:

```powershell
node --test tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/startup-assets.test.cjs tests/startup-recovery.test.cjs tests/session-lifecycle.test.cjs tests/editor-switch.test.cjs tests/panes.test.cjs tests/navigation.test.cjs tests/oauth-callback.test.cjs tests/oauth-account.test.cjs tests/oauth-reauthorization.test.cjs tests/tags.test.cjs
node --test tests/external-libraries.test.cjs tests/p2p-session.test.cjs tests/p2p-share.test.cjs tests/p2p-popup.test.cjs tests/p2p-discussions.test.cjs tests/p2p-discussion-actions.test.cjs
python tests/launcher_startup_test.py
```

Node fixtures mock storage, crypto, script delivery, accounts and services. They
cover early identity before schemas/accounts, paint before background requests,
ordered registration, gated controls, safe retries, stale sessions and explicit
initializers. The Python loopback fixture verifies concurrency and persistent
connections using the real launcher classes; it does not exercise live proxies,
TLS or LocalRSS. On-demand libraries retain failure/retry handling and PeerJS SRI.

User-reported normal-browser evidence (2026-11-27): the core-first startup feels
responsive; Loading tools and temporarily disabled feature buttons behave as
intended. The supplied profile has core scripts loaded around 55ms, DOM ready at
59ms, background loading starting around 81ms, registry completion around 1309ms,
and account response completion around 1376ms. These are observations from one
recording, not guaranteed timings or proof of every feature's behavior.

Temporary console-report scripts, script-event probes and the polling timer were
removed after profiling. Lightweight `clist:shellReady`/`clist:featuresReady`
performance marks and safe session-stage timings remain. Material Icons is
served locally with its Apache license. Runtime recovery appears after five
seconds or a failure; Reset clears sign-in while preserving local content and
drafts. No storage migration or destructive environment reset was added.

Broader normal-app checks remain user-pending: saved hosted/Local and guest
sessions, public feed choices, Read/Find/Accounts, editor picker and text/HTML
switching, tags, OAuth callback pickup and live Chat signaling. Prior fixture
PASS reports and mocked checks do not replace these integration checks. Recheck
startup after instrumentation cleanup, including any retained pending slide/share
checks documented above. No launcher restart is needed for frontend changes.


### HTML editor asynchronous initialization

Run `node --test tests/tinymce-initialization.test.cjs tests/editor-switch.test.cjs tests/external-libraries.test.cjs tests/annotation-body.test.cjs tests/collab-composer.test.cjs`.
The real HTML handler/config is executed with TinyMCE, DOM, drafts and session
APIs mocked. Checks cover waiting for init, delayed content delivery, partial
instance cleanup, empty results, retry and expired sessions. No external scripts,
storage or real TinyMCE iframe is exercised. The main HTML editor now awaits
`tinymce.init()` before becoming initialized; content/draft delivery follows
readiness instead of running in the instance callback. Failures propagate through
the shared mount controller for visible feedback and source rollback.
User browser check pending: reload, choose HTML, confirm toolbar and editable body,
then switch away/back and test a saved HTML load. The user's blank-area report
motivates this fix; passing mocked checks does not establish its live root cause.

TinyMCE asset-path follow-up: user console showed theme/model/plugin/icon
requests incorrectly resolving under localhost `/js/`. The shared TinyMCE loader
now calls the library's supported `overrideDefaults` API with the remote
`base_url` and `.min` suffix before any consumer initializes. Existing defaults
are preserved, including when the API is already loaded. The focused external
library and HTML initialization tests pass with APIs mocked; real browser
rendering remains user-pending. The readiness fix alone did not resolve the
reported blank editor; the console evidence established this additional cause.

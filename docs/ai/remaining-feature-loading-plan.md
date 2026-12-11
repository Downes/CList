# S10j remaining feature loading

Incremental children; preserve MVC, shared loader and testing gates. Service
policy/permissions and code readiness remain separate. No changes to deferred
Collab Share behavior, server title/preview work or Google account issue.

| Child | Status | Scope |
|---|---|---|
| j1 | audit complete; retain common | YouTube/PeerTube URL parsers total3261 bytes, synchronous feed-render consumers; no requests or player initialization in these modules. Keep existing behavior; future API/player code separate. |
| j2 | j2a user confirmed PASS:18/normal; j2b user confirmed PASS:26/normal; j2c user confirmed PASS:15/normal; j2d1 user confirmed PASS:16/normal; j2d2 user confirmed PASS:18/normal; complete within reported scope | Public feeds5: inspect catalogue, generic collection RSS/read entry, account-free reasons, native editor loading and row contexts before any demand flag. |
| j3 | j3a user confirmed PASS:12/normal; j3b user confirmed PASS:20/normal; j3c user confirmed PASS:14/normal; complete within reported scope | Summarization4: inspect common action/discovery, account/model readiness and captured feed/selection ownership. |
| j4 | j4a user confirmed PASS:14/normal; j4b user confirmed PASS:19/normal; workflow demand implemented, complete: Node and user checks passed | Translation4: preserve saved preference restoration, common toggle and reader-row ownership. |
| j5 | audit complete; Event editor demand implemented, complete: Node and user checks passed | Local Calendar/tools6 and other remaining features; distinguish common discovery from optional implementation and preserve offline reasons. |

Baseline389 total/15 foundation/213 automatic common/300 all configured;12 demand
groups defer89 files. Selection counts are not latency measurements. Shared
collections/identity/files/tags/publishing are not automatically optional. Each
runtime slice needs scoped Node tests and affected user-run fixture/normal checks.

## Public-feed increments

- j2a current: separate catalogue1, reader3, membership1; all remain common/eager.
- j2b: prepare common editing compatibility functions/form hook for existing
  PublicFeed + LOCALRSS + collection Save consumers. Capture original args/session/
  account and caller before readiness; reuse shared loader. Do not claim guards
  cancel legacy internal imports/writes or retrofit unreviewed transaction safety.
- j2c: demand-only membership implementation after entry/ownership/retry gates.
- j2d: audit visitor discovery/reader dispatch/rows and whether reader implementation
  benefits from further demand loading. Catalogue/post-login helpers remain common.

## S10j2a public-feed boundaries - user validation pending (2026-12-10)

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


## S10j2b public-feed editing entry - user validation pending (2026-12-10)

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


## S10j2c public-feed membership demand loading - user validation pending (2026-12-10)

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


## S10j2d1 public-feed reading entry - user validation pending (2026-12-10)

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


## S10j2d2 public-feed reading demand loading - user validation pending (2026-12-10)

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


## Summarization increments

- j3a: entry/view2 and request/controller2 separated; both eager.
- j3b: common entry readiness captures original source/target/text/type/account/
  session/service access before waits. Reuse loader/controller and existing view.
- j3c: request/controller2 onDemand after duplicate/stale/error/retry and normal
  checks. Keep permission z and existing prompts/model/response contracts.

## S10j3a summary boundaries - user validation pending (2026-12-10)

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


## S10j3b guarded summary entry - user validation pending (2026-12-10)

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


## S10j3c summary demand loading - user validation pending (2026-12-10)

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


## Translation increments

- j4a: preference/view/controller/API3 common, workflow1 separated; both eager.
- j4b: guarded workflow readiness, preserving controller-captured key/source/access/
  revision/caller and timeout, direct API contexts and synchronous preference toggle.
- j4c: workflow1 demand-only after actual late evaluation, stale/error/timeout/retry
  and normal toggle/preference checks. No preference/account selection changes.

## S10j4a translation boundaries - user validation pending (2026-12-10)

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


## S10j4b guarded translation entry - user validation pending (2026-12-10)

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

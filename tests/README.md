# CList architecture regression tests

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
user-run. See [directory guide](../docs/js-organization.md) and [AI progress plan](../docs/ai/js-organization-plan.md).

## Identity, migration and administration loading (2026-12-11)

Implemented all three approved groups before one combined validation checkpoint.
Identity21, migration7 and App Settings4 now load on demand. Common entries retain
menus/loading/retry; migration is opened separately inside hosted Identity.
Following and Chat no longer depend on identity management; common crypto remains.
Existing operation coordination, write receipts and explicit recovery remain.

Current feature counts:389 total/15 foundation/174 common/87 account-dependent/
261 all-configured automatic;20 demand groups defer128 scripts. Foundation is
included in common; shell/vendor scripts are outside these feature counts.
No speed measurement or live-write claim. See [management loading plan](../docs/ai/management-loading-plan.md).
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

### Reproduce S10j4b validation

```powershell
node --test tests/translation-entry.test.cjs tests/translation-boundary.test.cjs tests/translate.test.cjs tests/feature-groups.test.cjs tests/preference-restoration.test.cjs tests/ai-enablement.test.cjs tests/reader-controller.test.cjs tests/reader-row-context.test.cjs
```

58/58 Node tests, zero failures/skips. Fixture19 exercises actual common controller/
view/API with synthetic workflow/timeout/loading and source/storage. Existing real
workflow tests remain separate HTTP-mock evidence; no live translation coverage.
Affected browser references use common API/workflow cache version45.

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

### Reproduce S10j4a validation

```powershell
node --test tests/translation-boundary.test.cjs tests/translate.test.cjs tests/feature-groups.test.cjs tests/preference-restoration.test.cjs tests/ai-enablement.test.cjs
```

42/42 Node tests, zero failures/skips. New fixture14 verifies real preference
initialization/toggle without workflow, disabled/no-account fallback paths, late
workflow registration and safe state. HTTP is guarded; storage/account/source are
synthetic. User browser and normal-app confirmation remain separate.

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

### Reproduce S10j3c validation

816/816 Node tests pass, zero failures/skips.

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(summary-.+|summarize|public-feed-.+|other-readers|post-login|service-dispatch|save-panel|collection-browser|editor-sharing-demand|editor-sharing-entry|editor-sharing|collab-.+|account-flows|chat-demand|chat-passive-consumers|annotation-context|etherpad-document|chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }
node --test @testFiles
```

New fixture14 binds local manifest fetch before synthetic HTTP installation, then
delivers actual summary scripts. All AI requests/responses and account lookup are
mocked; no live AI usage. Historical boundary fixture12 now expects demand
implementation while entry remains common; profile assertions reflect the2-file
omission. Earlier reported browser results describe their original versions.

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

### Reproduce S10j3b validation

```powershell
node --test tests/summary-entry.test.cjs tests/summarize.test.cjs tests/summary-boundary.test.cjs tests/reader-controller.test.cjs tests/service-dispatch.test.cjs tests/feature-groups.test.cjs tests/ai-enablement.test.cjs tests/reader-row-context.test.cjs
```

55/55 Node tests, zero failures/skips. New shared fixture20 checks UI/raw APIs,
waiting duplicate coalescing, stale ownership/access, explicit retry and missing
registration with synthetic handoff. Existing summary fixture covers the actual
request/controller/view separately, including nested output exclusion.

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

### Reproduce S10j3a validation

```powershell
node --test tests/summary-boundary.test.cjs tests/summarize.test.cjs tests/feature-groups.test.cjs tests/reader-controller.test.cjs tests/service-dispatch.test.cjs
```

41/41 Node tests, zero failures/skips. Fixture12 checks independent actual entry
registration, public compatibility APIs and z account lookup, ordered late module
evaluation and empty presentation state; no model request. Existing summary fixture
continues to test mocked transport/controller/view behavior separately.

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

### Reproduce S10j2d2 validation

Use the S10j2c broad focused command below unchanged: public-feed-.+ includes the
new reading-entry and reading-demand cases. Current result806/806 Node, zero
failures/skips; output in outputs/public-feed-reading-demand-validation.txt.

Small demand/entry regression selection:

```powershell
node --test tests/public-feed-reading-demand.test.cjs tests/public-feed-reading-entry.test.cjs tests/public-feed-demand.test.cjs tests/public-feed-boundary.test.cjs tests/other-readers.test.cjs tests/demand-loading.test.cjs
```

New fixture18 binds native fetch before the synthetic HTTP helper so only local
manifest/script delivery is real; discovery/items responses and rendering/context
are mocked. No live service or credential usage. Older profile fixtures now expect
reading demand selection and updated counts; previous browser results are historical.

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

### Reproduce S10j2d1 validation

```powershell
node --test tests/public-feed-reading-entry.test.cjs tests/public-feed-entry.test.cjs tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs tests/public-feed-boundary.test.cjs tests/public-feed-demand.test.cjs tests/feature-groups.test.cjs tests/post-login.test.cjs tests/service-dispatch.test.cjs tests/other-readers.test.cjs tests/localrss-enablement.test.cjs tests/reader-controller.test.cjs tests/reader-readiness.test.cjs tests/reader-row-context.test.cjs tests/demand-loading.test.cjs
```

115/115 Node tests, zero failures/skips. Existing boundary/demand fixture helpers
now include common presentation and current registry ownership; earlier browser
results are historical. New fixture16 focuses on discovery and captured reading
readiness with request/transport/implementation mocks.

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

### Reproduce S10j2c validation

804/804 Node tests pass, zero failures/skips.

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(public-feed-.+|other-readers|post-login|service-dispatch|save-panel|collection-browser|editor-sharing-demand|editor-sharing-entry|editor-sharing|collab-.+|account-flows|chat-demand|chat-passive-consumers|annotation-context|etherpad-document|chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }
node --test @testFiles
```

New fixture15 uses actual late implementation with an existing-personal synthetic
account; no service operations. Earlier fixture26 covers stale caller/access/input
and failures with implementation/readiness mocked. Profile-count assertions follow
the single manifest flag; legacy boundary fixture18 now expects demand membership
while retaining common visitor reading. Earlier browser results are historical.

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

### Reproduce S10j2b validation

```powershell
node --test tests/public-feed-entry.test.cjs tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs tests/public-feed-boundary.test.cjs tests/feature-groups.test.cjs tests/post-login.test.cjs tests/service-dispatch.test.cjs tests/other-readers.test.cjs tests/localrss-enablement.test.cjs tests/collection-save.test.cjs
```

81/81 Node tests, zero failures/skips. New fixture26 covers three loaded calls,
guarded preparation, detached input, private token/key, stale owner/access, retry,
missing registration and actual common form dirty/valid/retired controls. Readiness
and operation handoff are mocked; no claim of new cancellation for legacy writes.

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

### Reproduce S10j2a checks

```powershell
node --test tests/public-feed-boundary.test.cjs tests/feature-groups.test.cjs tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs tests/post-login.test.cjs tests/service-dispatch.test.cjs tests/other-readers.test.cjs tests/localrss-enablement.test.cjs
```

80/80 Node tests, zero failures/skips. Shared fixture18 demonstrates actual
registration without requests, not live public collection/database behavior.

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

### Reproduce S10i5 consolidation

```powershell
node --test tests/feature-groups.test.cjs tests/demand-loading.test.cjs tests/collab-core-demand.test.cjs tests/collab-documents.test.cjs
```

29/29 Node tests pass. No new fixture or changed coverage; existing results retain
their mocked/browser/live distinctions. Manifest probe separately verifies script
counts389/15/213/300 and12 demand groups/89 files.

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

### Reproduce document-list checks

```powershell
node --test tests/collab-documents.test.cjs tests/collab-core-demand.test.cjs tests/collab-preparation.test.cjs
```

19/19 Node tests, zero failures/skips. New layout fixture6 and normal application
scrolling are separate user browser evidence. Existing document browser fixture
loads view version2026-12-10.35; its earlier reported results remain historical.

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

### Reproduce layout regression checks

```powershell
node --test tests/collab-mount.test.cjs tests/collab-preparation.test.cjs tests/editor-switch.test.cjs tests/tags.test.cjs
```

56/56 Node tests pass. Geometry is exclusively user-run browser evidence: fixture8
uses real shared CSS/mount DOM with synthetic long content, plus direct normal-app
confirmation. No Node/static style check is reported as visual validation.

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

### Reproduce S10i4b validation

Use the S10i3 focused selection below unchanged: collab-.+ includes the new cold
core registration and three Load entry cases. Current result746/746 Node, zero
failures/skips. Output:outputs/collab-core-demand-validation.txt.

```powershell
node --test tests/collab-core-demand.test.cjs tests/collab-entry.test.cjs tests/collab-preparation.test.cjs tests/editor-sharing-demand.test.cjs tests/editor-sharing-entry.test.cjs tests/demand-loading.test.cjs
```

New browser fixture22 dynamically evaluates actual28 core files; common dependency
delivery and document-browser delegate are mocked. Existing boundary and sharing
fixtures keep their assertion counts but now expect core demand selection. Earlier
reported browser results describe their original implementation versions.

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

### Reproduce S10i4a checks

```powershell
node --test tests/collab-setup-boundary.test.cjs tests/collab-setup.test.cjs tests/collab-preparation.test.cjs tests/collab-loading.test.cjs tests/account-flows.test.cjs tests/account-form.test.cjs tests/account-panel.test.cjs tests/feature-groups.test.cjs
```

63/63 Node tests, zero failures/skips. Boundary fixture21 evaluates the four actual
setup files with common dependency delivery mocked; no core/provider registration.
The two new assertions check real generic account-edit schema and unchanged fields.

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

### Reproduce S10i3 Node checks

742 focused Node tests pass, zero failures/skips.

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(save-panel|collection-browser|editor-sharing-demand|editor-sharing-entry|editor-sharing|collab-.+|account-flows|chat-demand|chat-passive-consumers|annotation-context|etherpad-document|chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }
node --test @testFiles
```

Fixture14 browser uses native local manifest fetch saved before synthetic HTTP
helper installation, then dynamic local panel script delivery. All other selected
common script delivery is mocked. Earlier fixture20 still covers stale owner,
loading failure and explicit retry at the common entry seam.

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

### Reproduce Save confirmation checks

```powershell
node --test tests/collab-creation-review.test.cjs tests/collab-creation.test.cjs tests/collab-preparation.test.cjs tests/save-panel.test.cjs
```

37 Node tests pass. Actual adapter regression also checks that the saved/new-document
notice survives connection replacement. The browser review fixture now expects27
checks with helper/view/controller cache version2026-12-10.30.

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

### Reproduce Save continuation checks

```powershell
node --test tests/collab-creation-review.test.cjs tests/save-panel.test.cjs tests/collab-preparation.test.cjs tests/collab-creation.test.cjs tests/collab-creation-entry.test.cjs tests/p2p-collaboration.test.cjs tests/collection-browser.test.cjs tests/page-store-save.test.cjs tests/file-save.test.cjs tests/dropbox-save.test.cjs
```

98/98 Node tests, zero failures/skips. Review shared assertions17->24; seven new
assertions cover pending Save, confirmed resume/message, accurate download message,
cancellation, stale content/resource, metadata issues and cleanup. The Save panel
browser fixture loads the updated controller version2026-12-10.29. Earlier results
and Save-and-stop expectations below are historical.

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

### Reproduce content-review validation

```powershell
node --test tests/collab-creation-review.test.cjs tests/collab-preparation.test.cjs tests/collab-creation.test.cjs tests/collab-creation-entry.test.cjs tests/p2p-collaboration.test.cjs tests/collection-browser.test.cjs tests/save-panel.test.cjs
```

51/51 Node tests, zero failures/skips. New shared review fixture17 covers empty/
nonempty resources, exact choices, retired controls, Start, Save without automatic
continuation, Cancel/Escape, changed content/resource and failure cleanup. Existing
creation controller fixture now loads view/controller cache version 2026-12-10.28.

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

### Reproduce S10i2d

723 focused Node tests pass, zero failures/skips. The selection adds collection-
browser to the preceding scope and includes new creation entry/caller tests:

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(collection-browser|editor-sharing-entry|editor-sharing|collab-.+|account-flows|chat-demand|chat-passive-consumers|annotation-context|etherpad-document|chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }
node --test @testFiles
```

Changed browser assets: common entry, creation workflow/controller/helper, Chat
collaboration and collection browser now use 2026-12-10.27. Existing creation
controller fixture includes two caller-expiry assertions (selection and delayed
seed); earlier reported browser counts remain historical. New fixture25 tests the
common creation readiness seam, without invoking real document creation.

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

### Reproduce S10i2c

Use the S10i2b broader focused command below: its collab-.+ and p2p-.+ selectors
include the new entry and caller-lifetime tests. Current result:710/710 Node, zero
failures/skips. A smaller entry/controller/adapter/card/manifest command is:

```powershell
node --test tests/collab-entry.test.cjs tests/collab-opening.test.cjs tests/collab-preparation.test.cjs tests/p2p-cards.test.cjs tests/feature-groups.test.cjs
```

The existing collab-opening browser fixture now includes caller lifetime during
selection; controller/helper cache versions are 2026-12-10.26. Its earlier reported
result remains historical. p2p-cards.browser.html uses the updated adapter version.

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

### Reproduce S10i2b Node checks

Small entry/panel/manifest regression: 14 Node tests pass.

```powershell
node --test tests/editor-sharing-entry.test.cjs tests/editor-sharing.test.cjs tests/feature-groups.test.cjs
```

Broader focused regression: 706 Node tests pass; output in
outputs/editor-sharing-entry-validation.txt.

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(editor-sharing-entry|editor-sharing|collab-.+|account-flows|chat-demand|chat-passive-consumers|annotation-context|etherpad-document|chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }
node --test @testFiles
```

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

### Reproduce S10i1 Node validation

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New collab-setup-boundary test/helper/browser page evaluate actual4 setup scripts
against the production graph with common delivery mocked.19 assertions cover graph
separation, optional/disabled selection, registration without editor code and existing
URL validation/account format. They do not open the form without its shared modules
or register against a real service. Existing collab-setup/account-flow tests exercise
controller/save/receipt behavior with mocked credentials/HTTP/storage.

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

### Reproduce directory visibility correction

```powershell
node --test tests/p2p-discussion-actions.test.cjs tests/discussions-action-ownership.test.cjs tests/p2p-discussions.test.cjs tests/chat-demand.test.cjs
```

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

### Reproduce S10h3d Node validation

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
node --test tests/chat-demand.test.cjs tests/chat-entry.test.cjs tests/chat-share-entry.test.cjs tests/chat-passive-consumers.test.cjs tests/p2p-share.test.cjs tests/p2p-session.test.cjs
```

New chat-demand.test.cjs/shared helper/browser page exercise the production graph
and actual31-script evaluation, with common delivery and peers/services mocked.
The browser reads its local index.html manifest; it uses native DOMParser. Node
limits its DOMParser stub to plaintext event messages and rejects HTML input.
29 shared assertions cover automatic omission, no evaluation/passive initialization,
first open/coalescing, real session/name/feed dispatch, reuse, auth-source change and
cleanup. External library/WebRTC/guest/server behavior still needs user evidence.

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

### Reproduce S10h3c Node validation

```powershell
node --test tests/chat-passive-consumers.test.cjs tests/annotation-context.test.cjs tests/etherpad-document.test.cjs tests/p2p-share.test.cjs tests/p2p-popup.test.cjs tests/p2p-session.test.cjs tests/chat-entry.test.cjs tests/chat-share-entry.test.cjs tests/feature-groups.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs
```

The new passive fixture has12 shared assertions. It uses actual annotation aggregation
and invite controller with fake federation/session/peer transport and no Chat API or
PeerJS initialization. A separate existing Etherpad fixture now traps Chat loading/
initialization while displaying its actual pad-link card. Existing popup/session
fixtures use mocked windows/channels/PeerJS. Public-page script inspection establishes
asset independence only; real browser/guest/service behavior requires user evidence.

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

### Reproduce S10h3a Node validation

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New chat-entry.test.cjs/shared helper/browser fixture check ready synchronous return
and binding, coalescing, expired ownership, download/missing-registration failures,
explicit retry and stale feedback.12 shared assertions. Script effects and opening
are mocked. Existing P2P fixtures exercise actual controllers/handlers separately.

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

### Reproduce S10h2 Node validation

```powershell
node --test tests/p2p-discussions.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-heartbeat.test.cjs tests/discussions-account.test.cjs tests/discussions-action-ownership.test.cjs tests/discussions-list-ownership.test.cjs tests/discussions-heartbeat-ownership.test.cjs
```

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

### Reproduce the chat display-name correction

```powershell
node --test tests/p2p-session.test.cjs tests/p2p-identity.test.cjs tests/p2p-messages.test.cjs tests/p2p-control.test.cjs tests/p2p-heartbeat.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-discussions.test.cjs tests/discussions-heartbeat-ownership.test.cjs tests/discussions-action-ownership.test.cjs tests/discussions-list-ownership.test.cjs tests/discussions-account.test.cjs tests/feature-groups.test.cjs
```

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

### Reproduce S10h1c Node validation

```powershell
node --test tests/discussions-heartbeat-ownership.test.cjs tests/discussions-action-ownership.test.cjs tests/discussions-list-ownership.test.cjs tests/discussions-account.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-discussions.test.cjs tests/p2p-heartbeat.test.cjs tests/p2p-session.test.cjs tests/service-catalog.test.cjs tests/account-panel.test.cjs tests/feature-groups.test.cjs
```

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

### Reproduce S10h1b Node validation

```powershell
node --test tests/discussions-action-ownership.test.cjs tests/discussions-list-ownership.test.cjs tests/discussions-account.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-discussions.test.cjs tests/p2p-heartbeat.test.cjs tests/p2p-session.test.cjs tests/service-catalog.test.cjs tests/account-panel.test.cjs tests/feature-groups.test.cjs
```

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

### Reproduce S10h1a Node validation

```powershell
node --test tests/discussions-list-ownership.test.cjs tests/discussions-account.test.cjs tests/p2p-discussions.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-heartbeat.test.cjs tests/p2p-session.test.cjs tests/service-catalog.test.cjs tests/account-panel.test.cjs tests/feature-groups.test.cjs
```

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

### Reproduce the dialog/account naming checks

```powershell
node --test tests/p2p-discussion-actions.test.cjs tests/p2p-discussions.test.cjs tests/p2p-session.test.cjs tests/p2p-heartbeat.test.cjs tests/discussions-account.test.cjs tests/account-panel.test.cjs tests/account-state.test.cjs tests/account-form.test.cjs tests/account-readiness.test.cjs tests/account-flows.test.cjs tests/account-reconciliation.test.cjs tests/feature-groups.test.cjs tests/service-catalog.test.cjs
```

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

### Reproduce S10h0 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(discussions-account|service-catalog|p2p-discussions|p2p-discussion-actions|p2p-heartbeat|p2p-session|p2p-control|find|google-demand|oasis-demand|duckduckgo-demand|commons-demand|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New discussions-account.test.cjs/shared helper/browser page check schema/catalogue
discovery without Chat, actual safe account selection, configured KV fallback reads,
empty/unrelated/corrupt records and read-failure default. KV responses are mocked.
Production closure excludes dynamicp2p modules while Chat depends on discovery.
Session heartbeat tests explicitly mock resolution and await async setup; they do
not substitute for S10h1 real resolver integration. Existing P2P fixtures remain
separate from live directory/PeerJS evidence.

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

### Reproduce S10g5 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|google-demand|oasis-demand|duckduckgo-demand|commons-demand|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New google-demand.test.cjs and helpers/google-demand-fixture.js verify production
omission/explicit closure and actual late Google registration/search. Browser page
uses mocked accounts/API/views and real shared loader/Find/reader;34 metadata plus
23 provider checks total57. Captured credentials, continuation, Web/Images and
changed-account callbacks are checked without live credentials or API access.
Existing Find tests separately cover normalization, rows and failed continuations.
Live Google confirmation requires an existing configured account and user evidence.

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

### Reproduce S10g4 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|oasis-demand|duckduckgo-demand|commons-demand|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New oasis-demand.test.cjs and helpers/oasis-demand-fixture.js verify production
omission/explicit closure and actual late registration/search. The browser page
uses native DOMParser with synthetic returned HTML; Node supplies a minimal parser
stub for that fixture only. Proxy responses/views/delivery are mocked in both.
34 shared metadata checks plus20 OASIS checks total54. Existing Find tests retain
row and transport coverage. Live proxy/OASIS behavior is a separate user check.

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

### Reproduce S10g3 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|duckduckgo-demand|commons-demand|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New duckduckgo-demand.test.cjs and helpers/duckduckgo-demand-fixture.js verify
production omission/explicit closure and actual late module registration/search.
The browser counterpart loads the real local module once with mocked API/views,
running 34 shared metadata plus17 provider checks (51 total). Existing Find tests
retain nested-topic, normalization and row coverage. Actual DuckDuckGo behavior
requires the separate normal-app user check.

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

### Reproduce S10g2 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|commons-demand|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New commons-demand.test.cjs and helpers/commons-demand-fixture.js cover actual
late Commons evaluation and production-manifest omission. The browser counterpart
loads the real local module once and runs the existing metadata checks alongside
18 provider checks (52 total), with mocked API/views. Existing Find tests separately
cover normalization/row bindings, errors and empty results. Profile matrices establish
selection/order, not live services. Normal Commons checks remain a separate user gate.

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

### Reproduce the correction/dialog checks

```powershell
node --test tests/openalex-demand.test.cjs tests/search-metadata.test.cjs tests/find.test.cjs tests/feature-groups.test.cjs tests/reader-controller.test.cjs tests/reader-readiness.test.cjs tests/reader-row-context.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/startup-foundation.test.cjs
```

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

### Reproduce S10g1 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New files: openalex-demand.test.cjs, openalex-demand.browser.html and
helpers/openalex-demand-fixture.js. The browser page runs the existing metadata
cases plus actual late registration/search with mocked API/view inputs (51 checks).
The real provider is delivered once as a local classic script; live API calls are
not made by the fixture. Existing Find tests separately cover normalization, rows,
query encoding, failed continuations and stale responses with mocked APIs.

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

### Reproduce S10g0 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|search-metadata|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

The new shared fixture covers metadata-only discovery, public/Google visibility,
coalesced first use, eight expiry sources, later selections, missing loader/handler,
visible failures, explicit retry and legacy binding. Node additionally checks actual
shared visibility and evaluation of all five unchanged provider registrations against
the production descriptors/groups. Existing Find tests exercise explicit transport,
pagination, row ownership, query encoding and credential handling with mocked APIs.
The profile matrices verify selection/order rather than service operation.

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

## Discussions pull integration (2026-12-08)

PR #16 is integrated with the selective-loading work. Service catalogue recognition
now includes saved Discussions accounts without requiring their schema at discovery.
58 focused Node tests pass with:
`node --test tests/p2p-discussions.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-heartbeat.test.cjs tests/service-catalog.test.cjs tests/feature-groups.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/startup-assets.test.cjs`
Discussion bridge fixtures mock getDiscussionsUrl; actual configured-account resolver
ownership is planned in S10h1, not established by those results. No agent browser or
live directory/PeerJS checks. See [S10 map](../docs/ai/feature-loading-plan.md).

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
See the [original policy audit](../docs/ai/annotate-service-policy-audit.md) for the consumer map.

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
See [proxy audit](../docs/ai/proxy-service-audit.md) for evidence and children. Next safe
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
(15 foundation,325 common); see the [child map](../docs/ai/selective-loading-plan.md#s09f-remaining-service-dependency-audit-2026-12-07).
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
and this mocked browser fixture; no live persistence or disabling is claimed. See [service preferences](../docs/service-preferences.md).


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


## Feature dependency groups (S03)

Run:

```powershell
node --test tests/feature-groups.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/startup-assets.test.cjs tests/startup-recovery.test.cjs tests/session-lifecycle.test.cjs
```

The 40 focused tests and 95 affected account/OAuth/editor/tag/library regressions
pass (135 distinct tests, not the full suite). The shared cases test graph validation,
dependency order, concurrent load-once behaviour, private queue recovery after a
download failure and poisoning after evaluation/timeout. Node also verifies the
production eager-all order against the S01 snapshot plus the S02 catalogue, and
visible installer failure for malformed JSON/cycles after shell paint.

Browser URL:
[https://localhost:51888/tests/feature-groups.browser.html?v=2026-12-05.1](https://localhost:51888/tests/feature-groups.browser.html?v=2026-12-05.1)

Expected **PASS: 34 checks**: 31 shared assertions with delivery mocked plus three
checks using `fixtures/feature-group-a.js` / `feature-group-b.js` through the actual
DOM script loader. Use the actual launcher origin. User reported **PASS: 34 checks**
at `.1` on 2026-12-05, then confirmed normal startup and account/reader/editor
choices and opening an existing reader. S03 is complete within this recorded scope.
The fixture establishes no
service activation, real-account or arbitrary
subset correctness. Account-based selection/readiness changes remain later slices.

## Service catalogue recognition (S02)

Run:

```powershell
node --test tests/service-catalog.test.cjs tests/account-state.test.cjs tests/account-panel.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/session-lifecycle.test.cjs tests/startup-assets.test.cjs tests/oauth-account.test.cjs tests/oauth-callback.test.cjs tests/account-flows.test.cjs
```
The focused run passed 81 tests; additional affected consumers passed 624 tests,
with 17 overlapping catalogue/startup checks rechecked after final edits.
These are focused/dependency regressions, not a full-suite result.

`service-catalog.browser.html?v=2026-12-05.1` shares seven behavioural cases with
Node; expect **PASS: 19 checks**. It runs actual catalogue and account loader with
storage/crypto/session mocked. A separate Node check compares catalogue types to
actual schema producers. No UI dispatch, complete startup, real cryptography,
backend durability or live integration is established. User reported **PASS: 19 checks**
at `.1` on 2026-12-05, followed by PASS for the specified normal-app account/
Add/Edit/reader/editor checks. Live-service operations remain separate.

Start with [Testing CList](../docs/testing.md) for setup, running Node/browser
checks and reporting results. AI coding tools must also read
[Testing instructions](../docs/ai/testing.md). This catalogue retains the detailed
feature checks and acceptance IDs; the guides do not replace them.

Run commands from the repository root.

## Collection save separation

Run `node --test tests/collection-save-request.test.cjs tests/collection-save-controller.test.cjs tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs`.

Request/persistence/controller tests run without a document. They check detached
save inputs and results, registered feed savers, missing credentials, duplicate
invocations, explicit retry, newer draft edits, and collection switches during
a save. The editor fixture checks normal and feed saves through the existing
Save to CList control, visible failures, and protection of a newly opened view.
No live data is written.

## Public feed accounts

Run `node --test tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs`.
These mock network requests and account storage. They cover registration-only
subscriptions, personal collection copying, independent collections for two
users, feed additions/removals, saved-copy reading, export failures, and retry
after an account-save failure. They never change live feed collections.

In CList, open Accounts, edit a subscribed public collection, and select
**Edit Feed Collection**. The first edit copies its feeds into a user-owned LocalRSS
collection and opens it in the existing Collection editor. Use **Save → Save to
CList** to apply edits to the subscribed feeds. Entry order and descriptions
are preserved when reopening; the public collection is unchanged. This uses
LocalRSS's existing authenticated OPML and feed
membership APIs; local-only CList identities cannot authenticate to that service.

## Publishing selection

Open `tests/publish-selection.browser.html` through the local CList
server or desktop launcher. The page must report PASS.

It checks selection toggling, panel rebuilding, accessibility state,
DOM-independent publishing targets, removed accounts, write permissions,
and visible feedback for empty selection. Publishers are mocked.

## WordPress progress

Open `tests/slides-article-wordpress.browser.html` through the local
CList server or desktop launcher. The page must report PASS.

All network requests are mocked. This test never publishes a live post.

| ID | Behaviour |
|---|---|
| WP-P1 | Upload progress reports stage, completed count, and total; counts advance across distinct images |
| WP-P2 | Duplicate images upload once and do not inflate progress totals |
| WP-P3 | Post-creation progress follows successful uploads |
| WP-P4 | Publishing works without a progress callback |
| WP-P5 | The controller translates progress into visible messages |
| WP-P6 | An existing publisher accepts calls containing the optional fifth argument |
| WP-P7 | Failed uploads prevent post requests and post-creation progress |
| WP-P8 | Progress is removed after success or failure |

WP-P6 is covered by `publish-selection.browser.html`.
The remaining WP-P tests are covered by
`slides-article-wordpress.browser.html`.

The WordPress fixture also checks article conversion, image cropping,
media deduplication, URL rewriting, publication links, missing-link
feedback, upload errors, and preservation of editable slide data.

## Publisher error boundaries

All requests and publishers in these checks are mocked.

| ID | Behaviour |
|---|---|
| WP-E1 | Controller preserves the ID of an accepted post with no valid link |
| WP-E2 | WordPress rejects with useful error details |
| WP-E3 | The WordPress operation does not display an error modal |
| WP-E4 | Upload failure prevents post creation |
| WP-E5 | The controller displays one error modal per failed operation |
| WP-E6 | Failure feedback identifies the destination |
| WP-E7 | Known failures do not produce generic missing-link feedback |
| WP-E8 | Publish is enabled again after failure |
| WP-E9 | A failed destination is reported once |
| WP-E10 | Other selected destinations still run |
| WP-E11 | Button and progress cleanup survive destination failure |
| WP-E12 | The direct publishing controller reports rejection and returns null |

WP-E1 through WP-E8 are covered by
`slides-article-wordpress.browser.html`.

WP-E9 through WP-E12 are covered by
`publish-selection.browser.html`.

## Publication success feedback

Open `tests/publication-success.browser.html` through the local
CList server or desktop launcher. The page must report PASS.

| ID | Behaviour |
|---|---|
| PUB-S1 | Standard success feedback contains the destination and URL |
| PUB-S2 | Publication links retain href, new-tab behaviour, and noopener |
| PUB-S3 | Supplied text is not interpreted as HTML |
| PUB-S4 | Additional results preserve earlier feedback |
| PUB-S5 | Success wrapper uses the view-configured container |
| PUB-P1 | Progress uses the standard accessible feedback element |
| PUB-P2 | Progress updates reuse the existing element |
| PUB-P3 | The view formats post-creation progress |
| PUB-P4 | Progress cleanup is safe when repeated |
| PUB-E1 | Error feedback uses the view-configured container |
| PUB-E2 | Error text stays literal and one modal is requested |
| PUB-E3 | A missing results container does not prevent modal feedback |

The mocked WordPress browser test also checks the controller's use
of the real success renderer. No live publication is required.

## Publishing busy state

Covered by `publish-selection.browser.html`, using mocked publishers.

| ID | Behaviour |
|---|---|
| PUB-B1 | Active publishing is represented in application state and UI |
| PUB-B2 | State blocks duplicate submissions despite DOM changes |
| PUB-B3 | Rebuilding the Post panel preserves its busy appearance |
| PUB-B4 | Completion resets busy state and enables the rebuilt button |

WP-E11 also verifies busy-state cleanup after a destination failure.

## Publication request capture

Open `tests/publication-request.browser.html` through the local
CList server or desktop launcher. The page must report PASS.
Editor retrieval and publishers are mocked; no live posts are sent.

| ID | Behaviour |
|---|---|
| PUB-R1 | Publishing awaits the active editor API |
| PUB-R2 | Captured destinations retain full-first ordering |
| PUB-R3 | Captured metadata and retrieved HTML reach the full-content destination |
| PUB-R4 | Destination construction, character limits, and returned-link sharing remain intact |
| PUB-R5 | Reference copies resist live edits and mutations by another publisher |
| PUB-R6 | Account lookup and WebMentions receive captured inputs |
| PUB-R7 | Publication-specific editor content is preferred over native content |
| PUB-R8 | Editor retrieval failure stops publishing and clears busy state |

These tests exercise the editor-handler contract, not the implementation
of every editor's snapshot semantics. They also do not establish that
a changed account-store session can safely complete an earlier request.
Publication-record identity remains a separate follow-up.

## Other existing tests

Run the Node regression tests with:

    node --test tests/*.test.cjs

Other `*.browser.html` files are individual browser test pages.
Their names identify the feature under test. Each must report PASS;
absence of a result is not success.

## Manual checks

After changing authentication or publishing selection:

- Reopen Post and confirm selections persist.
- Change account servers and confirm selection clears.
- Log out and confirm selection resets.
- Confirm the separate collection-publishing flow still opens.

Manual checks are not covered by the automated results above.
Record their outcome separately when performed.


## Service account flows

Run `node --test tests/account-flows.test.cjs` for custom account dispatch,
per-panel instances, OAuth delegation, manual account persistence, registration
adapters, and error handling. These use mocked service responses and DOM controls;
they do not authorize against live services or verify visual rendering.


Generic account data and panel checks:

```powershell
node --test tests/account-state.test.cjs tests/account-panel.test.cjs
```

These cover registered-type filtering, compatibility loading, request snapshots,
service validation hooks, session switches, extension/credential preservation,
panel isolation, dirty navigation, save/delete failures, and refresh-only retries.
The DOM fixture verifies behaviour; it does not verify browser layout or live OAuth.


## Ordinary publishing workflow separation

```powershell
node --test tests/publishing-workflow.test.cjs tests/publishing-controller.test.cjs tests/publishing-view.test.cjs
```

The workflow runs without `window` or `document`. Mocked publishers cover
full-first ordering and returned-link handoff, construction/limit handling,
reference/account snapshots, errors, missing handlers, null links, and progress.
Controller tests cover actual `packagePost()` editor API capture, busy guards,
cleanup, captured page identity, and post-publication metadata/WebMention errors.
View tests verify reuse of existing feedback helpers. No live posts are created.
The existing selection/request/WordPress browser fixtures load both extracted
scripts before `publish.js`; their browser layout/API checks remain separate.


## Bluesky selected publishing account

Run `node --test tests/bluesky-publishing-account.test.cjs`. Mocked HTTP requests
verify that selected and concurrent publishing accounts use their own credentials,
PDS, and repository, without changing a pre-existing reader session. Failed or
missing credentials cannot fall back to the reader. Reply construction and the
standalone reader-post path are also checked. No live authentication or posts occur.


## Blogger publisher errors

Run `node --test tests/blogger-publishing.test.cjs`. Mocked Google token callbacks
and HTTP responses cover authorization denial, popup closure/blocking, SDK errors,
API/network/response parsing failures, missing publication URLs, and successful
HTML posting. Controller integration checks one visible failure without secondary
missing-link feedback; duplicate token callbacks produce only one post request.
No real Google authorization or publication occurs.


## Mastodon and Bluesky adapter separation

Run `node --test tests/social-publishing.test.cjs tests/bluesky-publishing-account.test.cjs tests/publishing-controller.test.cjs`.
Mocked HTTP requests verify URL returns, API/network errors, missing links,
reply IDs/roots, selected-account isolation, instance limits, clean-text Unicode
truncation, warning callbacks/state, and standalone form draft preservation.
Data-operation tests run without a document. These do not authenticate with or
write to live services. Browser layout and real authorization remain separate.


## Standalone web-page publishing and Republish

```powershell
node --test tests/web-page-content.test.cjs tests/web-page-workflow.test.cjs tests/web-page-publishing.test.cjs tests/web-page-view.test.cjs
```

Mocked tests cover awaited editor APIs, viewable versus native formats, new and
independent-version identities, destination-matched overwrite, cancellation,
PageStore annotations, same-author/alias versus derived metadata, page switches,
duplicate guards, session changes, metadata failures after a successful external
write, and standard view controls. Workflow tests run without `window`/`document`.
Collection Republish delegation and file-save helper compatibility are preserved.
No live service writes occur; visual layout and real authorization are not checked.

## Annotation publishing separation

Run `node --test tests/annotation-publishing.test.cjs`, then the full suite.
Mocked tests cover captured targets/tags/session, service payloads, no-DOM
workflow/transport, opaque IDs, partial/uncertain results, accepted responses
without links, in-flight locks, Flow fallback/attribution, collection eligibility,
TinyMCE API HTML capture, append-only insertion, and newer draft preservation.
No live annotations are created. Real browser/editor authorization checks remain
manual: verify Post results across several references, Send with a newer draft,
and Flow on a test account only when a live write is intended.

## Collection Post separation

Run `node --test tests/collection-publishing.test.cjs`, then the full suite.
Mocked tests cover DOM-free workflows, format negotiation/flattening, captured
requests/accounts, full-first/link handoff, partial failures, missing URLs,
metadata-only failures, captured overwrite/cancellation, session guards,
selection/busy state, save/publication overlap, and newer drafts/collection switches.
No live publications are created. Real browser/account authorization checks remain
unrun: verify destination selection, overwrite/cancel, and results manually with
an intentional test publication. Local-entry Publish has its own separated-controller coverage below. To Web Page now shares
the separated collection workflow, with the additional coverage below.


Collection To Web Page coverage in the same suite also checks automatic CListBin
selection, capture before asynchronous account/key loading, exact overwrite
matching, cancellation, overlapping clicks, raw-versus-flattened content, missing
destinations/URLs, changed sessions, metadata-only failure, and loaded-page/draft
reconciliation. The view test checks the existing public icon and disabled state.
These are mocked tests; real-browser and live account checks remain unrun.

## Direct collection Republish separation

Run `node --test tests/collection-republishing.test.cjs`, then the full suite.
Mocked tests check exact service/account/resource/format targeting, update-only
adapters, captured draft/page context, missing accounts and unsupported updates,
shared duplicate guards, metadata-only failures, session changes, timestamp-only
persistence, and status-indicator isolation. Shared collection fixtures are in
`tests/helpers/collection-publishing-fixture.cjs`. No live service writes occur;
real-browser/account checks remain unrun. Local-entry Publish also uses a separated controller.


## Local-entry Publish separation

Run `node --test tests/collection-entry-publishing.test.cjs`, then the full suite.
Mocked checks cover shared workflow/identity/page metadata, captured blob/member/
authorship/account/session inputs, duplicate guards and receipt replay, newer or
removed members, collection switches, missing links, metadata-only failures,
revocation/refresh, and read/upload errors. No live publications occur. Browser
blob lifecycle and live authorization checks remain unrun.

## Discord publishing errors

Run `node --test tests/discord-publishing.test.cjs`. Mocked tests cover the selected
account/channel and existing bridge authentication/payload, missing channels,
bridge/API/network failures, missing links, and one controller-owned failure
result without adapter modals. No Discord messages are sent.

Ordinary Post panel regression checks in `publishing-view.test.cjs` exercise
controller-owned selection through rebuilds, altered button attributes, read-only
account filtering, annotation highlighting/aria state, and publishing/page action
callbacks. The existing `publish-selection.browser.html` fixture still loads the
real view/controller; its real-browser checks remain separate from automated tests.

## Reader selection/loading boundary

Run `node --test tests/reader-controller.test.cjs`, then the full suite.
Mocked checks cover pure transitions, detached account capture, credential-free
state, overlapping initialization/feed requests, errors/cleanup timers, session
changes, removed accounts, Refresh semantics, legacy argument compatibility and
shared rendering after asynchronous normalization. Public-feed editor tests also
preserve Read-menu ordering and the Collections action.

Open `reader-boundary.browser.html` through the local server. It uses the real
Read/account/feed-menu UI and shared renderer with synthetic handlers and no live
requests. It reported PASS in the ChatGPT in-app browser on 2026-11-14; the Node
suite passed 231 tests. Legacy service direct-DOM writes, search/load-more internals
and shared reader-session variables still require service migrations. See
[Reader workflow](../docs/reader-workflow.md) for that explicit limit.

## LocalRSS guarded reader

Run `node --test tests/localrss-reader.test.cjs tests/reader-controller.test.cjs`,
then the full suite. Explicit-transport and integration checks cover captured
endpoints/auth/filter/offsets, local-first reconnect, stale probe/item/error
results, loader ownership, pagination duplicates/retry, Feeds/Refresh, session
changes and audio-majority account metadata. Shared reader fixtures live in
`tests/helpers/reader-fixture.cjs`.

Open `localrss-reader.browser.html` through a local server. It exercises real
reader/LocalRSS modules and normalization/rendering with all service responses
mocked. It reported PASS in the ChatGPT in-app browser on 2026-11-14. This does
not test deployed LocalRSS authorization or migrate its database-management paths.

The LocalRSS step also verifies that Options preserves the current pagination and
its Show filter survives Refresh. The full Node suite passed 245 tests after this
step; the LocalRSS browser fixture was rechecked and passed with mocked services.

LocalRSS row toggles use `CListLocalrssToggleRequest` (detached account, entry ID,
read/bookmark action) and return `{value: boolean}` from explicit transport.
Credentials remain in transient bindings outside `CList.state`. Regression checks
in `tests/localrss-reader.test.cjs` cover duplicate clicks, account/session switches,
pagination, replaced rows, API/malformed responses and uncertain writes. The
`localrss-reader.browser.html` fixture also checks actual row buttons after pagination.

Bookmark controls use the common Material `star` icon and existing `action-active`
orange highlight. LocalRSS action tests verify successful bookmark/unbookmark
updates; Mastodon retains its existing API-backed active state. Bluesky Likes
remain hearts (there is currently no bookmark control in that adapter).

Marking a LocalRSS entry read leaves its row visible and allows toggling back.
Unread/Refresh applies the unread filter on reload. LocalRSS regressions verify
the icon change, retained row and invalidation of old actions after reload.

## Bundled LocalRSS backend concurrency

Run `python -m unittest discover -s tests -p 'localrss_backend_test.py' -v`.
These three tests use the real harvest/toggle functions extracted without Flask
startup, a temporary SQLite database, and mocked network fetching. They check
read/unread/bookmark writes during a stalled harvest, committed-feed isolation
when another feed fails, retention of bookmarks, and lock release. They require
only Python's standard library and are separate from the Node suite. They do not
test deployed HTTP/authentication or restart a running service.

The bundled backend now serializes harvests separately from database writes and
commits each completed feed before awaiting another network result. Restart the
bundled LocalRSS backend to load this change. A remote LocalRSS service needs the
same backend fix deployed separately; CList's launcher timeout is unchanged.

LocalRSS packaging checks: run
`python -m unittest discover -s tests -p 'localrss_*test.py' -v` for backend and
bundle preflight tests (six checks, separate from Node). With backend dependencies
installed, `python launcher.py --check-localrss` verifies dependency imports,
required bundle files and Python syntax without starting servers or touching a DB.
All platform bundle scripts perform this preflight and repeat the check through
the finished executable before reporting success. This executable check verifies
packaged dependencies/assets, not successful authenticated backend HTTP requests.

## Document references without last-source editor blocks

Run `node --test tests/editor-references.test.cjs`, then the full Node suite.
Checks cover real text/TinyMCE/Etherpad/Collab/LaTeX handlers with editor and
transport fakes: source loading, resolved-link insertion after source rows leave
the reader, URL deduplication, reply tokens, shared collaborative map updates and
resynchronization. Document references and the Refs panel remain; the former
per-editor attribution blocks and placeholders are removed.

Open `/tests/editor-references.browser.html` through a local server. It checks
actual DOM collection/rendering and panel opening with a mocked TinyMCE API,
without loading TinyMCE or live collaboration servers. It reported PASS in the
ChatGPT in-app browser on 2026-11-16. Normal live editor/server sessions were not
tested. The complete Node suite passed 255 tests after this change.

Active-editor quote regressions in `editor-references.test.cjs` and the browser
fixture exercise visiting Annotations, activating Text or TinyMCE, then inserting
from the feed arrow. The quote goes to the active editor, the inactive annotation
draft stays unchanged and source metadata is still collected. Generic handlers,
selected-text quotes and unsupported editors are covered. On 2026-11-16 all 257
Node tests passed, and the updated DOM fixture passed in the ChatGPT in-app
browser with editor APIs mocked; live service sessions were not exercised.

## LocalRSS Options regression checks

Run `node --test tests/localrss-reader.test.cjs tests/reader-controller.test.cjs`.
Options checks cover captured database/endpoint/authentication, replaced/closed panels,
account/session changes, statistics request ordering, duplicate/obsolete confirmations,
uncertain writes and separate write/refresh outcomes. The simulated view check covers
Show, reconnect, close, statistics and Mark all controls. Run the full Node suite after
shared changes. `localrss-reader.browser.html` also builds the actual Options panel,
checks statistics, rejects a closed panel confirmation and performs one mocked Mark all
write. All fixture writes are mocked; no live database changes are needed.
For a deliberate manual service check, use a disposable database: open Options,
change Show, reconnect, close/reopen, and verify counts; confirm Mark all only when
intending to change that database. OPML import/export and account creation now use separate guarded modules.

## LocalRSS post search and Show posts checks

Run `node --test tests/localrss-reader.test.cjs tests/reader-controller.test.cjs`
and the full Node suite. Check query/feed capture, overlapping loads, old callbacks,
account/session changes, empty/error responses, row actions and Refresh retaining
both successful and failed selections. The `localrss-reader.browser.html` fixture
adds mocked search and feed-post controls. Its previous PASS predates these additions;
rerun it and wait for the final PASS. In the normal app, search from Options, use
Show posts from Feeds and the feed editor, then Refresh and switch to Unread.
Confirm titles, audio and read/bookmark controls match the displayed results.
Live read/bookmark actions modify the selected database; fixture writes are mocked.

## LocalRSS feed-management checks

Run `node --test tests/localrss-reader.test.cjs tests/reader-controller.test.cjs`, then
`node --test tests/*.test.cjs`. Feed-management checks cover panel-owned cache reuse,
in-flight deduplication/invalidation, stale search/editor responses, captured write
payload/authentication, duplicate clicks and obsolete delete confirmations, uncertain
write outcomes, newer drafts and independent refresh failures. The updated
`localrss-reader.browser.html` builds real controls and mocks create, cached lookup,
editor load/save/retry/delete. Rerun it and wait for its final PASS; earlier PASS results
predate these checks. Manual live feed mutations require a disposable database and
change that database; no live-service mutation is part of the automated fixture.
OPML import/export and account creation have since migrated in a separate step below.

## LocalRSS OPML and account-creation checks

Run `node --test tests/localrss-reader.test.cjs tests/reader-controller.test.cjs`
and the full Node suite. OPML regressions cover captured multipart fields/auth,
malformed and uncertain responses, duplicates, panel/account/session invalidation,
exports/downloads, seed-form edits/navigation, and account writes versus refresh
failures. The account helper's optional lifetime guard is exercised before writing.
The browser fixture `localrss-reader.browser.html` now mocks merge/newdb imports,
export download, encrypted KV account creation and the optional seed form. Rerun
it and wait for the new final PASS; earlier results predate these additions.
No fixture sends a real import, download or KV write. Normal-application checks
and live-service authorization remain separate, unverified evidence.

## Saved-file recognition

Run `node --test tests/file-recognition.test.cjs tests/annotation-file.test.cjs`
then the full Node suite. These checks exercise wrong/absent MIME and extensions,
byte-first browser pickers, BOM/UTF-16, binary signatures, native slides/annotations,
unknown JSON preservation, empty collections, overwrite review and anonymous saves.
Annotation checks use the actual handler with mocked TinyMCE and references.
`/tests/file-recognition.browser.html` uses real DOMParser and Files to round-trip
all six collection formats (empty and populated), XML fallback, exact document
metadata, legacy HTML, native annotation saves and Replace choices. Run through
the local server and wait for final PASS. Editor mounting/sanitizing is mocked;
there are no external requests or filesystem writes. Normal-application checks:
while logged out save/reopen a document, annotation and each collection format;
rename files to .xml/.json/.txt or remove the extension and verify content still
selects the correct editor without losing an existing draft. Older unmarked
annotation HTML remains ambiguous and should load as a document.

## Editor choice before overwrite review

File loads always offer the compatible local editor representations before reading
any existing editor draft. This includes the current editor: loading the same file
again must not bypass selection. Legacy CList HTML wrappers can be opened in Text,
HTML or Annotate even without an annotation marker. This offers a compatible editor;
it does not claim that an unmarked wrapper uniquely identifies an annotation.
Collections always offer Collection versus native text (HTML for HTML exports).
Choosing plain text passes the original XML/JSON/text bytes decoded as text/plain
to the Text editor, never to whichever editor happens to be current. Only after
selection do the existing Insert/Replace/Cancel controls appear. Unknown unsupported
binary types report an unavailable editor instead of loading into an incompatible one.

The saved-file browser fixture now reads the two local regression samples in
`tests/fixtures/legacy-annotation.html` and `tests/fixtures/saved-collection.xml`.
It checks repeated HTML choices with drafts in each editor and RSS plain-text
routing. These are test data, not instructions. Rerun the fixture and wait for PASS.

## Annotation file body delivery and HTML fields

Annotations use JSON (`clist-annotation-v1`) as their native local-save format;
the publishable body API remains HTML. XML is not required as a second native
format. HTML can be recognized as an annotation when its fields are explicit:
`#clist-annotation` (or `data-clist-kind="annotation"`) contains
`#annotation-body`/`#annotation-description` and optional `#annotation-title`,
`#annotation-url`, `#annotation-author`, `#annotation-author-id`, `#annotation-feed`,
`#annotation-image`, `#annotation-summary` and `#annotation-service`. Without the
container, body/title/url together form the explicit signature. Field text is
read as data; the body uses the shared sanitizer. Generic old `post-title` and
`post-content` wrappers are not unique annotation signatures, but choosing Annotate
recovers the saved title and body without guessing target fields from arbitrary links.

Annotation initialization now awaits TinyMCE readiness and consumes queued file
content through `loadPredefinedContent`. Rich initialization failure now leaves
a usable textarea, which consumes the queued content once; explicit rich retry
retains that fallback body. Node tests exercise the real switch and initialize functions
with delayed/rejected TinyMCE startup. The browser fixture also exercises the real
queued-content switch (editor widgets remain mocked) and explicit HTML fields.
See the latest annotation description lifecycle section for current results and browser regressions.

Legacy CList HTML quote recovery recognizes the exact quoted-citation form
`Author wrote: "quote" [linked citation]` within a post paragraph. It restores
that source URL and author when opening in Annotate, and deduplicates repeated
citations without rewriting the saved body. Ordinary body links are not promoted
to targets. A feed name absent from an old file is not inferred from the URL,
author or active feed; native annotation JSON and explicit HTML annotation fields
retain the saved feed. The browser fixture checks the supplied legacy quote's
URL/author, absence of fabricated feed metadata, and native JSON feed retention.

## Separated editor loading

Run `node --test tests/editor-load-state.test.cjs tests/file-recognition.test.cjs tests/annotation-file.test.cjs`,
then `node --test tests/*.test.cjs`. State checks require no DOM and cover immutable
transitions, generation ownership, representation rules and literal XML drafts.
Controller/view checks cover captured payloads, stale choices/reviews, double clicks,
delayed draft checks, manual editor changes, visible failures and unsuccessful mounting.
The existing file-recognition browser fixture loads the real new modules, keeps its
format/annotation regressions, and adds a superseded-choice check plus safe-state
inspection. Rerun it and the normal application after this split; previous browser
PASS results predate it. All fixture editor services remain mocked.

## Editor switching and draft restoration

Run `node --test tests/editor-switch.test.cjs tests/annotation-file.test.cjs tests/editor-references.test.cjs tests/file-recognition.test.cjs tests/loaded-page-messages.test.cjs`,
then the full Node suite. These tests use real state/controller/view modules with
simulated DOM, storage, accounts and editor APIs. They cover account-specific
page/reference restoration, collaborative resync, all transfer choices, duplicate
and stale controls, delayed account listing, serialized mounts, rejected delivery,
corrupt accounts/drafts, retry and newer-content preservation.

Open `https://localhost:51888/tests/editor-switch.browser.html` through the source
launcher (adjust the port to its actual URL). Expect a final `PASS:` covering real
DOM controls and the new modules; editor APIs, accounts and storage are mocked,
with no external requests or file writes. Also rerun
`tests/file-recognition.browser.html` and `tests/editor-references.browser.html`
for the real-handler integration paths. The visible editor marker is
`test 2026-11-19.1`.

In the normal app, switch between Text, HTML and Annotation with bodies, references
and loaded files. Check Overwrite, Insert, Don't transfer and Cancel; confirm that
returning to an editor resumes its page and references. Refresh with a saved local
draft, then test Restore and Discard. Type newer content while the restore dialog
is open and confirm it survives. Check a live collaborative editor separately if
available; fixture success does not establish its connectivity or authorization.

## Load/Blank controls and loaded-page presentation

Run `node --test tests/editor-controls.test.cjs tests/loaded-page-messages.test.cjs tests/editor-switch.test.cjs tests/file-recognition.test.cjs`,
then the full Node suite. These tests exercise real controller/view/state modules
with simulated DOM and mocked editor/storage/loader APIs: filtered sources,
shared routing, duplicate/stale requests, navigation/session/store/editor/file
changes, source failure/retry, blank Cancel/Discard, outgoing page/reference
restoration, newer content, failed/superseded initialization, publication controls
and stale/erroring toolbar actions.

Open `https://localhost:51888/tests/editor-controls.browser.html` through the
source launcher (adjust to its actual port). Expect a final `PASS:` for Load/Blank
and loaded-page controls. It uses real DOM/modules with mocked editors, loaders
and memory-only storage; no external requests or file writes. Also rerun
`tests/editor-switch.browser.html`, `tests/file-recognition.browser.html` and
`tests/editor-references.browser.html`. Marker: `test 2026-11-19.1`.

In the normal app, open Load, select a source and cancel; check Load blank on the
current editor (Cancel and Discard), then on another editor and back. Confirm that
the outgoing content, page and references resume. Check file-load notices and
Republish visibility for unpublished versus published records. Self-managing
service loader UI and live publishing remain separate integration checks.

## Save destination panel

Run `node --test tests/save-panel.test.cjs tests/publishing-controller.test.cjs tests/publishing-view.test.cjs`,
then the full Node suite. Tests use real Save state/controller/view modules with
simulated DOM and mocked savers. Coverage includes filtered destinations/icons,
original method binding/no arguments, keepOpen forms, the real Dropbox overwrite/cancel promise with mocked uploads, pending/duplicate locks
across rebuilds, editor/account/session/store/file/panel ownership, visible errors
and explicit retry, stale completion/failure, and existing collection delegation.

Open `https://localhost:51888/tests/save-panel.browser.html` through the source
launcher (adjust to its actual URL). Expect final `PASS:` from real DOM/modules
with mocked savers/accounts/storage, no external requests or file writes. Also
rerun `tests/publish-selection.browser.html` for adjacent Post-panel behavior.
The normal-app editor marker is `test 2026-11-19.1`.

In the normal app, check the Save destination list, cancellation of local saving,
and successful saving of an existing sample document/annotation. For available
service savers, check that keep-open forms and explicit overwrite choices remain
usable. These manual file/service actions are separate from the mocked fixtures;
no real file, upload or authorization is validated by their PASS result.

## References panel

Run `node --test tests/references-panel.test.cjs tests/editor-references.test.cjs tests/annotation-file.test.cjs`,
then the full Node suite. Coverage uses real References modules and simulated DOM:
exact URL dedup, structural/reply/extension retention, live target identity,
click/keyboard edits, single Enter/blur commit, stale row/editor/account/session/
document controls, state-owned visibility, Save metadata/unfinished edits,
failed/superseded annotation dispatch, detached collection snapshots, visible
errors, and standalone view operation without reference-state reads.

Open `https://localhost:51888/tests/references-panel.browser.html` through the
source launcher (adjust the port as needed), then rerun
`tests/editor-references.browser.html` and `tests/editor-switch.browser.html`.
Expect final `PASS:` from each. The new fixture uses real DOM and modules with
mocked editor switching and collection APIs, with no external requests or
file/storage writes. Normal-app editor marker: `test 2026-11-19.1`.

In the normal app, open Refs, edit author/title/feed/URL, remove a reference and
switch away/back. Check that reply metadata remains intact, explicit Annotate
keeps the source draft, and saving the current document leaves an unfinished
reference edit usable. Check Save as collection with a deliberate authorized
manual save separately. Shared-map synchronization and collection-helper live
writes are separate integration checks, not established by fixture PASS.

## Write tags and collection suggestions

Run `node --test tests/tags.test.cjs tests/editor-switch.test.cjs tests/file-recognition.test.cjs tests/annotation-publishing.test.cjs`,
then the full Node suite. Tags tests load real state/workflow/controller/view
modules with simulated DOM and mocked KV/crypto: exact duplicates/case, API
snapshots, keyboard/removal, prefix suggestions, delayed reads, anonymous and
expired-session tagging, session/server/mode cache isolation, stale dropdowns,
blur/refocus, global draft retention during a real delayed editor mount, creation
No/Yes, encrypted empty-array/add-only payload, AlreadyExists, uncertain failure,
no automatic retry, stale preparation and preservation of newer selections.

Open `https://localhost:51888/tests/tags.browser.html` through the source launcher
(adjust its port if needed). Expect final `PASS:` from real DOM/modules with
mocked storage/encryption/sessions, no external requests or file/storage writes.
Also rerun `tests/editor-switch.browser.html` and
`tests/file-recognition.browser.html` for adjacent mount/load paths. Normal-app
marker: `test 2026-11-19.1`. These browser checks remain separate from Node.

In the normal app, add/remove tags using Enter, comma, Backspace and suggestions;
check that unfinished text and selected tags survive editor switching. Check
anonymous tagging and the No choice without storage writes. A deliberate Yes on
a new test collection and live storage authorization are separate manual actions,
not established by mocked fixture PASS. No real collections are created by the
automated checks.

## Find/search

Run `node --test tests/find.test.cjs tests/reader-controller.test.cjs tests/localrss-reader.test.cjs`,
then the full Node suite. Find tests use real state/controller/view, central reader
invalidation, shared progressive renderer and real OpenAlex/Commons request code,
with mocked requests/normalizers/listing widgets. They cover query capture versus
DOM tampering, visibility, empty input, legacy method binding/no arguments,
duplicates, supersession, session/target/reader invalidation, late normalization,
encoded queries/cursors, retained earlier pages, failed-page explicit retry,
empty continuations, and safe literal feedback. They do not establish live APIs.

Open `https://localhost:51888/tests/find.browser.html` through the source launcher
(adjust the port as needed), plus `tests/reader-boundary.browser.html` for adjacent
central account reading. The Find fixture uses real DOM/modules/shared renderer
and OpenAlex/Commons normalizers, with mocked API responses, listing widgets,
feedback and reader invalidation. Expect final PASS. It does not run live searches
or perform storage writes. Editor marker: `test 2026-11-19.1`.

On 2026-11-19 the Tags fixture (`tests/tags.browser.html`, source marker
2026-11-18.5) was run in the in-app browser and reported its full PASS. The Find
fixture also reported PASS (21 checks), and the adjacent reader-boundary fixture
also reported PASS. These browser observations are separate from Node evidence.
In the normal app, check Find query input, provider changes and pagination; legacy
Google/DuckDuckGo/OASIS service behavior remains a separate integration path.


## Local file saving and My Pages

Run `node --test tests/file-save.test.cjs tests/my-pages.test.cjs tests/file-recognition.test.cjs`
and then the full Node suite. These checks mock browser file APIs, encryption,
accounts and storage. They cover captured native/raw/HTML exports, exact filenames
and document metadata, cancellation, duplicate saves, write-before-index ordering,
metadata-only failures, session/editor changes and permission-revoked handles.
My Pages covers global sorting/pagination, mixed page/collection records, content
routing, stale rows/loads, exact original deletion targets, uncertain deletion and
metadata-only retry after confirmed deletion. Collection cleanup keeps other
publications, members and extension metadata.

Open `/tests/file-save.browser.html`, `/tests/my-pages.browser.html` and
`/tests/file-recognition.browser.html` on the local server. These use real modules
and DOM, with file writes, downloads, service calls and storage mocked. Browser
results are separate from the Node run; no real local file or remote page is
created/deleted by these fixtures.

For normal-app checks, use disposable content: save native annotations/slides,
round-trip a loaded file under its original name, cancel both filename pickers,
then save again. Check My Pages sort, pagination, loading, local-only entries and
the inline delete choice. Real downloads, filesystem permissions and live-service
deletion require separate deliberate checks. Dropbox coverage is described in the following section.


Verified on 2026-11-19 for editor marker `test 2026-11-19.2`: full Node
suite **474/474 pass**, no skips/failures. The in-app browser reported PASS for
local file saving (18 checks), My Pages (23 checks), saved-file recognition,
Load/Blank and editor switching. File/service/storage writes were mocked in
these browser fixtures; ordinary-browser filesystem permissions and live-service
operations were not exercised.


## Dropbox file saving and picker

Run `node --test tests/dropbox-save.test.cjs tests/dropbox-save-view.test.cjs tests/dropbox-picker.test.cjs tests/save-panel.test.cjs tests/public-feed-editor.test.cjs`,
then the full Node suite. All Dropbox HTTP, account persistence and file writes
are mocked. Tests cover captured native/raw/HTML exports, exact filenames and
folders, collection-format exports through the same save controller, explicit
overwrite/Cancel and add-conflict choices, duplicate/stale controls, uncertain
uploads without automatic replay, definite-401 refresh, captured credential
persistence, and accepted upload receipts after an editor/session expires.
Picker tests cover ordered folder continuation updates/deletes, global date
ordering, invalid cursors, exact filenames, content-first routing, explicit read
retry, missing scopes, Cancel and stale/removed source controls.

Open `/tests/dropbox-save.browser.html`, `/tests/dropbox-picker.browser.html` and
`/tests/save-panel.browser.html` through the local server. They use real modules
and DOM with mocked HTTP, account persistence and editor APIs; no external
requests or file/storage writes occur. Verify each final PASS separately.
Normal-account OAuth, live Dropbox permissions, large uploads and actual service
writes remain separate deliberate integration checks. Initial OAuth setup remains
on its existing path; file-operation refresh now uses captured session persistence.

Editor marker: `test 2026-11-19.3`. On 2026-11-19 the full Node run passed
**505/505**, with no failures/skips. The in-app browser reported PASS for Dropbox
saving (24 checks), Dropbox picker (18 checks), and the generic Save panel.


## Collection browsing, imports, memberships and opening

Run `node --test tests/collection-browser.test.cjs tests/collection-import.test.cjs tests/collection-members.test.cjs tests/collection-opening.test.cjs tests/collection-entry.test.cjs tests/public-feed-editor.test.cjs`,
then the full Node suite. The 2026-11-19 full run passed **553/553**, with no
failures or skips. These checks mock storage, encryption, service/editor APIs and
file inputs; they do not establish ordinary-browser or live-service success.

The user performs browser checks. The following new fixtures are **pending**;
open each through the launcher and report its final PASS or FAIL:

- `/tests/collection-browser.browser.html`: saved/feed collection listing, My Collections loading, deletion choices/errors, reader/session isolation and detail actions.
- `/tests/collection-import.browser.html`: content-first URL/file recognition, identity/extensions, Overwrite/Merge/Cancel, incoming destination protection, chat imports and explicit retry.
- `/tests/collection-members.browser.html`: captured feed references, independent duplicate memberships, preserved incoming members/extensions, failed-write isolation, replaced rows/pickers/session guards and nested-cycle rejection.
- `/tests/collection-opening.browser.html`: Open/Insert/Cancel, references and unsaved drafts, failed-mount recovery, stale member loads, local blob entries, add-only nested imports and existing-resource choices.

Each should report its final **PASS**. HTTP, KV storage, encryption, editor APIs,
sharing and file effects are mocked where used; the fixtures make no external
requests or real file/storage writes. Browser fixture preparation is separate
from execution. Editor marker: `test 2026-11-19.4`.

In the normal app, additionally check Collections list/detail/back, feed collection
read/edit, collecting the same item twice and removing one copy, import preview
and conflict Cancel, and return to an unsaved collection after editing one owned
member. Ordinary editor row widgets, collection Save/publication, generic From URL
loading and catalogue publication retain their existing implementations; they
are not newly migrated by this browsing/import/membership slice.


Collection browser results reported by the user: browsing **PASS (15 checks)**,
memberships **PASS (17)** and opening/draft entries **PASS (18)**. Imports failed
at the membership-preservation assertion: the real shared JSON parser discarded
member IDs/extensions. The parser now retains open member fields, native author
metadata and nested memberships. A regression runs actual recognition through
import persistence; the full Node suite passed **554/554**. The user subsequently
reported imports **PASS (23 checks)** and saved-file recognition **PASS** with
marker `test 2026-11-19.5`. All four collection browser fixtures and the adjacent
recognition regression now have user-reported PASS results. These use mocked
services/storage; no live-service or ordinary-account validation is implied.


## Service readers and row actions — 2026-11-20

Fresh automated result: `node --test tests/*.test.cjs` — **597 passed, 0 failed,
0 skipped**. Focused reader/search/public-feed/publishing compatibility checks:
**167 passed**. Script paths and JavaScript syntax checked for `index.html` and
the six pages below; this is not browser execution. Editor marker:
`test 2026-11-20.1`. All six browser fixtures for this stage have user-reported **PASS** results.

Ask the user to open these pages on their existing launcher (port 51888):

- [Shared row context](https://localhost:51888/tests/reader-row-context.browser.html): real shared renderer/context, common controls, private credentials, earlier-page actions and stale row/account/public surface rejection.
- [Mastodon](https://localhost:51888/tests/mastodon-reader.browser.html): captured account, paging, toggles, Reply and newer-draft protection.
- [Bluesky](https://localhost:51888/tests/bluesky-reader.browser.html): selected-account authentication, opaque cursors, toggles, Reply/Search/Recommended and uncertain failures.
- [Discord and public feeds](https://localhost:51888/tests/other-readers.browser.html): captured channel, private/public headers, partial changelog errors and stale public pickers.
- [Annotations](https://localhost:51888/tests/annotation-reader.browser.html): discovery, counts, follow controls, exact node/thread restoration and session isolation.
- [LocalRSS regression](https://localhost:51888/tests/localrss-reader.browser.html): existing full LocalRSS fixture with callback-bound row/audio/Show posts controls.

Each should end with **PASS**. Service HTTP/authentication/storage/publication
and related effects are mocked; these fixtures do not establish live service or
OAuth behavior. The shared-context page uses the real listing renderer and reader
controller; individual service pages mock shared chrome/context as described on
those pages. In the normal app, separately check initial feed selection, paging,
opening a post/thread and returning, account switching and surviving shared row
controls. Do not send live posts or toggle real service data merely to validate
this refactor without the user's authorization.

Google/DuckDuckGo/OASIS internals and remaining stateless search-row controls are
deferred to the next small stage. Annotation controller presentation cleanup,
initial OAuth/identity/admin workflows and later roadmap stages remain separate.

Targeted service checks use:

```powershell
node --test tests/mastodon-reader.test.cjs tests/bluesky-reader.test.cjs tests/annotation-reader.test.cjs tests/other-readers.test.cjs tests/reader-row-context.test.cjs tests/reader-controller.test.cjs tests/localrss-reader.test.cjs tests/find.test.cjs tests/social-publishing.test.cjs tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs
```

Data checks exercise explicit transport without a DOM, captured accounts/targets,
wrong-origin Mastodon cursors, opaque Bluesky cursors, partial read failures and
uncertain writes without automatic retry. Controller/view checks exercise pending
locks, stale account/session/row/read completions, unchanged versus newer form
text, earlier-page actions, public picker replacement, annotation exact-node batch
counts and delayed follow preparation. Existing publishing tests retain their
explicit-account contract. No successful mocked result is a live-service claim.

The shared-row Node checks also preserve thread/summary Load into editor controls
after removing the old Mastodon action dispatcher. They invoke the shared loader
with the original source IDs.

User-reported browser results for the 2026-11-20 service-reader stage:

- Shared row context: **PASS (14 checks)**.
- Mastodon: **PASS (13 checks)**.
- Bluesky: **PASS (15 checks)**.
- Discord/public feeds: **PASS (15 checks)**.
- Annotations: **PASS (14 checks)**.
- LocalRSS: **PASS**, including Options, search, Show posts/Refresh, feed management/cache and OPML/account creation.

These are user-executed browser fixtures with mocked services/actions and no
external requests or writes. They are separate from the recorded **597/597 Node**
result and do not establish live-service, OAuth or normal-account behavior.


## Google, DuckDuckGo and OASIS — small follow-up

The providers now use the existing captured Find boundary and a shared row-control
view. Fresh automated results: **37 focused Node tests passed**, then
`node --test tests/*.test.cjs` — **604 passed, 0 failed, 0 skipped**. Script paths
and JavaScript syntax checked for the app and new fixture. This does not establish
browser or live-service behavior. Editor marker: `test 2026-11-20.2`.

User browser check remains **pending**:
[Search providers](https://localhost:51888/tests/search-providers.browser.html).
Expect final **PASS**. It exercises real Find/provider transport/normalization,
shared rendering, reader menu view and bound row controls. HTTP, accounts, reader
invalidation, listing widgets and external actions are mocked. No external requests
or writes. Coverage includes Google query/credentials, API paging and Web/Images,
stale menus/responses/rows/session, nested DDG topics, actual OASIS HTML parsing,
encoded proxy inputs, metadata and visible empty/error feedback.

In the normal app, separately check Google Web/Images after changing the input
draft, paging, DDG disambiguation groups and OASIS results. Live service/OAuth
checks have not been performed. OpenAlex/Commons inline controls and annotation
presentation cleanup are outside this small stage.

Run focused checks with:

```powershell
node --test tests/find.test.cjs tests/reader-controller.test.cjs tests/reader-row-context.test.cjs
```

The Find Node fixture runs actual provider registrations/controllers and requests.
Request-only tests supply transport dependencies without a DOM. Node substitutes
HTML parsing where needed; the browser page exercises actual DOMParser for DDG
and OASIS. The prior legacy-registration case now asserts the captured context
contract, while the existing third-party no-argument compatibility test remains.


User browser follow-up: the search-provider fixture failed selecting OASIS because
its button text includes the Material Icon name (`school`) before the label. The
fixture now selects the label span and reports missing providers explicitly. A
regression runs that exact selector against real Find controls. **23 Find Node
tests pass** after this fixture-only fix. Browser rerun is pending; the recorded
604-test full-suite result predates this additional regression. Application search
code is unchanged by this fix.

The user reran `search-providers.browser.html` after the label-selector fix and
reported **PASS (17 checks)**: captured Google query/credentials, Web/Images,
paging/earlier-page controls, nested DDG topics, OASIS HTML parsing/proxy headers,
empty/error feedback and stale request/menu/row/session guards. Services/actions
were mocked; no external requests or writes. This supersedes the pending browser
rerun above and completes this small stage's browser validation.


## OpenAlex and Commons row controls — small follow-up

Both providers now use `bindSearchProviderRow` instead of inline HTML action
handlers. Existing request construction, normalization and pagination are retained.
Controls capture the original URL/row ID, survive paging and Find panel closure,
and reject detached/replaced rows and changed sessions. No new component or
transport was introduced. Editor marker: `test 2026-11-20.3`.

Fresh checks: **27 focused Node tests passed** with
`node --test tests/find.test.cjs tests/reader-row-context.test.cjs`, then the full
`node --test tests/*.test.cjs` suite passed **606/606**, with no failures or skips.
App/fixture script paths and JavaScript syntax were checked separately.

User browser rerun **pending**:
[Find boundary](https://localhost:51888/tests/find.browser.html). Expect final
**PASS**. This existing fixture now binds real provider row controls while keeping
listing widgets, HTTP, external actions, feedback and reader invalidation mocked.
It checks callback markup, OpenAlex expansion, earlier-page OpenAlex/Commons browser
actions, replaced rows and session-stale actions alongside existing query/paging
checks. It makes no external requests or writes and does not establish live API
or complete reader integration behavior.


User reran `find.browser.html` and reported **PASS (28 checks)**, including real
OpenAlex/Commons request construction/normalization, captured pagination, callback
row controls and earlier-page/stale-row guards. APIs, listing widgets, feedback,
external actions and reader invalidation were mocked; no external requests or
storage writes. This completes browser validation for this small follow-up and
supersedes its pending rerun above. It does not establish live-service or full
reader integration behavior.


## Annotation presentation cleanup — small follow-up

`annotate_reader.js` now supplies captured Follow/Flow row commands through
`annotationRowOptions`; `annotate_view.js` renders and invokes those callbacks.
Flow retains its captured annotation session and existing publishing workflow.
Stale rows cannot dispatch commands, and follow errors route back to view feedback.
The last feed-author label, follow/unfollow notice and partial-batch warning
presentation now live in the view. Existing discovery, persistence, account/session
ownership, duplicate guards and exact-node thread restoration are retained.

Fresh checks: **31 focused Node tests passed** with
`node --test tests/annotation-reader.test.cjs tests/annotation-publishing.test.cjs`,
then `node --test tests/*.test.cjs` passed **607/607**, no failures or skips.
App and annotation fixture script paths/JavaScript syntax were checked separately.
Editor marker: `test 2026-11-20.4`.

User browser rerun **pending**:
[Annotation reader](https://localhost:51888/tests/annotation-reader.browser.html).
Expect final **PASS**. Existing checks are extended with empty-feed presentation,
real follow feedback using mocked persistence, captured Flow commands, detached
follow/Flow controls and view-owned feed-author text. HTTP, encryption, storage,
reader surfaces, sharing and Flow publication are mocked; no external requests
or actual file/storage writes. Browser preparation does not establish execution,
live-service or ordinary-account behavior.


User reran `annotation-reader.browser.html` and reported **PASS (20 checks)**,
including view-owned empty/follow feedback, captured row Flow commands, stale
controls, exact-node thread restoration and session isolation. HTTP, encryption,
storage, reader surfaces, sharing and Flow publication were mocked; no external
requests or writes. This supersedes the pending annotation rerun above and
completes browser validation for this small stage. It is separate from the
recorded **607/607 Node** result and does not establish live-service behavior.


## Me → Following — first small identity slice

Following now uses `following-workflow.js` for explicit list/decrypt/delete
operations, `following.js` for captured session/panel/request/row ownership, and
`following-view.js` for controls and feedback. `playFollowing` and
`kvstoreFollowingPanel` remain compatibility entry points. The annotation refresh
hook and follow-cache invalidation are retained. Login, DID publication/proofs,
migration and administrative settings are outside this slice.

Delete the exact stored key, even when the decrypted DID differs. Partial
unreadable records retain their key-derived identity and a visible warning.
Unfollow locks persist across list refreshes; old rows and changed login/server/
storage-mode/panel callbacks expire. Failures keep the row and offer explicit
retry through Unfollow; no automatic delete retries. Accepted writes remain
separate from later list refresh errors. Storage uses the existing facade, which
captures its destination/authentication synchronously when the operation starts.
Credentials stay outside `CList.state.following`; it holds only panel/request IDs,
phase, error and pending count. Profile links/labels use safe text and standard
buttons. Unknown DID formats display as text.

Fresh checks: **15 focused Node tests passed** with
`node --test tests/following.test.cjs tests/annotation-reader.test.cjs`, then
`node --test tests/*.test.cjs` passed **613/613**, no failures or skips. Workflow
checks run without DOM; controller/view checks use simulated elements. App and
fixture script paths/JavaScript syntax were checked separately.

User browser check **pending**:
[Following panel](https://localhost:51888/tests/following.browser.html). Expect
final **PASS**. It runs real workflow/controller/view with mocked session, storage,
keys and decryption: safe labels/links, unreadable-entry warnings, exact delete
keys, duplicate/refresh locks, uncertain failures and explicit retry, stale
sessions/panels, empty/login/error feedback and credential-free state. No external
requests or real storage writes. This does not verify deployed authentication,
DID services or the full Me navigation. Editor marker: `test 2026-11-20.5`.


User ran `following.browser.html` and reported **PASS (17 checks)**, covering exact
stored keys, safe labels/links, unreadable-entry warnings, duplicate/refresh locks,
uncertain failure and explicit retry, stale session/panel guards, empty/login/error
feedback and credential-free presentation state. Storage, encryption and session
APIs were mocked; no external requests or real storage writes. This supersedes
the pending Following browser check above and completes validation for this small
slice, separately from the recorded **613/613 Node** result. Live authentication,
DID services and full Me navigation remain unverified by these fixtures.


## DID identity display and public account listing — read-only slice

`did-identity-workflow.js` owns explicit hosted/local identity reads and account
list/decryption/projection. `did-identity.js` captures panel/session/storage mode
and independent identity/account request lanes. `did-identity-view.js` owns safe
status/account rendering, retry controls and section visibility. The existing
`kvstoreDidPanel` builds its unchanged management shell and delegates read startup,
post-write account reloads and visibility rendering. It retains existing identity
write handlers; publishing, proof, removal and migration lifecycles are not migrated
or claimed stale-safe by this slice.

Hosted 404 distinguishes missing identity from an imported unpublished key. Other
HTTP/storage/key failures remain visible and permit explicit read retry rather than
being reported as no identity. Local mode derives public display data only and
skips hosted identity/account reads. Optional aliases and malformed account records
are handled safely; unreadable accounts are skipped with visible partial warnings.
New reads, changed sessions/server/mode, closed/replaced panels and expired retry
callbacks reject stale effects. Both request lanes keep separate ownership.

The public checkbox `checked`/`data-key` contract is retained for legacy Update DID.
Account labels/keys use DOM text/property assignment; the view receives only key,
title, type and public flag, not credentials. This is read/display separation,
not migration of publication selection/state or other write workflows.
`CList.state.identityDisplay` contains only panel/request IDs, phases and errors.
The new read path uses `CList.keys.DID_IDENTITY_KEY` for the existing stored key;
record formats and cryptographic primitives are unchanged.

Fresh checks: **13 focused Node tests passed** with
`node --test tests/did-identity.test.cjs tests/following.test.cjs`, then
`node --test tests/*.test.cjs` passed **620/620**, no failures or skips. Checks
include explicit workflow dependencies without DOM, hosted/local/missing/imported
identity, safe metadata, partial account failures, current failure/retry, independent
request supersession and stale session/server/mode/panel guards. One Node check
mounts the actual existing DID panel builder with extracted reads and checks legacy
checkbox/write-button compatibility without invoking a write. App/fixture script
paths and JavaScript syntax were checked separately.

User browser check **pending**:
[DID identity display](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. It loads the real existing panel and extracted read modules,
with session/HTTP/storage/key derivation mocked and write attempts blocked. General
application bootstrap is isolated; no external requests or writes are performed.
It does not validate real authentication, cryptography, DID publication, proof,
removal or migration. Editor marker: `test 2026-11-20.6`.


User ran `did-identity.browser.html` and reported **PASS (18 checks)**: real existing
DID panel plus read workflow/controller/view, hosted/local/missing/unpublished
identity, safe metadata/account labels, legacy checkbox compatibility, partial
warnings, HTTP failure/retry, stale panel/session/request guards and private-data
exclusion. HTTP, storage, sessions and key derivation were mocked; no external
requests or writes. This supersedes the pending DID display check above and
completes browser validation for the read-only slice, separately from the recorded
**620/620 Node** result. Publishing, proof, removal, migration and live authentication
remain outside this evidence.


## Prove Same Identity — small identity slice

`did-proof-workflow.js` takes an explicit target and read/crypto dependencies;
`did-proof.js` captures the current DID panel, session/mode and request lifetime;
`did-proof-view.js` owns input capture, controls and progress/result/error rendering.
The existing DID panel binds this controller. No identity/storage publication,
removal or migration writes were added or invoked. Existing crypto helpers remain
unchanged. Verification uses the fetched public JWK and the exact locally signed
challenge/signature; a did:key alias is display metadata, not the proof decision.

Targets require HTTP(S) URLs without embedded credentials/query/fragment and an
encoded normalized username. Own credentials are not sent to the other account.
Duplicate clicks are suppressed. Input edits expire/abort old work and permit a
new request; stale completions cannot reset newer feedback/controls. Session,
server, local/hosted mode, closed/replaced panel and request changes reject pending
key preparation, signing/verification continuation and UI effects. An already
started crypto operation is not cancelled, but its stale continuation is rejected.
Key mismatch is a completed verification outcome, distinct from visible transport,
key/decryption and crypto failures. Explicit retry is available via the normal
proof button; no automatic retries. All result metadata uses text rendering.
`CListIdentityProofState` stores only panel/request IDs, phase and error; decrypted
keys, signatures, challenges and tokens remain transient.

Fresh checks: **13 focused Node tests passed** with
`node --test tests/did-proof.test.cjs tests/did-identity.test.cjs`, then
`node --test tests/*.test.cjs` passed **626/626**, no failures or skips. The focused
cases cover explicit workflows without DOM, exact signing/verification inputs,
validation, missing login/keys, mismatch/error separation, duplicate clicks, input
supersession and stale token/server/mode/panel guards. Crypto and external APIs
are mocked; these results do not validate cryptographic primitives or real servers.
App/fixture script paths and JavaScript syntax were checked separately.

User browser rerun **pending**:
[DID identity and proof](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. The existing real-panel fixture retains the display checks
and adds captured proof, safe metadata, duplicate/input/session guards and mismatch
feedback. HTTP/storage writes are blocked; session, key operations and signing/
verification are mocked. No external requests or writes. Publication, removal and
migration are not exercised. Editor marker: `test 2026-11-20.7`.


User reran `did-identity.browser.html` and reported **PASS (27 checks)**, retaining
the real-panel identity display/account-list coverage and adding captured identity
proof, duplicate/input/session guards, key mismatch and private-data exclusion.
HTTP, storage, sessions, key derivation and proof cryptography were mocked; no
external requests or writes. This supersedes the pending proof browser rerun above
and completes browser validation for this small stage, separately from the
recorded **626/626 Node** result. Publishing, removal, migration and live services
remain outside this evidence.


## Publish Existing Key — small DID publication slice

`did-publication-workflow.js` derives public material from the existing encrypted
identity key and performs explicit DID checks/publication. It never generates,
replaces or saves a private key. `did-publication.js` captures panel/session/mode,
owns pending locks, accepted receipts and reconciliation. `did-publication-view.js`
owns controls and feedback. The existing Publish Existing Key entry point delegates
to this controller. Generation/regeneration, Update DID selection/publication,
removal and migration remain separate legacy lifecycles.

Before PUT, recheck the captured stored key and current owner. Public DID preflight
uses a fresh GET: an existing matching Ed25519 public key and did:key is reconciled
without replacing its document; a different identity is rejected. A new registration
retains the existing publicKeyJwk/didKey/empty service and aliases request contract.
These are cooperative client checks, not an atomic server-side precondition.
The controller cancels superseded identity display reads before publishing so
old read results/retries cannot replace publication feedback.

HTTP acceptance retains a receipt before reading optional response JSON. Body or
later account/collaboration refresh failures remain distinct from accepted DID
publication and never cause another PUT. Collaboration refresh now returns failed
destinations for visible post-publication feedback while retaining captured auth.
An uncertain transport outcome offers **Check publication**, a read-only check.
Matching publication reconciles it without replay; a confirmed missing document
offers a separate explicit **Retry publication** action. Pending locks span rebuilt
panels in the same captured session. Changed sessions/server/panels and changed
stored keys reject stale preparation/reconciliation; late accepted results do not
change newer panels or launch follow-up requests under another session.

`CList.state.identityPublication` holds only panel ID, phase and error. Tokens,
encrypted key snapshots, derived public material and receipts stay transient;
private key material never enters publication payloads or UI. Follow-up receipts
are in-memory; a new panel recovers accepted publication through public preflight.
No automatic publication retries were introduced.

Fresh checks: **22 focused Node tests passed** with
`node --test tests/did-publication.test.cjs tests/did-identity.test.cjs tests/did-proof.test.cjs`,
then `node --test tests/*.test.cjs` passed **635/635**, no failures or skips. Cases
cover explicit workflow dependencies without DOM, public-only payloads, matching/
conflicting documents, stale keys/session/panels, duplicate/rebuilt-panel locks,
uncertain accepted/missing reconciliation, unreadable accepted response bodies and
collaboration failure reporting with captured authorization. App and fixture
script paths/JavaScript syntax were checked separately.

User browser rerun **pending**:
[DID identity, proof and existing-key publication](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. Existing real-panel display/proof cases now include mocked
publication, duplicate clicks, public-only payloads, post-publication warnings,
receipt retention, lost-response reconciliation, conflicting identity rejection and
stale session preparation. Only explicitly mocked publication PUTs are permitted;
other writes are blocked. No external requests or real writes occur. Real crypto,
live publication, generation/regeneration, removal and migration are not tested.
Editor marker: `test 2026-11-20.8`.


User reran `did-identity.browser.html` and reported **PASS (37 checks)**, retaining
identity display/proof coverage and adding captured existing-key publication,
receipts/uncertainty, stale publication/conflict guards and private-data exclusion.
HTTP including publication, storage, sessions and key derivation were mocked; no
external requests or real writes. This supersedes the pending publication browser
rerun above and completes validation for Publish Existing Key, separately from the
recorded **635/635 Node** result. Real crypto/live services, generation/regeneration,
Update DID, removal and migration remain outside this evidence.


## Shared password confirmation — small authentication slice

`password-confirmation-workflow.js` verifies a captured session-key snapshot using
explicit derivation/export/encoding dependencies. `password-confirmation.js`
owns dialog/session/source lifetime, pending state, one-time callback dispatch and
compatibility `verifyPassword` / `confirmWithPassword` entry points.
`password-confirmation-view.js` owns controls, modal lifecycle and feedback. The
same crypto helpers and local password-check algorithm remain in use; there is no
server authentication or identity write in this slice.

Default verification captures the original account/session/key. Custom import
verifiers remain supported independently of the current account password. Preserve
trusted message HTML (callers escape untrusted values), custom confirm labels/classes
and callback(password) behavior. Submit captures the password once before awaiting;
it never rereads a changed input after verification. Enter and click share a pending
lock; a completed callback is never dispatched again, even after rejection.

Cancel, replaced/externally closed modals, changed login/server/storage/key and
optional source guards expire pending callbacks. External modal closure clears
password inputs through a view-owned observer. Session/source expiry leaves Cancel
usable. Verification failures permit explicit retry; confirmed action failure is
reported separately without rerunning that action or closing another modal.
DID regenerate/remove and account export/import callers now supply their source
panel guard. These guards govern confirmation dispatch, not the caller's internal
async operations after dispatch: generation/removal and legacy transfer flows are
not thereby migrated or claimed safe against later session changes.

`CList.state.passwordConfirmation` holds only ID, phase and generic error. Passwords
and verification-key snapshots remain transient, are never logged or stored in
summaries, and are cleared from closed dialog controls. The shared status helper
reports callback failures without replacing a newer modal. Standard button classes
are used while preserving callers' existing confirm-class option.

Fresh checks: **7 focused Node tests passed** with
`node --test tests/password-confirmation.test.cjs`, then
`node --test tests/*.test.cjs` passed **642/642**, no failures or skips. Cases cover
explicit workflow dependencies, current-session verification, false/error retries,
custom import verifier and labels, captured passwords, Enter/click duplicates,
Cancel/replaced/external dialogs, session/server/storage/key/source expiry and
single action dispatch including async failures. App and fixture script paths/
JavaScript syntax were checked separately.

User browser check **pending**:
[Password confirmation](https://localhost:51888/tests/password-confirmation.browser.html).
Expect final **PASS**. Real workflow/controller/view; session storage, derivation,
custom verification, action callbacks and modal shell are mocked. Only synthetic
keys/passwords are used; there are no external requests, actual storage writes or
destructive identity actions. This does not establish real password derivation,
production login, export/import or destructive-operation behavior.
Editor marker: `test 2026-11-20.9`.


User ran `password-confirmation.browser.html` and reported **PASS (21 checks)**:
real workflow/controller/view, default/custom verifier contracts, captured passwords,
Enter/click duplicate guards, Cancel/replaced/external modal rejection, session/
source/key expiry, visible failures/explicit retry, single callback dispatch and
secret-free state. Session storage, derivation, custom verification, actions and
modal shell were mocked; no external requests, real storage writes or destructive
identity actions. This supersedes the pending confirmation browser check above and
completes validation for this small slice, separately from **642/642 Node** results.
Real login, key generation/removal and caller-owned async operations remain outside
this fixture evidence.


## First-time Generate Identity Key — small identity slice

`did-generation-workflow.js` owns explicit first-time key inspection/generation/
encryption and add-if-absent storage. `did-generation.js` captures panel/session/
mode, cross-panel pending locks, accepted storage receipts and read-only recovery.
`did-generation-view.js` owns generation/storage feedback. The Generate Identity
Key button delegates here; confirmed Regenerate Key continues through its separate
legacy function. Key removal, migration and Update DID remain separate.

The first-time path never overwrites an existing stored identity. Existing or
concurrently created keys are inspected/derived and preserved. New keys use the
existing storage facade's `add`, not `put`; AlreadyExists never falls back to an
update. Existing crypto primitives and encrypted record format are unchanged.
Guards are checked after key preparation/generation/encryption and before storage;
accepted adds retain their receipt even if the panel/session later changes.
Client guards cooperate with the storage adapter's add-if-absent contract.

Local mode stores the key without hosted requests. Hosted mode hands the stored
key to the existing publication controller, bound to its exact derived did:key;
a subsequently changed identity cannot be published by that captured generation.
Storage completion and publication completion remain separate. Publication recovery
reuses the same stored key and existing publication receipts/checks; it never
regenerates. Unknown add outcomes offer **Check stored identity**, which only reads
and derives a stored key. Missing storage then offers a separate explicit **Retry
generation**. No automatic key generation/storage retries or identity replacement.
Retained Generate callbacks cannot regenerate after an accepted storage receipt.

`CList.state.identityGeneration` holds only panel ID, phase and error. Private keys
and encryption material remain in transient crypto operations; receipts expose only
didKey/existing. Post-storage failure offers read-only identity refresh while
retaining the stored-key outcome. These guards do not migrate Regenerate Key's
legacy internal lifecycle.

Fresh checks: **24 focused Node tests passed** with
`node --test tests/did-generation.test.cjs tests/did-publication.test.cjs tests/did-identity.test.cjs`,
then `node --test tests/*.test.cjs` passed **650/650**, no failures or skips. Cases
cover local/hosted first-time creation, existing/concurrent key preservation,
encrypted add-only payloads, uncertain storage checks, duplicate/rebuilt panels,
stale session/server/mode/closed panels, post-store failure recovery, explicit
workflow dependencies without DOM and publication of the exact stored identity.
App/fixture script paths and JavaScript syntax were checked separately.

User browser rerun **pending**:
[DID identity and first-time generation](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. Existing cases gain add-only creation, hosted publication
reuse, local-only behavior, storage/publication uncertainty recovery, retained
Generate rejection and stale-session preparation. HTTP/key/storage operations are
mocked; only explicitly mocked add/publication writes are permitted. No external
requests or real writes. Regeneration, removal, migration and real cryptography
are not exercised. Editor marker: `test 2026-11-20.10`.


User reran `did-identity.browser.html` and reported **PASS (48 checks)**, retaining
identity display/proof/publication coverage and adding add-only first-time
generation, storage/publication recovery and private-data exclusion. HTTP including
publication, storage, sessions, key derivation and generation were mocked; no
external requests or real writes. This supersedes the pending generation browser
rerun above and completes validation for this small slice, separately from the
recorded **650/650 Node** result. Regeneration, removal, migration, live services
and real cryptography remain outside this fixture evidence.


## Regenerate Key / confirmed rotation

`did-rotation-workflow.js`, `did-rotation.js` and `did-rotation-view.js` replace
the legacy rotation body. Preparation captures the original encrypted key and
public identity before the shared password prompt; Cancel causes no key change.
The confirmed target, login/server/mode/panel and public key are rechecked before
generation and storage. Linked services (including extension fields) and non-key
aliases come from the latest accepted public document; old did:key aliases and
server-owned KVStore service entries are excluded as before. Metadata read failures
stop rather than silently publishing empty metadata. Local rotation has no hosted
requests. Existing crypto and encrypted key formats remain unchanged.

Replacement storage and publication have separate outcomes. Session-scoped,
in-memory plans retain encrypted replacement snapshots and receipts across panel
rebuilds; no new persistent receipt format is introduced. Unknown storage offers a
read-only check; an accepted replacement offers separate Continue publication.
Unknown publication is checked without replay; continuing publication reuses the
stored replacement, never another generated key. A conflict offers explicit
identity refresh. Successful rotation expires the old action; a subsequent rotation
requires fresh preparation/password confirmation. Shared publication transport
retains HTTP acceptance before response parsing; account/collaboration refresh
failures cannot repeat rotation/publication. No automatic retries or key rollback.
Client checks are cooperative: the storage update API is not compare-and-swap.

Rotation invalidates pending identity reads/proofs. Proof also rechecks its stored
key after verification, rejecting a key changed by another panel. Password
confirmation now returns an owned isOpen/cancel handle and supports a one-time
onCancel notification; existing callers remain compatible. Confirmation guards
govern dispatch; operation guards still govern each asynchronous write boundary.
Private keys stay in crypto operations; ciphertext/plans remain transient and do
not enter `CList.state.identityRotation`, which holds only panel ID/phase/error.

Fresh checks: **40 focused Node tests passed** with
`node --test tests/did-rotation.test.cjs tests/password-confirmation.test.cjs tests/did-publication.test.cjs tests/did-identity.test.cjs tests/did-proof.test.cjs`,
then `node --test tests/*.test.cjs` passed **660/660**, no failures or skips. Coverage
includes confirmation/Cancel, changed targets, metadata preservation, local mode,
partial/uncertain writes, explicit continuation, rebuilt-panel receipts, duplicate/
stale actions, source/session changes and old-key proof rejection. App/fixture
script paths and JavaScript syntax were checked separately.

User browser rerun **pending**:
[DID identity and rotation](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. The existing real-panel fixture now also runs the real
password dialog with a mocked verifier/modal shell and mocked rotation key/storage/
publication operations. It checks cancellation, confirmed targets, metadata,
local mode, storage/publication recovery, retained actions and stale-session writes.
No external requests or real writes; removal/migration and real crypto/authentication
are not exercised. Editor marker: `test 2026-11-20.11`.


User reran `did-identity.browser.html` and reported **PASS (62 checks)**, retaining
identity display/proof/publication/generation coverage and adding confirmed key
rotation, preserved metadata, partial-rotation recovery and private-data exclusion.
HTTP including publication, storage, sessions, key derivation, regeneration and
password verification were mocked; no external requests or real writes. This
supersedes the pending rotation browser rerun above and completes validation for
this small slice, separately from **660/660 Node** results. Removal, migration,
live authentication/services and real cryptography remain outside this evidence.


## Remove DID — confirmed two-part removal

`did-removal-workflow.js`, `did-removal.js` and `did-removal-view.js` replace the
legacy removal body. Preparation captures the original encrypted-key value and
public identity before password confirmation; Cancel performs no delete. Changed
key/public identity/session/panel targets expire the action. Local mode removes
only the stored key and makes no hosted request.

Stored-key and public-document removal have separate, monotonic accepted/absence
receipts. A failed key deletion may still allow the captured public document to be
removed, preserving the former behavior, but completion is never reported until
both steps are acknowledged/confirmed absent. Partial/unknown outcomes offer
**Check removal** (read-only), then a separate **Retry remaining removal** for
unfinished steps. Accepted steps are not replayed. DELETE 404 needs a fresh public
read confirming absence; a missing delete endpoint alone is not success. KV read
errors are not interpreted as an absent private key. Target conflicts offer explicit
identity refresh and fresh confirmation rather than deleting another identity.

Transient session-owned plans survive panel rebuilds. Accepted old completions do
not drive the new panel; explicit checks reconcile receipts. Completion clears
obsolete rotation recovery plans and rebuilds fresh DID controls, enabling future
first-time generation without old receipts. A controls-refresh failure remains an
accepted-removal outcome and offers read-only recovery, never another delete.
No automatic retries, key restoration or actual tool-driven removal was performed.

Migrated generation/publication/rotation/removal coordinate mutation lifetimes;
first-time generation may delegate its expected key to publication. Legacy Update
DID and migration Run dispatch are guarded while another mutation is active and
hold a compatibility guard until their awaited action settles. Their internals
remain legacy and are not claimed fully captured/stale-safe by this wrapper.
Deletion invalidates pending proof/read feedback. The checks are cooperative client
guards, not cross-client/server atomic transactions.

`CList.state.identityRemoval` holds panel ID/phase/error only. Encrypted target
snapshots, public fingerprints and step receipts stay transient. Existing key/DID
record formats are unchanged. No plaintext private keys are needed for removal.

Fresh checks: **40 focused Node tests passed** with
`node --test tests/did-removal.test.cjs tests/did-generation.test.cjs tests/did-publication.test.cjs tests/did-rotation.test.cjs tests/did-identity.test.cjs`,
then `node --test tests/*.test.cjs` passed **669/669**, no failures or skips. Coverage
includes confirmation/Cancel, local/hosted removal, target changes, partial key
failure, uncertain/public DELETE outcomes, fresh-read validation of 404, exact
remaining-step retry, rebuilt panels, mutation coordination and accepted removal
with a failed UI refresh. App/fixture script paths and syntax were checked separately.

User browser rerun **pending**:
[DID identity and removal](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. The existing real-panel/dialog fixture now includes mocked
removal, Cancel, partial/unknown recovery without replay, fresh controls after
completion, local mode and changed targets. All key/HTTP deletions are mocked;
no external requests or real writes. Migration, live authentication/storage and
real cryptography are not exercised. Editor marker: `test 2026-11-20.12`.


User reran `did-identity.browser.html` and reported **PASS (75 checks)**, retaining
identity display/proof/publication/generation/rotation coverage and adding confirmed
and partial removal with private-data exclusion. HTTP including publication and
removal, storage, sessions, key derivation, regeneration and password verification
were mocked; no external requests or real writes. This supersedes the pending
removal browser rerun above and completes validation for this slice, separately
from **669/669 Node** results. Migration, live authentication/storage/services and
real cryptography remain outside this fixture evidence.


## Update DID and public-account selection

`did-update-workflow.js`, `did-update.js` and `did-update-view.js` replace the legacy
Update DID body. Public choices live in controller-owned selection with a safe
`CList.state.identitySelection` projection; checkbox changes use captured keys and
expire when rows rebuild. Checked/data-key DOM tampering cannot choose targets.
Selections survive account-list refresh; source ciphertext versions remain transient.

Captured choices preserve account credentials/extensions while changing only public
flags. Account versions, identity key, page catalog and public DID are rechecked
before writes. Managed service extensions, unmapped public links, non-managed aliases
and catalog endpoints are preserved; unchecked managed Bluesky aliases are removed.
The UI explains that other public links are retained. Malformed/unreadable source
metadata fails visibly before publication. These are client checks, not server CAS.

Per-account visibility receipts and DID publication acceptance are independent.
Partial flag saves remain visible even after publication succeeds. Check update is
read-only; explicit Retry remaining update skips accepted steps. Changed drafts or
reopened panels cannot write the old choices without refreshing/start of a fresh
update. Unknown publication is reconciled without replaying flags/PUT. Newer public
metadata cannot be overwritten by retrying an unaccepted old plan. Accepted/newer
metadata is preserved, with a visible notice when applicable. Fresh unchanged choices
cause no writes. Migrated mutation coordination now includes Update DID; only
migration Run remains behind the compatibility dispatch wrapper.

Fresh checks: **15 focused Node tests passed** with
`node --test tests/did-update.test.cjs tests/did-identity.test.cjs`, then
`node --test tests/*.test.cjs` passed **677/677**, no failures or skips. Cases cover
state-owned/tampered selection, metadata/credential/catalog preservation, stale row
callbacks, partial and lost-response recovery, source/draft/session/panel changes,
duplicate dispatch and explicit workflow dependencies. App/fixture script paths and
JavaScript syntax passed separately.

User browser rerun **pending**:
[DID identity and Update DID](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. The extended real-panel fixture adds state-owned choices,
credential/service/catalog preservation, managed aliases, partial visibility saves,
remaining-step retry and uncertain publication reconciliation. HTTP, storage,
sessions and crypto remain mocked; no external requests or real writes. Migration
is not exercised. Editor marker: `test 2026-11-20.13`.


User reran `did-identity.browser.html` and reported **PASS (85 checks)**, retaining
prior identity coverage and adding state-owned public choices, captured Update DID,
partial-update recovery and private-data exclusion. HTTP including publication,
storage, sessions, key derivation and identity operations were mocked; no external
requests or real writes. This supersedes the pending Update DID browser rerun above
and completes validation for this slice, separately from **677/677 Node** results.
Migration, live authentication/storage/services and real cryptography remain
outside this fixture evidence.


### Migration preparation and preview

`node --test tests/migration-preparation.test.cjs tests/did-identity.test.cjs`
checks real preparation workflow/controller/view plus existing DID-panel mounting.
Eight preparation tests cover detached local/hosted snapshots, conflict/DID counts,
secret-free state, invalid targets/records, captured inputs, duplicate/cancel/panel
lifetimes, accepted/uncertain registration receipts, explicit retry, state-owned
overwrite consent and one-use snapshot-revalidated handoff. Auth/register/storage,
crypto and execution are mocked; no external requests or actual writes.
`migration-preparation.browser.html` is the dedicated user handoff using real DOM
and extracted modules, with fixture shell/execution. `did-identity.browser.html`
loads the new scripts through its existing panel. User reported PASS for both
fixtures (25 preparation checks, 85 DID checks), with a migration-page display
issue subsequently clarified as plain text. The preparation fixture layout/status
presentation adjustment was visually confirmed by the user. Neither fixture exercises copy/link execution/recovery, live
credentials or real cryptography. A registration checkbox intentionally creates
a destination account during normal-app Preview; the UI explicitly says so.

### Migration execution and recovery

`node --test tests/migration-execution.test.cjs tests/migration-preparation.test.cjs tests/did-identity.test.cjs`
passes 26 tests (11 execution cases). `tests/helpers/migration-execution-fixture.js`
is shared by the execution Node test and `migration-execution.browser.html`.
It runs real execution workflow/controller/view, public identity capture/linking,
shared identity coordination and one-shot publication transport. The hosted success
case also uses real preparation/controller/view; other cases mock the approved
handoff, and the panel shell is a fixture. Accounts, HTTP including writes, KV data
and crypto are mocked; no real external requests or writes.

Coverage includes direct update of approved existing records, no add-409 overwrite
fallback, source and unrelated destination retention, metadata merging, per-step
receipts, partial/lost-reply copies and publications, read-only reconciliation,
explicit remaining-step retries, reusing generated ciphertext, stale source/session
and panel ownership, duplicate/expired callbacks and late accepted writes across
panel rebuilds. The user reported browser PASS: 35 checks, with all external
effects mocked. This is not proof of live
migration, real encryption, atomic concurrency or durable recovery across tab reload,
new source login or expired destination authorization. Existing DID mounting still
runs in the focused integration Node fixture; its prior browser result was 85 checks.


### Login/register panel and account-server selection

`node --test tests/auth-panel.test.cjs` has 9 tests. Seven shared cases in
`tests/helpers/auth-panel-fixture.js` also drive `auth-panel.browser.html` using
real state/controller/view and the application modal shell. Cases cover validation,
state-owned mode/draft server, private captured input, safe labels, password reset,
Local selection, Cancel, same-server behavior, preference persistence failure versus
accepted selection/refresh failure, duplicate/pending/rebuilt/expired guards and
post-login feedback. Two Node cases additionally extract real `submitAuthModal`
and mock its credentials/session/account-setup dependencies to check captured
registration order, duplicate suppression and accepted-login setup failure.
No real auth, registration, preference writes or external requests are made.
The user reported browser PASS: 21 checks, with the stated effects mocked.
Existing credential helpers still own
transport, session installation and seeding; their internal effects and registration
recovery are not proved guarded/cancellable by this fixture.

### Credential verification and session installation

`node --test tests/auth-credentials.test.cjs tests/auth-panel.test.cjs` passes 19 tests.
Nine credential cases in `tests/helpers/auth-credentials-fixture.js` drive both Node
and `auth-credentials.browser.html` (user-reported PASS: 27 checks). They use real
credential/session data workflows, compatibility helpers and form controller/view
with the application shell. Hosted/Local auth, derivation/export, cookies and
sessionStorage are mocked; no actual network/storage writes or real cryptography.
Coverage includes captured routing/Local adapter, username/hash-only requests,
matching username/token/future-expiry validation, registration acceptance surviving
login failure/rebuilt panels, uncertain creation/login-check/explicit retry, late
creation acceptance, stale server/session rejection before install, token-last
saving and readback, key/partial/silent-cookie rollback and incomplete restoration,
private presentation state, concurrent direct registration and unchanged helper
contracts. The form bridge tests mock the combined credential entry point and keep
registration/login/setup order assertions. Post-login setup/seeding, remote session
revocation, reload-persistent receipts and real browser storage failure modes are
outside the mocked evidence. Prior form-only browser PASS: 21 checks.

### Post-login account setup and seeding

`node --test tests/post-login.test.cjs tests/auth-panel.test.cjs tests/public-feed-accounts.test.cjs`
passes 22 tests, including nine setup cases shared with `post-login.browser.html`
through `helpers/post-login-fixture.js`. Real setup workflow/controller/view,
Collab/Annotations/CListBin descriptors and public discovery run with accepted
login/session, HTTP, KV/crypto, account loading, reader and modal shell mocked.
No external requests or actual writes. The user reported browser PASS: 22 checks.
Cases cover all seeds before one refresh, registration-only subscriptions, Local
exclusions, existing account data, partial discovery, retained add/registration
receipts, read-only refresh/check, targeted unknown-registration retry, expired
modal/source/panel ownership and preserved reader navigation/default targets.
The former public-subscription test that matched legacy inline source has been
replaced by captured-descriptor behavior; real registration/login gating and
refresh ordering are asserted in the shared setup cases. Normal-app startup,
logout, live service registrations, real encryption and durable reload recovery
remain outside these fixtures.

### Logout and session restoration

`node --test tests/session-lifecycle.test.cjs tests/auth-panel.test.cjs tests/auth-credentials.test.cjs`
passes 28 tests. Nine lifecycle cases in `helpers/session-lifecycle-fixture.js`
also drive `session-lifecycle.browser.html` (user-reported PASS: 24 checks), using real
workflow/controller/view with cookie/tab storage, key import, account loading,
identity widgets, modal shell, timers and reload mocked. No live calls, actual
writes or reload. An additional Node credential case verifies that a logout epoch
rejects pending direct login installation even when source cookies were empty.
The existing DID fixture mocks startup restoration because its scope is the DID
panel; its earlier browser result does not establish lifecycle coverage.

Cases cover hosted/Local read-only restore, invalid/missing/expired inputs,
import versus account-read failure/retry, superseding reads and captured delayed
callbacks, reader navigation, token-first cleanup and duplicate suppression,
preserved unrelated keys/preferences, failed deletion, expired retry, partial
cleanup, one-time notices and reload-only retry. Existing account-loader source
extraction was updated without changing its behavioral assertions (7/7 passed).
Actual browser cookie policy, cross-tab event delivery, full application reload,
remote revocation and real cryptography remain outside the mocked evidence.

Final lifecycle regression evidence: full Node suite 733/733, zero failures/skips.

### Administrative settings

`node --test tests/admin-settings.test.cjs` passes 10 tests. The shared
`helpers/admin-settings-fixture.js` also drives `admin-settings.browser.html`
(user-reported PASS: 25 checks). Real workflow/controller/view/app metadata run with
HTTP, credentials, Local mode and modal/navigation mocked; no external requests
or actual settings writes. Coverage includes captured app/session headers and
LocalRSS-only issuing URL, dynamic KVStore selection, desktop/mobile expired
picker callbacks, safe schema/Help text, hidden secrets, changed-only Save,
blank-sensitive omission, newer text/secret drafts, immediate one-key boolean
saves, duplicate/rebuilt/stale controls, definite rejection, HTTP acceptance with
missing body, uncertain writes and read-only check/explicit reviewed save. Local
authorization and malformed schemas fail closed. Actual server authorization,
server-side races, reload-persistent recovery, live schemas and full application
navigation are outside the mocked evidence. Full Node regression: 743/743.

### Pane persistence and layout commands

`node --test tests/panes.test.cjs` passes 10 tests. Nine cases shared through
`helpers/panes-fixture.js` drive `panes.browser.html` (user-reported PASS: 23 checks).
The real state/controller/view uses DOM nodes while preference storage,
geometry, viewport/event delivery and feature invalidators are mocked. A further
Node case loads the real initial `interface.js` bridge, runs its boot callback,
checks no restore write, verifies public helpers and preserves annotation/collab
aliases. No external requests or actual preference writes.

Coverage includes legacy serialized flex grows, tiny-value round trips, two
profiles, safe defaults/malformed reads, canonical state independent of styles,
editor-node preservation, snap thresholds, clamped drag and one mouseup save,
changed source/profile cancellation, mobile layout commands, transition/disposal
guards and storage failures. Actual browser geometry/transition event delivery,
full application panes, keyboard and swipe interpretation remain unverified by
these mocks. Full Node regression: 753/753, zero failures/skips.

### Keyboard and swipe navigation

`node --test tests/navigation.test.cjs` passes 11 tests. Ten cases shared through
`helpers/navigation-fixture.js` drive `navigation.browser.html` (user-reported
PASS: 41 checks). Real navigation state/controller/view uses DOM rows while events,
selection, scrolling, reader/session/pane state and annotation editor APIs are
mocked. The additional Node case runs real annotation helper code to check captured
selection and superseded editor-switch rejection. No external requests or writes.

Coverage includes J/K/X bounds/repeats/expanded rows; editing, composition, modifier
and modal suppression; earlier-page selection and shared row expiry; double-click
controls; captured Alt+A and duplicate/stale/failure cleanup; one-action horizontal
and vertical gestures, diagonals, desktop restrictions, multitouch/cancel and
source/reader/pane/selection expiry; mobile reader choices and disposed callbacks.
Native gesture/scroll delivery, actual editor mounting and full application
integration are outside these mocks. Full Node regression: 764/764, zero
failures/skips. Editor marker: `2026-11-20.22`.

### Shared reader action menu

`node --test tests/action-menu.test.cjs` passes 6 tests, sharing
`helpers/action-menu-fixture.js` with `action-menu.browser.html` (user-reported
PASS: 22 checks). Real shared controller/view and reader-menu bridge use literal labels,
captured command definitions and callbacks. Tests cover selected/disabled/missing
commands, arrow/Home/End movement and modified-key exclusion, busy and pending
duplicates, synchronous/asynchronous errors and explicit retry, detached/disposed
callbacks and late errors, definition snapshots, Translate and reader reset/empty
menus. Callbacks, reader state, translation, events and focus recording are mocked;
no external requests or writes. Full reader/service integration, native keyboard
delivery and pop-out/Back/Close/focus-restoration shells are not exercised.

Existing reader-boundary, reader-row-context, LocalRSS and search-provider browser
pages now load the shared menu dependencies before reader-view.js; their earlier
reported PASS results are historical, not fresh checks of this integration.
The full Node suite passed 770/770, zero failures/skips. Script paths/order,
JavaScript syntax and LF/diff checks passed. The user reported browser PASS:
22 checks, with the stated dependencies mocked and no external requests or writes.

### Reader menu pop-out shell

`menu-shell.test.cjs` has 7 cases shared through `helpers/menu-shell-fixture.js`
with `menu-shell.browser.html` (user-reported PASS: 26 checks). Run it with
`node --test tests/menu-shell.test.cjs tests/action-menu.test.cjs`.
Real shell controller/view, action menu, reader bridge and app stacked-modal code
exercise same-node/input preservation, exact original placement, Back/Close/Escape,
Tab boundaries/focus return, old presentation callbacks, replaced/external dialogs,
disposal without focus theft, existing-dialog failure/retry, pending command locks
across surfaces, reader rebuild and reset. Service commands, reader state,
translation, keyboard delivery and mutation notifications are mocked; browser
fixture focus/DOM movement use real browser APIs. No external requests or writes.
Full app layout, native input delivery and live services remain unverified.

Reader browser fixtures and the shared action-menu page now load menu-shell-view.js
and menu-shell.js before reader-view.js. Their previous user-reported passes
remain historical; the new pop-out page provides the focused browser handoff.
Focused shell/shared-menu run passed 13/13; full Node suite passed 777/777,
zero failures/skips. Syntax, inline scripts, local script paths/order and LF/diff
checks passed. The user reported browser PASS: 26 checks, with the stated
dependencies mocked and no external requests or writes.

### LocalRSS Options shared pop-out

`localrss-options-shell.test.cjs` has 7 cases shared through
`helpers/localrss-options-shell-fixture.js` with
`localrss-options-shell.browser.html` (user-reported PASS: 21 checks). The real Options
controller/view, shared shell and app modal retain the same root/input fields,
statistics and pending Mark all lock across surfaces. Cases cover captured
database/headers, Back/focus return, close/replaced/session guards, database
switching and existing-dialog error/retry. Browser checks use real DOM/focus and
the app overlay CSS; Node uses `helpers/menu-shell-dom.cjs`. Transport,
reader/account/session APIs, confirmation, feed/import sections, mutation
notifications and error presentation are mocked; no external requests or writes.
Live services, full app layout and native input delivery are not verified.

Focused command: `node --test tests/localrss-options-shell.test.cjs tests/menu-shell.test.cjs tests/localrss-reader.test.cjs tests/action-menu.test.cjs`.
Passed 89/89. Existing Options test mocks now describe connected roots and load the
shared-shell dependencies; original behavioral assertions remain intact. Shared
shell browser pages load the updated view; earlier PASS results are historical.
Full Node suite passed 784/784, zero failures/skips. Syntax, inline scripts,
script/stylesheet paths and script order, LF and diff checks passed; browser
validation: user-reported PASS, 21 checks, with the stated dependencies mocked
and no external requests or writes.

### P2P chat session lifecycle

`node --test tests/p2p-session.test.cjs` passes 10 cases, shared through
`helpers/p2p-session-fixture.js` with `p2p-session.browser.html` (user-reported PASS: 27 checks).
Real session controller/view and compatibility bridge run; selected cases also run
the real guarded DID installation, signed-send, incoming packet verification and
heartbeat helpers. PeerJS emitters/channels, HTTP, crypto, session values, timers,
message rendering and discussion effects are mocked; no external requests/writes.
Node uses the existing small DOM helper; browser controls use real DOM/synthetic
events. Cases cover one initialization/retry, hidden panel retention, captured
Send/Enter/Shift/composition controls, duplicate pending/open/reconnect callbacks,
same-ID inbound replacement, close/disposal/resource cleanup, source/view expiry,
credential-free summaries and stale asynchronous completions/heartbeat timers.
Live WebRTC, real crypto/key storage, native input, full app, discussion advertise/
end/directory, popup/share and collaboration-card workflows remain unverified.
Full Node suite passed 794/794, zero failures/skips; syntax, inline scripts,
local script paths/order and LF/diff checks passed. The user reported browser
PASS: 27 checks, with the stated dependencies mocked and no external requests or writes.

### Discussion directory and Join controls

`p2p-discussions.test.cjs` shares 8 cases through
`helpers/p2p-discussions-fixture.js` with `p2p-discussions.browser.html` (user-reported
PASS: 30 checks). Run `node --test tests/p2p-discussions.test.cjs tests/p2p-session.test.cjs`
(18/18 passed). Real captured GET/normalization, controller/view, compatibility
wrapper and current-session bridge run. HTTP, session values, Peer dispatch and
the shared error helper are mocked; no external requests or writes. Browser rows
use real DOM with captured callback invocation; Node uses the existing DOM helper.
Cases cover safe detached labels/targets, captured credentials/endpoint, abort and
out-of-order results, service/source/list expiry, login/empty/error/retry, malformed
JSON/records, duplicate pending/accepted peers, visible Join failure/explicit retry,
stale callbacks/completions, unavailable sessions and existing-channel reuse.
Live directory/WebRTC, native input, full app and Create/Leave are not exercised.
Full Node suite passed 802/802, zero failures/skips. Syntax, inline scripts,
local script paths/order and LF/diff checks passed. The user reported browser
PASS: 30 checks, with the stated dependencies mocked and no external requests or writes.

### Discussion Create/Leave receipts and recovery

`p2p-discussion-actions.test.cjs` shares 11 cases via
`helpers/discussion-actions-fixture.js` with `p2p-discussion-actions.browser.html`
(user-reported PASS: 32 checks). Real workflow/controller/view, compatibility entry points
and effects bridge cover captured POST/DELETE payloads, body-independent HTTP
acceptance, validation, pending/rebuilt/stale controls, newer drafts, safe state,
4xx rejection, lost/5xx uncertainty, read-only check and explicit original retry,
accepted-write/local-only recovery, changed conversations/sources, partial close/
refresh failure, one notice, deterministic layout and uncertain Leave heartbeat
pause. HTTP, Peer sessions/channels, cookies, heartbeat, notices and directory
refresh are mocked; no external requests or writes. Browser controls use real
DOM; Node uses the existing helper. Session checks also cover captured heartbeat
endpoint/token and service expiry. Earlier browser passes remain historical.

`node --test tests/p2p-discussion-actions.test.cjs tests/p2p-discussions.test.cjs tests/p2p-session.test.cjs`
passed 29/29. Full Node: 813/813, zero failures/skips. Live service/WebRTC, real
crypto and full app are not verified; directory review cannot prove mutation or
visibility. The user reported browser PASS: 32 checks, with the stated dependencies
mocked and no external requests or writes.

### Chat popup communication

`p2p-popup.test.cjs` has 9 cases shared via `helpers/p2p-popup-fixture.js` with
`p2p-popup.browser.html` (user-reported PASS: 25 checks). Real main/client controllers,
popup view and legacy entry/relay bridge run. Broadcast delivery, windows, session
ownership, sends/collaboration and timers are mocked. DOM controls use synthetic
events. No external requests or writes. Coverage includes channel isolation,
ready/focus reuse, credential-free state, pending/completed duplicate IDs, draft
preservation, relay/title reset, collaboration dispatch, source expiry, popup
reload client identity, old close packets/timers, blocked/direct popup URLs,
keyboard/IME and visible action/channel failures, plus the real compatibility
forwarder and owner close. Existing card rendering remains in the view; card/
collaboration workflow completion, live WebRTC, actual channel/window policy and
full app integration are not verified. Acknowledgements do not prove delivery.

Run `node --test tests/p2p-popup.test.cjs tests/p2p-session.test.cjs`.
Passed 19/19; full Node suite passed 822/822, zero failures/skips. Syntax, inline
scripts, local script paths/order and LF/diff checks passed. The user reported
browser PASS: 25 checks, with channels, windows, sessions, actions and timers
mocked; no external requests or writes.

### Main share/invite card controls

`p2p-cards.test.cjs` shares 8 cases via `helpers/p2p-cards-fixture.js` with
`p2p-cards.browser.html` (user-reported PASS: 24 checks). Real card controller/view
and compatibility wrappers cover literal detached fields, exact URL/reference
metadata, HTML escaping, safe link schemes/popup projections, collection/invite
extensions and anchors, per-card duplicate locks, detached/source/editor guards,
visible error/explicit retry, relay failure and bound editor API dispatch.
Session ownership, editor/reference, import, collaboration, navigation, popup
relay and the shared error helper are mocked; no external requests or writes.
Node uses the existing DOM helper; browser rows invoke captured callbacks.
Legacy API internals/mounting, same-editor newer-draft protection, full app/live
services and outgoing share preparation/broadcast are not exercised.

`node --test tests/p2p-cards.test.cjs` passed 8/8. The user reported browser PASS:
24 checks, with the stated dependencies mocked and no external requests or writes.

Full Node suite passed 830/830, zero failures/skips; syntax, inline scripts,
local script paths/order and LF/diff checks passed.

### Outgoing Share preparation and broadcast

`p2p-share.test.cjs` shares 8 cases via `helpers/p2p-share-fixture.js` with
`p2p-share.browser.html` (user-reported PASS: 28 checks). Real preparation/transport workflow,
outgoing controller/view, legacy wrappers and Create controller run. Peer sends,
sessions, Create transport/presentation and card previews are mocked; no external
requests or writes. DOM sources are real in the browser, simulated in Node.
Coverage includes exact captured metadata/title/excerpt limits, one waiting
selection, duplicate/readiness/source/session/row/discussion guards, Create
receipt gating/explicit recovery, preserved form drafts, direct collection/
annotation extensions and protected protocol fields, same-ID channel replacement,
partial/uncertain send feedback without retry, preview-failure separation, and
the strict synchronous collaboration boolean. Local acceptance is not delivery.

`node --test tests/p2p-share.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-session.test.cjs`
passed 29/29. Live PeerJS/delivery, full Create/editor integration and real
cryptography are not exercised. The user reported browser PASS: 28 checks,
with Peer channels, sessions, Create transport/presentation and previews mocked;
no external requests or writes.

Full Node suite passed 838/838, zero failures/skips. Syntax, inline scripts,
local script paths/order and LF/diff checks passed.

### Ordinary chat message processing/view

`p2p-messages.test.cjs` shares 8 cases via `helpers/p2p-messages-fixture.js` with
`p2p-messages.browser.html` (user-reported PASS: 21 checks). Real preparation/controller/view,
shared one-pass broadcast and legacy message wrappers run. Sessions/resources,
transport, crypto, decoration, popup relay and the error helper are mocked; no
external requests or writes. Node mocks HTML sanitization; browser uses the real
DOMParser sanitizer with real DOM rendering. Cases cover detached IDs/extensions/
sender data, concurrent dedup before verification, legacy generated IDs, true/
false/unknown verification, captured recipients and stale origin/session/DOM
rejection, literal/escaped labels, browser unsafe HTML/URL removal and preserved
allowed formatting, partial sends, relay failure and compatibility dispatch.
Real crypto/key storage, peer-control packets, WebRTC and full app are unverified.

Run `node --test tests/p2p-messages.test.cjs tests/p2p-session.test.cjs` (18/18).
The existing session fixture now supplies a transcript node and loads the message
modules while retaining its source/connection/signing/verification assertions.
Full Node suite passed 846/846, zero failures/skips; syntax, inline scripts,
local script paths/order and LF/diff checks passed. Cancelled signed sends reject
to preserve popup drafts. The user reported browser PASS: 21 checks, including
real sanitizer validation, with the stated dependencies mocked and no external requests or writes.

### Peer discovery and identity-control packets

`p2p-control.test.cjs` shares 8 cases via `helpers/p2p-control-fixture.js` with
`p2p-control.browser.html` (user-reported PASS: 29 checks). Real normalization/controller/view,
dispatcher and legacy wrappers run. Sessions/channels, connect, identity sources,
Follow persistence, popup relay and error helper are mocked; no external requests
or writes. DOM join controls are real in browser and simulated in Node. Coverage:
deduplicated discovery/self/existing/origin guards, malformed packets, detached
identity keys and literal/escaped joins, claim clearing and duplicate identity
rows, captured Follow arguments/fourth guard, pending/replacement/session expiry,
safe exact service URLs, explicit absence, inbound/outbound handshakes, public-only
identity replies, visible errors/explicit Follow retry and stale store getters.
The real session registry additionally tests an inherited-object-key peer ID.
Live discovery, verified DID/crypto, persistent Follow and WebRTC are unverified.

Run `node --test tests/p2p-control.test.cjs tests/p2p-session.test.cjs` (18/18).
Full Node suite passed 854/854, zero failures/skips; syntax, inline scripts,
local script paths/order and LF/diff checks passed. The user reported browser
PASS: 29 checks, with the stated dependencies mocked and no external requests or writes.
Syntax, inline scripts, local script paths/order and LF/diff checks passed.

### Chat identity loading and signatures — user-reported browser PASS

Open `https://localhost:51888/tests/p2p-identity.browser.html` and report PASS/FAIL.
Marker: `test 2026-11-21.11`. Real identity read/codec workflows, controller/view
and compatibility wrappers run with HTTP, encrypted storage and crypto helpers
mocked; no external requests or writes. Checks cover captured hosted/Local reads,
key-version/source guards, coalesced loads, visible errors/retry, private-data
exclusion, URL-safe signature compatibility, stale signing/peer-key rejection and
unsigned/unknown fallbacks. The user reported browser PASS: 25 checks, with the
stated dependencies mocked and no external requests or writes. Normal-app/live
crypto checks remain unverified.

`node --test tests/p2p-identity.test.cjs tests/p2p-session.test.cjs` passed 19/19
(9 identity and 10 session cases). The ninth identity case uses the actual shared
Ed25519 helpers with mocked WebCrypto to verify byte/codec contracts; it does not
verify real cryptography. Full Node suite passed 863/863, zero failures/skips.
The session fixture now settles identity reads before measuring heartbeat traffic.

Node: `tests/p2p-identity.test.cjs`; shared fixture: `tests/helpers/p2p-identity-fixture.js`.

### Discussion heartbeat — user-reported browser PASS

Node: `tests/p2p-heartbeat.test.cjs`; shared cases:
`tests/helpers/p2p-heartbeat-fixture.js`; browser: `p2p-heartbeat.browser.html`.
Open `https://localhost:51888/tests/p2p-heartbeat.browser.html` (marker
`test 2026-11-21.12`) and report PASS/FAIL. Real transport/controller/view and
legacy wrappers use mocked HTTP, timers, session/peer values and feedback helpers;
no external requests, actual timers or writes. Covers captured URL/auth/payload,
one-minute deferred scheduling, overlap prevention, late replacement/stop/source
guards, changed discussion/service/peer, 401 notice/stop, visible HTTP/network
failures and periodic recovery. State excludes credentials and target details.
Live services and complete app integration are unverified.

`node --test tests/p2p-heartbeat.test.cjs tests/p2p-session.test.cjs tests/p2p-discussion-actions.test.cjs`
passed 28/28 (7 heartbeat, 10 session, 11 Create/Leave). Full Node suite passed
870/870, zero failures/skips. The user reported browser PASS: 25 checks,
with the stated dependencies mocked and no external requests or writes.

### Start document from chat — user-reported browser PASS

`p2p-collaboration.test.cjs` uses six shared cases from
`helpers/p2p-collaboration-fixture.js`; `p2p-collaboration.browser.html` adds two
actual browser DOM assertions. Open
`https://localhost:51888/tests/p2p-collaboration.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.13`). Preparation/controller/view and legacy wrapper are
real; collaboration API, sessions and feedback are mocked. Transcript structures
are mocked in shared cases. No external requests or writes. Covers last-15 row
ordering, card/blank exclusion, preserved HTML, captured API/discussion/contents,
duplicate pending commands, empty context, stale source/view/discussion/disposal,
visible failures/explicit retry and state privacy. The browser separately tests
real row capture and removal. Existing collaboration creation, delayed insertion,
editor mounting and invitations remain unverified.

`node --test tests/p2p-collaboration.test.cjs tests/p2p-popup.test.cjs tests/p2p-session.test.cjs`
passed 25/25 (6 new, 9 popup, 10 session). Full Node passed 876/876, zero
failures/skips. The user reported browser PASS: 22 checks, with
collaboration/session/feedback APIs mocked and no external requests or writes.
Collaboration editor internals were not exercised.

### Chat Etherpad link formatting — user-reported browser PASS

`p2p-decoration.test.cjs` shares four cases through
`helpers/p2p-decoration-fixture.js` with `p2p-decoration.browser.html`.
Open `https://localhost:51888/tests/p2p-decoration.browser.html` and report
PASS/FAIL (marker `test 2026-11-21.14`). Node covers detached literal metadata,
legacy case-sensitive first quoted/bracketed HTTPS URL/substring rules, unchanged
nonmatching input and wrapper dispatch with rendering stubbed. The browser adds
actual HTML view/message renderer/sanitizer checks: exact query URL, safe link
attributes, literal sender, existing emphasis and escaped/sanitized popup relay.
Session, transport and feedback/relay helpers are mocked; no external requests
or writes and no links opened. Node does not verify actual DOM rendering.

`node --test tests/p2p-decoration.test.cjs tests/p2p-messages.test.cjs tests/p2p-session.test.cjs`
passed 22/22 (4 new, 8 messages, 10 session). Full Node passed 880/880,
zero failures/skips. The user reported browser PASS: 18 checks, with the stated
dependencies mocked, no external requests or writes, and links not opened.
Live Etherpad is not exercised.

### Summarize — user-reported browser PASS

`summarize.test.cjs` shares seven cases via `helpers/summarize-fixture.js` with
`summarize.browser.html`. Open `https://localhost:51888/tests/summarize.browser.html`
and report PASS/FAIL (marker `test 2026-11-21.15`). Real request/controller and
compatibility APIs use mocked view/account/HTTP/reader/editor dependencies.
Cases cover preserved model/prompts/token calculation, captured endpoint/key,
empty/malformed/HTTP/network responses, duplicate and superseded requests, source/
view/disposal/account guards, stale Load controls, explicit retry and state privacy.
The browser adds actual DOM capture/rendering, nested-output exclusion, literal
generated text, output-specific Load IDs and detached button rejection. The
existing shared-row test now uses the real extracted summary view, replacing its
obsolete function-source slice. No external requests or writes; live AI and editor
mounting are not exercised.

`node --test tests/summarize.test.cjs tests/reader-row-context.test.cjs` passed
10/10 (7 new, 3 shared-row). Full Node passed 887/887, zero failures/skips.
The user reported browser PASS: 32 checks, with HTTP/accounts/reader/editor
effects mocked and no external requests or writes. Live AI and editor mounting
were not exercised.

### Translate — user-reported browser PASS

`translate.test.cjs` shares eight cases through `helpers/translate-fixture.js`
with `translate.browser.html`. Open
`https://localhost:51888/tests/translate.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.16`). Real workflow/controller/view and wrappers use
mocked HTTP, preference storage, accounts, reader/session values and deadlines.
Browser form/toggle DOM runs directly; Node uses the existing small DOM helper.
No external requests, real storage writes or real timers. Cases cover captured
encoded keys and detect/HTML payloads, independent rows, read-without-write
restoration, failed preference saves, disabled/missing-key/en/und fallbacks,
source/key/toggle/deadline guards, expired follow-up detection, HTTP/malformed/
network errors, explicit later recovery, form duplicates and newer-input/account/
preference isolation, literal output and public-state privacy.

`node --test tests/translate.test.cjs tests/action-menu.test.cjs tests/mastodon-reader.test.cjs tests/bluesky-reader.test.cjs`
passed 32/32 across Translate, menus, Mastodon and Bluesky. Full Node passed
895/895, zero failures/skips. The user reported browser PASS: 31 checks, with
HTTP/storage/accounts/reader/deadlines mocked and no external requests or real
writes. Live translation and full reader rendering were not exercised.
Adjacent reader tests mock translation.

### ChatGPT template requests — user-reported browser PASS

`chatgpt-requests.test.cjs` shares seven cases from
`helpers/chatgpt-requests-fixture.js` with `chatgpt-requests.browser.html`.
Open `https://localhost:51888/tests/chatgpt-requests.browser.html` and report
PASS/FAIL (marker `test 2026-11-21.17`). Transport/continuation workflow, captured
request controller and wrapper are real. HTTP, account loading/selection and
sessions are mocked; no external requests or writes. Cases cover the preserved
model/prompt/limits, original endpoint/key, exact chunk history and concatenation,
fail-closed loading, session/key/JSON expiry, HTTP/malformed/unexpected-reason/
nonprogressing responses, explicit later recovery, independent histories,
existing schema/loader/fence helper and credential-free pending state. No form,
editor transfer/mounting or live AI coverage is implied.

`node --test tests/chatgpt-requests.test.cjs tests/summarize.test.cjs` passed
14/14 (7 new, 7 summary). Full Node passed 902/902, zero failures/skips.
The user reported browser PASS: 34 checks, with HTTP/accounts/sessions mocked
and no external requests or writes. Generation form, editor loading and live AI
were not exercised; generation form is the next separate slice.

### Template generation form — user-reported browser PASS

`template-form.test.cjs` shares seven cases through
`helpers/template-form-fixture.js` with `template-form.browser.html`. Open
`https://localhost:51888/tests/template-form.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.18`). Real form/controller/view, request workflow and
loader wrapper use mocked HTTP/account/session/editor/navigation dependencies.
Node uses the existing small DOM helper; browser controls/progress are real.
Shared cases explicitly deliver removal notifications; the browser adds actual
MutationObserver cleanup. Cases cover trimmed custom override/format/fence and
MIME record, duplicates, edited choices and expired continuations, Back/null
settlement, explicit retry/draft retention, source/editor/panel expiry, saved
callbacks, shared-loader noninterference and state privacy. No external requests
or writes; live AI and downstream editor transfer/mounting are not exercised.

`node --test tests/template-form.test.cjs tests/chatgpt-requests.test.cjs`
passed 14/14 (7 new, 7 request cases). Full Node passed 909/909, zero
failures/skips. The user reported browser PASS: 21 checks, with
HTTP/accounts/sessions/editor/navigation effects mocked and no external requests
or writes. Live AI and editor mounting were not exercised.

### Collab document browsing — user-reported browser PASS

`collab-documents.test.cjs` shares seven cases through
`helpers/collab-documents-fixture.js` with `collab-documents.browser.html`.
Open `https://localhost:51888/tests/collab-documents.browser.html` and report
PASS/FAIL (marker `test 2026-11-21.19`). Real list requests/controller/view and
browser bridge use mocked HTTP/accounts/sessions/shared account/URL helpers and
opening hook. Browser DOM rows run directly; Node uses the small existing DOM
helper. No external requests or writes. Covers endpoint/header/server capture,
lazy/default accounts, fail-closed account errors, empty/HTTP/malformed/login
feedback and explicit Retry, literal titles/local-name fallback, superseded and
expired requests, duplicate pending opens, saved rows, captured open arguments,
visible open failures/explicit retry and private state. Actual editor initialization,
connection and WebSocket lifecycle are outside this fixture.

`node --test tests/collab-documents.test.cjs tests/editor-controls.test.cjs tests/editor-references.test.cjs`
passed 25/25. Full Node passed 916/916, zero failures/skips. The user reported
browser PASS: 22 checks, with HTTP/accounts/sessions/shared helpers/opening hook
mocked and no external requests or writes. Editor initialization, connection and
live WebSocket lifecycle were not exercised.

### Collab connection preparation — user-reported browser PASS

`collab-preparation.test.cjs` shares seven cases through
`helpers/collab-preparation-fixture.js` with `collab-preparation.browser.html`.
Open `https://localhost:51888/tests/collab-preparation.browser.html` and report
PASS/FAIL (marker `test 2026-11-21.20`). Real preparation uses mocked server lookup,
dependency loading, source/editor identity and state delivery; no external
requests or writes. Cases cover captured credentials/configuration, local and
explicit-server routing, anonymous defaults, failures/recovery, stale lookup/
load targets, local/remote supersession, commit guards and pending-count draining.
The browser fixture does not exercise the full adapter or actual resource classes.

An eighth Node case loads the real `collab.js` initializer closures with narrow
dependency substitutions and fake Editor/Y.Doc/provider/timer APIs. It
verifies stale dependencies cannot destroy existing resources, read-mode/server/
token/store/element constructor values, and local-start supersession of remote
preparation. It does not verify real TipTap, authentication, provider events,
reference/awareness callbacks, teardown correctness or WebSockets.

`node --test tests/collab-preparation.test.cjs tests/collab-documents.test.cjs tests/editor-references.test.cjs`
passed 21/21. Full Node passed 924/924, zero failures/skips. The user reported
browser PASS: 20 checks, with server/dependency/session/editor-target APIs mocked
and no external requests or writes. Full adapter, provider callbacks, teardown
and live WebSockets were not exercised by the browser fixture.

### Collab provider lifecycle — user-reported browser PASS

`collab-lifecycle.test.cjs` shares eight cases through
`helpers/collab-lifecycle-fixture.js` with `collab-lifecycle.browser.html`.
Open `https://localhost:51888/tests/collab-lifecycle.browser.html` and report
PASS/FAIL (marker `test 2026-11-21.21`). Controller/view are real; resource classes,
map/awareness APIs, timers, session values, reference/feedback APIs are mocked.
Browser status/presence DOM is real; Node uses the small DOM helper. Cases cover
captured provider/editor options, synchronous constructor status, expired old
status/auth/ref/presence/timer callbacks, owned observer/timer disposal and single
destruction, hidden-document preservation and visible-only structural reference
merges, session/DOM expiry, local replacement of remote resources, partial editor
construction failure, cleanup continuation after destroy errors, idempotence,
literal presence/color validation, explicit chrome rebinding and corrupt-ref
feedback. No external requests or writes; live TipTap/Yjs/authentication/provider
reconnect behavior and WebSockets are not exercised.

`node --test tests/collab-lifecycle.test.cjs tests/collab-preparation.test.cjs tests/editor-references.test.cjs`
passed 22/22. Full Node passed 932/932, zero failures/skips. The preparation Node
integration test still runs real Collab initializers with dependency and
resource fakes; it now uses lifecycle-created resources rather than seeded old
aliases and asserts local startup clears the old document identity. The user
reported browser PASS: 22 checks, with Editor/provider/Yjs/timers/session/
reference/feedback APIs mocked and no external requests or writes. Live
collaboration was not exercised.

### Collab formatting toolbar — user-reported browser PASS

`collab-format.test.cjs` shares seven cases through
`helpers/collab-format-fixture.js` with `collab-format.browser.html`. Open
`https://localhost:51888/tests/collab-format.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.22`). Real definitions/controller/view use mocked TipTap
chains/events, ownership and feedback APIs. Browser buttons and active/pressed/
disabled presentation are real; Node uses the small DOM helper. Cases cover all
eight exact chains, captured editor routing, read-only callback guards, expired
owners, rebuilt controls, listener removal/counts, synchronous reentrant dispatch,
command/query failure recovery, failed-detach callback isolation and state privacy.
No external requests or writes; real TipTap and live collaboration are untested.

`node --test tests/collab-format.test.cjs tests/collab-lifecycle.test.cjs tests/collab-preparation.test.cjs`
passed 23/23 (7 new, 8 lifecycle, 8 preparation). Full Node passed 939/939,
zero failures/skips. The preparation integration case uses real formatting
controller/view and fake editor methods, with read-only disabled-state assertions.
The user reported browser PASS: 18 checks, with TipTap/session/editor/feedback
APIs mocked and no external requests or writes. Actual TipTap formatting and
live collaboration were not exercised.

### Collab duplicate-title controls — user-reported browser PASS

`collab-title.test.cjs` shares eight cases through
`helpers/collab-title-fixture.js` with `collab-title.browser.html`. Open
`https://localhost:51888/tests/collab-title.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.23`). Real requests/controller/view use mocked identity
expansion, HTTP/server resolution, session/editor identity, timers and opening/
Enter/paste hooks. Browser warning/title DOM is real; Node uses the small DOM
helper. Covers 500ms debounce, captured server/auth/path, blank/current/404 and
permission-error paths, explicit Retry, old expansion/candidate/timer rejection,
source/editor/panel guards, duplicate opening, newer input and guarded commit,
state-owned Enter, existing connect fallback, queued stale paste, title mirroring,
listener cleanup and public-state privacy. No external requests or writes; real
services, downstream editor connections and body-draft recovery are not covered.

`node --test tests/collab-title.test.cjs tests/collab-preparation.test.cjs tests/collab-format.test.cjs`
passed 23/23 (8 new, 8 preparation, 7 formatting). Full Node passed 947/947,
zero failures/skips. The preparation integration test additionally exercises the
real default title adapter and captured-auth check/open/normalize path with
identity/HTTP/editor fakes; its shared cases now verify optional caller expiry.
The user reported browser PASS: 26 checks, with identity/HTTP/server/session/
editor/timer/opening APIs mocked and no external requests or writes. Live
services and editor connections were not exercised.

### Collab Share panel — user-reported browser PASS

`collab-share.test.cjs` shares eight cases through
`helpers/collab-share-fixture.js` with `collab-share.browser.html`. Open
`https://localhost:51888/tests/collab-share.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.24`). Real transport/controller/view use mocked HTTP,
sessions/documents/chat, clipboard, composer and modal shell. Browser DOM controls
are real; Node uses the small DOM helper. Covers captured metadata/PATCH headers,
literal title/link DOM, known/unknown settings, changed-only/duplicate writes,
accepted/no-body/rejected/uncertain outcomes, explicit GET recovery, rebuilt-panel
locks, stale reads/writes/actions, captured public invite/Post handoff and state
privacy. No external requests, actual clipboard operations or real settings writes.
Composer internals, live authorization and editor/provider operations are excluded.

A ninth Node case runs the actual shared clipboard helper with mocked clipboard
promises, checking stale success/failure suppression and unchanged default feedback.
The preparation file's real Collab adapter case also exercises captured-auth PATCH
and Copy/Chat actions with HTTP/clipboard/chat effects mocked; it does not run the
composer. It also verifies direct share helpers reject an expired connection before
capturing new credentials. The free-variable token fix is checked through actual wiring.

`node --test tests/collab-share.test.cjs tests/collab-preparation.test.cjs tests/collab-title.test.cjs`
passed 25/25 (9 sharing/helper, 8 preparation, 8 title). Full Node passed 956/956,
zero failures/skips. The user reported browser PASS: 27 checks, with
HTTP/session/document/chat/clipboard/composer/modal APIs mocked and no external
requests or real writes. Composer, live authorization and editor/provider
operations were not exercised.


### Collab Post composer

Open `https://localhost:51888/tests/collab-composer.browser.html` (marker
`2026-11-21.25`) and report PASS/FAIL. The real composer/controller/view and
temporary handler exercise safe fallback/rich seeds, delayed initialization,
owned cleanup, retry/draft preservation, duplicate/stale publication completion
and Cancel/newer-editor restoration. TinyMCE, sessions, publishing, timers and
feedback are mocked; no external requests or writes. Real TinyMCE, live
publication and collaboration are not exercised.

`node --test tests/collab-composer.test.cjs tests/publishing-controller.test.cjs tests/collab-preparation.test.cjs`
passed 26/26 (8 composer, 10 publishing controller, 8 preparation). Full Node
passed 966/966 with zero failures/skips. The real Collab adapter preparation case
also exercises composer opening, temporary handler content and Cancel restoration.
User reported browser PASS: 21 checks, with the mocks and limitations above.


### Collab links and invites

Open `https://localhost:51888/tests/collab-opening.browser.html` (marker
`2026-11-21.26`) and report PASS/FAIL. Real opening normalization/controller/view
exercise captured public input, namespace/mode/server validation, literal title
metadata, duplicate/superseded requests, session/editor/surface/disposal guards,
Cancel and visible failure/explicit retry. Selection, connection, sessions and
error modal are mocked; title fields use actual browser DOM. No external requests
or writes. Full editor switching, provider lifecycle, authorization and live
collaboration are not exercised by this fixture. Current helper/controller version
is 2026-12-10.26 with caller-lifetime coverage; earlier results below are historical.

`node --test tests/collab-opening.test.cjs tests/collab-preparation.test.cjs`
passed 17/17 (9 opening and 8 preparation). The preparation test also exercises
real link/invite adapters and captured provider routing with vendor dependencies
mocked. Full Node passed 975/975, zero failures/skips. User reported browser
PASS: 27 checks, with the mocks and limitations above.
Collection/chat document creation and delayed seeding are outside this slice.


### Collab collection/chat creation

Open `https://localhost:51888/tests/collab-creation.browser.html` (marker
`2026-11-21.27`) and report PASS/FAIL. Real workflow/controller/view exercise
captured collection/chat seeds and invites, duplicate locks, namespace/connection
intent guards, literal titles, owned timer/listener cleanup, newer content and
empty-after-edit protection, stale source/editor/resource/disposal rejection,
Cancel and visible failures/explicit retry. Sessions, selection, connection,
helpers, editor APIs, sanitizer, timers, invitations and error modal are mocked.
Title fields use actual browser DOM; no external requests or writes. Provider
synchronization, actual editor/sanitizer behavior and live collaboration are not
exercised. The retained 800 ms delay is not a synchronization guarantee.

`node --test tests/collab-creation.test.cjs tests/collab-opening.test.cjs tests/collab-preparation.test.cjs`
passed 27/27 (10 creation, 9 opening, 8 preparation). Preparation also exercises
the real collection/chat bridge with mocked provider dependencies, captured
invitation routing and stale seed rejection after link opening. Full Node passed
985/985, zero failures/skips. User reported browser PASS: 27 checks, with the
mocks and limitations above.


### Collab header Share/Annotate

Open `https://localhost:51888/tests/collab-header.browser.html` (marker
`2026-11-21.28`) and report PASS/FAIL. Real header controller/view and reference
preparation exercise structural slots/standard controls, captured Share/create
handoff, duplicate locks, exact annotation references, staged load/reveal,
visible failure/explicit retry and stale source/document/menu/disposal guards.
Session, creation/sharing, reference/editor, pane and modal effects are mocked;
header controls use actual browser DOM. No external requests or writes. Full
initialization, editor loading, provider lifecycle and live collaboration are
not exercised by the fixture.

`node --test tests/collab-header.test.cjs tests/collab-preparation.test.cjs`
passed 17/17 (9 header and 8 preparation). Preparation additionally checks the
real Collab header adapter with mocked service/vendor dependencies, exact read
references and session-expired local Share creation. Full Node passed 994/994,
zero failures/skips. User reported browser PASS: 20 checks, with the mocks and
limitations above. Main editor mounting
and content/reference insertion remain separate follow-up work.


### Collab content/reference insertion

Open `https://localhost:51888/tests/collab-content.browser.html` (marker
`2026-11-22.1`) and report PASS/FAIL. Real controller/workflow/view and shared
reference deduplication exercise literal plaintext/HTML and link/via output,
captured structural references/live identity, shared-map mirroring/resync,
corrupt-entry warnings, read-only/stale resource/source guards, reentrant locks
and partial-failure feedback without automatic reinsertion. Editor/source/session/
resource, reference panel and modal/status effects are mocked; maps/JSON are
real. No external requests or writes. Full mounting, TipTap HTML parsing and
live Yjs/provider synchronization are not exercised by this fixture.

`node --test tests/collab-content.test.cjs tests/editor-references.test.cjs tests/collab-preparation.test.cjs`
passed 23/23 (9 content, 6 editor/reference, 8 preparation). Preparation additionally
exercises actual Collab handler routing with mocked vendor dependencies, literal
plaintext, captured reference identity and read-only rejection. Full Node passed
1003/1003, zero failures/skips. User reported browser PASS: 25 checks, with the
mocks and limitations above. Main editor
mounting remains separate follow-up work.


### Collab mounting/reactivation

Open `https://localhost:51888/tests/collab-mount.browser.html` (marker
`2026-11-22.2`) and report PASS/FAIL. Real mount controller/view exercise fresh,
local and remote reactivation, preserved resource/DOM/title identity, duplicate
locks, owned drop bindings, stale source/surface/local/disposal guards, newer
connection/title protection, visible failure/explicit retry and pending-content
failure propagation. Library/local initialization, resource/session/selection,
controls, pending-content loader and modal are mocked. Surface/drop binding uses
browser DOM. No external requests or writes. Full editor switching, actual
TipTap/Yjs/provider lifecycle and live collaboration are not exercised.

`node --test tests/collab-mount.test.cjs tests/collab-preparation.test.cjs`
passed 18/18 (10 mounting and 8 preparation). Preparation also calls the actual
Collab initializer with mocked vendor/service dependencies, checks reuse of local
and remote resources, captured drop binding and pending-content routing. Full
Node passed 1013/1013, zero failures/skips. User reported browser PASS: 28 checks,
with the mocks and limitations above.
The controller guards dispatch/completion, not internals of an already-started
shared content loader. Audit remaining UI/state boundaries after browser testing.


### Native local-page Save

Open `https://localhost:51888/tests/page-store-save.browser.html` (marker
`2026-11-22.3`) and report PASS/FAIL. Real controller/workflow/view, saver registry,
shared Save owner helper and PageStore API exercise captured editor/title/identity/
references, duplicate and stale source/page/session/document guards, accepted-write
isolation, native revision conflicts/metadata retention, newer draft preservation
and metadata-only recovery. IndexedDB transactions, editor/session APIs,
loaded-page setter and feedback helpers are mocked; no external requests or actual
storage writes. Real IndexedDB durability, full Save panel and editor mounting
are not exercised. Native listing/opening and bundle import/export remain separate.

`node --test tests/page-store-save.test.cjs tests/save-panel.test.cjs` passed
23/23 (10 native save and 13 shared Save panel). Full Node passed 1023/1023,
zero failures/skips. User reported browser PASS: 29 checks, with the mocks and
limitations above.


### Native local-page listing/opening

Open `https://localhost:51888/tests/page-store-browser.browser.html` (marker
`2026-11-22.4`) and report PASS/FAIL. Real controller/workflow/view, loader registry,
shared Save owner helper and PageStore list/get APIs exercise literal titles/empty
states, captured reads/native revision/references/latest publication, duplicate/
stale row/source/session/panel/document guards, shared-loader handoff, Cancel,
explicit retry and preserved tool dispatch. IndexedDB reads, editor/session,
shared saved-content loader and import/export effects are mocked; no external
requests or actual storage writes. Real IndexedDB, full editor choice/mounting
and import/export internals are not exercised by this fixture.

`node --test tests/page-store-browser.test.cjs tests/page-store-save.test.cjs tests/editor-load-state.test.cjs`
passed 23/23 (10 native browsing, 10 native Save, 3 shared loader state). Full
Node passed 1033/1033, zero failures/skips. User reported browser PASS: 34 checks,
with the mocks and limitations above.
Bundle import/export internals are the next separate local-page slice.


### Native local-page bundle import/export

Open `https://localhost:51888/tests/page-store-bundle.browser.html` (marker
`2026-11-22.5`) and report PASS/FAIL. Real controller/workflow/view, shared owner
helper and PageStore export/import API exercise full JSON export/handoff,
captured file/policy, whole-bundle validation, skip/replace/duplicate conflicts,
two-pass member-reference remapping, partial/dangling results, accepted/uncertain
receipts, explicit read-only result review and stale source/panel guards.
IndexedDB transactions, file reads, download handoff, editor/session and listing
refresh are mocked. No external requests, downloads or actual storage writes.
Real system file picker, browser download and IndexedDB durability are not tested.
Started imports can finish their original operations after navigation; the guards
prevent stale UI updates, not rollback. Receipts are transient and per File object/
policy/auth session, not durable or content-hash deduplication.

`node --test tests/page-store-bundle.test.cjs tests/page-store-browser.test.cjs tests/page-store-save.test.cjs`
passed 32/32 (12 bundle, 10 browsing, 10 native Save). Full Node passed 1045/1045,
zero failures/skips. User reported browser PASS: 31 checks, with the mocks and
limitations above. This is the final
local-saved-pages slice before item 2, the annotation editor.


### Annotation draft/reference fields

Open `https://localhost:51888/tests/annotation-draft.browser.html` (marker
`2026-11-22.6`) and report PASS/FAIL. Real state/controller/view, editor/native-file
bridges and shared reference deduplication exercise standalone/live target identity,
structural fields/extensions, manual URL registration, convergent references,
unfinished input/conflict protection, stale target/editor/account/session/load
guards, Clear/native round-trip and visible failure/explicit retry. Editor/session/
reference-panel, TinyMCE/body, sanitizer and feedback APIs are mocked. Fields use
browser DOM; no external requests or writes. Actual TinyMCE lifecycle, Send/
publishing and sanitizer behavior are not exercised by this fixture.

Also rerun `https://localhost:51888/tests/file-recognition.browser.html` because
the annotation handler now loads the extracted draft modules. This is a separate
saved-file recognition regression, not live TinyMCE/publication validation.

`node --test tests/annotation-draft.test.cjs tests/annotation-file.test.cjs tests/annotation-publishing.test.cjs tests/file-recognition.test.cjs tests/editor-references.test.cjs`
passed 81/81, including 10 new field/controller cases and the existing native file,
publishing, content recognition and editor/reference regressions. Full Node passed
1055/1055, zero failures/skips. User reported annotation fields browser PASS:
28 checks, plus saved-file recognition PASS with the scope above. TinyMCE
lifecycle and Send controls remain separate slices.


### Annotation description lifecycle

Open `https://localhost:51888/tests/annotation-body.browser.html` (marker
`2026-11-22.7`) and report PASS/FAIL. Real body controller/view and annotation
handler exercise captured unique TinyMCE targets, pending/fallback/native edits,
input/change/undo/redo mirrors, duplicate/stale/session/replacement guards,
fallback/explicit retry, hidden/reactivated resource retention, append rules,
API error propagation and idempotent/best-effort cleanup. TinyMCE/session/editor/
pending-content/reference/feedback APIs are mocked; target/fallback/retry DOM is
real. No external requests or writes. Actual TinyMCE rendering, Send/publication
and full editor switching are not verified by this isolated fixture.

Also rerun `https://localhost:51888/tests/annotation-draft.browser.html` and
`https://localhost:51888/tests/file-recognition.browser.html`: their annotation
body mocks now initialize through the real captured lifecycle. Body/fields fixture
scripts use `2026-11-22.7`; saved-file recognition loads the same body dependencies.

`node --test tests/annotation-body.test.cjs tests/annotation-draft.test.cjs tests/annotation-file.test.cjs tests/annotation-publishing.test.cjs tests/file-recognition.test.cjs tests/editor-references.test.cjs`
passed 91/91, including 10 new lifecycle cases. Existing real editor-switch checks
cover delayed rich startup and native-file delivery to fallback after failed
startup, followed by explicit rich retry without repeated file insertion. Full
Node passed 1065/1065, zero failures/skips. User reported browser PASS:
24 description lifecycle checks, 28 annotation field checks, and saved-file
recognition with the scope above. Send controls were left for the following slice below.


### Annotation Send controls — user-reported browser PASS

Open `https://localhost:51888/tests/annotation-send.browser.html` (marker
`2026-11-22.9`) and report PASS/FAIL. Real Send controller/view, annotation editor
bridge, request/workflow and annotation-server transport exercise private captured
account/target/tags/body/session, state-owned account/privacy choices, retained
private visibility across rebuild/reactivation, duplicate/rebuilt pending locks,
stale account/source/panel guards, visible account-load/retry, accepted/rejected/
uncertain results and newer-draft/safe-return protection. HTTP, accounts/session,
body API, shared picker/feedback helpers and editor switching are mocked; controls
use browser DOM. No external requests or writes. Actual services, TinyMCE and full
editor switching are not exercised. No uncertain write is automatically retried.

Also rerun `https://localhost:51888/tests/file-recognition.browser.html`, which
loads the new Send dependencies with the annotation handler. Body/field fixture
imports and both References fixture script versions are also updated; their
relevant controller/state regressions are included in the Node suite.

`node --test tests/annotation-send.test.cjs tests/annotation-publishing.test.cjs tests/annotation-file.test.cjs tests/annotation-body.test.cjs tests/annotation-draft.test.cjs tests/references-panel.test.cjs`
passed 76/76, including 12 new Send cases. Full Node passed 1077/1077, zero
failures/skips. User reported saved-file recognition PASS. Send initially stalled
because the fixture's browser-event helper awaited the older pending request for
a blocked rebuilt-panel click. This was reproduced with native-style dispatch,
then fixed in the fixture only; 12/12 Send Node cases pass through that dispatch
path. Per-case progress/timeouts now expose hangs. Application code is unchanged;
User reported Send browser PASS, 33 checks, for fixture `2026-11-22.9`.
This completes item 2 within the stated mocked scope.


### Collection draft editor — user-reported browser PASS

Open `https://localhost:51888/tests/collection-draft.browser.html` (marker
`2026-11-22.10`) and report PASS/FAIL. Real `collection-draft-state.js`,
`collection-draft.js`, `collection-draft-view.js` and the collection editor bridge
exercise literal fields/labels, raw member extensions, live draft Save/export API,
reorder/remove/expansion, blank/nested entries, owned-resource/website actions,
retired/detached controls, newer metadata, pending/rebuilt action locks, failures
and explicit retry, session/source/disposal rejection, metadata-only Save identity
reconciliation and superseded mounting. Opening, publishing, file/existing imports,
accounts/session and feedback helpers are mocked; browser controls use real DOM.
No external requests or writes. Full editor switching, file parsing, native storage
and live publishing are not exercised by this fixture.

`node --test tests/collection-draft.test.cjs tests/public-feed-editor.test.cjs tests/collection-entry.test.cjs tests/collection-entry-publishing.test.cjs tests/collection-publishing.test.cjs`
passed 79/79; full Node passed 1088/1088, zero failures/skips. The existing
public-feed editor fixture still exercises actual feed editing, Save/reopen,
ownership routing and captured publication compatibility with transport/storage
mocked. User reported the new browser fixture PASS, 34 checks. Node DOM simulations
remain separate from browser evidence. A normal-app local edit/reorder/return check is also
separate from this fixture, and live saves are not implied by these results.


### Etherpad connection panel — user-reported browser PASS

Open `https://localhost:51888/tests/etherpad-connection.browser.html` (marker
`2026-11-22.11`) and report PASS/FAIL. Real `etherpad_requests.js`,
`etherpad_connection.js`, `etherpad_connection_view.js` and the handler bridge
exercise selected-account URL/key/auth capture, literal names, empty/HTTP/proxy/API/
malformed results, explicit retry and retired callbacks, superseded reads, validated
guest navigation, guest/account precedence, same-iframe hidden/resume, account
replacement, owned teardown and session/detached control rejection. Public state
contains only phase/mode/count. The fixture intercepts iframe `src` assignments;
it does not navigate to test servers. HTTP, accounts/session and legacy Create/
select/Share command internals are mocked. No external requests or writes.

`node --test tests/etherpad-connection.test.cjs tests/editor-references.test.cjs`
passed 16/16; full Node passed 1098/1098, zero failures/skips. User reported browser PASS, 27 checks, at `2026-11-22.11`. The updated dependency
fixture at `2026-11-22.12` is pending a regression rerun. The six existing Node references cases retain guest/API content-reference
checks; they do not establish live Etherpad behavior. Create/author/content-sync/export/Share coverage is in the separate document
fixture below. The connection fixture mocks those commands; its PASS does not
establish their internal behavior. Real iframe loading/editing and full app switching are not exercised.


### Etherpad document operations — user-reported browser PASS

Open `https://localhost:51888/tests/etherpad-document.browser.html` (marker
`2026-11-22.12`) and report PASS/FAIL. Real document transport/workflows/controller/
view, connection modules and editor bridge exercise captured account/key/auth/pad/
author/body, DOM Create/Share controls, duplicate pending locks, exact queued-content
handoff, newer name-input preservation, existing/nonempty-pad welcome-seed exclusion,
partial/uncertain Create recovery, guarded read-then-write append, guest relay bytes,
accepted-only references, visible failures, empty exports and literal Share cards.
HTTP, session, iframe navigation, reference/queued-content/chat/modal effects and
text conversion helpers are mocked. Iframe URLs are recorded without navigating;
no external requests or writes occur. Live Etherpad/proxy behavior, actual iframe
editing, full editor switching, remote concurrency and durable recovery are not
exercised. Plaintext insertion is escaped before HTML append.

Also rerun `https://localhost:51888/tests/etherpad-connection.browser.html`, updated
to marker `2026-11-22.12`. This still mocks document commands and checks connection
behavior; it is distinct from the new document fixture. The earlier `2026-11-22.11`
connection PASS remains recorded (27 checks).

`node --test tests/etherpad-document.test.cjs tests/etherpad-connection.test.cjs tests/editor-references.test.cjs`
passed 28/28. Full Node passed 1110/1110 with zero failures/skips. The real References
Node case now uses the extracted document controller/workflow and actual reference
module with transport/view fakes, retaining guest/account exact-reference coverage.
User reported document browser PASS, 32 checks, and updated connection browser
PASS, 27 checks, at `2026-11-22.12`. No live service test is implied.


### LaTeX connection preparation — user-reported browser PASS

Open `https://localhost:51888/tests/latex-preparation.browser.html` (marker
`2026-11-22.13`) and report PASS/FAIL. Real LaTeX preparation wrapper, shared Collab
preparation and DOM/source capture exercise selected configuration, anonymous/read
contracts, namespace supersession, session/account/title/input/editor/load/switch
expiry, failure propagation and secret-free phase/pending state. Server/library/
namespace/session/commit effects are mocked; no external requests or writes. The
browser fixture does not load the full LaTeX handler or construct CodeMirror/Yjs/
provider resources, exercise callbacks/teardown or verify live collaboration.

`node --test tests/latex-preparation.test.cjs tests/collab-preparation.test.cjs tests/editor-references.test.cjs`
passed 23/23; full Node passed 1119/1119 with zero failures/skips. One additional
Node integration case runs the real `latex.js` connection function with vendor
import/constructors and account/session/DOM APIs mocked, checking expiry before
replacement and captured provider credentials/editor parent. Existing References
checks retain real LaTeX reference routing with injected editor/map APIs. Neither
scope establishes real CodeMirror rendering, live sockets or full editor switching.


### LaTeX resource lifecycle — user-reported browser PASS

The user reported the preparation browser fixture PASS, 20 checks, at
`2026-11-22.13`, with its stated mocked scope.

Open `https://localhost:51888/tests/latex-resource.browser.html` (marker
`2026-11-22.15`) and report PASS/FAIL. Real lifecycle/view and resource-target
ownership exercise captured provider/editor configuration, read-only settings,
retired status/auth/reference/awareness/timer callbacks, hidden document isolation,
literal presence and rebuilt chrome, visible corrupt-reference/auth errors,
partial construction, source expiry during construction, full best-effort cleanup,
idempotent disposal and session/DOM expiry. CodeMirror/Yjs/provider constructors,
timers/session/reference effects are mocked; controls/presentation use browser DOM.
No external requests or writes. The full handler, actual CodeMirror/vendor cleanup,
real sockets and live collaboration are not exercised by this browser fixture.

`node --test tests/latex-resource.test.cjs tests/latex-preparation.test.cjs tests/editor-references.test.cjs`
passed 24/24. Full Node passed 1128/1128 with zero failures/skips. Preparation's
Node integration case now runs the real LaTeX connection function through the new
resource lifecycle, with mocked vendor constructors and dependencies. This does
not establish full application integration or actual provider behavior. Browser
results for the resource fixture remain pending. Compilation/Share/content controls
remain on their existing paths for the following slice.


The user reported the original resource browser fixture failing its presence-color
assertion. The browser serializes `#888` as `rgb(136, 136, 136)`; the Node DOM
originally preserved the raw hex string. Reproduced the failure with CSS color
normalization in the Node fixture, then changed the shared assertion to compare
normalized declarations. No application code changed. Resource Node cases pass
9/9 with normalization; the earlier full Node result above remains the baseline.
User reported updated browser fixture `2026-11-22.15` PASS, 19 checks.


### LaTeX compilation, Share and content controls — user-reported browser PASS

Open `https://localhost:51888/tests/latex-controls.browser.html` (marker
`2026-11-22.16`) and report PASS/FAIL. Real compile transport, controls/controller/
view, source serializers and content/reference commands exercise captured source/
auth, duplicate and rebuilt pending locks, stale results/errors, PDF URL cleanup,
login/service errors and explicit retry, literal Share metadata and guarded Copy,
CodeMirror selection getters, exact live references/extensions, read-only/reentrant
commands, bibliography refresh, partial-failure feedback and reference-map reads.
HTTP, session/resource ownership, CodeMirror, shared maps, clipboard/modal helpers,
text conversion and PDF URLs are mocked. The DOM controls are real in the browser;
no external requests, clipboard changes, downloads or writes occur. Full handler,
actual CodeMirror/Yjs behavior, live compilation and full switching are not tested.

`node --test tests/latex-controls.test.cjs tests/latex-resource.test.cjs tests/latex-preparation.test.cjs tests/editor-references.test.cjs`
passed 34/34. Full Node passed 1138/1138 with zero failures/skips. The existing
References Node case runs the real LaTeX handler/content adapter with editor/map/
session fakes and actual reference collection code. The preparation integration
case retains real connection/resource code with vendor constructors mocked. These
are distinct from a complete app or live-service check. The user reported the controls browser fixture PASS, 28 checks,
at `2026-11-22.16`, with the stated mocked scope.


### Slides saved-layout dialogs — user-reported browser PASS

Open `https://localhost:51888/tests/slides-layout.browser.html` (marker
`2026-11-23.1`) and report PASS/FAIL. Real layout workflow/controller/view, shared
`buildDialogModal` and PageStore APIs exercise captured Save/Rename/Delete,
conditional revisions, layout/record extensions and publication/reference metadata,
Cancel, duplicate locks, accepted/uncertain receipts, read-only review, editor-only
retry, source/modal expiry and newer name preservation. IndexedDB, embedded editor/
session, modal container and mutation delivery are mocked; controls use browser
DOM. No external requests or actual storage writes. The embedded layout decoder/
rendering, real IndexedDB durability and full Slides/Save integration are not tested.

`node --test tests/slides-layout.test.cjs tests/slides-recovery-startup.test.cjs tests/page-store-save.test.cjs`
passed 21/21. Full Node passed 1147/1147 with zero failures/skips. Existing recovery
startup ordering and native Save checks remain separate from the new layout fixture.
No embedded source changed, so no bundle rebuild was needed. Saved-layout initial
refresh and slide import/export orchestration remain on their current paths for
the next stage. User reported layout browser PASS, 23 checks, at `2026-11-23.1`.


### Slides import/export orchestration — user-reported browser PASS

Open `https://localhost:51888/tests/slides-io.browser.html` (marker `2026-11-23.2`)
and report PASS/FAIL. Real IO workflow/controller/view, PageStore and shared dialog
builder exercise captured picker/file bytes/editor dispatch, validation/Cancel,
duplicate/incompatible import locks, HTML/PowerPoint/PDF method binding, stale
completion/error suppression, accepted-import/local-feedback separation, literal
warning reports, partial read-only layout refresh, refresh invalidation and guarded
snapshot-reference callbacks. Picker/file/editor/source/session, IndexedDB, deferred
callbacks and modal container are mocked. No external requests, native pickers,
clipboard changes, downloads or actual storage writes occur. Embedded conversion/
rendering, real filesystem/IndexedDB durability and full mounting/Save/Load are not
exercised. User reported browser PASS, 26 checks, at `2026-11-23.2`; the native fallback
file-input path is not exercised by this fixture.

`node --test tests/slides-io.test.cjs tests/slides-layout.test.cjs tests/slides-recovery-startup.test.cjs`
passed 23/23. Full Node passed 1159/1159 with zero failures/skips. An additional IO
Node case runs the real Slides registry/handler with an injected embedded editor,
checking saver binding, returned PowerPoint completion and old-load UI isolation.
It does not mount the real editor. No embedded source changed or bundle rebuild
was needed. Existing embedded conversion/worker tests remain distinct from these
application-boundary mocks.


### Dropbox initial authorization form — user-reported browser PASS

Open `https://localhost:51888/tests/dropbox-setup.browser.html` (marker
`2026-11-23.3`) and report PASS/FAIL. Real setup factory/controller/view, existing
Dropbox start helper and extracted shared OAuth start workflow exercise captured
fields/private flow data, PKCE wire parameters/offline scopes, duplicate pending
locks, validation/explicit retry, Back/input/session/panel expiry, own-state cleanup,
dynamic-registration/force-login compatibility and secret-free presentation state.
PKCE/registration/storage/navigation/session are mocked. Callback handlers are
explicitly disabled in the fixture. No external requests, redirects, account writes
or real browser-storage writes occur. The fixture does not verify real cryptography,
provider authorization, callback token exchange/persistence or full Accounts panel.

`node --test tests/dropbox-setup.test.cjs tests/account-flows.test.cjs tests/account-panel.test.cjs`
passed 30/30. Full Node passed 1168/1168 with zero failures/skips. One new Node case
runs the real OAuthClient.login bridge with mocked PKCE/session storage/window
navigation and the real runtime strategy selector. The older seven-flow fixture
mocks Dropbox's new view while retaining scoped controller/helper delegation; the
new browser fixture uses its real view and DOM. User reported browser PASS, 19 checks, at `2026-11-23.3`. Callback persistence
and the other initial service setup flows remain separate slices.


### OAuth callback account saving — user-reported browser PASS

Open `https://localhost:51888/tests/oauth-account.browser.html` (marker
`2026-11-23.4`) and report PASS/FAIL. Real callback-save controller/view/workflow,
shared account validator/encryption dispatch/loader, OAuthClient.saveAccount bridge
and shared dialog builder exercise detached payloads, cookie-session capture,
duplicate/accepted receipts, pre-write expiry, accepted-vs-refresh failure,
uncertain-write read-only confirmation, explicit account-only retry, replaced
storage contexts, newer reader/modal protection and secret-free state. Encryption/
keys, KV storage, cookies/session, provider/navigation hooks and modal container are
mocked. No external requests, account writes or actual storage writes occur.

`node --test tests/oauth-account.test.cjs tests/account-state.test.cjs tests/account-panel.test.cjs`
passed 29/29. Full Node passed 1177/1177 with zero failures/skips. The user reported
browser PASS: 21 checks, fixture `2026-11-23.4`. The fixture does not run callback pickup or token exchange, bind a return
to its original authorization issuer, verify real cryptography or exercise live
OAuth/KV services. It captures the session at save invocation. Shared callback
pickup and original-flow issuer binding have their own fixtures below; do not treat
this save-boundary check as coverage for them.


### OAuth callback pickup and original-session binding — user-reported browser PASS

Open [OAuth callback checks](https://localhost:51888/tests/oauth-callback.browser.html)
(marker `2026-11-23.5`) and report final PASS/FAIL. User-reported PASS: 39 checks.
The real pickup controller/view, exchange workflow and original-session save guard
cover single-use receipts, duplicate pickup, malformed/unbound/expired/wrong-session
results, newer-result preservation, captured transport and no automatic exchange
retry, encryption-time expiry and visible handler failures. Storage, fingerprint,
session, exchange HTTP, account encryption and UI effects are mocked. No external
requests or real storage writes. WordPress binding, real cryptography, live OAuth
and full startup/navigation are not exercised by this browser fixture.

`node --test tests/oauth-callback.test.cjs tests/dropbox-setup.test.cjs tests/oauth-account.test.cjs`
passed 28/28; includes real client registration/exchange bridges and cookie capture
with a mocked digest. Full `node --test tests/*.test.cjs` passed 1187/1187, zero
failures/skips. User-reported browser PASS: 39 checks (`2026-11-23.5`). Existing authorizations started
before this change must be restarted: standard callbacks without a binding fail closed.


### WordPress authorization binding — user-reported browser PASS

Open [WordPress authorization binding](https://localhost:51888/tests/wordpress-auth.browser.html)
(marker `2026-11-23.6`) and report final PASS/FAIL. Expected: PASS, 34 checks.
Real authorization controller/view/workflow, existing WordPress form/handler,
callback/relay helpers, shared pickup and account saving are exercised. Tests cover
bound success/denial URLs, subsite matching, single-use receipts, wrong/expired
sessions, duplicate starts, Back/changed input, encryption-time expiry, replay and
substituted result sites, local HTTP relay bytes and scoped failure/explicit retry.
Storage, sessions/fingerprint/random generation, encryption, redirects and UI
effects are mocked. No external requests, redirects or real writes. Live WordPress,
actual cryptography, deployed relay and full startup/navigation are not exercised.
Old in-progress WordPress authorizations without `wp_state` must be restarted.

`node --test tests/wordpress-auth.test.cjs tests/oauth-callback.test.cjs tests/account-flows.test.cjs tests/oauth-account.test.cjs`
passed 36/36. Node additionally executes the actual callback-page shell with mocked
success/denial/legacy/relay effects. Full `node --test tests/*.test.cjs` passed
1196/1196, zero failures/skips. User-reported browser PASS: 34 checks (`2026-11-23.6`).


### Mastodon account setup — user-reported browser PASS

Open [Mastodon account setup](https://localhost:51888/tests/mastodon-setup.browser.html)
(marker `2026-11-23.7`) and report final PASS/FAIL. Expected: PASS, 28 checks.
Real setup controller/view/factory and OAuth helper, shared account-save controller,
workflow, validator and loader. Covers literal titles/exact manual account fields,
validation, guarded OAuth, mutual duplicate locks, Back/input/session expiry,
rebuilt forms and recovery locks, accepted-write refresh-only recovery, uncertain
write checks/explicit retry, newer drafts/readers, detached controls and safe state.
OAuth login, key/encryption/session/KV, reader/post-options and panel navigation are
mocked; no external requests, redirects or real writes. Live Mastodon, actual crypto,
OAuth transport and full account-panel integration are not exercised.

`node --test tests/mastodon-setup.test.cjs tests/account-flows.test.cjs tests/oauth-account.test.cjs tests/account-state.test.cjs tests/account-panel.test.cjs`
passed 47/47 with zero failures/skips. User-reported browser PASS: 28 checks
(`2026-11-23.7`). Per the user's
2026-11-23 direction, only immediately relevant Node tests were run; the full sweep
is deferred and no current full-suite pass is claimed.


### Blogger account setup — user-reported browser PASS

Open [Blogger setup](https://localhost:51888/tests/blogger-setup.browser.html)
(marker `2026-11-23.8`) and report final PASS/FAIL. Expected: PASS, 25 checks.
Real Blogger setup controller/view/factory, shared form lifetime and recovery,
account-save workflow/validator/loader. Covers exact configuration/title fallback,
validation, safe help links/current origin, duplicate/remount locks, Back/session/
input expiry, accepted-write refresh-only recovery, uncertain-write checking and
explicit retry, detached controls and newer draft/reader protection. Session,
key/encryption/KV, post options and panel navigation are mocked; no external
requests, authorization, redirects or real writes. Google authorization still
happens only when publishing. Live services, real cryptography and full account-panel
integration are not exercised.

`node --test tests/blogger-setup.test.cjs tests/mastodon-setup.test.cjs tests/account-flows.test.cjs tests/blogger-publishing.test.cjs tests/oauth-account.test.cjs`
passed 44/44 with zero failures/skips. This includes Mastodon's 28 assertions after
extracting the common lifecycle/feedback into `account-setup.js` and
`account-setup-view.js`; its current fixture now carries marker `2026-11-23.8`.
The earlier Mastodon browser PASS above was on `.7`; the shared extraction has Node
regression coverage; the shared lifecycle is now also covered by the user-reported
Blogger browser PASS: 25 checks (`2026-11-23.8`). The full sweep remains deferred.


### WordPress setup form — user-reported browser PASS

Open [WordPress setup form](https://localhost:51888/tests/wordpress-setup.browser.html)
(marker `2026-11-23.9`) and report final PASS/FAIL. Expected: PASS, 17 checks.
Real setup controller/view/factory and existing bound authorization workflow cover
blank/unsafe site validation and normalization, duplicate/remount pending locks,
detached controls, Back/raw-input/hidden/session expiry, inline owned errors,
explicit retry, redirect controls and secret-free presentation state. Cookie
sessions, fingerprint/random generation, redirects and storage are mocked; no
external requests, redirects or real writes. Live WordPress, actual cryptography,
deployed relay and full account-panel integration are not exercised.

`node --test tests/wordpress-setup.test.cjs tests/wordpress-auth.test.cjs tests/account-flows.test.cjs`
passed 21/21 with zero failures/skips. Existing bound authorization fixture's 34
assertions still pass in Node; its current browser marker is also `.9`, with the
historical user PASS on `.6` recorded above. User-reported setup browser PASS:
17 checks (`2026-11-23.9`). The full sweep is deferred.


### Collab account setup — user-reported browser PASS

Open [Collab setup](https://localhost:51888/tests/collab-setup.browser.html)
(marker `2026-11-23.10`) and report final PASS/FAIL. Expected: PASS, 26 checks.
Real workflow/controller/view/factory and registration transport with shared account
save/loader/recovery. Covers captured registration endpoint/auth/DID, unchanged
Collab account fields, URL validation, preflight expiry, duplicate/remount locks,
accepted/uncertain registration receipts, explicit service retry, malformed accepted
response continuation, account-only retry, read-only account checks/refresh and
newer draft/reader/detached-control guards. HTTP, cookie sessions, key/encryption/KV
and panel effects mocked; no external requests or real writes. Live registration,
actual crypto, WebSocket/editor connection and full account-panel integration are
not exercised. An uncertain registration requires checking the server externally
before the explicit retry; no registration-status read API is assumed.

`node --test tests/collab-setup.test.cjs tests/account-flows.test.cjs tests/oauth-account.test.cjs tests/post-login.test.cjs`
passed 34/34 with zero failures/skips. User-reported browser PASS: 26 checks
(`2026-11-23.10`). Full sweep deferred.


### Annotate account setup — user-reported browser PASS

Open [Annotate setup](https://localhost:51888/tests/annotate-setup.browser.html)
(marker `2026-11-23.11`) and report final PASS/FAIL. Expected: PASS, 29 checks.
Real workflow/controller/view/factory, shared registration lifecycle and account
save/loader/recovery. Covers credential-free health reads, captured registration
auth without a request body, 204 success, exact fields/default permissions, literal
default labels and custom selection, stale startup-probe rejection, validation,
health retry, duplicate/remount locks, source/input/Back expiry, retained accepted
registration, explicit uncertain-service retry and read-only account confirmation.
HTTP, sessions, key/encryption/KV and panel effects are mocked; no external requests
or real writes. Live registration, real crypto, annotation editor and full account
panel integration are not exercised. Uncertain service retry requires external
review; no registration-status read endpoint is assumed.

`node --test tests/annotate-setup.test.cjs tests/collab-setup.test.cjs tests/account-flows.test.cjs tests/oauth-account.test.cjs tests/post-login.test.cjs`
passed 42/42 with zero failures/skips. Collab's 26 fixture assertions pass after
extracting shared ownership/receipts into `account-registration-setup.js`. Its
current browser marker is `.11`; the user-reported Collab browser PASS above was
on `.10`. User-reported Annotate browser PASS: 29 checks (`2026-11-23.11`).
The full sweep is deferred.


### Discord account setup and channel management — user-reported browser PASS

Open [Discord setup/channels](https://localhost:51888/tests/discord-setup.browser.html)
(marker `2026-11-23.12`) and report final PASS/FAIL. Expected: PASS, 35 checks.
Real subscription/admin controllers, requests, views, factory/edit decorator and
shared account save/loader APIs. Covers captured directory auth, literal names,
add-only subscriptions, exact captured removal keys, pre-delete metadata checks,
duplicate/stale row/session/token/surface rejection, accepted-write refresh-only
recovery, uncertain subscription confirmation, admin payload/encoded targets,
partial guild-list failure, read-only review/explicit decisions and newer admin
draft preservation. Relay HTTP, cookies/session, KV/encryption and account/reader
effects mocked; no external requests or real writes. Live Discord/relay, actual
encryption and full account-form/reader integration are not exercised.

`node --test tests/discord-setup.test.cjs tests/account-flows.test.cjs tests/discord-publishing.test.cjs`
passed 27/27 with zero failures/skips. User-reported browser PASS: 35 checks
(`2026-11-23.12`). Full sweep deferred. Uncertain admin commands require a successful read-only review before
an explicit keep/retry decision; review does not prove backend exactly-once behavior.


### Personal Options — user-reported browser PASS

Open [Personal Options](https://localhost:51888/tests/personal-options.browser.html)
(marker `2026-11-23.13`) and report final PASS/FAIL. Expected: PASS, 26 checks.
Real preferences/controller/workflow/view, WebMention preference helper, theme
application, account transfer handoff and file parser. Covers no-write initialization,
literal host, persisted preference formats, TinyMCE content style add/remove,
storage/display failures, display-only retry, duplicate/replaced/hidden controls,
export/import confirmation and picker contracts, escaped source metadata, stale
file/password callbacks and accepted-import refresh-only retry. Storage, TinyMCE
documents, sessions/passwords, transfer APIs, account refresh, picker and history
mocked; no external requests, real writes, downloads or navigation. Actual TinyMCE,
transfer data encryption/storage/download internals and full app startup are not
exercised.

`node --test tests/personal-options.test.cjs tests/password-confirmation.test.cjs`
passed 18/18 with zero failures/skips. Node additionally executes the real early
theme bootstrap with mocked storage, including read denial. User-reported browser
PASS: 26 checks (`2026-11-23.13`). Full sweep deferred.


### Captured account export/import — user-reported browser PASS

Open [Account transfer](https://localhost:51888/tests/account-transfer.browser.html)
(marker `2026-11-23.14`) and report final PASS/FAIL. Expected: PASS, 30 checks.
Real export/import workflows, compatibility APIs, private import receipt controller
and Options recovery. Covers native v1/empty legacy input, detached ciphertext and
cookie identity, source expiry before download, destination/password/duplicate-key
validation, preserved existing/concurrent keys under add-only storage, partial
accepted receipts, read-only uncertain-write checks, explicit remaining-step retries,
session/key-version/caller expiry, no retargeting after an accepted in-flight write,
duplicate confirmation rejection and fail-closed storage reads. Storage, cookie
sessions/key versions, crypto, confirmation and download handoff are mocked; no
external requests, real writes or downloads. Actual crypto, Local/hosted adapter
durability and full Options/application integration are not exercised.

`node --test tests/account-transfer.test.cjs tests/personal-options.test.cjs tests/password-confirmation.test.cjs`
passed 29/29 with zero failures/skips. Personal Options' 26 mocked assertions still
pass; its current browser marker is `.14`, while the prior reported PASS was `.13`.
User-reported account-transfer browser PASS: 30 checks (`2026-11-23.14`).
The full sweep remains deferred.


### Existing-account reauthorization — user browser PASS

Open [Existing-account reauthorization](https://localhost:51888/tests/account-reauthorization.browser.html)
(marker `2026-11-23.15`) and report final PASS/FAIL. Expected: PASS, 23 checks.
Real schema form, reauthorization controller, Mastodon/Dropbox hooks and helpers,
OAuth client/start bridge. Covers full detached request metadata, hook parameter
compatibility, duplicate/rebuilt locks, session/hidden/closed/raw-input/manual-token/
public-checkbox guards, edit-and-revert and replacement-node expiry, inline errors,
explicit retry and owned OAuth state cleanup before an expired redirect. Cookie
session, fingerprint, registration, PKCE, session state and navigation are mocked;
no external requests, real writes or redirects. Callback exchange/account saving,
actual cryptography, live OAuth and full panel integration are not exercised.

`node --test tests/account-reauthorization.test.cjs tests/account-panel.test.cjs tests/dropbox-setup.test.cjs tests/mastodon-setup.test.cjs`
passed 40/40 with zero failures/skips. The existing Discord account-panel test now
loads its extracted decorator view dependency and keeps its original assertions.
User-reported browser PASS: 23 checks. The full sweep remains deferred.


### OAuth reauthorization round trip — user-reported browser PASS

Open [OAuth reauthorization round trip](https://localhost:51888/tests/oauth-reauthorization.browser.html)
(marker `2026-11-23.16`). Expected: PASS, 28 checks.
Real schema form, authorization start, callback exchange/pickup, Mastodon/Dropbox
handlers, account-save workflow/controller/view and account validator/writer.
Covers initial creation versus existing updates, latest extension preservation,
captured form choices, rotated/omitted Dropbox refresh tokens and app-key ownership,
removed/corrupt/replaced-type accounts, read failures/explicit retry, metadata
changes during encryption, original-session expiry and uncertain-write read-only
confirmation. The fixture calls the real exchange workflow with a mocked transport;
it does not navigate through callback.html or execute startup/popup routing.
Session, fingerprint, registration, PKCE, HTTP/token transport, KV, encryption,
navigation and reader effects are mocked. No external requests, redirects or real
storage/account writes. Real crypto, live OAuth and full account-panel integration
remain unverified. A pre-write comparison is not atomic cross-client concurrency control.

`node --test tests/oauth-reauthorization.test.cjs tests/oauth-account.test.cjs tests/oauth-callback.test.cjs tests/account-reauthorization.test.cjs tests/dropbox-setup.test.cjs tests/mastodon-setup.test.cjs`
passed 55/55, zero failures/skips. The new fixture has 28 assertions across nine
Node cases; user-reported browser PASS: 28 checks at `.16`. Full sweep remains deferred.


### Overlapping account-save refreshes — user-reported browser PASS

Open [OAuth callback account saving](https://localhost:51888/tests/oauth-account.browser.html)
(marker `2026-11-23.17`). Expected: PASS, 28 checks. The earlier `.4` result was
21 checks; the extended fixture adds overlapping refresh success/failure and
provider-hook completion cases. Real shared saver/controller/view, account
writer/loader and OAuthClient save bridge; KV, crypto, session, navigation,
provider effects and modal container mocked. No external requests or real writes.
Callback pickup/exchange, original-flow binding, actual crypto, live OAuth and
full application integration are not exercised by this save-only fixture.

Older list responses and failures must not replace newer lists, status, dialogs
or navigation. Accepted older writes remain accepted and support explicit
refresh-only recovery. Started provider hooks cannot be cancelled by these guards.
The refresh sequence belongs to one shared saver instance; it does not coordinate
all application callers that independently install account lists.

`node --test tests/oauth-account.test.cjs tests/oauth-reauthorization.test.cjs tests/oauth-callback.test.cjs tests/account-reauthorization.test.cjs tests/mastodon-setup.test.cjs tests/dropbox-setup.test.cjs tests/blogger-setup.test.cjs tests/collab-setup.test.cjs tests/annotate-setup.test.cjs`
passed 82/82, zero failures/skips. User-reported browser PASS: 28 checks at `.17`. The later full-sweep result is recorded below.


## Refactor closing validation — 2026-11-23

The user reported PASS for both integration follow-ups: OAuth reauthorization
round trip (`.16`, 28 checks) and overlapping callback account-save refreshes
(`.17`, 28 checks). Their external effects are mocked; these are not live OAuth,
real cryptography or complete startup/application evidence.

The subsequently authorized full command `node --test tests/*.test.cjs` passed
**1288 tests**, with **0 failures, 0 skips and 0 cancellations**. This runs the
top-level Node suite; it does not run browser fixtures, Python backend tests or
external services. No Python/backend/bundle changes were made in this follow-up.
Do not rerun this unchanged passing suite without a new reason.

A static inventory of index.html, callback.html and 107 browser fixtures found
1149 local script references, no missing targets and no duplicate script paths
within a page. Selected dependency groups are ordered correctly. interface.js
remains the final external script tag; its existing non-deferred startup behavior
was preserved. This inventory is not execution of the pages or every load-order
permutation. Read-only localhost HTTPS checks returned 200, correct HTML/JavaScript
content types and exact current disk bytes for the main page, oauth_account.js
and both integration fixtures. No browser was operated by the agent.

Focused review covered the native page Save/open handoff, collection live-draft
bridge, annotation body/Send integration, Etherpad/LaTeX editor bridges, Slides IO,
account callback/save recovery and Options transfer. No additional blocker was
identified within those reviewed handoffs. The saver-local refresh ordering does
not coordinate every independent account-list caller; provider hooks already
started cannot be cancelled. This is not a claim that all application integration
or live services are verified.

### Final normal-application checks — user pending

Use [the normal CList application](https://localhost:51888/) with editor marker
`2026-11-23.17`. These checks are distinct from the mocked fixtures:

1. Load saved annotation/collection files, including misleading extensions. Check
   editor choices, citation fields and Cancel/overwrite behavior with an existing draft.
2. With disposable local content, Save to My Pages and reopen it. Check title/body/
   references and revision behavior; confirm import/export Cancel preserves the draft.
3. Switch among the editors you normally use, retaining drafts and references.
   In annotation/collection editors, edit fields, reorder items and open the Send/
   publishing choices without submitting. Check Slides IO and layouts if used.
4. Navigate Accounts and Options: open existing/add-account forms, edit and cancel,
   close/reopen controls and check visible validation. Do not treat this as a real
   OAuth test; authorization/token exchange and live writes remain separate checks.
5. Exercise pane resizing/mobile layout, keyboard navigation, menus and Back/Close.
   Report any console error with the triggering steps, and distinguish skipped
   editor/service checks from those actually completed.

Real IndexedDB durability, vendor editor behavior, native file pickers/downloads,
live OAuth/crypto and provider synchronization remain outside the automated mocks.
Do not authorize real publication or destructive service actions as part of this
smoke check. Commit/push still require the user's instruction.


## Post-merge verification — 2026-11-23

At upstream commit `d7e165d`, `node --test tests/*.test.cjs` passed **1396 tests**,
zero failures/skips/cancellations. This supersedes earlier totals as the latest
Node result, without changing their historical evidence. No browser, live-service
or Python backend tests were run in this sweep. Normal-application checks remain
pending. New upstream features are not covered by the earlier refactor-completion
claim: calendar browsing/subscriptions/ICS, Event and gRSShopper Post editors,
and reusable inline editor panes must be assessed on their own current code/tests.

Additional Node modules: `calendar.test.cjs`, `calendar-ics.test.cjs`,
`calendar-browser.test.cjs`, `calendar-browser-view.test.cjs`,
`calendar-subscription.test.cjs`, `calendar-subscriptions.test.cjs`,
`event-editor.test.cjs`, and `grsshopper-editor.test.cjs` under `tests/`.
Their simulated DOM, service and storage evidence is not proof of live calendar
publication, real TinyMCE rendering or remote gRSShopper writes.


## Calendar session-boundary regressions — 2026-11-23

`node --test tests/calendar-session.test.cjs tests/calendar.test.cjs tests/calendar-browser.test.cjs tests/event-editor.test.cjs`
passed 75/75, zero failures/skips. The 11 new cases use the real collection-session
validation, calendar save/publication modules and storage facade. Encryption,
record reads, storage adapter writes and HTTP are mocked; no external requests
or real writes. They cover server/username/token/caller expiry during encryption
and event reads, already-expired publication, and unchanged successful payloads.

Calendar saves assert their original session again after encryption, before put.
Calendar publication captures the session server/token/username before reading
events and revalidates before dispatch. Existing view/controller error handling
remains responsible for feedback. Already-dispatched requests cannot be cancelled
by these checks. Browser/live-service checks and a new full sweep were not run;
1396 remains the earlier full-suite count, not the new targeted count.


## gRSShopper publication completion guards — 2026-11-23

`node --test tests/grsshopper-editor.test.cjs` passed 26/26, zero failures/skips.
Eight new delayed-result cases cover Clear, body/description/title edits, account/
session changes, editor switching and Publish-panel rebuilding. The real editor
handler and pane switcher use simulated DOM/TinyMCE and mocked publication/upload
APIs; no external requests or real writes. Existing successful publication and
queued-upload cases remain passing. Browser/vendor/live-service checks were not run.

Publication captures the post object/metadata, body/description, account, session,
editor and view generation. A shared pending lock prevents rebuilt controls from
starting another request. Accepted results are retained in a private, transient
receipt even when the draft expires; stale completion does not adopt the post ID
or trigger queued uploads. Automatic upload also requires the originally captured
queued selection. The receipt is not durable or a user-facing recovery screen.
Started service requests are not cancelled. Cache query: grsshopper-editor.js `.19`.


## Calendar caches/ranges and queued upload regressions — 2026-11-23

`node --test tests/calendar-subscriptions.test.cjs tests/calendar-browser.test.cjs tests/grsshopper-editor.test.cjs tests/calendar-ics.test.cjs`
passed 81/81, zero failures/skips. Nine new cases cover feed/session/server cache
identity, superseded/cleared/expired reads, overnight/multi-day/all-day overlap
with exclusive ends, and older uploads completing after a new selection, Clear,
account change or session expiry. HTTP, storage, uploads and vendor editor effects
are mocked; no live requests or writes. Browser/live-service checks were not run.

Subscription cache identity includes the captured OAuth issuer session, account
key, feed URL and proxy. Request tickets reject superseded completions and clearing
expires pending tickets. Cache data/credentials remain module-private and unpersisted.
Calendar display uses interval overlap; a missing all-day end means one local day,
a missing timed end means a point event. Date-only all-day bounds use local dates.
Queued upload completion clears only its original still-owned selection. A per-
selection pending lock prevents duplicate dispatch; old failures cannot replace
current feedback. Started uploads are not cancelled or automatically retried.
Changed application scripts use cache marker `2026-11-23.20`.


## Slide editor views — browser pending (2026-11-23.21)

Open [Slide editor views](https://localhost:51888/tests/slides-views.browser.html).
Expected: PASS, 15 checks. Then inspect all four layouts using the View selector;
drag slides in the sorter, use Ctrl/Cmd/Shift selection and move controls, and
verify that switching back preserves the selected slide, its content and notes.
Double-click or press Enter on a sorter thumbnail to return to Slide only.
Outline is a selectable text overview, not a second text editor.

The fixture uses the real rebuilt embedded editor, locally served vendor modules,
local Yjs data and browser DOM. It does not connect a provider or write storage.
Browser layout, actual vendor integration and drag events remain user-pending.
No browser was operated by the agent. Ordinary CList Slides uses the same bundle.

`npm --prefix slides/clist-slides-poc run build:embed` completed successfully.
`node --test tests/slides-views.test.cjs tests/slides-find-replace.test.cjs tests/slides-layout.test.cjs tests/slides-io.test.cjs tests/slides-recovery.test.cjs tests/slides-recovery-worker.test.cjs tests/slides-recovery-startup.test.cjs`
passed 42/42, zero failures/skips. Four new Node cases cover view selection/guards,
outline updates/literal text, stale cleanup and sorter-grid hit testing using a
simulated DOM. Existing slides recovery, IO, layout and find/replace tests remain
passing; the startup fixture accepts the new cache-query format without weakening
its recovery assertions. This is a focused run, not a new full-suite result.


### Slides canvas cleanup — browser pending, 2026-11-23.22

The slide label, interaction hint, dimensions and object count now live in the
editor information footer outside canvas-space. The slide viewport and the notes
area (in Slide + notes) remain in canvas-space. Text buttons, including generated
dialog/thumbnail controls, include btn-small. Icon-only toolbar behavior is retained.
The embedded bundle was rebuilt successfully. Six focused view/startup Node tests
passed. Open tests/slides-views.browser.html at marker `.22`: expected PASS, 18
checks, then inspect footer/canvas spacing manually. Browser evidence pending.


### Slides rail simplification — browser pending, 2026-11-23.23

Add slide/Duplicate now use the standard compact btn-small sizing without the
full-width btn overrides. Thumbnail frames have one square-cornered outline,
coloured for selection, with the slide number at the upper left outside the frame.
The up/down buttons and canvas-bottom (including dimensions/object counts) are
removed from markup and rendering. Reordering remains available through dragging
and Alt+Up/Down; the existing thumbnail/multiple-selection browser fixtures now
use that keyboard path instead of removed buttons. No browser results claimed.
The embedded build and six focused view/startup Node tests pass. Run
slides-views.browser.html at marker `.23` (18 checks), then inspect compact
buttons/frame spacing and sorter dragging. Earlier `.21`/`.22` descriptions are
historical and superseded by this layout update.


Slides views fixture correction `.24`: the `.23` text-button assertion incorrectly
counted the Material Icons ligature `search` as a text label. The check now excludes
icon markup while still requiring btn-small on text buttons and reports offending
labels. PASS/FAIL is above the editor, failures include message plus stack, and
module loading is caught visibly. Application bundle is unchanged at `.23`.
Expected remains 18 checks; browser rerun pending. Inline script syntax checked.


Slides rail/footer `.25` supersedes prior button sizing requests: Add slide and
Duplicate use class=btn, Delete uses btn btn-secondary, with no rail-specific
button sizing overrides. The SLIDES heading is removed. Remaining footer metadata
stays mounted for existing control references but is hidden with display:none.
The rebuilt bundle and six focused Node checks pass. Browser fixture `.25` expects
21 checks (browser pending); `.24` previously passed 18 user-reported checks.


## Shared compact-button styling — browser pending, 2026-11-23.26

Compact actions use `.btn-small` as a complete style, sharing the `.btn` base
appearance/padding/radius/margins and hover/disabled/active behavior, with 0.8rem
text. Transfer rows, Slides controls and legacy compact account/navigation,
collection, chat and modal actions opt into the class. Container-specific action
font-size/padding overrides were removed. Layout, icon artwork/thumbnail frames
and vendor-owned widgets retain separate geometry. No data contracts changed.

Embedded Slides build succeeded. The full `node --test tests/*.test.cjs` run
passed 1428/1428, zero failures/skips. The web-page view test now expects btn-small;
its behavior assertions remain unchanged. This is Node evidence, not visual proof.
Open slides-views.browser.html at `.26`: expected PASS, 21 checks. In the normal
application, also inspect editor transfer choices, Accounts/Options, collection
choices and chat cards for uniform compact actions. No browser/live-service
checks were run by the agent. Prior layout/class instructions are superseded.


## Slides two-level menus — browser pending, 2026-11-23.27

Slides defaults to Slide only. The top menu starts with View and New Slide;
both menu rows use the same slide-menu-bar/tools classes. The default lower
row contains Add Slide, Duplicate and Template. Template reveals the existing
next-slide layout chooser, including registered layouts; it does not create a
parallel template system. Existing toolbar nodes/handlers are moved into groups.
Text selection activates Text, other/multiple objects activate Arrange, and clear
selection restores New Slide. A manually chosen top-level group persists until
the object selection changes. Insert/Present expose their existing actions.

The host write-title-row is hidden on Slides initialization without deleting its
metadata; normal editor switching restores other editors' chrome. Slide numbers
have explicit dark foreground on the existing light rail. Slides select controls
use the compact button's font, padding and height. Both rows scroll horizontally
on narrow screens. View/menu choices remain local and do not change deck data.

Embedded build succeeded. `node --test tests/slides-menu.test.cjs tests/slides-views.test.cjs tests/slides-find-replace.test.cjs tests/slides-layout.test.cjs tests/slides-io.test.cjs tests/slides-recovery.test.cjs tests/slides-recovery-worker.test.cjs tests/slides-recovery-startup.test.cjs`
passed 44/44, zero failures/skips. Node uses simulated controls; it is not browser
layout evidence. Open slides-views.browser.html at marker `.27`: expected PASS,
29 checks. Inspect menus/number contrast in the fixture and verify the title row
is absent in normal CList Slides and returns when switching to another editor.
No browser or live-service tests were run by the agent; user results pending.


Slides menu stacking `.28`: removed the legacy two-column toolbar rule and made
each slide-menu-bar span the full grid width. The browser fixture adds an actual
bounding-box stacking check: expected PASS, 30 checks. Build succeeded; two focused
menu Node cases pass. Browser layout remains user-pending; no full sweep repeated.


Slides correction `.29` supersedes the unrequested category/context changes in
`.27`/`.28`: only New Slide is added alongside View; Insert/Text/Arrange/Present
category buttons and automatic category switching are removed. All original icon
controls remain visible in their original order in the upper bar. The lower bar
retains the requested Add Slide/Duplicate/Template actions. The original wrapping
icon layout is retained; zoom controls are a non-shrinking horizontal group, so
Fit cannot stack vertically. Other previously requested view/title/rail/button
changes remain. Build and eight focused menu/view/startup Node tests pass.
Browser fixture `.29` expects 32 checks, including original-icon presence and
one-line zoom controls. Browser pending. Nothing committed/pushed.


Slides dropdown/template adjustment `.30`: the visible View label is removed;
the first option reads View slide only. Select appearance (including a thin border)
is centralized in the shared Slides select rule; contextual rules retain layout
widths only. Choosing a visible template dispatches the existing Add Slide handler
once with the selected layout, then hides the chooser. Reopening clears its active
selection so the same template can be chosen again. Hidden/stale changes cannot
insert a slide. The existing catalog/saved-layout insertion paths are reused.
Seven focused menu/view Node cases pass; embedded build succeeded. Browser fixture
`.30` expects 36 checks, including blank-template insertion; browser pending.


Slides requested Insert menu `.31`: Insert immediately follows New Slide. Its
lower row contains Shape, Image and Text; Shape toggles the existing shape-icon
palette, while Image/Text reuse their original controls and handlers with the
requested text labels. Other toolbar icons/order remain unchanged. Switching
back to New Slide restores its three actions. No automatic category switching
or additional menu categories were added. Build and eight menu/view Node cases
pass; browser `.31` expects 40 checks, pending user report.


## Slides wide insertion pickers — browser pending, 2026-11-23.32

Shape opens a wide modal with simple outline SVG previews and labeled selection
buttons from the existing validated shape catalog. Image opens a wide modal with
local file selection, preview, editable frame width/height, Fit/Fill crop mode,
horizontal/vertical crop controls and alt text. Image libraries is a disabled
future-source option, not a functioning connector. No new menu categories added.
The host reuses showModal(...,{wide:true,hideDefaultClose:true}); picker Cancel
closes only its own shell. The source shape catalog and right-column crop data
are reused rather than replaced. Modal-source file decoding and destination guards
reject closed/replaced/session/slide targets and superseded reads before insertion.
Dialogs do not modify the deck until a shape is chosen or Insert image is pressed.

Build: `npm --prefix slides/clist-slides-poc run build:embed` succeeded.
`node --test tests/slides-insert-picker.test.cjs tests/slides-menu.test.cjs tests/slides-views.test.cjs tests/slides-find-replace.test.cjs tests/slides-layout.test.cjs tests/slides-io.test.cjs tests/slides-recovery.test.cjs tests/slides-recovery-worker.test.cjs tests/slides-recovery-startup.test.cjs`
passed 50/50, zero failures/skips. New picker Node cases mock file decoding,
insert effects and the modal shell; real browser image decoding is not inferred.

Open slides-views.browser.html at `.32`: expected PASS, 47 checks. Its real local
embedded editor/Yjs/DOM tests use a fixture modal shell with shared wide-modal CSS
and a locally generated PNG; no providers, real file/storage writes or external
service requests. In normal CList also inspect actual wide-modal sizing, keyboard
interaction, shape appearance, file chooser/preview, frame/crop controls and Cancel.
Browser results remain pending until reported; no browser operated by the agent.


## Clickable shapes and rectangle cropping — browser pending, 2026-11-23.33

Shape previews themselves are clickable/focusable choices with accessible names;
visible shape-name buttons are removed. Image selection uses a movable/resizable
rectangle over the original source. Corner handles resize; dragging moves; arrows
move and Shift+arrows resize. Done previews the selected region, then Insert image
adds it. Adjust crop returns to the source. Image-library options remain unavailable.

Existing images use Crop image in the right-hand controls or a double-click.
The rectangle appears directly on the slide; Done/Cancel crop actions appear in
the lower menu row. Done commits one undoable crop; Cancel changes no document
fields. Source image data is retained, so cropping is nondestructive. It updates
existing frame/cropImageWidth/cropImageHeight/cropX/cropY/imageFit/aspectRatio fields,
not a new bitmap/schema. Previous slider controls are removed. Ownership checks
reject replaced/locked/changed image, slide/document/session and disposal targets.

Embedded build succeeded. `node --test tests/slides-crop.test.cjs tests/slides-insert-picker.test.cjs tests/slides-menu.test.cjs tests/slides-views.test.cjs tests/slides-find-replace.test.cjs tests/slides-layout.test.cjs tests/slides-io.test.cjs tests/slides-recovery.test.cjs tests/slides-recovery-worker.test.cjs tests/slides-recovery-startup.test.cjs`
passed 53/53, zero failures/skips. New Node cases cover normalized crop geometry,
corner clamps, field round trips, pointer staging/keyboard movement and stale Done;
file decoding/deck insertions/modal shell are mocked in picker unit cases.

Open slides-views.browser.html at `.33`: expected PASS, 52 checks. It uses real
local vendor/Yjs/DOM with a fixture modal shell and locally generated PNG. Browser
checks include modal rectangle Done, source retention and direct-slide Cancel/Done.
Manual: drag/move/resize with pointer/touch in both places, check the crop against
the rendered result, and test cancellation and undo in normal Slides. Browser and
live-service outcomes remain user-pending; no browser operated by the agent.


Crop keyboard routing fix `.34`: user `.33` browser failed when crop Cancel
vanished after arrow resizing. The editor's capture-phase keyboard handler ran
object movement before the crop handler, invalidating the captured image. Crop
stage keys now bypass that handler. A new Node regression failed before the fix
and passes after; normal object routing remains checked. Eight focused crop/picker
Node cases and the embedded build pass. Browser `.34` expects 53 checks, adding
explicit verification that resizing the rectangle leaves image data/control
ownership intact until Done. Browser pending; `.33` is a reported failure.


User-reported Slides browser PASS: 53 checks at `2026-11-23.34`, including
rectangle cropping, direct-slide Done/Cancel, wide pickers and document preservation.
This supersedes the pending status for `.34`; live collaboration/storage remain
outside that fixture.


## Shape background and crop-grip routing — browser pending, 2026-11-24.1

Shape choices now explicitly use a transparent background in normal/hover/active
states, with a visible keyboard focus outline. Crop-stage pointer presses bypass
the canvas capture-phase background handler, so pressing a grip does not deselect
the image and expire crop mode. The new routing regression failed before the fix
and passes after; ordinary background deselection is still exercised.

Embedded build succeeded; `node --test tests/slides-crop.test.cjs tests/slides-insert-picker.test.cjs`
passed 9/9, zero failures/skips. Browser fixture at `.1` expects 55 checks, adding
transparent shape background and synthetic grip-press routing. Synthetic capture
is stubbed in that check because trusted pointer capture requires actual input.
Manually press/hold/drag the corners and move the crop rectangle on the slide as
well as in the modal; fixture success alone is not a real-pointer test. Browser
and manual results remain user-pending. No files staged, committed or pushed.


## Slide body dragging and native text selection — browser pending, 2026-11-24.2

Removed separate Move handles. Images and shapes delegate body presses to the
existing movement controller; text contents preserve native pointer defaults for
caret placement and drag selection (including Shift). Text-box borders can move
the box, while resize and crop controls retain their separate behavior.

Embedded build succeeded. Focused Node command:
`node --test tests/slides-object-pointer.test.cjs tests/slides-crop.test.cjs tests/slides-insert-picker.test.cjs tests/slides-menu.test.cjs tests/slides-views.test.cjs`
passed 21/21. The browser fixture now expects 58 checks, including synthetic image
body movement and unprevented text presses. Real mouse-held dragging, cursor
placement and text-range selection require user checks; synthetic events cannot
establish native text selection. No external services or storage writes tested.
The user reported the previous `.1` fixture passed 55 checks.


Browser fixture correction (2026-11-24.3): the text-pointer check now uses the
text box inserted on the active second slide. The original outline text belongs
to the first slide and has no mounted node while the second is active. Expected
count remains 58; browser rerun pending. Production code unchanged.


## Text-box hold to move — browser pending, 2026-11-24.4

Holding still over text for 450 ms starts the existing whole-object drag.
Quick release keeps caret placement; immediate movement beyond five pixels keeps
native text selection. Release/cancel, a new press, visibility/window changes,
view disposal and expired ownership cancel pending holds. Images/shapes still
move immediately. The prior `.3` browser fixture passed 58 checks per user.

Focused pointer/crop Node checks passed 11/11. Browser fixture `.4` expects 59
checks including synthetic held-text movement. Trusted mouse caret/selection and
hold gestures remain user-pending; capture is stubbed for synthetic pointer input.


## Shape rotation handle — browser pending, 2026-11-24.5

Removed the Objects section from the right inspector. Selected unlocked shapes
have a short stem and circular rotation handle; horizontal screen movement rotates
clockwise to the right and counterclockwise to the left, with continuous angle
wrapping. Existing rotation data, undo transactions and pointer cleanup are reused.
The handle also supports Left/Right keyboard adjustments, and is hidden for
multiple selections and presentation mode.

Embedded build succeeded. Focused rotation/pointer/crop Node checks passed 12/12:
`node --test tests/slides-rotation.test.cjs tests/slides-object-pointer.test.cjs tests/slides-crop.test.cjs`.
Browser fixture `.5` expects 63 checks. Synthetic rotation routing stubs capture;
manual held-pointer rotation remains pending. The user reported `.4` passed 59
checks. No external services or storage writes exercised.


Browser fixture correction (2026-11-24.6): menu-selection check now focuses the
actual text editor instead of clicking the removed Objects panel row. Expected
count remains 63; browser rerun pending. Production code unchanged.


## Shared image/text rotation handles — browser pending, 2026-11-24.7

The existing shape rotation handle is now shared by images and text boxes, with
object-specific accessible labels. Double-clicking an image rotation handle does
not trigger image cropping. Existing lock/multiple-selection/presentation rules
and data/undo behavior remain shared. The user confirmed real shape dragging
works and reported the prior fixture passed 63 checks.

Embedded build succeeded; focused rotation/pointer/crop Node checks passed 12/12.
Browser fixture `.7` expects 69 checks, adding visible handle and both rotation
directions for images/text without changing their position or size. Manual image
and text rotation remains pending. No external requests or storage writes tested.


## Border resizing — browser pending, 2026-11-24.8

Shapes, images and text boxes have full-length four-edge resize hit areas, with
horizontal/vertical double-arrow cursors. Left/right change width independently;
top/bottom change height independently. The opposite edge stays fixed, including
rotated objects. Existing lower-right resize, movement, crop and rotation controls
remain. Edge resizing uses existing captured pointer/undo and lock guards.

Embedded build succeeded. Focused edge-resize/rotation/pointer/crop Node checks
passed 15/15. Browser fixture `.8` expects 84 checks including each object's four
edges and cursor styles. Synthetic capture is stubbed; manually check real edge
drags, rotated objects, text selection and cropped images. Prior `.7` passed 69
checks per user. No external requests or real storage writes exercised.


Browser fixture correction (2026-11-24.9): repeated fixed-pixel shrinking could
reach the cropped image minimum before the last edge test. A Node reproduction
confirmed that limit. Each fixture drag now uses 20% of its remaining slide-unit
size above the minimum, converted to screen pixels. Expected count remains 84;
browser rerun pending. Production code unchanged.


## Image Resize/Crop handle mode — browser pending, 2026-11-24.10

Selected images show Resize/Crop buttons in the lower menu, defaulting to Resize.
Resize scales source dimensions with the frame, preserving an existing crop;
corners preserve the current frame ratio and edges stretch one axis. Crop keeps
source dimensions fixed while changing the frame, with crosshair cursors. The
existing Crop image rectangle/Done/Cancel workflow remains separate. Mode is local
UI state, captured at pointer start; changing it stops the active gesture.

Embedded build succeeded. Focused image-mode/edge/pointer/crop/menu Node checks
passed 21/21. Browser fixture `.10` expects 88 checks, including default selection,
resize crop-fraction preservation, fixed-source cropping and text-selection hiding.
Manual corners/edges and visual behavior remain user-pending. The user reported
`.9` passed 84 checks and confirmed border resizing works. No external requests
or real storage writes exercised.


## Centered image mode and simplified inspector — browser pending, 2026-11-24.11

Resize/Crop is centered in the lower menu using equal outer grid columns, keeping
existing menu options on the left. Removed Position and size and its numeric-field
listeners; pointer movement, edge/corner sizing and rotation handles remain.
Embedded build succeeded; focused image-mode/menu/edge/rotation Node checks passed
11/11. Browser fixture `.11` expects 90 checks, adding toggle alignment and absent
geometry section. The user reported `.10` passed 88 checks. Browser layout rerun
pending; no live services or storage writes exercised.


## Toolbar alignment and Themes dialog — browser pending, 2026-11-24.12

Upper controls after the last divider (presentation and zoom) reuse their existing
nodes in a right-aligned group. The lower bar has a right-aligned Themes button
and the original theme select; the Resize/Crop group retains its centered column.
The original Themes inspector section is replaced by these controls.

`src/theme-picker.js` owns the wide dialog, theme selection, four live colour
swatches/pickers, named custom palette draft, Close and the existing Save design
as layout handoff. editor.js validates saved themes through the shared catalog
validator. Custom palettes are stored as `saved-theme:<id>` entries in the existing
Yjs slide-design map and selected via its existing theme entry. They survive native
presentation save/load; this is not a separate cross-presentation theme library.
Captured document/session/modal ownership and newer-theme checks reject stale saves.

Embedded build succeeded. Focused theme-picker/menu/image-handle Node checks
passed 11/11:
`node --test tests/slides-theme-picker.test.cjs tests/slides-menu.test.cjs tests/slides-image-handle-mode.test.cjs`.
Browser fixture `.12` expects 100 checks, adding alignment, the wide dialog,
selection/swatch preview, custom theme storage/native Yjs round-trip/reselection
and mocked layout handoff. Actual layout storage, modal application integration,
live collaboration and normal-app interaction remain user-pending. No external
requests or real storage writes exercised. The user reported `.11` passed 90 checks.


Upper toolbar correction (2026-11-24.13): Find is mounted after the menu builder;
it previously appended beside the right group, occupying the bar's right edge.
Find now uses that group when present, retaining the standalone toolbar fallback.
Embedded build succeeded; Find/menu/theme Node checks passed 12/12. Fixture `.13`
still expects 100 checks and now asserts Find is inside the group. Browser rerun
pending after `.12` failed the right-alignment assertion.


Theme dropdown containment (2026-11-24.14): the lower-bar theme group is bounded
to its grid column; its select now shrinks instead of inheriting nonshrinking
full-width form-field sizing, and the group can wrap when needed. Removed its
trailing select margin. Embedded build succeeded; no JavaScript behavior changed.
Fixture `.14` expects 102 checks, adding dropdown containment at normal and 460px
editor widths. Browser checks remain pending. The user reported `.13` passed 100
checks and confirmed the wide Themes dialog works, but found normal-app overflow.


## Separate colour themes and slide designs — browser pending, 2026-11-24.15

Themes now has distinct Colour Themes and Slide designs columns (stacked on small
screens). The colour selection/palette draft/save action stays on the left. The
right lists catalog and registered saved designs by literal name, explains that
designs are selected when creating slides, and uses the existing save-layout
handoff under Save current slide as a new design. Modal ownership now also
captures the original slide. Lower-menu labels are Blank Slide and Slide Design;
existing insertion paths are preserved.

Embedded build succeeded. Focused theme/menu/image-mode Node checks passed 11/11.
Fixture `.15` expects 105 checks for column/action separation, named design list,
creation guidance and labels. Browser rerun pending; actual layout persistence
remains outside this mocked layout handoff. The user reported `.14` passed 102
checks and confirmed the Themes modal works. No external requests or real writes.


## Object clipboard pointer placement — browser pending, 2026-11-24.16

Reused native copy/cut/paste event handlers and existing Yjs object/text/reference
cloning. Object paste now places the selection's bounding box at the last mouse
position on the active slide, clamped to its edges, instead of using only the
source offset. Pointer ownership includes the document and resets on replacement.
Text-editing clipboard behavior remains native; select a whole text box (hold or
Escape from text editing) to copy/cut the object. Existing offset fallback is
retained when no pointer position exists for the active slide.

Embedded build succeeded. Focused clipboard/pointer Node checks passed 9/9:
`node --test tests/slides-clipboard.test.cjs tests/slides-object-pointer.test.cjs`.
Run `https://localhost:51888/tests/slides-clipboard.browser.html`, marker `.16`,
expecting 14 checks. It uses the real editor/Yjs/clipboard event handlers but only
synthetic DataTransfer objects; no OS clipboard changes, requests or storage writes.
Manual Ctrl/Cmd+C/X/V for all three object types, native text selection and grouped
placement remain user-pending. The broader views fixture retains 105 checks and is
not required for this focused clipboard step. User reported `.15` passed 105 checks.


Clipboard fixture correction (2026-11-24.17): inject controlled clipboardData into
dispatched events rather than depending on browser-created synthetic ClipboardEvent
payload permissions. Added selection/status diagnostics. Production code unchanged;
the `.16` copy assertion failed and `.17` rerun remains pending, expecting 14 checks.
Real OS clipboard/keyboard behavior still requires manual testing.


## Native object clipboard focus routing — browser pending, 2026-11-24.18

The user reported actual Ctrl+C/V pasted old text despite `.17`'s 14 synthetic
checks. Copy previously listened only on the editor root; native page-targeted
copy events could bypass it. Copy now uses a document capture listener scoped to
the focused editor, shared with cut ownership checks. Focused native text fields
and other editors retain their clipboard behavior. Whole-object focus clears old
DOM text selections; page-routed paste also accepts focused slide objects.

Embedded build succeeded; clipboard/pointer Node checks passed 10/10. The focused
clipboard browser fixture `.18` expects 16 checks, now routing copy/cut/paste via
body and checking old text selection cleanup and outside-focus exclusion. This
reproduces the old root-listener gap but still uses controlled clipboard payloads.
Actual Ctrl+C/X/V after selecting shapes/images/text boxes remains user-pending.
No OS clipboard, external services or real storage writes touched by checks.


## Lower-menu search — browser pending, 2026-11-24.19

Find/replace controls now mount in the lower menu instead of the right inspector.
While open, CSS temporarily replaces the normal lower menu contents; Done or
Escape from a search field restores their current state, including Themes.
Presentation mode also closes search. Query/replacement fields have placeholders
and aria-labels rather than visible labels/title tooltips. Slides text/search
inputs share the existing menu select font/padding/height sizing. Search matching,
replace/undo, locked-text guards and result navigation retain their existing paths.

Embedded build succeeded. Focused Find data/view/menu Node checks passed 11/11:
`node --test tests/slides-find-view.test.cjs tests/slides-find-replace.test.cjs tests/slides-menu.test.cjs`.
Run `https://localhost:51888/tests/slides-find-replace.browser.html`, marker `.19`,
expecting 30 checks. It exercises the real embedded editor/Yjs/search UI and adds
lower-menu placement, Themes replacement/restoration, placeholder/aria labeling
and field/button height checks. No collaboration, external services or storage
writes. Browser layout/normal-app checks remain user-pending. The user reported
the `.18` synthetic clipboard fixture passed 16; real Ctrl+C/V remains unconfirmed.


Slide design editing part 1 checkpoint (2026-11-24): user reported the lower-menu
search fixture `.19` passed all 30 checks. Earlier user-reported browser passes
include the 105-check views fixture `.15` and 16-check controlled clipboard fixture
`.18`. These are separate fixture results, not live collaboration or OS clipboard
validation; the reported actual Ctrl+C/V fix still awaits explicit manual confirmation.
The latest embedded build and focused 11-check Find data/view/menu Node run passed.
Further slide editor design editing is planned after this first checkpoint.


## Selected-text formatting — browser pending, 2026-11-25.1

Selecting a nonempty range in a single text box shows a contextual lower-menu
formatting group. Existing font/size/text-colour inputs move there; size arrows
and a highlighting colour input are added. Changes apply a slideTextStyle mark to
the selected range, preserving other text and existing marks. Controls remain
available while focus moves to them; shape/image selection or a collapsed range
restores the normal menu. Search temporarily takes precedence over this group.

`src/text-format.js` validates fonts, sizes (8–200 px) and hex colours, builds its
mark from the host's existing TipTap Mark runtime, and owns contextual controls.
Presenter/standalone HTML and PowerPoint run capture retain supported inline
formatting. Native Yjs snapshots retain marks. This does not establish live
collaboration compatibility with older clients that lack the new mark schema.

Embedded build succeeded. Focused formatting/search Node checks passed 9/9:
`node --test tests/slides-text-format.test.cjs tests/slides-find-replace.test.cjs tests/slides-find-view.test.cjs`.
These include the actual shared vendor Mark factory, safe attributes, presenter
rendering and PowerPoint run mapping, with a minimal DOM fixture for export reads.
Run `https://localhost:51888/tests/slides-text-format.browser.html`, marker `.1`,
expecting 18 checks. Browser selection, toolbar focus, rendering/zoom, undo/redo,
locked guards, native save/load and standalone HTML remain pending. Manual mouse
selection/colour pickers and actual PowerPoint export are separate checks. No
external requests, downloads or real storage writes performed.


Formatting fixture correction (2026-11-25.2): the fixture clicked Next before the
150 ms search debounce enabled it. It now uses Enter for immediate search and real
text-range selection. The focused Find view test covers Enter while Next remains
disabled. Expected browser count remains 18; production code unchanged, rerun pending.


Formatting fixture measurement update (2026-11-25.3): after `.2` failed the inline
zoom assertion, let rendering/ResizeObserver settle and check explicit 50%/100%
zoom instead of measuring initial fit during synchronous formatting changes. The
assertion reports actual/expected sizes and span styles on failure. Production
code unchanged; count remains 18 and browser rerun is pending.


Inline scale correction (2026-11-25.4): `.3` measured 18px rather than 20px at
50%, and 36px rather than 40px at 100%. Live inline text now uses the explicit
pixel scale from zoom.js instead of container-query font resolution. The existing
ResizeObserver also observes the slide and updates that scale for independently
sized/fullscreen slides. Exported HTML retains a container-query fallback where
no live editor scale exists. No compensating browser-specific multiplier is used.
Embedded build succeeded; focused zoom/format/search Node checks passed 11/11.
Browser fixture `.4` still expects 18 checks; measured font scaling rerun pending.


Font comparison refinement (2026-11-25.5): `.4` still returned 18/36px for nominal
20/40px. Compare formatted text against a fixed-pixel reference span in the same
DOM context and independently require doubling from 50% to 100%. Report reference
font sizes and the live scale variable to distinguish browser text zoom from
application scaling; no production change is inferred yet. Browser rerun pending,
18 checks. This preserves the scaling assertion rather than imposing an arbitrary
compensation for a possible browser font zoom.


## Contextual rich-text icons — browser pending, 2026-11-25.6

Moved the original Bold, Italic, Add link, Unlink, Numbered list and Bulleted list
buttons to the right of the font/size/colour/highlight controls in the contextual
lower toolbar. The same nodes and handlers are reused; they no longer occupy the
upper menu. Toolbar enablement includes the moved controls, including locked text.

Embedded build succeeded. Formatting/Find data/view Node checks passed 10/10,
including existing-node placement/handler preservation. Formatting browser fixture
`.6` expects 19 checks, adding exact icon placement/order. Browser rerun pending;
normal-browser icon actions remain user checks. The user reported `.5` passed all
18 checks; both formatted and fixed-size reference fonts measured 18/36px against
nominal 20/40px, confirming matching browser text scaling and correct doubling.
No external requests or real storage writes performed. No commit/push requested.


## Small link modal and retained formatting selection — browser pending, 2026-11-25.7

Add link now uses `src/link-picker.js` in the existing modal shell at normal width,
with URL, literal display text, optional title, new-tab choice, Apply link and
Cancel. The host modal adapter accepts `{wide:false}` while existing callers remain
wide by default. Removed the old inline URL strip. Submit captures and validates
the original editor/document/slide/session and text document; stale text cannot
be overwritten. Cancel restores the original unchanged selection. Link title is
an optional Link-mark attribute, retained by native snapshots and presenter HTML.

Bold/italic/list commands and inline font/colour changes now use mapped editor
selection after the transaction and synchronously restore editor focus/range,
allowing consecutive commands without selecting the text again. Link insertion,
changed literal display text and unlink also retain the resulting selected range.
Existing formatting marks survive unchanged-text links and are retained from the
first selected text run when replacing link display text.

Embedded build succeeded. Focused link/format/Find-view Node checks passed 9/9:
`node --test tests/slides-link-picker.test.cjs tests/slides-text-format.test.cjs tests/slides-find-view.test.cjs`.
Formatting browser fixture `.7` expects 29 checks, adding sequential formatting,
list mapping, small modal fields, validation, title/target, literal replacement,
Cancel and stale-text protection. Browser/manual behavior remains pending. The
user reported `.6` passed 19. No external requests or real storage writes tested.


Link alt text (2026-11-25.8): the small link modal has an optional Link alt text
field, stored as Link-mark ariaLabel and emitted as the anchor's aria-label (HTML
alt is for images). Native snapshots and presenter/standalone HTML retain it.
Build and seven focused link/format Node tests passed. Formatting fixture `.8`
expects 30 checks, adding live/native/export accessible-label coverage; browser
rerun pending. The user reported `.7` passed 29 checks. Nothing committed.


## Whole-box formatting and grow/shrink Fit — browser pending, 2026-11-25.9

A selected text box now shows lower-menu formatting even with an empty text
selection. Empty-range commands temporarily select all text and restore a caret;
nonempty ranges retain range-only formatting. Whole-box font/size/colour changes
also update existing box defaults and override inline styles across all text.
Whole-box link editing captures the full text and restores the caret on return.

Fit moves into the lower toolbar. It binary-searches the largest fitting base
size across 8–200 px, growing or shrinking as needed. Measurement temporarily
previews base and inline font sizes and restores DOM styles; one owned document
transaction commits the base size and proportional inline size changes. Existing
font styles/colours and text are preserved; explicit inline font sizes clamp to
the supported range. Empty text and locked boxes are skipped. Layouts/Text are
removed from the inspector; the Themes modal still saves designs via the host
callback and existing layout storage/import APIs remain.

Embedded build succeeded; focused Fit/format/link Node checks passed 9/9:
`node --test tests/slides-fit.test.cjs tests/slides-text-format.test.cjs tests/slides-link-picker.test.cjs`.
Formatting fixture `.9` expects 36 checks, adding whole-box scope, Fit placement,
removed inspector sections, growing/shrinking real DOM text and range scope after
whole-box edits. Browser and manual measurements remain pending; no external
requests or real storage writes tested. The preceding alt-text `.8` check has not
been reported separately, and remains included in this fixture.


## Clear highlighting, half-size Fit and persistent object menus — pending, 2026-11-25.10

No highlight clears the highlightColour mark attribute for the selected range or
whole box while preserving other marks. Fit searches in 0.5-size units and rounds
scaled inline sizes to the nearest half within existing limits; displayed size
values also round to half steps to avoid floating-point tails.

`src/object-format.js` moves existing Fill/border and Arrange controls into the
lower menu, reusing handlers and enablement. Text-box formatting stays alongside
object controls; shapes show fill/border and Arrange; images retain Resize/Crop
plus Arrange. Selection state controls visibility until deselection, with Search
still temporarily taking priority. No Arrange operation semantics changed.

Embedded build succeeded; six focused Fit/format Node checks passed. Formatting
fixture `.10` expects 43 checks including clearing range/whole highlighting,
half-size values, persistent shape colour/Arrange, image Arrange and deselection.
Browser rerun pending. The user reported `.9` passed all 36 checks. No external
requests or real storage writes tested; nothing committed or pushed.


## Explicit Arrange mode — browser pending, 2026-11-25.11

Arrange commands are hidden by default. A top-menu Arrange button appears for
selected text boxes/shapes/images; clicking it replaces lower-menu contents with
Arrange controls. The mode retains its captured object owner through formatting,
locking and selection expansion while that object remains selected. Deselecting
that object, switching to a different one or replacing its document resets the
mode. Search can temporarily supersede Arrange and restore it on Done.

Embedded build succeeded; focused object-menu/format/Fit Node checks passed 8/8.
Formatting fixture `.11` expects 46 checks, adding explicit opening, command
persistence, image mode replacement and deselection reset. Browser rerun pending.
The user reported `.10` passed 43 checks but found the always-expanded Arrange UI
broke the normal display; this replaces that design. No external requests/writes.


Lower property label layout (2026-11-25.12): Fill/Fill colour/Border/Border colour/
Border width labels and their controls use nonshrinking, nonwrapping inline groups.
A horizontal divider separates the text-format row from shape properties when
both are present, without adding a divider to standalone shape or Arrange views.
CSS-only behavior change; embedded build succeeded. Formatting fixture `.12`
expects 48 checks, adding label nonwrapping and the divider. Browser rerun pending.
The user reported `.11` passed 46 checks. Nothing committed.


Single-line lower menu (2026-11-25.13): remove full-width group bases and wrapping
from lower menu controls, including object colours and Arrange. Colour controls
size to their contents instead of a narrow shrinking wrapper. The lower bar uses
horizontal scrolling when needed; labels/controls do not stack. The separator is
now vertical between text and object properties. Search fields/actions/results
also remain on the strip; results have a bounded horizontal scroller.
CSS-only behavior change; embedded build succeeded. Formatting fixture `.13`
expects 50 checks, adding one-line alignment and narrow-editor horizontal overflow.
Browser rerun pending; user reported `.12` passed 48 but normal UI still stacked.
Nothing committed or pushed.


Lower-menu row correction (2026-11-25.14): `.13` failed line alignment because the
old .text-format-controls sidebar rule still supplied flex-direction:column.
Explicit row direction now overrides it for moved colour controls and Arrange
groups. Fixture also checks row direction; expected count remains 50. Build passed;
browser rerun pending. Nothing committed.


## Divider order, contextual images and Format Slide — pending, 2026-11-25.15

Place the text-format group immediately before object properties, so the vertical
divider is between the groups rather than at the strip's beginning. The Image
inspector section moves intact into contextual lower-menu image properties, with
single-row description input and existing crop/replace/aspect/mode handlers.

`src/slide-format.js` shows Format Slide in the top bar only without object
selection. It opens the existing background-colour control in the lower bar, plus
Use theme colour to delete the current slide's background override. The button
toggles the view; New Slide/Insert leave it, and selecting an object closes it.
No new persisted slide properties or geometry changes are introduced.

Embedded build succeeded; focused slide/object/format Node checks passed 8/8.
Formatting fixture `.15` expects 55 checks, strengthening divider position and
adding Format Slide visibility/open/colour/reset/selection closure. Browser rerun
pending. The user reported `.14` passed 50 checks but the divider was visibly at
the beginning, which the previous border-only assertion did not detect. No
external requests or real storage writes; nothing committed or pushed.


Upper icon cleanup (2026-11-25.16): retire the old direct upper-menu object-action
icons and their empty separators. Keep their bound command nodes for existing
keyboard/internal dispatch. Contextual Arrange/Format Slide and right-group
presentation/zoom/search remain. CSS-only change; embedded build succeeded.
Formatting fixture `.16` expects 57 checks, adding hidden old icons and retained
right-group controls. Browser rerun pending; user reported `.15` passed 55 checks.
Nothing committed or pushed.


## Shared collaborative editor access — browser pending, 2026-11-25.17

The right-main-command Share button reads the active handler's optional getSharing
capability. It is hidden for ordinary/local/unready resources. Collab, LaTeX,
Slides and Etherpad expose captured resource descriptors. Editor switching and
connection chrome updates refresh visibility; clicks revalidate ownership.

`editor-sharing.js` reuses the real collab_share controller/view/requests, shared
clipboard and existing publication composer. Modal headings are Share this <editor
name>, followed by literal document title and supported links. Realtime editors
reuse anonymous-read settings and read-only checking. Etherpad supplies its existing
pad link with accessSettings:false, avoiding an unsupported Collab settings API.
Original Collab/LaTeX/Etherpad Share entry points delegate to the shared flow when
available. Post captures editor type and restores the original editor through the
existing composer; source/session/account/switch/resource checks reject stale work.

Embedded Slides build succeeded. Focused shared Share/composer/Etherpad/LaTeX Node
checks passed 40/40:
`node --test tests/editor-sharing.test.cjs tests/collab-share.test.cjs tests/collab-composer.test.cjs tests/etherpad-document.test.cjs tests/latex-controls.test.cjs`.
Run `https://localhost:51888/tests/editor-sharing.browser.html`, marker `.17`,
expecting 17 checks. Real shared header/controller/view/request code is used, but
editor resources, sessions, HTTP, URL helper, clipboard and Post handoff are mocked.
No external requests, access changes, OS clipboard writes, posts or storage writes.
Normal app editor mounting, header visibility, live services and composer integration
remain user-pending. Latest slide formatting `.16` user report passed 57 checks.


The user reported PASS for the sharing fixture `.17`, but its mock modal covered
the result text. Fixture `.18` removes the modal in finally after completion, so
results are selectable on both success and failure. Expected count remains 17;
production sharing behavior unchanged.


Sharing visibility correction (2026-11-25.19): user reports Share visible only on
LaTeX, including attempts with shared/connected resources. HTTPS reads confirmed
localhost serves the current Collab/LaTeX/Etherpad/Slides/header source files.
Resource installation/document state now explicitly schedules a header refresh;
DOM observation is only a fallback. Collab and LaTeX installation, Etherpad
connection/document updates and Slides status notify after committed changes.
Slides sharing now requires a live captured remote resource/session, not completion
of first sync; explicit disconnect/local mode still removes the capability.

Embedded build succeeded. Thirteen focused header/adapter/shared-access Node tests
passed, including actual extracted Collab/Etherpad/Slides getters with mocked
resource ownership and an asynchronous no-DOM refresh check. Browser fixture `.19`
expects 18 checks. Normal-app visibility remains user-pending; startup differs:
LaTeX initializes connected while Collab/Slides may initialize locally. No automatic
connection, document creation, remote settings writes or live service tests run.


## Core-first startup and recovery

See [Startup sequence](../docs/startup.md) for the core/feature boundary and manifest rules.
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
reported blank editor; the console evidence established this additional cause.### Reproduce S10h3b Node validation

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New chat-share-entry.test.cjs/shared helper/browser fixture use actual common capture,
source/row expiry, both toggle branches and mocked delivery/handler.18 shared checks.
Existing p2p-share fixtures now also exercise captured-source enqueue and deferred
Peer readiness through actual Create/packet workflow, with fake peers/transport.
Reader-row-context fixtures use the common share entry while retaining stale-row
assertions. No application implementation is omitted by this stage.

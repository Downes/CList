# Fast startup — AI plan and progress map

**Status:phase closed and validated locally,2026-12-15.** FS47 closing regression
passes2435 Node tests and3 Python launcher tests. User browser/normal checks through
FS46 confirmed. Further optimization paused until actual phone results after website
mounting. See [closing report](startup-phase-close-2026-12-15.md). Historical pending
notes below are superseded by the progress table and this closing status.


Approved 2026-12-13. Parallel to [Collab sharing](document-sharing-plan.md).
Preserve [first principles](first-principles.md), MVC and [testing](testing.md).
This is the current condensed plan; historical checkpoint details remain in testing documentation.
Results, source costs and pending measurement protocol: [FS09 validation](fast-startup-validation.md).

## Required behavior

1. Paint HTML with shell CSS only: panes, top buttons, basic text/theme/layout.
2. Make pane open/close/snap usable independently of session/network/features.
3. Read cheap local session hints. A token/layout hint grants no authenticated access;
   retain existing validation, encrypted account storage and session invalidation.
4. Show default Read content before heavy content. Current default is inline welcome
   HTML; no automatic remote reader is selected. Do not invent one for performance.
5. Guest: prioritize Login/Register. Signed in: restore validated accounts and their
   controls. Requested navigation gives immediate preparation feedback.
6. Prepare other tools at lower priority; user actions promote their prerequisites.
   Preserve dependency ordering, deduplication, service policy, visible failures and
   explicit retries. Never auto-open editors, contact services or replay writes
   merely because code was registered.

## Progress map

Node counts below are checkpoint scopes, not additive totals. Browser counts are
user-reported; all normal-app confirmations came from the user.

| Step | Status | Implementation / evidence |
|---|---|---|
| FS01 | Local baseline complete; mobile evidence pending | Source inventory and observational probe; initial user localhost baseline recorded. |
| FS02 | Complete; user confirmed | Generated shell CSS, inline pane SVG, deferred full styles. 54 focused Node / 28 browser checks; normal CList. Loading-overlay omission corrected and tested. |
| FS03 | Complete; user confirmed | Existing pane state/view/controller load first; early-safe helpers and saved layout. 57 Node / 27 browser; normal CList. |
| FS04 | Complete; user confirmed | Shell/layout paint opportunity precedes key/account work; original session guards retained. 69 Node / 44 browser; username/accounts/editors confirmed. |
| FS05 | Complete; user confirmed | Inline welcome remains script-independent; labelled article and reserved banner dimensions. 70 Node / 24 browser; normal Read. |
| FS06 | Complete; user confirmed | Auth-onboarding priority; early accepted credentials wait for guarded setup. 104 Node / 8 browser; Login/Logout/Register work. |
| FS07 | Complete; user confirmed | Early account-view checkpoint and configured service closure; canonical reconciliation, earlier Accounts. 168 Node / 59 browser; Accounts form/reading/editors work. |
| FS08 | Complete for implemented scope; user confirmed | Script-boundary priority/idle wake, staged shared styles, guarded queued menu navigation. 317 focused Node / 23 browser; normal CList. Shared runtime limitation below remains. |
| FS09 | Desktop functional/performance observations recorded; mobile and guest-readiness follow-up pending | 2,275 tests / 269 files pass; User confirms six fixtures / 169 checks. Cold guest recorded: FCP73ms, auth156ms, tools567ms on localhost; warm guest FCP45ms/auth154ms/tools575ms recorded; Regular-3G FCP263ms/panes303ms/auth6275ms/tools23546ms recorded; actual mobile remains. |
| FS10 | Complete; user confirms normal Login/Register | Form-only entry20 scripts vs44; credential/setup stages on demand;2,287 full Node tests pass;27-check browser fixture prepared. |
| FS11 | Functionally confirmed; speed benefit unproven | Next-two foreground preload hints, unchanged ordered execution;2,295 Node tests pass;23-check shared/native fixture. |
| FS12 | Complete; user functional/timing evidence recorded | Early form before broad core; shared session-source helpers; guarded Submit handoff.11 execution prerequisites /38,205 raw JS bytes vs20 /211,911 inFS10. |
| FS13 | Complete; user functional/timing evidence recorded |8 larger core scripts requested after early paint opportunity. Eager JS16 /52,749 raw bytes; shared transport/loader and original session/account behavior. |
| FS14 | Complete; user functional/timing evidence recorded |Confirmed idle guest pauses before165 common feature scripts. First tool resumes shared runtime; Login credentials separate; signed-in/URL startup preserved. |

| FS15 | Complete; user functional/timing evidence recorded |Skip redundant idle-only paint wait; initial paint and session checks retained.31-check browser fixture. |

| FS16 | Complete; user functional/timing evidence recorded |Reuse managed core paint opportunity for plain guests; preserve session and signed-in/URL behavior.33-check fixture. |

| FS17 | Measured; first Read shared-runtime wait19.66s |Measure first manual Read request before selecting the next common-runtime split. Runtime unchanged. |

| FS18a | Complete; user functional/timing evidence recorded |Guest Read choices use existing27-script explicit closure instead of common165. Feed loading still uses existing fallback. |

| FS18b | Complete; user functional/timing evidence recorded |Public-feed/navigation readiness scoped to40 scripts total; first-feed observation and15-check fixture prepared. |

| FS19a | Complete; user functional/timing evidence recorded |Guest Find choices use existing28-script closure. Search execution retains full-runtime fallback.9-check fixture and first-Find observation. |

| FS19b | Complete; user functional/search timing confirmed |Guarded OpenAlex/Commons searches use41 feature scripts;18-check fixture and first-search observation. |

| FS19c | Complete; request mark and search timing captured |Use accepted-search request marks to support both input and dialog workflows. |

| FS20a | Complete; user confirms PASS:9 and editors work |Guest Editor choices use existing17-script framework closure; mounts and signed-in discovery retain full readiness.74 focused Node tests pass. |

| FS20b | Complete; user confirms PASS:7 and normal CList |Token-free guest Text mounting uses existing framework/tags closure:29 feature scripts. Other mounts retain full barrier.99 focused Node tests pass. |

| FS20c | Complete; user confirms PASS:9 and normal CList |Token-free guest HTML mounting/transfer preparation uses existing31-script closure plus external TinyMCE on request.108 focused Node tests pass. |

| FS21a | Complete; user confirms menu/other Load and corrected blank list |Guest Load menu uses existing72-script closure; file picker gesture retained, returned content and blank choices keep full readiness.95 focused Node tests pass. |

| FS22a | Complete; user confirms PASS:9 and Save works in CList |Guest Save uses existing55-script closure; original saver gesture/dispatch retained.86 focused Node tests pass. |

| FS23 | Complete; user confirms HTML/typing and throttled observation |First Text/HTML request, code, dependency and mount-completion timings/resources.44 focused Node tests pass. |

| FS24 | Rolled back; superseded by FS25 |Secondary preloads removed. Transition feedback/geometry improved;local vendor+gzip subsequently confirmed working and much faster. |

| FS25 | Local complete; user confirms works and much faster; production pending |Vendor7.4.1,shared local loader,launcher gzip;54 Node and3 Python tests pass;live localhost gzip verified. Caddy request prepared. |

| FS26 | Complete; user confirms PASS:26,searches and normal CList |DuckDuckGo/OASIS join scoped guest searches;41-feature-script closures,77 focused Node tests pass. |

| FS27 | Complete;user confirms From URL after server fix |Move existing URL loader to files module;guest Load choices51 vs72 feature scripts.125 focused Node tests pass. |

| FS28 | Complete;user confirms PASS:14,all destinations and normal CList |Shared Markdown-specific source/HTML/Collab choices;vendored browser parser on conversion only.109 focused Node tests pass. |

| FS29 | Complete;user confirms PASS:9 and normal Load/CList |Load choices41 vs51 scripts;OAuth helpers on explicit URL-source selection.126 focused Node tests pass. |

| FS30 | Complete;user confirms PASS:17 and native/normal checks |Read/Find defer14 editor scripts;shared Write/drop/Alt+A handoffs retained.170 focused Node tests pass. |

| FS31 | Complete;user confirms PASS:46 and native/normal checks |Requested interaction follow-up:click selects for Alt+A;dragged excerpt refs use containing entry.99 focused Node tests pass. |

| FS32 | Complete;full Node and updated throttled guest baseline recorded |2406 tests/288 files pass;stale annotation false-return contract restored,legacy fixture/order assertions updated. |

| FS33 | Complete;user confirms PASS:15 and normal file/URL/CList checks |Ordinary guest text/HTML/Markdown file routing46 feature scripts;specialized/native/full fallbacks retained.138 focused Node tests pass. |

| FS34 | Complete;user confirms PASS:31,normal CList and timer-fallback timing |Core paint opportunity gets100ms scheduled fallback;58 focused Node tests pass. Gate timing/outcome added to baseline. |

| FS35 | Complete;user confirms PASS:38,normal CList and throttled timing |Reuse bounded next-two lookahead for staged core downloads;ordered execution retained.60 focused Node tests pass. |

| FS36 | Measurement complete | Signed-in shell1.485s; Accounts11.511s; features19.430s. Preparation/reconciliation interval7.121s. Minimal account readiness recommended next; no runtime change. |
| FS37 | Complete; user confirms PASS:64 and normal CList | Accounts6.100s vs11.511s;77 vs213 scripts. Full readiness slowed to28.367s; next slice addresses background delivery. |
| FS38 | Complete; user confirms PASS:27 and normal CList | Accounts6.324s; full tools15.824s vs28.367s. Bounded low-priority lookahead validated. |
| FS39 | Complete; user confirms PASS:70 and normal CList | Accounts4.868s/42 scripts; full15.021s. Inspector-closed observation recorded separately. |
| FS40 | Complete; user confirms PASS:42 and normal CList | Accounts3.419s; full12.292s.71 focused Node tests pass. |
| FS41 | Complete; user confirms PASS:76 and normal CList | Accounts3.152s/35 scripts; full12.656s.251 focused Node tests pass. |
| FS42 | Complete; user confirms PASS:38 and normal CList | Restored signed-in Read menu independent; deferred tool choices guarded.85 focused Node tests pass. |
| FS43 | Classified observation confirmed | One ready attempt:883ms code wait/2212ms total; selection late with252/265 scripts already loaded.42 focused Node tests pass; no early-startup speed claim. |
| FS44 | Complete; user confirms PASS:6 and normal Mastodon | Mastodon declares navigation/translation entry; shared ordering preserved.78 focused tests plus308 loading-matrix tests pass (overlap). Service-only readiness not yet enabled. |
| FS45 | Complete; user confirms PASS:42,timing and normal CList | Mastodon code2ms/initialization759ms, completes4.677s before full startup.76 focused Node tests pass. |
| FS46 | Complete; user confirms PASS:46,timing and normal CList | Bluesky code1ms/initialization1140ms, completes5.097s before full startup.91 focused Node tests pass. |
| FS47 | Phase closed locally; full regression passes | 2435 Node tests/293 files;3 Python launcher tests. Existing human confirmations accepted; website/phone follow-up separate. |

## Current implementation / limits

- index.html links css/shell.css; essential pane buttons use inline SVG. Full
  interface.css stays canonical for standalone compatibility and cascade.
  tools/build-shell-css.cjs generates the critical subset; drift test enforces it.
  Generator uses PostCSS from the existing Slides development install.
- Existing pane modules run first. Early helpers tolerate missing cookie/status
  APIs. Local layout hints are not session validation. Capture drag ownership;
  keep saved profiles, mobile behavior, theme and current editor DOM.
- app-startup paints before starting session work. Foundation permits validated
  account discovery before the wider runtime. Guest auth and signed-in account
  preparation use existing groups; account-state still owns reconciliation.
- Shared style stages: shell only; account interface/kvlist/icons; remaining shared
  tool styles during requested/background preparation. This is shared-bundle
  staging, not independent per-service CSS. Failures retry only failed downloads.
- Feature loader keeps classic scripts serial. Background yields via background
  postTask, bounded idle callback or timer fallback. Foreground requests promote
  pending selections and wake idle waits at script boundaries. Already loaded
  files return without waiting behind unrelated downloads. Unsafe evaluation
  failures require reload; network retry retains accepted files.
- Guest Read/Find choices,public feeds,four public searches,local Text/HTML,
  Load choices and Save use scoped explicit groups. Signed-in startup,other editors,
  specialized/native file routing and remaining actions retain full-readiness fallback.
  Common guest feature volume165 scripts remains a fallback,not idle guest traffic.
  Load discovery uses files without Collections;OAuth helpers wait for URL selection;ordinary guest URL/file routing now uses editor/tags scope after acquisition;
  specialized/native routes retain full fallback. TinyMCE local assets are separate on-demand library requests.
- interface.js owns immediate menu feedback and capture; app-startup owns latest
  intent/readiness. Guard original server/user/epoch/token/local mode and attachment.
  Auth/pane changes cancel older queued navigation. Actions open panels only;
  actual saves/publications keep their own captured workflows.
- In-flight script evaluation cannot be cancelled. Expired callbacks are rejected;
  do not claim cancellation of service operations already dispatched.
- Initial runtime-config/defaults/recovery and core script costs remain. Source
  bytes, timing marks, successful interaction and real-service evidence differ.
  No latency target or speedup factor is established yet.

## Current validation

1. FS47 closing full Node regression complete:2435 tests/293 files pass;separate Python launcher3/3. Prior per-slice
   user browser/normal checks remain recorded;do not ask to repeat them merely
   because a consolidated checkpoint ran.
2. Latest FS35 Regular3G/Disable Cache guest baseline:Login315ms,idle1471ms,
   24scripts/114871known transfer bytes. Latest signed-in Accounts stage35 scripts/3.152s;
   Mastodon and Bluesky bypass confirmed. Further optimization paused pending phone results.
3. Actual phone/5G pending until updated build is accessible to that device.
   Phone localhost is the phone;do not infer phone CPU/radio timing from desktop.
4. Production compression pending prepared Claude request;local launcher gzip is
   independently verified and user-confirmed faster.
5. Deferred Load blank fresh-document semantics remain a separate functional follow-up
   after this phase;not marked fixed or included in its close. Markdown reverse-save/collaborative source editing remain future roadmap.

Historical FS09 combined browser169checks,cold/warm/throttled guest observations
were already user-confirmed;see validation history rather than rerunning old URLs.

FS01 localhost user baseline: powerful desktop, FCP91ms, shell88ms, pane/default Read
DOM observed101ms, featuresReady733ms; 198 resources / 191 scripts. Cold cache was
not independently verified. Loopback is not a fibre-download or 5G measurement.
Original JSON and source snapshots are linked from FS09 validation.

## Coordination / invariants

- FS and SH maps are separate; Claude owns server metadata/viewers/editing.
  Preserve Collab reader/holder links, lazy editor activation and sharing guards.
- Shared dirty files include index, interface/startup/pane/account/session modules
  and Collab assets. Inspect diffs before edits; preserve incoming work/version bumps.
- Keep HTML/CSS/JS static, existing registries, MVC and data contracts. Separate
  presentation from data operations; private credentials never enter progress state.
- Preserve local/file/launcher and selected-server behavior, saved layouts, drafts,
  reset/recovery semantics. Never silently clear storage or bypass validation.
- New/split modules update actual inventories/dependency tests; historical counts
  do not forbid sensible subdivision.
- LF/UTF-8. No reset, stash, commit, push or deployment unless requested.

## FS10 — approved minimal guest authentication path

Regular-3G guest controls still take6.3s despite first paint263ms and pane handlers303ms.
Pre-auth closure is44 scripts/~410KB known transfer. Separate guest form display
from credential submission and post-login account setup; investigate serial fetch
round trips without relaxing ordered execution or session guards. User approved implementing form/credentials/setup separation. See FS09 validation report.

### FS10 progress

| Slice | Status | Exit evidence |
|---|---|---|
| FS10a | Implemented; source policy checked | Split form, credential and post-login groups; preserve filenames, compatibility wrapper and declared dependencies. |
| FS10b | Implemented; focused tests pass | Form before broad foundation; credential preparation on Submit; setup only after accepted login. |
| FS10c | Implemented; focused guard tests pass | Captured session/panel guards, duplicate prevention, explicit retry and password clearing verified. |
| FS10d | Complete: 2,287 Node, 27 browser, normal Login/Register and throttled result recorded | Focused Node plus user browser/normal login gates and updated throttled measurement. |

FS10 source audit:20 scripts before form readiness (17 initial+3 form), formerly44.
Feature inventory remains389 scripts, now84 groups; guest common closure168 scripts
(form processing/setup six files removed to demand-only groups). Compatibility
auth-onboarding wrapper retained, filenames unchanged. Actual new timings pending.

FS10 runtime implementation and full regression are complete. User browser27-check,
normal login and repeated Regular-3G timing are the remaining gate. The signed-in
restoration path remains unchanged; no measured latency improvement yet.

FS10 user confirms27 browser checks. Repeat throttled auth readiness3472ms vs6275ms,
20 pre-auth scripts/266562 known transfer bytes. Full tools24089ms; early readiness
improved in these observations, not full startup. Normal Login/Register confirmation
and actual mobile evidence remain pending. See validation report for caveats.

## FS11 — bounded foreground script lookahead

User confirms normal Login/Register and authorizes next step. Address sequential
network waits with preload hints for at most the next two scripts in the active
foreground dependency selection. Actual script execution stays serialized. Do not
preload background selections or unrelated/demand-only roots. Match actual script
URLs/mode, clean up hints, and retain ordinary failure/retry behavior. Unsupported
or file-mode environments keep ordinary loading. Cache reuse/timing is browser
evidence, not a Node claim.

| Slice | Status | Evidence |
|---|---|---|
| FS11a | Implemented | Shared loader lookahead and native preload adapter; no service-specific scripts. |
| FS11b | Complete: 2,295 Node /23 browser checks; native preload supported | Ordering, bounded scope, deduplication, failure/retry and native download-without-execution checks. |
| FS11c | Recorded: normal CList confirmed; auth3488ms vs3472ms, tools26284ms vs24089ms | User browser/normal confirmation and same Regular-3G observation. |

FS11 uses native preload, not a new code execution mechanism. Unsupported/file-mode
fallback and regular loading after hint failure are checked. No new payload files
for the app or loading policy groups. Await23 user fixture checks, normal CList and
version.11 Regular-3G result; cache reuse and speedup remain unverified by Node.

FS11 user evidence recorded: functionality passes, no overall speed benefit shown.
Shell arrived783ms earlier but shell-to-auth grew799ms, leaving auth essentially
unchanged. Do not call FS11 a performance win. Next proposed investigation is the
initial core/form prerequisites and bandwidth competition, not broader lookahead.

## FS12 — form before broad core

Approved after FS11 timing. Existing auth state/view/controller now execute in the
head defer sequence after panes and shared session-source/workflow helpers.
Login/Register can open, validate and select a server without local backend,
utilities, session controller, feature planner/loader or interface.js. Guest hint
reads use the same session snapshot rules; a hint grants no authenticated access.

| Slice | Status | Evidence / remaining gate |
|---|---|---|
| FS12a | Implemented | Extract existing cookie/site-storage algorithms and Local sentinel/mode to session-source.js; reuse in utility/backend/standalone paths. |
| FS12b | Implemented; focused Node verified | Move form/submit bridge together; defer processing until session controls bind. Preserve input and captured session; no duplicate writes. |
| FS12c | Complete; user confirmed |16 browser checks and normal CList; guest form1125ms vs3488ms, full tools26858ms. Actual mobile remains pending. |

The auth-form group is an empty compatibility/dependency anchor; its three scripts
are initial head modules and never evaluated twice. Initial inventory21 scripts;
feature inventory386 scripts /84 groups, guest165 and all-account252.134 scripts
remain demand-only.411 owned JS files:410 historical moved files plus the shared
session-source helper; historical move map/snapshot unchanged.

11 script execution prerequisites /38,205 raw source bytes now suffice through
form availability (including synchronous runtime/default/recovery scripts), versus
FS10's20 /211,911. This is source dependency reduction, not measured network time.
All21 initial scripts still download; browser fetch scheduling may compete. Total
initial+guest source volume is not reduced by merely moving modules.

Submit captures the existing session source before waiting for core readiness.
Core begins normal restoration, then releases the private form handoff. Credential
and post-login stages retain FS10 guards and demand loading. Waiting cannot replay
writes; timeout gives visible explicit-retry feedback. Later startup never re-locks
ready Login/Register or overwrites their first guestAuthReady mark. basicReady and
shellReady retain their later controller meanings; guestAuthReady may precede both.

## FS12 user validation and throttled result

User reports PASS:16 early-form browser checks and confirms normal Login/Register
and other CList functions. FS12 functional gate complete. This is user evidence;
no agent browser execution or new automated test run for this recording update.
Full Node checkpoint remains2,303 tests /272 files.

Exact version2026-12-13.12 report saved:
outputs/fast-startup-fs12-throttled-guest-user-2026-12-13.json.
Requested repeat uses Firefox Regular3G + Disable Cache; user labels it Throttled
guest, without restating those settings in this reply. localhost desktop evidence,
not an actual phone/5G measurement or controlled repeated A/B comparison.

| Checkpoint | FS11 | FS12 |
|---|---:|---:|
| First contentful paint |340ms|295ms|
| Pane handlers/buttons and Read DOM first observed |403ms|1205ms|
| Later shell controller mark |2348ms|3120ms|
| Basic controller ready |3488ms|4148ms|
| Guest form available |3488ms|1125ms|
| Full tools ready |26284ms|26858ms|

Guest form availability is2363ms (~68%) earlier in these observations; it now
precedes the broad-core basic mark as designed. Full tools are574ms later, not
faster. Pane/Read observation is802ms later:investigate if repeatable; polling and
main-thread scheduling can delay observation, and this does not establish when
controls first became interactive. Paint is45ms earlier. No causal or statistical
claim from one run per version.

At guestAuthReady the browser already reports all21 initial scripts downloaded,
271542 known transfer bytes (same counts/bytes as basicReady), despite only11
script execution prerequisites for the form. Thus reduced execution dependency
is not reduced early network volume. Final186 scripts /1363371 known transfer
bytes; no preload entries reported. Do not infer general preload support/cache
behavior from zero entries in this particular run.

Next recommendation:separate the early shell/form download phase from broad core
downloads, then keep unused guest tools on demand. Preserve Submit promotion,
ordered execution, signed-in restoration and existing shared loader algorithms.
This is a proposed next slice, not authorized or implemented by this result.
Actual mobile evidence remains pending.


## FS13 progress map

| Slice | Status | Scope |
|---|---|---|
| FS13a | Implemented | Separate eight late-core URLs; shared transport and shared loader; first paint opportunity before requests. |
| FS13b | Implemented;128 focused Node pass | Preserve startup/interface registration, single handoff, early Submit and session/account restoration. |
| FS13c | Complete; user confirmed |24 checks and normal CList; form1139ms, known early transfer106200 bytes vs271542; full tools27456ms. |

Guest feature volume is unchanged. After this gate, consider reducing unrequested
guest tools instead of expanding preload. Actual mobile evidence remains pending.

## FS13 user validation and throttled result

User reports PASS:24 checks and confirms normal CList Login and other functions.
FS13 functional gate complete. Exact supplied report saved:
outputs/fast-startup-fs13-throttled-guest-user-2026-12-13.json.
Version2026-12-13.13, guest session, startup ready. Requested repeat was Firefox
Regular3G + Disable Cache; user did not restate settings. Desktop localhost evidence,
not actual phone/5G or a repeated controlled A/B test. No runtime changes or new test
execution in this recording update;128 focused Node pass remains prior evidence.

| Checkpoint | FS12 | FS13 |
|---|---:|---:|
| First contentful paint |295ms|372ms|
| Pane/Read availability first observed |1205ms|1205ms|
| Guest form ready |1125ms|1139ms|
| Basic controller ready |4148ms|5057ms|
| Full tools ready |26858ms|27456ms|
| Scripts completed at form readiness |21|16|
| Known transfer at form readiness |271542 bytes|106200 bytes|

At form readiness, known transfer fell165342 bytes (~61%). This supports the staged
download separation; form time itself is essentially unchanged (+14ms). It is not
an overall startup speedup:paint+77ms, basic+909ms, full tools+598ms. Pane observation
unchanged. Source costs and measured known transfer are different quantities.

Late core started2389ms, ready4030ms, a1641ms interval. The form was ready1250ms
before late core began; that interval includes remaining early loader scripts and
paint scheduling, not just the requested paint opportunity. Do not attribute it
entirely to two frames or assume it is wasted CPU time without further evidence.
Final189 scripts /1368216 known transfer bytes; eventual tools payload remains.

Next proposed slice:reduce the guest's165 common feature scripts by loading
unrequested tools only when needed. Audit dependencies and reuse existing action
readiness/loader paths; preserve reading, Login/Register Submit and signed-in
restoration. Keep registration distinct from initialization or remote requests.
FS14 implementation remains unstarted; no new authorization inferred from a test
report. Actual mobile evidence remains pending.


## FS14 progress map

| Slice | Status | Scope |
|---|---|---|
| FS14a | Implemented | Confirmed plain-URL guest pauses at guest-ready with no feature downloads; welcome/panes/form stay ready. |
| FS14b | Implemented;138 focused Node pass | Existing loader resumes on tool/barrier/setup request; source ownership, concurrent intent, explicit retry and signed-in/URL paths retained. |
| FS14c | Complete; user confirmed |29 checks; guest and signed-in functions work. Idle24 scripts /277978 known bytes, guest-ready6980ms. |

This reduces idle guest downloads, not the shared closure required by first tool
use. Next potential work after this gate is finer common-tool dependency separation;
measure first-use latency before choosing which tool to split. Actual mobile
measurement remains pending. Current detailed evidence:testing.md / validation.

## FS14 user confirmation

User reports PASS:29 checks; guest Read/Find/Editor and Login/signed-in functions
work. Functional gate complete. Exact report saved in
outputs/fast-startup-fs14-throttled-guest-user-2026-12-13.json.
Version.14 guest-ready, form1127ms, basic4948ms, idle6980ms.24 scripts /277978
known transfer bytes versus FS13's189 /1368216:about80% less known idle transfer.
This compares completed idle loading with the previous automatic full runtime;
it does not prove faster full-tool readiness. First tool still prepares common
runtime. Form timing essentially unchanged (1139->1127ms). FCP is null/unavailable,
not zero or evidence of a blank screen. Pane/Read DOM observed1207ms.

Core2280->3917ms; basic-to-idle gap2032ms. Requested Firefox Regular3G/Disable Cache
repeat; settings not restated. Desktop localhost, not actual mobile or controlled
repeated A/B. No agent browser operation. Actual mobile measurement still pending.

## FS15 — remove redundant idle paint wait

After FS14 confirmation, inspect the basic-to-idle delay. The early guest checkpoint
still awaited an extra two-frame paint opportunity intended to precede background
feature work. Since confirmed idle guests do no such work, skip that extra wait.
The initial shell paint before session work remains. Signed-in, incoming URL and
already-requested tool paths keep background preparation behavior. Session settling
and the second captured guest check remain; no readiness or security check removed.

139 focused Node tests /18 files pass (outputs/fast-startup-fs15-focused.txt), no
failures/skips/cancellations. Shared cases check the retained initial paint, no idle
feature downloads, action during the initial paint, later preparation, session/
credential guards and signed-in behavior. This is focused, not full validation.
No agent browser or live-service activity; no measured speed improvement yet.

User fixture:
https://localhost:51888/tests/guest-idle.browser.html?v=2026-12-13.15
Expected PASS:31 checks. Synthetic delivery/session/UI with real startup/loader.
Then check guest tools and Login/signed-in behavior. Repeat fresh guest Regular3G
with Disable Cache, no tool selection, at:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.15
Expect version.15, guest-ready, featuresReadyMarkMs null. Compare guestIdleReady
with basicReady; do not treat the earlier two-second gap as entirely caused by
animation frames until measured. Payload policy/counts are unchanged from FS14.


## FS15 user confirmation

User reports PASS:31 checks and confirms guest tools, Login and signed-in functions.
Exact version.15 report saved:
outputs/fast-startup-fs15-throttled-guest-user-2026-12-13.json.
Guest-ready4947ms vs6980ms, a2033ms (~29%) earlier idle checkpoint. Basic and idle
marks now coincide; Login1121ms vs1127ms essentially unchanged.24 scripts /278222
known transfer bytes; no payload reduction from this paint-wait change. Full-tools
mark intentionally null; FCP unavailable/null is not zero or evidence of no paint.
Pane/Read observed1206ms; core2279->3924ms, shell3924ms. Requested Regular3G with
Disable Cache not restated; desktop localhost, no controlled repeated A/B or actual
mobile evidence. User functional gate complete; prior139 focused Node checkpoint
remains separate from this user evidence.

## FS16 — reuse the managed core paint opportunity

After FS15, the remaining shell-to-basic interval was1023ms. Managed core already
offers a two-frame paint opportunity before its downloads, but startup then waited
for another two frames before session work. Record a private boolean in the core
bootstrap, exposed as hasPaintOpportunity(), only after its paint promise settles.
Plain guest startup can reuse that opportunity instead of repeating the wait.

This is scheduling, not skipping session restoration. The core initial paint and
all guest/session/ownership checks remain. The shortcut requires managed-core paint,
no valid locally saved session and no query/hash intent. Signed-in, incoming URL,
unmanaged/standalone paths keep the original startup paint wait. It does not assert
actual pixels were painted. Guest no-feature-download policy remains unchanged.

142 focused Node tests /18 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs16-focused.txt. Tests cover the managed paint gate, production
shortcut conditions, idle and first-use flows, authentication, session restoration,
transport, HTML paths/syntax and styles. Not a new full suite; last full checkpoint
remains FS12's2303 tests. No agent browser, account or service writes.

User fixture:
https://localhost:51888/tests/guest-idle.browser.html?v=2026-12-13.16
Expected PASS:33 checks, with mocked delivery/session/UI and real startup/loader.
Confirm guest tools, Login and signed-in behavior. Repeat fresh guest Regular3G +
Disable Cache, no tools selected:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.16
Expect version.16, guest-ready and full-tools mark null. Compare basic/idle with
coreDownloadReady; no timing improvement claimed before user measurement.
Browser/normal/timing gates pending. Source payload/feature-group counts unchanged.


## FS16 user confirmation

User reports PASS:33 checks; guest tools, Login and signed-in functions work.
Exact report:outputs/fast-startup-fs16-throttled-guest-user-2026-12-13.json.
Version.16 guest-ready3919ms vs4947ms (-1028ms); basic3919ms and core-ready3915ms.
Login1122ms essentially unchanged.24 scripts /278694 known transfer bytes; FCP and
full-tools marks null (unavailable and intentionally unrequested respectively).
Pane/Read observed1205ms. Functional gate complete. Requested throttled settings
not restated; desktop localhost, no actual mobile or repeated controlled A/B.
Prior142 focused Node tests remain separate evidence; no new runtime change from
recording this report. Idle payload remains about80% below FS13 automatic loading.

## FS17 — first-tool observation before the next dependency split

After FS16 confirmation, measure the cost moved to first tool use before selecting
a finer common-tool split. New tests/first-tool-baseline.browser.html reuses the
startup observation approach and stays active after guest-ready. It passively
records the first trusted manual Read/Find/Editor click, resources before that
click, the shared featuresReady mark and sharedRuntimeWaitMs, and resources at that
mark and at user Stop. No automatic clicks, credential/storage changes or service
requests are made by the observer. The normal requested tool can make its usual
requests; do not confuse that with a synthetic fixture.

Shared readiness is not panel rendering or a successful service request. The user
stops after seeing the requested panel. Only fixed tool names, timings and counts
are recorded; no account data, input text, URLs or resource names. Listener cleanup
runs on Stop/restart/page exit. An already-prepared runtime asks for a fresh guest
run. Observation times out after120 seconds and does not report PASS/FAIL.

21 focused Node tests /3 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs17-observer-validation.txt. Includes passive/manual click
filter, report privacy, readiness arithmetic, cleanup, HTML syntax/local paths and
guest lifecycle regressions. Not browser evidence or a new full suite. App runtime
unchanged; startupScriptVersion remains2026-12-13.16.

User measurement:
https://localhost:51888/tests/first-tool-baseline.browser.html?v=2026-12-13.17
Use a fresh private guest session, Firefox Regular3G with Disable Cache. Click
Start observation; wait for Guest ready. Click Read manually inside the embedded
app. After the reader choices/panel appear, click Stop observing and copy the
report. Start with Read, then decide whether Find/Editor comparison is needed.
Keep the browser/tab visible; frame sampling and scheduling add overhead. Report
whether the panel worked, separately from timing. No app changes or normal-test
rerun are required by this measurement-only step.


## FS17 first Read measurement — common-runtime bottleneck

User supplied first-tool Throttled guest report, app version2026-12-13.16:
outputs/fast-startup-fs17-first-read-user-2026-12-13.json.
Read requested8652ms; shared runtime ready28312ms:19660ms wait. Before request24
scripts /278694 known transfer bytes; at shared readiness189 /1370523. Increment:
165 scripts /1091829 known transfer bytes. This confirms the existing common-runtime
barrier is a substantial first-use cost; moving it off idle startup did not remove
it. No causal/repeated-run claim beyond this single desktop localhost observation.
Requested Regular3G/Disable Cache settings were not restated by user.

Guest idle3942ms and Login1135ms; FCP3331ms in this report, not the same measure as
DOM/handler observation1205ms. At user Stop45142ms, final known transfer1499175 bytes,
128652 beyond shared readiness without more script entries. Do not attribute those
extra resources or the interval after readiness to rendering without resource or
manual evidence. Shared readiness is not panel appearance or service success.
The report does not separately confirm when the Read panel appeared; earlier FS16
user functional confirmation remains distinct. No runtime edits/new tests in this
recording update; prior21 observer-focused Node checks remain prior evidence.

Next recommendation (FS18 proposal):audit the Read action's dependency closure,
separate reader/public-feed choices and reading prerequisites from unrelated common
tools, and route Read through explicit group readiness using the existing shared
loader and captured action/session guards. Keep the full-runtime fallback for
unmigrated actions and preserve Login/signed-in account behavior. Do not claim
individual service isolation until actual dependencies and initialization are
verified. No implementation of FS18 authorized by this result alone.


## FS18 — Read dependency separation progress

| Slice | Status | Scope |
|---|---|---|
| FS18a | Complete; user confirmed11 checks and2221ms menu preparation | Guest Read menu explicit group readiness, shared loader/guards, actual27-script source closure verified. |
| FS18b | Complete; user functional/timing evidence recorded |40-script reading/navigation closure;13 beyond menu. Retain row controls, guest reader and old signed-in/token paths. |
| FS18c | Current validation complete; finer separation optional |User confirms first-feed measurement, signed-in reading and transitions to other tools. Editor/reference dependency reduction remains a future candidate. |

Keep scopes explicit:FS18a improves menu code preparation only. Full reading is not
yet separated; preserve the current fallback until the next audited slice. Requested
FS18 work remains ongoing, with user browser evidence gating incremental changes.

## FS18a user confirmation

User reports PASS:11 checks; Read choices, feed reading, other tools and Login work.
Exact report:outputs/fast-startup-fs18a-first-read-user-2026-12-13.json.
Read-menu wait2221ms;27 additional scripts (24->51),227139 additional known transfer
bytes (279523->506662). The earlier full-common readiness wait was19660ms with165
scripts /1091829 additional known bytes. These are different readiness scopes:
menu availability now avoids the common runtime; no claim about feed rendering
speed yet. featuresReady/sharedRuntimeWait remain null as designed.26 preload
resource entries appear in this run; unique JS count remains51, not77. Do not infer
general duplication/cache behavior. User normal checks confirm menus/reading work.
Guest idle3626ms, form1142ms, FCP2033ms. Requested Regular3G/Disable Cache not restated;
single desktop localhost observations, not actual mobile or repeated controlled A/B.

## FS18b — public-feed reading without full common runtime

User authorized proceeding after FS18a. A token-free guest in guest-ready, selecting
a public collection (no personal database), now requests explicit navigation and
public-feeds groups via ensureGroups(...,{partial:true}). Existing shared loader,
styles and ownership checks are reused. Both runAction's explicit selection and
partial ensureGroups use the same preparation helper. Partial selection requires
explicit IDs; default ensureGroups behavior remains the full-runtime barrier.

Actual audited closure40 scripts /242646 raw source bytes total including menu27:
13 additional feature scripts after Read choices. Source audit:
outputs/fast-startup-fs18b-public-feed-source.json. Includes existing navigation,
annotation-context dependencies and public requests/reader/presentation. Declared
editor/reference dependencies remain; no claim of theoretical minimum. Normalized
content, captured reader context, request abort/rows and existing API URLs stay on
the same path. Navigation is activated after scoped code preparation, including
when a concurrent earlier reader expired. No full afterFeatures callback claim.

Signed-in/personal-database/retained-token paths keep existing readiness behavior.
In particular, a locally expired session with a leftover token does not use this
fast path. Annotation discovery dependencies remain available on the old path.

Shared entry actions such as Write about this/Collect/Share can promote the common
runtime when required, retaining the captured row/session before/after preparation.
Native reading/expand/browser actions do not promote it. Guest startup completion
must not reset an already-present guest reader when a later tool promotes runtime;
production completion now applies that guest UI once per startup controller. Normal
session restoration/logout still own their explicit guest reset. Captured ownership
prevents a late action after session or row replacement. No automatic write retries.

Validation:172 focused Node tests /24 files pass;96 additional service-reader tests
/4 files pass (268 checks total across disjoint scopes). Logs:
outputs/fast-startup-fs18b-focused.txt and fast-startup-fs18b-other-readers.txt.
Actual40-module closure evaluates and renders one real shared feed row against a
mock DOM/parser/network; unrelated Find, collections and publishing stay undefined.
Tests cover partial selection, stale sessions, retained-token compatibility, row
actions/promotions and guest completion, plus reader/account/editor regressions.
An old LocalRSS order assertion assumed interface.js followed feature scripts;
it now tests real resolved service/reader dependency order after FS13 staging.
No full-suite, native-browser, sanitizer or live-service validation is implied.
No agent browser/account/service writes. Browser/normal/timing gates pending.

User fixture:
https://localhost:51888/tests/public-feed-partial.browser.html?v=2026-12-13.19
Expected PASS:15 checks (real entry/startup/loader, mocked scripts/session/transport).
Normal fresh-guest:Read choices -> public feed -> articles. Check expand/collapse,
keyboard navigation and Write about this; the latter may prepare common tools but
must still act on the original entry. Check Find/Editor, Login and signed-in reading.
No new account required.

New first-feed observation (does not click controls):
https://localhost:51888/tests/first-feed-baseline.browser.html?v=2026-12-13.19
Fresh private guest, Regular3G + Disable Cache. Start observation, wait Guest ready,
click Read, choose a public feed (prefer a regular collection rather than the
multi-repository CList Changelog), wait for articles, Stop and copy. Source version
should be.19. firstFeed records timing only, never feed identity. feedCodeWaitMs
measures scoped code preparation; feedSettledWaitMs also includes transport/render
completion and can include handled failures. Confirm articles appeared separately.
resourcesBeforeFeed/resourcesAtFeedCodeReady distinguish the additional payload.
Full-runtime marks can stay null until another tool requires them. No new speedup
claimed before user measurements. Existing first-Read observer remains available.


## FS18b user timing result — functional confirmation still pending

User supplied first-feed report, app version2026-12-13.19:
outputs/fast-startup-fs18b-first-feed-user-2026-12-13.json.
Read-menu wait2216ms; feed code wait544ms; feed settled2376ms. The1832ms between
code readiness and settling includes request/normalization/render completion; do
not call it network latency alone. Settling can include a handled error, so this
report does not establish article visibility or successful service response.

Read menu adds27 scripts (24->51). Feed selection adds13 (51->64) and88158 known
transfer bytes (636486->724644). Full common runtime remains deferred:phase is
guest-ready and featuresReady/sharedRuntime marks are null. Total64 unique scripts
is core24 plus scoped reading40, not all189.38 preload entries are part of the
reported resource accounting, not38 additional unique scripts. Final known bytes
724644; decoded868933 is a different quantity and may reflect resource timing/cache
and encoding details. Do not infer failure from decoded bytes exceeding transfer.

Guest-ready3551ms, auth1132ms, FCP1573ms; those are distinct from DOM availability
observed1206ms. Read requested7545ms, feed13115ms; user interaction intervals are
not loading delays. Requested Regular3G/Disable Cache not restated. Single desktop
localhost run, no controlled repeated A/B or actual phone evidence.

Timing evidence recorded; user has not yet reported PASS:15 for the partial-feed
fixture or confirmed articles, expand/collapse, keyboard navigation, Write about
this and signed-in reading for FS18b. Do not mark its functional gate complete or
start another runtime slice before those checks. Prior268 focused Node pass remains
separate evidence; no new runtime edit, test run or agent browser action here.


## FS18b functional gate complete

User confirms the partial-feed fixture passed (15 checks) and all requested normal
CList checks were OK:articles, expand/collapse, keyboard navigation, Write about
this and signed-in reading. This is user browser/live application evidence, distinct
from268 prior focused Node checks and the recorded timing report. FS18b functional
and measurement gates are complete. No new runtime change, automated test run or
agent browser action was performed for this recording update.

Current confirmed result:guest idle24 scripts; Read choices add27; public reading/
navigation adds13 more (64 total). First-feed observation:menu2216ms, additional
code544ms, feed attempt settled2376ms. Full common runtime stays deferred until a
tool needs it. Actual mobile/5G and repeated controlled timing evidence remain
pending. Future work should be selected explicitly; no new runtime slice started.


## Initial toolbar visibility correction

User observed Find before Read. Read had inline display:none in index.html and
waited for session-driven updateUIVisibility; Find/Load/Save/Editor were already
visible in the shell. Read now uses their same initial HTML contract:visible,
disabled data-startup-disabled until the existing guarded menu handler/readiness
path enables it. No eager feature downloads, handlers, CSS or group policy changed.
Account/session-dependent controls retain their existing visibility rules.

40 focused Node checks /5 files pass, no failures/skips/cancellations:
outputs/startup-menu-visibility-validation.txt. Existing initial-button safety
checks now include Read and verify these permanent controls are not hidden. Startup,
menu ownership and real scoped Read tests also pass. No agent browser run or new
full-suite validation. User visual gate:reload https://localhost:51888/ (hard reload
if HTML is cached) and confirm Read/Find/Load/Save/Editor appear together; Read still
opens choices after its usual guarded preparation. No additional fixture needed.
FS18b's remaining browser confirmation stays a separate gate.


## Startup toolbar appearance

User confirms simultaneous button appearance and requests no initial grey-out.
Canonical interface.css and generated shell.css now keep normal opacity/cursor
for .command .btn[data-startup-disabled]:disabled. The actual disabled guard remains
until handlers/readiness are safe. The startup marker persists through lock and
is removed by shared releaseControl on enable, so ordinary later disabled/busy
buttons retain their existing styling. No service-specific styles or button design.

Shell/full CSS and startup cache tags updated to2026-12-13.20.44 focused Node checks
/6 files pass (outputs/startup-button-appearance-validation.txt), including generated
CSS synchronization, guarded buttons, marker cleanup, menus and guest startup.
LF verified for edited CSS/JS. No browser or new full-suite validation. User visual
check:reload normal CList and confirm the initial toolbar stays normally coloured
through startup. No new timing run or fixture is needed for this appearance change.


## All toolbar buttons retain normal appearance

User still saw Accounts/Me dimmed because the prior rule covered only controls
with the initial startup marker. Supersede that rule with .command button:disabled,
covering every toolbar button, including account-dependent controls. Opacity stays1
and cursor stays pointer; native guards remain. Other panels' disabled styling is
outside this toolbar correction. Canonical CSS and generated shell synchronized;
CSS cache tags2026-12-13.21.16 focused checks pass (outputs/toolbar-button-appearance-validation.txt).
No agent browser run; user visual confirmation pending. Runtime loading unchanged.


## FS19 — Find dependency separation

| Slice | Status | Scope |
|---|---|---|
| FS19a | Complete; user9 checks/normal/timing confirmed |Find provider choices through existing explicit readiness; actual28-script closure verified. |
| FS19b | Complete; user functional/search timing confirmed |OpenAlex/Commons opted into audited41-script closure; other providers retain full fallback. |

No further runtime slice until user checks for this one. Full runtime loading on
search remains an explicit limitation, not a provider isolation guarantee.
## FS19a — Find provider choices on explicit readiness (2026-12-14)

User requested continuation of startup work after scoped Read loading. Guest Find
now uses the existing find-framework group through the same captured runAction
explicit-group path as guest Read. Signed-in Find and other tools keep their prior
barrier. No new loader, group metadata or service permission rule. CSS21 retains
normal toolbar appearance, including Accounts/Me, with native startup guards.

Production closure28 scripts /158703 raw source bytes, versus165 common scripts:
outputs/fast-startup-fs19-find-menu-source.json. Includes legacy editor/reference
and reader-menu prerequisites; this is the declared closure, not a minimality
claim. Actual modules mount the input and four public choices (DuckDuckGo, Commons,
OASIS, OpenAlex); Google remains gated. No search/API request or provider handler
is installed merely by opening choices. Collections, publication and public-feed
catalog remain absent on first Find. Searching still uses the existing full-runtime
fallback; separating provider execution is a later audited slice.

82 focused Node tests /9 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs19-focused.txt. Includes actual production28-module closure
and mounted choices in a mock DOM, generic readiness/session/style/failure guards,
menu binding, normal Find controller regressions, Read/public-feed regressions,
observer arithmetic/privacy and HTML syntax/path checks. Not a new full suite or
browser/live-service evidence. No agent browser or account/service writes.

User fixture:
https://localhost:51888/tests/find-menu-loading.browser.html?v=2026-12-14.1
Expected PASS:9 checks (real startup/loader with synthetic delivery/session/UI).
Normal fresh-guest:Find opens input and public choices, query prompt and a public
search still work. Check transition to Read, Editor and Login/signed-in behavior.
Existing toolbar normal-colour rule should remain; visual confirmation of its
latest broadening has not been separately reported.

First-Find observation:
https://localhost:51888/tests/first-tool-baseline.browser.html?v=2026-12-14.1
Fresh private guest, Firefox Regular3G + Disable Cache. Start observation, wait Guest
ready, manually click Find. Stop after choices appear, BEFORE selecting a provider
or searching. Probe now records findMenuReadyMarkMs/findMenuWaitMs and
resourcesAtFindMenuReady. Full-runtime marks can remain null. Source version should
be2026-12-14.1 (cache tag, not a commit). Code readiness is distinct from visible
panel timing; user confirms appearance separately. No speedup claim until measured.
The first-feed observer and application reading path remain unchanged.


## FS19a user confirmation

User reports PASS:9 checks and normal CList performs correctly. Exact first-Find
report:outputs/fast-startup-fs19a-first-find-user-2026-12-14.json.
Find-menu code wait2330ms,28 additional scripts (24->52),228400 additional known
transfer bytes (280442->508842). Common runtime remains deferred:guest-ready and
full-runtime marks null. Guest idle3559ms, auth1141ms, FCP1515ms; DOM availability
observed1206ms is a distinct measurement.27 preload entries do not add27 unique
scripts. Final640457 known transfer bytes includes resources completed after the
menu-code checkpoint; do not label that difference rendering latency without
further evidence. Requested Regular3G/Disable Cache not restated; single desktop
localhost observation, no actual mobile or repeated controlled comparison.
FS19a functional and timing gates complete. Prior82 Node checks are separate.

## FS19b — guarded public searches on scoped readiness

User authorized the next slice after FS19a. Only OpenAlex and Commons opt into
partialSearch metadata. The catalog validates this optional boolean and rejects
opt-in for login/account-required providers. It is dependency metadata, not access
authority. Existing visibility, session and request-context checks remain required.

When an opted-in provider is first selected by a token-free guest at guest-ready,
Find prepares navigation plus that provider group through the existing partial
ensureGroups path. Navigation binds before dispatch; selected query/target/panel/
account/session guards still reject stale preparation. Registered handlers retain
captured request contexts, pagination and reader invalidation. Code preparation
errors keep existing visible error/retry behavior. No new dispatcher/loader, group
metadata ordering or service requests during menu discovery.

Each audited provider closure41 scripts total,13 beyond Find choices28 (core scripts
are additional). OpenAlex246643 /Commons246843 raw source bytes. Source audit:
outputs/fast-startup-fs19b-search-source.json. Other provider implementations are
not loaded by this selection. Signed-in, retained-token and unaudited providers
keep existing full-runtime readiness. Google, DuckDuckGo and OASIS are not newly
opted in. Normal shared row actions may prepare tools via the prior captured path;
reader promotion/reset protections from FS18b remain.

126 focused Node tests /15 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs19b-focused.txt. Actual41-module closures evaluate and render
one OpenAlex/Commons result each with mock DOM/parser/HTTP. Tests also cover metadata
validation, captured query, stale session, explicit retry, existing search/pagination,
Read/row/navigation regressions and observation privacy/arithmetic/HTML paths.
Not a new full suite, native rendering/sanitization or live provider test.
No agent browser/account/service writes. User gates pending.

User fixture:
https://localhost:51888/tests/search-partial.browser.html?v=2026-12-14.2
Expected PASS:18 checks. Real Find/catalog/reader lifetime; mocked views/delivery/
search operations. Normal guest:OpenAlex and Commons show results; test Load more
when available, expand/open controls and Write about this, then Read/Editor/Login.
Signed-in searching should still work. Other providers retain their existing path.

New first-search observation:
https://localhost:51888/tests/first-search-baseline.browser.html?v=2026-12-14.2
Fresh private guest, Firefox Regular3G + Disable Cache. Start observation, wait
Guest ready, click Find, enter a query in the Find input, then click OpenAlex (start
with that provider). When results appear, Stop and copy. Manual nonempty query
selection is required to measure dispatch; a modal-entered query is not an observed
provider click. Query text/results/URLs are never recorded:only a fixed provider
key, times and resource counts. The app's requested search itself contacts the
provider normally. No automatic observer search or click.

searchCodeWaitMs measures scoped preparation; searchSettledWaitMs includes request/
normalization/render completion and may include empty/error outcomes. User confirms
results separately. Full-runtime marks can remain null. App source version.2;
no speedup or live-search success claimed before user evidence.


## FS19b functional confirmation / FS19c search observation repair

User reports PASS:18 checks and everything works. FS19b functional gate complete.
Exact report:outputs/fast-startup-fs19b-first-search-user-2026-12-14.json.
Version.2 Find choices2328ms; final65 scripts (core24 + scoped search41),732297
known transfer bytes; full-runtime marks null. firstSearch and search timing fields
are null, so do not claim a search code/settling duration from this report or infer
which provider was used from script count. User functional evidence is distinct
from timing. Guest idle3605ms/auth1184ms/FCP1684ms. Requested throttle/cache settings
not restated; desktop localhost, no actual mobile or repeated controlled evidence.

Observer had required a trusted provider click with nonempty Find input. Dialog-
submitted queries can bypass that capture. Actual interaction in this report is
unknown. Fix:Find emits a generic findSearchRequested mark only for opted-in
providers after query validation/duplicate suppression. Cold preparation recursion
passes a private prepared flag to avoid recording the same accepted request twice.
No query/provider text or credentials are placed in marks. The observer uses the
first application request mark after Find, with resources filtered to its timestamp;
this supports both input and dialog submission. Report source identifies the
application mark. Runtime request ownership/dispatch/loading paths are unchanged.

75 focused Node checks /8 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs19c-observation-validation.txt. Includes cold mark deduplication,
modal acceptance, passive observer fallback/privacy/arithmetic, production search
closures, pagination, metadata, Read and HTML syntax/path regressions. Not a new
full suite or agent browser test. No live searches made by the agent.

Repeat only the measurement:
https://localhost:51888/tests/first-search-baseline.browser.html?v=2026-12-14.3
Fresh private guest, Regular3G + Disable Cache:Start observation -> Find -> enter
one query -> OpenAlex -> wait for results -> Stop/copy. Dialog submission is now
supported too. Keep one search per run without changing query/provider mid-flight.
Expect source.3, firstSearch.source='application request mark' and non-null code/
settled timing. Settled can include empty/error outcomes; user confirms results.
The existing functional pass stands; timing gate pending.


## FS19 scoped search measurement complete

User repeated first-search observation with version2026-12-14.3. Exact report:
outputs/fast-startup-fs19c-first-search-user-2026-12-14.json.
Application request mark captured at15912ms. Code preparation555ms; search settled
2304ms. Difference1749ms includes request/normalization/render work, not network
latency alone. Find menu2344ms. Selected search adds13 scripts (52->65) and90951
known transfer bytes (641540->732491). Full common runtime remains deferred:phase
guest-ready and full-runtime marks null. Final65 scripts /732491 known transfer
bytes. Decoded1069155 bytes is a different quantity, not evidence of failed loading.

Guest idle3832ms; Login1184ms; FCP2194ms. User interaction delays before Find/search
are not startup delays. Single requested throttled desktop localhost observation;
settings not restated, no controlled repeated comparison or actual mobile evidence.
Settling alone does not prove result visibility, but the preceding user report had
already confirmed PASS:18 and normal functions. Functional gate and the missing
measurement gate are now complete. Prior126 implementation checks and75 observer
checks remain separate, overlapping scopes, not additive full-suite counts.
No new runtime changes, Node tests or agent browser actions in this recording step.


## FS20a — scoped guest Editor choices

Guest Editor menu now requests the existing editor-framework through the shared
runAction/ensureGroups partial path. Both playEditorSwitch and populateEditorList
avoid the full-runtime barrier for guest-ready discovery. Signed-in behavior and
all actual editor mounts retain the existing full barrier and lifecycle. No new
editor/data contracts or service writes. Source/session/picker ownership retained.
Actual production closure evaluated in Node:17 feature scripts; chooser lists
Text, HTML, Slides, Annotate, Collection and Event, no network requests or unrelated
Find/public-feed/publishing code. Repeat discovery reuses accepted scripts.
74 focused Node tests /8 files pass, no failures/skips/cancellations. Log:
outputs/fs20a-node.txt. Synthetic browser fixture:
https://localhost:51888/tests/editor-menu-loading.browser.html?v=2026-12-14.4
Expected PASS:9 checks. Uses real startup/shared loader, synthetic delivery/UI;
it does not mount an editor or contact a live service. User browser/manual gate
pending:reload guest CList, open Editor choices, select Text and HTML, verify
editing/switching, then Login and signed-in editor choices. Actual mounting still
promotes the common runtime intentionally; no first-editor speed claim yet.
No agent browser tests, full-suite run, commit or push in this slice.


### FS20a user confirmation — 2026-12-14

User reports PASS:9 checks and editors work. Browser fixture and normal editor
behavior confirmed separately from the74 focused Node tests. Next:inspect basic
Text editor mounting prerequisites; actual mounts still promote the common runtime.

## FS20b — scoped guest Text opening

Token-free guest-ready Text mounts without an account now request editor-framework
and tags through existing partial ensureGroups. Queue and direct mount paths reuse
one preparation helper; mount serialization, body transfer, draft restore and
reference parking remain unchanged. Signed-in/retained-token/account-backed/other
editor mounts retain full-runtime readiness. Guest discovery remains scoped.
Measured production closure in Node is29 feature scripts (17 framework plus tags
and storage dependencies), not26 as initially estimated in commentary. Text opens,
reopens with unchanged body/references, and issues no network request in the fixture.
This is mocked DOM/storage evidence; native events, visual layout and live services
are not covered.99 focused Node tests /9 files pass, no failures/skips/cancellations.
Log:outputs/fs20b-node.txt. Includes editor switches/controls/references/tags,
metadata, startup/guest idle, production Read/Find/Text closure and readiness gates.
Browser fixture:https://localhost:51888/tests/text-editor-partial.browser.html?v=2026-12-14.5
Expected PASS:7 checks. Real readiness helper with synthetic session/loader; no
mounting or writes. User normal checks pending:fresh guest Editor->Text, typing,
Refs and tags; reload and restore the draft; switch to HTML and back, then Login
and normal editor behavior. No agent browser execution or speed claim. No commit/push.


### FS20b user confirmation — 2026-12-14

User reports PASS:7 browser checks and CList testing all good. This completes the
user gate separately from99 focused Node tests. Guest Text opening is confirmed;
other editor mounts still retain full-runtime readiness.

## FS20c — scoped guest HTML opening

Audited guest local mount groups now cover Text and HTML through one helper.
Token-free guest-ready HTML requests existing html-editor and tags; implementation
preparation before a transfer uses the same partial closure. No account-backed,
retained-token, signed-in or other-editor paths opt in. Existing mount queue,
TinyMCE loadDependencies/ensureTinyMCE, transfer/draft/reference lifecycle remain.
Actual production HTML closure31 feature scripts; external TinyMCE and its assets
are additional requested library resources, excluded from that count. Node test
runs the real controller/HTML handler with a mocked external library/native DOM;
reopening preserves HTML/references and initializes once, no service requests.
108 focused Node tests /11 files pass, no failures/skips/cancellations. Evidence:
outputs/fs20c-node.txt. No agent browser or live TinyMCE checks. Browser fixture:
https://localhost:51888/tests/html-editor-partial.browser.html?v=2026-12-14.6
Expected PASS:9 checks, real readiness helper/synthetic loader and session only.
User gate pending:fresh guest HTML opening/typing, tags/Refs, Text<->HTML transfer
and cancellation, reload/draft restoration, signed-in editors. Native external
library loading, visual behavior and normal interaction require those user checks.
No timing improvement asserted; no full suite, commit or push in this slice.


## FS21a — scoped guest Load menu

FS20c user gate complete:PASS:9 browser checks; normal CList testing all OK.
Guest Load now requests existing collections closure (includes local-pages-files,
editor framework, OAuth helpers),72 feature scripts in production Node evaluation.
Actual guest choices include Load blank, Load from file and From URL; no network
requests or publishing dispatch during menu opening. This deliberately reuses the
large existing collection group; splitting URL discovery further remains possible.
Signed-in menu still uses full runtime. Source invocation is synchronous before
any new readiness wait, preserving native file-picker user activation. Returned
content waits for full readiness before shared loadSavedPage; session/panel/editor
ownership is captured and rechecked. Load blank waits for full readiness before
building the complete existing choices. Self-managing loaders retain internal
lifecycle, routing and limitations; these guards do not cancel their service work.
95 focused Node tests /8 files pass, zero failures/skips/cancellations. Log:
outputs/fs21a-node.txt. Includes synchronous source dispatch and stale content
rejection, production menu closure, editor load/controls/file recognition, startup
menu and guest idle. No agent browser/live-service checks or speed claim.
Browser fixture:https://localhost:51888/tests/load-menu-loading.browser.html?v=2026-12-14.7
Expected PASS:9 checks (real startup/shared loader, synthetic delivery/UI).
User normal gate pending:guest Load choices, open/cancel file picker and load a
text file, Load blank with draft review, From URL if available, signed-in Load.
No full-suite run, commit or push in this slice.


## Load blank discovery correction — 2026-12-14

User reports FS21a PASS:9 and other Load functions fine; found blank choices only
included already-loaded handlers. Fixed discovery to reuse editorFeatureCandidates
and guarded ensureEditorImplementation before existing blank review/dispatch.
52 focused Node tests /4 files pass (outputs/load-blank-node.txt), including actual
production unloaded guest HTML/Slides/Annotate/Event choices. User visual check
pending:reload, Load->Load blank should match available built-in Editor choices.
Important unresolved behavior:existing _doLoadBlank only clears handlers with
setContent, and collection special case; collaborative/Slides/LaTeX may resume a
live document instead. Do not claim fresh-document semantics for all types. Further
work must use service-owned new-document lifecycle, preserve existing remote data
and explicitly handle account editors; listing fix is not that implementation.
No agent browser execution or live document writes. Current controls version.8.


## FS22a — scoped guest Save choices/local file path

User confirms corrected Load blank list loads editors; defer true fresh-document
semantics across service editors until the end of current startup work, as requested.
FS21a menu/other Load functions user-confirmed PASS:9. Deferred issue remains open.
Guest Save now uses existing local-pages-files and publishing-save groups through
shared menu runAction:55 feature scripts in actual production Node evaluation.
No new saver dispatch, data shapes, write/retry behavior or publication workflow.
Signed-in menu retains full readiness. Save destinations reflect existing visible
registrations, including already-open service editors. Existing saver .save() binding
and immediate click dispatch preserved; no new awaits before native saver invocation.
Production Node test opens local Save choices and runs existing raw text-file save
capture/workflow with mocked write handoff/status/native DOM:one write, no network,
guest-ready retained. External file persistence/download is not proved by that test.
86 focused Node tests /7 files pass, no failures/skips/cancellations. Log:
outputs/fs22a-node.txt. Includes save panel, file-save workflow, menu source guards,
production scoped closures, startup/guest idle. No agent browser/live-service checks.
Browser fixture:https://localhost:51888/tests/save-menu-loading.browser.html?v=2026-12-14.9
Expected PASS:9 checks, real shared loader/startup with synthetic delivery/UI.
User normal gate pending:guest Text/HTML->Save to local file (save/download and
Cancel), reload saved file, then signed-in Save destinations. No speed claim, full
suite, commit or push in this slice. Deferred Load blank semantics remain separate.


### FS22a user confirmation — 2026-12-14

User reports PASS:9 browser checks and Save works fine in CList. User gate complete,
separately from86 focused Node tests. Deferred Load blank fresh-document behavior
remains scheduled for the end of current startup work.

## FS23 — first local editor observation

Added passive tests/first-editor-baseline.browser.html. User manually opens Editor
then Text or HTML in a fresh guest frame. Fixed localEditor{Text|HTML} marks record
Requested, CodeReady, DependenciesReady and Ready on the existing queue/mount path;
no bodies/accounts/URLs or service identifiers enter mark names. Completed-resource
counts/known sizes sampled at each stage; external library assets may keep loading
after DependenciesReady. Ready is controller completion, not paint or typing proof.
No automatic application interaction, storage clearing, login or document writes.
Observer removes listeners/timer on Stop/restart/pagehide;120-second maximum.
44 focused Node tests /6 files pass, zero failures/skips/cancellations. Log:
outputs/fs23-node.txt. Synthetic observer tests verify timing arithmetic, unavailable
values, fixed labels/resource URL privacy and listener cleanup. Existing switch,
metadata and scoped production/partial readiness checks pass. No agent browser tests.
User measurement pending:https://localhost:51888/tests/first-editor-baseline.browser.html?v=2026-12-14.10
Fresh private guest, Regular3G +Disable Cache:Start; wait Guest ready;Editor->HTML;
confirm typing then Stop/Copy. This is an observation, no PASS count. Optional Text
comparison needs a fresh run. Do not reuse a run after a failed/retried mount for a
clean first-opening comparison. Desktop iframe is not an actual mobile benchmark.
No measured performance claim yet. Deferred Load blank behavior remains open.


## FS23 user observation — 2026-12-14

User confirms HTML opens and typing works. Throttled guest report version.10:
menu request17011ms;HTML request22536ms. Code529ms;dependencies5466ms;
ready13622ms. Stage differences:4937ms code->dependencies,8156ms dependencies->
mount completion. TinyMCE external delivery/initialization dominates the measured
post-request wait; these marks alone do not separate network, evaluation, asset
loading and editor initialization. No claim of a specific bottleneck within TinyMCE.
Login1186ms;guest idle3991ms;common runtime stays deferred (guest-ready,featuresReady
null). Before menu24 scripts/280566 known bytes;before editor41/586615;code55/669386;
dependencies56/669386;ready62/669386. External resource sizes may be unavailable:
flat known bytes do NOT mean TinyMCE/assets transferred zero bytes. elapsed49701ms
includes user interaction delays, not startup time. Single desktop iframe observation,
no controlled repeated comparison or actual mobile evidence. User identifies this as
throttled guest;profile/cache settings were requested previously, not restated here.
Next recommendation:inspect TinyMCE external-library and secondary asset loading,
then propose a targeted optimization based on evidence. Deferred Load blank service
fresh-document semantics remain for end of current startup work. No code changes,
new Node tests or agent browser actions in this recording step.


## FS24 — HTML TinyMCE asset lookahead

On explicit HTML loadDependencies only, reuse preloadStartupScript for six fixed
required scripts:Silver theme,DOM model,default icons,link/image/code plugins.
These are the current HTML configuration assets, not new configured features.
Hints start alongside main ensureTinyMCE request, do not execute scripts, do not
await readiness and never replace TinyMCE loading/error/retry ownership. No hints
at startup/menu discovery, no hints for already-present API; Collab/annotation
ensureTinyMCE callers unchanged. Unsupported/file mode retains normal behavior.
Six deduplicated hint links are bounded and retained for document lifetime; they
are downloads for the explicitly selected editor, not general idle prefetching.
Normal shared foreground lookahead logic is unchanged. Asset registration remains
TinyMCE-owned. Cache reuse and performance benefit need native user measurement.
CSS and other editor assets still load through TinyMCE normally.
Empirical hosted theme HEAD returned200,Content-Length440769 (uncompressed HEAD,
not browser transfer evidence). No server configuration or hosted assets changed.
43 focused Node tests /6 files pass;outputs/fs24-node.txt. Covers selection-only
hints/exact assets/deduplication/API reuse/unsupported fallback, TinyMCE lifecycle,
external loader, HTML demand, production scoped closures, observer,shared lookahead.
No agent browser or live TinyMCE test. Observer now reports htmlScriptVersion from
manifest, in addition to editorScriptVersion. Repeat same fresh private guest
Regular3G+Disable Cache observation at:
https://localhost:51888/tests/first-editor-baseline.browser.html?v=2026-12-14.11
Expect htmlScriptVersion2026-12-14.11 (editorScriptVersion remains.10). Confirm HTML
opens/typing;Stop/Copy report. No new PASS fixture; compare with13.622s prior
opening cautiously (single runs). No speed benefit asserted yet. Deferred Load
blank service fresh-document behavior remains open. No commit/push/full-suite run.


## FS24 rollback / two-selection report — 2026-12-14

User reports HTML needs two selections to load properly with htmlScriptVersion.11.
Measured code550ms,dependencies12278ms,ready13470ms vs prior529/5466/13622ms.
Total152ms lower in single samples is not useful proof of improvement. Dependencies
now take much longer and post-dependency stage shorter; no root cause inferred.
Retry behavior makes first-attempt timing ambiguous:observer may pair first request
with a later matching mark. Do not treat this as clean single-mount evidence.
Removed six HTML-specific secondary asset hints, restoring normal ensureTinyMCE
loading. Scoped guest HTML runtime and measurement marks remain unchanged. HTML
version2026-12-14.12.54 focused Node tests /6 files pass;log
outputs/fs24-rollback-node.txt. No agent browser checks; native two-selection issue
unresolved pending user details/confirmation. Asked whether first selection shows
an error, keeps chooser open, or closes onto empty editor; console message requested.
Retest fresh private session with observer URL?v=2026-12-14.12, confirm
htmlScriptVersion.12. No performance success claim or automatic retry introduced.


## HTML visibility diagnosis — 2026-12-14

User confirms html.12 still needs two selections:textarea briefly appears, disappears,
then no rich surface. Code552ms/dependencies5478ms/ready13629ms;scoped guest-ready
retained. Rolled-back hints therefore do not explain the persistent symptom.
No root cause confirmed. Observer augmented with fixed element geometry/computed
display/visibility/connectivity for Write pane/area/content/HTML root/Tiny container/
iframe;API initialized/isHidden flags and local editor request count. First sampled
ready surface and current surface are distinct; sampling is not exact ready-time
geometry. Does not read textarea content, iframe document/body or resource URLs.
28 focused Node tests /3 files pass;outputs/fs24-visibility-node.txt. Observer tests
include hidden zero-height surface, retries and forbidden-content accessor.
User diagnostic pending:first-editor-baseline.browser.html?v=2026-12-14.13;fresh guest,
select HTML once, wait20 seconds, Stop/Copy BEFORE selecting it again. This avoids
mixing first request with second-attempt readiness. Runtime HTML remains.12;
observer version.13 adds evidence only. No agent browser execution or runtime fix
claimed. Deferred Load blank fresh-document issue remains scheduled for end.


## HTML first-attempt visibility report — 2026-12-14

User diagnostic confirms one attempt, TinyMCE initialized:true/isHidden:false.
All fixed surfaces connected, computed visible, nonzero width;HTML root/TinyMCE
height500,iframe424;scrolling content area155.1high. First and current samples
both have live visible-sized surface. Thus missing/failed initialization or simple
display:none is not established;geometry lacks positions/scroll offsets, so visible
within clipping/viewport is still unknown. Code560/deps5488/ready13647ms.
Added only x/y,scrollTop/scrollHeight,overflowY and frame viewport dimensions to
same content-free observer, version query.14.3 focused observer tests pass,
outputs/html-scroll-observation-node.txt. No runtime fix or root cause claimed.
User follow-up needed:single HTML click then wait20s/Stop report atfirst-editor-
baseline.browser.html?v=2026-12-14.14. Native app scripts remain unchanged.


## HTML geometry report — 2026-12-14

User observer.14:one attempt,initialized:true,hidden:false. All inspected nodes
connected,visible,nonzero. Content x846.5/y87,h155.1,scrollTop0;HTML root x846.5/y87,
h500;Tiny container same;iframe x848.5/y136,h424;viewport1668x304. Thus zero-height,
display:none and scrolled-away root are not supported. Partial iframe lies in visible
content clipping region (roughly y136..242). Large editor exceeds short frame but
that alone does not prove reported blank surface. Code543/deps5478/ready13632ms;
common runtime remains deferred. No runtime patch or confirmed root cause. Request
visual evidence of blank state after first click, or explicit delegated browser
inspection, rather than repeat content-free timing reports or speculate further.
No new tests or agent browser actions in this recording step.


## Editor opening feedback — 2026-12-14

User screenshot shows a plain resizable textarea without TinyMCE toolbar. Cannot
prove when screenshot was taken relative to initialization;completed diagnostics
show initialized geometry. During existing slow mount,old Text and then TinyMCE's
backing textarea can be shown before real rich surface. Added view-owned persistent
Opening <label> editor status covering content area while queued mount prepares,
with content inert to prevent typing into temporary source. Restores prior inert
value and removes status after completion/failure;old cleanup cannot remove a newer
opening view. Does not change TinyMCE init, body, draft, references or libraries.
42 focused Node tests /4 files pass,log outputs/editor-opening-feedback-node.txt;
includes superseded status cleanup and existing mount/HTML/observer regressions.
This clarifies transition and prevents temporary-source typing;not proof that the
reported post-ready visual issue is fixed. User native gate pending:observer URL
?v=2026-12-14.15, single HTML selection;wait until Opening status disappears and
check toolbar/typing. editorScriptVersion should.15,htmlScriptVersion remains.12.
No agent browser tests. Screenshot inspected as supplied image;Windows browser
inspection remains blocked by tool policy. No full suite/commit/push.


## Opening transition concealment — 2026-12-14

User confirms one selection eventually opens HTML, but loading is slow and Text/HTML
areas can appear together. This confirms eventual first-click opening;does not show
performance improvement. Shared opening view now sets content opacity0 and inert
while persistent loading status is shown, restoring exact prior opacity/inert on
owned completion/failure. Dimensions/display remain unchanged for asynchronous
TinyMCE layout. No editor bodies/drafts/references or initialization changed.
52 focused Node tests /4 files pass,outputs/editor-opening-surface-node.txt;includes
concealment/restoration and stale cleanup test plus mount/HTML/Load regressions.
View sourceversion.16. User native visual gate pending:single HTML selection,
loading message until one finished editor appears;typing works. No timing report
required. Actual HTML network/library/asset delay remains unresolved. No agent
browser tests/full suite/commit/push. Deferred Load blank semantics remain open.


## Editor pane geometry ordering — 2026-12-14

User confirms single selection eventually opens HTML, but slow with two flashes.
Production controller closed chooser only AFTER mount, matching diagnostic first-
ready width~684 vs final~831:late pane resize is real, though not proved sole cause
of flashes. Move existing chooser close to start of accepted switching operation,
before asynchronous readiness/dependencies;remove post-mount close. Native layout
now begins after menu-close dispatch;CSS animation may still run and is unchanged.
Do not claim this alone eliminates all flashes or13s TinyMCE network delay.
60 focused Node tests /5 files pass,outputs/editor-pane-settle-node.txt. New test
checks chooser closes before gated dependencies and not again after success.
Existing switching/HTML/controls/production closure/demand tests pass. No agent
browser evidence. User normal visual gate:observer?v=2026-12-14.17,selectHTML once,
check chooser closes immediately,loading status remains,final editor typing works.
No timing report requested. Source editorScriptVersion.17;HTML remains.12.
Read-only hosted TinyMCE7.4.1 downloaded tooutputs/tinymce-inspect.min.js for code
inspection;not referenced by app and not executed. Its internal loadScripts uses
Promise.allSettled, so ordinary support-script execution already includes parallel
requests;rolled-back early preload hints remain removed. Current CList full styles
are awaited before menu action, so their deferred loading is not proved to explain
post-selection flashes. External asset/initialization delay still unresolved.
No server changes/full-suite run/commit/push. Deferred Load blank behavior remains.


## FS25 — vendored TinyMCE and static gzip

User authorized vendor+compression;custom HTML editor deferred. Complete official
npm TinyMCE7.4.1 package214files/8582442bytes atassets/vendor/tinymce/7.4.1;main script
matches prior hosted bytes. Published archive SHA512 verified against npm registry;
all214 SHA256 hashes stored/tested. Source/license/upstream provenance preserved.
Git text conversion disabled only for exact upstream vendor tree;authored edits LF.
Shared external loader resolves versioned assets relative to document.baseURI;
base_url/suffix and on-demand API validation/retry unchanged for HTML/Collab/
annotation/gRSShopper. All desktop builds already include assets/. No vendor code
modified or eager requests added. Loaderversion2026-12-14.18.
Launcher negotiates gzip for static text1024bytes..8MiB,LRU64compressed outputs keyed
by path/mtime_ns/size;Vary:Accept-Encoding,correct MIME/length/Last-Modified,HEAD
support. Existing no-store remains. Refused gzip/conditional/range paths retain
standard identity behavior;proxy/runtime config bodies unchanged. Per-request
representation state reset across keepalive methods. Production Caddy is external:
deploy/clist-compression.caddy plusdocs/ai/tinymce-compression-server-request.md
prepared,NOT deployed. Do not claim production compression enabled.
54 focused Node tests /8 files pass (outputs/vendor-tinymce-node.txt):vendor hashes/
build inclusion,external loader,startup assets,TinyMCE init,real scoped closures,
HTML/Collab/annotation demand. Python separately:3 launcher HTTP tests pass
(outputs/launcher-compression-tests.txt),including gzip negotiation/roundtrip,HEAD,
identity refusals/wildcards,range fallback,dynamic response isolation,keepalive.
Local launcher restarted with existing authorized profile certificates,PID10164.
Real HTTPS GET returned200 Content-Encoding:gzip,Vary,main159030encodedbytes vs
454359identity;decoded bytes match vendor exactly. This is HTTP evidence,not native
editor evidence. Approx65% less main-script transfer;no browser timing claim yet.
User browser gate pending:fresh private Regular3G+Disable Cache first-editor page
?v=2026-12-14.18;reportexternalScriptVersion.18;HTML opens/typing;normal Collab and
annotation rich fields. Existing observation now includes externalScriptVersion.
No agent browser checks/full-suite run/commit/push/production deployment. Deferred
Load blank fresh-document semantics remain for end of startup work.


## FS25 user confirmation — 2026-12-14

User reports:Night and day.Way faster.Works great now. Local vendored TinyMCE and
launcher compression functional/perceived-speed gate confirmed. No new numerical
browser timing supplied;do not quantify opening-time improvement or infer separate
Collab/annotation testing beyond the user's general confirmation. Prior automated
and HTTP evidence remain separate. Production Caddy compression remains pending
via prepared Claude request;not implied by localhost success. Deferred Load blank
fresh-document semantics remain open for end of current startup work.


## FS26 — remaining guest search provider closures

DuckDuckGo and OASIS audited against current supportsFindContext implementations:
DuckDuckGo uses explicit query/fetch/context;OASIS uses core kvstoreAuthHeader and
existing proxy POST/context. Both now opt into existing partialSearch metadata.
No transport, parsing, credentials, proxy permission, service policy or UI changed.
Google remains account/login-gated on full readiness;signed-in/retained-token
fallback remains unchanged. All four public provider closures now41 feature
scripts each,observed by actual production Node evaluation with mocked requests/
DOM.OASIS one parsed fixture result and exact proxy POST checked;DuckDuckGo one
abstract result rendered.Guest-ready retained,no collections/publishing loaded.
77 focused Node tests /7 files pass,outputs/fs26-node.txt. Includes real closures,
partial readiness/session/failure guards,Find,metadata,DDG/OASIS demand,observer.
Shared browser fixture expanded18->26checks across four opted-in providers plus
explicit synthetic legacy full-barrier provider. No agent browser/live-service tests.
User fixture:https://localhost:51888/tests/search-partial.browser.html?v=2026-12-14.19
Expected PASS:26checks.Normal check:fresh guest Find->DuckDuckGo and OASIS;results
or service-provided access/error feedback;then Read/editor/Login.A live OASIS access
failure is not evidence of client loading failure;capture exact error separately.
First-search observer instructions now cover all four.Request marks already support
them;no fresh timing requested yet.No speed claim/full suite/commit/push/deployment.
Production compression and deferred Load blank fresh-document semantics still pending.


## FS27 — Load discovery without Collections

FS26 user confirms PASS:26,DuckDuckGo/OASIS work and normal CList passes.
Moved existing From URL registration/form from collections.js into existing files.js
(no new module/manifest counts). Guest Load explicit groups now local-pages-files+
oauth-shared instead of collections:51 feature scripts vs72;21 fewer. OAuth helpers
remain declared for proxy source/header preparation;URL fetch uses identical proxy
and access checks. After fetching,URL routing explicitly waits full readiness with
captured issuer/proxy guard;file returned-content/blank readiness unchanged. No
fresh-document changes;deferred Load blank behavior still separate. Loader order,
Cancel,visible proxy errors and self-managing legacy limitations retained.
125 focused Node tests /9 files pass,outputs/fs27-node.txt:actual production menu
(no collections/network),URL fetch->readiness->route and Cancel,synthetic loader/
sourceguards,editor Load/file recognition,My Pages/public-feed editor/collection
Save regressions. No agent browser/live proxy tests;no timing claim or full sweep.
User browser fixture:https://localhost:51888/tests/load-menu-loading.browser.html?v=2026-12-14.20
Expected PASS:9checks.Normal CList:Load options,From URL and Cancel/load via existing
proxy if authorized,load a text file,Load blank list and signed-in Load/collections.
Source versions interface/files/collections.20. No startup/server restart needed
for static files. No commit/push/production deployment. Production compression
still pending prepared Claude request;actual phone5G remains unmeasured.


## FS27 URL live failure — 2026-12-14

User reports PASS:9 fixture;From URL exact public hosted-editor report fails with
NetworkError. Empirical direct targetGET200 Markdown15127bytes;proxy unauthGET401
with ACAO*,preflight204 with ACAO* and expected request headers. Guest /public-key
GET200,enabled/key present. Actual request with discovered key kept in memory:
HTTP500,text/plain3671bytes,NO ACAO. Thus actual server failure hidden by missing
CORS explains browser NetworkError;500 root cause unknown. No secrets/body printed.
Failure occurs before the new client routing-readiness wait.No client workaround.
Prepareddocs/ai/proxyp-url-load-error-server-request.md for Claude:fix actual500 and
error CORS,preserve dirty work/access/SSRF policy,verify exact public target and
regressions. No server changes/deployment claimed;native URL gate remains blocked.
No new automated tests;prior125 focused Node tests and user9 fixture remain separate.


## FS27 proxy fix review and live recheck — 2026-12-14

Reviewed public Claude report proxyp-decoded-content-500-fix-2026-12-14.md
(downloaded read-only tooutputs/proxyp-fix-report.md). Claude reports Plack Lint
rejected decoded Unicode body;three relay success paths now use decoded_content
(charset=>'none'),retaining content decoding but preserving raw body bytes. Reports
GET/POST callsite fix,auth/SSRF/CORS logic unchanged,regression tests/deployment.
Those server internals/tests are Claude-reported,not locally inspected/re-run.
Independent HTTP check ofexact public target through guest key discovered in
memory:200,text/markdown;charset=utf-8,ACAO*,no Content-Encoding,15127bytes,
byte-identical to direct document. Evidence outputs/fs27-proxy-fixed-verification.json.
No access key/private credentials or response body exposed. This resolves the
previous server HTTP blocker;user normal CList From URL retry remains pending.
No CList runtime edits,new Node tests or agent browser action in this step.
General unexpected server500 CORS hardening was not separately demonstrated by
report;do not claim universal error coverage from this exact-path fix.


## FS28 — Markdown source and explicit HTML/Collab conversion

User confirms proxy From URL now works;FS27 normal URL gate complete. User requested
Markdown-specific choices and explicitly added Collab conversion;collaborative .md
plain-text source editing deferred and recorded in docs/roadmap.md.
Shared recognition now retains text/markdown for Markdown MIME (parameters allowed)
or .md/.markdown filenames/URL hints.Native JSON/marked Collections/explicit CList
HTML envelopes retain precedence. From URL passes URL hint through shared detector;
local files already pass filename. Shared choices restrict Markdown to Text source,
explicit Convert Markdown to HTML,and Convert Markdown to HTML->Collab when available
under existing capabilities/registration. LaTeX/Annotate not offered for Markdown.
No custom parser:vendor Marked15.0.12 MIT browser script39903bytes,gzip6 12440bytes,
no runtime dependencies/Node/server/API. Script/license/source map/provenance/hashes
preserved underassets/vendor/marked. Parser requested only after explicit conversion;
Text and Cancel do not load it. Existing external dependency loader deduplicates,
validates API and owns retry behavior. Converted HTML passes existing sanitizeHtml;
original operation checked after parser wait. Same target review/draft/reference/
mount lifecycle retained;local .md/.markdown->HTML filename hint becomes.html,
original file unchanged. No native Markdown collaboration or new stored shapes.
109 focused Node tests /8 files pass,outputs/markdown-loading-node.txt:recognition,
Text exact source/no parser,real Marked headings/emphasis,HTML/Collab dispatch with
sanitizer boundary stub,stale conversion/Cancel/parser failure,URL filename hint,
local vendor hashes,loader deduplication and existing mount/Load regressions.
Browser fixture inline syntax checked;not browser execution. Native DOM sanitizer
and script-loading fixture user-pending:
https://localhost:51888/tests/markdown-loading.browser.html?v=2026-12-14.21
Expected PASS:14checks;real recognition/controller/parser/native sanitizer with mocked
views/mounts,no service writes. Normal CList:user loads same .md URL or local file,
Text source or explicit HTML conversion;when signed in,Collab conversion. Existing
content-review choices still apply. Real Collab writes occur only on user's normal
explicit workflow.No agent browser checks/full-suite run/commit/push/deployment.


## FS29 — URL helper readiness after source selection

FS28 user confirms PASS:14,Markdown Text/HTML/Collab and normal CList all pass.
Roadmap updated:optional Save back to.md after converting Markdown to HTML/editing;
explicit reverse conversion/provenance/fidelity planning deferred,separate from
collaborative Markdown source editing.
Guest Load menu now requests local-pages-files alone:41 feature scripts vs51 in
FS27,vs72 before separation. Existing From URL loader waits for oauth-shared only
when its issuer helper is absent and user explicitly selects that source;guest-ready
uses shared partial ensureGroups,signed-in/other phases retain normal readiness.
Captures current source session,controls/load generations and panel node before
wait;expired controls cannot render a form. Helper failure propagates to existing
Load controller feedback;no automatic retries. File picker path unchanged,retains
click gesture;URL fetch/proxy,full content-routing wait and Markdown choices retained.
126 focused Node tests /8 files pass,outputs/fs29-node.txt:actual41-script menu,
URL selection-only helpers/cancel/stale controls/failure,Load/menu/file recognition,
My Pages/public-feed editor regressions. No agent browser/live-service tests,
new timing claim,full-suite run,commit/push/deployment.
User fixture:https://localhost:51888/tests/load-menu-loading.browser.html?v=2026-12-14.22
Expected PASS:9checks. Normal CList:fresh guest Load->From URL opens form and loads
same public Markdown URL;Cancel and text-file picker still work;signed-in Load.
Production compression and deferred blank-document semantics remain separate.


## FS30 — Read/Find prerequisites without editor framework

FS29 user confirms PASS:9,URL/Cancel/file/signed-in Load and normal CList pass.
Reader-menus now directly requires references rather than editor-framework;shared
reference modules retained,14 editor scripts deferred. Actual production closures:
Read choices13 vs27;Find14 vs28;public reading26 vs40;four public searches27 vs41.
Full/account-aware fallback script counts165/252 unchanged;editor framework17 still
explicitly available. No new group or source module. Immutable directory snapshot
retained,comparison documents approved new reader dependency edge.
Shared attributed drop handles unregistered Text by capturing transfer text/reference,
original textarea/body/selection/session and loading existing editor-framework via
partial ensureGroups;rejects changed target/session/draft. No native drop replay or
write retry. Existing loaded-editor path unchanged. Navigation Alt+A prepares same
framework when absent before existing annotation switch. Public feed-membership
capture normalizes not-yet-registered default Text identity so valid code registration
does not invalidate original operation;real target/session changes still expire it.
170 focused Node tests /18 files pass in disjoint scopes:161/16 files in
outputs/fs30-node.txt plus9/2 inventory/assets inoutputs/fs30-inventory-node.txt.
Covers actual menu/feed/search closures,lazy drop/newer draft,first membership
handoff,annotation/editor references,navigation/reader/startup/foundation/guards.
No agent browser/live-service evidence or timing speedup asserted.
User fixture:https://localhost:51888/tests/read-find-prerequisites.browser.html?v=2026-12-14.23
Expected PASS:17checks;production manifest/planner only,no feature execution or
service writes. Normal fresh guest:Read/feed expansion/navigation,Find/search,
Write about this,drag a feed excerpt/link to Text,Alt+A;then edit existing personal
feed collection if available,Login and signed-in reader/editor. These native gates
matter because fixture cannot prove drag/keyboard/browser behavior.
No full suite/commit/push/production deploy. Deferred Load blank behavior remains.


## FS31 — click selection and dragged entry references

FS30 user confirms PASS:17,Read/Find,Write about this,Text drag,Alt+A and normal CList.
User requested click-to-select for Alt+A and entry attribution on dragged excerpts.
Navigation now selects current noninteractive row clicks without scrolling;J/K keep
scrolling,buttons/links/editing/modal behavior remains guarded. Existing captured
annotation reference/selection and reader lifetime reused;no parallel selection state.
Dragstart identifies containing current feed row even outside statusSpecific child,
including text-node targets. Source entry takes precedence over embedded link URLs.
Drag-end clears private row/legacy reference capture. Stale source rows are rejected;
source row lifetime also participates in delayed Text preparation guard. Existing
insertLink/insertLinkVia adds page refs;deduplication unchanged. No native service,
account,record or publication changes. User drag to service editors still relies
on their existing insert support;no claim for unsupported targets.
99 focused Node tests /9 files pass,outputs/feed-selection-refs-node.txt. Includes
click->Alt+A/no jump/control/stale guards,real attributed drop with embedded URL,
refs insertion/stale row rejection,lazy Text/newer draft,reader/navigation/annotation/
references/public-feed regressions. No agent browser or live-service checks.
User fixture:https://localhost:51888/tests/navigation.browser.html?v=2026-12-14.24
Expected PASS:46checks (real nav modules,mocked event delivery/scroll/mount).
Normal native gate:reload;click entry body then Alt+A withoutJ/K;drag a text excerpt
from a different entry into Text,openRefs and verify source entry URL/title. Confirm
normal reading/search/editor behavior. Fixture cannot prove native drag data.
No full sweep/commit/push/deploy. Deferred Load blank and Markdown roadmap items
remain separate from this user-requested interaction correction.


## FS32 — full Node regression checkpoint

FS31 user confirms PASS:46,click->Alt+A,drag->correct source Refs and normal CList.
Full command:node --test tests/*.test.cjs. Initial2406 tests:2400pass/6fail. Findings:
three old assertions incorrectly required feature scripts before core interface in
raw HTML;updated to assert interface last within staged core manifest while keeping
feature dependency checks. Two proxy fixture failures loaded URL registration from
its old collections module;Node/native fixture now load file-recognition/files.
One genuine compatibility fix:annotateNavigationReference early stale guard must
returnfalse (established contract),notundefined. Restored false before prep/expired
prep. User native behavior already confirmed;no other runtime behavior changed.
79 affected-file checks passed,then full sweep repeated:
2406/2406 tests pass across288 files,0fail/skip/cancel,~21.8seconds. Evidence:
outputs/fs32-full-node.txt. This is full Node evidence,not browser/native/live-server
or Python validation. Prior launcher3 Python HTTP tests remain separate evidence.
No agent browser checks,commit,push or production deployment.
FS32 next measurement pending:fresh private guest Firefox Regular3G+Disable Cache,
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.25
Select Throttled guest,Run baseline,stay idle/logged out and copy result. No repeat
of already-confirmed manual checks requested. Current measurements should include
local gzip;labels do not configure network/cache. Compare transfer and readiness
separately from actual mobile CPU/network and inferred interaction readiness.
Production Caddy compression and actual phone benchmark remain pending;deferred
Load blank fresh-document behavior remains for end of startup work.


## FS32 updated throttled guest baseline — 2026-12-14

User explicitly used Firefox Regular3G and Disable Cache,fresh guest probe:
Login/Register code312ms;pane handlers/buttons/default Read DOM observed318ms;
idle/basic2183ms;core requests1319..2179ms (860ms).24 scripts/26resources,
114397known transfer bytes vs275323decoded bytes. Guest-ready,featuresReady null:
full runtime remains deferred as intended. FCP unavailable,not zero;no paint speed
claim. Code readiness/DOM observation are not proof of interaction;prior manual
functional checks remain independent evidence. Exact report stored:
outputs/fs32-throttled-guest-user-2026-12-14.json.
Nearest prior pre-compression December14 idle example (first-search.3):auth1184ms,
idle3832ms,24scripts/280442known transfer bytes. Current auth~74% lower,idle~43%
lower,known transfer~59% lower across these single observations. Different scripts
and iframe timing/resource visibility limit attribution;not controlled repeated
performance statistics or actual phone/5G evidence. startupScriptVersion.3 is
expected unchanged startup-controller version,not proof of stale edited modules.
FS32 baseline gate complete. No new runtime changes/tests/agent browser actions.


## FS33 — scoped ordinary file and URL content routing

After FS32 guest validation,next shared bottleneck was full runtime before opening
acquired files/URLs. Added prepareSharedFileRouting shared by Load controller and
From URL. Only recognized string text/plain,text/html,text/markdown,token-free
unregistered guest-ready inputs without collection/specialized editor metadata use
existing editor-framework+tags partial readiness. Native/specialized/unrecognized,
signed-in or retained-token inputs keep full fallback. Caller guard passed unchanged.
Source acquisition/file-picker gesture untouched;URL proxy and Markdown conversion
remain existing paths. No service/account/storage shape changes or writes.
Pure collection-formats.js moved from Collections group to beginning of
local-pages-files (same filename,no duplicate/new module,386 total features). Needed
because recognition must not lose native collection shape before full fallback;
prior menu separation could otherwise mark collection text as recognized too early.
Production test now detects nonempty collection before full routing,opens Markdown
source with exact text and stays guest-ready:46feature scripts vs165 full fallback.
Load choices now42 vs41 because pure format interpreter is correctly included.
138 focused Node tests /11 files pass,outputs/fs33-node.txt:shared eligibility/
fallback guards,actual production routing/native recognition,Markdown/URL/file/
Load/switch/collection regressions and inventory updates. Existing immutable loading
snapshots preserved;comparison documents approved interpreter relocation.
User fixture:https://localhost:51888/tests/file-routing-partial.browser.html?v=2026-12-14.26
Expected PASS:15checks;real shared controller,mocked session/loader,not native picker
or mounts. Normal fresh guest:load text/HTML/Markdown file or URL,select Text/HTML,
verify Cancel and drafts remain;normal signed-in/native collection loading if
available. No agent browser/live-service tests,new timing claim,full-suite rerun,
commit/push/deployment. Deferred Load blank fresh-document behavior remains separate.


## FS34 — bounded initial core paint opportunity

FS33 user confirms PASS:15,file/URL Text/HTML,Cancel,signed-in loading and normal
CList all pass. Latest idle baseline had Login312ms vs core-start1319ms. Inspection
found initial core bootstrap awaiting two RAF callbacks without fallback;off-screen
Firefox iframe frame throttling may explain delay,but cause not yet empirically
confirmed. Added shared injectable waitForCorePaintOpportunity:two RAF callbacks
or scheduled100ms timer,whichever first;cancel unused frames/timer,one continuation.
No-RAF environment retains zero-delay timer yield. Timer delivery can itself be
throttled;100ms is scheduled delay,not a guaranteed wall-clock maximum. No paint
proof claimed. Core script ordering/deduplication/guards/auth staging unchanged.
Managed hasPaintOpportunity still set only after gate resolves. Added fixed marks
corePaintGateStart/Ready/Frames/Fallback;baseline reports start,ready,wait,outcome,
scoped to latest gate start. No user data in marks.
58 focused Node tests /8 files pass,outputs/fs34-node.txt. Covers real scheduler
helper/frame-vs-timer cleanup,core transport/retry/unsafe failure,early auth/guest/
signed-in startup and source inventories. No agent browser/native timing evidence.
User fixture:https://localhost:51888/tests/core-loading.browser.html?v=2026-12-14.27
Expected PASS:31checks:23 shared logic+8 native local script-delivery checks. No
login/storage/service writes. Then normal CList Login/read/editor checks and repeat
fresh private Regular3G+Disable Cache baseline:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.27
Stay idle/logged out;copy report including corePaintGateWaitMs/corePaintGateOutcome.
No performance improvement claim until measurement. No full sweep/commit/push/
production deploy;deferred Load blank fresh-document behavior remains separate.


## FS34 user confirmation and timing — 2026-12-14

User reports PASS:31,normal CList works,and identifies report as throttled guest.
JSON label Unlabelled does not configure throttling;retain original label. User did
not restate exact profile/cache settings in this reply;Regular3G+Disable Cache was
requested and used for preceding baseline. Report:
outputs/fs34-throttled-guest-user-2026-12-14.json.
Paint gate310..410ms,100ms,timer fallback;core start410ms vs prior1319ms (-909ms).
Core download interval1499ms vs prior860ms (+639ms),so net idle1912ms vs2183ms
(-271ms,~12%). Auth308ms vs312ms essentially same. Pane/button/default Read DOM
observed313ms.24scripts/114753known transfer bytes,276467decoded. Guest-ready,
featuresReady null. FCP unavailable;no paint/interaction proof or actual phone
benchmark. Timer branch is empirically confirmed in this iframe;does not prove
all prior delay was RAF throttling or a repeated statistical speedup. Native
functional gate confirmed separately by user. FS34 complete;no new runtime edits,
tests or agent browser actions in recording step.


## FS35 — bounded shared lookahead for core downloads

Eight staged core scripts still execute serially. Core loader now passes optional
preloadScript adapter into existing createFeatureLoader;production callback checks
for existing preloadStartupScript dynamically (registered by first core module).
No adapter available initially means no hints;subsequent script boundaries use
same next-two bound/exact URL/classic mode/high priority/cleanup and fallback as
feature loader. No new loader,script copies,third-party requests,eager feature or
core execution. Paint gate still precedes actual core requests/hints. Auth remains
eager and complete handoff still waits all core scripts. Optional-hint failure now
uses existing startup status when full showStatusMessage helper is not yet loaded,
so failed optional preloading cannot throw from its feedback path before core UI.
60 focused Node tests /8 files pass,outputs/fs35-node.txt. Includes delayed adapter
availability,no hints before paint,no early execution,hint cleanup,network/unsafe
recovery,unsupported/file fallback/early feedback,auth/guest/signed-in/startup assets.
Native user fixture:https://localhost:51888/tests/core-loading.browser.html?v=2026-12-14.28
Expected PASS:38checks (27 shared+11 native local transport/lookahead). No login,
storage or service writes. Then normal CList checks and fresh private idle baseline
Regular3G+Disable Cache atstartup-baseline.browser.html?v=2026-12-14.28.
startupScriptVersion now.28 because preload feedback code changed;preload resource
entries may appear. Unique script total should remain24;entry counts may include
cache reuse,not duplicate execution. Compare core request interval and transfer,
not just mark names. No speed gain claimed until user measurement. No agent browser,
full sweep,commit/push or production deployment. Deferred Load blank remains open.


## FS35 user validation — 2026-12-14

User reports PASS:38,normal CList works,and explicitly Regular3G+Disable Cache.
Exact report:outputs/fs35-throttled-guest-user-2026-12-14.json.
Paint gate316..416ms,100ms timer fallback. Core417..1468ms=1051ms vs1499ms prior
(-448ms/~30%). Idle1471ms vs1912ms (-441ms/~23%). Auth315ms vs308ms essentially
unchanged;pane/defaultRead DOM observed402ms vs313ms is sampled availability,not
paint or interaction latency.24scripts/114871known bytes vs114753 prior,essentially
same transfer;6preload-initiated entries do not mean6extra scripts:24unique total
and24script resource entries. Known decoded276896bytes.FCP unavailable.Full runtime
still deferred (guest-ready,featuresReady null). Native user fixture separately
confirms execution/order functionality. Single-run observations,not controlled
repeat statistics or actual mobile benchmark. FS35 complete;no new code/tests/
agent browser actions in recording step.


## FS36 — signed-in startup observation before optimization

Guest FS35 complete;next stage is signed-in account restoration/background costs,
measured before changing behavior. Existing baseline now adds safeSessionProgress:
only fixed key/foundation/accounts/features/complete numeric cumulative timings,
fixed stage name and finite nonnegative elapsed. No username/account/token/error
text copied. Adds resourcesAtFeaturesReady and backgroundPreparationWaitMs from
featuresReady-basicReady (not a duration proof for a specific task). Account-ready
mark and stage-relative elapsed have different origins;do not subtract blindly.
Instructions:signed in normal CList,then navigate to observer in SAME TAB because
session encryption material is tab scoped;label does not authenticate. Existing
normal app restoration still happens inside frame. No application session/account
or startup behavior changed,storage not cleared,no automatic login or user actions.
23 focused Node tests /4 files pass,outputs/fs36-node.txt. Synthetic probe tests
verify whitelist/privacy/invalid number rejection and separate account/background
arithmetic;existing signed-in/core/probe regressions pass. No agent browser checks.
User measurement pending:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.29
Select Signed-in comparison,Regular3G+Disable Cache,Run baseline,do not select tools,
copy report. If sessionPhase guest,session not restored;do not classify as signed-in.
No new PASS fixture needed.No measured signed-in result yet,no speed claim/full
sweep/commit/push/deployment. Production compression,mobile validation and deferred
Load blank fresh-document behavior remain pending separately.


## FS36 user measurement — 2026-12-14

Signed-in comparison received; sessionPhase/startupPhase ready. Report preserved
in outputs/fs36-signed-in-user-2026-12-14.json. Shell1485ms; account/basic readiness
11511ms; full features19430ms. Account-stage interval579..1335=756ms; subsequent
preparation/reconciliation interval1335..8456=7121ms. These are cumulative session
intervals, not isolated network timings. Background after basic readiness7919ms.
Account-ready213 unique scripts/615246 known transfer bytes; full265/723851 bytes.
192 preload entries belong to those unique scripts, not additional scripts.
FCP unavailable. Single user observation; latest reply does not independently
restate throttling/cache settings. No new browser PASS or automated test run.

Code inspection: app-startup waits signedInGroups(account-management,reader-menus,
publishing-save) and configured service implementations before resolveAccountView;
session-lifecycle waits that barrier before reconciliation/display. FS36 measurement
complete. Recommended next slice: separate minimal account-list/control readiness
from service preparation, preserving explicit edit/use readiness and reconciliation
ownership. Implementation not begun; no runtime changes in this recording step.


## FS37 — saved accounts before service implementations

Implemented; user browser/normal-app confirmation pending. Signed-in startup loads
existing account-management/reader-menus/publishing-save presentation prerequisites,
then releases account-view readiness BEFORE configured service implementations.
Session restoration and account-panel read/refresh use presentation-only shared
reconciliation (prepareServices:false). Detached snapshots, captured session/registry
ownership and stale/error checks remain unchanged. All other reconciliation callers
retain service preparation by default. Explicit Add/Edit/reauthorize and service
selection retain existing readiness barriers; configured services/common tools still
load in the background, not newly on-demand for signed-in users. Reader/save view
prerequisites remain foreground; this is not minimal Accounts-only loading.

110 focused Node tests across11 files pass (outputs/fs37-node.txt), including real
startup/session/reconciliation with a stalled configured service, captured session
replacement, production Accounts readiness, account forms/flows/reauthorization,
guest/menu behavior and existing startup regressions. Mocks cover delivery/storage/
crypto/views; no live-service or agent browser evidence, no measured speed claim.

User fixture: https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-14.30
Expected PASS:64 checks. Normal CList: reload while signed in; confirm saved Accounts
list, existing account Edit (without saving), Add Account choices, Read and editors.
Optional same-tab signed-in baseline comparison after login:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.30
Use the same Regular3G/Disable Cache setup and Signed-in comparison label; stay idle
and copy report. Expected startupScriptVersion2026-12-14.30. Compare account-ready
mark/resources separately from full-features readiness. No storage reset or writes
required. Production compression/mobile/deferred Load blank remain separate.


## FS37 validated; FS38 bounded background lookahead — 2026-12-14

User confirms FS37 PASS:64 and Accounts/Edit/Add choices/reading/editors/normal
CList. Exact signed-in report: outputs/fs37-signed-in-user-2026-12-14.json.
Accounts/basic6100ms vs11511ms (-5411ms/~47%);77 scripts vs213;325022 known bytes
vs615246. Session account interval589..1358=769ms; preparation/reconciliation
1358..3044=1686ms vs7121ms. Full readiness28367ms vs19430ms (+8937ms),265 scripts
and723982 known bytes; background interval22267ms. FCP unavailable. Single-run
comparison; do not describe the full-load slowdown as a measured per-file cause.
Inspection identifies background lookahead disabled by loader policy while more
services now use that path. FS37 complete; no new speed guarantee.

FS38 reuses shared next-two-selected-script lookahead for background tasks, with
low fetch priority (browser hint, not guaranteed scheduling). Foreground hints
retain high priority; task scheduling still favors foreground at script boundaries.
Execution remains ordered, selected group closure unchanged, accepted scripts are
not replayed, and consumed/abandoned hints use existing cleanup. Removing a hint
does not guarantee cancellation of an in-flight request; a currently executing/
downloading script cannot be preempted. Idle guest still stops before background
work; no additional service groups or guest eager payload. Full readiness behavior
and failure/retry rules unchanged. No speculative execution or service writes.

68 focused Node tests across8 files pass, outputs/fs38-node.txt. Shared planner/
loader tests cover bounded low-priority selected hints, foreground switching,
cleanup/retry/evaluation failure/order; native adapter priority/fallback tested with
mock DOM. Existing core, guest and signed-in/session/menu regressions pass.
No agent browser/live-service tests or performance claim; user validation pending.

Run https://localhost:51888/tests/script-lookahead.browser.html?v=2026-12-14.31
Expected PASS:27 checks (19 shared +8 native local-transport checks). It checks
low-priority native hints, no early execution, ordering, cleanup and fallback.
Then normal CList signed-in Accounts/Edit/reading/editors. For comparable timing,
use same-tab signed-in baseline with same Firefox Regular3G/Disable Cache setup:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.31
Select Signed-in comparison, stay idle, copy report. Expected startupScriptVersion
2026-12-14.31; compare account readiness and full readiness separately. No storage
clear, service write or deployment required.


## FS38 confirmed; FS39 independent Accounts presentation — 2026-12-14

User confirms FS38 PASS:27 and Accounts/reading/editors/normal CList. Exact report:
outputs/fs38-signed-in-user-2026-12-14.json. Accounts6324ms vs6100ms; full tools15824ms
vs28367ms (-12543ms/~44%); background9500ms vs22267ms. Full unique scripts265,
known transfer724029bytes essentially unchanged;244 preload entries are included
in unique counts, not additional scripts. Account stage591..1335=744ms and following
preparation/reconciliation1335..3262=1927ms. FCP unavailable. Single observations,
not controlled repeated statistics. FS38 complete.

FS39 implemented: foreground signedInGroups now account-management only, retaining
its storage/catalog prerequisites. Session account view installs registry/essential
visibility without requiring reader/publishing renderers. Shared view helper refreshes
whichever renderers exist; account-panel refresh uses it too. Full startup completion
refreshes tool choices using latest CList.accounts only when accountRegistryCurrent()
accepts its captured ownership. Never reuse original restoration snapshot or replace
registry from tool presentation. Account actions/service selection retain readiness
barriers; background group selection, ordering and signed-in full loading unchanged.
Reader/publishing choices may initialize later, while Accounts is already usable.
No account/session/record shapes changed; no service-specific loading code added.

121 focused Node tests across14 files pass, outputs/fs39-node.txt. Production startup
with held background proves Accounts precedes reader/publishing scripts and configured
services; completion uses latest owned registry and skips unowned registry. Shared
actual session view tests absent/partially/fully available renderers. Existing session,
account forms/reconciliation/readiness/reauthorization, reader/publishing views, guest,
menu and startup regressions pass. No agent browser/live-service tests or speed claim.

User fixture (64 foundation +6 account presentation checks):
https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-14.32
Expected PASS:70 checks. Normal signed-in CList: Accounts list, existing account Edit
without saving, Add Account choices, reading, editors and publishing account choices.
For timing, same-tab Signed-in comparison with same Regular3G/Disable Cache setup:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.32
Stay idle/copy report; expect startupScriptVersion2026-12-14.32. Compare Accounts
and full-tools readiness independently. Browser/manual/timing confirmation pending.
No commit/push/deployment; production compression and deferred Load blank remain open.


## FS39 confirmed; FS40 bounded session/background paint waits — 2026-12-14

User confirms FS39 PASS:70 and Accounts/Edit/Add/reading/editors/publishing choices/
normal CList. First report: outputs/fs39-signed-in-user-2026-12-14.json. Accounts
4868ms vs6324ms (-1456ms/~23%);42 scripts vs77;249600 known transfer bytes vs325069.
Full features15021ms vs15824ms;265 scripts/723731 known bytes. Session account
interval595..1342=747ms; preparation/reconciliation467ms. FCP unavailable.
Second report: outputs/fs39-signed-in-inspector-closed-user-2026-12-14.json. User
explicitly closed Inspector: Accounts2160ms, full4514ms,FCP125ms,core download19ms.
Record separately: equivalent throttling/cache conditions not established after
closing tools; do not attribute difference solely to Inspector overhead or compare
it as another controlled Regular3G run. FS39 complete.

FS40 implemented: production application paint adapter reuses existing
waitForCorePaintOpportunity (two animation frames or scheduled100ms timer, first
wins, callbacks cleaned). Applies to initial session and background paint waits.
Core already uses this same helper. Standalone hosts without core gate preserve
old two-frame/zero-timer behavior. Does not prove pixels painted; timer delivery
can itself be delayed. No auth validation, group/order/foreground/background policy,
account records, storage or service calls changed. No new dependencies/modules.

71 focused Node tests across8 files pass, outputs/fs40-node.txt. Shared tests prove
session/background adapter releases via frames or fallback and cleans callbacks;
existing core retry/order, session, signed-in/guest/menu/foundation tests pass.
Initial adapter fallback regression in standalone synthetic hosts was corrected
by retaining their prior frame behavior before final passing run. No agent browser
or live-service checks, no measured performance claim.

Run https://localhost:51888/tests/core-loading.browser.html?v=2026-12-14.33
Expected PASS:42 checks (31 shared +11 native transport). Then normal CList login,
Accounts, reading and editors. Same-tab signed-in timing comparison:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.33
Keep Inspector open with same Regular3G/Disable Cache settings for comparability;
select Signed-in comparison, stay idle, copy report. Expected startupScriptVersion
2026-12-14.33. Browser/manual/timing confirmation pending. Progress independent of
Collab sharing; no commit/push/deployment. Deferred Load blank remains open.


## FS40 user timing received — 2026-12-14

Exact report: outputs/fs40-signed-in-user-2026-12-14.json. Accounts/basic3419ms
vs4868ms (-1449ms/~30%); full features12292ms vs15021ms (-2729ms/~18%). Counts
unchanged:42 scripts at Accounts,265 full; known transfer249763/723894 bytes.
Session account interval560..1344=784ms; subsequent preparation/reconciliation410ms.
Shell1564ms; FCP unavailable. Single observations, no isolated causal measurement.
User timing confirms ready session/startup but does not constitute browser fixture
or manual interaction confirmation. PASS:42 core fixture and normal CList checks
remain pending; do not mark FS40 complete or advance runtime changes yet. No new
code/tests/browser actions in this recording step.


## FS40 complete; FS41 minimal startup foundation — 2026-12-14

User confirms FS40 PASS:42 and normal CList. Timing already preserved in
outputs/fs40-signed-in-user-2026-12-14.json: Accounts3419ms/full12292ms. FS40 complete.

FS41 moves external-libraries(one script),account-transfer(three),references(three)
out of foundation; catalog+storage-account-data now form the dependency-closed
prefix. Foundation8 instead of15 feature scripts; account-management closure11
instead of18. Existing group IDs/files/dependencies/full common and service sets
retained; these seven remain available through explicit tool prerequisites or
later background loading. No additional server/library or data-shape changes.
Index manifest reordered only for new prefix; historical inventory snapshot remains
immutable, current policy tests describe approved delta. Guest idle payload unchanged.

Broader preference retry check exposed that early presentation-only restoration
must not bypass service preparation for explicit reads AFTER full startup. Session
reconciliation now prepares configured types when startup phase is ready; initial
account presentation remains independent. Existing corrected-preference retry test
verifies newly eligible service loads once, with no accepted script replay.

251 focused Node tests across31 files pass, outputs/fs41-node.txt (zero failures/
skips/cancellations). Covers changed inventories, dependency closures, startup,
accounts, transfers, preferences and service-loading behavior. Full suite not run.

User fixture: https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-14.34
Expected PASS:76 checks:64 earlier foundation +6 current-manifest dependency checks
+6 account-view checks. Local index manifest is read; scripts/storage/service I/O
remain mocked. No agent browser/live-service tests. Confirm normal Login, Accounts,
existing Edit, Add Account choices, reading, editors and Refs. Timing comparison:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.34
Same-tab Signed-in comparison;keep same Regular3G/Disable Cache settings, stay idle,
copy report. App-startup cache version34 marks manifest revision; runtime loader
behavior otherwise unchanged. No measured speed claim, commit/push/deployment.


## FS41 complete; FS42 signed-in Read-menu readiness — 2026-12-14

User confirms FS41 PASS:76,Accounts/Edit/Add/reading/editors/Refs and normal CList.
Exact report:outputs/fs41-signed-in-user-2026-12-14.json. Accounts3152ms vs3419ms
(-267ms/~8%);35 scripts vs42;236755 known bytes vs249763. Full12656ms vs12292ms
(+364ms);265 scripts/723900 known bytes essentially unchanged. Session account
interval341..1127=786ms; preparation/reconciliation421ms. FCP unavailable;single
observations, no controlled statistical result. FS41 complete.

FS42: main Read button can request existing reader-menus group once signed-in
sessionLifecycle is ready, through existing captured startup.runAction. Restoring
sessions keep full fallback; guest public-feed scope unchanged. Read does not
promote unrelated runtime just to display already-restored accounts. Service/feed
selection still uses existing full-runtime readiness; no service adapters changed.
Annotations/Collections/Calendar choices now enter runReaderMenuTool, capturing
reader panel version/session and reusing shared action readiness/latest-menu intent.
Fallback standalone ensureGroups remains guarded; stale/error behavior preserved.
Annotation/collection invalidation retained; Calendar preserves current feed.
Deferred tool globals are looked up only after readiness. This helper owns no
accounts/credentials or service-specific loading. No eager work added for guests.

85 focused Node tests/10 files pass, outputs/fs42-node.txt. Production menu binding
selects scoped signed-in Read only after restoration. Real startup/session/reader
fixture holds unrelated runtime and opens the menu; tool selection waits registration.
Controller tests reject replaced session/reader intent and show current load errors.
Existing reader/session/menu/account/startup/guest regressions pass. No agent browser
or live service tests; menu speed not yet measured.

Run https://localhost:51888/tests/reader-readiness.browser.html?v=2026-12-14.35
Expected PASS:38 checks. Mocked script/storage/crypto/view boundaries; no real writes.
Normal signed-in CList: after reload open Read before remaining tools finish; verify
account choices and normal feed selection. Check Annotations, Collections and Calendar
choices, account editing and editors. No new idle startup baseline required for
this menu-only slice. User browser/manual confirmation pending. No commit/push/
deployment; deferred Load blank remains separate.


## FS42 complete; FS43 first account-reader observation — 2026-12-14

User confirms PASS:38 and all requested normal CList checks; FS42 complete.

FS43 measures first account-reader initialization before changing its shared
service readiness. Reader emits fixed accountReaderRequested/CodeReady/Settled
performance names with numeric requestId detail only for initialize=true. Marks
contain no type/account key/token/URL/content; observation report omits requestId
and matches it privately to prevent mixing different selections. Requested precedes
code preparation; CodeReady precedes handler initialization; Settled includes handled
errors/stale attempts and is not proof of successful reading. Later feed-button
operations excluded. No readiness/authorization/transport policy changed.

New user observer:tests/account-reader-baseline.browser.html. Uses normal app frame,
manual account selection, no automated clicks/login/storage reset. Report resource
URLs are summarized into counts/bytes only. Samples fixed readiness/version/timing
fields. First marked initialization is retained; no automatic full-ready cutoff.
No data or credentials are copied into observer report.120-second timeout/pagehide
cleanup; same-tab login required for tab-scoped key. Desktop/iframe is not a phone
benchmark. Different service initializers do different work; report manual success
separately, including whether articles appeared or a feed button was still required.

40 focused Node tests across5 files pass, outputs/fs43-node.txt. Actual reader emits
ordered fixed names/numeric identity only; probe rejects mixing request identities,
handles missing stages and omits private resource names/extra mark data. Existing
reader/session readiness and menu regressions pass. No agent browser/live-service
tests. No additional PASS fixture or idle startup baseline needed; user measurement
pending before shared service-loading changes.

User:log in normal CList, navigate SAME TAB to
https://localhost:51888/tests/account-reader-baseline.browser.html?v=2026-12-14.36
Keep Regular3G/Disable Cache,Start observing,click Read and an existing readable
account as soon as accounts are ready. After it opens,Stop/Copy results. Confirm
whether reading worked; share service name separately if useful, never credentials.
Expected startupScriptVersion2026-12-14.36. No commit/push/deployment.


## FS43 observation follow-up — 2026-12-15

User report preserved in outputs/fs43-account-reader-user-2026-12-15.json. Accounts
3225ms; full13435ms. First requested5804ms; settled7637ms later (~13441ms), but
CodeReady absent. User confirms account opened. Original probe reported first
attempt only; this does NOT establish that first attempt initialized successfully
or prove a missing timing mark bug. Earlier chat conclusion was too definite.
Do not treat7637ms as measured successful code/initialization duration.

Follow-up adds numeric request identity plus fixed ready/failed/obsolete outcome to
initialization Settled mark only; earlier request/code marks remain numeric-only.
No errors/account types/names/content enter marks. Existing control flow, auth,
requests and readiness unchanged. Probe whitelists outcomes (unknown->unclassified),
retains first attempt and reports count/latest attempt to distinguish a superseded
first attempt from a later successful opening. Old marks remain unclassified.
Ready means controller completed initialization; not proof of articles/paint.

42 focused Node tests/5 files pass, outputs/fs43-observation-followup-node.txt:
actual reader failure and stale preparation emit distinct outcomes/no CodeReady;
probe distinguishes first obsolete vs later ready without copying private fields.
Existing reader/session/menu/readiness regressions pass. No agent browser/live-service
checks. Root cause of user's missing CodeReady remains unconfirmed.

Repeat same-tab signed-in observer (Regular3G/Disable Cache):
https://localhost:51888/tests/account-reader-baseline.browser.html?v=2026-12-15.1
Start;Read;select existing account;wait for it to open;Stop/Copy. Expected startup
version2026-12-15.1. Report now includes readerAttemptCount, first accountReader and
latestAccountReader.outcome. No separate PASS fixture. No loader-policy changes,
commit/push/deployment. FS43 remains measurement pending clarified outcome.


## FS43 classified user observation — 2026-12-15

Report:outputs/fs43-account-reader-classified-user-2026-12-15.json. One attempt,
ready outcome;requested14129ms,code wait883ms,settled2212ms. Derived code-ready15012ms
and settled16341ms;initialization after code1329ms. Full startup mark15005ms,so code
readiness follows it by7ms,consistent with existing full-runtime barrier. Accounts
ready3169ms. Selection occurred10960ms later,with252/265 scripts already loaded;
this is valid instrumentation/success evidence,not an early-startup bottleneck
measurement or comparison with prior ambiguous first attempt. No confirmed cause
for earlier missing CodeReady. User report contains no service identity.

FS43 observation follow-up confirmed; no runtime changes/tests/browser actions in
this recording step. Next proposed slice: audit an explicitly chosen account-reader
service's declared prerequisite closure and real initialization/render/action paths
before enabling service-only readiness. Preserve full fallback for unaudited paths;
reuse shared loader/catalog/registry instead of service-specific loading scripts.
No further manual timing requested now; avoid claiming latency savings from this
late selection. No commit/push/deployment.


## FS44 — Mastodon prerequisite audit before scoped reader activation

2026-12-15: audit found Mastodon reader menus require translation entry globals;
normalization uses processTranslationWithTimeout, and shared row navigation uses
annotation-context/navigation support. mastodon-core now explicitly requires
navigation and translation-entry in addition to oauth-shared/reader-menus. Existing
shared annotation-shared/annotation-context/navigation/translation-entry manifest
entries move before Mastodon, preserving fixed cross-profile script order. No new
files/groups/dependency libraries in application; source inventory remains386/84,
foundation8,guest common165. Idle guest payload/early account closure unchanged.

This is prerequisite repair, NOT service-only reader activation. All account reader
selection retains full-runtime barrier; no reduced feed latency claim. Translation
implementation remains separately on demand; its entry controls are prerequisites.
No service-specific loader or dispatch branch introduced. Mastodon account setup,
publishing and existing reader behavior retained. Registry-supplied script URLs
remain trusted-manifest only. Future activation needs explicit readiness ownership
and coverage of initialization/rendering/actions before bypassing common runtime.

78 focused tests/10 files pass,outputs/fs44-node.txt. Covers actual Mastodon reader
transport/controller actions with mocked service I/O, production dependency closures,
source inventory, reader readiness and startup. Six shared prerequisite checks verify
translation/navigation/references present, translation before reader, no editor
implementations or unrelated Bluesky service in Mastodon-core closure. They inspect
metadata, not execute a complete isolated production service or contact live APIs.

308 loading/enablement/demand tests across46 files pass separately, zero failures/
skips/cancellations, outputs/fs44-loading-matrix.txt. This overlaps the focused set;
counts are not additive and this is not a full-suite run.
Ordering failures during initial run were corrected by dependency-ordered manifest
placement, retaining original exact-order profile assertions. An old HTML demand
fixture still required references in foundation; updated to assert editor-framework
explicit dependency, consistent with FS41. Historical snapshot remains unchanged.

User: https://localhost:51888/tests/mastodon-prerequisites.browser.html?v=2026-12-15.2
Expected PASS:6 checks (manifest/planner only). In normal CList verify Mastodon
account opening and Following timeline, another feed and editors/Refs. No new
throttled baseline required: early reader loading is not enabled yet. User browser/
live-service confirmation pending. No commit/push/deployment.


## FS44 confirmed; FS45 scoped Mastodon reader pilot — 2026-12-15

User confirms FS44 PASS:6 and Mastodon opening/Following/another feed/editors/Refs.
FS44 complete. FS45 enables only Mastodon through trusted service-catalog readerGroup
metadata (mastodon-core). Optional descriptor annotation/data contract updated;
account record shapes unchanged. Generic switchReaderAccount resolves catalog group
only after sessionLifecycle ready, via existing ensureGroups([id],current,{partial:true}).
Unaudited/restoring/legacy paths retain full readiness. No service-type switch branch
or service-specific loader. Catalog metadata never sourced from stored account data.

Existing account/session/selection/request/service-access guards remain; setup and
publication readiness unchanged. Mastodon core includes its adapter, transport,
views, actions and reader plus explicit dependencies repaired in FS44. Background
continues normally; a currently downloading script can still hold the shared loader
until a boundary. Other reader types still await full runtime. No speed guarantee.

76 focused Node tests/10 files pass, outputs/fs45-node.txt. Actual shared startup/
session/reader fixture initializes an opted-in captured Mastodon handler while unrelated
runtime is held; views/service I/O mocked. Tests cover restored vs restoring scope,
forged account readerGroup ignored, stale/disabled reader selection, actual Mastodon
controller/transport actions (mock APIs), catalog, production closures and startup/menu
regressions. This is not a fully isolated real-DOM/live Mastodon service proof.

User fixture:https://localhost:51888/tests/reader-readiness.browser.html?v=2026-12-15.3
Expected PASS:42 checks. Normal signed-in CList:Mastodon account opening,Following,
another feed/pagination,account editing,editors/Refs. Check a non-Mastodon reader if
available. For timing, same-tab logged-in observer with Regular3G/Disable Cache:
https://localhost:51888/tests/account-reader-baseline.browser.html?v=2026-12-15.3
Try Read->Mastodon as soon as account controls appear,before full tools finish;
wait for initialization,Stop/Copy. Expected startupScriptVersion2026-12-15.3. Report
initialization outcome separately from subsequent feed reading. Browser/live/timing
confirmation pending; no commit/push/deployment.


## FS45 user fixture/timing — 2026-12-15

User confirms PASS:42. Report:outputs/fs45-account-reader-user-2026-12-15.json.
One ready attempt requested9255ms,code wait4057ms (code-ready13312ms),settled5327ms
(total14582ms); initialization after code1270ms. Full features13304ms,8ms before
code-ready;167 scripts before request and265 at code-ready. Account controls3107ms.
No early-loading benefit demonstrated. Selected service identity is intentionally
absent from observation; asked whether account was Mastodon and whether normal
Mastodon/other requested checks pass. Those confirmations remain pending. Do not
mark FS45 complete, extrapolate speed improvement, or expand to other services.
Source inspection confirms catalog opt-in and partial branch exist; it does not
prove this user attempt took that branch. No new code/tests in recording step.


## FS45 Mastodon timing confirmed — 2026-12-15

User clarified previous timed account was Bluesky (unaudited full fallback), not
Mastodon. Preserve previous report as Bluesky evidence. New Mastodon report:
outputs/fs45-mastodon-reader-user-2026-12-15.json. One ready attempt requested8024ms,
code wait2ms,settled759ms:code-ready8026ms and initialization completion8783ms,
4677ms before full features13460ms.133/265 scripts loaded at both selection and
code readiness; no additional completed script entries/known bytes during2ms.
Demonstrates an already-registered audited reader bypasses remaining full-runtime
wait; not a2ms download or uncached-dependency performance result. Account controls
3098ms. No controlled cross-service speed comparison or actual phone measurement.

Earlier user PASS:42 remains confirmed. Normal Mastodon feeds, account editing,
editors and Refs confirmation remains outstanding (opening succeeded but separate
follow-on interactions not yet explicitly confirmed). No code/tests/browser actions
in this recording step. Do not expand pilot before remaining manual confirmation.


## FS45 complete; FS46 scoped Bluesky reader — 2026-12-15

User confirms all requested Mastodon normal checks; FS45 complete (PASS:42 and
successful bypass observation already recorded). OpenChart future support added to
docs/roadmap.md with user-supplied https://openchart.steamfield.io/ link; no chart
implementation/dependency/account type/category added.

FS46 audit:Bluesky initialization authenticates captured account through existing
createBlueskyAccountSession and immediately loads its selected timeline. Translation
normalization and shared navigation are prerequisites; bluesky group now explicitly
requires navigation/translation-entry (already positioned before service groups).
Catalog readerGroup opt-in now includes Bluesky, reusing existing generic dispatcher
and partial group loader. No new readiness functions, service-specific script loading,
account-record changes or transport/session/publishing behavior. Unauthorized/stale/
disabled reads retain existing guards. Other unaudited readers retain full fallback.

91 focused Node tests/10 files pass, outputs/fs46-node.txt. Shared startup/session/
reader fixture tests both catalog opt-ins initializing during stalled unrelated code;
production Bluesky closure includes navigation/translation, excludes Mastodon/editor
implementations. Existing actual Bluesky reader and publishing-account code tested
with mocked APIs, source inventory/profile ordering, Mastodon and catalog/controller/
startup regressions pass. No full suite, agent browser or live-service tests. Unlike
Mastodon, Bluesky initialization includes initial feed loading; do not compare their
initialization durations as equivalent tasks. No measured performance claim yet.

User fixture:https://localhost:51888/tests/reader-readiness.browser.html?v=2026-12-15.4
Expected PASS:46 checks. Normal CList:Bluesky opening/timeline,another feed or
notifications,pagination if available,account editing,editors/Refs;Mastodon remains
functional. Timing (optional until normal checks pass):same-tab logged-in observer,
Regular3G/Disable Cache,Read->Bluesky promptly when accounts appear:
https://localhost:51888/tests/account-reader-baseline.browser.html?v=2026-12-15.4
Expect startupScriptVersion2026-12-15.4. Stop/Copy after reading opens; report normal
reading separately. Browser/manual/timing confirmation pending. No commit/push/deploy.


## FS46 fixture and Bluesky timing received — 2026-12-15

User confirms PASS:46. Report:outputs/fs46-bluesky-reader-user-2026-12-15.json.
One ready attempt requested8514ms,code wait1ms,settled1140ms:code-ready8515ms,
initialization/timeline completion9654ms,5097ms before full features14751ms.
141 scripts loaded before and at code readiness; no new completed script resources
or bytes in that1ms. Confirms bypass for already-loaded Bluesky code,not a1ms
uncached download. Accounts3109ms. Later manual timeline/feed/editor/ref behavior
has not yet been explicitly confirmed; keep FS46 pending that confirmation. No
new code/tests/browser actions or speed extrapolation in recording step.


## FS46 complete — 2026-12-15

User confirms all requested normal CList checks. Together with PASS:46 and the
classified Bluesky observation, FS46 is complete. Mastodon and Bluesky are the two
audited catalog-driven partial readers; other readers retain full readiness.
No additional implementation/tests/browser actions in this confirmation step.

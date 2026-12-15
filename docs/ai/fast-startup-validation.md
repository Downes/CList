# Fast startup validation — FS09

## Startup efficiency phase closed locally — 2026-12-15

User directed closure rather than further optimization. Closing Node regression:
2435/2435 tests across293 files pass,zero failures/skips/cancellations;separate Python
launcher3/3 pass. Logs:outputs/startup-phase-close-node.txt and
outputs/startup-phase-close-python.txt. Two stale fixture corrections only;no runtime
changes during close. Existing user browser/normal confirmations through FS46 remain
accepted;no agent browser runs or repeated human fixture set required.

Current status/report:[Phase close](startup-phase-close-2026-12-15.md) (AI docs path).
Website mounting/deployment and production compression verification remain separate;
actual phone/5G testing follows website availability. Further optimization/service
rollout paused until phone evidence. Deferred Load blank is a separate functional
follow-up. No commit/push/deployment in this close.


## FS46 complete — 2026-12-15

User confirms all requested normal CList checks. Together with PASS:46 and the
classified Bluesky observation, FS46 is complete. Mastodon and Bluesky are the two
audited catalog-driven partial readers; other readers retain full readiness.
No additional implementation/tests/browser actions in this confirmation step.


## FS46 fixture and Bluesky timing received — 2026-12-15

User confirms PASS:46. Report:outputs/fs46-bluesky-reader-user-2026-12-15.json.
One ready attempt requested8514ms,code wait1ms,settled1140ms:code-ready8515ms,
initialization/timeline completion9654ms,5097ms before full features14751ms.
141 scripts loaded before and at code readiness; no new completed script resources
or bytes in that1ms. Confirms bypass for already-loaded Bluesky code,not a1ms
uncached download. Accounts3109ms. Later manual timeline/feed/editor/ref behavior
has not yet been explicitly confirmed; keep FS46 pending that confirmation. No
new code/tests/browser actions or speed extrapolation in recording step.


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


## FS25 user confirmation — 2026-12-14

User reports:Night and day.Way faster.Works great now. Local vendored TinyMCE and
launcher compression functional/perceived-speed gate confirmed. No new numerical
browser timing supplied;do not quantify opening-time improvement or infer separate
Collab/annotation testing beyond the user's general confirmation. Prior automated
and HTTP evidence remain separate. Production Caddy compression remains pending
via prepared Claude request;not implied by localhost success. Deferred Load blank
fresh-document semantics remain open for end of current startup work.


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


Status: full Node and combined user browser checks pass; cold/warm/Regular-3G desktop observations recorded. Guest Login readiness remains 6.3s under throttling; actual phone verification and optimization follow-up pending.
Implementation/progress: [fast startup plan](fast-startup-plan.md).

## Functional evidence

- User confirmed every FS02–FS08 fixture and normal CList at each checkpoint.
- FS08: 23 user browser checks; normal CList confirmed.
- FS09 full `node --test tests/*.test.cjs`: **2,275 tests / 269 files**, no failures, cancellations or skips.
- Output: [full Node result](../../outputs/fast-startup-fs09-full-node-validation.txt).
- This is JavaScript verification; it is not a browser, phone, Python-bundle or live-service test.
- Combined user page: `/tests/fast-startup-combined.browser.html?v=2026-12-13.9`.
  User confirms **PASS: 6 fixtures, 169 checks**. Uses existing static-layout and mocked-boundary fixtures. No real account/service writes.

## Source audit, not measured network transfer

Compare [FS01 source snapshot](../../outputs/startup-baseline-2026-12-13.json) with
[FS09 source snapshot](../../outputs/startup-fs09-source-audit-2026-12-13.json).

| Raw source measure | FS01 | FS09 |
|---|---:|---:|
| Initially linked, render-blocking CSS | 59,666 bytes | 16,196 bytes |
| All shared CSS eventually prepared | 59,666 bytes | 75,862 bytes |
| Initial external JavaScript | 183,905 bytes | 197,140 bytes |
| Guest common feature scripts | 174 | 174 |
| Guest common feature source | 1,016,795 bytes | 1,016,795 bytes |

Blocking CSS is about 73% smaller. The full CSS remains for compatibility/cascade
preservation, so its generated shell subset adds 16,196 bytes to eventual CSS.
Startup orchestration adds 13,235 initial JavaScript source bytes. Browser
compression, caching, overhead, concurrency and parsing determine actual costs.
Do not describe this as a total download reduction or a measured speedup.

The behavioral changes are earlier pane control, shell paint before key/account
work, guest authentication priority, earlier restored Accounts, staged shared
styles, background script pacing and guarded foreground promotion. Legacy actions
still require the common runtime; promotion preserves that dependency. In-flight
downloads/evaluation cannot be preempted; obsolete navigation is suppressed, not
already dispatched service operations.

## Performance observations still required

Use `/tests/startup-baseline.browser.html?v=2026-12-13.9`. It opens normal CList.
Labels do not clear cache, sign out or apply throttling. Only copy results you
choose to share; no telemetry endpoint is used.

1. Fresh private guest: select Cold guest, Run baseline, copy JSON. Record whether
   cache was actually disabled. Manually check pane buttons respond during startup.
2. Repeat Warm guest under the same conditions.
3. In browser network tools, select a slow mobile profile; repeat Throttled guest
   with cache disabled. Include profile name. Desktop throttling does not simulate
   phone CPU, radio variability or battery constraints. Restore normal network
   settings after the test.
4. Optionally record Signed-in comparison for account-control readiness.
5. Real mobile/5G remains pending until this updated build/probe is reachable from
   the phone. `localhost` on the phone does not reach the desktop. Verify build and
   origin before comparing; no automatic deployment is authorized by this test step.

FS01 user localhost observation (powerful desktop; fibre connection): first
contentful paint 91ms, shell mark 88ms, pane/default Read DOM observations 101ms,
featuresReady 733ms; 198 resources / 191 scripts; known transfer 1,479,973 bytes.
The cold label/cache state was not independently verified. Localhost uses loopback,
so these are not fibre-download or mobile measurements. Preserve the original
[user report](../../outputs/fast-startup-cold-guest-user-baseline-2026-12-13.json).

The updated report separates `basicReady`, `guestAuthReady`, `accountControlsReady`
and final `featuresReady`. Stage resource counts include browser-reported completed
entries by the mark, excluding in-flight work. Missing/opaque sizes and iframe/
polling overhead limit interpretation. Availability marks are not paint or proof
of successful interaction. Final completion may be later because background work
intentionally yields; evaluate first-use responsiveness separately.

No new latency target, improvement factor or actual phone result is established yet.
Keep FS09 open until the user evidence is recorded and remaining mobile limits are explicit.

## FS09 user cold guest observation

User supplied updated localhost Cold guest JSON: first paint73ms, shell72ms,
pane/default Read DOM availability102ms, basic/guest auth156ms, full tools567ms.
At basic readiness46 completed resources/44 scripts/410273 known transfer bytes;
final199 resources/191 scripts/1509704 bytes. Guest session; null account-controls
mark is expected. Saved outputs/fast-startup-fs09-cold-guest-user-2026-12-13.json.

Original baseline: paint91ms, shell88ms, pane/Read101ms, full tools733ms,
198 resources/191 scripts/1479973 known transfer bytes. In these single localhost
runs, paint18ms earlier and tools166ms earlier; total transfer29731 bytes (~2%)
higher, script total unchanged. About27% of final known transfer had completed at
basic readiness. Original auth-ready stage was not collected, so no before/after
factor for that stage. Cold cache remains user-labelled/unverified; this is a
powerful desktop/loopback observation, not phone/5G evidence or statistical proof.
Combined browser result not supplied yet; warm/throttled/mobile observations pending.

## FS09 user warm guest observation

User reports localhost Warm guest: first paint45ms, shell53ms, basic/guest auth154ms,
full tools575ms; pane/default Read DOM observed102ms. Basic resources46/44 scripts/
410273 known transfer bytes; final199/191 scripts/1381052 known transfer bytes.
Saved outputs/fast-startup-fs09-warm-guest-user-2026-12-13.json. Warm is a user label,
not independently verified cache state. Basic readiness is similar to cold156ms;
full575ms vs cold567ms is a small single-run difference, not evidence of regression.
No earlier warm baseline exists. Browser size visibility/caching differs (final
known decoded bytes differ too); do not infer cache savings solely from these totals.
User could not find combined fixture in probe: clarify it is a separate page,
/tests/fast-startup-combined.browser.html?v=2026-12-13.9, Run combined checks.
Combined result, throttled and real-mobile observations remain pending.

## FS09 combined browser result confirmed

User reports PASS:6 fixtures,169 checks for combined startup page. Combined
functional browser gate is complete, alongside2275 full Node tests and prior
normal CList confirmations. Cold/warm guest localhost observations recorded.
Throttled guest and real-mobile/5G evidence remain pending; no mobile speedup
claim or deployment authorization. Next user step: repeat timing probe in a
fresh private guest session using a named slow-mobile network profile with
cache disabled, select Throttled guest, copy JSON and profile name. Restore
normal browser network/cache settings afterwards. Labels do not apply throttling.

## FS09 throttled guest result — remaining guest readiness gap

User ran Firefox Regular 3G with Disable Cache enabled on localhost. Exact report:
outputs/fast-startup-fs09-throttled-guest-user-2026-12-13.json.

| Observed checkpoint | Time |
|---|---:|
| First contentful paint | 263ms |
| Pane handlers/buttons/default Read DOM available | 303ms |
| Later shell-ready controller mark | 2272ms |
| Basic/guest Login controls ready | 6275ms |
| Full tools ready | 23546ms |

The later shell mark is not the first paint/pane-control event; they run earlier.
At basic readiness46 completed resources/44 scripts/410273 known transfer bytes.
At last sample198 completed resources/191 scripts/1381052 known transfer bytes.
End-of-probe counts are completed browser entries by the ready sample, not a
guarantee all font/image transfers finished. Do not interpret different run totals
as verified cache savings or total download reductions.

Source closure confirmed empirically with createFeaturePlan:17 initial scripts,
15 foundation scripts,12 additional auth/account-management scripts =44 unique
pre-auth scripts. Auth dependency closure alone is20 files with foundation overlap.
Foundation includes account transfer and references; auth-onboarding includes
account management and post-login setup. This remains broader than the guest form.
The ordered request chain is a candidate bottleneck; exact latency/bandwidth/CPU
contributions require a waterfall, not this aggregate report.

Functional validation passes, but6.3s guest-control readiness remains a performance
gap; do not declare the performance objective achieved. Recommend the next bounded
slice separate form display from credential submission and post-login account
setup, then reduce serial fetch round trips while preserving execution ordering,
MVC, encrypted-session and stale-operation guards. No implementation change
authorized or made in response to this observation alone. Record as proposed
follow-up; actual phone/5G remains pending, with no pre-change throttled baseline
for a measured improvement factor.

## FS10 implementation follow-up

User approved and implementation prepared: form entry now20 scripts; credential
and post-login six files are demand-only. Full current Node suite2,287/270 files
passes, and new browser fixture expects27 checks. FS09 recorded timings above are
pre-FS10. Do not relabel them as current performance evidence. Await new user
Regular-3G observation (startupScriptVersion2026-12-13.10). See current progress map
and testing instructions for the distinct browser/normal/timing gate.

## FS10 user browser and throttled observation

User reports PASS:27 checks. Updated localhost Throttled guest report identifies
startupScriptVersion2026-12-13.10: paint259ms, panes/Read DOM303ms, shell3131ms,
basic/auth3472ms, full tools24089ms. Basic22 resources/20 scripts/266562 known
transfer bytes; last sample192 resources/185 scripts/1358391 bytes. Guest session;
null signed-in account mark expected. Saved outputs/fast-startup-fs10-throttled-guest-user-2026-12-13.json.

Compared with previous Firefox Regular3G/Disable Cache observation: auth6275->3472ms
(2803ms/~44.7% earlier); pre-auth scripts44->20; known transfer at that stage
410273->266562 bytes (~35% lower). Paint263->259ms and pane polling303ms unchanged.
Full tools23546->24089ms (~0.54s later); this is not evidence of a faster complete
startup. Shell mark2272->3131ms varied, so do not attribute all timing change solely
to the split or treat two runs as a controlled statistical benchmark. Network/cache
settings are understood as the requested repeat; not re-stated in this submission.
Actual phone/5G evidence and normal Login/Register confirmation remain pending.

## FS11 lookahead follow-up

FS10 normal Login/Register now confirmed. Current implementation adds bounded
foreground preload hints while execution remains ordered. Full Node2,295 tests
pass;23-check shared/native browser fixture and new Regular-3G observation are
pending. Earlier timings remain pre-FS11. Probe script counts now include unique
preloaded JS URLs and separate entry counters; compare transferred bytes and
readiness, not raw ResourceTiming entry counts as download totals.

## FS11 user validation and timing: no overall benefit established

User reports PASS:23 checks, Native preload support yes, native test resource
entries3 /1293 known transfer bytes. Normal Login/Register, reading and editors OK.
This validates native fetch-without-execution/order and functionality; no duplicate
resource entries observed in that fixture, not a general cache reuse guarantee.

Updated throttled report version2026-12-13.11 saved:
outputs/fast-startup-fs11-throttled-guest-user-2026-12-13.json.
Paint340ms, pane/Read availability403ms, shell2348ms, basic/auth3488ms,
full tools26284ms. Basic20 unique JS resources/20 entries including2 preload entries,
268240 known transfer bytes; final185 unique JS/185 entries including2 preload
entries,1360069 bytes.

Compared with FS10: auth3472->3488ms (+16ms, effectively unchanged in these single
observations); shell3131->2348ms (-783ms), but shell-to-auth341->1140ms (+799ms).
Thus the earlier shell mark did not yield earlier Login readiness. Paint259->340ms
(+81ms); full tools24089->26284ms (+2195ms). Pre-auth transfer+1678 bytes, consistent
with added orchestration source, not evidence of duplicate script fetches. No
repeated-run or controlled A/B result; do not attribute causation or call this a
measured speedup. Functional gate complete; performance benefit remains unproven.

Recommended next investigation: reduce the initial core prerequisites before form
presentation, and inspect whether foreground hints compete with the current needed
script on a bandwidth-limited connection. Retain ordered execution and minimal
form/session guards. Do not expand lookahead or implement more scheduling solely
on this run. No new runtime changes made in response to this observation.

## FS12 — early Login/Register form (2026-12-13)

The existing form state/view/controller now load in the head defer sequence,
before broad core/storage/utilities. Shared session-source.js contains the existing
cookie/site-storage functions plus Local sentinel/mode; utilities/local backend and
standalone consumers reuse it. Credential/post-login code remains demand-loaded.
The empty auth-form group preserves dependency compatibility; no duplicate form
execution. Form and captured Submit controller stay together in auth-panel.js.

Opening Login/Register, form validation and server selection need no credential
machinery. Submit locks once and privately captures session source before waiting
for normal session-control binding. Changed source/logout suppresses credentials;
accepted login still defers guarded setup and clears passwords. A60-second core
wait timeout reports an explicit-retry form failure without issuing credentials.
Later core loading preserves typed fields and ready Login/Register controls.

New browser fixture (user-run only):
https://localhost:51888/tests/early-auth.browser.html?v=2026-12-13.12
Expected PASS:16 checks. Real form/controller/submit bridge; session reads and all
credential/setup effects are mocked. No real account/service/storage writes.
Node adds signed-in hint, timeout, actual manifest order and Local/remote/file
storage checks; Node cannot establish real rendering, network speed or login.

Normal gate: reload https://localhost:51888/ as a guest; open Login/Register,
confirm server picker/Cancel, and sign in normally. Reading, Accounts and editors
should still work. With Regular3G + Disable Cache, open Login while tools are
loading and type; fields must survive later startup. Then repeat Throttled guest:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.12
Expect startupScriptVersion2026-12-13.12. guestAuthReady now measures early form
availability; shellReady/basicReady remain later controller marks, so it may precede
them. Compare guestAuthReady/resources, not just full tools or mark ordering.

Source audit:outputs/startup-fs12-source-audit-2026-12-13.json. Form execution
prerequisites11 scripts /38,205 raw JS bytes vs20 /211,911 inFS10. Initial21,
feature386 in84 groups, guest165 /981,163 raw bytes, all-account252, demand-only134.
Other script downloads may be in flight. These are source counts, not transfer
bytes or measured speed. Functional/browser/normal/throttled evidence is separate.


Automated validation:2,303 Node tests across272 files pass, no failures/skips/
cancellations (outputs/fast-startup-fs12-node-validation.txt). Focused early form,
submit, core, manifest and HTML checks59 pass;183 service-profile checks also pass.
The full rerun includes the corrected current manifest counts after extracting
three form modules; immutable historical snapshots and byte-codec fixtures remain
unchanged. No agent browser or live login/service operations. User16-check browser,
normal CList and throttled timing gates remain pending.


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


## FS13 — staged core downloads (2026-12-13)

User authorized the next slice after confirming FS12's16 checks and normal CList.
Eight larger core scripts moved from eager script tags into app-core-scripts JSON:
app-startup, local-kvstore, utilities, ui, kvstore, session-lifecycle-view,
session-lifecycle and interface. Script order and filenames are preserved.

Small early core-loading controller/view reuse createFeatureLoader and the same
loadStartupScript transport, extracted unchanged into script-loading.js. No second
script-evaluation or retry implementation; no lookahead/preloads for late core.
Pane/form modules still execute first. Two animation frames give the interface a
paint opportunity before late requests begin; this is not a visibility guarantee.
Both guest and signed-in sessions use this download staging.

app-startup registers its controller before interface.js, so interface callbacks
still bind to the existing startup lifecycle. Automatic startup is held until all
eight core scripts finish. The bootstrap then starts the normal session/account/
feature sequence. Login/Register Submit keeps FS12's private wait and source guard.
No changes to credentials, account records, service policy or guest feature groups.
All165 common guest feature scripts still load later; total tools are not yet a
smaller payload. Further guest demand loading is a separate incremental step.

Retry on definite network failure retains accepted code through the shared loader.
Evaluation errors/timeouts require Reload. Early failure feedback uses standard
buttons before ui.js exists; a missing early dependency also gives visible Reload
feedback. No automatic writes or credential retries.

Validation:128 focused Node tests /17 files pass, no failures/skips/cancellations,
outputs/fast-startup-fs13-focused.txt. Includes real transport, staged startup,
guest/signed-in account restoration, form guards, manifest policy, styles and all
browser inline syntax/local-script paths. This is focused validation, not a new
full suite. Last full checkpoint was FS12's2303 tests; no agent browser/service
operations. Browser and normal application gates remain user-pending.

User browser fixture:
https://localhost:51888/tests/core-loading.browser.html?v=2026-12-13.13
Expected PASS:24 checks:16 shared synthetic plus8 native local-script checks.
Native stage verifies no late test-script request/effect before its controlled
paint gate, then ordered single execution with the actual classic transport.
It does not load the production app or establish startup speed.

Normal:reload https://localhost:51888/ and check panes, Login/Register (including
opening/typing while tools load), and signed-in Accounts/reading/editors. No new
registration required. Repeat Regular3G + Disable Cache, Throttled guest:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.13
Expect startupScriptVersion2026-12-13.13; probe now resolves it from the core
manifest and records coreDownloadStartMarkMs/coreDownloadReadyMarkMs. Compare
resourcesAtGuestAuthReady with FS12's21 scripts /271542 known transfer bytes,
alongside form/pane/paint timing. No measured improvement claimed yet.

Source audit:outputs/startup-fs13-source-audit-2026-12-13.json. Initial eager JS
16 scripts /52,749 raw bytes, versus FS12's21 /216591. Late core8 /167,787
raw bytes. Form execution prerequisites remain11 /38205.414 owned JS files include
three new startup modules;386 feature scripts /84 groups and165 common guest
scripts are unchanged. Raw source counts exclude HTML/CSS/images and do not
predict transfer size. Overall payload gains loading machinery, so no total-byte
reduction or full-tools speedup is implied by the early download reduction.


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


## FS14 — guest runtime on request (2026-12-13)

User authorized reducing unused guest tools after FS13 confirmation. A confirmed
local guest session, with no query/hash URL intent, now pauses before foundation
and common feature downloads. Welcome Read HTML, panes and Login/Register remain
available. No idle automatic feature downloads or full feature styles are needed.
The existing16 eager and8 staged core scripts still load; this is not a zero-JS app.

New guest-ready startup phase means the basic interface is ready but full-runtime
barriers remain pending. It is distinct from ready. afterFeatures callbacks wait
for real runtime readiness; they do not run against missing APIs. The first Read,
Find, Load, Save or Editor action uses existing captured runAction/ensureGroups
paths to resume the same shared loader. Current common tool dependencies still
require the165-script shared runtime as one closure on first use. This slice moves
that closure to first request; it does not make each common tool independent.
Existing service/editor on-demand groups remain independent as before.

Login/Register form opens without promotion. Submit loads credential/storage
prerequisites only; accepted login resumes the runtime before guarded post-login
setup. Captured session/ownership and no-replay rules remain. Concurrent requests,
actions arriving before the idle checkpoint, changed action owners, failure/retry
and foundation barriers are covered. Requested barriers can wake deferred loading
without making session restoration wait for its own full-runtime completion.

Signed-in startup remains automatic. Any nonempty query/hash conservatively keeps
the existing startup path, preserving incoming/OAuth URL handling without recording
or parsing invitation secrets into progress state. Failed/restoring sessions are
not treated as confirmed idle guests. No account/data/permission shape changes.
CListAppStartupState adds guest-ready only; credentials remain outside presentation
state. Shared loader algorithms, selection policy and source filenames are reused.

Validation:138 focused Node tests /18 files pass, no failures/skips/cancellations,
outputs/fast-startup-fs14-focused.txt. Includes production idle/URL policy, real
startup/loader, early credential flow, signed-in restoration, barriers/ownership,
transport, manifest, styles and browser-inline syntax/path checks. Not a new full
suite; the last full checkpoint remains FS12's2303 tests. No agent browser, account
or live-service operations. Browser/normal/timing gates pending.

User browser fixture:
https://localhost:51888/tests/guest-idle.browser.html?v=2026-12-13.14
Expected PASS:29 checks. Real startup/shared loader with synthetic script delivery
and mocked sessions/UI; no storage, credentials or service writes.

Normal gate:in a fresh logged-out app check panes/welcome/Login/Register; first
Read/Find/Editor use should prepare tools and then work. Reload as guest before
checking Login itself, so credential preparation is exercised without a prior
tool request. Check signed-in Accounts, reading and editors after logging in.
Registration Cancel suffices; no new account is required.

Repeat Firefox Regular3G + Disable Cache, fresh guest, without clicking tools:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.14
Expect version2026-12-13.14 and startupPhase guest-ready. guestIdleReadyMarkMs is
the new basic stopping point; featuresReadyMarkMs should remain null because tools
were not requested. The probe now ends on guest-ready instead of waiting60 seconds
for intentionally unrequested tools. Send the report before testing actions.
Compare payload and form/idle readiness with FS13; do not compare guest-ready to
full-tools ready as if they meant the same thing. No measured speedup claimed yet.

Source audit:outputs/startup-fs14-source-audit-2026-12-13.json. Its guestScripts165 /
981163 raw bytes remains the POTENTIAL common guest selection on first tool use,
not automatic idle loading. Source inventory386 feature scripts /84 groups,
414 owned scripts and16 eager +8 staged core scripts is unchanged. An untouched,
confirmed idle guest requests zero feature scripts after core. Action requests,
URL intent or authenticated restoration can legitimately load more.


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


## FS18a — separate the guest Read menu prerequisite closure

Authorized FS18 proceeds incrementally. The first slice separates opening Read
choices; feed loading remains the next slice. Guest Read now passes the explicit
public-feed-presentation group to existing startup.runAction. That group already
requires reader-menus/public-feed-catalog/localrss-shared. Shared loader resolves
its declared closure:27 scripts /157873 raw source bytes, instead of the165-script
common runtime. Source audit:outputs/fast-startup-fs18-read-menu-source.json.
No new group, file moves or duplicate loading algorithm. Existing editor/reference
prerequisites remain in that closure;27 is audited, not a claim of a theoretical
minimum. Feature inventory/common selection counts are unchanged.

runAction's optional groups selection prepares explicit audited groups/styles
without resolving full-runtime readiness or running full afterFeatures callbacks.
Default/null keeps the legacy full-runtime path. Shared action generation and
session/attachment guard still reject retired controls before/after preparation.
Only logged-out Read selects this partial path; signed-in Read and all other menu
actions keep their existing path. Repeated Read reuses code; a later ordinary tool
promotes the normal runtime without repeating accepted modules. Preparation errors
stay visible; a new explicit action retries failed code, never an automatic action.

Scope limit:selecting a feed still uses public-feeds' existing ensureGroups/full
runtime fallback. FS18b will audit public-feed rendering/navigation prerequisites
before changing it. Do not claim full reader or individual-service isolation from
this menu slice. Keep current reading behavior while testing the new boundary.

125 focused Node tests /20 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs18-focused.txt. Includes actual production27-module closure
evaluation and public-choice mounting with mocked DOM/fetch (one mocked collection
list request), plus menu binding, ownership/retry, observer arithmetic, reader and
public-feed/account/editor regressions. Not a browser or live API claim, and not a
new full suite. Actual closure excludes Find, publishing and collection runtime;
public-feed reading implementation itself is not loaded by this first menu action.

User fixture:
https://localhost:51888/tests/read-menu-loading.browser.html?v=2026-12-13.18
Expected PASS:11 checks, real startup/loader with synthetic scripts/session/UI.
Then fresh-guest normal Read should open public collection choices. Selecting a
feed should still work through the existing fallback. Check Find/Editor and Login/
signed-in reading after this partial preparation; no new account required.

Repeat first-Read observation, fresh private guest, Regular3G + Disable Cache:
https://localhost:51888/tests/first-tool-baseline.browser.html?v=2026-12-13.18
Start observation; wait Guest ready; click Read manually; Stop after choices appear,
BEFORE selecting a feed. New readMenuWaitMs/readMenuReadyMarkMs and
resourcesAtReadMenuReady measure code readiness separately. Full featuresReady and
sharedRuntimeWaitMs can remain null on this path. Existing fields retain their
full-runtime meaning. Source version should be2026-12-13.18. Panel rendering/service
success is user evidence, not established by the code-ready mark. No speedup claimed
yet. Browser/normal/timing gates pending before the next Read dependency slice.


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

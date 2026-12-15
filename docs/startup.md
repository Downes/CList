# Startup sequence

For new services and loading changes, follow [Service loading guidance for AI](ai/service-loading.md). It defines group tagging, dependency audits, scoped reader opt-in and validation requirements.

## Startup efficiency phase closed locally — 2026-12-15

User directed closure rather than further optimization. Closing Node regression:
2435/2435 tests across293 files pass,zero failures/skips/cancellations;separate Python
launcher3/3 pass. Logs:outputs/startup-phase-close-node.txt and
outputs/startup-phase-close-python.txt. Two stale fixture corrections only;no runtime
changes during close. Existing user browser/normal confirmations through FS46 remain
accepted;no agent browser runs or repeated human fixture set required.

Current status/report:[Phase close](ai/startup-phase-close-2026-12-15.md).
Website mounting/deployment and production compression verification remain separate;
actual phone/5G testing follows website availability. Further optimization/service
rollout paused until phone evidence. Deferred Load blank is a separate functional
follow-up. No commit/push/deployment in this close.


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


FS37: signed-in saved-account presentation now precedes configured service code.
The existing account/reader/save view prerequisites remain foreground. Session and
account-panel read reconciliation skip service preparation only for presentation;
explicit account edits and service use retain their readiness guards. Configured
service implementations and remaining common tools continue loading afterward.
User validation and comparative timing are pending; see the fast startup AI plan.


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


## All toolbar buttons retain normal appearance

User still saw Accounts/Me dimmed because the prior rule covered only controls
with the initial startup marker. Supersede that rule with .command button:disabled,
covering every toolbar button, including account-dependent controls. Opacity stays1
and cursor stays pointer; native guards remain. Other panels' disabled styling is
outside this toolbar correction. Canonical CSS and generated shell synchronized;
CSS cache tags2026-12-13.21.16 focused checks pass (outputs/toolbar-button-appearance-validation.txt).
No agent browser run; user visual confirmation pending. Runtime loading unchanged.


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


## FS12 — early Login/Register form (2026-12-13)

Automated validation:2,303 Node tests across272 files pass, no failures/skips/
cancellations (outputs/fast-startup-fs12-node-validation.txt). Focused early form,
submit, core, manifest and HTML checks59 pass;183 service-profile checks also pass.
The full rerun includes the corrected current manifest counts after extracting
three form modules; immutable historical snapshots and byte-codec fixtures remain
unchanged. No agent browser or live login/service operations. User16-check browser,
normal CList and throttled timing gates remain pending.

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


## FS11 — bounded foreground script lookahead (2026-12-13)

FS10 complete: user confirms normal Login/Register after27 browser checks and
Regular-3G observation. FS11 adds preload hints for the next two scripts in the
current foreground dependency selection. They fetch only; loadStartupScript still
owns classic execution/error detection in the same order. No hints for background
selections, unrelated groups or unselected credential/setup roots. A currently
consumed hint may coexist with the two upcoming hints. Cleanup follows execution
or failure; removing a hint is not a claim that its in-flight fetch was cancelled.

Native adapter uses rel=preload/as=script and exact versioned URLs, matching normal
classic-script request mode without adding crossorigin. Unsupported/file modes
fall back. Hint setup error gives visible feedback once and disables further hints;
normal script loading continues. Actual script errors retain existing explicit
retry and unsafe-evaluation reload behavior. No script executes from a hint.
Browser priority/cache behavior remains a hint, not a timing or reuse guarantee.
Reference: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload

Full Node suite passes2295 tests/271 files, no failures/skips/cancellations:
outputs/fast-startup-fs11-node-validation.txt. Final adapter/harness checks13 pass
(outputs/fast-startup-fs11-final-harness-validation.txt), including ordinary loading
after optional hint failure and updated inline script syntax. Source feature
inventory/count policy unchanged fromFS10. No agent browser or service operations.

User fixture:
https://localhost:51888/tests/script-lookahead.browser.html?v=2026-12-13.11
Expected PASS:23 checks (16 shared synthetic +7 native). Paste the whole result,
including Native preload support and resource diagnostics. Native stage actually
downloads two local test files while first execution is held; verifies no effects
until actual script insertion, ordered single execution, cleanup and fallback.
No account/session/storage writes. Resource entries alone do not prove reuse.
Normal: Login/Register, reading, editors; pane controls remain usable.
Then repeat Firefox Regular3G + Disable Cache using Throttled guest at:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.11
Expected startupScriptVersion2026-12-13.11. Compare first paint/basic/guest auth,
known transfer and full readiness separately. scripts now counts unique JS URLs
including preload entries; scriptResourceEntries/scriptPreloadEntries expose
extra entry records without copying URLs. Cache entries are not automatically
duplicate network transfers. No source-volume or latency improvement claimed
before user evidence. Browser/normal/timing gate pending.

## FS10 — independent Login/Register form, credentials and setup (2026-12-13)

User approved this follow-up after the6.275s Regular-3G guest result.
auth-form contains only the three existing form state/view/controller files and
loads before broad foundation work for guests. Source entry closure20 scripts
(17 initial+3 form), formerly44;211911 raw JS bytes, not measured network transfer.
Generic guest foundation then runs at background priority; basic/auth marks occur
at form readiness. No new module filenames or source moves.

auth-credentials and auth-post-login are demand-only; auth-onboarding remains an
empty compatibility wrapper. Submit captures/locks input and original namespace,
keys, local adapter and existing sessionSnapshot before preparing credentials at
foreground priority. Recheck ownership/source before authentication. Post-login
code prepares only after accepted credentials and full runtime readiness, using a
fresh accepted-session capture. Password clears before that wait. Logout, source
replacement, duplicates and explicit retry retain guards; no credential or setup
write is automatically repeated. Accepted session survives setup-code failure.
Cryptography/API/session record formats unchanged; progress state contains no keys.

Inventory389 feature scripts/84 groups; foundation15 unchanged; guest common168
scripts/992530 raw bytes, previously174/1016795. Six credential/setup files are
not downloaded simply by guest background startup.23 demand groups/134 scripts
(includes empty compatibility wrapper). Historical directory snapshot retained;
only an explicit FS10 auth regrouping is allowed by its policy comparison.
Current profile counts updated; all ordering/service-registration assertions stay.
Source snapshot: outputs/startup-fs10-source-audit-2026-12-13.json.

Full Node suite passes2287 tests/270 files, zero failures/skips/cancellations:
outputs/fast-startup-fs10-node-validation.txt. New shared auth-stage assertions27;
real form state/controller/view, real startup/planner/loader; transport, idle,
storage and credential submission mocked. Additional real submit-bridge tests
cover source change/logout during preparation, duplicate prevention, explicit
retry, accepted-session replacement/failure and early password clearing.
Final five HTML syntax/path/inventory checks pass after browser fixture versions
were refreshed (outputs/fast-startup-fs10-browser-harness-validation.txt).
No agent browser or live-service operations performed.

User browser gate:
https://localhost:51888/tests/auth-stages.browser.html?v=2026-12-13.10
Expected PASS:27 checks. Uses current modal markup and shell CSS only.
Normal: in a private window, open Login and Register; sign into an existing account
and check Accounts/reading/editors. Register form Cancel is enough; no new account
required. Then repeat Firefox Regular3G + Disable Cache with Throttled guest at:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.10
Copy JSON/profile. New probe startupScriptVersion should be2026-12-13.10 (cache tag,
not a Git commit); resource counts now distinguish form from later code. No new
speedup claimed until measured. Browser/normal/timing gate remains pending.

## FS09 — combined validation and performance gate (2026-12-13)

FS08 user reports23 browser checks and normal CList works. Full Node command
node --test tests/*.test.cjs passed2275 tests across269 files, no failures/skips/
cancellations. Evidence: outputs/fast-startup-fs09-full-node-validation.txt.
After final test-page updates,15 focused syntax/inventory/assets/style checks pass
(outputs/fast-startup-fs09-harness-validation.txt). No agent browser run.

One combined user page:
https://localhost:51888/tests/fast-startup-combined.browser.html?v=2026-12-13.9
Click Run combined checks; expected PASS:6 fixtures,169 checks. Sequential existing
fixtures: shell28, panes27, Read24, guest8, accounts59, background23. Static DOM/CSS
and real controllers with mocked boundaries; no live service/account writes.
Failures keep the affected frame visible and link to the individual fixture.
Run functional fixtures without network throttling.

Then obtain timing JSON from:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.9
Fresh private guest/Cold guest, repeat Warm guest, then a named slow-mobile network
profile/Throttled guest with cache disabled in browser tools. Labels apply neither
cache clearing nor throttling. Optional signed-in observation. Actual phone/5G
requires this build at a reachable origin; phone localhost is not the desktop.
No deployment authorized by this step. Probe observes normal startup and stores no
credentials/accounts/documents/resource URLs; user chooses whether to copy results.
It now separates first paint/basic/auth/account readiness from full tool completion
and summarizes completed resource entries by stage, excluding in-flight requests.

Condensed current map: docs/ai/fast-startup-plan.md. Evidence, exact source costs
and pending benchmark protocol: docs/ai/fast-startup-validation.md. Render-blocking
CSS59666->16196 raw bytes; total eventual shared CSS59666->75862 due to the generated
subset plus compatibility full CSS. Initial JS183905->197140 raw bytes. Guest common
feature closure remains174 scripts/1016795 bytes. No measured speedup or total
download reduction claimed. FS09 remains open for user browser/timing evidence.

Node prerequisites: existing Slides development installation supplies PostCSS for
the shell generator/drift test; if missing use npm ci --prefix slides/clist-slides-poc
before running these checks. No npm dependency was added to application startup.
The two source tools are explicitly unignored; downloaded tools remain ignored.

## FS08 — background priority and guarded menu promotion (2026-12-13)

FS07 complete: user reports59 browser checks, restored Accounts, existing form,
reading and editors. FS08 serializes classic scripts at script boundaries with
foreground/background requests. Pending identical selections share ownership and
can be promoted; foreground work wakes an idle wait. In-flight scripts are never
interrupted. Dependency closure, accepted-file deduplication, explicit network
retry and unsafe-evaluation reload behavior remain. Independent work can continue
after an unrelated download failure. No writes are automatically repeated.

Production background uses scheduler.postTask priority background when available,
otherwise requestIdleCallback with200ms bound, then16ms timer fallback. Basic
guest/account checkpoint gets a paint opportunity first. Remaining tools report
Preparing other tools. Selected navigation promotes required preparation and opens
only after runtime/session readiness. Existing global callbacks require the common
runtime: promotion currently includes that actual shared prerequisite, rather than
claiming each tool is independent. Total common script volume is unchanged; future
dependency refinement can reduce this closure.

interface.js owns capture-phase menu feedback/binding; app-startup owns queued
intent/readiness. Navigation only: no Save/Post data action is queued. Latest menu
intent wins; original server/user/epoch/token/local-mode and control attachment
must still match. Credentials remain private closures, never state/logs. Native
ready Accounts, Login/Register/Logout and pane controls remain immediate and cancel
older pending navigation. Initially visible feature buttons are disabled in HTML
until the guard is installed, preventing calls to missing early globals.

Styles now follow shared shell/accounts/tools stages: shell is already linked;
guest forms use shell styles; account phase requests interface/kvlist/icon styles;
remaining shared styles load for tool preparation (selected or background).
Successful sheets remain deduplicated across stages/retries. These remain shared
bundles, not independent per-service stylesheets. Startup observation now includes
basicReady, guestAuthReady and accountControlsReady marks, separate from final
featuresReady. Marks are availability signals, not paint or live-service evidence.

317 focused Node tests across56 files pass (outputs/fast-startup-fs08-validation.txt
contains the exact command): scheduler/foreground wake and failures, menu capture
and stale intent, guest/signed-in/auth/session/account checks, feature readiness,
demand/entry/passive consumers, existing startup/panes/assets/inventory. Not full
repository validation. No agent browser or live-service requests.
New focused command: node --test tests/background-loading.test.cjs tests/startup-menu.test.cjs tests/feature-groups.test.cjs

User fixture:
https://localhost:51888/tests/background-loading.browser.html?v=2026-12-13.8
Expected PASS:23 checks. Real startup/planner/loader with synthetic transport, idle
and view dependencies: ordering, deduplication, idle wake, failure isolation, CSS
stage order and obsolete navigation rejection. Normal CList: guest Login/Register,
signed-in Accounts, Find/Read/Chat and editor/Load/Save/Post panel opening (no need
to submit a post); pane controls continue working. During preparation an early
menu click should report Preparing and open once ready; a later menu choice should
replace the earlier pending intent. Browser/live gate pending. FS09 handles the
combined suite and cold/throttled/mobile measurements; no speedup claimed yet.

## FS07 — foreground signed-in account restoration (2026-12-13)

FS06 complete: user reports8 browser checks and live Login/Logout/Register work.
FS07 loads account-management/reader-menus/publishing-save and enabled configured
service dependency closures after discovery, before unrelated common roots.
whenAccountViewReady releases the existing captured session reconciliation;
configured ensureAccountTypes can use that checkpoint with servicesOnly selection.
It installs through unchanged reconcileAccountRecords, retaining stale registry/
session checks. Only Accounts unlocks after current lifecycle reaches ready;
ordinary service-opening actions continue to await runtime. Other controls unlock
at final readiness. No auto-navigation, account writes, credential/data changes.

Feature plan/loader accept shared optional servicesOnly selection; defaults remain
unchanged. Already registered groups bypass an unrelated pending download, but
unsafe evaluation failures still reject. Unknown type selection stays conservative
and disabled service filtering is retained. Session view waits for account-view
readiness with legacy fallback to features readiness.

168 focused Node tests pass (outputs/fast-startup-fs07-validation.txt): signed-in
production installer, guest/auth/post-login, account state/panel/readiness/
reconciliation, startup/foundation/session/recovery, pane/assets/style/inventory.
Shared browser fixture contains59 assertions: early real account reconciliation
for local/remote profiles during stalled runtime, stale session rejection,
service-only dependencies/disabled filtering, loaded-code fast path, prior guards.
No agent browser or real service/account restoration run.
Commands include node --test tests/signed-in-startup.test.cjs tests/startup-foundation.test.cjs tests/feature-groups.test.cjs

User gate:
https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-13.7
Expected PASS:59 checks. Real startup/session/account/loader logic, mocked script
transport, key, storage, clock and UI. Normal: reload signed in, confirm username,
Accounts saved list and edit form (Cancel), Read choices and actual reading, editors
and logout. Check disabled service choices remain excluded. Browser/live gate
pending; no mobile/5G speedup claimed; later background policy is FS08.

## FS06 — guest authentication foreground stage (2026-12-13)

FS05 user reports24 browser checks and normal Read works. FS06 now prioritizes
existing auth-onboarding group after foundation/discovery, before common runtime.
Guest Login/Register alone unlock after their actual dependencies load; other
tool controls stay guarded. Signed-in startup skips guest activation. Shared
loader deduplicates the later common pass. No new manifest groups, credentials
or session/data shapes. Existing group includes credential and post-login code,
but loading it performs no unsolicited account or service setup.

Accepted early login clears its captured password and waits for runtime via
existing guarded ensureGroups([], ownsSetup) before finishAuthSetup. No credential
replay; ownership checked again after the wait. Existing registration receipts,
server selection, accepted session and setup error feedback retained. This stage
changes ordering, not total downloads; broader background policy is FS08.

104 focused Node tests pass (outputs/fast-startup-fs06-validation.txt): guest
priority/production button locking, auth panel/credentials/post-login, startup/
foundation/session/recovery, pane, styles/assets/inventory. Explicit early submit
test covers pending tools, duplicate prevention, immediate password clearing and
expired setup ownership. No agent browser or live credential operations.
Focused new commands: node --test tests/guest-startup.test.cjs tests/auth-panel.test.cjs

User browser fixture:
https://localhost:51888/tests/guest-startup.browser.html?v=2026-12-13.6
Expected PASS:8 checks. Real startup/feature loader; mocked scripts/session/views
and stalled unrelated runtime, not browser timing or live auth proof.
Normal app: logged out, reload and open Login and Register (Cancel is sufficient
for Register; no need to create an account), then check existing-account Login
and ordinary reading/editors. Early availability is easier to observe on slow
loads; no mobile speedup is claimed from mocks. Browser/normal gate pending.

## FS05 — default Read before features (2026-12-13)

FS04 complete: user reports44 browser checks and confirms username/accounts
reload and editors work; earlier resizing/layout persistence confirmed too.
FS05 inspection found default Read already uses inline welcome HTML, with no
saved default remote reader selected at startup. Preserve that behavior; do not
add automatic remote feed/account requests or a competing reader dispatcher.
Welcome is now an explicitly labelled article. Banner width/height match actual
PNG842x159; responsive auto height reserves its ratio, decoding is asynchronous
and fetch priority low. No new script, dependency group or session/data contract.
Existing reader selection/lifetime and private account restoration are unchanged.
This stage establishes the first-content contract; it does not reduce JS volume.

70 focused Node tests pass (outputs/fast-startup-fs05-validation.txt): startup,
foundation, session, pane, style/assets and inventory. Includes actual PNG size
and initial content-before-manifest checks. No agent browser run.
User browser fixture:
https://localhost:51888/tests/startup-read.browser.html?v=2026-12-13.1
Click Run checks; expected PASS:24 checks. Actual HTML/shell CSS, all scripts
and deferred styles omitted, banner intentionally unavailable. Desktop/mobile
light plus mobile dark: welcome presence/layout, internal scrolling, reserved
banner geometry and plain About link. No storage/session/service operations.
Normal: reload CList; welcome remains readable, then Login/account reading and
editors work. Browser gate pending; no mobile/5G timing gain claimed.

## FS04 — shell readiness before session work (2026-12-13)

FS03 complete: user reports27 browser checks and normal CList works. FS04 now
restores layout using the existing synchronous local session check, marks shell
ready and gives two animation frames for painting before initializeSessionControls.
Session/key validation then runs alongside ordered foundation loading. Identity
notification is retained for existing views but no longer gates shell readiness.
The local layout/session hint grants no access: validated identity, captured
account reads, discovery, supersession/logout guards and final readiness remain
on the existing session lifecycle. No account/cookie/key data shapes changed;
local/file/launcher/server selection is unchanged. Head synchronous downloads
and later account waits still exist; later stages address those costs.

69 focused Node tests pass: early panes/panes, styles/assets, startup/core,
foundation, recovery, inventory and session lifecycle. Evidence:
outputs/fast-startup-fs04-validation.txt. Stalled key tested for local/remote
profiles; shell and foundation advance without identity/account/UI claims.
Existing logout, expiry and superseding-session tests remain passing.

User browser gate (real startup/session/group/account code; transport, key import,
clock and views mocked; no external writes):
https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-13.4
Expected PASS:44 checks. No agent browser run or measured speedup claim.
Normal app: reload as guest and confirm pane controls/Login; sign in or reload
your existing session, confirm username/accounts/read/editor availability and
saved layout. Local/file/launcher operation not claimed live-tested by mocks.

## FS03 — early pane controls (2026-12-13)

FS02 is complete: user confirms28 fixture checks and normal localhost CList.
FS03 moves the existing pane-state/view/controller defer scripts into the head,
ahead of account/session/startup modules. Main-entry opt-in initializes the same
controller immediately after parsing; no duplicate layout implementation. The
pre-paint token-presence hint selects only a local layout profile, not authenticated
access. Existing validated-session restoration still runs later and reads latest
saved choices. Early drag context guards optional cookie helpers; storage failures
use visible startup status until the ordinary status helper exists.

57 focused Node checks pass (outputs/fast-startup-fs03-validation.txt), including
early real modules without account/UI helpers, persistence/profile restoration,
blocked storage, existing pane transitions and startup/inventory regressions.
No agent browser run. User gate pending:
https://localhost:51888/tests/early-panes.browser.html?v=2026-12-13.1
Click Run checks; expected PASS:27 checks. Uses real pane scripts/markup with
all later modules omitted; per-frame in-memory storage, desktop guest/session-hint
and mobile guest. Programmatic native Menu clicks, desktop snap, existing mobile
reveal path; no live authentication/services or actual phone/network measurement.
Normal app: reload, Menu and desktop snap buttons, drag sizing, saved layout;
confirm Login, reading and editor opening still work. Later session/network waits
are FS04; no timing speedup is claimed from Node tests.

## Guest-first performance priority (2026-12-13)

New design/progress:[fast startup AI plan](ai/fast-startup-plan.md). FS01 source
baseline and observational probe are prepared; current runtime behavior below has
not changed. Source inventory is not measured mobile transfer/startup performance.
Read-only source command:node tools/startup-baseline.cjs. User timing probe:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.1
Fresh private guest session recommended. This opens normal CList and reports
observations, not a PASS count; it does not clear storage or simulate user clicks.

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
user-run. See [directory guide](js-organization.md) and [AI progress plan](ai/js-organization-plan.md).

## Identity, migration and administration loading (2026-12-11)

Implemented all three approved groups before one combined validation checkpoint.
Identity21, migration7 and App Settings4 now load on demand. Common entries retain
menus/loading/retry; migration is opened separately inside hosted Identity.
Following and Chat no longer depend on identity management; common crypto remains.
Existing operation coordination, write receipts and explicit recovery remain.

Current feature counts:389 total/15 foundation/174 common/87 account-dependent/
261 all-configured automatic;20 demand groups defer128 scripts. Foundation is
included in common; shell/vendor scripts are outside these feature counts.
No speed measurement or live-write claim. See [management loading plan](ai/management-loading-plan.md).
Combined full Node suite PASS:2104/2104, zero failures/skips (outputs/management-loading-validation.txt). Initial run exposed missing methods in the new synthetic DOM fixture; corrected its HTML-model setup and reran the full suite successfully. User confirmed PASS:43 browser checks and normal CList:Identity, migration form and App Settings open correctly; Following and Chat still work (2026-12-11). This phase is complete. This confirms opening/reading behavior, not live identity mutations, migration execution or settings writes.

Browser URL: https://localhost:51888/tests/management-demand.browser.html?v=2026-12-11.1
Expected PASS:43 checks. Actual modules/controller/view mounting with synthetic
HTTP/storage/crypto; no identity, migration or administration writes.
Normal checks:Identity/status, explicit migration form (no Preview/Run), App Settings
picker if authorized, Following and Chat identity display. No destructive checks.

## Selective-loading final baseline (2026-12-10)

Translation transport1 and Event editor1 are now demand-only; their common
preference/metadata/calendar entry controls remain. Event browser/collection opening
uses guarded shared readiness and late Event handler/saver registration. Calendar
data/ICS/browser/publishing helpers retain shared consumers and guest/local reasons.
389 total/15 foundation/206 common/293 all configured;17 demand groups defer96 files.
Full Node suite PASS:2103/2103; user confirmed combined browser14 fixtures and all normal CList checks; see
docs/ai/selective-loading-closeout.md for audit and evidence limits.

## Guarded translation transport (2026-12-10)

Common preference/controller/API now requests absent translationImplementation via
shared guarded readiness. Controller assertCurrent spans code waiting and the
existing timeout; late code registration cannot start expired work. Direct APIs
capture key/auth/service ownership for waits. Toggle remains synchronous and
workflow stays eager until fixture19/manual gate. Counts and service behavior unchanged.

## Translation group preparation (2026-12-10)

translation-entry3 contains view/controller/API and restores stored preference
during evaluation. translation1 workflow follows and requires entry. Both eager
while guarded readiness is prepared; preference/toggle must remain common and
synchronous. Counts389/208/295,15 demand groups/94 files unchanged. Fixture14 and
normal preference/toggle confirmation user-pending.

## Summarization demand loading (2026-12-10)

Summarization request/controller2 is onDemand; summary-entry2 remains common.
Existing guarded UI/raw APIs use shared ensureGroups and retain captured account/
input/session/service ownership. Model/prompts unchanged. Inventory389/common208/
all configured295;15 demand groups defer94 files. Fixture14 and first-use normal
summary checks user-pending; see docs/ai/remaining-feature-loading-plan.md.

## Guarded summary entry (2026-12-10)

Common summary API now uses existing shared readiness when summaryImplementation
is missing. UI snapshots/reader/account/service ownership precede waits; duplicate
waiting actions coalesce and old intents expire. Raw text API uses auth/account
ownership without a reader dependency. Existing controller/request lifecycle owns
work after handoff. Both groups remain eager pending fixture20/manual checks.
No model/prompt or script-selection count changes.

## Summary group preparation (2026-12-10)

summary-entry2 holds existing view/API; summarization2 holds workflow/controller
and requires entry. Both eager while captured readiness is prepared. Guest public
feeds remain common discovery/presentation plus demand reading/membership. Counts
389/210/297,14 demand groups/92 files unchanged. Fixture12 user-pending.

## Public-feed reading demand loading (2026-12-10)

Public-feeds2 now loads on demand through the common captured reader entry. Common
catalogue/discovery and presentation keep visitor choices available; membership
editing1 remains independently demand-only. Actual reader registers only after
first selection, preserving supplied contexts and existing row/transport behavior.
Inventory389/common210/all configured297;14 demand groups defer92 files. Fixture18
and normal first-use checks user-pending; see docs/ai/remaining-feature-loading-plan.md.

## Public-feed reading readiness (2026-12-10)

Common catalogue now owns public discovery and loadPublicFeed readiness. Account
reader initialization retains its provided request context. Common presentation1
provides collection-choice/row rendering helpers; request/controller2 registers
CList.publicFeedReading.load and remains eager pending fixture16/manual checks.
Metadata/view now precede request/controller; membership stays independently
demand-only. Counts389/212/299,13 demand groups/90 files unchanged.

## Public-feed editing demand loading (2026-12-10)

public-feed-membership1 is onDemand. Public-feed-catalog1 and public-feeds3 remain
common, including account edit decoration/post-login discovery and visitor reading.
Compatibility entry functions request membership through existing shared readiness.
Inventory389/common212/all configured299;13 demand groups defer90 files. Fixture15
and first-edit normal checks user-pending; see docs/ai/remaining-feature-loading-plan.md.

## Public-feed group preparation (2026-12-10)

public-feed-catalog contains the existing metadata/setup module; public-feeds
contains request/view/reader; public-feed-membership contains collection editing.
Both implementations require catalogue and remain eager. Five-file ordering and
startup selection are unchanged; guest public feed discovery remains account-free.
Fixture18 user-pending; see docs/ai/remaining-feature-loading-plan.md.

## Collab core demand loading (2026-12-10)

Core28 is now onDemand. Common metadata, URL/invite/creation entry and account schema
remain available. Common Collab documents descriptor delegates to the registered
implementation after shared readiness, with captured Load-control ownership. LaTeX
retains core dependency; Slides/setup are independent. Inventory389/common213/all
configured300;12 demand groups defer89 files. Fixture22 and fresh-reload normal
checks user-pending; see docs/ai/collab-loading-plan.md. No live sync evidence from
mocked loading/registration tests and no deferred Share redesign.

## Shared panel dispatch demand loading (2026-12-10)

editor-sharing is now onDemand (one dispatch file); editor-sharing-entry stays
common and uses existing ensureGroups readiness. Core28 remains eager; no Share
workflow redesign. Inventory389/common241/all configured328;11 demand groups defer61
scripts. Production-graph/actual-dispatch fixture14 and normal checks user-pending.
See docs/ai/collab-loading-plan.md.

## Collab creation readiness (2026-12-10)

Common entry3 now includes creation presentation capture; URL/invite and Chat/
collection creation share createCollabEntryController and owner capture. Core28
registers collabCreationHandler and remains eager. Original caller guards reach
creation selection/connection/delayed seed; collection action awaits completion,
and Chat preserves false results. Inventory389/common242/all configured329 unchanged.
Browser fixture25 user-pending; see docs/ai/collab-loading-plan.md. No Share redesign
or provider-mount cancellation claim.

## Collab link/invite readiness (2026-12-10)

Common collab-entry contains existing opening normalization and URL/invite API
wrappers plus the single delegated /doc/ listener formerly in collab.js. Core29
requires entry2 and stays eager; setup4 remains independent. Wrappers use the shared
loader, retain original private input/owner and pass caller lifetime to the existing
opening controller. Chat invite rows now pass their existing guard. Inventory389/
common242/all configured329; browser fixture27 user-pending. See docs/ai/collab-loading-plan.md.

## Collab sharing entry preparation (2026-12-10)

editor-sharing-entry keeps toolbar visibility/notifications and captured readiness
common without requiring Collab. editor-sharing-panel.js registers the existing
dispatch in CList.editorSharingHandler; editor-sharing still requires collab-core.
Both implementations stay eager here. Inventory388/common241/all configured328.
See docs/ai/collab-loading-plan.md; browser fixture20 is user-pending. No change to
the deferred document Share workflow.

## Collab setup independence (S10i1,2026-12-10)

User confirmed Chat visibility correction54 and normal CList. Setup-only
collab_setup_workflow.js now belongs to Collab setup (four account-scoped files),
not the common editor core. Setup depends on account-registration-shared only;
explicit setup closure does not force editor/library initialization. Function bodies,
account format, registration/save receipts and document Share behavior are unchanged.
Core30/editor-sharing1 remain common; common selection falls241->240 without Collab,
all configured stays327, total387/foundation15/demand60.599 focused Node tests pass.
User setup fixture19 plus normal setup/editor checks pending. Map:docs/ai/collab-loading-plan.md.

## Chat implementation on demand (S10h3d,2026-12-10)

Passive checks user-confirmed:12 plus normal Chat/Pop out/annotations. The31-file
Chat group is now onDemand, prepared by existing common menu/toggle/feed-share
entries through the shared serialized loader. Account schema/resolver and capture
view stay common; discovery does not create a PeerJS session. Loaded scripts remain
available for the page lifetime; resource cleanup remains handler-owned.
580 focused Node tests pass, plus final49 focused checks including actual feed
handler dispatch. Real31-script fixture29 uses fake peers/services; user normal
first-use/heartbeat/pop-out evidence remains pending. Inventory387/foundation15/
common241/all configured327; ten demand groups defer60 scripts, not measured timing.
Deferred document Share behavior remains outside this slice. Next after confirmation:
S10i Collab loading audit.

## Passive Chat boundaries (S10h3c,2026-12-10)

Feed sharing and both menu paths user-confirmed:18 checks. Existing annotation
aggregation and synchronous invite behavior work without opening Chat; added cases
for absent peer API, deduplication and inactive/expired sessions. Etherpad adapter's
link card is tested with Chat globals absent and initialization/loading trapped.
Existing popup/session tests pass; standalone guest/popup script assets are checked
separately from runtime behavior. No application code changed.96 targeted Node tests
pass; fixture12 and normal popup/annotation checks pending. Chat stays eager until
S10h3d; fresh omitted-group/auth/guest evidence is still required there.

## Captured feed Share to chat (S10h3b,2026-12-10)

Reader share now captures reference/text/public choice and row/source ownership
before shared Chat readiness, handing that snapshot to existing enqueue/Create/peer
queue. The reused capture view is common;31 remaining Chat files stay eager. Row
rebinding, replaced items and changed sessions expire captures; duplicate pending
clicks coalesce. Both menu paths are prepared, preserving loaded toggle behavior.
No feed-share visibility policy or document-sharing change.555 focused Node tests
pass. User chat-share-entry fixture18 plus normal feed share/menu checks pending.
Inventory unchanged387/common272/all358. Next:S10h3c active-only helpers/lifecycle.

## Chat menu preparation (S10h3a,2026-12-10)

Directory-contract checks user-confirmed:39 and normal chat flows. Common chat-entry.js
now owns main-menu readiness through shared startup.ensureGroups. The implementation
registers open:playChat after its ordered evaluation. Ready opening stays synchronous;
pending clicks coalesce and old source callbacks expire. All32 Chat files remain eager.
See docs/ai/chat-loading-audit.md for remaining feed-share/toggle/active-only helper,
pop-out/guest and auth/teardown requirements before omission.542 focused Node tests
pass; user menu fixture12 and normal confirmation pending. Inventory387/foundation15/
common272/all configured358. No measured startup saving yet.

## Application-neutral room directory contract (S10h2, 2026-12-10)

Username fix user-confirmed:43 checks and normal name display. Existing directory
filter is unchanged: other application records remain opaque; only p2p-chat entries
with usable joinInfo.peerId become P2P Join controls. Internal entries are detached
name/peerId, not a replacement directory wire model. Added mixed/unknown/malformed
application coverage and no-mutation/no-opaque-data-dispatch assertions.
91 targeted Node tests pass; user directory fixture39 and normal checks pending.
No Chat omission yet. Next:S10h3 entry-point audit and incremental demand loading.

## Signed-in chat display names (2026-12-10)

Heartbeat safeguards user-confirmed:34 checks, one-minute live use and Leave. A
reported Anonymous label is corrected through p2pSessionUsername in the existing
session bridge: signed-in state name, then cookie, then guest fallback. Activation
sets the name before identity lookup, and open/readiness/announcement reuse it.
State username participates in session ownership. No message wire or signing change.
139 targeted Node tests pass; session fixture43 and normal name confirmation pending.
After confirmation, next is S10h2; Chat remains eager.

## Captured heartbeat setup (S10h1c, 2026-12-10)

Create/Leave safeguards user-confirmed:64 checks and normal flows work. Heartbeat
now captures peer/name/session/directory/token before asynchronous resolution. Only
newest setup installs a timer; Stop invalidates pending setup. Invalid/late starts
cannot clear newer timers, and running callbacks check original directory ownership.
Accepted explicit URL/token targets retain their no-lookup path. Participant changes
do not stop the room heartbeat. Existing60-second interval/transport/errors remain.
139 targeted Node tests pass; user fixture34 plus normal one-minute chat/Leave checks
pending. Chat stays eager; inventory unchanged. Next:S10h2 directory wire contract.

## Captured Create/Leave resolution (S10h1b, 2026-12-10)

Directory-list safeguards user-confirmed:22 checks and normal Join. Create/Leave
now reuse common captured directory/token resolution with original session/peer,
conversation/channels and controls/input/visibility guards before writing. Existing
write workflow and receipts remain. Accepted/uncertain operations retain captured
URL/token; replacement accounts cannot trigger effects or retries. Explicit review
uses the original server, and unchanged-source explicit retry preserves newer drafts.
No dispatched-write cancellation or automatic replay is claimed.123 targeted Node
tests pass; user fixture64 and normal Create/Leave validation pending. Chat remains
eager; inventory unchanged. Next:S10h1c heartbeat resolution ownership.

## Captured Room directory list resolution (S10h1a, 2026-12-10)

User confirms Join and compact Live chat controls after Claude's server CORS fix.
Directory list loading now captures account/session/default/token before awaiting
resolution through existing discussions-account.js helpers, then checks panel and
request generation before transport. Account changes also expire old results/rows.
KV reads already started may finish; stale directory requests are not dispatched.
Existing configured/default resolution and directory contract are unchanged. No Chat
omission. Create/Leave and heartbeat captures are next, separately tested children.
97 targeted Node tests pass; user fixture22 and normal Join retest pending. See
docs/ai/testing.md for evidence details. Inventory remains386/common271/all357.

## Live chat and Room directory (2026-12-10)

User-facing Chat category is now Live chat. The directory account displays as Room
directory, retaining stored type Discussions and permission d. Generic New Account
choices now include it and render common catalogue labels. No migration or new
service integration. Empty Create opens a name dialog via the shared modal shell;
its controller guards captured inputs and uses the existing write/receipt workflow.
Cancel/stale prompts do not create; accepted names synchronize the main field.
124 targeted Node tests pass; updated browser/normal-app checks remain pending.
See docs/ai/testing.md. S10h1 real endpoint-resolution ownership remains next.

## Generic Discussions account discovery (S10h0, 2026-12-10)

Google live access is deferred by the user to docs/roadmap.md; fixture PASS:57 is
recorded separately. The Discussions schema and getDiscussionsUrl moved unchanged
from dynamicp2p_discussions.js to common discussions-account.js. Chat explicitly
depends on that common group. Catalogue recognition remains independent of P2P;
account fields, configured/default resolution and existing fallback are preserved.
No Chat omission, PeerJS connection, directory wire/data change or new switch.
Inventory386/foundation15/common271/all configured357; demand groups still29 scripts.
423 focused Node tests pass. User discovery fixture expects18 checks; normal account/
Chat validation pending. S10h1 must cover real asynchronous resolver ownership next.

## Google demand loading (S10g5, 2026-12-10)

OASIS user-confirmed:54 checks and normal search works. search-google is now
onDemand; all five provider implementations prepare through shared Find/startup
readiness. No provider/controller code changed. Google retains existing login/account
visibility and actual Google Search credential requirements, captured query/account,
pagination and Web/Images modes. Find discovery/controller/view and shared provider
view stay common. Inventory385/foundation15/common270/all configured356; nine demand
groups29 scripts. 362 focused Node tests pass, including account profiles. User
fixture and normal Google validation await confirmation; see docs/ai/testing.md.
After confirmation, finish S10g and proceed to S10h0 Discussions/Chat discovery.

## OASIS demand loading (S10g4, 2026-12-10)

DuckDuckGo user-confirmed:51 checks and normal CList works. search-oasis is now
onDemand through shared discovery/Find/startup readiness. No provider/controller
code changed. The proxyp destination/request, captured headers, parser, normalization
and start/append behavior remain unchanged; no pagination UI or proxy policy added.
Google and the shared search view remain eager. Inventory385/foundation15/common271/
all configured357; eight demand groups28 scripts. 360 focused Node tests pass,
including account profile matrices. User fixture/native DOM parsing and normal OASIS
checks await confirmation; see docs/ai/testing.md. Next: Google.

## DuckDuckGo demand loading (S10g3, 2026-12-10)

Commons user-confirmed:52 checks and normal search works. The search-duckduckgo
implementation now loads on selection through shared discovery/Find/startup. No
provider/controller code changed; Instant Answer parsing, empty/error feedback and
row binding remain unchanged. No pagination was added. Google/OASIS and the shared
search view stay eager. OpenAlex/Commons keep their independent demand groups.
Inventory385/foundation15/common272/all configured358; seven demand groups27 scripts.
358 focused Node tests pass, including account profile matrices. User fixture and
normal DuckDuckGo checks await confirmation; see docs/ai/testing.md. Next: OASIS.

## Commons demand loading (S10g2, 2026-12-10)

OpenAlex and the query dialog are user-confirmed (52 checks plus normal search).
The search-commons group is now onDemand alongside search-openalex. Commons uses
the existing discovery/Find/startup path; no provider or shared controller code
changed. Its public visibility, API, result normalization and continuation offsets
remain unchanged. Three other providers and the shared search view stay eager.
Inventory385/foundation15/common273/all configured359; six demand groups26 scripts.
356 focused Node tests pass, including account profile matrices. User fixture and
normal Commons checks await confirmation; see docs/ai/testing.md. Next: DuckDuckGo.

## Find first-use correction and query dialog (2026-12-10)

Find now reads the request generation through readerState(), which initializes it
when Find is used before Read. Selecting a provider with no query opens a small
input dialog through the existing modal builder. The view owns controls; Find
captures provider/panel/session/reader/feed/accounts, rejects stale submission and
updates the sidebar term before its existing dispatch. Cancel/Escape do not search.
Provider/API code, manifest selection and pagination are unchanged. S10g1 remains
pending after the user's live failure despite fixture PASS:51. Updated fixture
expects52; see docs/ai/testing.md. 105 targeted Node checks pass; live retest pending.

## OpenAlex demand loading (S10g1, 2026-12-10)

S10g0 is user-confirmed (34 checks and browser tests pass). The single
search-openalex implementation is now onDemand. Shared discovery keeps its Find
choice available and the existing Find/startup readiness path loads the actual
handler on selection. The provider's API, pagination, normalization and row code
are unchanged. Four other search implementations and search-provider-view stay
common. No additional service-specific loading or policy mechanism was added.

Inventory remains385/foundation15; common274/all configured360. Five demand
groups defer25 scripts total. 327 focused Node tests pass; user fixture and normal
OpenAlex/Find checks await confirmation. See docs/ai/testing.md for evidence limits
and the fixture URL. Next after confirmation is Commons (S10g2).

## Find provider discovery (S10g0, 2026-12-10)

Common search-provider-catalog.js describes five providers independently of their
implementations. Find prefers registered handlers and otherwise uses these trusted
immutable descriptors for choices. It uses existing shared visibility and startup
readiness before searching; captured query/panel/account/session/reader/feed owners
expire pending preparation. Metadata grants no service access and holds no secrets.

The shared search-providers group now contains search-provider-view.js only. Named
search-google, search-duckduckgo, search-commons, search-oasis and search-openalex
groups depend on it and all remain eager. Original script order is preserved.
Find's framework now has four common scripts. Inventory is 385/foundation15,
automatic common275/all configured361; four editor demand groups defer24 scripts.
No provider startup saving is claimed at this stage. Legacy no-argument search
behavior and existing visibility/transport/credential rules are unchanged.

325 focused Node tests pass; browser fixture and normal Find checks await the user.
See docs/ai/testing.md and tests/README.md for coverage and the fixture URL.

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

## Discord completion - user confirmed 2026-12-07

User reported enablement fixture **PASS: 20 checks** and that it passes live
CList tests. Discord loading and enable/disable integration (S09a1/S09a2) are
complete within 207 focused Node tests, the recorded fixtures and user-confirmed
normal/live CList checks. This does not infer separate posting, subscription or
channel-admin write tests. Next: S09b Blogger, implemented as one complete service
pass with focused tests and user validation before advancing. S09 remains active.

## S08 completion - confirmed 2026-12-07

User reported lifecycle fixture **PASS: 32 checks** and confirmed the requested
normal CList checks: draft preservation through disable/re-enable, existing-account
editing, and disabled preference persistence after reload. S08d and S08 are complete
for the audited Mastodon/Bluesky milestone, alongside 258 focused Node tests and
earlier recorded user checks. Mocked transfer/crypto/session tests remain distinct
from the user's normal-app evidence; no live migration or social-write claim.
Next is S09: split expansion into stable service-specific children before choosing
and implementing the next service. No other integration is marked complete.

Planned evolution: [account-aware loading plan and progress map](ai/selective-loading-plan.md).
S01 inventory is complete in the [findings and baseline protocol](selective-loading.md).
S02 adds catalogue-based account recognition; S03 groups scripts and validates
dependencies. S06/S07 add selective service pilots for Mastodon and Bluesky. The following
describes current behaviour; dated S05 notes below retain their historical context.

`index.html` declares the configuration, CSS, static shell, core script tags and
an ordered `app-feature-scripts` JSON manifest. `app-startup.js` coordinates two
phases without a bundler or changes to stored data.

## Core shell

The DOM-free `feature-plan.js` and queued `feature-loader.js` precede the
coordinator. The eleven existing shell modules remain: local storage routing,
utilities, shared UI, kvstore helpers, the three session lifecycle modules,
the three pane modules and `interface.js` (last in this core list).

After core scripts and DOM parsing finish, `initializeSessionControls()` reads
the captured session and imports its saved encryption key. The session view
signals when it has rendered the correct authenticated/guest controls. No service
registry, remote account read or feature download is needed for this step.
Pane layout restores, then two animation frames allow the shell to paint.

## Background features

Only then does the coordinator request feature modules, sequentially in manifest
order, yielding periodically. Successful files are remembered for this page load.
This preserves the global registries and plain JavaScript declaration order.

The manifest contains 56 `{id, requires, scripts, foundation?, accountType?}` groups,
with each URL/version listed once. Its 377-script sequence remains available. Only
Mastodon core/setup and Bluesky are account-specific. With known default-enabled preferences, startup selects 363 scripts
with neither social type, 372 with Mastodon only, 368 with Bluesky only, and 377 with
both. Unknown preference policy omits account-tagged defaults. Other groups remain eager; selected scripts retain order. The split Mastodon
core/setup and Collab core/setup groups preserve intervening shared setup scripts.
Dependencies are conservative registration/order prerequisites, not a complete
closure of every action a service may later perform. Refine shared/action boundaries
in their planned slice before using a subset for real feature actions.

`createFeaturePlan()` validates and captures metadata without DOM/I/O, rejecting
missing/duplicate/cyclic groups, invalid local script URLs and conflicting versions
of one script path. `createFeatureLoader()` serializes pending plans, coalesces
identical requests and skips accepted URLs. It delegates script delivery to the
existing `loadStartupScript()`; progress/errors remain startup-controller owned.
Queue promises/accepted URLs stay private. No accounts or service sessions enter
the group metadata. Legacy flat URL lists remain supported for standalone callers.

`service-catalog.js` is first in the feature manifest. It registers only trusted
account-type metadata; it performs no I/O or service initialization. Account
recognition uses this catalogue rather than runtime schemas. S04 loads the first
five groups as a dependency-closed foundation prefix (13 scripts at S04, 15 since
S08b), then resolves
`whenFoundationReady()`. This compatibility prefix includes earlier library,
transfer and reference helpers to preserve evaluation order; it is not a final
minimal foundation. Captured account reading/decryption now occurs before the
remaining service runtimes. Discovery settlement (success, guest, failure or
cancellation) releases the remaining eager loads via `accountDiscoverySettled()`;
it carries no account data and does not certify a current accepted snapshot.

`whenFeaturesReady()` resolves after the selected startup runtime registrations. The
session controller then rechecks ownership/expiry before installing account UI.
Startup awaits the latest restore, waking on supersession rather than waiting for obsolete reads before enabling
feature controls and running `afterFeatures`. Logout/basic pane controls remain
available. Legacy flat/no-foundation manifests keep the previous eager-all flow.
Foundation flags must be boolean and resolve to a prefix of full dependency order;
invalid phase metadata fails before script delivery. Public phases additionally
include `loading-foundation` and `discovering-accounts`.

Navigation, editor indicators, tags and OAuth callback pickup use
`CList.startup.afterFeatures(callback)` instead of relying on an already-fired
DOMContentLoaded event. Callback failures receive visible feedback. Guest public
feed choices render after registration. TinyMCE, Google Identity and PeerJS
remain on demand even after the local feature files have loaded.

## Failures and maintenance

Network failures offer Retry, resuming without reexecuting successful scripts.
Evaluation failures or timeout offer Reload because partially executed or late
scripts cannot safely be replayed. They also poison the group loader for this page,
rejecting queued/subsequent requests without delivering more scripts. Malformed
JSON/group configuration fails through startup feedback after shell paint, before
feature delivery, with Reload rather than an ineffective network retry.
Failed background loading keeps feature
controls gated; foundation failures postpone reads, while later runtime failures postpone account UI installation; it does not clear storage or
claim that missing schemas mean missing accounts.

Add feature scripts to the appropriate group's `scripts` array and declare
registration prerequisites in `requires`. Preserve the all-groups evaluation order;
do not turn every optional runtime cross-call into an eager dependency. Add to the core
list only when required to render the shell or restore session identity.
Background files must not install startup work solely through DOMContentLoaded.
Do not put account bodies, credentials or callbacks in `CList.state.appStartup`.

Lightweight performance marks record `clist:shellReady` and `clist:featuresReady`; session timings
separately distinguish key import, waiting for features and account loading.
Browser evidence and live authentication remain separate from mocked Node tests.

## Guarded action readiness (S05a)

`CList.startup.ensureGroups(ids = null, isCurrent = () => true)` returns a promise
of boolean: false when caller ownership expires, true after code readiness. Errors
propagate to caller-owned feedback; pending callers see startup failure instead
of hanging, and only explicit startup retry recovers. It shares the existing loader
and accepted-file set, never starts startup or repeats accepted scripts. null requests
eager-all readiness; explicit IDs are validated manifest group IDs, not URLs from
account data. Both waited for eager runtime registration in S05a; see S06 policy below. Other action
boundaries and future selective policy are separate slices.

Reader selection now uses this boundary before registry lookup and rechecks its
captured account/session/request. Feature readiness is not authorization or service
activation. No credentials, handler objects or promises enter public reader state.

S05b also adopts the same transitional boundary for account Edit/type selection and
Save preparation. Generic forms capture panel/draft/auth ownership; data operations
propagate readiness errors rather than displaying UI. No group omission or changes
to factory/schema/hook contracts are introduced; see [account structure](accounts-structure.md).

S05c adds readiness after callback binding validation and before provider handler
lookup/receipt consumption, plus before captured form reauthorization hooks. Both
use null eager-all readiness and original ownership guards; pending callbacks retain
their receipts on load failure. OAuth exchange/write recovery is unchanged.

S05d adds the transitional readiness boundary to editor picker population and queued/
direct mounting. Handler lookup follows readiness and captured session/account checks;
queued switching postpones source parking and pending-content changes until then.
Library waits reject superseded requests before mounting. Already-dispatched editor
internals retain their existing lifecycle; these checks do not cancel them.

S05e preserves the foundation/discovery/runtime handshake while tracking the original
account registry before the discovery read. A snapshot superseded by an intervening
account installation is not published when runtime readiness resolves. Other account
refreshes share the same guarded read/readiness/installation boundary. General account
loading caches only owned results and coalesces same-source reads. No feature groups
are omitted yet; see [account structure](accounts-structure.md) for recovery details.

## Current account-based selection (S06/S07)

Trusted group `accountType` metadata is opt-in and currently applies only to
Mastodon core/setup and Bluesky. Successful discovery passes private type IDs to startup;
guest is known empty, while failed/unreadable discovery remains unknown and eager.
`ensureGroups(null,current)` follows currently configured accounts, preserving
omission during normal reader/editor use. `ensureAccountTypes(types,current)` uses
captured/candidate types before registration-dependent actions and account install.
Validated OAuth callbacks explicitly request their provider before handler lookup.
Explicit group IDs remain supported; no imported string supplies script URLs.

Configured Mastodon loads the entire existing service, including setup, once.
Unconfigured Mastodon can load later through Add Account or validated callback.
Shared action dependencies remain eager in this pilot. Optional download failure
permits unrelated loaded groups to work; explicit retry skips accepted files. Unsafe
evaluation/timeout retains reload-required loader poisoning. Code is not unloaded.
Public progress total is the available manifest count; loaded is actual accepted
scripts and can be smaller at ready or grow after an explicit optional action.
No measured startup-time reduction is claimed; most groups still load eagerly.

S07 marks the existing five-file Bluesky group with the same policy. No extra runtime
boundary is needed: generic account setup requests Bluesky before schema lookup,
candidate reconciliation before install, and reader selection before registry dispatch.
Its whole service retains publishing/session helpers; publishing authenticates the
captured publishing account independently of reader globals. No OAuth flow is added.
Neither selected social type means 14 omitted source files, not removal of unrelated
features or a measured performance result.

S08a prepares service preference model/storage operations but does not add them to
the manifest or change startup selection. Preference restoration and enforcement
belong to later S08 children. Current runtime policy remains S07 until those land.

## Preference restoration (S08b)

The common foundation now has 15 scripts: service-preferences-state/workflow precede
account-state. Preferences are decoded from the same successful KV list as accounts;
the reserved system key is not an account. Missing metadata preserves legacy enabled
behaviour, while invalid/future/unreadable data yields account-view feedback and an
explicit failed policy. Common tools can finish loading, but unknown preference
policy does not load optional default service groups. Read retry can restore policy
without repeating scripts or writes. Early guest identity needs no foundation API.

Policy cache is original-user/store/token/mode/epoch/adapter scoped. Startup/default
and candidate-record selection respect its disabled flags; explicit schema/setup
management can load code separately. Live controls and complete disable dispatch
semantics are still later S08 children. No preferences are written on restoration.

## S08c2 Services settings checkpoint

Options -> Services exposes immediate-save Mastodon/Bluesky controls, using the
existing encrypted preference workflow, scoped cache and audited dispatch guards.
Configured enablement prepares code before saving; disabled accounts remain
manageable/exportable. Read/Post action choices omit disabled services. Private
pending/receipt recovery survives panel rebuilds; accepted refresh retry and uncertain
ciphertext verification never replay a write. Cache mutation generations/holds reject
old/intervening account-read policy publication. See service-preferences.md for recovery.
Two common runtime scripts bring the manifest to 379; foundation remains15. Default
profiles365/374/370/379 (neither/Mastodon/Bluesky/both), not transfer/time measurements.
217 focused Node tests pass; user settings fixture42 and normal-app reports pending.
S08c1b was user-confirmed (51 checks, normal CList works). S08d remains outstanding.

## S09a1 Discord account-based loading

Discord's nine-file group now uses the existing trusted accountType tag. The
shared loader/startup/readiness/account reconciliation algorithms handle omission,
first-account custom setup and captured reader dispatch without new service loading
scripts. No service-specific enablement algorithm or Discord switch was added;
full Discord bridge dispatch/disable enforcement is a separate S09a2 checkpoint.

379 total scripts/15 foundation remain. With no Mastodon/Bluesky/Discord accounts,
356 files are selected; those types add9/5/9 respectively (all379). Discord omission
is31,435 current source bytes, not measured transfer or startup time. Eight production
profile/order combinations and real late registration with network forbidden pass
in Node. 203 focused Node tests pass; new browser fixture28 and normal-app reports
are pending. Other account-based services remain eager until their separate audits.

## S09a1 completion - user confirmed 2026-12-07

User reported Discord loading fixture **PASS: 28 checks** and confirmed the
Discord reader opens. S09a1 is complete within 203 focused Node tests, the mocked
browser fixture and this normal-reader evidence. No additional normal-app, live
write/subscription/admin or timing result is inferred. Next: S09a2 audit Discord
bridge dispatch/lifetimes and reuse the central enable/disable controller before
exposing its Services switch. S09 as a whole remains active.

## Discord full enablement implementation (S09a2)

Discord now participates in the same shared audited-type list, encrypted settings,
core operation guards and generic picker/publication paths as Mastodon/Bluesky.
Service-specific additions are only transport assertions and captured setup/admin
controller lifetime hooks. Re-enabling creates fresh setup/admin owners; old requests
cannot revive. Accepted responses from already dispatched writes remain results.
No script unloading, remote credential revocation or automatic write replay.
207 focused Node tests pass; new enablement fixture20 and normal-app checks pending.
Manifest/profile counts are unchanged from S09a1. User now requests full service
implementation per pass, testing each before advancing to the next service.

## Blogger full integration (S09b; user checks pending)

Blogger now uses the existing accountType loading tag and audited-toggle list, so
Services controls, encrypted saves/recovery, account/action filtering and generic
publication lifetimes share the core algorithms. Existing accounts remain editable.
Minimal adapter assertions retain original ownership across Google library loading,
popup/token callbacks and POST preparation. Expired callbacks settle as failures;
accepted POST results survive later disablement. Tokens are transient, never stored.

The shared setup controller accepts optional serviceType capture, checks queued
ownership and exposes source validity. Blogger's factory uses that to reopen a
fresh setup lifetime after re-enable without reviving old controls. Other setup
regressions pass. No Google authorization occurs during setup or module registration.
379 scripts/foundation15 remain; four-service common profile353, with9/5/9/3 files
added for Mastodon/Bluesky/Discord/Blogger. Blogger source omission is11,260 bytes,
not measured transfer/time.254 focused Node tests pass; Blogger fixture36 and normal
CList reports pending. No real Google library/popup/API/post or cancellation claim.

## Blogger completion - user confirmed 2026-12-07

User reported Blogger fixture **PASS: 36 checks** and that it passes live CList
tests. S09b is complete within its 254 focused Node tests and these user reports.
No separate Google authorization or posting result is inferred. WordPress is next.


## WordPress full implementation (S09c; user validation pending)

WordPress now uses shared account-based loading, the Services toggle and core
operation guards. Its application-password authorization/setup capture the original
service lifetime across hashing, callbacks and navigation. Fresh setup can reopen
after re-enable without reviving old controls. Existing accounts stay editable.
There is no new WordPress.com OAuth integration or stored-account migration.

Publishing keeps original authorization across embedded media uploads and the final
post boundary. Disablement blocks later requests, not already-sent writes. Accepted
post URLs remain results. Known accepted media URLs remain on private errors with
visible Posts/Media review guidance when a later step fails; no automatic replay.

Shared callback pickup is still scheduled by eager Dropbox and can load an omitted
WordPress handler from a validated result. This provider scheduling must become
independent before Dropbox omission. Independent callback-page authorization is
not cancelled by main-app service flags.

379 total/foundation15 remain;347 common plus9/5/9/3/6 for the five optional service
groups. WordPress source omission22,101 bytes is not transfer/time measurement.
291 focused Node tests pass; new WordPress fixture38 and normal-app checks pending.

## WordPress completion - user confirmed 2026-12-07

User reported WordPress fixture **PASS: 38 checks** and that it passes CList tests.
S09c is complete within 291 focused Node tests and those user reports. No separate
real authorization, media upload or publication result is inferred. Dropbox follows.


## Dropbox full implementation (S09d; user validation pending)

Dropbox uses shared account-based loading, audited Services controls and operation
guards. Its captured session extends existing Save/Load/refresh/continuation/overwrite
assertions with the original service lifetime. Direct API boundaries fail before
transport when disabled. Already accepted upload receipts survive, while old pending
preparation/retries cannot resume after re-enable. Existing definite401-only refresh
and no uncertain-upload replay rules remain intact.

Common OAuthClient now schedules callback pickup independently of provider modules.
No account/provider is needed to start validated pickup; omitted providers are loaded
through trusted readiness before handler lookup. This supersedes earlier dependence
on eager Dropbox registration. Standalone callback-page exchanges remain independent.

findAccountByType excludes disabled audited services unless includeDisabled is
explicitly requested for management. Save/Load and collection export choices share
that logic. Settings refresh only visible ready Save/source lists, preserving busy
operations, completed keep-open forms/receipts, drafts and other loader phases.

379 scripts/foundation15 remain;337 common, adding9/5/9/3/6/10 for the six optional
types. Counts are source selection, not timing/transfer evidence.369 focused Node
tests pass; Dropbox fixture40 and normal-app reports pending. No live file/API or
authorization test is claimed.

## LocalRSS selective loading checkpoint (2026-12-07)

Personal LOCALRSS joins the shared service-preference list and thirteen-file optional
manifest group. PublicFeed remains independent: both use policy-neutral
`localrss_shared.js` for auth headers, without loading personal LocalRSS modules.
Shared core filtering/guards control availability; service code captures those guards
for local/hosted resolution, rows, Options, OPML and shared collection operations.
Disabled personal subscriptions are omitted from collection choices; existing account
management remains available. Public metadata requests remain independent.

Accepted OPML/database and partial membership receipts stay private to operations;
expired operations cannot reconcile into replacement UI or automatically replay writes.
No stored account shape changes. This does not cancel already dispatched requests.
Manifest380/foundation15, common325; all128 seven-service profile/order combinations
pass Node. See [testing](testing.md) for separate automated and pending user evidence.

## Etherpad account and guest loading (2026-12-07)

A common lightweight `etherpad_entry.js` uses the shared startup `ensureGroups` loader
for explicit guest/editor requests. The eight-file Etherpad group is account-aware;
absent/disabled accounts do not request it during startup. Explicit guest links can
still request that code, including while account access is disabled. Loaded code is
not unloaded. Core Services controls/filtering and private original connection guards
authorize account use; pre-dispatch account APIs reject disabled access. Guest relay
read/write remains a distinct explicitly selected path. Disabling account access does
not revoke a guest connection or cancel an already dispatched write or iframe.

Capture session/editor/link intent before delayed loading; old links cannot replace
newer selections. Accepted creation receipts remain accepted before later ownership
checks, preventing welcome-seed replay. Private owner.serviceUse is not serialized or
added to presentation/account records. See testing instructions for443 focused Node
tests and the pending31-check user fixture; live iframe/relay/synchronization remains
separate evidence. Current manifest381/foundation15/common318, with256 profiles checked.

## gRSShopper selective loading and policy (2026-12-07)

The two-file gRSShopper group uses trusted accountType metadata and the shared
Services list/controller, enabled-account filtering and access generations. No
service-specific toggle or loader. New Account/Post/editor choices follow shared
policy; account records stay manageable. Annotation Send also uses shared filtering.

Raw Save Post, Upload From URL and Upload For Post enforce policy before transport;
file preparation reasserts its original guard after reading and before dispatch.
Optional caller `assertCurrent` guards cross asynchronous file preparation. Editor
Publish captures the rendered control's service lifetime; accepted post receipts
precede reconciliation. Convergent annotation operations retain their original
service capture across targets, keeping already accepted results while stopping
later writes. Generic upload panes capture the original account/policy and suppress
expired completion effects. No dispatched HTTP write is cancelled or auto-replayed.

Private WeakMap upload receipts retain accepted/uncertain selections and prevent
repeating the same retired pending selection; stale results do not clear a newer
selection or mutate another draft. No persisted account/reference/publication shape
changes, durable recovery or remote concurrency guarantee. Live editor and service
behavior remains separate from mocked Node/browser fixtures; see testing documents.

## Hypothesis optional service and discovered reads (2026-12-07)

The existing two-file Hypothesis group is account-aware and uses the shared Services
policy/controller. Unconfigured/disabled startup omits it. Followed identities can
supply transient Hypothesis pseudo-accounts without a saved account; explicit annotation
reads/count checks use `ensureAnnotationReadService` and the existing startup loader
for that independent reason. It captures original service/session/caller ownership,
checks before/after loading and rejects disabled/expired reads. No new loader/cache.

Combined annotation-source choices filter configured and discovered Hypothesis sources
through shared policy; native sources remain available. Raw profile, own/followed-user
DID discovery, search/feed/count and Create boundaries capture policy before requests.
Read inputs/credentials are detached before awaits, with original lifetime checks before
new requests and before returning data. Expiry propagates to existing callers; accepted
Create results retain private permissions and receipts without a post-write rejection.
The existing convergent annotation workflow retains its original service guard across
targets, preserving accepted targets and stopping later writes.

Shared native/identity discovery remains independent of Hypothesis's runtime module;
no dispatched request is cancelled. No stored account/reference/publication shape change,
new reader registry handler, automatic write retry, live authentication or performance
guarantee. Current manifest381/foundation15/common314,1024 profile combinations checked.
See testing documents for541 focused Node tests and pending38-check user fixture.

## AI loading and permission-based capabilities (2026-12-07)

The common `ai-entry` group retains chatgpt.js schema, loader metadata and lazy entry
functions. Four template request/form/view modules are account-aware in ai-assistant;
configured AI accounts load them at startup, while explicit generation can load them
through shared ensureGroups even when a legacy permission-bearing account has another
type. No parallel script loader. The explicit entry captures its original source/
service lifetime before loading; template generation/form ownership also carries it.

Core AI Services policy blocks template, summary and translation requests. Permission
letters g/z/t retain their separate selection meanings; disabled audited account types
are excluded from shared permission lookup. Existing account/flag defaults are retained;
loading code does not send content. All requests require their existing invocation.
Summary/translation modules remain common because reader controls depend on their
entry functions and permission-bearing accounts need not have type AI. Their later
code-omission boundary belongs to S10, not a misleading account-only group tag.

Original service guards stop template continuations, summary delivery and translation
follow-up requests after disable/re-enable; old form/output callbacks do not revive.
The translation preference is independent and retained. Already dispatched requests
may still complete/bill remotely; no automatic replay/cancellation claim. No account
shape, credential storage format, AI prompt/model or persisted preference migration.
Manifest381/foundation15/common310;2048 profiles checked. See testing for591 focused
Node results and pending28-check browser fixture; no live provider calls performed.

## Independent bin groups and JSONBin policy (2026-12-07)

Former bins group is split into jsonbin/gist/zero-bin/clistbin, each retaining its
existing storage-account-data prerequisite and script order. Only jsonbin currently
has accountType metadata; other providers remain eager until individually audited.
JSONBin uses the shared Services switch, account filtering and access generations.
Direct create/update/delete assert policy before HTTP; accepted results are not
rejected solely because policy changes after dispatch.

Collection workflows now apply their existing original captureService guards to bin
adapters as well as social publishers before writes after flattening. Standalone page
controller captures the original destination policy before asynchronous content/key/
choice stages and supplies it to the DOM-free workflow through optional captureService.
CListWebPageDependencies documents that transient dependency; no stored data changes.
Accepted publication and metadata failure remain separate outcomes.

My Pages deletion captures the original service lifetime before target validation and
asserts it before remote deletion. Definite rejections do not set uncertain-write locks.
Accepted-delete metadata-only recovery remains possible without repeating remote delete.
Saved public URL reads/listing remain independent; disabling credentialed service use
does not erase existing pages/accounts. No dispatched HTTP cancellation or automatic
write retry. Manifest381/foundation15/common309;4096 profiles checked. See testing for
679 focused Node results and pending24-check user fixture, not live-service evidence.

## Gist optional service checkpoint (2026-12-07)

Gist's one-file group now uses accountType metadata, the shared Services switch,
enabled-account filtering and original service guards already used by bin workflows.
No Gist-specific switch/loader. Create/update/delete capture policy before HTTP and
snapshot account credentials. Update reasserts the original capture after reading the
existing filename and before PATCH; disabling/re-enabling cannot revive that lookup.
Accepted writes return their existing URL/results without post-write policy rejection.
Public visibility, first existing filename behavior, MIME/slug handling, raw URL/HTML
fallback and adapter signatures are preserved. No automatic retry or remote-write
cancellation. Existing saved public URL reads remain independent of credentialed API
operations. No persisted account/page data changes. Current381/foundation15/common308,
8192 profiles checked; see testing documents for691 focused Node tests and pending
30-check user fixture.0x0 and CListBin retain their existing eager behavior until
individually migrated in later children.

## 0x0 optional upload service (2026-12-07)

The one-file zero-bin group uses accountType0x0 with the shared Services switch,
enabled-account filtering and bin publication guards. Disabled direct operations
reject before network or multipart preparation. Anonymous uploads retain the existing
endpoint, Blob/FormData filename/MIME/body, trimmed returned URL and service identity;
no account credentials are sent. Accepted uploads remain accepted after policy expiry.
Update/delete remain unsupported; their definite:true errors keep My Pages from
misclassifying a no-request failure as uncertain deletion or dropping metadata.
Shared collection/page captures stop retired pre-write preparation. Existing saved
public URL reads remain independent. No automatic retries, persisted data changes
or cancellation of dispatched uploads. Current381/foundation15/common307 and16384
profiles checked; see testing for702 focused Node results and pending27-check fixture.
CListBin remains unchanged at runtime until S09f5d.

## CListBin default metadata and optional transport (2026-12-07)

CListBin's one-file group is account-aware and uses the shared Services policy,
filtering and original bin-workflow guards. Its default account descriptor factory
moves to common post-login.js: login can prepare existing default record metadata
before optional adapter evaluation. The descriptor shape and add-if-absent setup
protocol remain unchanged; preparing metadata does not contact a CListBin endpoint.

Raw create/update/delete assert policy before HTTP and retain accepted results.
Local-entry publishing captures its original CListBin lifetime before asynchronous
account/key/blob reads and passes it into the shared page workflow. Catalogue fallback
selection respects disabled CListBin policy, and collection completion carries its
original catalogue guard instead of adopting a re-enabled session later.

CListBin catalogue transport and private last-operation receipt move from collections.js
into clistbin.js; the group explicitly depends on collections for shared OPML/AP
serializers. Capture original policy/account before reads, assert between OPML,
ActivityPub and encrypted metadata writes, retain accepted per-resource results before
later checks, and attach catalogReceipt on errors. This is a transient last-operation
receipt, not durable recovery or cancellation of already dispatched writes. Existing
catalogue concurrency/remote comparison behavior is unchanged; no automatic retry added.
Saved public URL listing/reads and accepted-delete metadata-only recovery remain
independent of new credentialed writes. No persisted shape changes. All bin providers
now have independent account-aware groups. Current381/foundation15/common306;
32768 profiles checked. See testing for separate Node/user/live evidence.

## Captured relay discovery and cache (2026-12-07)

proxypAccessKeyHeader(relay = defaults.PROXYP) now accepts an explicit captured URL.
Public-key promises are cached by normalized discovery URL, including relay path/query;
trailing path slashes, hostname case and default port normalize through URL. Concurrent
same-endpoint callers share discovery, while late results remain isolated from other
endpoints. Each caller receives a fresh header object. Invalid/credential-bearing/non-
HTTP URLs return the existing optional no-key fallback without network. HTTP/network/
malformed discovery retains a page-session no-key result; no automatic retry introduced.
The key is deliberately public, not a secret credential.

Calendar passes its captured proxy to discovery and retains existing account/session/
endpoint ownership checks. From URL captures its proxy and issuer before preparing
headers, passes that proxy into discovery, checks current source before relay dispatch,
and uses the same captured destination. Existing Bearer/public-header composition and
UI error handling remain. Shared collection loading explicitly requires oauth-shared;
no service-specific transport selector or new Proxyp policy was added. OASIS/Etherpad
fixed relay paths and Proxyp account metadata remain unchanged. No persistent account
shape/storage key change, live relay guarantee or cancellation of dispatched requests.

## FS02 — shell-first styles (2026-12-13)

Initial page now blocks on css/shell.css only (15945 raw bytes, previously59666).
Five full stylesheets, including icons, load after the shell paint opportunity and
before feature scripts; failed downloads use existing visible Retry. Successful
styles remain installed on retry. Three pane controls use inline SVG.

Canonical full styles remain unchanged for standalone compatibility and final
cascade. Shell rules are a generated subset, intentionally repeated in the full
stylesheet. Run node tools/build-shell-css.cjs after relevant CSS edits; generator
uses the existing Slides PostCSS development dependency. A drift test enforces it.
This reduces render-blocking CSS, not total CSS/JS volume; no speedup measured yet.
Session ordering and early pane handlers are subsequent stages.

53 focused Node checks pass: startup/core/foundation/recovery/panes/assets/styles/
inventory. Evidence: outputs/fast-startup-fs02-validation.txt. No agent browser run.
User gate pending:
https://localhost:51888/tests/startup-shell-styles.browser.html?v=2026-12-13.1
Click Run checks; expected PASS:28 checks (static geometry/theme/icon comparison;
no application JS/service integration). Normal app: reload, check light/dark and
narrow/wide pane controls, welcome scrolling, Login, and Collab/Slides/LaTeX styles.
Optionally rerun startup-baseline.browser.html under comparable cache conditions.
Local desktop timing is not mobile/5G evidence.

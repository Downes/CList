# Startup sequence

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

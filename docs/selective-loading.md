# Account-aware JavaScript loading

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

## Closing inventory and validation (2026-12-10)

Final remaining translation/Event omissions use existing loader and shared policy.
17 demand groups defer96 of389 feature scripts; automatic common206 and all-configured
293. Shared common roots are intentional baseline, audited in
docs/ai/selective-loading-closeout.md. No measured latency claim. Final Node/combined
user browser results are recorded in docs/testing.md; implementation complete,
Node suite PASS:2103/2103; user confirmed combined browser14 fixtures and all normal CList checks. Deferred service issues remain in roadmap.md.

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
See the [original policy audit](ai/annotate-service-policy-audit.md) for the consumer map.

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

## Current work: S08b preference restoration (2026-12-06)

Complete within recorded scope: 376 focused Node tests pass; user reported `.10`
fixture **PASS: 44 checks** and a successful normal CList test. Preferences restore with the existing account KV read, remain separate
from account rows, and govern startup/default/candidate loading. Unknown/failed
preference policy never means default enabled. Explicit management can load code;
live controls and complete enforcement remain S08c/d. The added common scripts
bring the manifest to 377/15 foundation; legacy enabled profiles select 363/372/
368/377 for neither/Mastodon/Bluesky/both. Earlier checkpoints retain historical counts.


## Current work: S08a preference groundwork (2026-12-06)

Model/encrypted-storage helpers are complete within recorded scope: 54 focused Node
tests pass; user reported `.9` fixture **PASS: 32 checks**. No runtime controls, activation
changes or extra application scripts yet. S07 remains the implemented startup
policy. See [service preferences](service-preferences.md) and the
[S08 map](ai/selective-loading-plan.md#s08-incremental-map) for the staged integration.


## Current checkpoint: S07 Bluesky pilot (2026-12-06)

Complete within recorded scope. Bluesky's five files now use the existing
account-type policy independently of Mastodon's nine. Startup script counts are 361
for neither social type, 370 Mastodon only, 366 Bluesky only and 375 both/unknown.
No-social omission totals 14 files/68,872 source bytes; no measured transfer/time
claim. Other groups remain eager. 281 focused Node tests pass; user reported `.8`
fixture **PASS: 35 checks** and normal CList OK. No separate live-write or timing
evidence. See
[current tests](testing.md) and [progress map](ai/selective-loading-plan.md). Older
checkpoint counts below describe their original stage, not the current profile matrix.


## S06 Mastodon pilot (2026-12-06)

Complete within recorded scope. Known guest/non-Mastodon startup omits
nine Mastodon core/setup files (35,988 source bytes), selecting 366 of 375 files.
Configured Mastodon or failed/unknown discovery preserves all 375. Explicit Add/
Edit/Save, candidate reconciliation, reader and validated OAuth callbacks can load
the service later through the shared load-once queue. Other services remain eager.
245 focused Node tests pass; user reported `.7` fixture **PASS: 25 checks** and
normal CList Mastodon tests pass. No separately measured browser transport,
live OAuth/write or speed measurement claim. The older checkpoints/audit below keep
their historical scope. See [current tests](testing.md) and [progress map](ai/selective-loading-plan.md).


## S03 checkpoint — 2026-12-05

**Status:** S03 complete within recorded Node, user browser-fixture and normal-app scope.
The manifest now defines 56 contiguous groups and their explicit prerequisites.
All 375 existing feature URLs/versions and their eager-all order are retained.
Two small core helpers precede the startup coordinator: `feature-plan.js` owns
DOM-free validation/resolution, and `feature-loader.js` owns serialized pending/
accepted script work through the existing DOM transport. Existing feature/session
readiness, service registries and account permissions remain unchanged.

Missing/cyclic/duplicate groups and conflicting script URLs fail before delivery.
Identical pending selections share a promise; overlapping groups serialize and
reuse accepted files. Download retry does not replay successful files. Evaluation
failure or timeout blocks queued and subsequent loading until reload. Configuration
parse/plan errors reach the startup failure view after the shell paints. These
groups are conservative initial boundaries, not a claim that any subset is ready
to run every service action; S04/S05 and subsequent pilots refine that contract.

Validation: 40 focused group/startup/session/recovery tests and 95 affected account,
OAuth, editor, tags and external-library tests pass (135 distinct Node tests; not
the full suite). The shared fixture contributes 31 assertions with delivery mocked;
the browser adds three assertions loading two harmless local classic scripts through
the real DOM transport. User reported **PASS: 34 checks** at `.1` on 2026-12-05.
User confirmed normal startup completes and account/reader/editor choices remain
available, and subsequently confirmed an existing reader opens. The specified S03
normal-app checks pass; this does not establish live-write or other-browser results.

Open [S03 browser fixture](https://localhost:51888/tests/feature-groups.browser.html?v=2026-12-05.1)
on the running local CList server; expect **PASS: 34 checks**. Use the actual launcher
origin if overridden or using HTTP. Then reload normal CList and confirm the shell
and Loading tools complete, the usual account/reader/editor choices remain, and one
existing reader opens. Report fixture and normal-app outcomes separately. No new
authorization/publication or deliberate remote write is required.

## S02 checkpoint — 2026-12-05

**Status:** catalogue recognition validated within recorded Node, user browser fixture and normal-app scope.
`js/core/service-catalog.js` now provides trusted type/label/icon metadata for all 20
existing account types. It has no DOM, network, persistence or service-init effects.
`loadAccountRecords()` recognizes types through it even without their schemas.
Unknown/non-account records remain excluded without storage changes; corrupt
diagnostics, session guards and normalization/extensions are preserved. Missing
catalogue infrastructure fails before the account read, not as corrupt ciphertext.

Forms/hooks and runtime registries still belong to their existing modules; account
choices remain unchanged. Custom integrations must explicitly register catalogue
metadata as well as schemas; see [integration guidance](adding-a-service.md).
This is recognition metadata only: capability/dependency groups, readiness changes
and enablement policy remain later slices. All original 374 feature scripts still
load eagerly in their original relative order, preceded by the catalogue (375 total).
The S01 snapshot below is historical and has not been overwritten.

Validation: focused 81 and additional affected 624 Node tests passed (705 distinct
tests, no failures/skips), using synthetic account/storage/crypto/script/session
effects. A further 17 overlapping catalogue/startup checks passed after final
test/type/format edits. This is not the full Node suite or real browser/service proof.
The affected setup/OAuth/LocalRSS browser pages now include their catalogue
prerequisite; prior PASS reports do not cover this change.

User browser result (2026-12-05): **PASS: 19 checks** for
`tests/service-catalog.browser.html?v=2026-12-05.1`. The fixture uses mocked
storage/crypto/session and does not establish full application integration.
User subsequently confirmed that the saved account list, Add Account choices, an
existing account's edit form without saving, and reader/editor choices all pass.
This does not establish live publication, authorization, write durability or timing.
S02 is complete within the recorded scope.

## S01 checkpoint — 2026-12-05

**Status:** dependency/category inventory complete; selective loading is not implemented.
At this checkpoint application files and loading behaviour were unchanged. Follow the
[AI progress map](ai/selective-loading-plan.md) for incremental implementation.
The [complete script snapshot](ai/selective-loading-inventory.md) assigns all 374
feature scripts to 52 candidate audit buckets and records order, URLs and file sizes.
Buckets are provisional responsibilities, not executable groups or a proven minimal
dependency graph. Revisit boundaries in the relevant slice rather than moving files
solely by prefix. This is a source audit, not an exhaustive computed call graph.

## Baseline

| Measurement | S01 source result | Scope |
|---|---:|---|
| Feature manifest entries / unique paths | 374 / 374 | Every referenced file exists; no duplicate paths. |
| Feature source bytes | 1,818,688 | File sizes on disk, query strings excluded for lookup. |
| Active external script tags | 15 | Includes runtime config, defaults, recovery, coordinator and eleven shell modules. |
| Those external scripts' source bytes | 175,853 | Separate from the feature manifest. |
| Actual browser requests/transfers/timings | Not measured | No browser operated; cache/compression/network effects untested. |

The manifest is currently loaded sequentially after shell/session controls paint.
Therefore 374 feature script resources are expected on an uncached successful run;
this is inferred from the loader, not a captured network count. Source bytes exclude
inline scripts, styles/fonts, dynamic vendor/editor bundles, service/API traffic and
all caching effects. Do not describe them as actual downloaded bytes or a performance
improvement. The snapshot records code HEAD and an ordered-manifest fingerprint.

### Comparable browser baseline protocol

The user runs these checks unless explicitly delegated. Use the same deployment,
browser/version, device and throttling settings before/after a slice. Record the
application revision and enabled account types, without credentials or private URLs.

1. Measure guest; logged-in Local with no social accounts; Bluesky-only; Mastodon-only;
   and both types. Note other seeded accounts, which legitimately affect requirements.
2. Capture one cold-cache and one warm-cache load per scenario; repeat timing samples
   consistently (for example three) before making timing comparisons. Record cache
   mode, extensions, account-store mode and any failures.
3. In Network, separate initial script tags, manifest resources, dynamic editor/vendor
   scripts and API requests. Record counts, transferred bytes, resource sizes and
   cache hits separately. Verify absent service URLs directly rather than relying
   on overall totals.
4. Use existing `clist:shellReady` / `clist:featuresReady` performance marks and
   session-stage timings. Record shell responsiveness and time to the selected
   reader being usable separately; a mark for registration is not proof a feed works.
   If later readiness semantics change, retain comparable definitions or label the
   discontinuity. Do not add temporary instrumentation just to manufacture a result.
5. Record actual errors, chosen feature interactions and pending integration checks.
   Protect account/session data in any shared network capture.

S01 has no current browser timing baseline, regression-suite run or live-service
result. Existing historical test reports do not establish this checkpoint's behaviour.

## Candidate boundaries and load reasons

Account-independent does not mean always eager. S02–S04 must determine the smallest
foundation needed for account recognition and basic interaction; heavier controls
can be deferred behind catalogue-backed choices.

| Family / snapshot buckets | Required by | Boundary notes |
|---|---|---|
| Existing shell and storage/account data | Session/layout, catalogue and captured account discovery | Keep shell-first rendering; storage adapters and crypto must exist before their operations, without requiring all services. |
| Account management/setup, auth/onboarding, OAuth | Login, Add/Edit/Save, callback and accepted-account refresh | Recognize types before loading forms. Preserve prepare-save hooks and first-account callbacks. Onboarding seeds public feeds/Collab/Annotate/CListBin through existing controllers; these are explicit dependencies, not inert metadata. |
| Personal options, admin, password confirmation, identity, migration, following | Explicit tools; some shared identity/auth actions | Do not classify whole files as startup requirements simply because they mention accounts. Preserve exported compatibility functions and captured sessions. |
| Reader/Find/editor/menu/navigation/reference frameworks | Common interaction and catalogue-backed choices | Runtime registries currently enumerate only loaded implementations; descriptors must keep unloaded choices visible. Keep representations/parsers independent where necessary. |
| Mastodon, Bluesky, Discord | Enabled type; explicit setup/edit/callback/action | Whole-service pilot groups first; read/write permissions are not separable file boundaries. |
| LocalRSS, PublicFeed, OPML | Personal feeds, guest public feeds, collection discovery/editing | LocalRSS and public-feed collection editing share functionality. Public feeds have guest paths; `LOCALRSS_FEED` is a row-rendering key, not an account type. |
| Search providers, video sources | Explicit Find/resource actions and applicable credentials | Reader registry entries need not have account schemas. Google locates credentials by account title; OASIS has an accountless visibility declaration but authenticated proxy use. Audit these before adopting uniform policy. |
| WordPress, Blogger, bins, Dropbox, Hypothes.is, gRSShopper | Enabled type; chosen publication/save/load/setup | Preserve separate bin dispatch and annotation publication. Dropbox loads files as well as saving them despite its `b` default. |
| HTML, Etherpad, Collab, LaTeX, Slides, annotation editor | Selected editor, native resource, guest/active editor, approved invite/link | Many editors need no saved account; Collab/LaTeX can use a default server for logged-in users. Etherpad retains active guest pads. Code loading must not mount or replace drafts. |
| Local pages/files, collections, calendar/events, tags | Explicit local/shared workflows, supported account and content actions | Recognition/parsing must not silently downgrade a file when an editor is unloaded. Calendar subscriptions have a schema but no ordinary reader registration. |
| AI assistant, summarization, translation | Explicit role/preference; shared compatibility calls | `AI` type does not imply all roles enabled. Social rendering needs translation pass-through even when translation is off. |
| Chat, editor-sharing, webmention | Explicit chat/share/selected publication action | Keep approved-link/share dispatch discoverable. Avoid coupling whole Chat and Collab groups through optional mutual actions. |
| External library factories | Actual TinyMCE, PeerJS or Google authorization demand | Existing factories download nothing merely by registering. Collab/LaTeX/Slides also import editor bundles at action time. Preserve these lazy boundaries. |

## Dependency and registration findings

Separate **evaluation prerequisites** (needed to execute/register a script),
**action prerequisites** (needed when an action runs), and **optional calls** (feature
may be absent). A global name inside an uncalled function is not automatically a
startup dependency. Conversely, a function value evaluated while constructing a
handler, a top-level controller call or installed event listener is an immediate
dependency/effect. The full manifest's order currently conceals these differences.

| Finding | Evidence / migration consequence |
|---|---|
| Account discovery/readiness dependency loop | `app-startup.js` resolves feature readiness after the full manifest; `session-lifecycle.js` waits on it before `loadAccountRecords`; `account-state.js` recognizes accounts via `CList.schemas`. Service modules register those schemas. Catalogue recognition must break this loop before selective omission. |
| OAuth provider evaluation | Mastodon, Dropbox and WordPress register callbacks during evaluation. `oauth-client.js` schedules pickup through `afterFeatures`. The first account may not yet exist; load the provider from validated pending flow data and preserve one-shot exchange/save ownership. |
| Social read → publish/session | Mastodon row compose uses `publishMastodonStatus`; Bluesky reader creates sessions and posts using publisher helpers. Keep these dependencies in the pilot groups. |
| Social read → translation | Both normalizers call `processTranslationWithTimeout`. `translate.js` currently constructs its controller/view and reads preferences at evaluation. Retain a lightweight pass-through boundary or explicitly required shared implementation; do not eagerly enable external AI. |
| LocalRSS ↔ public-feed editing | LocalRSS's edit/save capability calls helpers in `public-feed-editor.js`, which uses LocalRSS/collection functionality. This is a functional cluster, not proof of an unavoidable evaluation cycle. |
| Annotation/provider publication | `annotation-publishing.js` invokes Hypothesis operations; annotation batch checking can invoke Hypothesis, and gRSShopper publishes through shared annotation operations. Provider names/filename prefixes alone cannot define the graph. |
| Optional annotation hook | Shared UI calls `window.checkAnnotationsBatch?.()` after rendering. Preserve an optional hook instead of pulling all annotations into every reader; its discovery/network policy is separate from code availability. |
| Collab link interception | `collab.js` installs a document click listener for integrated share links during evaluation. A small approved-link dispatcher must eventually ensure required code before forwarding a captured link. |
| Chat ↔ Collab | Chat opens/promotes Collab resources; Collab sends Chat invites. These action-time edges should not become unconditional dependencies of both complete groups. |
| Native recognition ↔ editor/collection loading | `file-recognition.js` recognizes native representations, but collection recognition currently depends on `_collectionShape`; `editor-load.js` enumerates loaded editor handlers. Keep parser/representation metadata available before deferred runtime selection. |
| Collections registration | `collection-editor.js` immediately reads `collectionFormats` when constructing its handler. Preserve that evaluation order. Collection opening and file/editor choices also form an action-time relationship cluster. |
| Annotation editor shared helper | It calls `pushAndDisplayReference` from `tinymce.js`. This is a reference-helper dependency, not a reason to mount the HTML editor or download TinyMCE in advance. |
| Editor sharing effects | `editor-sharing.js` installs a MutationObserver and immediately refreshes its button; sharing actions reach shared Collab/composer code. Preserve button availability without forcing a full Collab mount. |
| Deferred startup callbacks | `interface.js` navigation, `editors.js` indicator, `tags.js` refresh and OAuth pickup use `afterFeatures`. Assign each a genuine readiness condition; tags refresh can perform account data work. |
| Recovery/session listeners | Recovery installs a timer during shell execution; kvstore installs history routing; session lifecycle installs a storage listener. Maintain these owners; do not reinstall them on every group request. |

No unavoidable evaluation cycle among optional groups was established in this scoped
audit. This does not prove a complete acyclic graph. Before S03/S06, verify direct
registration values and dependency closure for the specific group, including failure
partway through evaluation. Never claim that all existing modules are side-effect-free.

Primary source anchors: [startup](../js/core/app-startup.js),
[session restoration](../js/accounts/session-lifecycle.js), [account data](../js/accounts/account-state.js),
[OAuth](../js/accounts/oauth-client.js), [Mastodon](../js/services/mastodon/mastodon.js), [Bluesky](../js/services/bluesky/bluesky_reader.js),
[translation](../js/ai/translate.js), [Collab](../js/services/collab/collab.js),
[file recognition](../js/files/file-recognition.js), [editor loading](../js/editors/editor-load.js)
and [editor sharing](../js/editors/editor-sharing.js).

## Action entry points requiring an owned load boundary

| Entry | Current owner | Required preservation |
|---|---|---|
| Restore/login/store switch | Session lifecycle; auth/post-login | Captured key/store/session; recognize accounts before runtime availability; expired completions cannot install accounts. |
| Add/edit/account save | `account-panel.js`, `account-form.js`, `account-state.js` | Load custom flow/schema/decorators/reauthorization/prepare-save hooks before use. Keep all supported types selectable. |
| Account refresh/delete/import | Account panel, post-login, OAuth account install, account transfer | One reconciliation boundary for every accepted snapshot. Module/UI failure must not replay accepted imports, account writes or registrations. |
| OAuth return | Callback controller/client and provider registrations | Trusted flow/provider resolution without an existing account; no arbitrary script URL from callback data; preserve single exchange and receipts. |
| Read/Find | `switchReaderAccount`, Find selection and request context | Ensure runtime before using handler, then recheck original account/session/query/selection; keep earlier-page row rules. |
| Editor/file/native open | Editor switch/load/controls and recognizer | Descriptor-backed choices; serialize mounts, preserve drafts and recognize content before deciding runtime. |
| Save/load/Post/page/collection publication | Existing controllers and registries | Ensure chosen dependency before capture/dispatch at its owned boundary; preserve original targets, pending locks and accepted/uncertain results. |
| Guest/public feed, calendar, local collection | Guest Read, PublicFeed, calendar and collection controllers | Their own requirements may differ from account presence; do not silently require a new account. |
| Chat/invite/link/share | Existing Chat bridge, Collab opening and editor sharing | Explicit load reasons, target validation, current source guards; never create connections just by loading metadata. |

## Service-category audit

The [planned-services list](planned-services.md) retains the existing letters.
No new letters or changed meanings were approved or implemented in S01. Letters
describe user-facing roles, not complete dependency groups or runtime authorization.

| Reviewed defaults / roles | Observation |
|---|---|
| Mastodon, Bluesky, Discord, Hypothesis, gRSShopper | Schema defaults `rw`; these defaults do not prove every conventional reader action exists. |
| LOCALRSS, PublicFeed, Calendar | `r`; Calendar uses its own browser, not ordinary reader dispatch. |
| WordPress, Blogger | `w`. |
| JSONBin, Gist, 0x0, CListBin, Dropbox | `b`; Dropbox also exposes file loading. |
| Etherpad, Collab | `e`; some editors have no separate account type. |
| AI | Default permissions empty; `g` is a field placeholder. Assistant/translation/summary roles use `g`, `t`, `z` respectively; do not enable all from the type. |
| Proxyp | Defaults `p`; existing documentation instead describes `p` as a credential-store role, and `hasPostAccount` accepts `p` alongside `w`. This is unresolved historical overlap. |
| Legacy `s` | Not the current feed-collection mechanism. |

The integration guide's permissions table omits `b`, although the account guide
includes it. Search, annotations, subscriptions and accountless editors need explicit
capability metadata beyond the letter string. Reader registry keys must not be
used as the account allowlist (`LOCALRSS_FEED` and search providers are counterexamples).
Before assigning an ambiguous category to a new service, obtain the user's decision;
do not silently redefine existing flags. Substack's `rw` request is confirmed in the
planning list, but its publishing transport remains unverified and out of S01 scope.

## MVC and next slice

Catalogue/type recognition and dependency resolution belong to model/domain code;
script delivery belongs to transport. Controllers own captured startup/action
lifetimes and dispatch. Views own choices, progress/errors and interaction. Keep
credential data private and reuse existing state/registries. A loader failure after
an accepted write must lead to read/refresh recovery, never write replay.

**S02:** introduce catalogue-based account recognition while retaining current eager
loading. Preserve known account normalization, non-account exclusion, corrupt-record
handling, unknown stored data and service extension fields. Resolve supported-type
metadata independently of execution; do not implement selective omission yet.

Relevant existing tests for that slice include `account-state.test.cjs`,
`account-panel.test.cjs`, `app-startup.test.cjs`, `app-startup-core.test.cjs`,
`session-lifecycle.test.cjs`, `startup-assets.test.cjs` and affected OAuth/setup tests.
Inspect assertions and select checks based on actual changes; this list is not a
claim they were run. Add behavioural coverage for catalogue recognition rather than
tests mirroring a hardcoded list. User-run browser and normal-app checks remain
separate from mocked Node evidence, under the [testing protocols](ai/testing.md).

## S04 checkpoint — 2026-12-06

Implemented foundation-first account discovery with eager-all runtime loading.
The first five groups/13 scripts preserve order and include transitional helpers;
this is not a measured minimum. Account snapshots remain private until all service
registrations complete and session ownership/expiry passes again. Discovery
settlement also handles guest/error/cancelled paths; the latest superseding restore
must finish before unlock. All 375 feature scripts remain in the same order.

129 distinct affected Node tests passed, including a strengthened production bridge
check. The new foundation fixture expects 36 mocked checks; user browser and
normal-app reports remain pending in [testing guide](testing.md). No startup timing,
transfer reduction, real crypto/storage or live-service claim. Next: obtain those
reports before S05 guarded action boundaries.

S04 user completion report (2026-12-06): fixture **PASS: 36 checks**; startup
finished after a delay; choices are available and an existing reader opens.
S04 complete within this scope. Separate guest/store-mode comparisons and live
writes remain unverified. S05 is split into named incremental children in the
[progress map](ai/selective-loading-plan.md#s05-incremental-map), starting with
shared guarded group readiness and reader dispatch.

## S08c1b dispatch enforcement checkpoint

Mastodon/Bluesky service guards now cover direct transport and publication/auth
preparation. Ordinary publication captures before editor export; collection
publication before encryption-key/choice/flattening waits. Workflows retain
per-type guards across earlier destinations and pass caller assertions into social
adapters. Reader lookup chains, Bluesky authentication and legacy form preparation
cannot revive after disable/re-enable. OAuth login captures before session hashing;
validated callback pickup captures before hashing/loading/one-shot consumption and
retains ownership for later credential-save preparation. Views retain feedback;
service adapters return results or propagate failures. Accepted content POST receipts
survive later disablement. No automatic retries or post-write cancellation claims.

The independent callback.html token exchange is not governed by restored main-app
preferences; pickup/account preparation is guarded, with no remote revocation claim.
Existing accounts remain manageable and no live switches are exposed yet. Only the
audited social types participate; other integrations retain their current contract.
211 focused Node tests pass; service-dispatch fixture expects 51 mocked checks.
Browser and normal-app reports pending. S08c1a is user-confirmed (32 checks, normal
CList functions OK). Next: S08c2 controls and explicit save/recovery after validation.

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

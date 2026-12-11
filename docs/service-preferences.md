# Service-type preferences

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

Options -> Services provides Mastodon, Bluesky and Discord switches. Mastodon/
Bluesky are user-verified; Discord enablement is awaiting its user checks (S09a2). Each click saves one flag immediately in the existing encrypted user/store
record. Account records and drafts remain intact. Read, ordinary Post and collection
Post choices omit disabled services; Manage Accounts and account export retain them.
Other services are outside this two-service pilot. Full lifecycle acceptance remains
S08d. S08a/b supply the portable model, encrypted operations and startup restoration.

## Portable representation

One system record uses `CList.keys.SERVICE_TYPE_PREFERENCES`
(`clist:service-type-preferences`) in the existing authenticated account store.
Its encrypted JSON body is:

```json
{"clistServiceTypePreferences":1,"disabledTypes":["Bluesky"]}
```

The existing user/store and original encryption key provide its scope. The body
contains no credentials, account permissions or mandatory account identifiers.
Missing metadata means legacy default-enabled behaviour; enabling an already
enabled type does not create an unnecessary record. Only configured types are
eligible for normal startup; this metadata does not create or authorize accounts.

Unknown type IDs and extension fields survive changes. Invalid, unreadable or
future-version records throw rather than silently re-enabling services or resetting
stored data. Type IDs are compared exactly, not converted into script URLs or
object-property permissions. Existing account permission letters retain their meaning.

## Responsibilities

- `js/accounts/service-preferences-state.js`: detached validation, one-type updates and
  enabled-type selection. No DOM, storage, accounts or runtime activation.
- `js/accounts/service-preferences-workflow.js`: captured encrypted KV reads/writes and
  read-only receipt verification. Callers provide the original key, record-key
  constant, session assertion and captured/bound transport functions.
- Future controllers/views: visible errors, busy state, receipt ownership and
  explicit recovery; none are installed by S08a.

Writes read the latest record and preserve unrelated flags/extensions. Creation
uses add-if-absent; updates require an existing record. A second ciphertext read
catches observed concurrent changes before writing. This is not cross-client
compare-and-swap: another writer can still race after the comparison.

Already-matching intent returns `unchanged`. Completed writes return `accepted`,
including when their original UI expires after the write. Definite rejections and
uncertain failures carry distinct private receipts. No write is automatically
repeated. An uncertain receipt can be checked against the original store's exact
ciphertext without writing; a controller must retain its original session and
require review before any explicit retry.

Existing account bundles already export all ciphertext records and re-encrypt
them for the destination. Node tests exercise the preference record through that
workflow. Existing destination keys remain add-only conflicts and are skipped;
import does not silently overwrite destination preferences. No new migration or
plain-text preference export is introduced.

## Remaining work

S08b restores preferences from the same KV list as accounts. It distinguishes the
reserved system key even when opaque extensions look account-like; invalid/colliding
records fail rather than becoming accounts or enabled defaults. A private source-scoped
cache is ready, failed or unknown. Default and candidate loading honors it; explicit
management may load code without changing flags. No automatic preference write occurs.
S08c adds captured controls only when relevant
dispatch/automatic-work guards exist. S08d verifies disable/re-enable, portable
data and session changes while preserving drafts and accepted/in-flight receipts.

Disabling will retain manageable/exportable accounts and credentials. It cannot
unload evaluated JavaScript, cancel dispatched writes or revoke remote credentials.
See the [progress map](ai/selective-loading-plan.md#s08-incremental-map) and
[testing guide](testing.md) for the current checkpoint and evidence limits.

## Restoration/loading details (S08b)

The two model/workflow scripts precede account-state in the common foundation.
`loadAccountRecords` still returns ordinary account wrappers, including disabled
accounts; settings never enter `CList.accounts`. One successful KV snapshot establishes
missing versus stored metadata. A failed read cannot supply enabled defaults.

`serviceTypePreferenceSnapshot()` returns a detached private decoded read state;
`serviceTypeDisabledTypes()` returns disabled IDs when ready, null when failed or
unknown. Cache ownership covers the original user/token/store/mode/epoch/adapter and
key constants; it does not retain the mutable caller session or its encryption key.
Default selection accepts that null-policy distinction and omits account-tagged
service groups until a successful read. The existing account Retry path rereads
settings and can then load newly eligible groups before account installation.

`ensureAccountTypes(types,current,{configured:true})` applies this policy for candidate
account reconciliation. Explicit management leaves `configured` false so editing/setup
can load its schema without changing enablement. Code readiness is not authorization;
S08c must guard actual dispatch before offering live toggles. Already evaluated code
is retained, and non-tagged groups are not made optional by this slice.

## S08c1a reader operation guards

The private `CList.serviceAccess` controller tracks Mastodon/Bluesky policy
transitions and captured authenticated-store ownership. Account-read cache
publication refreshes generations on ready and failed results. Reader selection
captures a guard before readiness; request, pagination and migrated row contexts
retain it. Disable/re-enable cannot revive an earlier selection. Blocked fresh
selections report through the reader view; old completions remain suppressed.
Other services retain their existing dispatch contract. Explicit account management
and stored account records are preserved. No settings controls yet: publishing,
authorization and direct adapter enforcement precede exposing live switches.

163 focused Node tests pass; user fixture (32 checks) and normal-app results pending.
No live-service, complete disable, remote cancellation or JS unloading claim.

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

## Options controls and recovery (S08c2)

`service-preferences.js` owns a private retained controller and captured storage/key/
session bridge; `service-preferences-view.js` owns shared-pattern buttons and feedback.
Options mounts this section through the existing personal-options controller. The
presentation summary in `CList.state.servicePreferences` contains flags/phases only;
credentials, ciphertext, callbacks and receipts remain private. No initialization write.

The controller captures bound KV methods, crypto/key loader, account store/token,
username/epoch/local mode and adapter identity before waiting. Original panel ownership
gates preparation and write dispatch. Rebuilt panels inherit the pending lock; old
pre-write controls expire. Accepted completion applies to its surviving original
scope even after navigation. Enabling a configured service prepares trusted code
before persistence. Failure leaves its disabled flag saved; an unconfigured enabled
type does not force code loading. No script unloading or remote credential revocation.

Accepted saves update the private cache before choice refresh. Retry choices only
repeats readiness/display work, never the write. Uncertain writes lock changes and
fail the policy cache closed. Check saved change compares the exact captured
ciphertext without writing. A match adopts the accepted policy; a mismatch remains
uncertain and offers no automatic retry. Accepted/uncertain receipts survive panel
rebuilds within the same scope, not browser reload or a changed authenticated scope.

Explicit Read services recovers unreadable/unavailable policy through existing data
operations. Invalid/future metadata is never replaced with defaults; only a successful
read of a missing record defaults enabled. Failed explicit reads invalidate an old
ready cache. Mutation generations invalidate older account-list reads; an active
mutation/uncertainty hold prevents intervening reads from restoring stale policy.
Stored extensions/type IDs survive, and the existing non-atomic remote preflight
limitation remains. No preference write or social request is automatically replayed.

Two settings scripts bring the manifest to 379 (foundation still 15); default-enabled
profiles are 365/374/370/379 (neither/Mastodon/Bluesky/both). Earlier counts are
historical checkpoints. 217 focused Node tests pass; user fixture expects 42 checks.
S08c1b is user-confirmed (51 checks, normal CList works); S08c2 user checks pending.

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


## Lifecycle and account transfer (S08d checkpoint)

Services panels capture their mounting account/session, account store, mode and
storage adapter identities. Idle controls expire when any of these change. Each
scope has its own retained controller; an old in-flight write cannot block another
scope's settings, transfer its uncertainty receipt or repaint its policy. Same-scope
panel rebuilds still retain pending/recovery state. Already-dispatched writes may
finish at their original destination and return their original accepted result.

Account export includes this encrypted system record unchanged. Import decrypts
using the source key and encrypts for the destination through existing workflows.
Missing destination metadata is added; an existing destination preference record
is skipped, not overwritten or merged. Account-list restoration then adopts that
destination policy. Opaque disabled type IDs/extensions survive. No executable
instructions or script URLs are imported from these records.

258 focused Node tests pass; lifecycle fixture expects32 checks. These use mocked
crypto/KV/sessions/script delivery. User settings fixture42 and picker fixture29
plus working Mastodon disable/re-enable/Read/New Account behaviour are confirmed.
S08d browser and normal draft/account-edit/persistence verification remain pending.

## Discord completed implementation (S09a2; user checks pending)

The audited-toggle list in `service-preferences-state.js` drives both the core access
controller and Services controls. Discord has no separate preference/persistence/
authorization algorithm. Its publisher, message reader and relay transport call the
shared guard before requests; its setup bridge adds the same captured guard to
existing account/session ownership. Cached setup/admin controllers are renewed for
fresh service lifetimes so re-enable permits new controls without reviving old ones.
Pre-dispatch expiry is definite; post/admin requests already sent retain accepted
results. Existing subscription/admin uncertainty review and receipt recovery remain.
207 focused Node tests pass; Discord-enablement fixture20 and normal checks pending.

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

Proxyp is not yet an audited runtime toggle: account metadata does not select the
relay used by other features. See the [proxy audit](ai/proxy-service-audit.md).

The relay-capability proposal was withdrawn.
No Web relay switch or separate capability policy remains. Existing account/service
controls are retained; old disabledCapabilities extension data is ignored. Additional
proxy providers are [roadmap work](roadmap.md).

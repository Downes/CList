# Multi-file LaTeX projects — incremental implementation plan

Agreed model:2026-12-15. Planning only; no runtime implementation authorized by this
file itself. User requested a plan for CList and hosted LaTeX, including Claude's
server work. Track this LP map independently of completed startup FS and sharing SH.

## Revised compiler decision — 2026-12-16

User accepts the practical compiler protections reported in
[Claude status](2026-12-16-1449-latex-project-lp03-item1-and-lp01-item2-status.md).
Full per-job filesystem/network isolation is no longer a release prerequisite.
Retain the implemented non-root/resource/environment/concurrency protections and
record remaining shared filesystem/network exposure honestly. This supersedes
older isolation gates below; it does not claim those protections provide full isolation.
Multi-file compilation is server-reported deployed/tested; structured diagnostics
remain deferred. CList has not independently validated that deployment.

Outstanding Collab atomic seeding, hosted editing/source reading, canonical module
reuse, capabilities and integration proof are requested in
[completion handoff](2026-12-16-1839-collab-latex-project-completion-request.md).
CList production integration and cross-client acceptance remain pending.

## Collab completion report reviewed — 2026-12-16

[Claude report](2026-12-16-1954-collab-latex-project-completion-report.md) reports
atomic seeded inserts, seed-bound idempotency, shared-module hosted editing/source
reading and latexProjectVersions:[1], with126 real server/provider/storage checks
(stub identity boundary). All seven reported module SHA-256 hashes match this local
checkout. This is implementation evidence, not production deployment/browser proof.
The report explicitly leaves rebuild/deployment and hosted DOM smoke tests pending.

Before closing LP07: distinguish truly absent project structures (legacy fallback)
from present but unsupported/invalid project structures (visible error, no legacy
writable fallback). The canonical reader throws UnsupportedVersion for both absent
and unknown schemas, so catching that exception alone is insufficient detection.
Also verify idempotent creation replay after subsequent edits preserves those edits;
new-process persistence and passive-reader expiry/revocation are not separately
established by the new Q tests as described. Existing general protocol checks are
reported separately; do not claim the hosted DOM was tested by raw Yjs operations.
CList production wiring can proceed incrementally; activation awaits compatible
server deployment and the above checks, not the waived isolation requirement.

## CList production integration slice — 2026-12-16

User authorized integration and Claude fallback/deployment/browser follow-up.
[Claude request](2026-12-16-2002-collab-latex-fallback-deployment-request.md).
Claude subsequently reports both hosted fallback paths fixed by checking root
presence first;126 server tests still pass, but those tests do not exercise hosted
DOM fallback. Deployment/browser confirmation remains pending, not inferred.

CList now mounts the canonical project controller/view with a CodeMirror adapter
only after provider synchronization; legacy means neither project root exists.
Unknown/partial/malformed projects fail without creating latex-source. One document/
provider remains active while per-file bindings/selection change locally. New owner
creation carries a captured validated default seed only with explicit server
latexProjectVersions:[1]; old documents are not migrated or reseeded. No additional
core/foundation scripts; project ESM imports occur only with the editor or reader.

Compile transport sends captured active-file snapshots and the designated main,
not the selected tab. Any compiled source/main/path change invalidates an existing
or in-flight PDF; changing tabs alone does not. Source insertion and bibliography
retain active-file ownership. Source reading uses the same controller/view in
read-only mode with literal live text and explicit whole-project PDF export.

82 focused Node tests pass, including real Yjs with mocked CodeMirror/DOM/provider
boundaries; not live service or browser evidence. Local browser fixture:
/tests/latex-project-integration.browser.html?v=2026-12-16.25 (expected10 checks).
User browser and actual deployed server multi-file edit/read/compile remain pending.
Native whole-project Save/Load/export/draft handling (LP06) is still outstanding;
current generic content capture remains active-file text. This slice is not phase
closure or a claim of whole-project native backup support.

## LP06 native persistence slice — 2026-12-17

User confirmed production integration fixture PASS10 plus file controls/typing.
Native project IO now uses application/vnd.clist.latex-project+json, `.clatex`,
and clist-latex-project-v1 envelope containing title/project/references. All retained
source files/main/removals survive; no provider identity or credentials are exported.
Canonical validation has an explicit allowNameConflicts option for recovery backups;
compile and server-seed validation remain strict by default. Shared schema unchanged.

Native file Save and PageStore Save use getFileContent/getNativeContent hooks through
existing workflows. Recognition/catalog routing stays lightweight and on demand.
Whole-project loading has an explicit Open project/Cancel review and creates a local
resource with no provider; previous resource remains until successful owned mount,
with rollback on failed/stale completion. Plain source loading replaces/inserts only
the selected part and preserves whole-project identity/references/tags. Separate
Save destination exports selected source as ordinary .tex. Drafts use whole native
snapshots and explicit captured reference lists; restore compares the whole snapshot.

Local imported Share captures the full project and promotes through the existing
owner-creation receipt/capability guards. Keep live sharing evidence pending; this
client slice does not establish Claude deployment or cross-client acceptance.
Current two shared module files differ from Claude's earlier copied hashes only
through backwards-compatible optional conflict-preservation validation and versioned
import; coordinate artifacts on the next hosted sync, not an incompatible schema bump.

188 focused Node tests pass across native codec/routing, lifecycle rollback, drafts,
local files/PageStore and existing LaTeX paths. User fixture:
/tests/latex-project-native.browser.html?v=2026-12-17.1 — expected PASS12 checks.
Normal CList file/local-page round trip, selected-source export/import and draft
restoration are user-pending. ZIP/resources/folders are outside this native snapshot
format. See ../latex-projects.md. No full-suite/live-service/browser-agent claim.

## Current checkpoint — 2026-12-15

LP01 contract direction accepted from Claude's final response; no further audit
question round. Compiler already runs at /srv/apps/latex_compile (tectonic0.17.0);
the earlier first-deployment statement below is superseded. Claude reports a real
absolute-file-read exposure. Project compilation activation requires demonstrated
filesystem/process isolation, not merely relocating application files or adding
--untrusted. No live exploit was attempted by CList.

Authoritative creation stores the captured version1 seed and metadata atomically
in SQLite, with operationId bound to the same seed and idempotent receipts.
Openers/readers never seed. capabilities.latexProjectVersions:[1] advertises project
support separately from invitation contractVersion. Old cached hosted bundles remain
a staged-deployment limitation; upgraded clients reject unsupported models visibly.
Hosted compilation remains deferred.

LP02a now includes shared keyed rows used by Slides and LaTeX. LP02b validation,
Yjs adapter, structural operations and snapshots are implemented. LP04 reusable
controller/view and local CodeMirror preview are implemented; production lifecycle,
server activation, presence/undo integration and native save/load remain pending.
This checkpoint supersedes historical pending/audit statements below.

Initial browser limits:64 retained files,200000 UTF-8 bytes per file and total,
128-character flat filenames and IDs. Removed files count toward retained limits;
compile excludes them. Server must independently enforce its own matching bounds.
No new eager/core/foundation scripts or active server project creation added.

## Agreed outcome

One collaborative project contains a main LaTeX file and named source files. The
main file owns the preamble/document wrapper and determines inclusion/order using
ordinary `\input{...}` and `\include{...}`. Compile always builds that main file,
regardless of which source file a person is editing. LaTeX determines PDF pagination;
source files are not fixed PDF pages. Do not concatenate arbitrary complete documents
or merge separate PDFs as the primary implementation.

CList and the hosted editor support the same project. Each person selects their
own active file; changing tabs must not switch other participants' files. Read links
show live literal source files, never an editable connection. PDF remains an export.
Existing invitation authority and standalone-editor policy apply to the entire project.

User explicitly waived migration/compatibility with existing single-source documents.
Do not build a migration system. Unsupported old models should be identified visibly;
that waiver does not authorize deleting server data or letting an old client overwrite
an unrecognized project with an empty document.

## Current code boundaries

- `latex_resource.js` owns one Y.Doc/provider/CodeMirror set and binds the editor to
  `getText('latex-source')`. It must gain file binding without creating a provider
  per file or dropping the whole document when switching files.
- `latex.js` captures one editor's text for content, saving/sharing and compilation.
  Project capture must distinguish whole-project snapshots from active-file insertion.
- `latex_content.js` inserts quotes/citations/bibliography into the current source;
  references remain project-wide in `clist_refs`.
- `latex_controls_workflow.js` posts `{source}` to texcompile.mooc.ca; controls own
  captured compile jobs and PDF URLs. The request must become project-aware.
- `collab.js` currently reads `latex-source` for shared LaTeX viewing/export.
- Hosted Collab currently binds a textarea to that same single Y.Text. Claude must
  update hosted editing AND hosted source reading, not only capability flags.
- Compiler implementation/source is not in this checkout. Claude must inspect the
  actual service before confirming an endpoint, request shape or sandbox behavior.

## Reuse Slides and existing collaborative editors first

User requirement2026-12-15:explicitly reuse prior multi-slide work;extract appropriate
shared components rather than duplicate it. Start with Slides editor.js,slide-views.js,
slide-order.js,presentation.js,reader.js and recovery-snapshot.js,plus existing Collab
HTML lifecycle/content/header controllers and shared editor/save/connection helpers.

Audit stable IDs,local active-part selection,part lists/management,remote changes,
permission/lifetime checks,binding cleanup and captured snapshots. Separate direct
reuse,small extraction and format-specific work. Do not import the entire Slides
editor into LaTeX or copy its event handlers/state machine. Shared code accepts explicit
adapters;retain Slides' schema,UI behavior and thin compatibility entry points.

Slides order algorithms apply only to explicitly ordered views. LaTeX source inclusions
remain the authority for PDF order;slide print rendering is not the compile service.
Future HTML editors should be able to use suitable common components without having
a page/fragment model imposed now. No broad HTML refactor is required in this phase.

Maintain [Common collaborative editor functions](../collaborative-editor-functions.md)
as the living reference. Every extraction slice records real APIs,consumers,adapters,
state/permission/cleanup/error ownership,tests and CList/hosted artifact/version reuse.
Do not call an interface implemented until its consumers/tests exist. Prefer one shared
source/artifact rather than a separate hosted implementation of the same algorithms.

## Proposed shared project contract — finalize at LP01

Keep one Collab document and one invitation set per project. Suggested Yjs structure:

- `latex-project`:Y.Map with `schemaVersion:1` and `mainFileId`.
- `latex-files`:Y.Map keyed by stable opaque file IDs. Each entry is a Y.Map containing
  `path`, `source` (Y.Text), and an explicit deletion/tombstone marker if adopted.
- `clist_refs`:existing project-wide references map, unchanged.

Stable IDs survive rename and file switching. Concurrent file contents use Y.Text
and existing y-codemirror binding, not last-write-wins source strings. Rename/main
selection/create/remove use Yjs transactions. A project tree need not be a shared
ordered array: inclusion order comes from main-file source, not sidebar position.

Agree exact keys/schema and one shared DOM-free implementation/artifact version with
Claude before coding consumers. Do not maintain divergent CList/hosted validators,
snapshot assemblers or filename rules. Keep source/credentials out of public UI state.

Contract decisions LP01 must settle:

1. Authoritative initialization after synchronization, including create-via-CList,
   first Share and hosted opening. Only one writer seeds the default main file;
   no fixed-timeout or every-client-empty-text seeding. First Share transfers the
   entire captured project once, not just the visible file.
2. Filename rules and initial file types. Recommend `.tex` source only initially;
   folders, images, `.bib` and package/resource uploads are separate scope. Decide
   flat filenames versus relative folders explicitly before implementing validation.
3. Concurrent duplicate names are preserved and visibly flagged; compilation blocks
   until resolved. Never silently overwrite/delete/auto-rename another file. Define
   remove-vs-edit and main-file removal behavior; recommend explicit replacement-main
   choice and recoverable deletion rather than silent content loss.
4. Rename does not silently rewrite arbitrary LaTeX. Initially warn that `\input`/
   `\include` references may need edits; no regex-based universal TeX rewriting.
5. Version/support advertisement and gating so unsupported hosted/client versions
   show a clear message instead of interpreting the project as empty single-source.

## LP01 CList proposal for Claude to confirm (2026-12-15)

Client source audit is complete;server/compile inspection and joint contract remain
pending. Proposed first-version choices:

- Flat named `.tex` files initially;no folders/binary/bibliography-resource uploads.
  Portable filenames start with a letter/digit,contain letters/digits/underscore/
  hyphen/dot,and end `.tex`;no slash,backslash,leading dot,control characters or
  case-insensitive collisions. Preserve each existing stable file ID on rename.
  Claude confirms matching server validation. Broader paths/types can extend version1
  only with an explicit compatibility decision.
- New project has stable initial file ID `main`,path `main.tex`,and mainFileId=`main`.
  Starter preamble/body template is seeded by one authoritative creator,never every
  participant. Owner-side creation/promotion must capture the whole initial snapshot
  before the first write. Claude proposes atomic initialization/receipt behavior;
  hosted readers/openers never initialize or repair a missing project by writing it.
- Keep file deletion recoverable by a shared removed/tombstone marker,retaining source
  under its stable ID. Remove from visible/compiled set;do not automatically resurrect
  a deleted active file when an old binding receives an edit. Concurrent edits remain
  recoverable. Reject removing the main without an explicit valid replacement chosen
  in the same transaction;never infer another main from sidebar selection.
- Preserve duplicate-name conflicts from concurrent clients;block compile and ask for
  explicit resolution. Rename warns about source inclusions and does not rewrite them.
- Shared project schemaVersion1 is distinct from invitation contractVersion1. Agree
  exact project support/capability field with Claude;do not change format away from
  latex or claim current server support for project snapshots.

Proposed reuse boundary is recorded in the common-functions reference:extract pure
selection reconciliation first,then keyed list behavior when both consumers are ready.
Do not generalize domain-specific create/delete,source bindings or PDF operations.
Canonical browser module source under js/editors/shared/ is a packaging proposal,
not a deployed artifact. Keep extracted code on demand. These choices are a concrete
client proposal,not an implemented protocol or an instruction to overwrite data.

## Compilation contract — proposed, not an existing API

A captured request identifies a main path and supplies all included project files:

```json
{
  "projectVersion": 1,
  "mainFile": "main.tex",
  "files": [
    {"path": "main.tex", "source": "...\\input{introduction}..."},
    {"path": "introduction.tex", "source": "..."}
  ]
}
```

Claude confirms/adapts this against the real compiler. The compiler writes the
validated snapshot into an isolated job directory and compiles the main file.
Do not flatten `\input`/`\include` in JavaScript: their normal TeX semantics differ,
including page breaks for `\include`. Missing files/cycles/errors should be diagnosed
by the real compiler with filenames/line information. Use bounded passes where
necessary for cross-references/table of contents; no unbounded compile loops.

Both browser and server validate the file set; server validation is authoritative:
main exists, names unique, allowed types, no absolute paths/traversal/symlinks or
arbitrary URL fetching. Audit existing TeX sandbox, filesystem/network restrictions,
shell-escape policy and CPU/memory/time/file/output limits. Confirm effective controls
empirically; do not substitute filename validation for execution isolation.

Retain current compiler authentication unless separately agreed. Invitation proof
for Collab is NOT compiler authorization and must never be forwarded as a kvstore
credential. Current CList read-only PDF export requires CList login; anonymous hosted
source editing does not automatically promise anonymous compilation. Claude must
report hosted compile authentication/CORS feasibility before offering that button.

## LP01 response review and settled policy (2026-12-15)

Claude's [audit response](latex-project-lp01-claude-response.md) is supplied evidence,
not implementation approval or independently verified server state. It reports
compiler source `/srv/apps/latex_compile` is clean and not deployed;Collab is clean
at c02d5a4. Treat LP03 as a first-deployment proposal until routing/implementation
inspection is complete. No runtime work from the audit itself.

User decision:initial multi-file PDF compilation stays in signed-in CList. Hosted
users can edit/read source without CList;hosted PDF compilation is deferred. No new
anonymous compiler access,compile-token issuer or CSP expansion for a deferred button.
Do not describe hosted editing as requiring a CList login.

Accept provisionally:stable per-file Y.Text/shared project shape,flat `.tex` files,
tombstones/no automatic inclusion rewriting,one provider with file rebinding,and
server-authoritative initialization. LP01 remains open for these concrete corrections:

1. Inspect the actual Hocuspocus persistence path and return an atomic metadata/Yjs
   seed mechanism. Prefer writing initial encoded state in the same durable creation
   transaction,if supported;do not introduce a ghost connection speculatively. First
   Share may contain an already-edited local project:the create/initialize operation
   must accept that captured snapshot,or another explicitly equivalent protocol,
   rather than seed a template and then merge duplicate content. Bind operationId to
   seed payload/receipt;uncertain creation is reconciled,not replayed as a new write.
2. Metadata schema presence detects content model AFTER synchronization;it does not
   tell a new client that an older hosted editor/server understands that model. Agree
   explicit support advertisement (proposed optional capabilities.latexProjectVersions
   containing1),validate it in CList,and gate project creation/hosted opening. Unsupported
   models must fail visibly without writing latex-source or presenting a blank editor.
3. Shared validation is reusable UX/serialization code,not the authority for untrusted
   requests. Compiler independently enforces type/path/main/count/aggregate-byte limits,
   bounded compilation and actual execution isolation. Collab update/storage limits
   belong at enforceable server boundaries,or must be explicitly deferred as limits
   not provided;an opaque metadata API does not make client checks authoritative.
4. Read nested-Yjs/version compatibility empirically against shipped CList/hosted/server
   dependencies. Existing clist_refs stores JSON strings;it is not itself proof of a
   nested Y.Map/Y.Text model. Two-client create/rename/remove/edit cases remain needed.
5. Pure filename/snapshot validation/request building must be distinguished from Yjs
   readers and state-mutating initialization. Agree canonical source/artifact versions;
   no independent client/server rule forks or duplicate selection implementation.

Selection is ALREADY extracted as reconcilePartSelection/selectPart in
js/editors/shared/collaborative-part-selection.js;use these names/contracts instead of
implementing the alternative names suggested in the response.122 Node tests/Slides
build pass;user selection fixture confirmation still pending. Keyed row extraction
remains next candidate after that gate,with Slides as the initial consumer.

Concurrent transactions do not globally serialize remote main-file/removal changes.
Validate the resulting merged project before compilation and show conflicts,never
silently repair by deleting/reassigning source. Hosted reader/editor switches retain
existing invitation authority/read-only/revocation semantics.

Follow-up to send:[LP01 contract clarification request](latex-project-lp01-followup-request.md).
No new runtime changes or automated tests in this response-review step.

## Progress map

Each slice ends with its scoped Node/server tests, a usable browser URL/expected
result where applicable, and user normal-app confirmation. Do not activate a new
shared model against an incompatible deployed hosted editor. User may change scope
between slices; update this map/contract before dependent work.

| Step | Status | Owner | Work and exit condition |
|---|---|---|---|
| LP00 | Confirmed | User/CList | Main document plus named included source files; no legacy migration required. |
| LP01 | Contract accepted; server implementation pending | CList + Claude | Inspect actual Collab/compile code; agree schema, seed ownership, filename/removal rules, support advertisement, compile wire contract and deployment ordering. Return concrete contracts/tests before changes. |
| LP01a | Reuse audit complete; canonical browser modules available | CList + Claude | Audit Slides/HTML/shared helpers;identify direct reuse,extractable common behavior and format-owned logic. Agree small adapter boundaries and artifact delivery;start common-functions reference. |
| LP02a | Selection and keyed rows implemented; focused Node/build pass; user browser pending | CList + Claude coordination | Extract only proven common part/list/selection/lifetime helpers from existing Slides code;adapt Slides without schema/behavior changes. Validate Slides first and document APIs/distribution;no full framework or HTML rewrite. |
| LP02b | Implemented; focused Node pass | CList | Implement LaTeX project validation/snapshots/file operations and typedefs,using extracted helpers where appropriate. Test main selection, filenames, duplicates, missing/deleted files and deterministic snapshots. Keep helpers in the on-demand LaTeX group. |
| LP03 | Server reports multi-file compile deployed; practical protections accepted; structured diagnostics deferred | Claude:compiler | Implement project compile request in the real service. Test actual multi-file PDF output, includes/cross-references, errors with file/line, auth, isolation/limits and concurrent jobs; use disposable data. Return exact API and deployment status. |
| LP04 | Production project mount wired; focused Node pass, user/live acceptance pending | CList | Add file list, New/Rename/Remove/Set main, active-file editing and initial main template through common part components plus LaTeX adapters. One provider/Y.Doc per project; safe per-file CodeMirror bindings/undo/presence/cleanup. Test remote file operations and independent active files. |
| LP05 | Project snapshot compile and freshness wired; focused Node pass, live PDF pending | CList | Compile immutable whole-project snapshots; PDF freshness watches every source/main/path change. Reuse controls/view/controller boundaries. Navigation/active-tab changes alone need not stale an otherwise identical PDF. No automatic compile/retry. |
| LP06 | Native Save/Load/drafts/selected-source export implemented;188 focused Node pass, user/live acceptance pending | CList | Whole-project native Save/Load, drafts/park-restore, first Share/Chat creation and portable export/import. A single `.tex` loads into a chosen file after review; no silent whole-project replacement. Export active `.tex` and full project distinctly; full export retains ordinary filenames/inclusions. |
| LP07 | Claude reports implemented/126 checks; deployment, hosted browser proof and fallback review pending | Claude:Collab hosted | Reuse agreed shared model and extracted common components/artifact in hosted editor and source reader; file management, concurrent source binding and read-only browsing. Preserve invitations/policy/revocation/expiry and deploy compatible assets/support metadata. Do not advertise project support before functional proof. |
| LP08 | Project source browsing and PDF export wired; user/live acceptance pending | CList | Update in-CList shared reader to select/live-read all project source files and export the main snapshot; preserve explicit PDF export and stale labels. Activate project creation/sharing only after server support is confirmed. |
| LP09 | In progress: first reopen confirmed; promotion/recovery tested; live compiler/hosted/role checkpoint prepared | Both + user | CList-hosted two-way editing/rename/main changes, different active files, two writers, read-only links, policy off, revoke/expiry and offline/reconnect checks. One combined relevant regression checkpoint; source export round trip and compiler PDF proof. |
| LP10 | Planned | CList | Complete the common collaborative editor API reference plus user/AI/service documentation;resolve/defer findings explicitly, close project phase. Commit/push/deploy only when requested. |

LP02a/LP02b and compiler work may proceed independently only after LP01 agrees the shared
contract. LP04/05 can use captured fake transport while server work proceeds. Hosted
work can proceed alongside CList UI once shared helpers are stable. Integration
activation waits for compatible versions; no hidden half-supported live documents.

## CList implementation details to preserve

- MVC:project state/validation pure; Yjs/workflow operations explicit; controllers
  capture original project/file/session/resource; views own controls and feedback.
- Active file is local presentation state. Switching files saves through the live
  Y.Text binding, not copying strings over another file. Retain original resource
  when switching editors; remove/rebind observers and undo managers correctly.
- Remote delete/rename/main changes reconcile by stable identity. A removed current
  file shows a clear state; a late mount or callback cannot recreate it or write into
  another file. Overlapping edits, paste/IME/undo and reconnect need actual tests.
- Compile captures whole project/main/file paths/source and credentials once. Later
  edits anywhere mark PDF stale; old jobs cannot publish into another project/session.
  Local freshness fingerprint is separate from absent server contentRevision.
- Quotes/citations/drop insert into captured active file; bibliography target is
  explicit. Shared refs remain project-wide. No fake citation duplication per file.
- `getContent`, native PageStore, remote saves, editor transfer and file recognition
  must not silently serialize only the active file as though it were the project.
  Choose typed project payloads using shared contracts; plain-source export is an
  explicit active-file operation. Define archive/library choice after checking reuse;
  no eager archive dependency or browser Node requirement.
- Existing draft review applies before replacing/importing a project. Imported paths
  and archives need size/count/expansion checks. No automatic source fetch from TeX.
- Follow [service loading guidance](service-loading.md):no additions to eager/core/
  foundation; versioned project helper/editor assets load through the LaTeX group.

## Validation and handoff

Node tests must exercise real shared project/lifecycle/controllers with mocked network
boundaries, including stale operations and whole-project capture. Claude supplies
real compiler/protocol/storage tests separately. User runs browser fixtures and normal
CList checks; no agent browser testing unless delegated. Builds/syntax/HTTP200/capability
flags do not prove editing,permissions,PDF correctness or concurrent merging.

Use disposable projects for integration tests. Check main with at least two included
files, repeated/relative inclusions where supported, cross-file labels/references,
Unicode source, syntax error in a non-active file, missing include and changed main.
Two participants edit different files and the same file; test concurrent rename/remove,
read-only denial and revocation while an editor or reader remains open. PDF output
must correspond to captured main/project,not whichever file happens to be selected.

Next action:send the [LP01 audit/contract request](latex-project-claude-request.md)
to Claude. It requests investigation/design first,not deployment. No server source
path,endpoint/schema support or hosted compile authority is assumed beyond confirmed
current code. This plan is the working map; no application code was changed to create it.

## LP02a independent selection extraction — 2026-12-15

User authorized independent CList work while Claude audits servers. Pure local
selection extraction does not depend on project/compiler wire contracts. Shared
ES module now backs existing Slides wrappers;schema/mutations/rendering remain
unchanged.122 tests/27 files pass;embedded Vite build passes. Shared list view remains
unimplemented until second-consumer needs are concrete. Actual API/distribution/
limitations in common-functions reference. Browser/normal Slides confirmation pending:
https://localhost:51888/tests/slides-multiple-selection.browser.html?v=2026-12-15.5
No server changes or project feature activation;LP01/LP02b contracts still pending.

## LP02b/LP04 local validation checkpoint

Canonical modules and usage: [Common collaborative editor functions](../collaborative-editor-functions.md).
Local fixture: https://localhost:51888/tests/latex-project-editor.browser.html?v=2026-12-15.6
Expected PASS:5 checks; manually try file selection/typing/New/Rename/Set main/
Remove with replacement/Restore. No network or compilation. Slides regression:
https://localhost:51888/tests/slides-multiple-selection.browser.html?v=2026-12-15.6
and https://localhost:51888/tests/slides-views.browser.html?v=2026-12-15.6.
Browser confirmation remains separate from automated Node evidence.

Server implementation handoff: [LP03/LP07 request](latex-project-server-implementation.md).
Focused validation:184 Node tests pass; embedded Slides build passes. Browser and
live hosted/compiler validation are separate and remain pending.

## User local preview confirmation — 2026-12-15

User reports PASS:5 checks; switching, typing, creating, renaming, removing and
restoring all work. LP04 local preview browser gate confirmed; production/hosted
integration remains pending. User sent implementation handoff to Claude and directed
a pause while it is completed. ORCID scoping is independent of LP progress.

## LP03 launcher direction accepted - 2026-12-15

User supplied amended operator-proposed per-job Docker launcher design. CList can
use it without changing the public project compile contract. Accept the bounded
three-job/ten-queue approach as tunable policy. Build/security/runtime validation
remain Claude work, not completed deployment.
[Acceptance and implementation details](latex-project-lp03-launcher-review-2026-12-15.md).
CList transport now handles503 with visible busy/unavailable feedback and manual
retry; no automatic replay. Queue+run timeout budget must include60+55 seconds
and bounded overhead. Items2-6 remain pending; no project transport activation yet.

## LP03 client confirmation - 2026-12-15

User reports PASS:31 checks for latex-controls.browser.html?v=2026-12-15.7.
Client overload-feedback fixture confirmed; this is mocked transport evidence,
not live compiler/isolation validation. Claude is implementing the server.
Await server implementation report before activating multi-file compile transport.

LP06 follow-up2026-12-17: user fixture PASS12 and actual PageStore save confirmed. First reopen failed, second worked. Production-handler test reproduced identical ExpiredCollabPreparation: absent lifecycle yielded undefined while first initialization exposed null. Normalized the resource capture/comparison; no saved-data writes or migration. Full-reload first-open confirmation pending.

## LP09 checkpoint started — 2026-12-17

User confirms first saved-project reopening works after a full reload. Prior PASS10
production binding/file controls and PASS12 native fixture are confirmed. Native
PageStore save and first-open/reopen are live user evidence; other native export/
draft cases retain their own pending status rather than being inferred.

Read-only public GET /api/capabilities now advertises latexProjectVersions:[1] and
hostedReaders/hostedEditors latex. This confirms discovery only, not hosted DOM,
fallback, restart or revocation/expiry behavior. No authenticated service writes
were performed by CList-side tools.

New production-handler tests use real Yjs with mocked CodeMirror/provider/HTTP to
prove full local-project promotion (including removed files/main/references) and
accepted-create/failed-connect recovery without another POST. Live proof still
requires user/Claude checks. See ../latex-project-checkpoint.md and the disposable
../examples/latex-end-to-end.clatex sample (two included PDF pages, removed notes).
LP09 is in progress, not closed; original Claude deployment/browser request remains
relevant until an actual deployment/browser report is supplied.

## LP09 live compiler failure — 2026-12-17

User loaded the example successfully, selected chapter.tex and compiled. Tectonic
crashed during font handling: missing Fontconfig default configuration, then
reqwest Client::new() Builder/OS11 WouldBlock/resource unavailable and non-unwinding
panic. This is live compiler failure evidence, not a confirmed rlimit diagnosis.
Local sample inclusion/transport tests do not establish successful real PDF output.
[Claude fix request](2026-12-17-0829-latex-compiler-font-resource-fix-request.md)
asks for measured limits/config/cold-cache/concurrency diagnosis, fix and deployment
while preserving accepted practical protections. No CList workaround, compiler
retry or user-document write performed. LP05/LP09 live PDF proof remains blocked.

## Hosted initial-render failure — 2026-12-17

User confirms an editing invitation opens the hosted page, but only controls show.
Authorized read-only browser inspection confirms connected status, zero file-nav
children and an empty400px source host, with no captured console error. No document
edits were made. Detached-wrapper controller construction is the likely cause from
report/source guards, not independently confirmed server-source diagnosis.
[Claude request](2026-12-17-0846-hosted-latex-initialization-fix-request.md) covers
connected mounting, guarded cleanup, preserved fallback/read-only rules, deployment
and actual first-open editor/reader browser regression. LP07/LP09 hosted UI acceptance
remains blocked; compiler issue is independent.


## LP05/LP09 compiler fix accepted — 2026-12-17

[Claude compiler report](2026-12-17-1530-latex-compiler-font-resource-fix-report.md)
reports deployed fixes for the UID 1000 collision with the host account (dedicated
texrunner UID/GID 5000), missing Fontconfig, and internal-abort response handling.
NPROC is now 32; existing practical compiler protections remain unchanged. Internal
panic/signal aborts return 503; ordinary TeX errors retain 422. No CList code change
or automatic retry is needed.

Claude reports real handler tests with identity verification stubbed: legacy and
multi-file PDFs, two-page inclusion, cold resolution, concurrent queueing/recovery
and ordinary TeX errors. Concurrent cold subprocess tests are separate evidence;
the literal local .clatex sample was unavailable on Claude's server checkout.
User now reports successful browser testing of the compiler, closing the previously
reported live compiler crash blocker. This is user live evidence, not an additional
agent-run test or confirmation of every detailed LP09 scenario. Hosted rendering
report review and remaining invitation/persistence checks retain their own status.


## LP07/LP09 hosted initialization fix accepted — 2026-12-17

[Claude hosted initialization report](2026-12-17-1830-hosted-latex-initialization-fix-report.md)
confirms the detached-wrapper diagnosis: the controller's synchronous initial
refresh was rejected by the view's connected-container guard. Both hosted mount
paths now attach the wrapper before constructing the shared view/controller, with
cleanup and explicit error propagation if construction fails. Shared modules,
ownership/read-only guards and legacy fallback criteria were preserved.

Claude reports 126/126 server tests and separate disposable-instance browser checks
covering fresh editor/reader initialization, live synchronization, participant-local
selection, file operations, reconnect persistence/no duplicate UI, unsupported schema
errors and a narrow viewport. Identity verification was stubbed in that environment.
Deployment/source/assets/capabilities checks are reported for collab.mooc.ca and
collab.downes.ca; these are distinct from production invitation browser tests.

User now confirms successful hosted reading and editing in the browser. The hosted
initialization acceptance blocker is resolved, alongside the separately accepted
compiler fix. Do not infer both deployment domains, every file operation or passive
invitation revocation/expiry from this general user confirmation. Remaining detailed
LP09 enforcement/persistence checks retain their separately recorded evidence.

Follow-up UI polish: read-only hosted project controls still look enabled, although
mutating actions are rejected. Hide or disable unavailable mutation controls in a
future shared-view refinement; no change to enforcement is implied by this issue.
Server vendored modules were not refreshed by this fix; local recovery-only API and
styling changes must not be assumed synchronized with hosted copies.


## Read-only project controls — 2026-12-17

Shared createLatexProjectView now omits the file-management row and its action
buttons from read-only DOM instead of relying on hidden styling. Source-file
navigation remains available; controller read-only enforcement is unchanged.
CList reader/editor imports have refreshed cache versions. User has already asked
Claude to update the hosted copy; no duplicate handoff prepared. Hosted deployment
confirmation and visual confirmation of this refinement remain pending; no browser
or additional styling tests run in this slice, per the deferred-testing instruction.

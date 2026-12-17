# Common collaborative editor functions

Living design and implementation reference,started2026-12-15. Covers shared behavior
for Slides,multi-file LaTeX and future collaborative HTML editors. Companion:
[LaTeX project plan](ai/latex-project-plan.md). This document describes existing code
and proposed extraction separately; it does not claim a generic framework exists.
Update it in each implementation slice that introduces or changes shared behavior.

## Design boundary

Reuse proven code before copying it. Extract small functions/components only when
actual consumers share the same semantics. Do not turn every format into slides,
files,or a single universal document schema. A future HTML editor might have sections,
pages or fragments; those choices are not decided by this document.

One collaboration resource can contain several parts. Stable part IDs and content
are shared;active part,selection and view preferences are local. Editing a part must
not select it for another user. Project/part/panel/session ownership is captured
before asynchronous work. Switching parts replaces bindings,not the provider/Y.Doc.
Editor/reader/print/export share interpretation of the same content where applicable.

## Existing code and extraction candidates

| Function area | Existing source/examples | Current status / intended reuse |
|---|---|---|
| Document connection,invitation authority and resource ownership | js/services/collab/collab_connection*.js;js/editors/latex/latex_resource.js;Slides createSlideEditor | Shared CList infrastructure plus format-specific lifecycles. Reuse auth/preparation/guards;do not create per-format invitation protocols. |
| Multi-part identity and local active selection | slides/clist-slides-poc/src/editor.js (`slide-pages`,local `activeSlide`);src/slide-views.js | Existing Slides behavior;candidate small adapter-driven part-list/selection controller/view. Not yet extracted. |
| Create,duplicate,remove and remote updates | Slides editor.js transactions/selection reconciliation | Candidate extraction after audit;content creation/cloning/deletion remain format adapters. Concurrent removal must not silently recreate content. |
| Explicit visual ordering | slides/clist-slides-poc/src/slide-order.js | Existing pure slide ordering algorithms;reuse only when a consumer needs that ordering. LaTeX inclusion order stays in main source. |
| View modes and list/outline presentation | Slides src/slide-views.js and src/slide-menu.js | Some code is DOM/slide-tool specific. Separate reusable row/selection/lifetime behavior from slide thumbnails,canvas tools and presentation modes. |
| Shared interpretation for editor/reader/export | Slides src/presentation.js,src/reader.js,src/print.js | Existing reuse within Slides. Follow this boundary for other formats;do not reuse slide renderer as a LaTeX compiler. |
| Recovery and captured snapshots | Slides src/recovery-snapshot.js;CList PageStore/save/editor-switch controllers | Reuse where semantics/dependencies fit. Worker serialization and full document replacement require separate audit;not automatically a generic snapshot service. |
| Source editing and undo | Existing CodeMirror/y-codemirror LaTeX lifecycle;Slides rich-text bindings | Keep format bindings/undo correct;share lifecycle orchestration if proven,not unrelated source/text schemas. |
| File/part exports and async results | Existing editor I/O,Save and LaTeX compile controllers | Reuse captured request/current-result/error patterns. Actual serialization,format conversion and output generation are adapters. |

`src/` paths in Slides rows are under slides/clist-slides-poc/. Read actual sources
before extracting;the map identifies candidates,not a promise of drop-in compatibility.
Existing HTML Collab mount/content/header/opening/creation controllers must also be
audited as consumers:reuse their current shared pieces before adding parallel ones.

## Proposed common responsibilities — not implemented interfaces

A small part-management layer may accept explicit adapters for:

- Listing stable IDs,labels and availability;reading local active selection.
- Selecting a part and reconciling selection after remote create/remove/rename.
- Create/rename/duplicate/remove commands only where the format offers them.
- Permission checks and captured resource/panel ownership,including expired callbacks.
- Notifications that require binding/UI refresh;owned observer/listener cleanup.
- Optional list reordering supplied by a format with an explicit order model.

Keep pure transitions,collaboration mutations,controllers and views separate. No
credential/account/source bodies in public presentation state. Provide explicit
adapters rather than service-name branches or closures over another editor's globals.
A new LaTeX feature need not be forced into the common layer just because it resembles
an existing slide control. Keep stable compatibility wrappers during extraction.

## Format-owned responsibilities

- Slides:page order,shapes,object/text geometry,themes,thumbnails,presenter and browser
  print rendering. Extracting common UI must not change deck schema or behavior.
- LaTeX:filenames,mainFileId,per-file Y.Text,inclusion syntax,preamble,project validation
  and compiler request. Sidebar ordering never silently rewrites main source.
- HTML:existing rich-text fragments and editor lifecycle;future multi-part HTML
  structure/export policy remains to be designed. Do not require an HTML rewrite
  as a condition of delivering multi-file LaTeX.

## CList and hosted delivery

Prefer one canonical shared source with a versioned browser artifact used by CList
and the hosted editor. If server deployment copies an artifact,record source/version
and synchronization procedure;do not fork its algorithms into server-generated strings.
Keep project serializers/validators consistent too. Claude coordinates compatible
hosted releases;public capability flags are evidence of advertisement only.

Shared helpers stay on demand through the relevant editor dependency groups. No new
core/foundation startup payload,no eager CDN/framework/Node requirement in the browser.
Authentication/roles/revocation remain server enforced;read-only controls and mutation
adapters also reject edits. UI availability is not authorization.

## Documentation and validation required for each extraction

Add an entry below with actual API/source path,consumers,adapters,state ownership,
events/disposal,permission/error behavior,artifact distribution and test coverage.
Document limitations and unimplemented consumers explicitly;do not publish periodic
reports or test logs just to satisfy this reference.

First prove existing Slides behavior remains unchanged,then add LaTeX as the second
consumer. Test independent active parts,remote changes,stale callbacks,read-only
attempts,cleanup and failed operations. Distinguish pure/controller/mock tests from
real browser/provider/storage evidence. User runs affected browser/normal checks.

## LP01a source audit and initial extraction boundary (2026-12-15)

CList-side inspection complete;interfaces below remain proposed until implementation
and Claude delivery agreement. No runtime change or test result claimed here.

Direct reuse:
- Existing document connection/preparation,invitation policy,editor park/restore,
  reference and Save controllers remain the integration path. Keep their current
  borrowed-document/ownership differences;do not merge whole lifecycles merely
  because both have a cleanup loop.
- slide-order.js already supplies pure order algorithms. Leave its behavior in Slides;
  only a future consumer with an explicit order should share/extract it further.

First extraction candidates:
1. A DOM-free part-selection transition derived from editor.js's
   reconcileSlideSelection/setSlideSelection/selectSlide. Proposed input is ordered
   valid IDs plus local active/selected/anchor IDs and explicit selection intent.
   Return detached local state;never mutate Yjs or select a part for remote users.
   Preserve Slides multi/range selection;LaTeX uses single selection. Empty/deleted
   active selection must be explicit,not an undefined-ID fake part. Slides' existing
   nonempty-deck policy remains in its adapter.
2. A keyed part-list view derived from slide-views.js outline rows and editor.js list
   reconciliation:stable row identity,label/active/selected updates,remove obsolete
   rows,owned callbacks,focus and disposal. Accept content/thumbnail adapters rather
   than importing slide canvas rendering. Extract when both consumers' requirements
   are concrete;selection extraction does not require a universal toolbar now.

Selection and command availability differ:read-only holders may browse files;
mutation checks must reject edits regardless of button state. A future common list
must not reuse Slides' presenting/canChange flag as a universal permission decision.

Keep these in adapters:
- Slides stopDrag/object selection,rank writes,shape/text cloning/backgrounds/notes,
  Y.XmlFragment undo scope,nonempty-deck rule,render/presenter/print.
- LaTeX path validation/main-file choice,source Y.Text binding/undo,duplicate-name
  conflict policy,project snapshot and compile/export.
- HTML existing single-document lifecycle/content insertion. It is a prospective
  consumer of common parts,not a requirement to add multi-page HTML in this task.

Preferred delivery proposal:canonical small plain-JavaScript browser modules under
js/editors/shared/,imported into Slides' existing build and dynamically loaded by
LaTeX only with its editor. Hosted LaTeX receives the same versioned artifact/source;
Claude must confirm packaging/CSP paths. No eager script or mandatory framework.
Record source/artifact version and consumers here when interfaces are implemented.

Extraction gate:preserve existing Slides selection/range/move/remove/focus behavior
with its real controller tests and user browser checks before introducing LaTeX as
second consumer. No wholesale Slides rewrite or schema change is required.

## Implemented common APIs

### Part selection (LP02a first slice,2026-12-15)

Source:`js/editors/shared/collaborative-part-selection.js`. Consumer:Slides
`src/editor.js`;LaTeX project controller now also consumes single-selection; HTML not yet adapted. Plain browser ES module;
its folder's dependency-free package.json declares module format for Node/tooling,
not a requirement to run Node in a browser. Slides build embeds the same source;
no separate eager script or startup manifest group added. Hosted deployment pending
Claude coordination;no claim the new helper is deployed there.

API:
- `reconcilePartSelection(ids,previous,{multiple=true,reset=false})` returns local
  `{activeId,selectedIds,anchorId}`. IDs are stable strings in adapter display order.
  Removed active falls back to first valid ID;missing selections/anchor reconcile.
  Empty IDs return null active/anchor and empty selection,never a fabricated part.
  `reset` handles adapter-driven active changes;single mode retains one selection.
- `selectPart(ids,previous,id,{multiple=true,range=false,additive=false,toggle=false})`
  handles ordinary,anchored range,Ctrl/Cmd and additive-range selection. Unknown IDs
  only reconcile current state. Toggle preserves at least one selection when parts
  exist. Single mode ignores range/toggle. Arrays returned are fresh;inputs untouched.

No DOM,Yjs,permission checking,content,network or shared writes. Adapters must apply
read-only/mode/resource guards and own rendering,focus,object selection and mutation.
Display-order selection is not a rule for compiled-document order. Invalid ID lists
throw TypeError;normal controller/view error policy remains caller responsibility.

Slides keeps thin wrappers for existing names/variables and its nonempty-deck policy;
all create/duplicate/remove/rank/undo/presenter code remains unchanged. Keyed rows are now extracted and used by Slides outlines and the LaTeX project view.

Validation:122 Node tests across27 files pass (Slides tests plus shared selection and
source inventory);Vite embedded build passes. Pure shared cases exercise removal,
empty selection,reset,range/toggle,single mode and independent/frozen inputs. Actual
built editor browser fixture awaits user confirmation;Node/build success alone does
not prove native selection or collaboration. No server/live writes or browser agent.

User fixture:`https://localhost:51888/tests/slides-multiple-selection.browser.html?v=2026-12-15.5`.
Expected PASS begins "Shared part selection" and covers Ctrl/Cmd/range,keyboard,
batch move/duplicate/delete,undo/redo,object/notes preservation and group dragging.
Normal CList:Slides opens;add/select/reorder/duplicate/delete/undo still work.


## Keyed rows and LaTeX project adapters (2026-12-15)

`keyed-part-list.js`: createKeyedPartList({container,createRow,updateRow,destroyRow}).
createRow(item,{isCurrent}) returns {element,focusTarget?}; sync(items) retains and
reorders rows by stable id. Removed/replaced rows expire their handlers, including
when an ID is reused. focus(id) and destroy() complete the small shared API. Labels,
selection and permissions remain adapter-owned. Slides outline uses this source in
its embedded build; LaTeX view imports it directly. No runtime Node dependency.

LaTeX-specific modules, also reusable by hosted LaTeX:

- latex-project-contract.js: data-only validation/default snapshot/compile snapshot.
- latex-project-yjs.js: explicit new-document construction and read-only snapshot
  extraction. Reading unsupported/legacy documents never creates a source/template.
- latex-project-operations.js: guarded synchronous create/rename/remove/restore/main.
  Stable IDs/source Y.Text survive rename and recoverable removal. Main removal
  requires a replacement in the same transaction. Concurrent name conflicts remain
  visible and block compile; explicit rename can repair them. No inclusion rewriting.
- latex-project-controller.js: local active-file selection, structural observation,
  read-only/current-resource guards and injected createBinding({element,text,fileId,
  readOnly,isCurrent}). Factory returns a resource with destroy() and optional focus().
  Late bindings are destroyed; same-text pending bindings coalesce. Caller owns
  provider/Y.Doc, permission enforcement and editor-specific binding/undo/presence.
- latex-project-view.js: shared keyed file controls, literal filenames, diagnostics,
  removed-file recovery and one editor host. No account or transport dependencies.

Native version1 data: latex-project Y.Map {schemaVersion:1,mainFileId}; latex-files
Y.Map keyed by stable IDs; each Y.Map has path, source Y.Text and removed boolean.
Active selection is never shared. Build compile snapshots only after validation;
mainFile derives from mainFileId, not active selection; active files sorted by path.
Native retained sources include tombstones; compile payload excludes them and IDs.
Initial limits:64 files,200000 UTF-8 bytes per source and total,128-character names/
IDs. Server validation and execution isolation are independent requirements.

Canonical source is js/editors/shared/; keep relative imports together. Slides
bundles these modules at build time. Hosted consumers should use the same source
or a build artifact from the matching revision, not a copied alternate algorithm.
Future HTML editors can reuse keyed rows/selection; LaTeX filename/compile rules
are domain-specific and must not become generic HTML requirements.

Local preview uses actual CodeMirror/Yjs without a provider; it does not prove
hosted collaboration, invitation enforcement, PDF output, native save or recovery.

## CList project production adapters — 2026-12-16

`js/editors/latex/latex_project_binding.mjs` dynamically imports the canonical shared
controller/view and wraps its active CodeMirror binding in a stable editor facade.
The lifecycle waits for provider sync before legacy/project detection. The facade
provides active state/dispatch/focus plus detached projectSnapshot/compileSnapshot,
activeFileId and compileSignature. Project model changes invalidate PDF ownership;
local tab selection does not. Destroy removes the update observer, per-file binding
and shared view; the existing lifecycle separately owns provider/Y.Doc/references.

`latex_project_reader.mjs` uses the same shared view/controller with readOnly:true,
a literal-pre source binding and the existing PDF reader controller/view. File
selection is local, text observers follow live changes, optional PDF export captures
all project sources/main and retains existing freshness/auth/error guards. No shared
model repair or seed on reader/open. Neither adapter creates additional providers.
These are LaTeX-specific bindings around the reusable shared components; hosted
consumers may supply their existing textarea adapter. Shared module bytes are unchanged.

Server capability versions are descriptive creation gates, not access authority.
Only existing owner creation sends a validated captured seed; server validation is
still required. No active-file-to-project migration or native Save/Load claim in
this integration slice. Browser fixture and live service checks remain user-pending.

## Whole-project persistence adapters (LP06,2026-12-17)

`latex_project_files.mjs` owns the native .clatex codec and delegates all project
rules to the canonical contract. Format clist-latex-project-v1 wraps a version1
project, title and references. `latexProjectFileOutput` returns the shared typed
{type,value,name}; parse/serialize detach all content and retain removed files.
`validateLatexProject` and `createLatexProjectDocument` now optionally accept
{allowNameConflicts:true} for recovery imports. Their default remains strict;
compiler/owner-seed callers still reject conflicts. These two canonical files have
new bytes relative to Claude's2026-12-16 report, but schema and default behavior are
compatible. Hosted artifact refresh should copy canonical sources together.

Generic persistence hooks: getFileContent supplies native disk output; optional
getNativeContent supplies typed PageStore/draft snapshots without changing ordinary
getContent (selected source for LaTeX) or publishing capture. Optional filename name
is honored, retaining an existing filename with a matching extension. Native type
routing uses nativeContentType/openDocument and the shared loader's explicit review.
The contentScope:'active-part' adapter keeps plain-source replacement/insertion
within the selected part and preserves project metadata/references/tags.

Resource lifecycle stages local projects without creating providers, pauses the
old source UI, waits for initial binding readiness and accepts only an owned mount.
Failure/expired load restores prior resource/reference data; success cleans the old
binding/provider/doc. Local imported Share uses the existing preparation and captured
whole-project owner seed, retaining its local resource through pending connection.
Draft callbacks capture resource identity and explicit references; no bodies enter
public state. This is targeted reuse, not a new persistence/storage backend.

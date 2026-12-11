# CList Write-Pane Editor Architecture

## Collab editor containment (2026-12-10)

Mount keeps collabDiv in column flex mode, with a shrinkable scrolling editor
zone. Shared write pane and tags row/input shrink within pane bounds. Preserve
internal scrolling and the bottom tags/Refs controls; do not force root block
display over its flex CSS. Fixture8 and full-app geometry confirmation pending.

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

## Save then create continuation (2026-12-10)

Collab review now awaits playSaveAndWait(current) from save-panel.js. A confirmed
saved result resumes captured creation once with success feedback; downloaded
means browser handoff and uses a download message. Closing/cancelling/failure or
changed original resource/content does not resume. The optional continuation is
private; ordinary saver method binding/no arguments and explicit retry remain.
This supersedes Save-and-stop below. Fixture24 and normal-flow confirmation pending.

## New Collab document review (2026-12-10)

Creation uses reviewCollabCreation in collab_creation.js and the shared dialog view
in collab_creation_view.js before replacing a nonempty Collab resource. Start
permits the existing action; Save opens playSave then stops; Cancel retains the
resource. Content/resource/caller changes expire old choices. Delayed seed and
connection controllers remain separate; no automatic save or start continuation.
Fixture17 and manual Start/Save/Cancel checks are user-pending.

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

Editors are registered in a global `editorHandlers` object defined in `editors.js`. Each key is the editor's internal identifier (e.g. `'texteditor'`, `'tinymce'`, `'etherpad'`, `'collab'`, `'latex'`). New editors add themselves by registering their handler at load time.

---

## Registering an editor

Each editor lives in its own `.js` file and registers itself in an IIFE so it doesn't pollute the global scope:

```javascript
(function () {
    editorHandlers['myeditor'] = {
        label: 'My Editor',
        icon: 'edit',
        contentTypes: ['text/html'],
        requiresAccount: false,
        initialize: () => { /* ... */ },
        getContent: () => { /* ... */ },
        loadContent: ({ type, value }, itemId) => { /* ... */ }
    };
})();
```

Add the new file to the appropriate editor group's `scripts` array in the
`app-feature-scripts` JSON manifest in `index.html`; declare group prerequisites in
`requires`. Preserve evaluation order; S03 still loads all editor groups before
feature controls are enabled. See [Startup sequence](startup.md).

---

## Required handler fields

| Field | Type | Description |
|-------|------|-------------|
| `label` | `string` | Human-readable name shown in the editor switcher (e.g. `'HTML (TinyMCE)'`) |
| `icon` | `string` | Material Icons name shown beside the label (e.g. `'web'`, `'notes'`, `'group'`) |
| `contentTypes` | `string[]` | MIME types the editor's `loadContent()` can genuinely accept, in preference order. Use `['text/html']` for rich editors, `['text/plain']` for plain text, both for editors that handle either. Drives editor routing/matching in `loadSavedPage()` and `populateLoadOptions()`'s auto-switch — see below. An empty array means "accepts no generic content at all" (see note below), never a wildcard. |
| `requiresAccount` | `bool` | `true` if the editor needs a kvstore account with permission `'e'` (e.g. Etherpad). `false` for built-in editors. Account-backed editors only appear in the switcher when a matching account exists. |
| `initialize()` | `function` | Set up and show the editor DOM. See contract below. |
| `loadDependencies()` | `function` (optional) | Return a promise for libraries required before mounting. The shared switch controller awaits it before changing the visible editor and rejects completion if the source session/editor changes. TinyMCE consumers use `ensureTinyMCE()`. |
| `getContent()` | `function` | Return the current editor content as a string. May be `async`. |
| `loadContent({ type, value }, itemId?)` | `function` | Insert content into the editor. `type` is a MIME type string. `itemId` is the feed item DOM id, used to attach a reference (optional). |

### Optional handler fields

| Field | Type | Description |
|-------|------|-------------|
| `setContent(value)` | `function` | **Optional, local editors only** (`requiresAccount: false`, content held in the browser — e.g. `texteditor`, `tinymce`). Fully replaces the editor body with `value`, unlike `loadContent()` which inserts at the cursor/selection. Not implemented by service/collaborative editors (Etherpad, Collab, LaTeX, collection editor) — there is no sane "replace" semantics when other people's edits may be live in the document, so those editors are only ever offered Insert when routed through `loadSavedPage()` (below) or `_offerContentTransfer()` (manual switch — see below). |
| `isActive()` | `function` | `requiresAccount` editors only: returns `true` if there's a live connection to resume even without a matching saved account (e.g. an active guest Etherpad session). Lets the switcher and "Load blank" list offer a way back in without a saved account. Also used by `editorHasActiveContent()` in preference to `getContent()` for these editors, since "active" means "has a live connection", not "has text". |
| `visible()` | `function` | Returns `false` to hide this editor from the switcher/"Load blank" list entirely (e.g. not registered or logged in). |
| `formats` | `{id, label}[]` | Populates the `#write-format` `<select>` in the write-pane toolbar (shown only when non-empty). Used by the collection editor (`collection-editor.js`) for its export-format picker. |

### Publication content getters

These optional methods have different callers; do not substitute one for another:

| Getter | Result | Caller and purpose |
|---|---|---|
| `getContent()` | Native content string; may be asynchronous | Native save and the fallback content path |
| `getPostContent()` | Post body string; may be asynchronous | `packagePost({forPublishing:true})` for social/blog posts |
| `getPublishContent()` | `{type, value}`; may be asynchronous | `_getWebPageEditorContent()` for To Web Page |

For example, the slides editor can retain its native saved document and supply
HTML separately for a post or a viewable web page. Integrations must await the
handler API rather than read the editor's mounting element. Request capture keeps
references and the title alongside the extracted content; it does not replace
service-specific editor APIs. See [publish_structure.md](publish_structure.md).

For collections, `readCollectionSaveFields()` owns control lookup, while
`captureCollectionSaveRequest()` snapshots `_draftItems` and collection metadata.
`readActiveCollectionDraft()` is the controller's view interface for preserving
newer edits. `persistCollectionSave()` does not read controls; `runCollectionSave()`
owns save status and reconciliation. The Collection editor is also reached through
Read > Collections and account Edit Feed Collection actions, including empty
collections. External members keep editable metadata fields but receive no resource
Edit action unless an owned resource and suitable editor are available.

### Required-field note — `contentTypes: []`

An empty `contentTypes` array (the collection editor) means "doesn't support generic
file/page content at all" — never a wildcard. It's excluded from every `contentTypes`-matching
path (`loadSavedPage()`, `populateLoadOptions()`'s auto-switch) and only ever reached through
its own structured My Collections flow.

The Event editor (`js/calendar/event-editor.js`) is the same: `contentTypes: []`, so it's never
auto-switched into by a generic file/page load. It does, however, have a `loadContent()` —
reached only via a thread's or feed-container header's `arrow_right` button
(`loadContentToEditor`) while the Event editor is already the active one — that button is
reserved for those batch-level exports; individual feed items (calendar rows included) never
carry it, only "Write about this" below (see `docs/feed-structure.md`). It tries
`_detectCalendarEventFromHtml()` (structural-marker detection only — schema.org Event microdata
or a bare `<time datetime>`, no guessing from prose) to populate the event's fields directly; on
no match, it appends the incoming content into the Description field instead. Either way it
pushes a reference, exactly like every other editor's `loadContent` — see
`docs/feed-structure.md`'s Calendar note and `docs/data-contracts.md`'s Calendar section for the
`references` field this populates.

The Event editor also has `insertLink`/`insertLinkVia`, for the per-item action every feed item
actually has — calendar rows included: "Write about this" (`clistAnnotate`, `annotate.js`), the
`arrow_forward` button in each item's `clist-actions` bar. These always append the
(already-attributed) quote into the Description field — never through
`_detectCalendarEventFromHtml()`, since a quoted selection or status summary is never structured
calendar markup — and push the reference, same as `loadContent`'s fallback branch.

---

## `initialize()` contract

`initialize()` is called by `initializeEditor(editorType)` in `editors.js`, which first hides all other editor divs. It must:

1. Set `currentEditor = 'myeditor'`
2. Create the editor DOM inside `#write-pane-content` if it doesn't exist yet; show it
3. Create a `#myeditor-references` div (class `allReferences`) after `#write-pane-content` if it doesn't exist
4. Call `loadPredefinedContent('myeditor')` to consume any content waiting in `pendingContent`
5. For **local editors** (not service-backed): wire up draft auto-save and offer draft restore — see Draft Auto-Save below

After `initialize()` returns, `initializeEditor()` automatically calls `updateEditorIndicator()` to update the command-bar label.

---

## Content flow — `pendingContent`

Content is passed into a newly initialized editor via the module-level variable `pendingContent`:

```
{ type: 'text/html' | 'text/plain', value: string }
```

**Set by:** `switchToEditor(editorType, carriedContent)`'s `carriedContent` parameter. Callers: `_offerEditorChoice()`, `loadSavedPage()` (switching-editor branch), the three transfer buttons in `_offerContentTransfer()` ("Insert" only — see below), and a few service files that deliver loaded file/URL content directly (`dropbox.js`, `collections.js`).

**Consumed by:** `loadPredefinedContent(editorType)` inside `initialize()`. It reads `pendingContent`, clears it, and calls `handler.loadContent(content)`. After this call `pendingContent` is always `null`.

If `pendingContent` is `null` when `initialize()` runs, the editor starts empty (or restores a draft — see below).

**Caution:** delivering content this way does **not** by itself clear the target editor's
parked page/references (see "Running per-editor state" below) — `switchToEditor()` restores
whatever was last parked for that editor *before* `pendingContent` is consumed. Callers that
load content unrelated to any previously-tracked page must call `setLoadedPage(null)` (and,
if appropriate, `clearReferences()`) themselves afterward, the way `loadSavedPage()` and
`_offerEditorChoice()` already do. `dropbox.js` and `collections.js`'s direct
`switchToEditor('tinymce'/'texteditor', { type, value })` calls (loading a dropped file or a
fetched URL straight into an editor) now do this too.

---

## Running per-editor state

Each editor keeps its own independent "page" and "references" state, so switching away from
an editor and back resumes exactly what was there before — switching editors no longer wipes
anything. This is coordinated by `editor-switch.js`, using plain transitions in `editor-state.js`:

- **`CList.state.editorSwitching.parked`** — a plain object keyed by `editorStateKey(editorType, account)`
  (`` `${editorType}:${account.key}` `` for account-backed editors, so two different accounts
  on the same editor type — e.g. two Etherpad logins — get separate entries; otherwise just the
  bare `editorType`). Each entry holds `{ page, references }`. **In-memory only** — lost on
  reload, same as `currentEditor`/`currentLoadedPage` always have been.
- **`_parkCurrentEditorState()`** — snapshots `currentLoadedPage` and the current references
  list (a detached structured clone) into the parked map under the *outgoing* editor's key.
- **`_restoreEditorState(editorType, account)`** — looks up the *target* editor's entry and
  calls `setLoadedPage(parked.page)`, or resets it to `null` if the target has never been
  visited. For references, it defaults to `setReferences(parked.references)` (or `[]` if never
  visited) — **unless** the target handler is a live collaborative editor, in which case it
  calls the handler's `resyncReferences()` instead of trusting the parked snapshot. See
  "Collaborative editors: per-document reference resync" below.

Both are called from inside `switchToEditor()` itself (park the outgoing editor, then restore
the target) — see below. Callers that want to set a specific page right after switching
(`loadSavedPage()`, `_offerEditorChoice()`) call `setLoadedPage()` again immediately afterward,
overriding whatever got restored.

### References are a single global list, swapped on switch

`references.js` was **not** rearchitected to be per-editor-aware — `window.CList.state.references`
and the `#clist-references-panel` DOM stay a single global array/panel, exactly as before. The
eight existing call sites of `pushReference()`/`getReferences()`/`clearReferences()`
(`tinymce.js`, `ui.js`, `publish.js`, `hypothesis.js`, `dynamicp2p.js`, `annotate.js`,
`collab.js`, `collections.js`) are untouched and have no editor-awareness at all. Instead,
`editor-switch.js` swaps the array's *contents* wholesale via a new function:

```js
setReferences(list)   // references.js — replaces window.CList.state.references,
                       // re-renders the panel, shows/hides the References button
```

So "per-editor references" works by park/restore swapping the same single list in and out as
you switch editors — not by maintaining N separate lists live at once. On top of that,
`loadSavedPage()` and `offerReplaceOrInsert()` (2026-10-30) explicitly call
`setReferences(page?.references || [])` — or, for Insert, merge via `pushReference()` — whenever
they land content from a `page` record that itself carries a `references[]` array (e.g. a page
saved to "CList (IndexDB)" via `page-store.js`, which now persists `references` alongside
content). So a **page** switch *within* the same editor now does restore that page's own saved
references, as long as it goes through `loadSavedPage()`; a bare `setContent()`/`loadContent()`
call from somewhere else that bypasses `loadSavedPage()` still won't touch references on its own.

### Collaborative editors: per-document reference resync

Collab and LaTeX layer a second mechanism on top of the park/restore swap above, because they
have a problem park/restore can't solve alone: their Hocuspocus connection (and the Yjs
`clist_refs` `Y.Map` it syncs) **stays alive in the background** after the user switches to a
different editor — it's only torn down when `connectToDoc()` opens a *different* document in
the same editor. While a document stays open elsewhere, its Map keeps changing as other people
edit it, so a snapshot parked at switch-away time can go stale the moment anyone else touches
that document's reference list.

Both `collabHandler` and `latexHandler` expose two extra methods for this:

```js
getDocId: () => currentDocId,          // the doc currently connected, or null/undefined
resyncReferences: () => {
    setReferences([]);
    sharedRefs.forEach((jsonStr) => { /* pushReference(JSON.parse(jsonStr)) */ });
},
```

`_restoreEditorState()` calls `resyncReferences()` instead of restoring the parked snapshot
whenever `getDocId()` reports a live connection — rebuilding the global reference list directly
from the Map's current, authoritative state rather than a point-in-time copy.

Two more pieces keep this correct:

- **Reset on connect** — `connectToDoc()` calls `setReferences([])` before building the new
  `Y.Doc`, so connecting to a *different* document (same editor) starts clean instead of
  carrying over the previous document's references; the sync that follows repopulates the list
  from that document's own `clist_refs` Map.
- **Observer gated to the visible editor** — `sharedRefs.observe()`'s callback only calls
  `pushReference()` when `currentEditor` matches that handler (`'collab'` or `'latex'`). Without
  this guard, a Collab doc and a LaTeX doc connected at the same time would both keep writing
  into the single global reference list regardless of which one is actually on screen.

This only applies to Yjs-backed collaborative editors. **Etherpad has no equivalent** — it's a
cross-origin iframe embed of an external server with no CRDT/push channel and no live DOM
observability, so each collaborator's references stay purely local with no way to reconcile.
Documented as a deferred known limitation in `/srv/TODO.md`; see "Known gaps" below.

### Manual switch: content-transfer prompt

The editor-switch picker (`_populateBuiltInEditors()` / `_populateAccountEditors()`) routes its
button clicks through `_switchToEditorFromPicker(editorType, account)` instead of calling
`switchToEditor()` directly:

- If the outgoing editor has no content worth asking about (`editorHasActiveContent()`
  returns false), it switches straight through — no prompt.
- Otherwise it calls `_offerContentTransfer(targetKey, account)`, which renders into the
  editor-switch overlay: **Overwrite** (only if the target has `setContent`) replaces the
  target's content *and* references with the source's; **Insert** (only if the target has
  `loadContent`) appends the source's content at the cursor and **unions** references
  (deduped by `url`, the same rule `pushReference()` uses); **Don't transfer** switches with
  no content change, leaving whatever `_restoreEditorState()` resumed for the target intact;
  **Cancel** reopens the picker without switching.

This prompt is deliberately scoped to the picker only. Forced, content-type-driven switches
(`_offerEditorChoice()`, `loadSavedPage()`'s switching-editor branch, `_doLoadBlank()`) call
`switchToEditor()` directly and skip it — in those cases the source editor can't even hold the
new content, so there's nothing to ask about.

---

## Content loading — `window.CList.loaders`

The Load button opens a right-pane list built from the `window.CList.loaders` registry — an **ordered array** of loader objects. The first service file that loads creates it (`window.CList.loaders = window.CList.loaders || []`), and each file pushes its own entries (e.g. `files.js`, `dropbox.js`, `chatgpt.js`).

### Registering a loader

Add an entry by pushing to `window.CList.loaders` from any `.js` file:

```javascript
(function () {
    window.CList.loaders = window.CList.loaders || [];
    window.CList.loaders.push({
        label: 'My Source',
        icon:  'source',            // Material Icons name, or set logoSrc for a masked SVG
        load:  async () => {
            // fetch or generate content…
            return { type: 'text/html', value: '<p>…</p>' }; // or null to cancel
        }
    });
})();
```

Entries appear in registration order. Built-in loaders are registered in this order:
`editors.js` → "Load blank", "Load template" · `files.js` → "Load from file" · `chatgpt.js` → "Generate template"

### Automatic editor selection

After a loader returns content, `populateLoadOptions()` checks whether the current editor's `contentTypes` covers the returned `content.type`. If not, it searches `editorHandlers` for the first non-account editor that does and calls `switchToEditor()` automatically — no confirmation needed for a lossless switch.

This means:
- Loading or generating an **HTML** file/template auto-switches to TinyMCE (or whichever HTML editor is registered first)
- Loading a **plain-text** file/template auto-switches to the plain-text editor
- `loadFile()` benefits from this too: loading an `.html` file picks TinyMCE; loading a `.txt` file picks the text editor

If no suitable editor is found (e.g. an unrecognised MIME type), the user is warned that HTML tags will be stripped and asked to confirm before loading into the current editor.

### Type-aware routing with a replace prompt — `loadSavedPage()`

`populateLoadOptions()` above is the generic flow: a loader returns content once, and
at most an automatic lossless editor switch happens. Some sources instead need to land
in a *specific* saved document identity (so a later edit is understood as "updating
this same page", not just "some content") and may need to ask the user how to combine
the incoming content with whatever the target editor already holds. For that case, call
`loadSavedPage(content, page)` directly instead of going through a loader:

- `content` — `{ type, value }`, same shape as everywhere else.
- `page` — the saved-page record (must carry at least `url` and `title`); passed through
  only to drive the "currently loaded page" indicator (see below), not interpreted
  otherwise.
- `renderTarget` — optional DOM element to render the New/Replace/Insert/Cancel prompt
  into if one is needed. Defaults to the right-pane load list
  (`window.CList.ui.view.loadOptions`); My Pages passes its modal body instead (see
  below), since that's where its own list is showing.

`loadSavedPage()`:
1. Finds editors whose `contentTypes` include `content.type`; keeps the current editor
   if it qualifies, otherwise picks the first non-account editor that does.
2. If the target editor isn't the current one, switches to it via `switchToEditor()`
   (which starts empty) and loads directly.
3. If the target editor is current and empty, loads directly.
4. If the target editor is current and **not** empty, calls `offerReplaceOrInsert()`,
   which renders a prompt into `renderTarget` with up to four choices: **New** (blank
   the editor via `setContent('')`, then load — only offered if the handler has
   `setContent`), **Replace** (`setContent(content.value)`, keeps draft/tag state —
   only offered if `setContent` exists), **Insert** (always offered — `loadContent()`,
   cursor-insert, mixed content), **Cancel** (re-opens the My Pages modal).

Whichever path completes an action calls `closeLoadSurfaces()`, which closes both the
right pane and the generic modal (`#generic-modal`) — harmless no-op for whichever of
the two wasn't open, so this works regardless of where the picker UI actually lives.

Currently used by: the "Load into editor" action on standalone pages in **Load → My
Pages** (`collections.js`), for pages published via Post → "To Web Page". My Pages
renders its own list (and, via `renderTarget`, the replace/insert prompt) inside a
wide centered modal — see **`showModal()` wide mode** below — rather than the
right-pane load list, since the list can get long and each row carries several action
buttons.

### `showModal()` wide mode

`showModal(content, opts)` (`interface.js`) is the app's generic modal — a full-screen
dimmed overlay (`#generic-modal`) centering a `#modal-content` box that sizes to fit
its content by default (`max-width`/`max-height: 92vw/92vh`). Passing `{ wide: true }`
adds the `modal-content--wide` class, which fixes the box at `80vw` × `80vh` instead of
shrinking to content — used for lists that need consistent room regardless of how many
items they hold. `content` can be a string (`innerHTML`) or a DOM element (appended).
Calling `showModal()` again replaces any modal already open.

Passing `{ hideDefaultClose: true }` skips `showModal()`'s own absolutely-positioned
plain-text "Close" button, for callers that render their own header/close UI instead
(e.g. the My Pages modal's `.modal-header-row` — see `docs/collection-publishing.md`).
Callers that pass no `opts` (`etherpad.js`, `collab.js`) are unaffected and still get
the default Close button.

### "Currently loaded page" indicator

When content lands via `loadSavedPage()` through the empty-editor path, or the New/
Replace choice in the prompt (not Insert, and not the generic `populateLoadOptions()`
flow) — or a collection is loaded into the Collection Editor from My Pages —
`setLoadedPage(page)` stores the **whole** My Pages row object (`{...page}`, not just
`{url, title}`): `kind` (`'page'`, `'collection'`, `'local-page'`, or `'file'`), `url`,
`title`, `serviceId`, `service`, `accountInstance`, `publishedAt`, and either `pageKey`
+ `mimeType` (standalone pages) or `collectionKey` + `format` (collections). A `'file'`
record (set when content is loaded from the local filesystem or Dropbox — see
`files.js`'s `restorePostContent()`, `dropbox.js`'s `_openInEditor()`) only ever carries
`kind` and `title` — never a publication-location field, by construction, since a
loaded file has nowhere to republish to. This is the record Republish and the Post-time
overwrite/new-version prompt both key off of.

`updateLoadedPageUI()` (renamed from `updateLoadedPageIndicator()`) shows/hides
`#loaded-page-indicator` (inside `#editor-state-row`, directly above `#write-title-row`
— see `docs/ui_components.md`'s "Current-editor-state bars" section) based
on whether `currentLoadedPage` is set at all, and **separately** toggles
`#republish-button`'s visibility based on whether `currentLoadedPage` actually carries a
publication location (`currentLoadedPage.service || .serviceId || .url ||
.publicationUrl`). These are two different conditions, not one unit: a `'file'` load (or
a `'local-page'` that has been saved locally but never published) shows the indicator
but not Republish, since there's `currentLoadedPage` data to display a label for but no
publication location to republish to.

**General principle:** any interface element whose state should depend on "does this
editor's content have property X" must check for the actual data field on
`currentLoadedPage` (the per-editor record in the Editor States Array — see "Running
per-editor state" above), not an ad-hoc `kind` comparison. `kind` is appropriate for
cosmetic/labelling choices only (e.g. the indicator's "Loaded file: …" vs. "Loaded: …"
text prefix), never for gating whether a feature is available. The Republish button is
the canonical example: it was originally gated on `kind !== 'file'`, which only happened
to work for the one case it was written for; checking for an actual publication-location
field instead also correctly handles the never-published `'local-page'` case, and will
keep handling any future `kind` that has no publish target without needing a matching
special case.

The indicator's label also shows the **publication URL** and **format** when known:
`currentLoadedPage.publicationUrl || currentLoadedPage.url` (the latter is set directly
on remote `'page'`-kind records; the former is stamped onto local-page records by
`publish.js` right after `recordPublication()` succeeds, since those records don't
otherwise carry a URL/format of their own) and `currentLoadedPage.format`.

Cleared (`setLoadedPage(null)`) by the "Load blank" loader (`_doLoadBlank()`) and by
the two collection load paths that pull in an *external* collection (not one of ours)
— the "Load from URL" dialog and `window.loadCollectionText`. **Not** cleared by
switching editors any more: `switchToEditor()` now *parks* the outgoing editor's page
(and restores the target editor's own previously-parked page, or `null` if the target
has never been visited) — see "Running per-editor state" above. Callers that need a
specific page set right after a switch (`loadSavedPage()`, `_offerEditorChoice()`) call
`setLoadedPage()` again immediately afterward to override whatever got restored.

### Republish button — `#republish-button` / `playRepublish()`

Shown next to `#post-button` whenever `currentLoadedPage` carries a publication
location (see "Currently loaded page" indicator above) — not merely whenever
`currentLoadedPage` is set. `playRepublish()`
(`js/publishing/publish.js`) dispatches the same way `playPost()` does: if
`currentLoadedPage.kind === 'collection'`, it calls `window.republishCollection()`
(`js/collections/collections.js`); otherwise it republishes the standalone page directly via the
bin publisher's `update()` adapter method. Either path saves the current editor
content to the page's *existing* published URL — no new kvstore entry is created, and
no second published URL exists afterward. See `docs/collection-publishing.md`'s
"Republish, and overwrite vs. new version at Post time" section for the full
Post-time overwrite/new-version flow this feeds into.

---

## Save destinations — `window.CList.savers`

The Save button opens a right-pane list built from the `window.CList.savers` registry — an **ordered array** of saver objects defined in `publish.js` and extended by service files.

### Registering a saver

Add an entry by pushing to `window.CList.savers` from any `.js` file:

```javascript
(function () {
    window.CList.savers = window.CList.savers || [];
    window.CList.savers.push({
        label: 'Save to My Service',
        icon:  'cloud_upload',            // Material Icons name, or set logoSrc for a masked SVG
        save:  async () => {
            // fetch content via packagePost(), push to service, etc.
        }
    });
})();
```

Entries appear in registration order. The built-in saver is registered in `files.js`:
`files.js` → "Save to local file"

Account-backed savers (e.g. Google Drive, Dropbox) register here too; their `save()` function handles any account lookup internally.

---

## Drag-and-drop reference attribution

When the user opens an external page via `openInBrowser()` (any "Open in browser" button), CList stores a reference object for that URL in `window.CList._openedWindowRefs`. If the user then drags content from the popup into an editor, a `drop` event handler calls `window._attributeDroppedContent(url)`, which looks up the stored reference and calls `pushReference()` to add it to the references panel.

**Every editor must wire a `drop` listener** so that attribution works. The listener must be added in capture phase (`true` as the third argument) so it fires before the editor's own drag handling (which may call `stopImmediatePropagation`).

### Iframe-based editors (e.g. TinyMCE)

Add the listener to **`editor.getDoc()`** (the iframe's document), not the body, in `init_instance_callback`. The doc-level capture listener fires before any body-level handler TinyMCE may have registered:

```javascript
init_instance_callback: function (editor) {
    editor.getDoc().addEventListener('drop', function(e) {
        const dt = e.dataTransfer;
        if (!dt) return;
        const url = window._extractDropUrl(dt.getData('text/uri-list'), dt.getData('text/html'));
        window._attributeDroppedContent(url);
    }, true);
},
```

### DOM-based editors (e.g. TipTap / ProseMirror, plain textarea)

Add the listener to the **editor's container element** in capture phase. For a `<textarea>`, listen on the textarea itself; for TipTap, listen on the `#collab-editor-container` wrapper. Guard against re-wiring with a data attribute:

```javascript
if (!editorDiv.dataset.draftWired) {
    const editorEl = document.getElementById('my-editor-container');
    editorEl.addEventListener('drop', function(e) {
        const dt = e.dataTransfer;
        if (!dt) return;
        const url = window._extractDropUrl(dt.getData('text/uri-list'), dt.getData('text/html'));
        window._attributeDroppedContent(url);
    }, true);
    editorDiv.dataset.draftWired = '1';
}
```

### How attribution resolves the source

`_attributeDroppedContent(url)` (defined in `ui.js`) uses this priority:
1. **URL match** — if `text/uri-list` or an `href` in `text/html` is extracted from the drop, the stored ref for that URL is used.
2. **Last-opened window** — if the drop contains only plain text (no URL in the drag data), `window.CList._lastOpenedWindowRef` is used. This is set each time `openInBrowser()` is called, so a plain-text drag from the most recently opened popup is correctly attributed.
3. **Nothing** — if neither is available, no reference is added.

---

## Draft auto-save — local editors only

Local editors (those where `requiresAccount: false` and content is held in the browser) should auto-save their content to `sessionStorage` so a page reload doesn't lose work. Service-backed editors (e.g. Etherpad) manage their own persistence server-side and do not need this.

### Three things to implement

**1. Debounced save on content change**

Wire up a listener after the editor DOM is created. Use the `debounce` helper from `utilities.js` with a 1-second delay. Guard against re-wiring on subsequent `initialize()` calls with a data attribute:

```javascript
if (!editorDiv.dataset.draftWired) {
    editorDiv.addEventListener('input', debounce(() => {
        saveDraft('myeditor', /* get current content */);
    }, 1000));
    editorDiv.dataset.draftWired = '1';
}
```

For editors that don't fire DOM `input` events (e.g. TinyMCE), use the editor's own change callback instead.

**2. Offer to restore on initialize**

Check `pendingContent` *before* calling `loadPredefinedContent`. If nothing was waiting, offer to restore the saved draft:

```javascript
const hasPending = !!pendingContent;
loadPredefinedContent('myeditor');
if (!hasPending) offerDraftRestore('myeditor', 'text/plain');
```

`offerDraftRestore()` captures the sessionStorage body/references and destination handler, then asks through the shared dialog view. Restore loads that captured editor and its references once; Discard removes the unchanged stored draft. A newer switch, file load, saved record or typed body prevents stale restoration. Malformed stored references and storage failures produce visible feedback. If there is no draft, it does nothing. The storage format and editor-name keys are unchanged; the prefix is `CList.keys.EDITOR_DRAFT_PREFIX`.

**3. Clear on Load blank** — handled centrally

`clearDraft(targetKey)` is called automatically in `_doLoadBlank()` when the user picks "Load blank" (via `playLoadBlank()` → `_confirmAndLoadBlank()` → `_doLoadBlank()`). No per-editor code needed.

### Draft helpers (defined in `editor-switch.js`)

| Function | Description |
|----------|-------------|
| `saveDraft(editorKey, value)` | Write `value` to `sessionStorage` under `clist_draft_<editorKey>`. No-op if value is empty. |
| `clearDraft(editorKey)` | Remove the draft from `sessionStorage`. |
| `offerDraftRestore(editorKey, contentType)` | Check for a draft; if found, prompt the user and restore or discard. |

### Persistent cross-session drafts

`sessionStorage` is cleared when the tab closes, which covers accidental reloads but not longer absences. To support persistent drafts (surviving browser close):

- Switch `sessionStorage` → `localStorage` in the three helpers above
- Add a timestamp to the stored value and discard stale drafts on load (e.g. older than 7 days)
- Show a visible "Draft saved" indicator so users on shared computers know content is being persisted
- Call `clearDraft(editorKey)` on kvstore logout so drafts don't outlive the session intentionally
- Consider encrypting draft content with the user's kvstore `encKey` (already available via `crypto_utils.js`) for sensitive content

---

## Central infrastructure — what editors get for free

These are handled by `editors.js` and do not need to be implemented per editor:

| Feature | How it works |
|---------|--------------|
| **Editor switcher UI** | `populateEditorList()` builds the right-pane list from `editorHandlers` automatically. Runs on page load and after every `switchToEditor()` call. New editors appear immediately. |
| **Per-editor state park/restore** | `switchToEditor()` parks the outgoing editor's page/references and restores the target editor's own previously-parked state (or a blank slate) — see "Running per-editor state" above. No per-editor code needed. |
| **Manual-switch content-transfer prompt** | Picker clicks route through `_switchToEditorFromPicker()`, which offers Overwrite/Insert/Don't transfer when the outgoing editor has content — see above. No per-editor code needed; editors only need `getContent`/`loadContent` (and optionally `setContent`) as usual. |
| **Indicator button** | `updateEditorIndicator()` is called by `initializeEditor()` after every successful init. It reads `handler.label` and updates both the command-bar button and the `#editor-status` div in the right pane. |
| **Load blank clears draft** | The "Load blank" entry in `window.CList.loaders` opens `playLoadBlank()`'s type picker; `_doLoadBlank()` calls `clearDraft(targetKey)` once a type is chosen (and confirmed, if the current editor had content). |
| **Account-backed editor listing** | Editors with `requiresAccount: true` appear in the switcher only when the user has a kvstore account with permission `'e'` and a matching `type` field. No extra code needed. |

---

## Known gaps

- **Etherpad has no live reference sync**: Collab and LaTeX keep each document's reference list
  authoritative via the shared Yjs `clist_refs` Map (see "Collaborative editors: per-document
  reference resync" above); Etherpad has no CRDT/push channel to do the same, so collaborators
  editing the same pad can end up with different reference lists with no way to reconcile.
  Deferred — recommended future fix is embedding a delimited references block directly in the
  pad's own text content, so it propagates through Etherpad's own sync. See `/srv/TODO.md`.

## Content-first local file recognition

`files.js` reads bytes in both browser picker paths and delegates to
`file-recognition.js`. It decodes UTF-8/UTF-16 text and inspects validated JSON/XML
structures or binary signatures before routing. `loadSavedPage` also applies this
recognition for text from other loaders (including Dropbox and URL loads), then
uses the existing editor registry and overwrite choices. Saved local editor metadata identifies compatible representations; users still
choose an editor before any overwrite review.
Collections use `openParsedAsCollection`, including when logged out; an existing
collection draft requires an explicit Open collection/Cancel decision. Unmarked
HTML lists retain the collection-versus-HTML choice rather than being assumed to
be a collection. Unknown JSON/XML opens as exact Text content.

Editors may provide `getFileContent(): {type, value}` for a self-describing local
file without changing `getContent()` or their publishing API. Annotations use
`application/vnd.clist.annotation+json` (`clist-annotation-v1`) and restore the
primary target, convergent references and body. Their Insert/Replace choices remain
in the shared loader. Document local saves keep their HTML wrapper and include
inert metadata for exact original editor content/title/references. New collection
exports identify themselves in all six supported output formats, including empty
collections. Old anonymous annotation HTML cannot always be distinguished from a
document: it has no annotation marker and remains a normal HTML document.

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
content through `loadPredefinedContent`. Initialization failures retain that queue
for retry. Node annotation tests exercise the real switch and initialize functions
with delayed/rejected TinyMCE startup. The browser fixture also exercises the real
queued-content switch (editor widgets remain mocked) and explicit HTML fields.
Rerun the fixture for this revision; previous PASS results predate the startup fix.

Legacy CList HTML quote recovery recognizes the exact quoted-citation form
`Author wrote: "quote" [linked citation]` within a post paragraph. It restores
that source URL and author when opening in Annotate, and deduplicates repeated
citations without rewriting the saved body. Ordinary body links are not promoted
to targets. A feed name absent from an old file is not inferred from the URL,
author or active feed; native annotation JSON and explicit HTML annotation fields
retain the saved feed. The browser fixture checks the supplied legacy quote's
URL/author, absence of fabricated feed metadata, and native JSON feed retention.

## Editor loading UI/state boundary

| Module | Responsibility |
|---|---|
| `editor-load-state.js` | Plain phase/generation transitions, representation variants and emptiness decisions with explicit inputs |
| `editor-load.js` | Shared `loadSavedPage` controller, payload/page capture, operation lifetime, selected handler inspection and application |
| `editor-load-view.js` | Editor/collection choices, existing-draft review, close/navigation surfaces and visible errors |
| `editors.js` | Editor registry, plain-text handler and existing feed-content insertion helpers |
| `editor-controls-state.js` | Plain Load/Blank phases and loaded-page presentation decisions |
| `editor-controls.js` | Captured loader/blank operations, loaded-page pointer, toolbar callbacks and compatibility entry points |
| `editor-controls-view.js` | Load/Blank/template/back controls, loaded-page/Republish display, toolbar buttons and close/error surfaces |
| `editor-state.js` | Plain switch phases, detached parked metadata, identity keys and reference merge rules |
| `editor-switch.js` | Picker/account capture, serialized mounts, transfer, queued content and guarded draft storage/restoration |
| `editor-switch-view.js` | Picker, transfer and draft controls, shared mount chrome, status indicator and error feedback |

`CList.state.editorLoading` holds only id, phase, selected target and error. Incoming
content/page records are cloned into a transient operation; neither body content nor
callbacks/credentials are serialized into UI state. Representation selection always
precedes draft inspection, including when the current editor is compatible. Captured
callbacks claim their stage before awaiting, reject duplicate/superseded actions,
and cannot apply an old review after a manual editor change. An old delayed draft
check cannot render over a newer selection. Cancellation and failure are explicit
phases. Editor initialization reports failure without marking a file loaded.

The view receives plain labels/capabilities and callbacks rather than reading editor
contents or executing writes. It reuses the existing collection-choice helper.
The controller preserves New/Replace/Insert behavior and native annotation/pending
content handling. Generation guards stop obsolete controller actions and metadata
updates; they do not cancel the existing service handlers' asynchronous DOM mounting.
Switching now uses the modules above. Mount requests are serialized; superseded
requests that have not started are skipped. A running legacy handler is allowed to
settle before the next mount, with metadata restored to that handler before it is
parked again. Failed initialization does not apply a transfer; failed queued-body
delivery retains the body for retry at its original target. Changing targets drops
the old queued body rather than delivering it to an unrelated editor.

Direct `initializeEditor()` calls retain their existing mount-only semantics and
preserve the selected account when reinitializing the same editor. Handler-owned
background work (including callbacks after initialize returns) remains outside
mount serialization. This does not establish cancellation of service DOM writes
or live collaborative connectivity. Load/Blank and loaded-page controls now use the controls modules above.

`CList.state.editorControls` contains only generation, phase, target and error.
Handlers, accounts and body snapshots stay transient. Loader buttons claim their
stage before awaiting and pass returned content to `loadSavedPage`. Rebuilding or
closing the panel, starting another file load, or changing editor/account/session
expires old callbacks and returned content. Existing self-managing service loaders
still render their own controls; their internal asynchronous work is not cancelled.

Blanking another editor first parks the outgoing page/references through the
existing switch controller. Blanking the current editor reviews its body and
metadata; newer typing/references/page state require another review. Cancel leaves
the draft intact; confirmed blanking clears its draft/tags/references/page and
reinitializes the target. Failed or superseded mounts cannot announce completion.
Internal switch closes preserve the owning blank operation; user pane closes do not.

`setLoadedPage`/`updateLoadedPageUI` remain compatibility entry points in
`editor-controls.js`. They retain the full extensible `currentLoadedPage` record,
use a pure presentation model and ask the view to render. File notices remain
transient; the existing publication-location fields govern Republish visibility.
Toolbar actions capture their editor/account/mount generation and reject stale
buttons. Generic registry/text-handler/feed insertion helpers remain in `editors.js`.

## Generic Save panel boundary

| Module | Responsibility |
|---|---|
| `save-state.js` | Plain destination-list and in-flight operation transitions |
| `save-panel.js` | `playSave`/`populateSaveOptions`, owner capture, guarded saver invocation and completion |
| `save-view.js` | Destination labels/icons/logos, busy controls and feedback |

`CList.state.saving` holds panel/operation generations, busy/phase, destination
label and error. Account objects, callbacks and service data stay out of that
state. Rebuilding or closing a panel expires its controls without releasing a
pending operation's lock. A late completion cannot close a newer panel/editor or
file load. Pending choices remain disabled across rebuilds and are enabled again
when the one dispatched saver settles. While busy, the view replaces only its
own destination list and preserves pending service controls, including the real
Dropbox overwrite/cancel prompt that resolves its save promise. A rejected saver is reported once; retry
requires another explicit user action.

The existing `handler.save()` method call retains its `this` binding and receives
no arguments, preserving file-picker user gestures and current service APIs.
`{keepOpen:true}` leaves service-rendered forms intact; other settled results close
only the original owned panel. This phase records promise settlement, not proof
of a download/remote write. Service savers still own their internal export,
account lookup, modal/status UI and writes; those paths are not migrated by this
menu extraction. Collection Save continues through `playCollectionSave`.

## References panel boundary

| Module | Responsibility |
|---|---|
| `references-state.js` | Plain URL-dedup/list edits/removals and panel lifecycle transitions |
| `references.js` | Existing get/push/set/clear APIs, row ownership, safe inline commits, Annotate and collection-helper dispatch |
| `references-view.js` | Citation/date fields, editable inputs, visibility and action controls |

Data remains in `CList.state.references`. `CList.state.referencesPanel` contains
render generation, open, busy and action ID only. Accounts, source rows, handlers
and callbacks stay transient. Panel visibility follows state rather than DOM
classes. Closing/rebuilding or a replaced editor/account/session/document expires
old field commits and row actions. Owner checks use actual load/mount generations
and live document IDs; replacing saved-page metadata alone keeps the current
panel and unfinished edits intact.

Only author, title, feed and URL can be edited. Structural fields, reply tokens
and service extensions survive. The controller validates through plain helpers
and applies the accepted field to the existing reference object, preserving the
live identity retained by Annotation's input callbacks. The view uses explicit
read/edit callbacks and local display values, never reference state directly.
Inline commits do not rebuild other fields; Enter plus blur commits once. Exact
URL deduplication on push and wholesale setReferences semantics stay unchanged;
editing a URL does not introduce new deduplication rules.

Annotate captures a detached full target and nulls its reply token, awaits the
existing switch, and rejects failed/superseded completion before insertion.
Collection Save captures a detached list and original anchor for the existing
`importCollectionFromChat` helper. Pending duplicate controller actions are
blocked; no automatic retry is added. That helper still owns its picker and
storage operations. Collaborative shared maps remain in their existing handlers;
this refactor does not add edit/delete propagation or prove live connectivity.

## Write-tag boundary

| Module | Responsibility |
|---|---|
| `tags-state.js` | Exact tag selection, prefix suggestions and plain state initialization |
| `tags-workflow.js` | Explicit collection-key listing and guarded key/encryption/add workflow |
| `tags.js` | Compatibility APIs, session cache, input/blur lifetime and captured creation controller |
| `tags-view.js` | Chips, input, fixed-position suggestion list, creation offer and feedback |

`getWriteTags()` and `clearWriteTags()` retain their existing API. Global selected
tags and unfinished input survive editor switches, including typing during a
slow mount. `refreshWriteTags()` rebinds controls when mounting or beginning a
file load; ordinary Save metadata updates do not erase the input. Replaced
input/dropdown/offer callbacks and old blur timers cannot affect a newer render.
Refocusing/input cancels a pending blur close. A late collection read uses the
latest query and does not open a dropdown after the input loses focus.

Collection names are cached by username/server/token/local mode. Old reads cannot
populate another account's cache. Anonymous tagging works without collection
requests or creation offers; token expiry while focused does not disable local
tagging. Read failures remain visible and uncached, allowing an explicit refocus
to retry rather than treating failure as an empty successful list.

Create collection requires Yes and captures the name/session. It preserves the
legacy encrypted JSON `[]` format and add-only key. AlreadyExists confirms cache
membership without modifying that record. Check session ownership after key
retrieval and encryption before add; an accepted add is not repeated. Duplicate
creation clicks are blocked, failures preserve selected tags, and a late result
cannot retarget a newer selection or erase a newer offer. Credentials and keys
remain transient, outside `CList.state.writeTags`.


## Calendar and additional editor integration (current checkout)

- `calendar.js` owns encrypted `calendar:` event records and reuses collection
  storage sessions. `ics.js` parses/builds ICS. `calendar-browser.js` owns browser
  state/actions and `calendar-browser-view.js` renders the calendar.
- `calendar-subscription.js` registers the Calendar account schema/hooks;
  `calendar-subscriptions.js` reads subscription feeds. Calendar accounts are
  sources for the calendar browser, not ordinary reader-registry handlers.
- `event-editor.js` registers the Event editor. Its `contentTypes: []` keeps it
  out of ordinary file-type matching; recognized feed markup and reference/quote
  insertion use its explicit editor APIs. Save to My Calendar requires login;
  Download as .ics file is a separate export path.
- `grsshopper-editor.js` registers `grsshopper-post`, a dedicated HTML post editor
  with Write, Edit, Upload and Publish panes. `grsshopper_publish.js` provides
  service publication/upload operations. The image-library selector is currently
  a disabled placeholder; it is not an implemented library picker.
- `editor-panes-state.js` owns pane definitions/active state,
  `editor-panes-view.js` owns pane rendering, and `editor-panes.js` orchestrates
  pane switching and uploader dispatch. Inline panes are separate from the
  shared menu/modal navigation shell.

Calendar publishing in `calendar-publish.js` expects a backend implementing
PUT/DELETE `/auth/calendar` and public `/users/{username}/calendar.ics`.
Client code and mocked tests do not establish those routes are deployed.


### Slides display views

The embedded Slides toolbar offers View: Slide only, Slide + notes (default),
Outline and Slide sorter. `slides/clist-slides-poc/src/slide-views.js` owns these
local display choices, the selector and selectable text outline. They are not
stored in the Yjs deck or exported snapshots. Notes retain the existing editable
Yjs notes map; sorter reuses the existing thumbnail nodes, slide selection and
reordering actions with grid-aware drop positioning. Outline reads structural
text from existing Yjs fragments and renders it literally. It is an overview,
not a second editing surface. Double-click/Enter in the sorter opens Slide only.
Presentation mode temporarily uses its existing layout; the editing view is retained.
Build the embedded bundle after source changes. The CList mount module and CSS/JS
bundle URLs carry `2026-11-23.21` to avoid testing previously cached assets.


Slides display/menu update `.27` supersedes the earlier notes-default description:
Slide only is now default. `src/slide-menu.js` owns local group/context choices
and moves existing control nodes into two matching menu rows. Context updates
are keyed by selected object IDs, so periodic rendering does not override a
manually selected group. Templates reuse slide-layout. `src/slide-views.js`
continues to own display modes; neither choice is written into the Yjs deck.


Slides insertion dialogs (`src/insert-picker.js`) receive explicit file-decoding,
shape/image insertion, target-ownership and modal-shell dependencies from editor.js.
The CList mounting bridge supplies the existing wide showModal shell and issuer
session helpers. Dialog state/files remain transient and outside Yjs until an
explicit insertion. Shape uses the current catalogs; image uses the existing
imageRatio/imageFit/cropX/cropY/alt fields, preserving the right-column controls.
Image-library connections are not implemented. Other embedding hosts must supply
openInsertModal(body), returning current()/close() for their modal shell.


Slides theme controls now live at the right of the lower menu. `src/theme-picker.js`
uses the shared wide-modal adapter and explicit theme/read/apply/save/layout
callbacks; palette drafts remain local until Save as new theme. editor.js stores
validated custom palettes under `saved-theme:<id>` in the Yjs slide-design map and
sets its existing `theme` value. Native Yjs save/load and collaboration preserve
those entries; there is no separate global theme library. Existing layout saving
uses its original host callback. Upper presentation/zoom controls are moved intact
into `slide-menu-right`; lower Resize/Crop stays centered between menu choices and
theme controls.


`src/find-replace.js` now owns a lower-menu search surface. It toggles the lower
bar's search-open state without changing normal menu groups' hidden/selection
state, so Done/Escape restores the current New Slide/Insert, image-mode and Themes
controls. Search/replace results remain in the same surface; the inspector no
longer contains a Find section. Text/search inputs share compact menu dimensions.


Selected slide text uses `src/text-format.js`: safe inline mark attributes and a
contextual lower-menu view. editor.js supplies the host TipTap Mark class via the
existing Link mark's constructor, preserving a single runtime, and applies edits
to the live selection with history boundaries. Font/size/colour controls are moved
intact from the inspector; highlighting and size arrows share the same mutation
path. Presenter and PowerPoint rendering consume the same validated attributes.


Text formatting now treats an empty selection in a selected text box as whole-box
scope. `overflow.js` measures both growth and shrinkage, then editor.js commits
base and proportionally scaled inline font sizes together. Fit lives in the lower
text toolbar; Layouts and Text inspector sections are removed. Design saving
continues through the Themes dialog and existing host layout workflow.


`src/object-format.js` moves existing appearance and Arrange controls into the
lower menu. Their lifetime follows object selection rather than focus in a
particular input. Text controls and image modes remain contextual siblings; Search
temporarily supersedes them. Fit now measures/commits half-size increments.


Image inspector controls are now contextual lower-menu contents owned by
object-format.js. `slide-format.js` owns the no-object Format Slide button/view;
editor.js retains background-map mutations and undo boundaries, including removing
an override to inherit theme colour. Text precedes object properties in DOM order.


### External editor libraries on demand

`external-libraries.js` owns coalesced TinyMCE/Google script loading, API validation,
a 30-second deadline and explicit retries after failure. It performs no startup
requests. HTML, annotation, event and gRSShopper editors declare `loadDependencies`;
the Share composer awaits its injected `ensureRich` dependency and preserves its
plain draft on failure. Blogger awaits Google Identity before token authorization.
Callers own visible feedback; the loader never publishes or installs editor state.

## Guarded registration readiness (S05d)

Picker population, queued `switchToEditor`/`initializeEditor` and direct `mountEditor`
wait through `CList.startup.ensureGroups(null, current)` before resolving registrations.
null is transitional eager-all readiness. Captured session/registered-account ownership
and picker/request generations prevent late choices or mounts from redirecting a
newer selection. Accountless editors remain available; direct guest/ad-hoc inputs
retain their previous contract. Saved-account picker choices expire on removal.

Queues capture carried content privately before waiting and postpone parking,
reference-panel changes and pending-content changes until code is ready. Source
bodies can keep changing during that wait. Library dependencies finish before
mount dispatch and recheck the source editor/account, session and queue ownership.
Expired pending requests settle idle, with no old error feedback; current load
errors use the existing editor view and permit explicit retry.

`initializeEditor` remains mount-only. Already-dispatched legacy handler DOM writes
are not cancelled by readiness guards; existing serialization, content delivery,
failed-mount rollback and metadata restoration remain necessary. Actual live
collaboration/iframe/library behaviour requires separate evidence. No editor body,
account credential or readiness promise enters `CList.state.editorSwitching`.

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

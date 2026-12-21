# Claude request:LP01 multi-file LaTeX audit and contract

CList maintainer has chosen ordinary multi-file LaTeX projects:main source file with
preamble/document wrapper and named source files included via `\input`/`\include`,
compiled together into one PDF. The CList editor AND hosted Collab editor/source reader
must support the same project. Existing single-source data need not be migrated.
Full plan:[latex-project-plan.md](latex-project-plan.md). Work incrementally.

This first request is investigation/design only. Do not modify runtime code,deploy,
reset/stash/clean uncommitted work,or access/change user project content. Inspect code,
configuration and tests; use disposable tests if needed. Return the proposal before
implementation. CList side is being coordinated separately;do not edit its checkout.

Reuse requirement:the maintainer explicitly wants prior multi-slide work reused,
with small shared components extracted where appropriate instead of copied. Review
Slides editor.js,slide-views.js,slide-order.js,presentation.js,reader.js and
recovery-snapshot.js in the CList source/artifact supplied to you,plus existing Collab
HTML and shared connection/lifecycle code. If those sources are not available on your
server checkout,identify what is needed;do not reinvent them from a description.

Coordinate extraction with the CList agent;do not independently refactor the same
files or fork an implementation into api.js strings. Return proposed adapters and
one canonical browser module/artifact distribution/version scheme. Keep slide shapes,
PDF rendering and LaTeX compilation format-owned;LaTeX inclusion order is not slide
sidebar order. Do not impose a new HTML document model or rewrite HTML now.

The living reference is [Common collaborative editor functions](../collaborative-editor-functions.md).
As code is implemented,document actual APIs,consumers,adapters,ownership,permissions,
cleanup/errors,tests and hosted/CList artifact delivery there. Label proposals versus
implemented functions. This reference must support future collaborative HTML editors.

Please inspect actual Collab code (previously `/srv/apps/collab`) and locate the actual
texcompile.mooc.ca implementation/configuration. Confirm paths and Git/dirty state;
do not assume the compiler lives in the Collab repository.

CList-side proposal is now concrete in the plan's LP01 section:flat portable `.tex`
filenames initially,stable initial ID `main`/path `main.tex`,recoverable removal with
explicit replacement main,duplicate conflicts preserved,one authoritative seed and
no automatic TeX reference rewriting. Please confirm these or return specific changes
required by actual compiler/Collab constraints. No new project capability field is
assumed implemented.

Source audit also identifies pure Slides selection reconciliation as first extraction,
with keyed list-row updates a second candidate. Shape cloning,rank writes,rendering,
undo scope and domain delete rules stay in adapters. Existing connection/resource
lifecycles stay in use. Preferred canonical browser modules under js/editors/shared/
can be bundled into Slides and lazy imported by LaTeX;confirm hosted artifact delivery
rather than independently copying these algorithms. Details in the living reference.

Return:

1. Concrete shared Yjs schema and module/asset reuse approach. Proposed keys are
   latex-project(schemaVersion1,mainFileId) and latex-files(stable IDs -> per-file
   Y.Map path/source:Y.Text),plus existing clist_refs. Evaluate against shipped Yjs,
   current hosted textarea binding and CList CodeMirror binding. Prefer one shared
   pure validator/snapshot implementation,not independently invented formats.
2. Initialization ownership and exact atomic seed protocol for CList/local promotion,
   server document creation and hosted opening. Avoid duplicate default content from
   two clients,old single-source clients,or fixed-timeout seeding. Return version/
   support advertisement and safe unsupported-client behavior. No migration needed.
3. Filename/type/folder policy,duplicate-name conflicts,stable rename,main selection,
   remove-vs-edit behavior. Initial `.tex` support is sufficient;call out any scope
   needed for ordinary source inclusion. No automatic arbitrary TeX source rewriting.
4. Exact proposed compiler endpoint/request/auth/errors. Proposed payload:
   {projectVersion:1,mainFile:"main.tex",files:[{path:"main.tex",source:"..."},...]}
   Compiler creates an isolated job and compiles main,not concatenated sources or
   separate PDFs. Explain bounded multi-pass/reference handling and file/line errors.
   Audit path traversal,absolute paths,symlinks,TeX filesystem access,shell escape,
   network and CPU/memory/time/output limits;name real controls and planned tests.
5. Hosted editor AND source-reader changes:independent active files,live Y.Text edits,
   project management for edit holders,read-only source browsing,cleanup,revocation/
   expiry and hostedEditingEnabled. One project/invitation covers files;no file-specific
   access system required. Never infer authority from a client mode label.
6. Hosted compilation feasibility:current CList compile requires its logged-in token.
   Do not treat Collab invitation proof as compiler/kvstore authorization or silently
   add anonymous compilation. Confirm CORS/CSP and propose authorized behavior;explicitly
   identify any policy decision needed. Editing without CList remains supported.
7. Reuse audit and concrete extraction proposal aligned with LP01a/LP02a:which
   components can be reused directly,which need adaptation,and which remain format
   specific. Include Slides regression gates before LaTeX adoption and a shared-API
   documentation update in every affected slice. No duplicate part-management logic.
8. Small implementation/deployment slices and tests,aligned with LP03/LP07 in plan.
   Distinguish protocol/storage,real browser and production smoke evidence;use disposable
   projects,never production writes merely to verify a capability flag.

Preserve all existing shared-editor,read-only,invitation,policy and group-future
boundaries. Existing format remains latex;project schema/version distinguishes the new
source model. Do not add DID groups or revision infrastructure merely for this feature.
Return unresolved choices clearly;the maintainer/CList agent will finalize LP01 jointly.

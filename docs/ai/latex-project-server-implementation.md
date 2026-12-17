# LaTeX project implementation handoff — LP03/LP07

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

Decisions accepted from latex-project-lp01-claude-final-response.md. Proceed with
implementation and empirical tests; no further design questionnaire is needed.
Preserve existing uncommitted work. Do not modify user documents as test data.

Accepted LP03 item1 implementation direction: operator-proposed disposable Docker
job containers behind a narrow internal launcher, with bounded concurrency/queue.
See [launcher review](latex-project-lp03-launcher-review-2026-12-15.md) for runtime
acceptance details. This supersedes any implication that in-container namespace
tools are required. Continue items2-6 after item1; no new design questionnaire.

1. Harden the existing /srv/apps/latex_compile service before enabling project
   compilation. TeX must not read application files, credentials or arbitrary host
   paths. Use actual filesystem/process isolation with only job inputs and approved
   TeX bundle/cache resources visible, network denied and bounded CPU/memory/time/
   output. Moving application files away from cwd and --untrusted alone do not fix
   absolute reads. Verify with disposable sentinel files and independent jobs.
2. Accept {projectVersion:1,mainFile,files:[{path,source}]}; compile the explicit main
   using ordinary input/include semantics. Independently validate flat portable .tex
   names, case-insensitive uniqueness, valid main, file counts and UTF-8 bytes.
   Client defaults:64 retained files,200000 bytes per file/total,128-character names
   and IDs. Compiler receives active files only; no arbitrary remote/resource upload.
   Return bounded filename/line diagnostics. Preserve existing signed-in compiler
   authorization; invitation credentials are not compiler credentials. Hosted
   compilation is deferred. Test actual PDFs with cross-file references and errors.
3. Atomically create metadata plus seeded Yjs BLOB in one SQLite transaction. Capture
   {operationId,format:'latex',seed:{schemaVersion:1,mainFileId,files:[{id,path,source}]}}.
   Bind operationId to its original payload; return the accepted receipt on retries,
   reject mismatched reuse. Readers/openers never initialize templates or merge a
   second seed into existing content. Project roots/entries match the common-functions
   reference. Keep invitation roles/policy/revocation enforcement project-wide.
4. Reuse canonical js/editors/shared/ modules (and relative dependencies) from CList:
   contract, Yjs adapter, operations, controller/view, selection and keyed rows.
   Keep data validation separate from Yjs and format-specific source binding. Hosted
   textarea bindings must check captured isCurrent/readOnly before shared writes and
   clean listeners when switching/removing files. Read-only users may browse sources.
   Use one provider/Y.Doc per project and local active selection. No source flattening,
   automatic rename rewrites or automatic resurrection of removed files.
5. Advertise latexProjectVersions:[1] only with working hosted edit/source-read paths
   and atomic creation. Preserve format:'latex' and invitation contractVersion:1.
   Upgraded bundles reject unsupported models visibly. Report old cached-client
   limitations and deployment ordering explicitly; do not claim a cache version
   change guarantees every already-open browser upgraded.
6. Test two participants on same/different files, concurrent duplicate paths,
   remove-versus-edit and recovery, main replacement, read-only/revocation/expiry,
   repeated creation receipts and clean reopening. Return exact deployed endpoints,
   payload/error limits, test evidence and remaining limitations. Keep compiler proof
   separate from mocked client tests and capability/health checks.

Reference: ../collaborative-editor-functions.md and latex-project-plan.md.
This file is a handoff artifact, not evidence that server changes were deployed.

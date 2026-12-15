# Hosted readers completion report review — 2026-12-13

Source:[Claude completion report](https://clist.mooc.ca/docs/ai/document-sharing-hosted-readers-completion-report-2026-12-13.md).
Local evidence copy:outputs/hosted-readers-completion-report-2026-12-13.md.

## Scope and result

The report aligns with the read-only handoff:reused CList Slides reader, literal live
LaTeX source, invitation-only read-mode connections, cleanup, preserved richtext,
capabilities and API docs. Hosted editing was explicitly excluded by our request;
its omission is not a failure to implement that task. User has now independently
asked Claude to scope/implement editing directly. Do not create a competing handoff
or claim that editing is deployed.

Claude reports97 server tests passing (real HTTP/Hocuspocus/Yjs/SQLite; identity
stubbed), isolated real Chrome checks for viewing/live changes/mobile/cleanup, and
passive reader revoke/expiry cases. This is maintainer-supplied evidence, not tests
rerun by this agent or user production-viewer confirmation. The report says the
prior list-format metadata work was preserved and deployed in this rebuild; real
icon coverage remains for user confirmation.

## Independent checks

Public read-only HTTP checks on2026-12-13 returned health {ok:true} and capabilities
with hostedReaders richtext/slides/latex, hostedEditors richtext only, groupGrants
false. Saved responses:outputs/collab-health-2026-12-13.json and
outputs/collab-capabilities-2026-12-13.json. No user documents, proofs or credentials
were accessed. These checks confirm availability/advertisement only, not rendered
viewers or enforcement.

## Client adjustment

Share availability text previously treated hosted reading/editing as one combined
capability and falsely described all standalone tools as unavailable when only an
editor was missing. It now describes reading and editing independently, including
future capability expansion.16 focused Node tests pass, zero failures/skips:
outputs/hosted-reader-report-client-validation-2026-12-13.txt. Scope:invitation panel,
capabilities, owner dispatch and inventory. No agent browser execution. Previous
2239-Node /22-fixture481-check client checkpoint remains earlier evidence.

## Editing follow-up boundaries

Claude owns the new implementation directly per user instruction. Reuse existing
Slides editor and concurrency-safe Yjs text bindings (existing CodeMirror/yCollab
where practical) instead of wholesale source replacement on each keystroke. Mount
existing documents without default seeding/auto-connecting another document. Use
actual invitation edit authority and hostedEditingEnabled server policy, preserve
read-mode reduction, revocation/expiry, separate hostedReaders/hostedEditors, and
keep LaTeX source primary with PDF strictly optional export. A plain textarea can
be appropriate only with correct concurrent-edit/binding behavior.

Outstanding verification:normal external reading links for Slides/LaTeX, real list
icons, editing return report and its separate tests, and contentRevision (report
says absent). Groups remain explicitly deferred. No backend gap should be marked
closed solely because the capability flag changed.

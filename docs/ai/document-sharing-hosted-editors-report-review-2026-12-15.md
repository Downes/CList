# Hosted editors report review — 2026-12-15

Source:[Claude completion report](https://clist.mooc.ca/docs/ai/document-sharing-hosted-editors-completion-report-2026-12-13.md).
Retrieved copy:outputs/collab-hosted-editors-report-2026-12-13.md.

## Assessment

The reported implementation fits the adopted invitation/format contract: existing
Slides editor and Yjs document structures, editable LaTeX source, explicit edit-role
and hosted-editor availability checks, and no owner administration for holders.
The standalone switch controls the supplied editor surface, not arbitrary clients;
raw edit-authorized WebSocket access remaining available is consistent with section6.
Read invitation rights and read-mode reduction remain server responsibilities.

Claude reports105 passing server tests using real HTTP/Hocuspocus/Yjs/SQLite with
identity verification stubbed, plus isolated Chrome editor checks. Evidence includes
independent persisted edits, concurrent updates and active-writer revocation. These
are maintainer-reported tests, not tests independently rerun here. Protocol P4b
checks concurrent text updates; a browser/remote-update example additionally exercises
the binding, but does not establish exhaustive overlapping edits,IME/undo/cursor
behavior in two real browsers. No broad concurrency guarantee should be inferred.

## Independent public checks

On2026-12-15 public health returned {ok:true}; capabilities advertises hostedReaders
and hostedEditors richtext/slides/latex,contractVersion1,groupGrants:false.
Responses:outputs/collab-health-2026-12-15.json and
outputs/collab-capabilities-2026-12-15.json. No documents,proofs or credentials accessed;
no document/invitation/policy writes or browser checks performed. Endpoint responses
confirm availability/advertisement,not editor UI or permission enforcement.

Existing CList Share UI already distinguishes hostedReaders/hostedEditors and consumes
the expanded capability list. No client runtime change is indicated by this report.
Full local CList validation before this review:2435 Node tests and3 Python launcher
tests passed; user client checks separately recorded. No new tests for this doc review.

## Remaining work

- User production smoke: create disposable Slides and LaTeX documents,copy editing
  links to separate tabs;verify full Slides editor and editable literal LaTeX source,
  and changes in both directions with CList. Reading links remain viewers/live source.
- On a disposable document,disable hosted editing and reload its hosted edit link:
  standalone editing unavailable/read-only fallback,while CList edit authority remains.
  Restore policy afterward if desired. No bypass/edit rights from a reading link.
- Optional targeted follow-up: two real LaTeX browser editors with overlapping edits,
  non-ASCII/IME,undo and selection retention; distinguish UX/binding checks from raw
  protocol CRDT tests. Not a reason to replace the existing implementation preemptively.
- contentRevision remains absent; retain as metadata/export-freshness follow-up.
  Group grants remain deliberately deferred. Image-size/resource limits for hosted
  Slides remain a future service-operational consideration,not a newly inferred
  blocker or a reason to change invitation authority.
- Original report described uncommitted server changes;user subsequently confirms
  they were committed and pushed. Server repository remains separate from CList.

SH04 hosted editing is reported implemented/deployed,not independently user-confirmed
in production yet. This review does not close all sharing work or authorize deployment.

## User production confirmation — 2026-12-15

User confirms the Share editing-link workflow works for recipients outside CList.
Hosted editor availability and basic editing integration are accepted. User also
reports Claude's server changes committed and pushed; no server commit hash was
supplied or independently verified. Earlier uncommitted-state note above describes
the original report only. Specific revoke/expiry/policy-toggle and concurrency cases
retain maintainer evidence/targeted-check distinctions; do not infer they were all
repeated by the user. No additional client runtime change was needed.

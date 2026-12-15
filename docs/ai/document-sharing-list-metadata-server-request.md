# Claude request: Collab document-list format metadata

Please implement, test and deploy this focused Collab server improvement in
`/srv/apps/collab`. CList's document browser now supports type-specific icons but
normal list rows still appear neutral. Establish whether `format` is missing/null
or incorrectly shaped in the actual response, then fix the server contract. Do not
change CList or include the separate hosted Slides/LaTeX viewer project in this task.

## Preserve current work

Inspect current source, git status/diffs, database schema and deployed container
before editing; preserve all existing uncommitted work, backups and previous sharing
fixes. Use the established backup/deployment procedure. Do not reset, stash, replace
unrelated work, upgrade dependencies, commit or push. Keep invitation role enforcement,
passive expiry/revocation revalidation and graceful document flushing intact.

## Required response and classification

Keep the existing owner-authenticated `GET /api/documents` endpoint, array shape,
owner filtering, complete opaque IDs and existing titles. Add `format` to each row:
`"richtext"`, `"slides"`, `"latex"`, or `null` when not reliably identifiable. Unknown
must not silently default to richtext. If a format field already exists, report its
actual shape and align it with these values. Reuse server document metadata and
authorization helpers rather than introducing another permissions path.

Example only:

```json
[
  {"id":"owner/opaque-a","title":"Notes","format":"richtext"},
  {"id":"owner/opaque-b","title":"Presentation","format":"slides"},
  {"id":"owner/opaque-c","title":"Paper source","format":"latex"},
  {"id":"owner/opaque-d","title":"Older empty document","format":null}
]
```

For invitation-v1 documents, use authoritative recorded format, regardless of ID
spelling. Preserve which documents the owner list currently exposes; identify and
fix any unintended omission of the owner's v1 documents. Do not list documents
merely because the caller holds a read/edit invitation.

For legacy documents, inspect the actual CList richtext, Slides and LaTeX Yjs storage
representations. When unique content evidence is sufficient, derive a descriptive
format from the stored state using a shared read-only classifier. Never infer it
from ID segments, slug, title, file extension, or a default editor. Empty, ambiguous
or unrecognized state stays null. An unavailable/failed/corrupt decode must not
silently become richtext or hide all otherwise valid rows; report/log appropriately
without content or credential disclosure.

GET/list inspection must not mutate live Y.Docs, content, IDs, titles, accessPolicy,
allow_anonymous, invitations, hosted-editor settings or document timestamps. Do not
migrate legacy documents or create seed types/content to classify them. Keep list
responses lightweight: no document bodies, invitation proofs or per-row service
calls. If caching classification is necessary, invalidate by actual content revision
and retain owner isolation; no new long-lived cache is required just for this task.

## Tests and deployment

Use isolated disposable databases/documents for writes. Cover all three explicit
v1 formats with misleading IDs; each legacy representation; empty, mixed/ambiguous
and malformed legacy records; unchanged legacy identity/title/content/access;
owner-only listing and cross-owner isolation; invitation-holder denial; and existing
list consumers. Verify rendering/classification does not alter Yjs state or durable
records. Run the existing server regression set and relevant invitation tests.
Distinguish real server/database/protocol evidence from mocks.

Update `https://collab.mooc.ca/api/index.md` to document list row format, null and
legacy classification semantics. Deploy through the existing graceful procedure
once checks pass. Public health/API-document verification is sufficient after
deploy; do not create/delete/edit production user documents or grants for smoke
checks. Explain any restart/reconnection effects.

Return changed files, actual pre/post response contract, classification evidence
and remaining null cases, exact test commands/results, deployment/health status,
and confirmation that pre-existing uncommitted work and production documents/access
were preserved. Do not include tokens, invitation secrets or document contents.

## CList side already ready

CList preserves optional `format` in list rows and maps richtext -> groups,
slides -> slideshow, latex -> functions; absent/unknown stays description. It
rechecks selected v1 metadata before opening, so list icons are descriptive only.
No client request-per-row is needed. Client fixture:
`https://localhost:51888/tests/collab-document-icons.browser.html?v=2026-12-12.18`.
Once deployed, user reloads CList -> Load -> Collab documents to verify real icons.

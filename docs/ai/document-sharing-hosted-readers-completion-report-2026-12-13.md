# Completion report: hosted read-only Slides and LaTeX viewers (Collab server)

Date: 2026-12-13
In response to: `document-sharing-hosted-readers-server-request.md` (2026-12-12), using the
handoff package `collab-hosted-reader-handoff-2026-12-12.zip`.

This report follows the "Required tests and return report" section of the original request.
It documents what was implemented, how it was tested, and what was deployed — it does not
claim completion from capability flags or HTTP 200 responses alone.

## Scope implemented

Hosted **read-only** viewing for Slides and LaTeX documents via the existing
`/share/{invitationId}#key=...` flow, on the production Collab server
(`collab.mooc.ca`, container `collab`). Rich text hosted reading/editing behavior is
unchanged. Hosted *editing* for Slides/LaTeX was explicitly out of scope for this pass
(see "Known gaps" below and the separate note on hosted editing feasibility at the end).

## Exact changed files

All changes are currently **uncommitted** on disk at `/srv/apps/collab` (no commit, no push,
per standing instruction — this preserves prior uncommitted work from an earlier,
independent task that added a `format` field to `GET /api/documents`, which is included in
the diffs below since it was never committed separately).

Modified:
- `grants.js` — `capabilities().hostedReaders` → `['richtext', 'slides', 'latex']`.
  `hostedEditors` unchanged: `['richtext']`. `groupGrants` unchanged: `false`.
- `api.js` — `mount(info)` now branches on `format === 'slides' || format === 'latex'`
  before the existing richtext path. For those formats it always requests
  `parameters: { mode: 'read' }` over the WS connection (server-enforced, not just a
  UI choice — see Authorization below) and injects a module script that imports the
  reader from this server's own origin. CSP (`script-src`, `img-src: data:`) and two new
  CSS rules were added. Three new static-asset GET routes were added:
  `/assets/slides/editor.js`, `/assets/slides/editor.css`, `/assets/slides/LICENSE`.
- `Dockerfile` — added `COPY assets ./assets/` (the asset files were being served correctly
  by hand-run Node but omitted from the Docker image build context; first container
  rebuild attempt would have crash-looped on this without the fix — caught before any
  production deploy).
- `test/sh03-tests.mjs` — 19 new regression cases, `O1`–`O19` (see Tests below).
- `api-docs.js` / `CLAUDE.md` (collab's own, not CList's) — updated to describe the new
  viewer routes, read-mode enforcement, and revocation/expiry behavior; the published
  `/api/index.md` reflects this.

New (untracked):
- `assets/slides/editor.js`, `assets/slides/editor.css`, `assets/slides/LICENSE` — copied
  verbatim from the supplied handoff package, unmodified.
- `format-classifier.js` — carried over from the prior, independent `format`-field task;
  preserved, not touched this pass.

`server.js` (the Hocuspocus hook layer: `onAuthenticate`, `beforeHandleMessage`, `connected`,
`onDisconnect`) required **no changes** — it was already format-agnostic.

## Reused renderer integration

Per the request, the supplied CList reader/presentation renderer was reused rather than
reimplementing rendering logic:
- Slides: `createSlideReader(container, { document: ydoc, Y, catalogs, onError })`,
  imported from this server's own `/assets/slides/editor.js` (not esm.sh, not CList's own
  deployment, not localhost) via a dynamic `import()` in a module script injected by
  `api.js`. The function builds its own DOM (title/badge/status/nav/position/slide area),
  binds `ydoc.on('update', render)`, and never mutates the document. Attribution
  (`LICENSE`) is served alongside it unmodified.
- LaTeX: no supplied renderer was needed or used — the live `latex-source` Y.Text is
  rendered verbatim into a `<pre>` with a Yjs `.observe()` callback. No PDF substitution,
  no compilation, no execution of the source.
- Both readers wire `onAuthenticationFailed` (shows a denial message and tears down) and a
  `pagehide` listener that destroys the provider/reader/observer.

The supplied handoff bundle (`editor.js`) also exports `createSlideEditor` and
`createSlidePresentation` — these exist in the bundle but are **not invoked** anywhere in
this pass's integration; only `createSlideReader` (and `loadSlideCatalogs`, used
internally by it) is used, consistent with "no editor toolbar... editable surface" in the
request.

## Tests

### Node-level regression suite (protocol/storage, real server + real SQLite, mocked identity)

```
cd /srv/apps/collab && npm test
```
Result: **97/97 passed** (78 pre-existing covering legacy + SH01a/SH03 richtext behavior,
unchanged and still passing; 19 new `O1`–`O19` for this pass). Run against the real
`server.js`/`api.js`/`grants.js` and a disposable temp SQLite database, with a stub kvstore
standing in for identity verification — **this stub is the only mocked boundary**; the
Hocuspocus protocol, Yjs CRDT behavior, HTTP routes, and SQLite persistence are all real,
not simulated. Production `data/` was never touched by this suite.

New case coverage (`O1`–`O19`): asset routes serve correctly; resolve reports the correct
`format` for slides/latex; resolve response exposes no owner/secret fields; a passive read
invitation syncs real slide-objects/slide-pages and real latex-source content; a read-role
connection's write attempt is never persisted; a read-role invitation requesting
`mode=edit` is refused outright (no escalation); an edit-role invitation requesting the
viewer's own `mode=read` is downgraded and cannot write; `hostedEditingEnabled: false` is
reported truthfully and does not block hosted *reading* (there being no hosted editor for
these formats to disable); the `/share` shell for both formats returns 200 with the
extended CSP and is non-disclosing.

**Silent revocation/expiry proof (`O18`/`O19`)** — the specific scenario requested: a
passive reader that never sends a message, alongside an independent active writer
continuously producing updates. The proof asserts on a write sent **after**
`passiveClosed` is already confirmed true, not merely during an ambiguous wait window —
this is deterministic (a structurally closed socket cannot receive anything), not
timing-dependent. Both cases pass: the passive connection is force-closed (via the
existing proactive revalidation timer, bounded by its configured interval, not instant)
and receives nothing sent after that point.

### Browser-level verification (real Chrome via CDP, `agent-browser`)

Explicitly required by the original request ("Node-only or HTTP-only checks are not
browser evidence"). Performed against a fully isolated, disposable local stack — a
separate collab server process, a stub kvstore, and a local TLS-terminating proxy (needed
only because this server's CSP scheme logic assumes HTTPS/WSS, true in production behind
Caddy but not for a plain local test server; no production code was changed for this) —
never against the real `collab`/`collab2` containers or their data. Disposable test
documents only.

Confirmed, with real DOM/accessibility-tree inspection and screenshots, not just HTTP
status:
- Slides: correct title/badge/status/navigation rendering; Previous/Next with correctly
  bounded disabled states; live update reflected with no page reload (verified by an
  independent writer script inserting new text into an already-open reader); zero
  edit-surface elements in the DOM (`textarea`, `input`, `[contenteditable]` count = 0).
- LaTeX: literal source text rendered (confirmed not a compiled PDF); live update with no
  reload.
- Mobile layout (375×667 viewport): both viewers render cleanly with no overflow/clipping
  (screenshots inspected).
- Connection cleanup on navigation away: the WS connection's TCP socket was confirmed gone
  at the OS level (`ss -tn`) after navigating the tab away, not just assumed from app logic.
- Connection cleanup on revocation while a passive reader was open: revoking the
  invitation produced the "Access denied — this invitation may have been revoked or
  expired." UI state within one revalidation interval (~6s observed), with the server log
  independently confirming the rejection at `onAuthenticate`.

## Authorization and capability boundaries — verified, not just asserted

- Read mode is enforced by the real server connection (`connection.readOnly` /
  `parameters.mode`), confirmed by an actual blocked write attempt in the Node suite, not
  inferred from client UI.
- A read invitation cannot escalate to edit by requesting `mode=edit` — refused outright
  (`O11`/`O12`).
- An edit invitation requesting the viewer's own reduced `mode=read` is downgraded and
  cannot write (`O14`).
- `hostedEditingEnabled` continues to gate only the hosted *editor* UI (richtext only);
  disabling it does not block hosted reading for any format (`O17`).
- No owner-administration action (grant creation/revocation, document deletion, owner
  settings) is reachable from any holder view — the hosted viewers only ever call the
  invitation-scoped resolve/WS path, never an owner-only route.
- Document IDs remain opaque; routing is by the stored `format` column, never by ID
  spelling or inspection.

## Deployment status

Deployed via the documented graceful procedure:
```
cd /srv/apps/collab && docker compose up -d --build
```
- `collab` rebuilt and recreated; `collab2` confirmed untouched (unchanged uptime).
- Post-deploy checks (no production documents/grants created, edited, or deleted):
  `/health` → `{"ok":true}`; `/api/capabilities` → `hostedReaders` now includes
  `"slides"` and `"latex"`; all three new asset routes return 200 with correct
  content-types; `/share/<nonexistent-id>` still returns 200 and remains non-disclosing;
  `/api/index.md` serves the updated documentation text live.
- `data/collab.db` (bind-mounted, not baked into the image) has an unchanged mtime across
  the rebuild — the SQLite data directory was not touched by the image rebuild itself, and
  no connected session's data was lost (brief reconnect-level downtime only, consistent
  with the project's stated tolerance for this single-operator site).
- Reconnect effects: clients connected at the moment of restart experience a normal
  WebSocket drop/reconnect, identical to any other restart of this server; no document
  state is lost, since Hocuspocus persists to SQLite continuously, not just on shutdown.

## Preservation of prior/uncommitted work and production data

- The independent, earlier `format`-field task's uncommitted changes
  (`format-classifier.js`, the `format` field in `GET /api/documents`) are present,
  unmodified in substance, and now live in the same deployed rebuild.
- Nothing was committed or pushed at any point in this task.
- No production document, invitation, or grant was created, edited, or deleted at any
  point — all functional testing used disposable documents on an isolated local server
  with its own disposable SQLite database and stub identity service.

## Current capabilities (live, as served by `/api/capabilities`)

```json
{
  "contractVersion": 1,
  "formats": ["richtext", "slides", "latex"],
  "invitation": { "supported": true, "roles": ["read", "edit"] },
  "groupGrants": false,
  "hostedEditingPolicy": true,
  "revocationExpiry": true,
  "hostedReaders": ["richtext", "slides", "latex"],
  "hostedEditors": ["richtext"]
}
```

`/api/index.md` (and its rendered `/api/index.html`) were updated to document the new
`/share` viewer behavior for slides/latex, the read-mode enforcement table, the
revocation/expiry guarantee (including the passive-holder proactive-timer case), and the
explicit source-vs-PDF distinction for LaTeX.

## Known gaps (tracked, not silently promised)

- Hosted **editing** for Slides and LaTeX is not implemented — editing those formats still
  requires CList itself. See the separate note below on what that would take; it was
  intentionally out of scope for this request.
- `contentRevision` (contract §2) is still not reported in document metadata.
- Group grants (`subject.type: 'group'`) remain unimplemented; `capabilities()` still
  reports `groupGrants: false`.
- A small number of manual browser-verification scripts
  (`test/seed-browser-check.mjs`, `test/live-write-check.mjs`,
  `test/live-write-latex-check.mjs`) were added under `test/` for seeding/driving the
  disposable server during browser testing. They are not part of the formal
  `sh03-tests.mjs` regression suite and are not referenced by it.

## Appendix: what hosted editing for Slides/LaTeX would additionally take

Not implemented in this pass; included here because it was asked about alongside this
report. The supplied handoff bundle (`assets/slides/editor.js`) turns out to already
export a full `createSlideEditor` (shapes, images via client-side base64 embedding, text
via a TipTap-based rich text engine, resize/rotate/alignment-guide UI, undo) in addition to
the `createSlideReader` used in this pass, and that editor function already accepts an
invitation-shaped connection object (`{wsUrl, docId, owner, authorization:{token}}`) as an
alternative to its interactive "paste server URL" mode — i.e. it was already built with
hosted/invitation-based editing in mind, which lowers the integration lift considerably
versus writing an editor from scratch.

Remaining work would still include:
- A `mount()` branch (mirroring richtext's existing `hostedEditingEnabled` gate) that
  mounts the editor instead of the reader when role is `edit` and hosted editing is
  enabled for the document.
- Importing and wiring the editor's additional runtime dependencies (a TipTap `Editor`,
  `StarterKit`, `Collaboration`, and `Link` extension) via the same esm.sh CDN path already
  permitted in CSP for the reader — not yet attempted or verified to work in this
  environment.
- A much simpler, custom two-way binding for LaTeX (a plain text-editing surface bound to
  the `latex-source` Y.Text) — no large bundle needed there.
- `hostedEditors` would move from `['richtext']` to include `slides`/`latex`, which
  materially widens the writable attack surface of the `/share` link (anyone holding an
  `edit` invitation could mutate a deck, including embedding arbitrary base64 images
  directly into the Yjs document — true already of CList's own editor, but newly reachable
  without installing CList).
- A new round of regression tests analogous to richtext's existing edit-mode coverage:
  concurrent hosted-edit sessions, revocation of an edit invitation mid-session, and
  `hostedEditingEnabled: false` correctly forcing read-only for these formats too.
- Browser-level verification of actual editing interactions (adding/moving/resizing
  objects, image insertion, undo, multi-session concurrent edits) — a materially larger
  test matrix than the read-only viewer's render/navigate/live-update checks.

This is a real, separately-scoped follow-on piece of work, not a one-line capability-flag
change — recommended as its own request/phase rather than folded into this one.

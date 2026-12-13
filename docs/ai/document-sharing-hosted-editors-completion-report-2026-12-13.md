# Completion report: hosted editing for Slides and LaTeX (Collab server)

Date: 2026-12-13
Follow-on to: `document-sharing-hosted-readers-completion-report-2026-12-13.md` (same day,
earlier pass), which implemented hosted **read-only** viewing for these formats and explicitly
scoped hosted *editing* out as a separate follow-on piece of work (see that report's "Appendix:
what hosted editing for Slides/LaTeX would additionally take").

This report follows the same pattern: it documents what was implemented, how it was tested, and
what was deployed — it does not claim completion from capability flags or HTTP 200 responses
alone.

## Scope implemented

Hosted **editing** for Slides and LaTeX documents via the existing `/share/{invitationId}#key=...`
flow, on the production Collab server (`collab.mooc.ca`, container `collab`), extending the SH04
read-only viewers from the prior pass. Rich text hosted editing behavior is unchanged.

An explicit design constraint carried into this pass from the outset: **hosted LaTeX editing
needs a concurrency-safe Yjs binding, so editing one person's text doesn't replace another
person's concurrent changes.** This is addressed below (see "Concurrency-safe LaTeX binding") and
was verified both manually in a browser and in the automated regression suite (P4b).

## Exact changed files

All changes are currently **uncommitted** on disk at `/srv/apps/collab` (no commit, no push, per
standing instruction).

Modified:
- `grants.js` — `capabilities().hostedEditors` → `['richtext', 'slides', 'latex']` (was
  `['richtext']`). `hostedReaders` unchanged.
- `api.js` — `mount(info)`'s existing `format === 'slides' || format === 'latex'` branch (from the
  prior pass) now also checks `info.role === 'edit' && info.hostedEditingEnabled`: when true it
  mounts a hosted **editor** (`slidesEditorModuleScript()` / `latexEditorModuleScript()`) instead
  of the SH04 read-only viewer; otherwise the read-only viewer path from the prior pass is
  unchanged. New container elements (`slides-editor` div for Slides; a `<textarea id="latex-
  editor">` alongside the existing `<pre>` for LaTeX, swapped in when editable) and CSS for both
  editor surfaces were added.
- `test/sh03-tests.mjs` — one new section, `P` (`P1`–`P6`, see Tests below). Three pre-existing
  records in section `O` had their assertions/comments corrected where Phase L made them stale
  (see "Stale-assertion fixes" below) — their pass/fail behavior for what they actually test
  (`hostedReaders`, raw-WS edit-role access, `hostedEditingEnabled` truthfulness) is unchanged.
- `api-docs.js` — capabilities JSON example's `hostedEditors` updated; the `/share` bootstrap-
  script description rewritten to describe the editor-vs-viewer branch; the now-stale "hosted
  editing not implemented" bullet removed from "Known gaps".
- `CLAUDE.md` (collab's own) — new "Hosted editing for Slides/LaTeX (Phase L, implemented)"
  section added; the matching "Known gaps" bullet removed.

Deleted (per explicit instruction, after confirming via `grep -rn` across `test/sh03-tests.mjs`
and `package.json` that none were referenced anywhere): seven scratch scripts used only for manual
browser verification during this phase — `latex-concurrent-remote-insert.mjs`, `latex-editor-
check-setup.mjs`, `live-write-check.mjs`, `live-write-latex-check.mjs`, `seed-browser-check.mjs`,
`slides-editor-check-setup.mjs`, `tls-stunnel.mjs`. (Three of these — `seed-browser-check.mjs`,
`live-write-check.mjs`, `live-write-latex-check.mjs` — were originally added during the *prior*
read-only-viewer pass and listed under that report's "Known gaps"; they are now gone, along with
this phase's own scratch scripts.)

`server.js` (the Hocuspocus hook layer) required **no changes** — `onAuthenticate` /
`beforeHandleMessage` / mode-reduction were already format-agnostic, so an edit-role invitation
requesting `mode=edit` already worked over the raw WS protocol before this phase. This pass adds a
client-side hosted *UI* on top of an access path that already existed; it does not change server-
side authorization at all.

## Implementation

### Slides editor

`slidesEditorModuleScript()` imports and runs the full `createSlideEditor(container, options)`
from `/assets/slides/editor.js` — the same function CList's own editor uses, reached through its
`openSharedDocument`-style invitation-shaped connection object (`{wsUrl, docId, owner,
authorization:{token}}`), which (per the prior pass's investigation) was already built to accept
this shape. Toolbar, slide list, drag/rotate/resize handles, and text editing all mutate the real
Yjs shapes (`slide-objects`, `slide-pages`, `slide-backgrounds`, `slide-notes`, `slide-design`,
per-object `slide-text-<id>` `Y.XmlFragment`s) directly — no separate storage model, no
translation layer.

### Concurrency-safe LaTeX binding

`latexEditorModuleScript()` renders a `<textarea>` bound to the `latex-source` `Y.Text`. The
binding does **not** replace the whole text on every keystroke (which would clobber a concurrent
remote edit under last-write-wins semantics). Instead, on each local `input` event, inside a single
`ydoc.transact()`:
1. Compute the common prefix length and common suffix length between the textarea's previous value
   and its new value.
2. Apply only `text.delete(prefixLen, oldLength - prefixLen - suffixLen)` followed by
   `text.insert(prefixLen, newValue.slice(prefixLen, newValue.length - suffixLen))` — i.e. the
   minimal delete+insert that turns the old string into the new one.
3. Remote Yjs updates are applied to the `Y.Text` normally and re-render the textarea (preserving
   cursor position), going through the same Yjs CRDT merge logic Hocuspocus already provides for
   every other format — no custom merge logic was written, only a smaller, more precise local
   mutation so Yjs's own CRDT merge has a correct minimal diff to work with instead of a full-text
   replacement that would look like "delete everything, insert everything" to every other
   connected client.

### Gating

`mount(info)` computes `isEditable = info.role === 'edit' && info.hostedEditingEnabled` for
slides/latex (the same gate richtext already used) and branches between the editor and the SH04
reader accordingly. `hostedEditingEnabled` continues to gate only this client-side UI decision — it
has never gated, and still does not gate, the underlying WS edit protocol (an edit-role invitation
can write over raw WS regardless of this flag; verified by `P6` below, mirroring `O17`'s equivalent
richtext/read-mode proof from the prior pass).

## Stale-assertion fixes (in `test/sh03-tests.mjs`, section O)

Flipping `grants.js`'s `hostedEditors` made three pre-existing records in section `O` (written
during the prior, read-only-only pass) literally false, since they asserted or commented on the
*absence* of hosted editing:
- `O1` previously asserted `hostedEditors` did **not** include slides/latex — rewritten to assert
  only what it's actually testing (`hostedReaders`), with a note that `hostedEditors` coverage
  moved to `P1`.
- `O13`'s record name/comment claimed "no hosted editor UI is offered for it" — updated to drop
  that claim and point at section `P`.
- `O17`'s record name/comment claimed "no hosted editor exists for this format anyway" — updated
  the same way.

None of these changes altered what the tests actually check; they corrected now-false prose caked
onto tests whose real assertions didn't change. Running the suite immediately after the
`grants.js` flip (before these fixes) surfaced `O1` failing and `104/105` overall — confirming the
fixes were necessary, not cosmetic-only.

## Tests

### Node-level regression suite (protocol/storage, real server + real SQLite, mocked identity)

```
cd /srv/apps/collab && npm test
```

Result: **105/105 passed** (97 pre-existing from before this phase, unchanged in behavior; 8 new
`P1`–`P6` for this phase — `P3` and `P4` each cover both formats, `a`/`b`). Run against the real
`server.js`/`api.js`/`grants.js` and a disposable temp SQLite database, with a stub kvstore
standing in for identity verification — the same single mocked boundary as every prior phase.
Production `data/` was never touched.

New case coverage (`P1`–`P6`):
- `P1`/`P2` — capabilities correctly advertises `slides`/`latex` under `hostedEditors`; resolving
  an edit invitation reports `role: 'edit'` and `hostedEditingEnabled: true` by default.
- `P3a`/`P3b` — a write sent over the **exact protocol path the hosted editor itself uses** (an
  edit-role invitation, `mode=edit`) persists for both slides (`slide-objects`) and latex
  (`latex-source`), observed back over an independent connection.
- `P4a`/`P4b` — concurrent writes from two independent hosted-editor-path connections merge
  correctly via ordinary Yjs CRDT semantics: for slides, two unrelated map keys set by two
  different sessions both survive; for latex, one session prepends while the other appends to the
  same text and both edits are present in the merged result (`PREFIX-...-SUFFIX`), directly
  exercising the same merge property the concurrency-safe diff binding is designed to preserve.
- `P5` — a mid-session **revocation of an active, currently-editing** connection (not just a
  passive reader, which `O18`/`O19` already covered) force-closes it, and edits it attempts to send
  after the revocation never persist.
- `P6` — `hostedEditingEnabled: false` is reported truthfully by resolve, but — confirmed
  empirically, not assumed — never blocks the underlying WS edit protocol itself; it is explicitly
  noted in the test's own `console.log` that the client-side UI suppression this flag drives
  (`mount()`'s branch) is not exercised by this Node/WS-only harness, the same limitation the
  richtext suite's `J` section already documented for itself.

### Browser-level verification (real Chrome via CDP, `agent-browser`)

Performed earlier in this phase against a disposable, fully isolated local stack (a separate
collab server process, a stub kvstore, and a local self-signed TLS-terminating stunnel — needed
because this server's CSP/origin logic assumes `https`/`wss`, true in production behind Caddy but
not for a plain local test server; no production code was changed for this) — never against the
real `collab`/`collab2` containers or their data.

Confirmed, with real DOM/accessibility-tree inspection, not just HTTP status or Node-level state:
- Slides: the hosted editor mounts the full toolbar/slide-list UI; an object could be moved,
  rotated, and resized, and its text edited, through the real editor UI; the resulting Yjs state
  was independently confirmed by reading it back over a separate WS connection.
- LaTeX: a local browser edit and a concurrent raw-WS remote edit to the same document both
  survived and merged correctly — the specific scenario the concurrency-safe binding exists to
  guarantee — confirmed by reading the persisted `latex-source` back over a separate connection
  afterward.

## Authorization and capability boundaries — verified, not just asserted

- An edit-role invitation already had raw-WS write access before this phase (mode reduction is
  unchanged); this phase adds a client-side editor UI on top of that existing access, not a new
  grant of access.
- `hostedEditingEnabled` continues to gate only the client-side hosted-editor-vs-viewer decision —
  confirmed by `P6` that it has no effect on the WS protocol itself, for either format.
- Mid-session revocation force-closes an actively-editing hosted-editor-path connection, not just a
  passive reader (`P5`), extending the `O18`/`O19` passive-reader proof from the prior pass to the
  active-writer case this phase introduces.
- No owner-administration action is reachable from the hosted editor — it only ever calls the
  invitation-scoped resolve/WS path, same as the read-only viewer.

## Deployment status

Deployed via the documented graceful procedure, with explicit confirmation obtained first (stated
command, confirmed the `./data` bind mount means no data loss, user replied "Yes, go ahead"):
```
cd /srv/apps/collab && docker compose up -d --build
```
- `collab` rebuilt and recreated; `collab2` untouched.
- Post-deploy checks: `/health` → `{"ok":true}`; `/api/capabilities` → `hostedEditors` now
  includes `"slides"` and `"latex"`; Hocuspocus started cleanly (v2.15.3) with no errors in logs.
- `data/collab.db` (bind-mounted, not baked into the image) is untouched by the image rebuild
  itself — no document/invitation/grant data lost or at risk.

## Preservation of prior/uncommitted work and production data

- Nothing was committed or pushed at any point in this task.
- No production document, invitation, or grant was created, edited, or deleted — all functional
  testing used disposable documents on an isolated local server with its own disposable SQLite
  database and stub identity service.
- The prior pass's uncommitted changes (the read-only Slides/LaTeX viewers, and the earlier,
  independent `format`-field addition to `GET /api/documents`) are preserved and now live in the
  same deployed rebuild.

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
  "hostedEditors": ["richtext", "slides", "latex"]
}
```

`/api/index.md` (and its rendered `/api/index.html`) were updated to describe the hosted-editor
branch (per-format editor behavior, the concurrency-safe LaTeX diff, and the
`hostedEditingEnabled`-false fallback-to-read-only behavior with its banner).

## Known gaps (tracked, not silently promised)

- `contentRevision` (contract §2) is still not reported in document metadata — unchanged from the
  prior pass, out of scope for this one.
- Group grants (`subject.type: 'group'`) remain unimplemented; `capabilities()` still reports
  `groupGrants: false` — unchanged from the prior pass.
- The hosted Slides editor's image-insertion path (client-side base64 embedding directly into the
  Yjs document, same as CList's own editor) is reachable through this hosted editor exactly as it
  already was through CList itself — this was already true of CList's own editor and is not a new
  capability introduced by this phase, but it is worth noting explicitly: an `edit` invitation link
  now also grants this without installing CList, where before this phase it only granted read
  access to the rendered deck. This was the material widening of attack surface flagged as a
  consideration in the prior pass's appendix, and is now live.
- The browser-level verification for this phase used a disposable local instance with a self-
  signed TLS stunnel, not the production `collab.mooc.ca` origin directly — consistent with how
  the prior pass's browser verification was done, and for the same CSP/origin reason.

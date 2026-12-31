# CList — /srv/www/clist.mooc.ca

CList is a personal learning and communications application: a 100% client-side browser app for
reading feeds, writing content, and publishing to social platforms.

See [README.md](README.md) for full architecture, kvstore/CORS details, and file structure.

## Non-negotiable security rule: local consent

**A remote client cannot authorize disclosure of information from a local
client. That authority rests exclusively with the local user.**

This is a binding requirement for every CList feature, service, protocol and
development change, not an optional design preference. Treat all remote
clients, messages, identities, service URLs and code as potentially malicious.
Disclosure requires an affirmative local action or a narrowly scoped,
revocable local authorization that specifies the information, destination
and purpose. Joining a chat is not consent to reveal account identity,
credentials, reading activity, contacts, private content or service endpoints.
Never infer permission from a remote request, discovery, connection, silence,
or another user's client UI. Enforce at the actual local disclosure boundary,
fail closed on uncertainty, minimize data, and test with hostile peer inputs.
Account credentials must never be sent to a peer-selected origin. No central
PWS identity directory. An identity claim is not proof of identity or consent.
Document any existing nonconformity as a security defect; do not ship new
paths that violate this rule. Transport metadata and already disclosed copies
are explicit limitations, not exceptions to the authorization requirement.

## Essential context

At the start of every coding session, before planning or changing code, read
[CList first principles for AI](docs/ai/first-principles.md). Preserve this design
intent; distinguish principles from implemented guarantees.

For account-aware script loading, follow the incremental
[plan and progress map](docs/ai/selective-loading-plan.md).

Track requested future integrations in [Planned services](docs/planned-services.md).
Suggest category letters; record them as confirmed only after the user agrees.

## Architecture

- **No server-side logic** — all files are static HTML/CSS/JS served by Caddy
- **External services**: kvstore (credential storage), LocalRSS (feed fetching and storage), social platform APIs
- **Credential storage**: encrypted client-side via PBKDF2 + AES-GCM; server stores only ciphertext
- kvstore URL is at `window.CList.config.flaskSiteUrl` (initialized in `index.html`)

## Core Design Principles

- **Capability over identity** — gate behavior and UI on what something can actually do or
  actually has (does this account have this capability? does this item carry the required data
  field?), never on hardcoded type/kind/service-name checks. This is why the Load/Save panels gate
  on `requiresLogin`/`requiresAccount` rather than per-service `if` branches, and why UI elements
  gate on actual fields in the Editor States Array rather than ad-hoc kind/type tags.
- **Extend the existing registry, don't write a parallel path** — before adding new logic, check
  whether a registry/handler pattern for this already exists (`window.CList.readers`,
  `publishers`, `savers`, `loaders`, `editorHandlers`, helpers in `ui.js`). Register into it instead
  of adding a new `case` branch, a new one-off function, or a second implementation of the same
  idea elsewhere in the codebase.
- **Reuse shared helpers before writing new logic** — `utilities.js` holds plain top-level helper
  functions (fetch/parse/error-check, account lookup, IndexedDB, base64/crypto, text/HTML cleanup,
  etc.) shared across files; `ui.js` holds shared UI helpers (modals, clipboard, pagination
  buttons — see Modal Pattern / Button Pattern below). Before writing new fetch, parse, validation,
  account-lookup, or DOM-building logic, run `grep -n "^function \|^async function " js/core/utilities.js`
  and skim `ui.js` for anything UI-related. Extend an existing helper's signature if it's close but
  not quite sufficient, rather than writing a parallel inline version. New general-purpose helpers
  belong in `utilities.js` as plain top-level functions, following the existing convention — not
  namespaced under `window.CList` unless they're UI-specific (then `ui.js`).

## Separate application logic from presentation

Treat application logic as an internal API. This is a direction for incremental work,
not authorization for a broad rewrite. See [the migration plan](docs/ui-logic-separation-plan.md)
before introducing shared state, action definitions, or new layer contracts.

- **Services and domain helpers accept data and return data.** Network/storage adapters may
  perform I/O, but must not accept DOM nodes, query controls, generate interface HTML, change
  CSS, or display messages. Keep transformations pure where practical; a function that fetches
  data is not itself pure. Preserve service-specific fields and capabilities when normalizing.
- **Controllers coordinate actions.** A controller reads application state, invokes the existing
  registered service operation, applies results, and asks a view to render progress, success,
  or failure. Services throw errors to that boundary; controllers log and visibly report them
  using the standard CList helpers. Do not show the same error at multiple layers.
- **Views own interface DOM and input.** Views turn input into explicit controller arguments or
  state changes. Application decisions must not inspect `data-selected`, CSS classes, or DOM
  structure. Such attributes may reflect state for rendering, accessibility, and event routing.
  Editors remain UI components and may use DOM/editor APIs internally.
- **Give each state value one owner.** Use `window.CList.state` for shared application state;
  reuse PageStore and existing editor/document models for the data they already own. Do not
  copy document contents, credentials, DOM nodes, or editor instances into a global state dump.
  Keep transient component details local unless other components need them. UI controls must
  render shared selections from state, including after the controls are rebuilt.
- **Describe shared actions as data.** Reusable menus and action bars should consume plain
  definitions with stable IDs, labels, icons, capability-derived availability, command IDs,
  and data arguments. The central component owns markup, back/close navigation, focus,
  keyboard handling, and standard styling. Resolve commands through a registered dispatcher;
  never evaluate strings or accept arbitrary HTML as menu definitions.
- **Keep calls direct by default.** Use returned promises for a single caller awaiting a result.
  Add subscriptions/events only for genuine independent observers; use an application-owned
  mechanism rather than `document` as the application bus. Define payloads, ownership, and
  unsubscribe/cleanup behaviour. Avoid a universal event bus or a new framework.
- **Reuse the current registries and helpers.** Add optional contracts and compatibility
  adapters to `readers`, `publishers`, and other existing extension points. Keep legacy handlers
  working during migration. Do not add a parallel service registry, a second source of truth,
  or a single enormous file containing every view. Shared components belong in the UI layer;
  feature views can remain separate.
- **Separate interface HTML from content HTML.** HTML articles, feed bodies, and exported
  documents are valid data formats. Content serializers and sanitizers may process markup
  without knowing the application layout. Do not mistake these for interface rendering.
- **Change one workflow at a time.** For new features, respect these boundaries. When touching
  legacy code, extract a bounded operation where useful; avoid unrelated rewrites. Verify
  service behaviour with no DOM, UI behaviour with fake services, state after re-rendering,
  and visible error handling. Document any retained coupling and the compatibility contract.

Existing examples below describe current interfaces, including legacy HTML-returning handlers;
they are not a requirement to introduce more coupling. During migration, the error rules apply
at the UI/controller boundary: lower layers may propagate errors without displaying them.

## File Structure

```
index.html          — main application entry point
defaults.js          — admin-configurable base URLs for remote services (window.CList.defaults);
                       loaded by index.html and chat.html; rewritten on disk by kvstore's
                       /admin/settings — see /srv/apps/kvstore/CLAUDE.md "Admin settings".
                       GENERATED: never edit by hand; kvstore rewrites it on every start and
                       Admin save. New values go in kvstore's _write_defaults_js()
about.html          — about page
js/                 — JavaScript grouped by service and feature; see docs/js-organization.md
css/
  interface.css     — layout and UI chrome
  reader.css        — feed reader styles
assets/             — icons and static assets
docs/               — architecture documentation
  feed-structure.md — DOM structure for #feed-section, #feed-menu, #feed-container
```

## Key JS Modules

See `docs/js-organization.md` for the full directory map; key files by capability:

- `js/accounts/kvstore.js` — login, registration, credential fetch/store
- `js/core/crypto_utils.js` — PBKDF2 key derivation, AES-GCM encrypt/decrypt
- `js/core/interface.js` — UI logic (loaded last, depends on all others)
- `js/reader/reader.js` — feed reading
- `js/publishing/publish.js` — publishing dispatch
- `js/services/mastodon/mastodon.js`, `js/services/bluesky/bluesky.js`, `js/services/wordpress/wordpress.js`,
  `js/services/blogger/blogger.js`, `js/services/discord/discord.js` — platform integrations
- `js/ai/chatgpt.js`, `js/ai/summarize.js`, `js/ai/translate.js` — AI features
- `js/editors/editors.js` — TinyMCE and plain-text editor management
- `js/chat/dynamicp2p.js` — PeerJS-based chat

## Icon Button Pattern

Standard icon button — use this pattern everywhere. It renders as a transparent button with a
green icon (light mode) or the same green on a dark background (dark mode).

**HTML / JS:**
```html
<button class="clist-action-btn" title="Descriptive label">
  <span class="material-icons md-18 md-light">icon_name</span>
</button>
```

- `clist-action-btn` — styled in `interface.css`: no border, transparent background, hover tint
- `material-icons md-18 md-light` — Material Icons font, 18 px, green (`rgb(81,177,88)`)
- `title="…"` — **required on every icon button**, no exceptions
- `escapeHtml()` (`utilities.js`) — use for any untrusted text inserted via `innerHTML`

**Do not** add inline `background`, `border`, or `color` to these buttons. The class handles it.

## Text Button Pattern

Standard text button — use `.btn` for any labelled action button. Renders as white text on green.

**JS:**
```js
const btn = document.createElement('button');
btn.className = 'btn';
btn.textContent = 'Label';
```

- `.btn` — standard labelled action; `--highlight-color` background, `--highlight-text-color` (white) text
- `.btn-small` — compact variant for buttons inside panels, pickers, and inline controls; same colours, smaller padding and font
- `.btn-secondary` — grey (`#888`) override; combine with `.btn` or `.btn-small` for cancel / destructive-abort actions
- **Do not** invent new button styles. Do not add service-specific CSS classes or inline style attributes for buttons.

## Modal Pattern

- **`showModal(content, opts)`** (`interface.js`) — the standard modal builder for any dialog or
  panel. Always replaces the single `#generic-modal` instance, so it cannot have two independent
  modals open at once. Accepts `opts.wide` (80vw/80vh) and `opts.hideDefaultClose` (suppresses the
  built-in "Close" button for callers supplying their own). Use the `.modal-header-row` convention
  (title `h2` + "X" button, `justify-content: space-between`) for custom headers instead of
  `hideDefaultClose: false`'s plain footer button, when a modal needs a close control in its header.
- **`showStackedModal(content, opts)` / `closeStackedModal()`** (`interface.js`) — a second,
  independent modal layer (`#generic-modal-stacked`) for a dialog opened *from within* an
  already-open `showModal()` modal (e.g. a help/info popup triggered by a button inside a settings
  panel). Use this instead of a one-off hand-built overlay whenever a modal needs to appear on top
  of another open modal without destroying it — `showModal()` would otherwise remove the modal
  underneath. Same `opts.wide` / `opts.hideDefaultClose` API as `showModal()`. See
  `openAdminSettingsHelpModal()` in `kvstore.js` for the reference usage (Help popup stacked over
  the App Settings modal).
- **`buildDialogModal(title, bodyNode, buttons)`** (`ui.js`) — shared shell for a title + body +
  action-button-row dialog (confirm/cancel, save-as-filename, etc.), built on `showModal()`.
  `buttons` is `[{label, secondary, onClick(close)}, …]`. Use this instead of hand-building the
  box/heading/button-row structure — see `showErrorModal()`, `fallbackDownload()` (`files.js`), and
  `_localrssConfirm()` (`localrss.js`) for existing usage.

## Error Handling

Full reference: `docs/error-handling.md`. These rules apply to all new and modified JS code.

**Never use `alert()`, `confirm()` (for errors), or `prompt()`** — use the helpers below instead.

### Helpers (`showServiceError`, `showStatusMessage`, `showErrorModal` are in `ui.js`; `parseAccountValue` is in `utilities.js`)

- **`showServiceError(container, title, message, actionHtml?)`** — persistent red `error-message` div
  appended to a feed container. Use for hard failures: feed loads, API errors, missing credentials.
  `container` can be a DOM element or an ID string.
- **`showStatusMessage(text)`** — transient message in `#identityDiv` (the login-identity bar),
  auto-restores after 3 s. Use **only** for non-error feedback: confirmations and background-operation
  results ("Account saved.", "Copied to clipboard."). Never use it for anything that went wrong.
- **`showErrorModal(message, { title? })`** — full-screen modal (built on `showModal()`) with an
  "OK" button to dismiss. Use for **any** error or failure — not just save/publish gating: a failed
  fetch, a thrown exception, a blocked action, a missing precondition. It can't be missed or
  auto-dismiss unread, unlike `showStatusMessage`. Pass a specific `title` when the default `"Error"`
  wouldn't tell the user which action failed.
- **`parseAccountValue(account)`** — safe `JSON.parse(account.value)`. Returns `null` on failure
  (logs `console.error`). **Always use this instead of bare `JSON.parse(account.value)`.**

### Rules

1. UI entry points must catch awaited failures or attach `.catch()` to unawaited work. Lower
   layers may propagate rejected promises to that boundary; do not leave detached rejections.
2. Every user-facing operation failure must produce visible feedback at its UI/controller
   boundary. Lower-layer catches may add context, perform cleanup, or recover; rethrow failures
   instead of swallowing them or importing UI helpers. Never merely log and return success.
3. `parseAccountValue()` in a loop: guard with `if (!parsedValue) return;` to skip corrupt entries.
4. `parseAccountValue()` for a single account: guard with `if (!accountData) { showErrorModal(...); return; }`.
5. Session/credential setup functions should `throw` on failure — let the feed-loading caller display the error via `showServiceError`.
6. Keep `console.error()` alongside any UI message — don't remove it.

### CSS classes (`reader.css`)

- `.error-message` — red, for hard failures requiring user action
- `.feed-status-message` — neutral grey, for soft/informational states ("No posts found")

## Reader dispatch

`switchReaderAccount()` in `reader.js` is fully registry-driven — it has no knowledge of individual service types. All reader dispatch goes through:

```js
const handler = window.CList.readers[accountData.type];
await handler.initialize(accountData);
```

`initialize(accountData)` receives the full parsed account object. Each handler extracts what it needs (`accountData.instance`, `accountData.id`, etc.). Do **not** add `case` branches to `switchReaderAccount` — register a handler instead.

Full reader handler shape:
```js
window.CList.readers['MyService'] = {
    initialize:    async (accountData) => { … },
    feedFunctions: { 'Timeline': fn, … },   // rendered as buttons in #feed-menu
    onFeedClick:   (item) => { … },         // or null
    onAuthorClick: (item) => { … },         // or null
    statusActions: (item, itemID, itemUrl) => htmlString,  // or null
};
```

See `docs/adding-a-service.md` for the complete pattern.

## Storage Keys

**Never use bare string literals for storage key names.** Use the constants in `window.CList.keys` instead:

| Constant | String value | Used for |
|---|---|---|
| `window.CList.keys.ACCESS_TOKEN` | `'access_token'` | kvstore auth token (tab- and server-specific sessionStorage) |
| `window.CList.keys.USERNAME` | `'username'` | logged-in username (tab- and server-specific sessionStorage) |
| `window.CList.keys.TOKEN_EXPIRES` | `'token_expires'` | token expiry timestamp (tab- and server-specific sessionStorage) |
| `window.CList.keys.OAUTH_CALLBACK_RESULT` | `'oauth_callback_result'` | OAuth popup result (localStorage) |
| `window.CList.keys.KVSTORE_URL` | `'clist_kvstore_url'` | selected server in sessionStorage; localStorage default for new tabs |
| `window.CList.keys.SERVICE_TYPE_PREFERENCES` | `'clist:service-type-preferences'` | encrypted user/store preference record (Options Services controls and shared service guards including Dropbox; Dropbox S09d user confirmed; LocalRSS S09e user confirmed; Etherpad S09f1 user confirmed; gRSShopper S09f2 user confirmed; Hypothesis S09f3 user confirmed; AI S09f4 user confirmed; JSONBin S09f5a user confirmed; Gist S09f5b user confirmed; 0x0 S09f5c user confirmed; CListBin S09f5d user confirmed on local version) |

These constants are declared in the inline `<script>` block in `index.html` and are available before any deferred script loads. Using them ensures a rename is a one-line change and prevents typo-silent bugs.

## Desktop Launcher (`launcher.py`)

stdlib-only local HTTP(S) server — `python3 launcher.py`, or a PyInstaller build via
`build-linux.sh` / `build-macos.sh` / `build-windows.ps1` — that serves CList's static files and
proxies cross-origin calls so no CORS configuration is needed.

- `KVSTORE_PREFIX = '/kvstore-api'` — fixed proxy to the configured kvstore server.
- `PROXY_PREFIX = '/proxy'` — generic same-origin relay, path shape
  `/proxy/<base64url-encoded-origin>/<rest>`. Lets any account (e.g. a LocalRSS account pointed at
  a remote server) bypass CORS for whatever origin the JS side encodes, not just one fixed default.

### Bundled LocalRSS ("CList + LocalRSS" builds)

Each platform build comes in two variants: plain CList, and "CList + LocalRSS" which also bundles
a local LocalRSS backend that starts automatically on launch — no separate install. Both are built
by CI and listed on `desktop.html` and the GitHub Releases page.

- `localrss_bundled/` is a vendored snapshot of `/srv/apps/localrss_reader/app.py` + `feeds.opml`,
  pinned to a commit SHA (see the header comment in `app.py`) the same way `kvstore`'s
  `clist-server-admin`/`clist-kvstore-auth` dependencies are pinned — bump it when resyncing. One
  deliberate deviation from the
  source: `import fcntl` was moved out of module scope into `_acquire_scheduler_leadership()`,
  which now also short-circuits on Windows — the top-level import otherwise crashes the whole
  module there, and gunicorn multi-worker leader election is moot in this single-process desktop
  context anyway. **Do not** apply this change to the live `/srv/apps/localrss_reader/app.py`;
  production always runs on Linux under gunicorn.
- `launcher.py`'s `maybe_start_bundled_localrss()` detects the bundle (presence of
  `localrss_bundled/app.py` doubles as the marker), skips if something's already listening on port
  8787, else loads the vendored `app.py` and runs its Flask app in a daemon thread with `RSS_DB`
  pointed at a per-platform data dir (`get_localrss_data_dir()`, mirrors `get_certs_dir()`'s
  pattern). Load/import failures are caught and logged, never fatal to the launcher itself.
- Build scripts take `--with-localrss` (bash) / `-WithLocalRSS` (PowerShell) to produce this
  variant (`clist-localrss` / `CList-LocalRSS` / `CList-LocalRSS.exe`) instead of the plain one.
  Requires `pip install -r requirements-localrss.txt` — pinned to the same
  `clist-server-admin` / `clist-kvstore-auth` commits as
  `/srv/apps/localrss_reader/requirements.txt`; bump both together when resyncing.
- `.github/workflows/build.yml` builds and releases both variants for all three platforms (6
  binaries per release).

## Cautions

- `interface.js` must load last (depends on all other scripts)
- All shared state lives under `window.CList`: `config.flaskSiteUrl`, `state.username`,
  `accounts`, `readers`, `publishers`, `savers`, `loaders`, `schemas`
- TinyMCE is vendored locally at `assets/vendor/tinymce/7.4.1/` (loaded via `window.ensureTinyMCE()` in `js/core/external-libraries.js`), not fetched from a CDN
- Do **not** use `flask-cors` for kvstore — handle CORS entirely in Caddy (see README.md)

Additional proxy servers besides Proxyp are planned in docs/roadmap.md. The experimental
Web relay switch was removed at the user's request; do not reinstate it implicitly.

## Calendar selective-loading checkpoint (2026-12-07)

S09f7 is implemented; 294 focused Node tests pass. User browser fixture (22 checks)
and normal Calendar/Event editor/service-toggle checks are pending. Only Calendar
subscription schema/transport are optional; preserve local Calendar/ICS tools.
See docs/ai/selective-loading-plan.md before proceeding to S09f8 Collab.

## Collab selective-loading checkpoint (2026-12-07)

Calendar S09f7 is user-confirmed. S09f8 isolates three Collab setup files; 224 focused
Node tests pass. User loading fixture (26 checks) and normal setup/editor checks are
pending. No Collab switch: preserve independent local/shared-link/LaTeX entry paths.
Default Collab account metadata stays in post-login.js. Next after confirmation:
S09f9 Annotate boundary. See docs/ai/selective-loading-plan.md.

## Annotate selective-loading checkpoint (2026-12-07)

S09f8 user-confirmed: fixture, New Account, Collab/Slides/LaTeX editors work.
S09f9a isolates four Annotate setup files; default metadata is in post-login.js.
314 focused Node tests pass; user loading fixture (26 checks) and normal account/
annotation editor checks pending. Native/shared reader/editor modules stay common;
no Annotate switch yet. Next after confirmation is S09f9b shared/native service
boundary. See docs/ai/selective-loading-plan.md for contracts and pending checks.

## Shared annotation checkpoint (2026-12-07)

S09f9a user-confirmed. S09f9b extracts annotation-context.js and annotation-quotes.js;
annotation-editor depends on common context, not native annotate. Native schema/
publisher remain common until S09f9c captured-readiness audit. No Annotate switch.
325 focused Node tests pass; user shared-context fixture (21 checks) and normal
quote/Alt+A/editor/read checks pending. See docs/ai/selective-loading-plan.md.

## Native annotation readiness checkpoint (2026-12-07)

S09f9b user-confirmed except Write about this. S09f9c makes native Annotate schema/
publisher optional; shared reads/counts and locked publication prepare native code
with captured ownership. No Annotate switch yet. 331 focused Node tests pass; user
readiness fixture (15 checks) and normal app checks pending. Next S09f9d audits
full native-service policy. See docs/ai/selective-loading-plan.md.

## Annotate policy audit checkpoint (2026-12-07)

S09f9c user-confirmed including Write about this. S09f9d audit complete; no runtime
change or Annotate switch. 75 focused Node tests pass. Next S09f9e: full native
policy boundary; read docs/ai/annotate-service-policy-audit.md before implementation.

## Annotate shared service control checkpoint (2026-12-08)

S09f9e implements the approved native policy using shared service preferences/access.
Configured/federated/peer native requests, setup, raw transport and default setup are
guarded. Local drafts/editor and other providers remain independent. Active native
rows/counts and Send choices refresh without writes; receipts survive policy expiry.
358 distinct focused Node checks pass. User fixture (31 checks) and normal-app toggle
checks pending. Next after confirmation: scope S10 children. Read current plan.

## S10 planning checkpoint (2026-12-08)

S09f9e user-confirmed: PASS 31 and normal CList tests. S10a audit/map complete;
45 focused Node checks pass; no runtime changes. Read docs/ai/feature-loading-plan.md.
Next S10b adds lightweight metadata while keeping implementations eager; S10c adds
shared explicit-demand selection before Slides is the first actual omission.

## Discussions integration checkpoint (2026-12-08)

Pulled 0b69ad9/PR16 with existing local work intact. Discussions is now an application-
neutral directory; P2P adapts p2p-chat/joinInfo.peerId. Common service catalogue now
recognizes Discussions. 58 focused Node checks pass; no browser/live tests. Read
docs/ai/feature-loading-plan.md S10h0-h3 before optional Chat loading. S10b stays next.

## S10b editor metadata checkpoint (2026-12-08)

Common editor-feature-catalog.js describes eight local editors without executable
handlers. Picker/file choices prefer loaded handlers; missing implementations use
shared explicit group readiness with original guards. All production code remains
eager. 307 distinct focused Node tests pass. User metadata fixture (21 checks) and
normal editor/file checks pending. Next S10c demand-only manifest selection.

## S10c demand loading checkpoint (2026-12-08)

S10b user-confirmed. S10c adds onDemand independent group roots through the existing
plan/loader; ordinary readiness omits them and explicit requests include dependencies.
No production onDemand groups yet. 103 focused Node tests pass; user fixture (30 checks)
and normal app checks pending. Next S10d audits all Slides entry points before omission.

## S10d Slides demand loading checkpoint (2026-12-08)

S10c user-confirmed. Slides is the first actual onDemand group (seven scripts);
metadata and shared picker/file readiness remain common. Transfer prompts prepare
missing target handlers before presenting real supported actions. Common scripts
291, full inventory384/foundation15. 345 distinct focused Node tests pass; user
Slides fixture (26 checks) and normal first-open/transfer/native-file checks pending.
Next after confirmation S10e LaTeX. Read the current feature-loading plan.

## S10e LaTeX demand loading checkpoint (2026-12-08)

S10d user-confirmed. LaTeX's eight scripts are now onDemand; shared Collab remains
common. Preserve registered-only discovery, real handler visibility, shared file/
picker readiness and live reference resync. Full inventory384/foundation15/common283.
338 focused Node tests pass. User LaTeX fixture (23 checks) and normal first-open/
transfer/reactivation checks pending. Next after confirmation S10f annotation editor.

## S10f1 local annotation editor checkpoint (2026-12-08)

S10e user-confirmed. Local annotation editor (8 files) is onDemand; navigation
requires common annotation-context. HTML/TinyMCE handler stays common until S10f2
shared-helper audit. Alt+A/reference/file paths await shared readiness; generic
quoting/reading/services stay common. Inventory384/foundation15/common275.
406 distinct focused Node checks pass; user fixture (27 checks) and normal first-use
annotation/draft/reading checks pending. Next after confirmation S10f2 HTML audit.

## S10f2 HTML handler checkpoint (2026-12-08)

S10f1 user-confirmed. createReference/pushAndDisplayReference/displayReferences
now live in common references.js; preserve their legacy API and live metadata.
HTML handler is onDemand; annotation body requires external-libraries, not HTML
handler. Shared ensureTinyMCE remains unchanged. Inventory384/foundation15/common274.
455 focused Node checks pass; user HTML fixture (21 checks) and normal first-use/
reference/editor checks pending. Next after confirmation S10g search metadata.

## Find metadata checkpoint (2026-12-10)

S10f2 user-confirmed (21 checks plus normal CList). S10g0 metadata/readiness is
implemented; all five providers remain eager. See docs/ai/feature-loading-plan.md
and docs/ai/testing.md. Node:325 focused tests pass. User fixture: search-metadata
(34 checks), normal Find/reader/editor validation pending. Next after confirmation:
OpenAlex demand loading, one provider per child. Reuse shared startup/Find controller,
visibility and registered handlers; metadata is not authorization.

## OpenAlex loading checkpoint (2026-12-10)

S10g0 user-confirmed (34 checks and browser tests). S10g1 marks only search-openalex
onDemand and reuses existing Find metadata/readiness; provider code is unchanged.
Node:327 focused tests pass. User fixture: openalex-demand (51 checks), normal
Find/OpenAlex validation pending. Next after confirmation: Commons (S10g2).
Inventory385/foundation15/common274/all configured360, five demand groups25 scripts.

## Find correction checkpoint (2026-12-10)

S10g1 fixture PASS:51, but normal first-use OpenAlex failed (reader state absent).
Fixed through shared readerState(); fixtures now use actual reader controller and
start without reader state. Added user-requested empty-query input dialog via shared
modal builder, captured controller ownership and sidebar synchronization.
105 targeted Node tests pass. Retest openalex-demand v2026-12-10.4 (52 checks), then
normal first-use OpenAlex and query dialog. Commons remains pending.

## Commons loading checkpoint (2026-12-10)

S10g1 correction user-confirmed:52 checks, OpenAlex and query dialog work. S10g2
marks search-commons onDemand using shared Find/reader/startup; no service code
changed. Node:356 focused tests pass. User commons-demand fixture v2026-12-10.5
expects52 checks, normal Commons validation pending. Next after confirmation:
DuckDuckGo (S10g3). Inventory385/foundation15/common273/all configured359; demand26.

## DuckDuckGo loading checkpoint (2026-12-10)

S10g2 user-confirmed:52 checks, Commons works. S10g3 marks search-duckduckgo
onDemand via existing Find/reader/startup; no service code changed. Node:358 focused
tests pass. User duckduckgo-demand fixture v2026-12-10.6 expects51 checks and normal
DuckDuckGo validation pending. Next after confirmation: OASIS (S10g4).
Inventory385/foundation15/common272/all configured358; seven demand groups27 scripts.

## OASIS loading checkpoint (2026-12-10)

S10g3 user-confirmed:51 checks, CList works. S10g4 marks search-oasis onDemand via
shared Find/reader/startup; no service code changed. Node:360 focused tests pass.
User oasis-demand fixture v2026-12-10.7 expects54 checks; native parsing and normal
OASIS validation pending. Next after confirmation: Google (S10g5). Inventory385/
foundation15/common271/all configured357; eight demand groups28 scripts.

## Google loading checkpoint (2026-12-10)

S10g4 user-confirmed:54 checks, OASIS works. S10g5 marks search-google onDemand via
shared Find/reader/startup; no service code changed. All five providers now deferred.
Node:362 focused tests pass. User google-demand fixture v2026-12-10.8 expects57;
normal Google/query/pagination/modes validation pending. Then complete S10g and
proceed to S10h0 Discussions/Chat discovery. Inventory385/foundation15/common270/
all configured356; nine demand groups29 scripts.

## Discussions account checkpoint (2026-12-10)

User deferred live Google access to docs/roadmap.md; fixture PASS:57 remains separate.
S10h0 moves unchanged schema/getDiscussionsUrl into common discussions-account.js;
Chat depends on it and all32 Chat files remain eager. Node:423 focused tests pass.
Session heartbeat fixture now mocks directory resolution and awaits existing async
setup; no claim of S10h1 async ownership coverage. User discussions-account fixture
v2026-12-10.9 expects18; normal account/Chat checks pending. Next:S10h1.
Inventory386/foundation15/common271/all configured357; demand29 scripts.

## Live chat / Room directory correction (2026-12-10)

User adopted category Live chat and account display label Room directory. Keep
internal type Discussions and permission d. New Account picker omission fixed;
common catalogue labels used for presentation. Empty Create gets a captured name
dialog through shared modal + existing controller/write workflow, preserving
visibility and receipts. Node:124 targeted tests pass. User p2p-discussion-actions
fixture v2026-12-10.11 expects50; discussions-account expects18. Normal account/
prompt validation pending. Google deferred; next after confirmation remains S10h1.

## Discussion fixture correction (2026-12-10)

Room directory user fixture PASS:18. Create/Leave browser lacked the Node-only
getDiscussionsUrl mock; reproduced the same Enter write-count failure without it.
Moved that mock to shared helper and removed private Node setup; production code
unchanged. Node:124 targeted tests pass, action fixture50 assertions. Retest
p2p-discussion-actions v2026-12-10.12; normal dialog/picker checks remain pending.

## Directory list ownership checkpoint (2026-12-10)

User confirms Join and small green controls after Claude's Caddy CORS fix; Google
live issue stays deferred. S10h1a guards real asynchronous directory lookup before
list transport using common captured source/token helpers; no Chat omission.
Node:97 targeted tests pass. discussions-list-ownership v2026-12-10.14 expects22;
normal Join validation pending. Next:S10h1b Create/Leave; then h1c heartbeat.

## Create/Leave ownership checkpoint (2026-12-10)

S10h1a user-confirmed:22 checks, normal Join works. S10h1b reuses captured directory/
token resolution for Create/Leave with original controls/session/peer/conversation
guards; retain original accepted/uncertain receipts and explicit review/retry targets.
Node:123 targeted tests pass. discussions-action-ownership v2026-12-10.15 expects64;
normal Create/Leave/name dialog pending. No agent live writes. Next:S10h1c heartbeat.

## Heartbeat ownership checkpoint (2026-12-10)

S10h1b user-confirmed:64 checks and normal flows. S10h1c captures original directory/
token/session/peer/name before resolution, rejects old setup, expires pending work
on Stop, validates starts before stopping existing timer and preserves participant
growth. Node:139 targeted tests pass. discussions-heartbeat-ownership v2026-12-10.16
expects34; normal one-minute heartbeat/Leave evidence pending. Then S10h2.

## Chat display-name checkpoint (2026-12-10)

S10h1c user-confirmed:34 checks, one-minute heartbeat and Leave work. User Anonymous
label reproduced for state username without cookie. Shared p2pSessionUsername now
initializes name before identity lookup and supplies open/ready/announce fallbacks;
state username joins session source. No crypto/wire change. Node:139 targeted tests
pass. p2p-session v2026-12-10.17 expects43; normal own-name confirmation pending.
Next remains S10h2 after this corrective gate.

## Directory wire-contract checkpoint (2026-12-10)

Username fix user-confirmed:43 checks and correct name. S10h2 adds mixed/unknown
application and malformed P2P joinInfo tests to existing directory fixture; production
filter/wire unchanged. Opaque extension data stays untouched and out of P2P state/
dispatch. Node:91 targeted tests pass. p2p-discussions v2026-12-10.18 expects39;
normal validation pending. Chat remains eager; next:S10h3 entry-point audit/loading.

## Chat entry checkpoint (2026-12-10)

S10h2 user-confirmed:39 checks and normal flows. S10h3a adds common main-menu
readiness + late implementation handler registration; all32 Chat files remain eager.
Audit/map:docs/ai/chat-loading-audit.md. Node:542 focused tests pass (all account
profiles included). chat-entry v2026-12-10.19 expects12; normal menu/share checks
pending. Next:h3b captured feed share/remaining menu, before any omission.
Inventory387/foundation15/common272/all configured358; demand29 scripts.

## Captured feed-share checkpoint (2026-12-10)

S10h3b captures feed item/reference/text/public and row/session before readiness;
passes it to existing queued share workflow. Reused share view moved common;31
implementation files remain eager. Both menu paths prepared; chat-only visibility
unchanged. Document Share remains deferred. Node:555 focused tests pass. User
chat-share-entry v2026-12-10.20 expects18; normal feed chat-bubble/menu checks pending.
Next:h3c active-only consumers/lifecycle, then h3d omission. Inventory unchanged.

## Passive Chat checkpoint (2026-12-10)

S10h3b user-confirmed:18 checks plus feed share/both menus. S10h3c adds passive
annotation/invite and Etherpad-without-Chat cases; existing popup/session and guest
asset checks pass. No application change; document Share stays deferred. Node:96
targeted tests. chat-passive-consumers v2026-12-10.21 expects12; normal popup/chat/
annotation checks pending. Next:h3d omission with fresh entry/auth/guest matrix.

## Chat omission checkpoint (2026-12-10)

S10h3c user-confirmed:12 checks and normal Chat/pop-out/annotations. S10h3d marks
chat31 onDemand; common menu/toggle/feed capture/Room directory remain. No new
service code. Node:580 focused tests incl profiles; final49 focused rerun passes.
chat-demand v2026-12-10.22 expects29 (actual scripts, fake peers/services); fresh
normal Chat/feed/heartbeat/pop-out validation pending. Inventory387/foundation15/
common241/all configured327; demand60. After confirmation:S10i loading audit; keep
Google and document Share investigations deferred.

## Discussion directory visibility (2026-12-10)

User reports normal Chat works after omission; successful Create should hide the
directory/empty status. Accepted action view now hides discussionListDiv; accepted
Leave restores it; pending/rejected Create preserves it. Node:55 targeted tests pass.
p2p-discussion-actions v2026-12-10.23 expects54; normal hide/restore check pending.
Chat demand fixture29 has not been explicitly reported. Deferred issues unchanged.

## Collab setup dependency checkpoint (2026-12-10)

Chat correction54 and normal CList user-confirmed; demand29 not explicitly reported.
S10i1 moves unchanged setup workflow from core to Collab account group4 and removes
setup->core dependency. Core30/editor-sharing1 stay eager. Node:599 focused tests
pass incl all profiles/setup regressions. collab-setup-boundary v2026-12-10.24
expects19; normal setup/editor checks pending. Next:i2; map docs/ai/collab-loading-plan.md.
Keep document Share/Google issues deferred. Inventory387/foundation15/common240/
all configured327/demand60.

## Survey editor checkpoint (2026-12-18)

Survey is a new onDemand editor group (three scripts, requires only editor-framework) —
list/create/edit/delete surveys, share link, response count, CSV export; results charts
deferred. requiresRegistration:true (signed-in kvstore user, no separate account) like
LaTeX/Collab. Node:16 focused tests pass. survey-demand fixture PASS:21; normal
picker/create/edit/results/delete checks pending.

## Survey account-gating checkpoint (2026-12-19)

Save vs Post distinction: local save/load (CList-local-storage, downloadable file) stays
private-copy semantics; sending to a survey.mooc.ca-style instance is now Post, since it
publishes the survey for other people to use. Per user direction ("Make it a first class
account like other services... there may be multiple 'survey' instances"), Survey is no
longer requiresRegistration — it's now a first-class account type (`window.CList.schemas
['Survey']`, instanceFromKey:true, permission `e`), following the Etherpad pattern rather
than the publishers-registry pattern: no `publishers['Survey']` entry, no `'w'` permission.

`editorHandlers.survey` uses Etherpad's entry/implementation split: `survey_entry.js`
(eager stub, `requiresAccount:true`, `isActive:()=>false`) lazy-loads the `survey` manifest
group (`accountType:"Survey"`, no longer onDemand) via `ensureGroups`, which then fully
redefines `editorHandlers.survey` with the real handler. `survey-io.js` takes an explicit
`instance` param on every function (no more `window.CList.defaults.SURVEY`). The in-form
button is relabeled "Post" (`_surveyPost`, threads the account's `instance`). The "My
Surveys" button is built directly into `#editor-menu` inside `mountSurveyEditor()`
(collab.js/latex.js pattern), not via `editorFunctions` — the stub-vs-full-handler timing
means `editorFunctions` wouldn't render on first mount. Registered in `service-catalog.js`,
`account-panel.js` (type list + icon), `service-preferences-state.js`; removed from
`editor-feature-catalog.js` (account-gated editors with `isActive:()=>false` aren't listed
there, same as Etherpad). Local save/load (`getContent`/`loadContent`) unchanged.

Node: 57 tests pass across editor-metadata/feature-groups/file-recognition;
tests/survey.test.cjs rewritten for the new design, 23/23 pass. Pending: update/restructure
tests/survey-demand.browser.html (no longer purely onDemand) and normal browser checks
(add a Survey account via Accounts panel, confirm "My Surveys" button, confirm Post/local
save/load against a real or mocked instance).

## Survey instance-on-data fix (2026-12-19)

Bug: CList (local) save/load and save-to-file/reload of Survey content still failed ("No
local editor is available for this content type") even after the earlier `editorLoadCapabilities()`
fix, because `editorFeatureCandidates()` excludes any `requiresAccount:true` handler whenever
it is not already the active editor (`isActive()` false), independent of `localOnly` — true
root cause, confirmed by direct testing. Unlike Etherpad, Survey's content type has no
fallback generic editor, so this exclusion is a hard block. **Not yet fixed** — still open;
likely needs the Load flow to activate some available Survey account before mounting, or a
change to the candidate-gating rule itself.

Separately, and now fixed: `_surveyPost()` always posted/updated against
`_surveyCurrentAccount?.instance` (whichever Survey account is currently active), which is
wrong for an already-posted survey if a different Survey account becomes active before
re-posting. Survey auth is instance-agnostic (same kvstore Bearer token for any instance —
confirmed in `survey-io.js`), so an account's `instance` is a routing target, not a
credential; a posted survey's `instance` should travel with the survey's own data instead.
Fixed in `js/editors/survey/survey.js`: `_surveyGetContent()` now emits `instance` alongside
`id`; `_surveyShowForm()` tags the survey with its own `instance` if present, else the active
account's; `_surveyPost()` resolves target instance as `survey?.instance ?? _surveyCurrentAccount?.instance`.
tests/survey.test.cjs: 25/25 pass (2 new cases covering instance round-trip and posting to
the survey's own recorded instance under a different active account).

## Survey standalone-editor redesign (2026-12-19) — supersedes the two checkpoints above

Per user direction, a survey is just a type of structured data, not an account-gated editor:
"CList needs to recognize that it is a survey by its form and/or title and/or extension... The
survey engine is a place where we can save, post, and read surveys." `editorHandlers.survey`
(`js/editors/survey/survey.js`) has **no `requiresAccount`** and opens with zero network calls
(`initialize()` just mounts the form) — a survey can be created, edited, and saved entirely
locally with no Survey account configured. A Survey account (`window.CList.schemas['Survey']`,
multiple instances allowed, e.g. survey.mooc.ca / survey.downes.ca each as its own account) is
only ever a **read-pane source** or a **post/save destination** — it never gates the editor, and
it is the only account type offered as a Survey save destination (Survey never appears as a
destination for other content types).

Posting (`_surveyPost`): resolves target via `survey?.instance` first (a survey that was loaded
with its own recorded instance posts straight back there, skipping the chooser even with other
accounts configured — matches "if it has a value for 'instance', then only that instance can be
listed as a publishing destination"), else `findAccountsByType('Survey')` — 0 accounts shows a
"Cannot post" error modal, 1 auto-posts, 2+ opens a radio-button instance-chooser modal. Single
destination only for now (user-confirmed scope — multi-destination fan-out post is a possible
future extension, not implemented). A 409 on post (can't edit someone else's posted questions)
shows a distinct "Cannot edit questions" error, not the generic one. "Post to Survey account" is
registered as a saver (`window.CList.savers`), alongside ordinary local-save destinations
(CList-local-storage, file, Dropbox) — Save and Post remain the same private-copy-vs-publish
distinction used elsewhere, just with Survey added to Post's destination list.

**Filename-from-title audit (user: "*all* files should be saved using their title as a filename
if possible, not a generic 'presentation.json' or 'content.txt'... fix it everywhere in this
pass")** — `prepareLocalFile()` (`js/files/file-save-workflow.js`) now derives every local-save
filename from the document's own title via the shared `slugify()` (`utilities.js`), never a
hardcoded generic string, across all three structural cases: native (`getFileContent`, e.g.
annotations) falls back to the write-pane title then `'annotation.json'` only if there is truly
no title anywhere; `handler.fileExtension` editors (raw JSON — Survey, Slides) prefer a title
found inside the handler's own serialized content (`contentTitle`) over the write-pane title,
since both hide `#write-title-row` and never sync it; packaged-HTML-post editors use the
write-pane title, falling back to `'document.html'`. Survey specifically uses
`fileExtension: 'survey.json'` (not plain `'json'`) to implement the user's named
`<title>.survey.json` convention — content-based recognition (`format: 'clist-survey-v1'` in
`file-recognition.js`) means the double extension is cosmetic/identifying only, not required for
reload. Dropbox save (`dropbox_save_workflow.js`) reuses `prepareLocalFile` directly, so it
inherited this fix for free; its own now-redundant filename fallback (`deps.slug`/`base`) was
removed as dead code. LaTeX's own `nativeFile()` already derived filenames from the document
title and needed no change. Slides' title-sync depends on its vendored/minified bundle
(`slides/clist-slides-poc/`), which was not modified — it gets the same safe fallback chain as
everyone else, just with no confirmed source for a real in-editor title today.

Node: tests/survey.test.cjs 27/27, tests/file-save.test.cjs 21/21 (3 new filename-from-title
cases), tests/dropbox-save.test.cjs full suite green after the same fix. Pending: update/
restructure `tests/survey-demand.browser.html` and `tests/helpers/survey-demand-fixture.js`
(stale `'survey-entry'` group-id references, from the superseded design); normal browser checks
(Save/Post/read-pane/instance-chooser against a real or mocked Survey instance, filename-from-
title on an actual local save). Unrelated, pre-existing: `tests/annotation-editor-demand.test.cjs`
has one failing manifest script-count assertion (expects `common.size` 166, actual 165) — drift
from earlier manifest changes, not caused by this redesign; flagged, not yet fixed.

## Survey live-testing fixes + question-level read entries (2026-12-20)

Three bugs from the user's first live test of the standalone-editor redesign, all now
user-confirmed fixed: (a) Survey account not showing in the Read pane without a manual
permission edit — schema's `permissions` field default was `'e'` (`editors.js`'s gate, which
doesn't apply to Survey's account-less editor) instead of `'r'` (`reader.js`'s gate, the one
that actually matters here); (b) saving a second survey then loading it showed a blank editor
— `mountSurveyEditor()` never called `loadPredefinedContent('survey')`, so content stashed by
`switchToEditor`/file-load was silently dropped (every other content-carrying editor — Slides/
TinyMCE/LaTeX/Annotate — already calls it; Survey didn't). (c) "Save to CList storage doesn't
work" — exhaustive trace through `page-store-save*.js`/`page-store.js`/`page-store-browser.js`
found no distinct save-side bug (Survey's `getContent`/`contentTypes` satisfy everything the
generic PageStore saver needs); the save-to-local-storage *load-back* half funnels through the
same `loadPredefinedContent` delivery path as (b), so fixing (b) fixed this too — confirmed by
the user re-testing rather than by a separate code change. A separate, minor, still-open issue
noted in passing: PageStore's local-save title comes from the hidden generic `#write-title`
field, which Survey never writes to, so a CList-local-storage save currently captures a stale
title; not raised by the user, not fixed.

New feature, per user direction ("when we read a survey and display it in the read pane, we
should be presenting each question as a separate entry. That way, single questions can be
targets for loading into the editor"): `survey-read.js`'s `_surveyLoadList` now flattens each
survey's questions into their own raw entries immediately following their survey's in the array
passed to `context.render()` — `renderFeed()` is a plain per-item loop with no grouping, so this
is the only way to make a question its own `makeListing` row rather than markup nested inside
the survey's expandable `full_content`. `bindSurveyRow` branches on a new `item.isSurveyQuestion`
flag: a question row gets one action, "Add this question to the open survey editor" (reusing
`surveyAddQuestionToEditor`); a survey row keeps its four existing actions (load/results/copy/
delete) unchanged. The old inline `_surveyRenderQuestionsHtml`/`.survey-add-question-btn`/
`full_content`/`expandOnTitleClick` approach was removed as superseded, not kept alongside the
new entries (would have been a redundant second "add to editor" control for the same question).

Node: new `tests/survey-read.test.cjs` (6 tests, first-ever dedicated coverage for this file —
none existed before), plus `tests/survey.test.cjs`'s existing 28 (2 new: the `loadPredefinedContent`
delivery fix, confirming it's not a no-op in the sandbox) — 34/34 across both. Confirmed working
on clist.mooc.ca by the user for (a)/(b)/(c); the new per-question-entry feature has not yet had
a normal browser check (reading a real survey's Read pane, confirming each question row appears
and its "Add to editor" button lands the question in an open editor). `tests/survey-demand.browser.html`
restructuring (noted as pending above) remains pending.

## Survey "Publish as form" + services/survey split (2026-12-20)

Per user direction: survey service scripts now live in `js/services/survey/` (`survey-account.js`
— the Survey schema, extracted unchanged from survey.js; `survey-io.js`; `survey-read.js`; new
`survey-form.js`), and only the editor stays in `js/editors/survey/` (`survey-view.js`, `survey.js`).
All six remain in the one onDemand `survey` group (index.html order: account, io, form, view,
survey, read). The survey app gained `GET /s/{id}.json`, JSON replies on `POST /s/{id}`, and
`GET /service` (features list) — see /srv/apps/survey/CLAUDE.md.

Post flow (user-specified): with the Survey editor open, Post first shows **only** Survey accounts
(only the survey's own instance once it has one). After it is posted there, the panel redraws
with the usual destinations too (account list + To Web Page), and publishing to them places the
survey as a plain HTML form that submits back to the instance (`POST /s/{id}`, fields `q{id}`).
Mechanism (generic, optional editor hooks):
- `editorHandlers[x].getPostOptions()` — **synchronous** (populatePostOptions is called from many
  refresh sites); returns `{actionsTip, actions:[{key,label,icon,run}], emptyMessage, standard,
  standardTip}` or null. `publish.js populatePostOptions` passes it as `editorOptions` to
  `publishing-view.js mount`, which draws `makeEditorPostActions()` and, when `standard:false`,
  stops there.
- Survey's `getPublicationDraft` / `getPublishContent` build the form from the instance's public
  copy (`getPublicSurvey`), refusing if the survey is closed or the editor has unposted changes
  (`surveyFormMatchesEditor`). The form has **no script** (removed 2026-12-21: publishing
  platforms refuse or strip it), so respondents go to the instance's thank-you page. Don't add one
  back. `surveyServiceFeatures` (cached `/service` features) is still used for the `other` check.
Open question (ROADMAP): many hosts strip `<form>`; no per-destination capability check yet.

Node: survey 43, publishing-view +1, and the other focused publishing/feature-group suites —
103/103; file-recognition/editor-metadata/file-save 68/68 (two file-recognition fixtures lacked
`slugify`, left over from the filename-from-title change; test-only fix). Browser checks pending.

## Survey choice codes + required flag (2026-12-21)

Survey questions carry optional `required` and `codes` (one per option, parallel to `options`) in
the editor, the `clist-survey-v1` file, Post, the reader and the published form. The editor has a
Required checkbox but no code field: the survey account makes codes from the option text.
`survey-view.js` keeps existing codes matched to their option text and sends null for new or
reworded options ("make one"); after a post the account's codes are kept in the form. Published
forms submit codes, falling back to option positions when an older instance returns none.
Any new code that copies a question must copy both fields: a post replaces the whole question set,
so an omitted field is lost. Server rules: /srv/apps/survey/CLAUDE.md "Choice codes and required
questions" (features `choice-codes` and `required` in `/service`).

## Survey Other, file formats and polls (2026-12-21)

- **Other:** a choice question may carry `other: true` ("Other: please specify"). Forms submit the
  value `_other` plus text in `q{id}_other`. Posting such a survey needs the feature `other` in the
  instance's `/service`; otherwise the post is refused with a message.
- **File formats:** `js/services/survey/survey-formats.js` (no DOM) reads and writes LimeSurvey
  tab-separated `.txt`, SurveyJS JSON and FHIR Questionnaire JSON, and writes Qualtrics `.txt`.
  Add a format as an entry in `SURVEY_FORMATS`. Every conversion returns `notes` naming what was
  changed or left out, and the editor shows them; never drop something without a note.
  `file-recognition.js` detects these files by content. A file named `*.survey.json` is a survey
  if it has a `questions` array, even without `"format": "clist-survey-v1"`; if it has no
  `questions` array it is refused, unless it carries another format's marker. Import always starts a new draft; export
  is the "Export survey" saver.
- **LimeSurvey ids:** questions and sub-questions share one id sequence. Rows without ids are
  numbered from 1 by LimeSurvey's importer and can take over another question's answers.
- **Polls:** a survey with one choice question can be posted as a poll through any publisher that
  has `pollLimits(account)` and accepts `options.poll` (types `CListPoll`, `CListPollLimits`).
  Only Mastodon does so far. Votes stay on that service; they don't reach the survey account.
- **Editor form:** it has no Post/Cancel buttons; posting and saving are in the top menu, as in
  other editors. Checkboxes sit on a `.checkbox-row` line at the start of each question, and the
  survey's own "Open for responses" shares the first question's line.

## Survey responding: Take and Preview (2026-12-21)

- **Discovery is by link only.** `parseSurveyLink`/`findSurveyLink` (`utilities.js`) spot a
  `/s/{id}` survey address in a feed item; `makeListing` (`ui.js`) adds a "Take survey" row button,
  and the Read panel has "Open a survey" for a pasted link. No directory or extra infrastructure.
- **Take / Preview** open `createSurveyRespondView` (`survey-view.js`) from `surveyOpenRespondForm`
  (`survey-read.js`). Preview never sends anything; the user's own survey rows get Preview only.
  `submitSurveyResponse(instance, id, answers)` (`survey-form.js`) uses `credentials:'omit'`
  and no `Authorization` header.
- **One response per network address** is enforced by the survey server (see
  /srv/apps/survey/CLAUDE.md); a repeat gets 409 "Already answered", shown to the respondent.
  Responses never carry the CList sign-in or any credential, whatever the survey claims: a
  survey address can come from anyone, and the local-consent rule above forbids sending account
  credentials to a remote-chosen origin. (A "Require sign-in" option was built and removed on
  2026-12-21 for that reason; don't reinstate it without a scoped, non-credential token.)
- Tests: `tests/survey-respond.test.cjs`. Not yet browser-tested; `div.survey-respond` has no CSS.

## Service-token checkpoint, stage 3 (2026-12-30)

- `js/accounts/service-tokens.js` (`window.CList.serviceTokens`) implements
  docs/service-authentication.md §5.2 and §10.1–10.5: it exchanges the kvstore
  session for a 600 s service token per [account, issuer, service origin],
  keeps tokens in memory only, and refuses file:// and Local mode.
- **Never send the session token to a service.** Adapters call
  `fetchWithServiceToken(origin, url, init)`; a service with no matching
  discovery entry gets an error, not a fallback. CListBin is the only user so far.
- Logout revokes the session at the issuer (up to 5 s); if unconfirmed it still
  clears and says so.
- Tests: `tests/service-tokens.test.cjs`. Plan and log:
  /srv/shared/clist-private/service-auth-implementation-plan.md. Live user test
  pending.

# Adding a service — AI coding tool contract

Read this before writing or changing code that adds, modifies, or removes a CList
service integration (account schema, publisher, reader, saver, loader, or account
setup flow). This document states contracts and boundaries; it is not a substitute
for reading the affected implementation.

For the human explanation, worked examples, and full code samples, see
[adding-a-service.md](../adding-a-service.md). For the publish handler contract
specifically, read [publishing.md](publishing.md) — the bare `publish(accountData,
title, content, refs)` shape described below is not the full contract.

---

## Maintain these responsibilities

| Responsibility | Current source | Required boundary |
|---|---|---|
| Account schema (form fields) | `window.CList.schemas[type]` | Declarative only — field list, `kvKey`, `instanceFromKey`. No I/O, no validation logic beyond `inputType`. |
| Publish | `window.CList.publishers[type]` | See [publishing.md](publishing.md). Not covered fully here. |
| Read / feed | `window.CList.readers[type]` | Owns all fetch/normalize/render for that service. `reader.js` has zero service-specific branches. |
| Save (non-social persist) | `window.CList.savers` (array push) | `save()` throws or resolves; caller shows feedback. Declare `requiresLogin`/`requiresAccount` or a `visible()`. |
| Load (pull into editor) | `window.CList.loaders` (array push) | `load()` returns `{type, value}` or `null`; never throws past its own try/catch. |
| Account form validation/controls | `window.CList.accountHooks[type]` | Optional hooks: `prepareSave`, `decorateForm`, `reauthorize`. No direct DOM writes outside `context.root`. |
| Custom add-account UI | `window.CList.accountFlows[type]` | Factory returns `{open()}`; one cached instance per panel; factory itself performs no I/O. |
| Script loading | `app-feature-scripts` JSON manifest in `index.html` | Groups only — never a bare `<script>` tag for a feature module. |
| Account-type metadata | `js/core/service-catalog.js` | Type/label/icon descriptor. Does not enable a service or supply its handler. |

Do not add a service-name branch to any shared controller (`reader.js`, `publish.js`,
`kvstore.js`, `account-panel.js`, etc.) to special-case a new service. If the existing
registry/hook/context contract can't express what the service needs, that is a sign
the contract needs extending — ask before working around it.

---

## File layout contract

- New file: `js/services/<name>/<name>.js`. Split larger services into sibling files
  in the same directory (`<name>_publish.js`, `<name>_setup.js`, `<name>_account.js`, …).
- Target under ~500 lines per file, split by responsibility, not by convenience.
- Registration pattern (IIFE or direct assignment) must match the surrounding module —
  do not introduce a third pattern into an existing directory.

---

## Account schema contract

```javascript
window.CList.schemas['MyService'] = {
    type: 'MyService',          // must equal the registry key
    instanceFromKey: true,      // derive accountData.instance from the kvstore key
    kvKey: { label: 'Username', placeholder: 'you@myservice.example' },
    fields: [
        { key: 'title', label: 'Display name', editable: true, inputType: 'text', placeholder: '', default: '' },
    ]
};
```

- `fields[].inputType` is `'text'` or `'password'` only. `editable: false` means an
  OAuth flow sets the value — never make a field editable and OAuth-set at once.
- Every field is stored inside the encrypted kvstore value. Do not put plaintext
  secrets in a field with `editable: true` unless the service genuinely wants a
  user-typed credential.

### Permissions flag contract

`accountData.permissions` is a string checked with `.includes()`, not an enum.

| Flag | Checked by | Grants |
|---|---|---|
| `r` | `reader.js` | Read account list |
| `w` | `publish.js`, `kvstore.js` | Post publish list; kvstore write credential |
| `p` | `kvstore.js` | kvstore credential store |
| `e` | `editors.js` | Editor list (Etherpad, Collab) |
| `t` | `translate.js` | Translation service |
| `g` | `chatgpt.js` | AI assistant |
| `z` | `summarize.js` | Summarize service |

Exceptions, do not force these onto the flag model: Annotate/Hypothesis select by
`type`, not a flag; Collections are not account-based (kvstore `collection:` prefix).

---

## Reader handler contract

```javascript
window.CList.readers['MyService'] = {
    initialize: async (accountData) => { /* extract creds, connect — owns all state */ },
    feedFunctions: { 'Timeline': loadFn, 'Search': () => openLeftInterface(formFn()) },
    onFeedClick: (item) => { /* or null */ },
    onAuthorClick: null,
    statusActions: (item, itemID, itemUrl) => '',   // legacy HTML-returning hook; do not add new onclick handlers here
};
```

Rules:
- `reader.js` dispatches with zero type-specific logic: `window.CList.readers[accountData.type]`.
  Never add a type check inside `reader.js` itself.
- Normalize function must return `full_content` as `new SafeHtml(sanitized)` or omit
  it entirely — a plain string throws.
- Use `CList.ui.renderFeed(rawItems, container, options)`, not hand-built DOM. Catch
  fetch errors **before** calling `renderFeed`, via `showServiceError`.
- New row controls: `supportsRequestContext: true`, `initialize(account, context)`,
  `bindRow(item, row, context)`. Check `row.isConnected` and
  `context.isAccountCurrent()` before and after every await. Never read credentials
  or action/selection state from DOM attributes. Never auto-replay a toggle action.
- Collection-capable readers may add `editCollection(accountKey, accountData)` and
  `saveCollection(request, session)`. `saveCollection` must not touch controls or
  display feedback — resolve on success, throw on failure, and never persist
  `session.token`/`session.encKey` into collection metadata.
- Find providers: `supportsFindContext: true`, `async search(query, context)`, use
  `context.signal`, `context.render`, `context.empty`, `context.fail`,
  `context.next(...)` for pagination. Never read credentials from `CList.state.find`.

---

## Save / Load handler contract

```javascript
window.CList.savers.push({ label, icon, requiresLogin, requiresAccount, save: async () => { /* throw or resolve */ } });
window.CList.loaders.push({ label, icon, requiresLogin, requiresAccount, load: async () => ({ type, value }) /* or null */ });
```

- `load()` must return `{type, value}` (MIME `'text/html'` or `'text/plain'`) or `null`.
  Never throw past its own try/catch — catch, `showStatusMessage`, return `null`.
- `save()` may throw; the caller wraps in try/catch and shows `showErrorModal`.

### Capability-flag contract

- `requiresLogin` / `requiresAccount` are booleans, **default `true` when omitted —
  fail closed.** A handler for a logged-out/accountless visitor must explicitly
  declare `false` for both; do not rely on omission to mean "always shown."
- `visible()`, if present, is the **sole** gate — `isHandlerVisible()` ignores both
  flags when `visible` is a function. Use `visible()` only when the requirement is
  "account of a specific type" (e.g. Dropbox, ChatGPT loader) — still declare the two
  flags for documentation even though they're unused in that case.
- This gate (`window.CList.ui.isHandlerVisible`) applies only to `loaders`/`savers`.
  `editorHandlers` (editor switcher) has its own older `requiresAccount` + `isActive()`
  convention — do not conflate the two registries.
- Platform publishing is **not** gated by these flags at all — `populatePostOptions()`
  uses `w` permissions; `b` accounts go through `CList.binPublishers`. Never treat a
  loader/saver flag as a publication authorization check.

---

## Wiring contract (`app-feature-scripts` manifest)

Never add a bare `<script>` tag for a feature module. Add/extend a group in the
JSON manifest (`<script id="app-feature-scripts" type="application/json">` in
`index.html`):

```json
{
    "id": "myservice",
    "requires": ["oauth-shared", "reader-menus"],
    "scripts": [
        "js/services/myservice/myservice.js?v=YYYY-MM-DD.N",
        "js/services/myservice/myservice_publish.js?v=YYYY-MM-DD.N"
    ]
}
```

- `requires`: other group ids that must register first. Check [startup.md](../startup.md)
  for what each shared group provides before guessing.
- `scripts`: every file for the group, in evaluation order, each with a bumped `?v=`
  suffix whenever that file's content changes.
- `accountType`: omit by default. Only add it after auditing every direct/network/setup
  entry point for that service and writing tests — see "Selective loading" below.
  Do not add `accountType` as a speculative optimization.
- `js/core/interface.js` is never part of this manifest; it stays the final literal
  `<script>` tag in `index.html`.

---

## Account setup / OAuth contract

- Reuse `account-setup.js` + `account-setup-view.js` for manual-form setup lifetime;
  reuse `account-registration-setup.js` for Collab/Annotate-style registration+save.
  Do not write a new parallel setup-state container.
- `accountHooks[type].prepareSave(data)` must not read controls, display messages, or
  write the account — it returns validated data or throws, operating on a detached
  snapshot.
- `OAuthClient.onCallback(type, async (data, context) => {...})` is the only sanctioned
  callback registration path. Never read callback-result storage directly — that
  bypasses the starting-cookie-session + single-use-tab-receipt check.
- Preserve `context.isCurrent` through every await in a reauthorize/setup flow, and
  pass it into `OAuthClient.saveAccount(..., {isCurrent: context.isCurrent})`. A
  failed/uncertain token exchange requires a fresh authorization — never retry silently
  with stale state.
- List a service's account-flow script **after** its main service script in the
  manifest group's `scripts` array, so registration completes before account panels
  can open it.
- Do not duplicate redirect/session-binding logic that already exists in the shared
  OAuth helper for a provider you are extending (Mastodon, Dropbox, WordPress, Discord
  all reuse it).

---

## Error handling (mandatory)

- Never `alert()` / `prompt()` / `confirm()`.
- Every `async` call: `try/catch` or `.catch()`.
- Every `catch`: visible feedback (`showStatusMessage` transient, `showServiceError`
  hard failure) **and** `console.error()` — never drop one for the other.

## CSS (mandatory)

- No service-specific CSS classes, no inline style attributes. Use `clist-action-btn`,
  `btn`/`btn-small`/`btn-secondary`, `input-field`, `.caption`/`.meta`/`.help-text`,
  `--highlight-color`/`--highlight-text-color`. Toggle state via `action-active` on the
  **outer button**, never the inner icon span.

---

## Selective loading (optional, audited only)

Do not mark a new service's manifest group `accountType` (selectively/on-demand
loaded) without first auditing every direct/network/setup entry point and writing
tests — Mastodon core/setup and Bluesky are the only audited examples today. If doing
this:

- Add the type to `servicePreferenceTypes()` — do not build a parallel per-service
  policy/encryption/recovery mechanism.
- Boundary hooks call the shared guard and carry caller assertions across awaits.
- Account-driven callers use `startup.ensureAccountTypes(capturedTypes, current)`
  before resolving hooks/handlers; unknown/corrupt discovery stays conservative —
  never derive URLs from stored records.
- `OAuthClient` schedules callback pickup even with no provider group loaded —
  register via `onCallback` regardless; never assume an eager provider started pickup.

See [startup.md](../startup.md) and [selective-loading.md](../selective-loading.md)
before touching this.

---

## Verification

Run after changing account/schema/hook interfaces:

```
node --test tests/account-flows.test.cjs tests/account-state.test.cjs tests/account-panel.test.cjs
```

Run the test files for the specific registry you changed (reader, publisher, saver,
loader) — check `tests/` for the matching `*.test.cjs` rather than running the full
suite.

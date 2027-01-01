# Adding a Service to CList

## Current loading requirements

Read [Service loading guidance for AI](ai/service-loading.md) before integration.
It is the current policy for preserving guest-first startup, account discovery,
account-aware groups and audited reader opt-ins.

This guide explains how to integrate a new service with CList's registry system. It covers account schemas, reader, save, and load handlers, and how to wire a script into the page.

For publishing services, start with the [human guide and service API reference](publish_structure.md).
AI coding tools must read [publishing instructions](ai/publishing.md) before changing that code.
See [publish_structure.md](publish_structure.md) for the detailed publish handler contract.

---

## Architecture overview

CList uses a set of global registries under `window.CList` that services populate at load time. Each registry handles one concern:

| Registry | Purpose | Key type |
|---|---|---|
| `window.CList.schemas` | Defines the account form fields in the Accounts panel | `'TypeName'` |
| `window.CList.accountFlows` | Custom Add Account UI factories, cached per panel | `'TypeName'` |
| `window.CList.accountHooks` | Optional schema form validation, controls, and reauthorization | `'TypeName'` |
| `window.CList.publishers` | Called by **Post** to send content to the service | `'TypeName'` |
| `window.CList.readers` | Called by **Read** to initialize a session and offer feed views | `'TypeName'` |
| `window.CList.savers` | Called by **Save** to persist content (local or remote) | push to array |
| `window.CList.loaders` | Called by **Load** to pull content into the editor | push to array |

The `window.CList` namespace is declared in an inline `<script>` in `index.html` before deferred scripts load. Check initialization for the registry you extend; optional registries such as `accountFlows` and `accountHooks` are initialized by their service modules before registration.

Feature scripts are listed in the grouped `app-feature-scripts` JSON manifest in
`index.html`. Add modules to a group's `scripts` array and declare registration
prerequisites in `requires`. Preserve all-groups ordering; avoid making optional
action cross-calls unconditional dependencies. Account-dependent groups declare
`accountType`; optional account-independent tools use `onDemand`. Idle guest startup
does not load the full feature manifest. `interface.js` remains last in the core shell
list. See [Startup sequence](startup.md) and the loading guidance linked above.

Account recognition is now independent of runtime schemas. Add a type/label/icon
descriptor to `js/core/service-catalog.js` for a built-in integration (`account-panel.js`
builds the New Account type picker dynamically from `serviceCatalog.listAccountTypes()`
filtered by `serviceCatalog.offered(type)`). Trusted extensions may call
`CList.serviceCatalog.registerAccountType({type, label, icon})` before account
discovery; duplicate registrations throw. Schema-only custom integrations must add this
metadata registration. Reader-only keys/search providers are not automatically account
types. Catalogue metadata does not enable a service or provide its runtime handler;
schemas, hooks and existing registry dispatch remain the execution/form contracts.
Catalog `readerGroup` is an audited opt-in for scoped reader readiness, and `readable`
is an optional predicate (such as `isConnectedHostedPwsAccount` for `PWS`) gating
read-account eligibility, neither of which is read from stored account flags.


A service hosted by the CList server itself gets its address from `window.CList.defaults`
(`defaults.js`, written by kvstore's Admin → KVStore settings), never a hardcoded host.
Name the key with catalogue `defaultsKey` (e.g. `PASTEBIN`): when that address is blank,
`serviceCatalog.offered(type)` hides the type from New Account (existing accounts keep
working), and the shared account form suggests the address as the server choice, so
schemas keep static `*.example.org` placeholders and empty `suggestions`. Editor features
that need a hosted service list its key in `requiresDefaults` in
`editor-feature-catalog.js`. Code that calls such a service reads the default at use time
and throws a plain "this server has no … set up" error when it is blank — no fallback
to another host.

---

## File layout

Create a directory `js/services/myservice/` and start with `js/services/myservice/myservice.js`; subdivide larger services into sibling files in that directory, such as `js/services/mastodon/mastodon_publish.js`. Keep registration scoped to the relevant service. Existing modules use both IIFE registrations and direct registry assignments; reuse the surrounding module's pattern.

```javascript
// 1. Account schema
(function () {
    window.CList.schemas['MyService'] = { /* see below */ };
})();

// 2. Publish handler (see publish_structure.md)
(function () {
    window.CList.publishers['MyService'] = { /* publish, construct */ };
})();

// 3. Reader handler (optional)
(function () {
    window.CList.readers['MyService'] = { /* initialize, feedFunctions, … */ };
})();

// 4. Helper functions (not wrapped — called from the handlers above)
async function myServiceFetch(credential, url) { /* … */ }
```

---

## 1. Account schema

Defines how the Accounts panel renders the form for this service type.

```javascript
window.CList.schemas['MyService'] = {
    type: 'MyService',          // must match the registry key
    instanceFromKey: true,      // derive `accountData.instance` from the kvstore key
    kvKey: { label: 'Username', placeholder: 'you@myservice.example' },
    fields: [
        { key: 'title',       label: 'Display name', editable: true,  inputType: 'text',     placeholder: 'My Account', default: '' },
        { key: 'permissions', label: 'Permissions',  editable: true,  inputType: 'text',     placeholder: 'rw',         default: 'rw' },
        { key: 'id',          label: 'API key',      editable: true,  inputType: 'password', placeholder: '',           default: '' },
    ]
};
```

### `kvKey`
The key stored in kvstore identifies the account and becomes `accountData.instance` when `instanceFromKey: true`. Use `user@instance.example` for federated services (parseable by `extractBaseUrl`), or a bare ID like a blog ID for non-federated services.

### `keyIsOrigin`
Set `keyIsOrigin: true` only when the key *is* the service's plain https origin, such as
`https://pastebin.example.org`: no path, user name or `wss://` scheme (currently CListBin, Survey
and Discussions). With this flag, the New Account form shows the key as a dropdown. It lists the
services of this type that the user's own account server suggests (draft
`docs/host-agreements.md` §5.3.5), each shown as "origin (listed by host)". An interior **Other…**
button beside it opens a small dialog for any other service address, so the list is a
convenience and never a limit. Without the flag, the key stays an ordinary text field. The flag
only changes the form. It grants nothing and contacts nothing, so don't use it as a capability
check elsewhere.

### `fields`
Each field is stored inside the encrypted kvstore value alongside `type`. Common fields:

| `key` | Purpose |
|---|---|
| `title` | Friendly label shown in account lists |
| `permissions` | Read/write flags — `'r'`, `'w'`, or `'rw'` |
| `id` | The credential (token, password, API key) |

`inputType` can be `'text'`, `'password'`, `'oauth'`, or `'hidden'`. `editable: false`
renders a display-only value plus a hidden input when editing (useful for fields set by
an OAuth flow or generated once at creation). `inputType: 'hidden'` stores metadata,
keys, or serialized payloads in the encrypted account JSON without rendering a user-facing
form input; hidden fields and unknown account properties round-trip automatically across
edits. Publishing services may add a `maxlength` field — see `publish_structure.md`.


### Permissions field

The `permissions` string is checked with `includes()`, so a single account can carry multiple flags (e.g. `'rw'` or `'rwe'`). Each flag opts the account into a specific subsystem:


| Flag | Checked by | Effect |
|---|---|---|
| `r` | `reader.js` | Shown in the **Read** account list |
| `w` | `publish.js`, `kvstore.js` | Shown in the **Post** publish list; also accepted as a kvstore write credential |
| `p` | `kvstore.js` | Marks a kvstore credential store account |
| `e` | `editors.js` | Shown as an available **Editor** (e.g. Etherpad, Collab) |
| `t` | `translate.js` | Used as the **Translation** service |
| `g` | `chatgpt.js` | Used as the **AI assistant** (GPT-style chat) |
| `z` | `summarize.js` | Used as the **Summarize** service |
| `b` | `collections.js`, `publish.js` | Marks a bin/publish account; shown in the publish-to selector of the collection editor and any other "publish page" UI |
| `d` | `discussions` | Marks a Room directory / live chat discovery account |
| `s` | Historical reader model | Legacy relay/subscription flag; current feed collections use reader capabilities |

Most social services use `'rw'`. Write-only targets (WordPress, Blogger) use `'w'`. Bin providers use `'b'`. Utility accounts (translators, editors, summarizers) use the single letter for their role.

Not every subsystem uses permission flags. Notable exceptions:

- **Annotate / Hypothesis / PWS** — selected by account `type` (`'Annotate'`, `'Hypothesis'`, or `'PWS'`), not by a flag. `Annotate` and `PWS` also declare `defaultsKey` in `service-catalog.js`, and `PWS` gates reader eligibility through its `readable` predicate (`isConnectedHostedPwsAccount`). The `permissions` field still controls read/write within those accounts in the normal way.
- **Collections** — not account-based at all; collection data is stored as kvstore entries with a `collection:` key prefix and has no account-level opt-in.


---

## 2. Publish handler

See `publish_structure.md` for the full contract. In brief: register `window.CList.publishers['MyService']` with a `publish(accountData, title, content, refs)` method and an optional `construct(title, content)` method.

---

## 3. Reader handler (optional)

Register a reader handler to add the service to the **Read** account list. When the user selects the account, `reader.js` dispatches to the handler without any service-specific branching:

```js
const handler = window.CList.readers[accountData.type];
await handler.initialize(accountData, context);
```

`initialize(accountData)` receives the full parsed account object and is responsible for extracting whatever it needs — credentials, instance URL, etc. The handler then owns all feed loading logic; `reader.js` has no knowledge of individual service types.

### Handler shape

```javascript
(function () {
    window.CList.readers['MyService'] = {

        // Called once when the user selects this account for reading.
        initialize: async (accountData) => {
            const baseURL = extractBaseUrl(accountData.instance);
            const token   = accountData.id;
            await myServiceConnect(baseURL, token);
        },

        // Feed names map to functions called when the user picks that feed view.
        // These are rendered in #feed-menu by reader-view.js via reader.js.
        feedFunctions: {
            'Timeline': loadMyServiceFeed.bind(null, 'home'),
            'Bookmarks': loadMyServiceFeed.bind(null, 'bookmarks'),
            'Search':   () => openLeftInterface(myServiceSearchForm()),
        },

        // Called when the user clicks the feed name in the item summary bar.
        // Receives the normalized item object. null = feed name is not clickable.
        onFeedClick: (item) => loadMyServiceFeed('user', item.myservice?.userId),

        // Called when the user clicks the author name in the item summary bar.
        // Receives the normalized item object. null = author name is not clickable.
        onAuthorClick: null,

        // Returns an HTML string of service-specific action buttons per item.
        // makeListing() appends the collect and share buttons itself — do not include them here.
        statusActions: (item, itemID, itemUrl) => { /* see below */ },
    };
})();
```

### Collection account operations

A reader that represents a feed collection can additionally register:

- `editCollection(accountKey, accountData)`: open that user's collection in the
  shared Collections editor. The Read > Collections view discovers these accounts
  through this capability.
- `saveCollection(request, session)`: persist that editor's captured feed collection.
  The request contains `identity: { key, id }`, `name`, `items`, `publishedUrls`,
  `formatId`, and the `feedAccount` binding. The transient session supplies
  `token` and `encKey`; do not store these credentials in collection metadata.

`saveCollection` must not read controls, change editor state, or display feedback.
Resolve on success and throw on failure. PublicFeed and LOCALRSS share the existing
`savePublicFeedCollection` adapter. The collection-save controller owns operation
status and state reconciliation; the invoking view presents errors and success.
Readers without these optional operations retain their existing behaviour.

### Captured row controls

Prefer `supportsRequestContext: true`, `initialize(account, context)` and feed
functions receiving that context. Fetch with the captured account/signal and
return the load promise. Render through `context.render`; guard non-render effects
with `context.commit`. Mark forms/navigation-only menu entries in `uiActions` so
initial account selection chooses a reading feed. See `docs/reader-workflow.md`.

Register `statusActions: () => ''` and `bindRow(item, row, context)` for new row
controls. `makeListing` passes context separately from item data and invokes the
binder before appending common Collect/Share/Write-about buttons. Use the outer
`.service-status-actions` container, standard titled icon buttons, and closure-owned
captured targets/action state. Never read credentials or action selection from DOM
attributes. Public references must not contain the context or credentials.

Check `row.isConnected` and `context.isAccountCurrent()` before actions and again
after asynchronous preparation. `context.navigate(load, feedName)` starts a new
captured feed from earlier-page rows; `context.next(load)` owns pagination. Use
`isCurrent()` for read commits, not for earlier-page action lifetime. Busy/uncertain
write state belongs to the controller. Never automatically replay toggles.

`statusActions(item, itemID, itemUrl)` remains an HTML-returning compatibility hook
for existing callers. Do not add new authenticated inline `onclick` handlers. The
`action-active` class reflects state on the outer button, never the icon span.

### Normalization function

Write an async `normalizeMyServicePost(rawItem)` function that maps the API response to the shape `makeListing()` expects. This keeps all API-to-UI translation in one place and makes the feed loop trivial.

```javascript
async function normalizeMyServicePost(raw) {
    let desc;
    try   { desc = await processTranslationWithTimeout(raw.text); }
    catch { desc = raw.text; }

    return {
        service:      'MyService',
        url:          raw.url,                    // required — used as element ID
        titleHtml:    `<a href="#" onclick="loadMyServiceUserFeed('${_heJs(raw.author.handle)}');return false;"
                          title="View user feed">${_he(raw.author.displayName)}</a> wrote:`,
                                                  // optional: overrides default title link
        title:        desc.slice(0, 80),          // plain text fallback if titleHtml is omitted
        desc,                                     // plain text shown in summary bar
        full_content: new SafeHtml(raw.html),     // sanitized HTML; omit if no rich content
        feed:         raw.author.displayName,     // shown in summary bar (clickable if onFeedClick set)
        author:       null,                       // shown in summary bar if onAuthorClick set
        author_id:    raw.author.handle,          // used in reference object for reply targeting
        date:         raw.createdAt,
        images:       (raw.images || []).map(img => ({
                          url:         img.fullsize,
                          preview_url: img.thumb,
                          description: img.alt || '',
                      })),
        guid:         raw.uri || raw.url,
        replyToken:   { type: 'MyService', id: raw.id },  // passed through to publisher
        myservice: {                              // service-specific state for statusActions
            postId:   raw.id,
            isLiked:  !!raw.viewer?.like,
        },
    };
}
```

**`full_content`** must be a `SafeHtml` instance — construct with `new SafeHtml(sanitizedHtml)` after sanitizing the markup. Passing a plain string throws. Omit the field entirely if there is no rich HTML content beyond the plain text `desc`.

**`titleHtml`** is optional. When provided it overrides the default `<a onclick="MyServiceSearch(...)">title</a>` rendering, which is useful when the natural "title" of an item is the author name rather than a document title.

**`author`** and **`feed`** control what appears in the summary bar below the title:
- `feed` — always shown; rendered as a clickable link if `onFeedClick` is set, otherwise a plain span
- `author` — shown as a clickable link only when both `author` is non-null and `onAuthorClick` is set

**`onFeedClick` / `onAuthorClick`** receive the full normalized item, so use the service-specific sub-object (e.g. `item.myservice?.userId`) rather than `item.author` when you need a handle or ID for an API call.

### Feed loading with `renderFeed`

Call `CList.ui.renderFeed(rawItems, container, options)` instead of building the container DOM by hand. It handles clearing, the feed header, the `#feed-summary` div, the per-item normalize+makeListing loop, and the load-more button.

```javascript
async function loadMyServiceFeed(type, cursor = null) {
    const fc = window.CList.ui.view.feedContainer;
    let data;
    try {
        data = await myServiceFetch(type, cursor);
    } catch (err) {
        console.error('MyService fetch failed:', err);
        showServiceError(fc, 'MyService error', err.message,
            'Check your credentials under <strong>Accounts</strong>.');
        return;
    }
    if (!data.posts.length) {
        fc.innerHTML = '<p class="feed-status-message">No posts found.</p>';
        return;
    }
    await window.CList.ui.renderFeed(data.posts, fc, {
        normalize:    normalizeMyServicePost,
        title:        cursor == null ? type : null,   // null = paginating, skip clear+header
        append:       cursor != null,
        onLoadMore:   data.cursor ? () => loadMyServiceFeed(type, data.cursor) : null,
        loadMoreBtnId: 'myservice-load-more',
    });
}
```

`renderFeed` options:

| Option | Type | Description |
|---|---|---|
| `normalize` | `async (rawItem) => item` | Required. Maps a raw API object to the `makeListing()` item shape. |
| `title` | `string \| null` | Feed type string passed to `createFeedHeader`. `null` = skip clear, header, and summary div. |
| `typevalue` | `string \| null` | Second arg to `createFeedHeader` (e.g. hashtag name, username). |
| `append` | `boolean` | `true` = paginating; skip clear, header, and `#feed-summary`. Default `false`. |
| `onLoadMore` | `function \| null` | Zero-argument callback wired to the load-more button. `null` = no button. |
| `loadMoreBtnId` | `string` | ID for the load-more button. Default `'loadMoreButton'`. |

Catch fetch errors **before** calling `renderFeed` and display them with `showServiceError`. Only call `renderFeed` once you have data to render.

---

## 4. Save handler (optional)

Adds an entry to the **Save** right pane. Use for local or remote persistence that isn't a social post.

```javascript
(function () {
    window.CList.savers.push({
        label: 'Save to MyService',
        icon:  'cloud_upload',          // Material Icons name
        // logoSrc: 'assets/myservice.svg', // alternative: masked SVG icon
        requiresLogin:   true,          // see "Capability flags" below
        requiresAccount: true,
        save: async () => {
            try {
                const token = getSiteSpecificCookie(window.CList.config.flaskSiteUrl, window.CList.keys.ACCESS_TOKEN) || '';
                const handler = editorHandlers[currentEditor];
                const content = handler ? await handler.getContent() : '';
                await myServiceSave(token, content);
                showStatusMessage('Saved to MyService.');
            } catch (e) {
                console.error('MyService save failed:', e);
                showErrorModal('MyService save failed: ' + e.message, { title: 'Save failed' });
            }
        },
    });
})();
```

---

## 5. Load handler (optional)

Adds an entry to the **Load** right pane. Use to pull content from a remote source into the editor.

```javascript
(function () {
    window.CList.loaders.push({
        label: 'Load from MyService',
        icon:  'download',
        requiresLogin:   true,          // see "Capability flags" below
        requiresAccount: true,
        load: async () => {
            try {
                const html = await myServiceFetch();
                return { type: 'text/html', value: html };
                // or: return { type: 'text/plain', value: plainText };
                // return null to cancel (e.g. user dismissed a picker)
            } catch (e) {
                console.error('MyService load failed:', e);
                showStatusMessage('Could not load from MyService: ' + e.message);
                return null;
            }
        },
    });
})();
```

`load()` must return `{ type, value }` or `null`. The type is a MIME string; use `'text/html'` if the content has markup, `'text/plain'` otherwise. The editor's `loadContent()` method handles conversion.

---

## Capability flags: `requiresLogin` / `requiresAccount`

The **Load** and **Save** right panes are both populated straight from the `window.CList.loaders`
and `window.CList.savers` arrays — every registered entry, filtered by one shared gate:
`window.CList.ui.isHandlerVisible(handler)` (defined in `js/core/ui.js`). Every loader and saver should
declare its requirements with these two booleans:

```javascript
requiresLogin:   true,   // needs a logged-in kvstore session (checked via isRegistered())
requiresAccount: true,   // needs at least one registered account of any kind
```

| Flag | `true` means | `false` means |
|---|---|---|
| `requiresLogin` | Hidden unless `isRegistered()` (kvstore.js) is true | Shown regardless of login state |
| `requiresAccount` | Hidden unless `window.CList.accounts` has at least one entry | Shown regardless of accounts |

**The default, when a flag is omitted, is `true` — fail closed.** A handler that forgets to declare
its requirements stays hidden for a logged-out visitor instead of silently appearing for one. This is
the opposite of the old convention (an undeclared `visible()` meant always-shown), which is what let
several load/save options leak through for logged-out users before this contract existed. Declare
both flags explicitly on every new handler, even when both are `false` — e.g. "Load from file" and
"Load blank" need neither login nor an account, so they state `requiresLogin: false, requiresAccount:
false` rather than relying on the default.

**`visible()` is still supported, and takes priority over both flags**, for the one case the two
booleans can't express: needing an account of a *specific type*, not just any account. Dropbox's
saver/loader and the AI (ChatGPT) loader both need this — `requiresAccount: true` alone would show
them for someone with, say, only a Mastodon account. These keep a custom `visible()` (typically
built on a `hasXAccount()`-style helper from `kvstore.js`, e.g. `hasAIAccount()`) and declare the two
flags anyway, purely as documentation of what that `visible()` enforces:

```javascript
window.CList.savers.push({
    label:   'Save to Dropbox',
    logoSrc: 'assets/icons/dropbox.svg',
    requiresLogin:   true,   // documentation only — visible() below is the actual gate,
    requiresAccount: true,   // since it must match account TYPE (Dropbox), not just any account
    visible: () => typeof isRegistered === 'function' && isRegistered()
        && (window.CList.accounts || []).some(a => {
            const v = parseAccountValue(a);
            return v && v.type === 'Dropbox' && (v.permissions || '').includes('b');
        }),
    save: async () => { /* ... */ },
});
```

`isHandlerVisible()`'s precedence rule: if `visible` is a function, call it and return that result
— the flags are ignored entirely in that case. Only when there's no `visible()` does it fall back to
evaluating `requiresLogin`/`requiresAccount`.

**The editor switcher and "Load blank" picker are a separate registry (`editorHandlers`, not
`loaders`/`savers`)** with their own, older `requiresAccount` convention (combined with
`handler.isActive()` to let an account-backed editor with a live guest session — e.g. an Etherpad
session — resume without a saved account). Don't conflate the two: `isHandlerVisible()` applies only
to `window.CList.loaders`/`window.CList.savers` entries.

**Platform publishing does not use loader/saver capability flags.**
`populatePostOptions()` builds its account list from `w` permissions; dispatch
uses `CList.publishers[accountData.type]`. Collection publishing additionally
supports `b` accounts through `CList.binPublishers`. A loader's `requiresLogin`
or `requiresAccount` flags do not authorize publication, expose an anonymous
platform publisher, or replace destination permission checks. See
[publish_structure.md](publish_structure.md) for the actual publication contract.

---

## 6. Wiring it up

### Add scripts to the `app-feature-scripts` manifest

Feature scripts are not loaded via plain `<script>` tags. `index.html` contains a
`<script id="app-feature-scripts" type="application/json">` block holding an array of
groups, each shaped `{id, requires, scripts, accountType?}`. Add a new group (or extend
an existing one) rather than inserting a bare `<script>` tag:

```json
{
    "id": "myservice",
    "requires": ["oauth-shared", "reader-menus"],
    "scripts": [
        "js/services/myservice/myservice.js?v=2026-12-11.1",
        "js/services/myservice/myservice_publish.js?v=2026-12-11.1"
    ]
}
```

- `requires` lists other group ids that must register first (shared OAuth helpers, menu scaffolding, etc.). See [Startup sequence](startup.md) for what each shared group provides.
- `scripts` lists every file for the group, in evaluation order, each with a `?v=` cache-busting date/version suffix.
- Only add `"accountType": "MyService"` if the service is being made selectively/on-demand loaded (an audited, account-aware group) rather than eagerly loaded for everyone — see [Startup sequence](startup.md) and [Service loading guidance for AI](ai/service-loading.md) before doing this; most new services should stay eager and omit `accountType`.

`js/core/interface.js` is not part of this manifest — it stays a separate, literal `<script>` tag at the end of `index.html` and must remain last.

### Version-busting

Bump the `?v=` date/version suffix on a script's manifest entry whenever you change that file, to force a cache refresh for already-deployed users:
```json
"js/services/myservice/myservice.js?v=2026-12-12.1"
```
Update direct standalone/test references too when the versioned path changes; no second eager script tag should request the same module.

---

## 7. Error handling

Follow the rules in `docs/error-handling.md`. Key points for service files:

- **Never use `alert()`, `prompt()`, or `confirm()`** — anywhere, for any reason.
- **Every `async` call must be covered** — either `try/catch` or `.catch()` on fire-and-forget calls.
- **Every `catch` block must produce visible feedback** — `showStatusMessage` for transient errors; `showServiceError` for hard failures (feed loads, authentication).
- For credential setup functions that may throw: let them throw, and catch in the caller where the error display lives.
- Keep `console.error()` alongside any UI message — don't remove it.

---

## 8. CSS and styling

**Do not create service-specific CSS classes or add style attributes inline.** All visual styling must use the global classes defined in `reader.css` and `interface.css`. This applies to new services and to modifications of existing ones.

### Buttons

| Use case | Class(es) |
|---|---|
| Icon-only action button | `clist-action-btn` + inner `<span class="material-icons md-18 md-light">` |
| Primary labelled button | `btn` |
| Compact labelled button | `btn-small` |
| Secondary / cancel button | `btn-secondary` (combine with `btn` or `btn-small`) |

`btn` and `btn-small` both render with `--highlight-color` background and white text. `btn-secondary` overrides to grey. `btn-small` is for contextual buttons inside panels (collection picker, import controls, etc.).

Toggled state (liked, bookmarked, etc.) is shown by adding `action-active` to the **outer button**:

```html
<button class="clist-action-btn action-active" title="Unlike">
    <span class="material-icons md-18 md-light">favorite</span>
</button>
```

The CSS rule targets `.material-icons` inside an `action-active` button to show the orange tint. Do not add the class to the span directly.

### Typography

All text inherits from `:root` via `font: inherit` on `input / textarea / select / button`. Do not set `font-size`, `font-family`, or `line-height` on service-specific elements — the cascade handles it. Use the utility classes for size variants:

| Class | Size | Use for |
|---|---|---|
| *(default)* | `1rem / 1.5` | Body text, labels, buttons |
| `.caption`, `.meta`, `.help-text` | `0.875rem / 1.4` | Secondary annotations, timestamps |

### Form inputs

Use the `input-field` class on `<input>` and `<textarea>` elements inside panels. It picks up the same border, padding, and `font: inherit` as all other inputs. Do not set `font-size: 14px` or any width/height directly on service inputs.

### Colours

Always use `--highlight-color` (green) for primary interactive elements and `--highlight-text-color` (white) for text on coloured backgrounds. Do not hard-code hex values for these colours.

## Publication and collection contract references

For platform publishers, use [publish_structure.md](publish_structure.md): the
current contract includes optional references/progress inputs, a captured
publication request, state-owned target selection, and controller-presented errors.
For page/bin adapters, account-backed feed collections, collection save requests,
and the current refactoring boundaries, use
[collection-publishing.md](collection-publishing.md). These contracts are distinct:
platform publication returns a URL string or null; bin publication returns an
object; collection subscription saving resolves or throws without public posting.
Do not copy UI-side error handling from an unmigrated publisher into a new adapter.


## Custom account setup

Use the generic schema-based account form unless the service needs a custom
connection flow. Keep service functions in `service.js`; subdivide larger
services as `service_feature.js`, for example `mastodon_account.js`. Aim for
files below 500 lines, split by responsibility.

Custom forms register a factory at `window.CList.accountFlows[serviceType]`.
The Accounts panel creates and caches one instance per panel; the factory
returns `{ open() }`. `open()` renders into the provided `context.container`.
Factories themselves perform no I/O. See `CListAccountFlowContext` and
`CListAccountFlow` in `js/core/clist-types.js` for the callback contract.

Use `context.back()` for the type picker, `context.finish()` to close the add
flow, `context.getAccounts()` for current panel accounts, and await
`context.reloadAccounts()` after a mutation. `context.refreshList(storeUrl)`
refreshes the managed account list. These callbacks preserve panel-local state;
do not search the whole document for another panel's form controls.

Reuse existing service OAuth helpers. Collab and Annotate expose registration
adapters taking plain account values and a transient credential session; their
UI handlers own progress and error presentation. Discord exposes
`manageChannels(ctx)` on its flow so Add and Edit use the same channel UI.
Schema forms use optional hooks registered in `window.CList.accountHooks[type]`:

- `prepareSave(data)` returns validated/normalized account data or throws. It can
  be async and must not read controls, display messages, or write the account.
  `saveAccount(request, session)` calls it on a detached snapshot before encryption.
- `decorateForm(context)` adds service-owned controls to this panel's fields.
  It runs for create/edit forms; check `context.mode` for applicability. Use
  `context.root` for lookups rather than the whole document.
- `reauthorize(request)` receives captured `{key, data}` and calls the existing
  OAuth helper. It may return a promise; the generic form presents failures.

The hook types and scoped callbacks are documented in `js/core/clist-types.js`.
PublicFeed uses `context.updateAccount(data)` after creating a personal copy;
Discord delegates to `context.getAccountFlow('Discord').manageChannels(...)`.
LocalRSS passes `context.root` to its existing OPML control. Generic code should
not add service-name branches for these operations.

List the service's account-flow script after its main service script in the
group's `scripts` array (see [Wiring it up](#6-wiring-it-up)), so registration
completes before account panels are opened. Saved account listing must not wait
for every service implementation. Blogger and WordPress keep their factories in
their existing small modules.
The new account modules do not replace service schemas, publishers, or readers.

Run `node --test tests/account-flows.test.cjs tests/account-state.test.cjs tests/account-panel.test.cjs` after changing these interfaces.


Account data operations live in the storage-account-data group; form/panel code is
in account-management. `kvstore.js` is core and tolerates initially absent feature
registrations. Follow the actual manifest rather than the historical flat order. The panel's existing global entry point
`kvstoreAccountsPanel()` is retained. The single Back navigation listener in
`kvstore.js` uses the current panel context; panel creation does not install
additional global listeners.


## Ordinary publishing workflow boundary

`publishing-workflow.js` consumes the existing publisher registry and returns
structured destination outcomes. Keep new publisher operations free of UI writes:
return the post URL (or null) and throw errors; report optional progress through
`options.onProgress`, and report service notices through `options.onWarning`.
`publishing-view.js` uses the standard success/error/progress
renderers. Do not change the ordinary publisher return contract to the workflow's
aggregate `{primaryUrl, destinations}` shape. See `publish_structure.md`.


Mastodon and Bluesky use `mastodon_publish.js` and `bluesky_publish.js` for data
operations. Load these after their main service script. Standalone post forms
retain UI wrappers in the main service files. Follow this boundary when splitting
other service files: adapters return links/throw errors, controllers render notices.


Standalone page publishing keeps the existing bin adapter `publish` / `update`
contract. `web-page-workflow.js` calls it with captured output and account data;
`web-page-publishing.js` handles editor access, authentication, and reconciliation,
and `web-page-view.js` handles version choices and feedback. Identity and indexing
helpers are in `web-page-records.js`; do not add UI to those data operations.
Collection publishing remains separate. See `publish_structure.md`.


### Reader request ownership

See [Reader workflow](reader-workflow.md) before changing reader loading.
`initialize(accountData, context)` preserves the selected account as a detached
snapshot. The optional context exposes `account`, `feedName`, `signal`,
`isCurrent()`, synchronous `commit(callback)`, and `render(items, options)`.
Use captured inputs for requests and guard result/error/state commits. The shared
renderer guards both container setup and post-normalization item appends.

Set `supportsRequestContext: true` only when all feed functions accept context as
their first argument and return/await their load promises. Otherwise existing
zero-argument calls are retained; this is essential for partially bound functions.
Legacy direct-DOM service code is not automatically protected by the central
request generation. Migrate service fetching and rendering deliberately, rather
than promising isolation from a controller-only change.


For pagination, use `context.next(load)` to start a new guarded generation for the
same captured selection. Old callbacks do not run after a different account/feed
is selected. UI-only feed-menu actions may declare their labels in `uiActions`;
these receive the current context without invalidating the displayed feed or its
pagination. LocalRSS uses this for Options. Service option controls can use
`reloadReader(type, load, feedName)` to request an explicitly named view.

## Find providers

Register a `search` method on the existing `CList.readers` entry with the usual
label/icon/logo and visibility flags. Legacy methods receive no arguments and
can call `finderString()` for the current state-owned term. New providers should
set `supportsFindContext: true` and implement `async search(query, context)`.
Use the explicit query; pass `context.signal` to fetch, route results through
`context.render(items, {normalize, title, ...})`, empty feedback through
`context.empty(title)` and caught failures through `context.fail(title, error)`.
`context.next(nextContext => fetchPage(capturedQuery, cursor, nextContext))`
provides guarded pagination. Preserve captures rather than re-reading the input.

The context checks request/session/provider/reader/feed-target ownership and the
shared renderer checks between asynchronous normalization steps. It does not
cancel arbitrary direct DOM writes. Keep credentials out of `CList.state.find`.
This search capability is separate from account readers' `supportsRequestContext`.


Dropbox's initial form is split into `dropbox_setup.js` and
`dropbox_setup_view.js`; its `accountFlows.Dropbox` factory retains the existing
context contract. Its guarded helper passes optional `isCurrent` into the shared
OAuth start workflow, which must reject expired work before state/navigation.
Do not put credentials or PKCE/state payloads in presentation state. Callback
persistence remains a separate boundary; guarded start does not establish callback
session isolation or cancel already-started provider authorization.


### Standard OAuth return handlers

`OAuthClient.onCallback(type, async (data, context) => { ... })` registers with shared
pickup. For providers started by `OAuthClient.login`, preserve `context.isCurrent`
through every asynchronous preparation and pass it into
`OAuthClient.saveAccount(label, key, accountData, { isCurrent: context.isCurrent })`.
The shared pickup checks the starting cookie session and a single-use tab receipt.
Do not bypass it by reading the callback-result storage directly. Failed/uncertain
token exchange requires a new authorization. WordPress uses `wordpress_auth*` for
its separate application-password transport, with the same bound receipt/pickup
and original-session save guard; all callbacks now require original-flow binding.


Mastodon setup uses `mastodon_setup.js` / `mastodon_setup_view.js` from its registry
factory. It reuses the shared account-save controller for manual tokens and the
bound OAuth helper for redirects. Retain one controller across remounts to preserve
pending/uncertain locks; keep tokens and draft snapshots out of presentation state.


Manual service setup can reuse `account-setup.js` for captured form lifetime and
the existing shared account-save controller, plus `account-setup-view.js` for inline
feedback/recovery. Mastodon and Blogger supply their own request validation and
field views. Blogger setup saves configuration only; keep Google authorization in
the publication path. Do not put field values or credentials in setup state.


WordPress's registry factory now mounts `wordpress_setup.js` /
`wordpress_setup_view.js`. Its form guard and optional owned `onError` callback go
through the existing authorization controller; do not duplicate redirect/session
binding logic or reintroduce markup into the factory.


Collab setup delegates to `collab_setup_workflow.js`, `collab_setup.js` and
`collab_setup_view.js`. Registration and account persistence are separate phases;
retain accepted service receipts when storage or refresh fails. Reuse shared
account setup/save recovery, and never automatically repeat an uncertain service
registration. The legacy data API does not itself retain controller receipts.


Collab and Annotate now share `account-registration-setup.js` for captured
registration/account-save lifecycle and receipts. Keep health/protocol/payload
details in each service's `*_setup_workflow.js`; Annotate's startup probe must not
overwrite newer form errors or registration/recovery UI. Compatibility registration
helpers remain data-only and do not own durable/controller receipt recovery.


Discord's registry keeps its `manageChannels(controls)` compatibility entry point
for account setup and edit decoration. Requests, subscription controller/view and
admin controller/view are now separate `discord_setup*` / `discord_admin*` modules.
Keep captured bot/session contexts private and preserve pending/uncertain receipts;
do not use button attributes or selected classes as subscription/action state.


Existing-account `reauthorize(request, options)` hooks must forward the optional
`options.isCurrent` and caller-owned feedback mode to guarded authorization helpers.
The schema form/controller now captures the original session and raw draft lifetime.
Preserve the pending lock across form rebuilds; do not recapture values after awaits
or display a stale helper failure over a newer form. Mastodon/Dropbox implement
this contract; hooks ignoring the guard retain responsibility for their own effects.

## Making a service selectively/on-demand loaded (optional)

Most new services should stay eagerly loaded (omit `accountType` in the manifest group,
as described in [Wiring it up](#6-wiring-it-up)). Only mark a service's group(s) optional
with an `accountType` identifier after auditing every one of its direct/network/setup
entry points and writing tests for them — Mastodon core/setup and Bluesky are the audited
examples today. Do not mark a service optional without that audit.

To make an audited service's loading account-aware:

- Add the audited type to `servicePreferenceTypes()`; this wires up core settings,
  persistence, action filtering, startup policy and operation generations.
- Do not implement a per-service policy engine or duplicate encryption/recovery —
  reuse the shared mechanisms `servicePreferenceTypes()` plugs into.
- Boundary hooks must call the shared guard and carry caller assertions across awaits;
  accepted writes retain their result.
- Shared custom account setup can opt into `accountSetupDependencies(..., {serviceType})`
  and use `isSourceCurrent()` to renew a factory's expired controller. Setup itself must
  not start publication-time authorization.
- Account-driven callers use `startup.ensureAccountTypes(capturedTypes, current)` before
  resolving hooks/handlers, and `ensureGroups(null)` to follow configured types. Unknown
  or corrupt discovery must stay conservative — never derive URLs from stored records.
- Shared `OAuthClient` startup schedules callback pickup even if no provider group was
  loaded; register handlers through `onCallback` as usual and never rely on an eager
  provider to start pickup.
- Preserve existing setup/callback, guest/accountless and shared action paths when
  adding a new optional group.

See [Startup sequence](startup.md) and [Selective loading](selective-loading.md) for the
full mechanism and the history of services audited so far.

## LocalRSS selective loading checkpoint (2026-12-07)

Personal LOCALRSS joins the shared service-preference list and thirteen-file optional
manifest group. PublicFeed remains independent: both use policy-neutral
`localrss_shared.js` for auth headers, without loading personal LocalRSS modules.
Shared core filtering/guards control availability; service code captures those guards
for local/hosted resolution, rows, Options, OPML and shared collection operations.
Disabled personal subscriptions are omitted from collection choices; existing account
management remains available. Public metadata requests remain independent.

Accepted OPML/database and partial membership receipts stay private to operations;
expired operations cannot reconcile into replacement UI or automatically replay writes.
No stored account shape changes. This does not cancel already dispatched requests.
Manifest380/foundation15, common325; all128 seven-service profile/order combinations
pass Node. See [testing](testing.md) for separate automated and pending user evidence.

## Hypothesis optional service and discovered reads (2026-12-07)

The existing two-file Hypothesis group is account-aware and uses the shared Services
policy/controller. Unconfigured/disabled startup omits it. Followed identities can
supply transient Hypothesis pseudo-accounts without a saved account; explicit annotation
reads/count checks use `ensureAnnotationReadService` and the existing startup loader
for that independent reason. It captures original service/session/caller ownership,
checks before/after loading and rejects disabled/expired reads. No new loader/cache.

Combined annotation-source choices filter configured and discovered Hypothesis sources
through shared policy; native sources remain available. Raw profile, own/followed-user
DID discovery, search/feed/count and Create boundaries capture policy before requests.
Read inputs/credentials are detached before awaits, with original lifetime checks before
new requests and before returning data. Expiry propagates to existing callers; accepted
Create results retain private permissions and receipts without a post-write rejection.
The existing convergent annotation workflow retains its original service guard across
targets, preserving accepted targets and stopping later writes.

Shared native/identity discovery remains independent of Hypothesis's runtime module;
no dispatched request is cancelled. No stored account/reference/publication shape change,
new reader registry handler, automatic write retry, live authentication or performance
guarantee. Current manifest381/foundation15/common314,1024 profile combinations checked.
See testing documents for541 focused Node tests and pending38-check user fixture.

## AI loading and permission-based capabilities (2026-12-07)

The common `ai-entry` group retains chatgpt.js schema, loader metadata and lazy entry
functions. Four template request/form/view modules are account-aware in ai-assistant;
configured AI accounts load them at startup, while explicit generation can load them
through shared ensureGroups even when a legacy permission-bearing account has another
type. No parallel script loader. The explicit entry captures its original source/
service lifetime before loading; template generation/form ownership also carries it.

Core AI Services policy blocks template, summary and translation requests. Permission
letters g/z/t retain their separate selection meanings; disabled audited account types
are excluded from shared permission lookup. Existing account/flag defaults are retained;
loading code does not send content. All requests require their existing invocation.
Summary/translation modules remain common because reader controls depend on their
entry functions and permission-bearing accounts need not have type AI. Their later
code-omission boundary belongs to S10, not a misleading account-only group tag.

Original service guards stop template continuations, summary delivery and translation
follow-up requests after disable/re-enable; old form/output callbacks do not revive.
The translation preference is independent and retained. Already dispatched requests
may still complete/bill remotely; no automatic replay/cancellation claim. No account
shape, credential storage format, AI prompt/model or persisted preference migration.
Manifest381/foundation15/common310;2048 profiles checked. See testing for591 focused
Node results and pending28-check browser fixture; no live provider calls performed.

## Independent bin groups and JSONBin policy (2026-12-07)

Former bins group is split into jsonbin/gist/zero-bin/clistbin, each retaining its
existing storage-account-data prerequisite and script order. Only jsonbin currently
has accountType metadata; other providers remain eager until individually audited.
JSONBin uses the shared Services switch, account filtering and access generations.
Direct create/update/delete assert policy before HTTP; accepted results are not
rejected solely because policy changes after dispatch.

Collection workflows now apply their existing original captureService guards to bin
adapters as well as social publishers before writes after flattening. Standalone page
controller captures the original destination policy before asynchronous content/key/
choice stages and supplies it to the DOM-free workflow through optional captureService.
CListWebPageDependencies documents that transient dependency; no stored data changes.
Accepted publication and metadata failure remain separate outcomes.

My Pages deletion captures the original service lifetime before target validation and
asserts it before remote deletion. Definite rejections do not set uncertain-write locks.
Accepted-delete metadata-only recovery remains possible without repeating remote delete.
Saved public URL reads/listing remain independent; disabling credentialed service use
does not erase existing pages/accounts. No dispatched HTTP cancellation or automatic
write retry. Manifest381/foundation15/common309;4096 profiles checked. See testing for
679 focused Node results and pending24-check user fixture, not live-service evidence.

## CListBin default metadata and optional transport (2026-12-07)

CListBin's one-file group is account-aware and uses the shared Services policy,
filtering and original bin-workflow guards. Its default account descriptor factory
moves to common post-login.js: login can prepare existing default record metadata
before optional adapter evaluation. The descriptor shape and add-if-absent setup
protocol remain unchanged; preparing metadata does not contact a CListBin endpoint.

Raw create/update/delete assert policy before HTTP and retain accepted results.
Local-entry publishing captures its original CListBin lifetime before asynchronous
account/key/blob reads and passes it into the shared page workflow. Catalogue fallback
selection respects disabled CListBin policy, and collection completion carries its
original catalogue guard instead of adopting a re-enabled session later.

CListBin catalogue transport and private last-operation receipt move from collections.js
into clistbin.js; the group explicitly depends on collections for shared OPML/AP
serializers. Capture original policy/account before reads, assert between OPML,
ActivityPub and encrypted metadata writes, retain accepted per-resource results before
later checks, and attach catalogReceipt on errors. This is a transient last-operation
receipt, not durable recovery or cancellation of already dispatched writes. Existing
catalogue concurrency/remote comparison behavior is unchanged; no automatic retry added.
Saved public URL listing/reads and accepted-delete metadata-only recovery remain
independent of new credentialed writes. No persisted shape changes. All bin providers
now have independent account-aware groups. Current381/foundation15/common306;
32768 profiles checked. See testing for separate Node/user/live evidence.


## Account modal content and help ownership

Define account fields and accountHelp metadata in the service's own schema module
(for example js/services/orcid/orcid_account.js). CListAccountHelp has fields,
create and edit arrays of {label,text} explanations. Include service-specific setup
controls and options, not just generic saved fields. Help is static presentation
metadata: never include entered values, tokens or credentials. Service-specific
modal actions and views stay in the same service directory.

The common createAccountModalView/account panel owns placement, navigation, draft
lifetime and nested return behaviour. createAccountHelpView renders the supplied
strings literally; it does not infer descriptions or dispatch by service type.
The service module registers help with its schema on its existing loading path;
do not preload other services to build Help. Proxyp now uses the type-scoped
proxyp-account group and js/services/proxyp/proxyp_account.js, rather than kvstore.js.


### New-account onboarding Help

Each built-in schema now supplies accountHelp.onboarding with create and connect
stages ({label,text,links}), plus optional instance {label,placeholder,suggestions}.
Each link has a label and exactly one of url (an absolute web URL) or path (relative
to the confirmed instance). Suggestions are service-owned {label,value} hints, not
availability guarantees. Do not infer signup, developer or token routes in shared
code. If no standard remote registration exists, explain access/operator requirements
and label the instance-home button accurately. Never invent a registration page.

Stage one explains creating/accessing the remote account; stage two explains where
to obtain each connection value and which existing CList setup action uses it.
Keep application registration distinct from a personal service account. Link to
credential/developer settings where known. Account creation remains on the external
service: Help does not create accounts, authenticate, fetch pages or submit secrets.
Text may use {appOrigin} for the current CList origin in callback instructions.

The shared view renders stages before field/action reference text. Instance-based
links are absent until the user enters/selects a server and chooses Use this instance.
Editing the address removes old links. Only HTTP/HTTPS addresses without embedded
credentials are accepted; instance-relative links cannot switch to another origin.
Help retains its selected instance while switching modal sections. This selection
prepares documentation links only; it does not overwrite an unfinished account form.

Onboarding stages may supply an ordered steps array of {text,links?}. Use this for service-specific setup sequences, such as Blogger’s seven Google Cloud/dashboard steps. Keep the sequence in the schema module and remove duplicate inline help dropdowns from the service form. {appOrigin} resolves at display time, so instructions use the current hosted/local CList origin.


### Consolidating existing setup guidance

Keep remote-registration, credential-generation and developer/callback instructions
in the service's accountHelp.onboarding. Remove duplicate explanatory dropdowns or
paragraphs from account entry forms after preserving their steps and reference links.
Do not remove details sections containing actual manual fields, advanced options or
administration actions, and do not move runtime errors/recovery messages into static
Help. Preserve deliberately separate action dialogues: ORCID's dedicated Sign in /
edit on ORCID retains its requested guidance; ordinary ORCID forms use New Account
Help for those instructions. No changes to OAuth handlers or registration operations
are needed just to relocate guidance.

# CList Account Schema System

## Public-feed editing readiness (2026-12-10)

PublicFeed account schema and Edit Feed Collection hook stay in common public-
feeds.js. Existing personal import/open/save operations register through
CList.publicFeedMembership in public-feed-editor.js. Common compatibility functions
prepare that group through the shared loader when absent, capturing original
inputs/session/caller and shared service access. Implementation remains eager until
the next gate. Fixture26/manual existing-personal collection checks user-pending.

## Collab schema ownership (2026-12-10)

collab_account.js registers the Collab generic edit schema and custom setup factory
together. Account readiness no longer depends on editor evaluation for schema
availability. The declaration is unchanged; core remains eager pending its separate
cold-loading validation. Boundary fixture21 and normal edit-form check user-pending.

## S09f9a Annotate account setup - user validation pending (2026-12-07)

S09f8 is complete: user reported PASS: 26 loading checks, Collab New Account works,
and Collab, Slides and LaTeX editors work. These are user-reported normal-app checks,
not evidence of live registration or WebSocket synchronization.

Split Annotate account setup from the shared annotation/editor path. The existing
four setup files (workflow, controller, view, factory) form annotate-setup with
accountType Annotate. Existing startup/account reconciliation/picker readiness loads
these once for configured/selected accounts. Guests and unconfigured startup omit
them. Moved annotationSetupAccount default metadata into common post-login.js so
new-user default registration remains independent of account setup UI loading.
Flat script order, saved account data and registration receipts are unchanged.

This is S09f9a, not completion of the whole Annotate integration. The five shared
annotation service files and eight editor files remain common because navigation,
quote insertion, discovery, readers and other annotation providers use them. No
Annotate switch was added. Preserve local drafts, native files, references, body
fallback and shared publication workflows. Next S09f9b: map/extract shared editor
and cross-provider helpers before making remaining native service code optional.
Do not make navigation force-load the optional account setup group.

314 focused Node tests pass: 139 annotation/setup/post-login/accounts/navigation/
startup tests and 175 previous service-loading/profile tests. Production ordering
passes all 262,144 combinations of 18 account types; 381 scripts total, 15 foundation,
297 common. Actual shared/editor script evaluation registers the local annotation
handler without setup code or network requests; late setup evaluation registers the
existing account factory. Delivery, credentials, storage and service effects are
mocked. Corrected an older annotation-file test's missing ensureTinyMCE stub; its
existing readiness/fallback checks now run against the declared editor dependency.

User fixture: https://localhost:51888/tests/annotate-loading.browser.html?v=2026-12-07.26
Expected PASS: 26 checks. This tests shared startup/picker delivery behavior with
mocks; it does not test live annotation service requests or registration.
Normal local CList: open Annotate New Account without saving; confirm Annotate editor
opens, accepts a citation/quote and retains editable draft text. Confirm normal
reading/editor choices remain available. No Send/publication or account write needed.
S09f9a awaits user confirmation before S09f9b.

## S09f8 Collab account setup - user validation pending (2026-12-07)

S09f7 completed: user reported PASS: 22 checks and normal Calendar functions worked.
Disabling Calendar removed subscriptions while retaining local Calendar reading and
Event editor, as intended. This is separate user evidence from the Node checks.

Collab's three account setup/controller/view/factory scripts now have accountType
Collab in the existing startup manifest. Configured accounts load them once; a first
account uses shared picker readiness; guests/unconfigured startup omit them.
Moved collabSetupAccount default metadata to common post-login.js, preserving new
registration/default-account setup without eager account UI. The registration data
workflow remains common in its original order. Full flat script order is unchanged.
No account data shape or registration receipt/recovery behavior changed.

This is an account-setup loading boundary, not a Collab enable/disable policy.
No Collab switch was added. Common editor/local document/shared link/LaTeX features
remain available independently. Their service-use policy belongs to the later S10
feature-readiness work; omitting those files now would break independent entry paths.

224 focused Node tests pass: 56 setup/loading/post-login/accounts/startup tests and
168 earlier service profile tests. Production order checked across all 131,072
combinations of 17 service types; 381 total scripts, 15 foundation, 301 common.
Actual late evaluation registers the existing Collab account factory without network
requests; shared startup/picker tests mock delivery and service effects.

User fixture: https://localhost:51888/tests/collab-loading.browser.html?v=2026-12-07.25
Expected PASS: 26 checks. Script delivery, account/session data and service effects
are mocked; this does not test live WebSocket collaboration or registration.
Normal local CList: confirm Collab remains in New Account and its setup form opens
without saving; confirm the Collab editor, an existing document/shared link if
available, and LaTeX still open normally. Report actual live collaboration separately.
S09f8 awaits user confirmation; next is S09f9 Annotate editor/service boundary.

Accounts are credentials stored in the kvstore (encrypted). Each account has a **type** (Mastodon, Bluesky, PublicFeed, LOCALRSS, etc.) and a set of fields defined by that type's schema. The schema drives the Manage Accounts form in `js/accounts/account-form.js` and the JSON saved through the selected local or remote account store.

---

## Storage format

Each account is a kvstore entry:

```
key   — the account's unique identifier (username, URL, or project ID depending on type)
value — AES-GCM encrypted JSON string (see crypto_utils.js)
```

The decrypted JSON has this shape:

```js
{
    type:        string,   // service type — 'Mastodon', 'Bluesky', 'PublicFeed', 'LOCALRSS', etc.
    instance:    string,   // account identifier used by runtime code (see below)
    title:       string,   // human-readable display name
    permissions: string,   // permission flags — see table below
    id:          string,   // credential (access token, app password, API key, etc.)
                           // absent for types that have no credential (e.g. Proxyp, Collab)
    // ...additional fields defined by the schema
}
```

### The `instance` field

`instance` is read by nearly all runtime code (`reader.js`, `publish.js`, `bluesky.js`, etc.) to identify which server or endpoint to contact. Its value depends on `instanceFromKey` in the schema:

- **`instanceFromKey: true`** — `instance` is automatically set equal to the kvstore `key` on save. This covers all types where the key IS the account identifier (e.g. `downes@mastodon.social`, `downes.bsky.social`, `https://example.com/feeds.opml`).
- **`instanceFromKey: false`** — `instance` is an explicit field the user fills in, separate from the key. Used when the key and the API endpoint differ (currently: AI accounts, where the key is a project ID and `instance` is the API URL).

### Permissions flags

The `permissions` string is checked with `includes()`, so a single account can carry multiple flags (e.g. `'rw'` or `'rwe'`).

| Flag | Checked by | Effect |
|------|------------|--------|
| `r`  | `reader.js` | Shown in the **Read** account list |
| `w`  | `publish.js`, `kvstore.js` | Shown in the **Post** publish list; accepted as a kvstore write credential |
| `p`  | `kvstore.js` | Marks a kvstore credential store account |
| `e`  | `editors.js` | Shown as an available **Editor** (Etherpad, Collab) |
| `t`  | `translate.js` | Used as the **Translation** service |
| `g`  | `chatgpt.js` | Used as the **AI assistant** |
| `z`  | `summarize.js` | Used as the **Summarize** service |
| `s`  | Historical reader model | Legacy relay/subscription flag; not used to register the current feed collection readers |
| `b`  | `collections.js`, `publish.js` | Marks a bin/publish account; shown in the publish-to selector of the collection editor and any other "publish page" UI |

---

## Account recognition

`js/core/service-catalog.js` owns trusted account-type recognition metadata, separately
from schemas and service execution. `loadAccountRecords()` uses
`CList.serviceCatalog.getAccountType(type)` before its existing normalization.
The 20 existing types are registered even when their runtime schema is absent.
Unknown types and non-account KV records are excluded from the account view but
left unchanged in storage; unreadable records retain the existing `bad` diagnostics.
A missing catalogue propagates an infrastructure error before the account read.

Custom integrations must register catalogue metadata as well as a form schema;
schema registration alone no longer admits a type as an account. Registration is
a trusted code operation, never derived from imported record metadata. Catalogue
descriptors contain only type, label and icon, not credentials, endpoints, handlers,
permissions or enablement policy. Existing form schemas/hooks remain unchanged.

## Schema definition

Each service defines its schema at the top of its `.js` file by registering into `window.CList.schemas`:

```js
window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['TypeName'] = {
    type:            string,    // must match the type stored in instanceData
    instanceFromKey: boolean,   // true: instance = kvstore key on save
    kvKey: {
        label:       string,    // form label for the key field
        placeholder: string,    // hint text
    },
    fields: [
        {
            key:         string,    // property name in stored instanceData JSON
            label:       string,    // form label
            inputType:   string,    // 'text' | 'password' | 'oauth' | 'hidden'
            placeholder: string,
            editable:    boolean,   // false = display-only when editing; always editable on create
            default:     string,    // value used when field is absent from stored data
        },
        // ...
    ]
};
```

### `editable` flag behaviour

| Mode   | `editable: true`  | `editable: false`            |
|--------|-------------------|------------------------------|
| create | text/password input (all fields editable) | text/password input |
| edit   | text/password input | display text + hidden input  |

The kvstore `key` field follows the same rule: always editable on create, always display-only on edit (changing the key would create a new entry rather than update the existing one).

### `inputType: 'oauth'`

Used for credentials obtained via OAuth redirect rather than direct entry (currently Mastodon only). In both modes the stored token is shown as `(token stored)` or `(no token)`. In edit mode a **Re-authorize** button calls `window.top.mastodonOAuthStart(title, username, permissions)`.

New account creation for Mastodon is special-cased in `selectAccountType()` in `js/accounts/kvstore.js` — it shows a username input and redirects to the instance's OAuth authorize endpoint rather than using the generic form.

---

## Schemas by service

| File | Type | kvKey | editable fields | non-editable fields |
|------|------|-------|-----------------|---------------------|
| `mastodon.js` | Mastodon | Username (`you@mastodon.social`) | title, permissions, maxlength | id (oauth) |
| `bluesky.js` | Bluesky | Username (`you.bsky.social`) | title, permissions, id | — |
| `wordpress.js` | WordPress | Username (`you@site`) | title, permissions, id (API key) | — |
| `blogger.js` | Blogger | Blog ID | title, permissions, id (client ID) | — |
| `etherpad.js` | Etherpad | Etherpad API URL | title, permissions, id (proxy URL) | — |
| `collab.js` | Collab | WebSocket URL (`wss://…`) | title, permissions | — (no id; `e` flag) |
| `chatgpt.js` | AI | Project ID | title, instance (API URL), permissions, id (API key) | — |
| `annotate.js` | Annotate | Store URL | title, permissions | — |
| `hypothesis.js` | Hypothesis | Server URL | title, username, apiKey, permissions | — |
| `kvstore.js` | Proxyp | Proxy URL | title, permissions | — (no id field) |
| `jsonbin.js` | JSONBin | Label | title, permissions, id (X-Master-Key) | — (`b` flag) |
| `gist.js` | Gist | Label | title, permissions, id (GitHub PAT) | — (`b` flag) |
| `0x0.js` | 0x0 | Label | title, permissions | — (no id; anonymous; `b` flag) |
| `clistbin.js` | CListBin | Instance URL | title, permissions (current kvstore session supplies the Bearer token) | — (`b` flag) |
| `discord.js` | Discord | Account label (free text) | title, permissions, channel, bot_token | — |

AI accounts have `instanceFromKey: false` — `instance` (the API URL) is an explicit editable field, separate from the project key.

Discord accounts also have `instanceFromKey: false` — there is no per-account server URL (the bridge's base URL is a fixed constant in `discord.js`), so `instanceFromKey` is simply unused for this type and the kvstore key is a free-text label the user chooses.

---

## Runtime use of account data

When an account is selected (`switchReaderAccount` in `reader.js`), the decrypted JSON is available as `accountData`:

```js
accountData.type        // determines which handler/service to call
accountData.instance    // server URL or account identifier passed to initialize()
accountData.id          // credential (access token, password, API key)
accountData.title       // display name shown in #selectedAccount
accountData.permissions // checked by publish.js, editors.js, summarize.js, etc.
```

The accounts array is populated by `getAccounts(flaskSiteUrl)` in `kvstore.js`, which delegates decoding to `loadAccountRecords(session)` in `account-state.js`. Individual service files (e.g. `bluesky.js`, `chatgpt.js`) also iterate `accounts` directly to find their own credentials by type or permission flag.

---

## Service UI standards

Each service file must follow these conventions consistently across all services.

### Reader handler shape

Reader handlers are registered in `window.CList.readers` and dispatched to by `reader.js` without any service-specific branching:

```js
(function () {
    window.CList.readers['MyService'] = {
        initialize:    async (accountData) => { … },  // called when account is selected
        feedFunctions: { 'Timeline': fn, … },         // rendered as buttons in #feed-menu
        onFeedClick:   (item) => { … },               // null = feed name not clickable
        onAuthorClick: (item) => { … },               // null = author name not clickable
        statusActions: (item, itemID, itemUrl) => htmlString,  // per-item action buttons
    };
})();
```

`statusActions` returns an HTML string of **service-specific** buttons only. `makeListing()` always appends the collect and share buttons after these — do not include them.

See `docs/adding-a-service.md` for the complete pattern including the normalization function and `renderFeed` usage.

### Status messages — `.feed-status-message`

All inline status messages written to `feedContainer` (errors, empty results, prompts to enter a value) must use the `feed-status-message` CSS class:

```js
feedContainer.innerHTML = `<p class="feed-status-message">Some message here.</p>`;
```

This class (defined in `reader.css`) adds margin, padding, a light border, and rounded corners so messages don't abut the edge of the feed container. It applies to all message types: errors, "no content" notices, and user prompts (e.g. "Please enter a hashtag.").

---

## Adding a new account type

1. Add recognition metadata to `js/core/service-catalog.js`, or explicitly register a
   trusted extension before account discovery:
   ```js
   window.CList.serviceCatalog.registerAccountType({
       type: 'MyType', label: 'My service', icon: 'extension'
   });
   ```
2. In the service's `.js` file, register a schema:
   ```js
   window.CList.schemas = window.CList.schemas || {};
   window.CList.schemas['MyType'] = { type, instanceFromKey, kvKey, fields };
   ```
3. Add a button for the new type to the type list in `showTypePicker()` in `js/accounts/account-panel.js`.
4. Implement the service handler and register it in `window.CList.readers['MyType']` if it supports reading.
5. Register `window.CList.publishers['MyType']` if it supports writing.

The form, save, and load are handled automatically by the schema — no service branches in `account-form.js` or `account-state.js` are needed. Use the optional account hooks for custom behaviour.

## Feed collection accounts and save operations

| Type | Account binding | Extra saved editor metadata |
|---|---|---|
| `PublicFeed` | `serviceUrl`, `collectionSlug`, optional personal `database` | `collectionItems`, `collectionId` |
| `LOCALRSS` | Configured `serviceUrl` and `database` | `collectionItems`, `collectionId`, existing `hasAudio` |

Both normally use `r` permission. The hidden `collectionItems` field is a JSON
string of the editor's full entries; `collectionId` preserves the collection's
identity. Hidden schema fields round-trip through account edits without becoming
user-facing inputs. Feed member `url` and `feed` are respectively the website and
subscription URLs. Reader `editCollection` and `saveCollection` capabilities
integrate these accounts with the combined Collections view and save controller.

New registration seeds PublicFeed accounts once. The first edit copies public
membership into a user-owned LocalRSS database. Deleting the account removes the
subscription; it does not delete the shared public collection. Session credentials
are supplied to service operations at runtime and are not saved in collection
metadata. See [collection-publishing.md](collection-publishing.md).

The old OPML/RSS `rss.js` account model is not the current reader implementation
in this checkout. Use PublicFeed or LOCALRSS rather than adding a dependency on
that removed module. The historical `s` permission description above is not a
new feed-reader integration contract.

Account keys are identifiers, not universally service URLs. In particular,
PublicFeed keys such as `public-feed:{serviceUrl}:{slug}` are opaque account keys;
feed services must use their schema's `serviceUrl`, `collectionSlug`, and
`database` fields. `getAccounts()` includes decrypted records only when their
`type` has a registered account schema, so ordinary `collection:*` and `page:*`
records do not become credentials or publishing destinations.


## Service account setup modules

`account-panel.js` owns the generic panel, navigation, and account list;
`account-form.js` renders schema fields and captures detached form values.
`account-state.js` loads, saves, and deletes account data without DOM access.
Custom Add Account UI is dispatched through `window.CList.accountFlows` factories,
instantiated once per panel. Mastodon, Dropbox, Collab, Annotate, and Discord
setup lives in their respective `service_account.js` files. Blogger and
WordPress setup remains in `blogger.js` and `wordpress.js`.

Service-owned edit behaviour uses optional `CList.accountHooks[type]` hooks:
`prepareSave(data)` validates/normalizes plain properties, `decorateForm(context)`
adds controls, and `reauthorize(request)` launches the existing OAuth helpers.
Hypothesis verification, PublicFeed collection editing, Discord administration,
LocalRSS OPML controls, and Mastodon/Dropbox reauthorization stay in their
respective service modules.

`getAccounts()` remains a compatibility wrapper in `kvstore.js`. Its login
feedback and retry behaviour remain there; its account decoding delegates to
`loadAccountRecords(session)` so the schema allowlist has one implementation.
The new panel calls the DOM-free loader directly. The current server and token
must still match the captured session before a save reaches storage.

A successful write is recorded before the panel refreshes. If refresh fails,
the saved/deleted result remains reflected locally, the form closes, and a
persistent message offers **Retry refresh**, which only reloads data. A failed
write retains the draft. Navigation keeps dirty drafts until the user saves or
discards them. Unknown account properties and hidden credentials survive edits.

Authentication, identity/DID controls, app settings, and custom service add-flow
controllers still retain legacy UI coupling. See `adding-a-service.md` for the
extension contract; this patch does not claim a complete UI/state migration.

## Code readiness for account forms (S05b)

When the application startup API is present, the panel waits for
`startup.ensureGroups(null, current)` before resolving Edit schemas/decorations or
Add Account factories/schemas. null remains eager-all readiness. Pending selection
is tied to its original panel, navigation generation, auth identity and draft;
navigation, replacement, session changes or newer input prevent installation.
Factories remain synchronous `accountFlows[type]` factories with existing contexts.
Standalone consumers without the startup API keep their direct-registration path.

`saveAccount` detaches its input before waiting and resolves prepareSave only after
readiness, checking the captured session/optional `isCurrent` before hooks, encryption
and writing. The generic panel supplies a private form/panel/auth owner predicate
and retains its pending lock. Current failures remain visible with the draft intact;
old setup errors are suppressed. An accepted write is still distinct from refresh
failure, and no retry automatically repeats a write. These guards do not cancel
custom flow internals or dispatched writes. OAuth readiness and shared account
reconciliation are separate S05 children; no account storage shape changes.

### OAuth readiness (S05c)

Callback pickup validates receipt identity, lifetime and original issuer/session
before asking for code readiness. It resolves the provider handler afterward and
rechecks receipt/result identity and time before consuming either. Download failure
keeps both for explicit retry; changed sessions during readiness do not dispatch
or show old errors. Existing one-shot exchange/save and receipt recovery remain
separate. No service URL or imported type supplies script URLs.

Existing-account reauthorization captures the form/session first, retains its
pending lock during readiness, and resolves the captured type's registered hook
only after ownership checks. Failures use the existing inline feedback; newer input,
closed/replaced forms and session changes cannot invoke old authorization. All code
still loads eagerly. These guards do not cancel authorization already dispatched or
change accepted/uncertain account-write handling.

## Shared account reconciliation (S05e)

`reconcileAccountRecords(read, install, isCurrent)` captures the current auth/server/
adapter and account registry (identity plus values), reads a detached record list,
awaits `startup.ensureGroups(null, current)`, then rechecks ownership and invokes the
caller's synchronous install callback. It returns false on supersession; current
errors propagate to caller feedback. An error after installation starts still
propagates even if installation changed the registry. Reads never retry writes.

Startup captures registry ownership before its account discovery read, keeping the
S04 discovery/runtime handshake intact. Generic account panels, post-login, OAuth/
shared setup, Discord, import and LocalRSS account refresh use the same boundary.
Panels retain their original auth owner. Their immediate accepted Save/Delete
updates only publish while the private list still owns the current registry;
otherwise they preserve the newer registry and reread. Owned accepted-write refresh
failures/supersession retain receipts with explicit refresh-only recovery. UI owners
that expired do not publish old feedback or navigate.

Private registry ownership metadata is kept in a WeakMap, not stored account data.
`ensureAccountsLoaded` shares same-source pending reads, reuses owned empty/nonempty
lists and reloads changed/untracked registries. In-place metadata edits and array
replacement invalidate pending reconciliation/cache ownership. `getAccounts` remains
a data read and retains its original server/session across key loading. No storage
shape or credentials change; all groups remain eager. These checks do not provide
remote record concurrency control or cancel dispatched writes.

## Preference metadata during discovery (S08b)

Account reads now validate `CList.keys.SERVICE_TYPE_PREFERENCES` from their same KV
snapshot before decoding the remaining records. The reserved row is excluded even
if its extensions contain `type: 'Mastodon'`; invalid/future/duplicate/colliding
metadata propagates its error instead of becoming an unreadable account or getting
overwritten. Missing preferences alone mean default-enabled. Account records and
permissions are otherwise unchanged; disabled accounts remain in the full list.

A private source-scoped ready/failed/unknown cache supplies default/candidate loading
policy, not account credentials or public state. Explicit management loading does
not change policy; dispatch enforcement and controls remain S08c/d. See
[service preferences](service-preferences.md) for recovery and scope details.

## Discussions directory account discovery

The generic Discussions account schema and existing getDiscussionsUrl resolver
live in common js/services/discussions/discussions-account.js, independently of P2P presentation and
transport. The Chat group explicitly depends on it; no room request or PeerJS
connection occurs merely by registering this schema. Stored fields and permission
d are unchanged. Asynchronous ownership at Chat callers is separate planned work.

The Room directory display label maps to internal account type `Discussions`;
stored records and permission `d` remain unchanged. Find it under Accounts > Add
New Account > Room directory. Its URL configures directory discovery; the Live chat
category can include future text/voice/video services without implying Jitsi support.

The Room directory wire format uses application-specific `application` and `joinInfo`.
Current P2P listing recognizes only `p2p-chat` with a usable string `joinInfo.peerId`,
projecting it to private detached name/peerId entries. Other application records are
not rewritten or treated as P2P targets. Future Live chat adapters must define their
own create/join handling; directory recognition alone does not implement a provider.

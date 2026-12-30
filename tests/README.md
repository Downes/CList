# CList architecture regression tests

### Chat consent boundary (2026-12-21)

See [chat peer privacy audit](../docs/ai/chat-peer-privacy-audit.md). The revised
fixtures check local acceptance, no account identity/peer service disclosure,
no automatic relay, no late recipients, and configured-only legacy Collab
authentication; private PWS sharing remains unimplemented. Focused Node:
183 pass. Follow-up full sweep: **2,615 pass, zero failures/skips/cancellations**.
The initial 45 failures were 39 stale manifest/catalogue assertions, five missing
annotation-fixture utility/cascade failures, and one stale generated shell CSS.
Current manifest: 406 total, 165 common, 8 foundation, 256 all-account selected,
28 demand-only groups / 150 scripts. No loading policy or chat behavior changed
in the follow-up.
User-reported browser fixture verification (2026-12-21): 7/7 pages passed,
179 checks total: peer sessions 44, peer controls 15, chat messages 13,
content sharing 37, annotation context 21, Collab connection preparation
21, annotation draft 28. These are user-run browser fixtures, not a live
peer conversation or transport-metadata test. Live two-client consent and
direct-delivery verification remains pending.

## Unified Post destinations and PWS

`tests/publishing-view.test.cjs`, `tests/publishing-workflow.test.cjs` and
`tests/web-page-publishing.test.cjs` cover common account selection, PWS and
CListBin page ordering before limited posts, captured native representation,
on-demand adapter, link announcement and metadata failure with no duplicate
write. `tests/pws-setup.test.cjs` covers native `.txt` publication, byte and
media-type verification and rejection of cross-media overwrite. The runtime
limit regressions in `tests/social-publishing.test.cjs` preserve required links.
199 related Node checks passed (command in `docs/ai/testing.md`); hosted HTML
previously user-confirmed, combined PWS/Mastodon Post also confirmed by user
on 2026-12-21. Editor format and live Republish not separately reported.

## Windows desktop shortcuts and installer packaging

`.\tests\windows-shortcuts.test.ps1` uses actual Windows shortcut COM
objects in isolated scratch directories; it checks creation, target and
icon, preview, repetition and conflict protection. The separate
`tests/windows-installer.test.ps1` is CI-only: both installers are
installed silently on the disposable Windows Actions runner, checked
against the portable binaries and actual menu/desktop links, then
uninstalled. It does not launch CList or perform TLS setup.

## PWS account setup (C02b)

`node --test tests/pws-setup.test.cjs` - fifteen checks: signed setup with real crypto,
pre-dispatch durable intent, explicit same-ID 403 retry, lost result reconciliation,
third-party read without admin credential, reserved key/target/state guards,
scoped manifest, form action and import/migration conflict handling, and a
password-based account backup round trip with real encryption and recovered
DID signature verification under a different destination encryption key.
The Help backup link exercises the existing transfer workflow after on-demand
loading, with confirmation and duplicate-click protection.
The HTML publication tests check collection policy isolation, real signature,
conditional new/update, no automatic retry, and rejection of private or
unexpectedly nonempty collections. `tests/web-page-publishing.test.cjs`
checks explicit PWS selection, demand loading and republish.
`tests/password-confirmation.test.cjs` also checks that empty errors stay
hidden, actual errors appear, and the opt-in confirmation overlay preserves
both underlying account dialogs.
The form regression begins with setup functions genuinely absent and installs
them only when the demand loader runs (reproduces the reported ReferenceError
before the fix).
The broader 149-test run includes shared account, startup, transfer and admin
regressions. No real Space/user key or browser live test performed by agent.

## PWS dedicated identity (pre-integration)

`node --test tests/pws-identity.test.cjs` — six real-WebCrypto tests with fake KV
and signed-in account context: explicit setup, decrypt/recover/sign, independent
primary DID, concurrent add, wrong-key/corrupt/read errors, uncertain accepted
storage, stale session and revoked stored signer. No PWS network/actual KV writes.
The preparatory source is deliberately not yet included in the feature manifest.

## Independent Portable Web Spaces experiment

Outside the CList runtime and top-level test glob:
`node --test experiments/pws/pws-client.test.mjs` (six passing checks on 2026-12-18).
Tests cover base58/Ed25519 DID generation, loopback validation, independent
signature/digest verification, query signing, mocked CRUD/privacy/conflict flow
and no replay on uncertain writes. See [experiment instructions](../experiments/pws/README.md)
for the separate user live browser test (PASS14 confirmed on December 18, 2026)
and disposable server setup requirements. No full server conformance claimed.

Encrypted KV follow-up: `node --test experiments/pws/pws-client.test.mjs
experiments/pws/encrypted-kv.test.mjs` (11 passing on 2026-12-18). Five new tests
use actual CList crypto helpers, synthetic records and mocked HTTP; they check
key-to-resource mapping, encrypted envelope preservation, authentication tag
and wrong-key rejection, mismatched record IDs and no replay on uncertainty.
Separate live browser page `/experiments/pws/encrypted-kv.html`: user confirmed
14 encrypted KV checks on 2026-12-18. Not a production storage adapter.

Persistent identity: `node --test experiments/pws/persistent-identity.test.mjs`
(two passing 2026-12-19), actual crypto, mocked HTTP, serialized receipt recovery
and save-before-write failure. User live Chrome restart gate at
`/experiments/pws/persistent-identity.html`: user reported success on 2026-12-19
(exact PASS4 log not supplied).

Delegation: `node --test experiments/pws/delegation.test.mjs` (four checks;
17 combined pass). Independent proof verification, native-client reference
signature, header decompression and mocked delegation workflow. Initial live
delegated GET returned 404; proof context and timestamps corrected to match
reference. User confirmed PASS9 at `/experiments/pws/delegation.html` on
2026-12-19 after correction. Scope is one time-limited resource read grant,
not full zCap; actual expiry and revocation remain untested.

Portability: `node --test experiments/pws/portability.test.mjs` (two passing;
19 combined). Binary tar signature verification and mocked transfer between
two origins with real CList crypto. Separate live `/experiments/pws/portability.html`
PASS11 confirmed on 2026-12-19; no deletion of source.

Upstream PWS replication: user-confirmed 50/50 on 2026-12-19 with
`docker run --rm clist-pws-test:local pnpm exec vitest run test/replication-api.test.ts`.
Injected transport between isolated filesystem servers, not live network
replication. Postgres/mixed backend coverage excluded.

Local-first sync: `node --test experiments/pws/local-sync.test.mjs` (two passing;
21 combined). Mock IndexedDB store and HTTP, actual CList crypto, conditional
push/pull, conflicts and no repeat of uncertain writes. Real IndexedDB user gate
`/experiments/pws/local-sync.html`: PASS11 confirmed on 2026-12-19.

Content sharing: `node --test experiments/pws/content-sharing.test.mjs` (two
passing; 23 combined). Native byte signing and mocked public read, private
draft read/write grant and revocation. User live gate
`/experiments/pws/content-sharing.html`: PASS13 confirmed on 2026-12-19.

PWS administration: `node --test deploy/pws/admin.test.mjs tests/admin-settings.test.cjs`
13 passing; SQLite persistence, mocked KVStore verification, default-closed
provisioning, CList admin UI regression/issuer binding. Image integration test
(`deploy/pws/integration.test.mjs`) 1/1 passed in VPS network-none Docker,
2026-12-19; KVStore verification mocked.

Hosted publication: `node --test experiments/pws/hosted-publishing.test.mjs`
(two passing; 25 combined). Mock HTTP/receipt, fixed HTTPS origin, isolated
test DID and admin token only on provisioning. Live user PASS7 confirmed
2026-12-19.

## ORCID phase closing checkpoint — 2026-12-16

User confirmed account fixture PASS17, saved creator preference, no Post repetition
and correct HTML attribution. Previous user checks cover sign-in/iD fill/save/public
profile, DID alias (fixture16 + live document), HTML attribution (fixture15 + DID
priority/existing credits) and offline opening after local hosts setup. Phase closed;
broader OIDC, hosted admin instance-setting UI and further formats remain roadmap.

Combined regression:209 Node tests passed across ORCID, DID, account/session,
standalone/collection publication, shared views/workflows, loading and generated
runtime config.27 Python launcher tests passed;6 LocalRSS Python tests passed.
Logs:outputs/orcid-close-node.txt,outputs/orcid-close-launcher-python.txt,
outputs/orcid-close-localrss-python.txt. No additional agent browser/public writes.
No full-suite or native macOS/Linux validation claim.

Both local Windows executables rebuilt from final working tree. Each frozen
--check-local-hostname returned0; CList-LocalRSS.exe --check-localrss returned0.
Archive checks confirmed saved includeCreator preference, absence of Post chooser,
creator preference controller, public defaults, redirect adapter, persistent DID link
and PUT/PATCH routes. These are packaging/dependency checks, not clean-install GUI
or all-feature live checks. Windows CI now calls build-windows.ps1 instead of a
duplicate older inline command missing defaults.js; hosted CI job not run here.
Generated outputs ignored by Git (includes logs and machine-local TLS diagnostics).
No commit, push, public release upload or macOS/Linux rebuild performed.


## ORCID creator preference moved to account OI07a — 2026-12-16

User confirmed prior attribution fixture PASS15 and additive DID/ORCID/credits,
then required choice inside ORCID dialog rather than Post. Added includeCreator
boolean checkbox to normal ORCID add/edit schema, default false, persisted through
shared encrypted Save. Generic schema checkbox support uses existing styles and
reads checked booleans. ORCID normalizer rejects enabled preference without valid iD.
Removed Post checkbox/dropdown/identity arguments. HTML publication captures enabled
account/source/session before awaits; non-HTML skips preference. Multiple enabled
ORCID accounts fail visibly instead of silent selection. Existing published credits,
original DID pairing and independent public DID flag remain unchanged.

155 focused Node tests passed:
`node --test tests/orcid-webpage.test.cjs tests/web-page-workflow.test.cjs tests/web-page-publishing.test.cjs tests/publishing-view.test.cjs tests/publishing-controller.test.cjs tests/account-panel.test.cjs tests/account-state.test.cjs tests/account-reauthorization.test.cjs tests/account-readiness.test.cjs tests/collection-entry-publishing.test.cjs tests/collection-publishing.test.cjs tests/publishing-workflow.test.cjs tests/js-organization.test.cjs`
Includes actual account boolean save/edit/default, existing visibility independence,
no Post choice, false/missing preference, revocation/stale source before write,
non-HTML skip, ambiguity, original attribution and existing account/publish safeguards.
No agent public writes/browser tests. No new feature groups/scripts or KV keys.

User fixture: https://localhost.mooc.ca:51888/tests/orcid-account-setup.browser.html?v=2026-12-16.9
Expected PASS17. Then reload CList, Accounts → edit ORCID → enable creator checkbox
and Save. Post should have no ORCID controls. To Web Page on HTML should include
same additive DID/ORCID block automatically. Disable/save and new HTML should add
no block; do not expect removal from previously credited source/republished pages.
Current source available after reload; release executable refresh pending validation.


## Optional ORCID creator metadata OI07 — 2026-12-16

User confirmed ORCID DID fixture PASS16, link visible and ORCID in alsoKnownAs.
User chose standalone HTML To Web Page first, explicitly requiring additive ORCID
and DID priority. Implemented unchecked chooser near To Web Page, captured original
account/session, thin-schema canonical validation, additive JSON-LD and original
creator DID/ORCID tracking. Other credits/content and authorDid retained. Republish
keeps original pair rather than linking old ORCID to a new publisher. Non-HTML opt-in
rejected before write; existing receipts/no automatic retry retained. No eager code,
new feature groups or libraries; social/blog/native/collection paths unchanged.

95 focused Node tests passed:
`node --test tests/orcid-webpage.test.cjs tests/web-page-workflow.test.cjs tests/web-page-publishing.test.cjs tests/publishing-view.test.cjs tests/publishing-controller.test.cjs tests/collection-entry-publishing.test.cjs tests/collection-publishing.test.cjs tests/publishing-workflow.test.cjs tests/js-organization.test.cjs`
Coverage: actual serializer/workflow, existing-credit preservation, primary DID,
ORCID addition, JSON script escaping, selected account/session expiry, source capture,
original pairing on republish, default-off UI, detached controls, non-HTML rejection,
metadata failure receipt/no retry, unchanged collection/ordinary publishing tests.
No agent public writes/browser tests; all transport/storage simulated.

User fixture: https://localhost.mooc.ca:51888/tests/orcid-webpage.browser.html?v=2026-12-16.8
Expected PASS15. Live: HTML draft → Post → Include my ORCID as a creator → To Web
Page; View Source of result, find data-clist-creator. Creator @id should remain DID;
sameAs should contain ORCID; existing credits unchanged. Unchecked adds no new block.
Republish retains original pair. Source editor remains unchanged. Windows executables
need a release rebuild after this frontend slice is validated; public downloads unchanged.


## Persistent DID inspection link — 2026-12-16

User could not find View DID document after update feedback. Link was inside
#did-status, which write/result/error views replace. Added separate persistent
#did-document-links control and shared view renderer. Published read supplies it;
accepted account update also supplies the captured original document URL, including
when initial read was cancelled. Missing/local identity clears it. No public writes
or account/metadata changes by this fix. Source server needs browser reload only.

25 focused Node tests passed:
`node --test tests/did-identity.test.cjs tests/did-update.test.cjs tests/orcid-did.test.cjs tests/management-demand.test.cjs tests/js-organization.test.cjs`.
Regressions cover result/error survival, missing/local clearing and successful update
before initial identity rendering. No agent browser or live DID write. Manual check:
reload local CList, Me → Identity; View DID document is below the DID status and
remains after Update DID success/error. Inspect public ORCID URL there. Frontend
cache versions2026-12-16.7; existing packaged executables need release refresh.


## Desktop PUT/PATCH dispatch fix — 2026-12-16

User confirmed ORCID DID fixture PASS16 but live Update DID returned HTTP501.
Reproduced with real disposable loopback upstream: launcher lacked do_PUT and
rejected requests before forwarding. Shared proxy route now registers PUT/PATCH/
DELETE/OPTIONS; existing transports forward original method/body/auth. Non-proxy
static paths still404; no automatic write retries or live DID publication by agent.

27 Python launcher tests pass (four new real HTTP proxy cases plus prior23): DID
PUT forwards once with original body/auth; generic PATCH; upstream409 preserved
without retry; PUT cannot modify static files.13 focused Node tests pass across
runtime proxy generation, ORCID DID fixture and actual DID controls/workflows.
Commands: `python -m unittest discover -s tests -p 'launcher_*test.py' -v` and
`node --test tests/launcher-runtime-config.test.cjs tests/orcid-did.test.cjs tests/did-update.test.cjs`.
Local source launcher restarted to apply method dispatch. User must reload/open
Identity, refresh account choices if needed, and explicitly Update DID again.
Verify canonical ORCID URI in alsoKnownAs; no agent live write. Browser/live retry
pending. Windows release rebuild follows source fix; public downloads unchanged.


## ORCID opt-in DID alias OI06 — 2026-12-16

User confirmed live ORCID sign-in returned iD, saved account and public profile.
User also confirmed CList opens offline after hosts mapping. These are user/manual
observations, separate from fixtures/automated tests.

Implemented optional ORCID public checkbox and existing Public Accounts/Update DID
path. Service-owned accountHooks.didAlias canonicalizes/checksums the iD; shared
identity read/update code snapshots alias handlers, saves existing public flags,
adds/removes selected alsoKnownAs URL and retains unrelated metadata. Only thin
orcid-account group loads when records contain ORCID; no OpenID/dashboard startup
or extra manifest groups/scripts. Invalid iDs warn/skip, source/session guards and
existing update receipts/recovery retained. No automatic DID or publishing writes.

76 focused Node tests pass. Command:
`node --test tests/orcid-did.test.cjs tests/did-update.test.cjs tests/did-identity.test.cjs tests/orcid-openid.test.cjs tests/orcid-association.test.cjs tests/account-panel.test.cjs tests/account-state.test.cjs tests/oauth-callback.test.cjs tests/management-demand.test.cjs tests/js-organization.test.cjs`
Includes actual checkbox/controller add/remove and shared workflow fixture, private
field exclusion, malformed iD/session rejection, preserved extensions/other aliases,
configured-only thin loading and unchanged startup inventory. All publication/storage
transport simulated; no agent public writes or browser runs.

User fixture: https://localhost.mooc.ca:51888/tests/orcid-did.browser.html?v=2026-12-16.6
Expected PASS:16 checks. Normal live: Me → Identity → Public Accounts lists saved
ORCID; choose it then Update DID; View DID document contains canonical ORCID URI
in alsoKnownAs. Uncheck/update removes that URI and preserves other links. Saving
an ORCID account alone must not publish. Requires existing hosted DID; local-only
mode has no public DID. Old URL cleanup after account deletion/iD change is not
provided: uncheck/update before changing/deleting. Current Windows binaries predate
this frontend slice; source local test server serves it now. Release rebuild pending.


## ORCID registered redirect.html — 2026-12-16

User's registered URI ends /redirect.html; previous request used /callback.html
and ORCID rejected it. ORCID authorization URL/form instructions now use exact
origin + /redirect.html. That existing kvstore redirect page conditionally imports
the same ORCID signed-fragment adapter, then returns without kvstore cookie writes.
Existing query-based kvstore login unchanged; older callback.html adapter branch
remains compatible. Other services still use their existing callback.html paths.
No secret/token persistence, new feature groups or startup scripts.

62 focused Node tests pass, including executed redirect-page branch tests (ORCID
success/error import routing, failed import cleanup/feedback, kvstore query login
preservation), existing crypto/claims/source/state and account/callback/loading tests.
Command: `node --test tests/orcid-redirect.test.cjs tests/account-panel.test.cjs tests/orcid-openid.test.cjs tests/orcid-association.test.cjs tests/account-state.test.cjs tests/oauth-callback.test.cjs tests/management-demand.test.cjs tests/js-organization.test.cjs`
User retry: reload https://localhost.mooc.ca:51888/, reopen ORCID form, Sign in.
Expected request redirect_uri=https://localhost.mooc.ca:51888/redirect.html and
popup returns verified iD for explicit account Save. Actual provider return still
requires user confirmation. No agent browser tests. Account/OpenID/redirect adapter
cache versions2026-12-16.5. Both local Windows builds refreshed; archive checks
confirm redirect adapter and matching form instructions; packaged hostname and
LocalRSS checks passed. Public downloads not replaced. Browser crypto fixture URL:
https://localhost.mooc.ca:51888/tests/orcid-openid.browser.html?v=2026-12-16.5 (PASS25).


## One-time offline hostname setup — 2026-12-16

launcher.py --setup-local-hostname / packaged equivalent invokes desktop_hosts.py.
Explicit setup elevates only fixed setup worker, exits before cert/server startup;
normal startup unchanged. --check-local-hostname is read-only. Fixed hostname/IP,
original-byte/ACL/inode preservation, exclusive backup, lock, idempotent skip,
conflict rejection and failed-append rollback. No DNS server/firewall/network-adapter
settings are changed. Windows refreshes resolver cache; other platforms use OS lookup.

23 Python launcher tests passed (10 hosts operations/elevation/branch tests plus
read-only check and prior12 TLS/server tests). 3 generated-runtime Node tests passed.
Commands: `python -m unittest discover -s tests -p 'launcher_*test.py' -v` and
`node --test tests/launcher-runtime-config.test.cjs`. Hosts mutation tests use files
under outputs only. Windows actual setup explicitly authorized by user; original
hosts backup retained beside system hosts. Mapping verified present; cache-only A
lookup returned127.0.0.1 and local HTTPS responds. This is not a full disconnected
browser/application test. macOS/Linux elevation UI remains native-platform pending.
Both Windows executables rebuilt; each frozen --check-local-hostname exited0,
and frozen LocalRSS dependency check passed. Public downloads not replaced.
No agent browser tests or changes to network connectivity. User offline test: with
local launcher running, disconnect external networking and load
https://localhost.mooc.ca:51888/; test supported local mode/editors. ORCID needs internet.


## Desktop alternate-origin login fix — 2026-12-16

User live Firefox report: localhost.mooc.ca page sent login to localhost/kvstore-api,
causing CORS failure despite200 response. Runtime config now derives both kvstore
proxy and generic proxyBase from window.location.origin instead of startup BASE_URL;
native fetch is bound to Window. Remote configured kvstore destination is unchanged.
Existing Cache-Control:no-store retained. No CORS allowlist expansion.

Tests: 12 Python launcher tests passed; 3 Node generated-runtime tests passed.
Command: `node --test tests/launcher-runtime-config.test.cjs`
Python command: `python -m unittest discover -s tests -p 'launcher_*test.py' -v`
Node executes actual generated launcher JS against localhost, localhost.mooc.ca and
alternate port, checking login/refresh destination, upstream header, body/method,
Window binding and unrelated ORCID requests. Requests are simulated, no credentials.
Live source launcher restarted --host localhost.mooc.ca; HTTPS runtime-config GETs
returned200/no-store at both names and contained origin-relative proxy code. Both Windows executables rebuilt with this and the Firefox timer fix; packaged
LocalRSS dependency check passed. Actual user login/ORCID confirmation remains
pending. No agent browser tests.

User: reload https://localhost.mooc.ca:51888/ and retry ordinary CList login, then
ORCID. Do not change the remote account server to work around this local URL bug.


## ORCID Firefox popup startup fix — 2026-12-16

User's live console identified setTimeout called with a dependency-object receiver
instead of Window. ORCID account adapter now wraps Window timer/interval/clear/fetch
calls; public-profile adapter wraps its interval/clear/fetch calls as well. No
loading groups or account data changes. Cache versions advanced to2026-12-16.4.
59 focused Node tests pass, including account-form regression with strict Window
receiver checks for all four timer functions and fetch. Earlier popup transport
mocks did not enforce browser receivers. Actual Firefox confirmation is pending.
Command: `node --test tests/account-panel.test.cjs tests/orcid-openid.test.cjs tests/orcid-association.test.cjs tests/account-state.test.cjs tests/oauth-callback.test.cjs tests/management-demand.test.cjs tests/js-organization.test.cjs`
User retry: reload https://localhost.mooc.ca:51888/ (reported failure stack used
localhost, which is a different callback origin), open ORCID account form, Sign in.
Expected popup remains open for ORCID sign-in; successful return fills iD, then
ordinary Save persists. No agent browser runs. Existing packaged builds predate
this source fix and need refresh for release after validation.


## ORCID public client autofill — 2026-12-16

Configured user-supplied public ID APP-NUH7R6B99S9SWU27 for standard CList/local
hostnames in defaults.js; optional config.orcidClientId overrides it. Unknown
hosts get no standard ID; saved nonempty account choices preserved. No new scripts,
requests or loading groups. Per-domain admin UI/persistence remains roadmap work.

58 focused Node tests passed (same ORCID/account/callback/loading command as below).
Includes domain/override/explicit-empty behavior and real existing-account form.
Browser fixture: https://localhost.mooc.ca:51888/tests/orcid-account-setup.browser.html?v=2026-12-16.3
Expected PASS14. User confirmed prior account11/profile12 only; current browser
confirmation pending. Live sign-in requires provider registration of full callback.


## Windows desktop rebuild — 2026-12-16

Rebuilt local dist/CList.exe and dist/CList-LocalRSS.exe from current working tree.
Standard build used build-windows.ps1; LocalRSS variant used the same PyInstaller
asset/collection flags with the existing E: build environment after preflight.
Packaged CList-LocalRSS.exe --check-localrss exited0. Six localrss_* Python tests
passed. Archive inspection confirmed both launchers include certificate_covers,
desktop_base_url, defaults.js, shared callback and ORCID OpenID/callback modules.
These archive/dependency checks are not a clean-install GUI/TLS or live ORCID test.
No macOS/Linux rebuild or public GitHub release upload was performed. Existing
source-launch environment's missing aiohttp is separate from the checked bundle.


## Desktop hostname certificates — 2026-12-16

All new Windows/macOS certificates cover localhost, localhost.mooc.ca and loopback
IPs. Existing missing-SAN/expiring/mismatched pairs trigger staged regeneration;
keep previous files, rollback replacement failure, retain usable localhost pair
if upgrade unavailable. Linux manual instructions updated. --host localhost.mooc.ca
selects ORCID origin; default localhost preserved. Invalid/missing ORCID certificate
fails clearly without HTTP downgrade. Socket stays bound127.0.0.1.

Command: `python -m unittest discover -s tests -p 'launcher_*test.py' -v`
Result: 12 Python tests passed: existing real loopback concurrency/gzip checks plus
mocked provisioning, legacy reuse/upgrade, generation failure, rollback, names/
expiry/key-pair loading, host allowlist and HTTPS downgrade rejection. Trust store
installation and frozen executable certificate decoding still need packaged-platform
verification. No browser tests run by agent. Earlier manual certificate restart
verified HTTP200 over trusted HTTPS at both hostnames; separate from upgrade tests.

Manual release checks: fresh Windows/macOS install generates matching SANs; upgrade
an older localhost-only install; confirm existing localhost storage remains available;
launch --host localhost.mooc.ca and test ORCID's registered callback. Linux manual
TLS instructions should produce the same SANs. Do not test with personal cert
replacement unless authorized. Build new downloads before claiming released support.


## ORCID identity-only OpenID — 2026-12-16

Supersedes the no-OpenID decision below. Direct signed id_token/openid popup flow,
shared callback, existing generic account form/save. No secrets/proxy/access token.
Separate one-script demand group; callback-only adapter. Core8/guest165/account253
unchanged;total392/demand25 groups139 scripts. Prior static user PASS11/PASS12 noted.

Automated: 56 Node tests passed, covering real RSA signatures, claims/tampering,
wrong popup/origin/state, duplicate response, expiry/denial/blocked popup/timeout,
original account/session/form ownership, encrypted save, existing callbacks/loading.
Transport and popup effects simulated; not a live ORCID sign-in test.
Command: `node --test tests/orcid-openid.test.cjs tests/orcid-association.test.cjs tests/account-panel.test.cjs tests/account-state.test.cjs tests/oauth-callback.test.cjs tests/management-demand.test.cjs tests/js-organization.test.cjs`

User fixtures:
- https://localhost:51888/tests/orcid-account-setup.browser.html?v=2026-12-16.2 — expected PASS13.
- https://localhost:51888/tests/orcid-openid.browser.html?v=2026-12-16.2 — expected PASS25 (real WebCrypto, simulated keys/popup).

Normal/live: ORCID account form displays client ID and exact callback; Sign in or
Register/connect fills iD after successful provider return, then explicit Save
persists it. Changed session/form/input rejects late results. Public-profile/manual
entry and other service callbacks still work. Live test requires registered client
and callback; localhost port acceptance remains unverified. Agent browser tests not run.


## ORCID static accounts — 2026-12-16

Current direction supersedes earlier OAuth/helper/client-ID entries below. ORCID
uses normal encrypted accounts with orcidId only, direct anonymous public reads,
ORCID-hosted registration/edit popup and JSON/BibTeX/Markdown exports. No ORCID
callback, token verification or private association writes remain.

Automated result: 52 Node tests passed, including stale response/popup and normal account/callback/loading checks. User/browser checks pending.

Run: `node --test tests/orcid-association.test.cjs tests/account-panel.test.cjs tests/account-form.test.cjs tests/account-state.test.cjs tests/oauth-callback.test.cjs tests/management-demand.test.cjs tests/js-organization.test.cjs`

User browser fixtures (simulated data/storage):
- https://localhost:51888/tests/orcid-account-setup.browser.html?v=2026-12-16.1 — PASS: 11 checks.
- https://localhost:51888/tests/orcid-association.browser.html?v=2026-12-16.1 — PASS: 12 checks.

Normal checks: Add Account ORCID accepts iD/profile URL without developer settings;
Me → Identity → ORCID reads profile; register/edit popup opens ORCID; closing editor
refreshes; exports download; changing accounts/session cannot display old results.
Existing Accounts and other services' callbacks still work. No agent browser tests.
Live HTTP probe: public record GET with Accept JSON/localhost Origin returned200,
Access-Control-Allow-Origin:* without credentials; not proof of live popup/UI behavior.


## ORCID local account creation O03d - 2026-12-15

Previous user workflow fixture PASS:57 recorded. User found actual account picker
omitted ORCID despite schema/catalogue registration. Added picker entry. Generic
account-panel options support initialType/caller guard/save+cancel continuations;
ORCID setup reuses these to open its form directly and return to connection screen.
Writes and refresh failures stay distinct;no automatic account creation/write retry.

71 targeted Node tests pass. Log:outputs/orcid-local-account-fix-node.txt.
New shared browser fixture uses actual account picker/form/save with mocked crypto,
storage and feedback,not mocked navigation alone. No live provider/account writes.
https://localhost:51888/tests/orcid-account-setup.browser.html?v=2026-12-15.13
Expected PASS:11 checks. Normal CList:Add New Account contains ORCID;Open account
settings enters its form;Save with actual public client ID returns to ORCID after
successful account refresh. Existing account edit/save behavior retained. No new
startup groups/scripts. Agent browser tests not run;user confirmation pending.


## ORCID user workflow O03c - 2026-12-15

User confirmed previous fixture PASS:34. Updated panel offers Connect existing ORCID
or Create new ORCID when disconnected; verified return requires Connect confirmation.
Connected state shows only the iD/Disconnect. Result feedback and cancellation are
explicit. Existing configured instance skips setup;missing configuration opens the
existing Accounts path only when needed. Uncertain writes/removals are checked,not
replayed. Instance/session/account guards and on-demand loading retained.

42 focused Node tests pass (ORCID/account-form/OAuth-callback/readiness/management/
demand/inventory). Log:outputs/orcid-user-workflow-node.txt. No new live ORCID tests
or agent browser runs. Existing cryptographic/live-configuration limits remain.
User fixture:https://localhost:51888/tests/orcid-association.browser.html?v=2026-12-15.12
Expected PASS:controls,confirmation,cancel,disconnect,setup only when needed and
independent instances,plus real browser crypto with local keys/simulated transport.
Normal checks:Me > Identity > ORCID shows appropriate starting/connected state;
account settings open only on missing configuration. Live auth remains conditional
on registered public client ID/current callback. Guide:docs/orcid.md.


## ORCID saved account configuration/shared callback - 2026-12-15

Current O03b supersedes global client config and dedicated orcid-callback.html.
ORCID account uses generic encrypted account form/save/read and stores public
clientId only. Form shows actual location.origin + /callback.html,including port.
Shared callback.html conditionally loads ORCID signed-fragment adapter; Mastodon/
WordPress query callback branches preserved. No server secret/proxy exchange.

Separate one-script account-aware schema group loads only for configured/selected
ORCID accounts. Four-script authentication group remains on demand. Guest165 scripts
unchanged;all-account253/manifest391 include one extra schema file. Fixed production
inventory/profile assertions updated; no startup selection expectations weakened.

522 related Node tests pass (accounts/catalog/OAuth/identity/loading);25 final focused
checks pass after captured account-save refinement. Logs:outputs/orcid-account-
callback-node.txt and outputs/orcid-account-callback-final-node.txt. No agent browser
or real ORCID sign-in/registration. Localhost/variable-port acceptance remains a
provider test,not established by ORCID signing-key HTTP/CORS success.

Fixture:https://localhost:51888/tests/orcid-association.browser.html?v=2026-12-15.11
Expected PASS:34 checks. Normal CList:Accounts > Add Account > ORCID shows public
client ID and correct current callback; Save/Edit uses normal account storage; Me >
Identity > ORCID lists saved configuration. Existing account/OAuth controls work.
Live local auth requires callback accepted by ORCID; hosted testing requires deployed
updated assets. Setup guide:docs/orcid.md. User confirmation pending.


## ORCID direct browser identity - current direction2026-12-15

Supersedes earlier ORCID helper/proxyp/launcher-secret entries below. All experimental
ORCID secret/exchange code removed from launcher.py and shared OAuthStrategies;
launcher and shared strategies match their pre-ORCID behavior. Server-only test file
removed. No proxyp source changes/deployment. Four-script on-demand ORCID group
requires identity only,not oauth-shared. No startup closure changes.

Direct response_type=id_token,scope=openid,state+nonce; browser WebCrypto RS256
signature checks against fixed ORCID JWKS plus issuer/audience/nonce/time/subject.
ID token not persisted; only private reviewed association stored. Create an ORCID
uses show_login=false. Registration is documented,not live-account tested.

54 focused Node tests pass; separately3 Python launcher tests pass. Real RSA crypto
with disposable local keys and mocked key endpoint; no live OAuth session/registration.
ORCID public JWKS HTTP probe with localhost Origin returned200 and matching CORS.
Logs:outputs/orcid-direct-browser-node.txt and outputs/orcid-direct-browser-python.txt.
No agent browser tests. Public ORCID client ID/callback registration still required.
No secret,proxy or server deployment required for this scope.

User fixture:https://localhost:51888/tests/orcid-association.browser.html?v=2026-12-15.10
Expected PASS for controls/private storage and actual browser WebCrypto. Normal
Me/identity/ORCID tools still open; absent public client ID produces setup feedback.
This fixture makes no live ORCID/account requests or writes. Browser confirmation
pending; live sign-in/registration remains separate after public configuration.
Commands:node --test tests/orcid-association.test.cjs tests/oauth-account.test.cjs tests/oauth-callback.test.cjs tests/oauth-readiness.test.cjs tests/oauth-reauthorization.test.cjs tests/management-demand.test.cjs tests/js-organization.test.cjs
python -m unittest discover -s tests -p 'launcher_*test.py' -v


## ORCID exchange simplified - 2026-12-15

User directs reuse of proxyp and desktop launcher. No standalone helper/start/
complete/ticket service remains. Browser uses shared OAuthStrategies.exchangeCode;
ORCID group explicitly requires oauth-shared. Code-only callback retains source,
origin,state and captured session/panel checks. Nothing new loads at startup.

Desktop /oauth/token injects CLIST_ORCID_CLIENT_ID/CLIST_ORCID_CLIENT_SECRET from
its own environment,fixes upstream,checks local origin/Host/callback,refuses redirects
and filters provider tokens. Public runtime config exposes only client ID/route.
Existing generic OAuth path remains tested. No credentials configured/live exchange.

51 focused Node tests pass (ORCID/shared OAuth/management/inventory); separately
8 Python launcher tests pass with actual loopback HTTP and mocked ORCID upstream.
Logs:outputs/orcid-simplified-node.txt and outputs/orcid-launcher-python.txt.
Browser/live ORCID checks remain user/server pending. Scope is not full regression.
User fixture:https://localhost:51888/tests/orcid-association.browser.html?v=2026-12-15.9
Expected PASS; existing private-association controls tested with simulated services.
Normal Me/identity/ORCID and existing OAuth controls should still open. No live
sign-in expected until operator credentials/callback registration are configured.

Node:node --test tests/orcid-association.test.cjs tests/oauth-account.test.cjs tests/oauth-callback.test.cjs tests/oauth-readiness.test.cjs tests/oauth-reauthorization.test.cjs tests/management-demand.test.cjs tests/js-organization.test.cjs
Python:python -m unittest discover -s tests -p 'launcher_*test.py' -v


## ORCID private association first slice - 2026-12-15

Four-script on-demand ORCID group opens from identity/DID panel; separate static
callback script. Existing guest/common/foundation closures stay unchanged. Total
manifest inventory rises386->390; demand groups23->24/scripts134->138. Updated
inventory assertions retain exact unchanged startup selection checks.

375 related Node tests pass (loading/enablement/demand/identity/ORCID); final small
controller adjustment followed by17 focused ORCID/identity/inventory tests pass.
Logs:outputs/orcid-first-slice-node.txt and outputs/orcid-final-focused-node.txt.
No browser/live ORCID test by agent. Helper service/credentials not yet configured;
no public DID or publication metadata writes implemented in this slice.

User fixture:https://localhost:51888/tests/orcid-association.browser.html?v=2026-12-15.8
Expected PASS; simulated auth/encryption/storage. Normal CList:Me > identity/DID >
ORCID opens,Connect gives clear unavailable/configuration message; existing identity
and account tools still open. No real ORCID account creation expected yet.
Command:node --test tests/orcid-association.test.cjs tests/did-identity.test.cjs tests/js-organization.test.cjs
Helper handoff:docs/ai/orcid-helper-implementation-request.md. Scope/progress map:
docs/ai/orcid-association-scope.md. Browser confirmation pending.


## LP03 launcher compatibility - 2026-12-15

Operator-proposed per-job container/queue design accepted; server implementation and
isolation tests remain pending. CList now displays a busy/unavailable message for503
without retrying automatically.21 focused Node tests pass across latex-controls,
latex-shared-reader and js-organization. Log:outputs/lp03-launcher-client-node.txt.
Affected mocked browser fixture:https://localhost:51888/tests/latex-controls.browser.html?v=2026-12-15.7
Expected PASS; includes overload feedback, released controls and no automatic retry.
No browser/live compiler tests run by agent. No public compile request change.


## LP02b/LP04 reusable project controls — 2026-12-15

184 focused Node tests pass (LaTeX, Slides, shared modules and script inventory).
Real Yjs exercises project round trips, concurrent edits, retained removal, validation,
main replacement, local selection, read-only mutations and late binding cleanup.
Slides embedded build passes; browser and live-server evidence remain pending.
No production multi-file activation, PDF compile or save/export migration yet.

Browser fixture: https://localhost:51888/tests/latex-project-editor.browser.html?v=2026-12-15.6
Expected PASS:5 checks, then try typing and file controls. Local CodeMirror/Yjs only.
Slides: https://localhost:51888/tests/slides-multiple-selection.browser.html?v=2026-12-15.6
and https://localhost:51888/tests/slides-views.browser.html?v=2026-12-15.6.
Normal Slides should retain selection, reorder, duplicate, delete and undo behavior.
No agent browser run. These are scoped checks, not full application regression.
Command: node --test tests/latex-*.test.cjs tests/slides-*.test.cjs tests/collaborative-part-selection.test.cjs tests/keyed-part-list.test.cjs tests/js-organization.test.cjs
(PowerShell: pass an expanded file list.) Log: outputs/lp02b-project-model-node.txt.


## LP02a shared collaborative-part selection extraction

First reusable ES module:js/editors/shared/collaborative-part-selection.js. Slides
uses it through existing controller wrappers;no document/schema/mutation changes.
122 focused Node tests across27 files pass;embedded Slides build passes. No browser
agent/live-service checks. This is not full regression or completed LaTeX projects.
User fixture:https://localhost:51888/tests/slides-multiple-selection.browser.html?v=2026-12-15.5
Expected PASS:Shared part selection plus Ctrl/Cmd/range/keyboard selection,batch
move/duplicate/delete,one-step undo/redo and group drag. Normal Slides opens and
selection/reorder/duplicate/delete/undo work. User confirmation pending.
Focused commands:node --test tests/collaborative-part-selection.test.cjs tests/slides-views.test.cjs tests/slides-menu.test.cjs tests/slides-io.test.cjs tests/js-organization.test.cjs
Build:npm run build:embed (slides/clist-slides-poc). No new startup group/eager script.
API/ownership/module delivery:[Common collaborative editor functions](../docs/collaborative-editor-functions.md).


## Startup efficiency phase closed locally — 2026-12-15

User directed closure rather than further optimization. Closing Node regression:
2435/2435 tests across293 files pass,zero failures/skips/cancellations;separate Python
launcher3/3 pass. Logs:outputs/startup-phase-close-node.txt and
outputs/startup-phase-close-python.txt. Two stale fixture corrections only;no runtime
changes during close. Existing user browser/normal confirmations through FS46 remain
accepted;no agent browser runs or repeated human fixture set required.

Current status/report:[Phase close](../docs/ai/startup-phase-close-2026-12-15.md).
Website mounting/deployment and production compression verification remain separate;
actual phone/5G testing follows website availability. Further optimization/service
rollout paused until phone evidence. Deferred Load blank is a separate functional
follow-up. No commit/push/deployment in this close.


## FS45 complete; FS46 scoped Bluesky reader — 2026-12-15

User confirms all requested Mastodon normal checks; FS45 complete (PASS:42 and
successful bypass observation already recorded). OpenChart future support added to
docs/roadmap.md with user-supplied https://openchart.steamfield.io/ link; no chart
implementation/dependency/account type/category added.

FS46 audit:Bluesky initialization authenticates captured account through existing
createBlueskyAccountSession and immediately loads its selected timeline. Translation
normalization and shared navigation are prerequisites; bluesky group now explicitly
requires navigation/translation-entry (already positioned before service groups).
Catalog readerGroup opt-in now includes Bluesky, reusing existing generic dispatcher
and partial group loader. No new readiness functions, service-specific script loading,
account-record changes or transport/session/publishing behavior. Unauthorized/stale/
disabled reads retain existing guards. Other unaudited readers retain full fallback.

91 focused Node tests/10 files pass, outputs/fs46-node.txt. Shared startup/session/
reader fixture tests both catalog opt-ins initializing during stalled unrelated code;
production Bluesky closure includes navigation/translation, excludes Mastodon/editor
implementations. Existing actual Bluesky reader and publishing-account code tested
with mocked APIs, source inventory/profile ordering, Mastodon and catalog/controller/
startup regressions pass. No full suite, agent browser or live-service tests. Unlike
Mastodon, Bluesky initialization includes initial feed loading; do not compare their
initialization durations as equivalent tasks. No measured performance claim yet.

User fixture:https://localhost:51888/tests/reader-readiness.browser.html?v=2026-12-15.4
Expected PASS:46 checks. Normal CList:Bluesky opening/timeline,another feed or
notifications,pagination if available,account editing,editors/Refs;Mastodon remains
functional. Timing (optional until normal checks pass):same-tab logged-in observer,
Regular3G/Disable Cache,Read->Bluesky promptly when accounts appear:
https://localhost:51888/tests/account-reader-baseline.browser.html?v=2026-12-15.4
Expect startupScriptVersion2026-12-15.4. Stop/Copy after reading opens; report normal
reading separately. Browser/manual/timing confirmation pending. No commit/push/deploy.


## FS44 confirmed; FS45 scoped Mastodon reader pilot — 2026-12-15

User confirms FS44 PASS:6 and Mastodon opening/Following/another feed/editors/Refs.
FS44 complete. FS45 enables only Mastodon through trusted service-catalog readerGroup
metadata (mastodon-core). Optional descriptor annotation/data contract updated;
account record shapes unchanged. Generic switchReaderAccount resolves catalog group
only after sessionLifecycle ready, via existing ensureGroups([id],current,{partial:true}).
Unaudited/restoring/legacy paths retain full readiness. No service-type switch branch
or service-specific loader. Catalog metadata never sourced from stored account data.

Existing account/session/selection/request/service-access guards remain; setup and
publication readiness unchanged. Mastodon core includes its adapter, transport,
views, actions and reader plus explicit dependencies repaired in FS44. Background
continues normally; a currently downloading script can still hold the shared loader
until a boundary. Other reader types still await full runtime. No speed guarantee.

76 focused Node tests/10 files pass, outputs/fs45-node.txt. Actual shared startup/
session/reader fixture initializes an opted-in captured Mastodon handler while unrelated
runtime is held; views/service I/O mocked. Tests cover restored vs restoring scope,
forged account readerGroup ignored, stale/disabled reader selection, actual Mastodon
controller/transport actions (mock APIs), catalog, production closures and startup/menu
regressions. This is not a fully isolated real-DOM/live Mastodon service proof.

User fixture:https://localhost:51888/tests/reader-readiness.browser.html?v=2026-12-15.3
Expected PASS:42 checks. Normal signed-in CList:Mastodon account opening,Following,
another feed/pagination,account editing,editors/Refs. Check a non-Mastodon reader if
available. For timing, same-tab logged-in observer with Regular3G/Disable Cache:
https://localhost:51888/tests/account-reader-baseline.browser.html?v=2026-12-15.3
Try Read->Mastodon as soon as account controls appear,before full tools finish;
wait for initialization,Stop/Copy. Expected startupScriptVersion2026-12-15.3. Report
initialization outcome separately from subsequent feed reading. Browser/live/timing
confirmation pending; no commit/push/deployment.


## FS44 — Mastodon prerequisite audit before scoped reader activation

2026-12-15: audit found Mastodon reader menus require translation entry globals;
normalization uses processTranslationWithTimeout, and shared row navigation uses
annotation-context/navigation support. mastodon-core now explicitly requires
navigation and translation-entry in addition to oauth-shared/reader-menus. Existing
shared annotation-shared/annotation-context/navigation/translation-entry manifest
entries move before Mastodon, preserving fixed cross-profile script order. No new
files/groups/dependency libraries in application; source inventory remains386/84,
foundation8,guest common165. Idle guest payload/early account closure unchanged.

This is prerequisite repair, NOT service-only reader activation. All account reader
selection retains full-runtime barrier; no reduced feed latency claim. Translation
implementation remains separately on demand; its entry controls are prerequisites.
No service-specific loader or dispatch branch introduced. Mastodon account setup,
publishing and existing reader behavior retained. Registry-supplied script URLs
remain trusted-manifest only. Future activation needs explicit readiness ownership
and coverage of initialization/rendering/actions before bypassing common runtime.

78 focused tests/10 files pass,outputs/fs44-node.txt. Covers actual Mastodon reader
transport/controller actions with mocked service I/O, production dependency closures,
source inventory, reader readiness and startup. Six shared prerequisite checks verify
translation/navigation/references present, translation before reader, no editor
implementations or unrelated Bluesky service in Mastodon-core closure. They inspect
metadata, not execute a complete isolated production service or contact live APIs.

308 loading/enablement/demand tests across46 files pass separately, zero failures/
skips/cancellations, outputs/fs44-loading-matrix.txt. This overlaps the focused set;
counts are not additive and this is not a full-suite run.
Ordering failures during initial run were corrected by dependency-ordered manifest
placement, retaining original exact-order profile assertions. An old HTML demand
fixture still required references in foundation; updated to assert editor-framework
explicit dependency, consistent with FS41. Historical snapshot remains unchanged.

User: https://localhost:51888/tests/mastodon-prerequisites.browser.html?v=2026-12-15.2
Expected PASS:6 checks (manifest/planner only). In normal CList verify Mastodon
account opening and Following timeline, another feed and editors/Refs. No new
throttled baseline required: early reader loading is not enabled yet. User browser/
live-service confirmation pending. No commit/push/deployment.


## FS43 observation follow-up — 2026-12-15

User report preserved in outputs/fs43-account-reader-user-2026-12-15.json. Accounts
3225ms; full13435ms. First requested5804ms; settled7637ms later (~13441ms), but
CodeReady absent. User confirms account opened. Original probe reported first
attempt only; this does NOT establish that first attempt initialized successfully
or prove a missing timing mark bug. Earlier chat conclusion was too definite.
Do not treat7637ms as measured successful code/initialization duration.

Follow-up adds numeric request identity plus fixed ready/failed/obsolete outcome to
initialization Settled mark only; earlier request/code marks remain numeric-only.
No errors/account types/names/content enter marks. Existing control flow, auth,
requests and readiness unchanged. Probe whitelists outcomes (unknown->unclassified),
retains first attempt and reports count/latest attempt to distinguish a superseded
first attempt from a later successful opening. Old marks remain unclassified.
Ready means controller completed initialization; not proof of articles/paint.

42 focused Node tests/5 files pass, outputs/fs43-observation-followup-node.txt:
actual reader failure and stale preparation emit distinct outcomes/no CodeReady;
probe distinguishes first obsolete vs later ready without copying private fields.
Existing reader/session/menu/readiness regressions pass. No agent browser/live-service
checks. Root cause of user's missing CodeReady remains unconfirmed.

Repeat same-tab signed-in observer (Regular3G/Disable Cache):
https://localhost:51888/tests/account-reader-baseline.browser.html?v=2026-12-15.1
Start;Read;select existing account;wait for it to open;Stop/Copy. Expected startup
version2026-12-15.1. Report now includes readerAttemptCount, first accountReader and
latestAccountReader.outcome. No separate PASS fixture. No loader-policy changes,
commit/push/deployment. FS43 remains measurement pending clarified outcome.


## FS42 complete; FS43 first account-reader observation — 2026-12-14

User confirms PASS:38 and all requested normal CList checks; FS42 complete.

FS43 measures first account-reader initialization before changing its shared
service readiness. Reader emits fixed accountReaderRequested/CodeReady/Settled
performance names with numeric requestId detail only for initialize=true. Marks
contain no type/account key/token/URL/content; observation report omits requestId
and matches it privately to prevent mixing different selections. Requested precedes
code preparation; CodeReady precedes handler initialization; Settled includes handled
errors/stale attempts and is not proof of successful reading. Later feed-button
operations excluded. No readiness/authorization/transport policy changed.

New user observer:tests/account-reader-baseline.browser.html. Uses normal app frame,
manual account selection, no automated clicks/login/storage reset. Report resource
URLs are summarized into counts/bytes only. Samples fixed readiness/version/timing
fields. First marked initialization is retained; no automatic full-ready cutoff.
No data or credentials are copied into observer report.120-second timeout/pagehide
cleanup; same-tab login required for tab-scoped key. Desktop/iframe is not a phone
benchmark. Different service initializers do different work; report manual success
separately, including whether articles appeared or a feed button was still required.

40 focused Node tests across5 files pass, outputs/fs43-node.txt. Actual reader emits
ordered fixed names/numeric identity only; probe rejects mixing request identities,
handles missing stages and omits private resource names/extra mark data. Existing
reader/session readiness and menu regressions pass. No agent browser/live-service
tests. No additional PASS fixture or idle startup baseline needed; user measurement
pending before shared service-loading changes.

User:log in normal CList, navigate SAME TAB to
https://localhost:51888/tests/account-reader-baseline.browser.html?v=2026-12-14.36
Keep Regular3G/Disable Cache,Start observing,click Read and an existing readable
account as soon as accounts are ready. After it opens,Stop/Copy results. Confirm
whether reading worked; share service name separately if useful, never credentials.
Expected startupScriptVersion2026-12-14.36. No commit/push/deployment.


## FS41 complete; FS42 signed-in Read-menu readiness — 2026-12-14

User confirms FS41 PASS:76,Accounts/Edit/Add/reading/editors/Refs and normal CList.
Exact report:outputs/fs41-signed-in-user-2026-12-14.json. Accounts3152ms vs3419ms
(-267ms/~8%);35 scripts vs42;236755 known bytes vs249763. Full12656ms vs12292ms
(+364ms);265 scripts/723900 known bytes essentially unchanged. Session account
interval341..1127=786ms; preparation/reconciliation421ms. FCP unavailable;single
observations, no controlled statistical result. FS41 complete.

FS42: main Read button can request existing reader-menus group once signed-in
sessionLifecycle is ready, through existing captured startup.runAction. Restoring
sessions keep full fallback; guest public-feed scope unchanged. Read does not
promote unrelated runtime just to display already-restored accounts. Service/feed
selection still uses existing full-runtime readiness; no service adapters changed.
Annotations/Collections/Calendar choices now enter runReaderMenuTool, capturing
reader panel version/session and reusing shared action readiness/latest-menu intent.
Fallback standalone ensureGroups remains guarded; stale/error behavior preserved.
Annotation/collection invalidation retained; Calendar preserves current feed.
Deferred tool globals are looked up only after readiness. This helper owns no
accounts/credentials or service-specific loading. No eager work added for guests.

85 focused Node tests/10 files pass, outputs/fs42-node.txt. Production menu binding
selects scoped signed-in Read only after restoration. Real startup/session/reader
fixture holds unrelated runtime and opens the menu; tool selection waits registration.
Controller tests reject replaced session/reader intent and show current load errors.
Existing reader/session/menu/account/startup/guest regressions pass. No agent browser
or live service tests; menu speed not yet measured.

Run https://localhost:51888/tests/reader-readiness.browser.html?v=2026-12-14.35
Expected PASS:38 checks. Mocked script/storage/crypto/view boundaries; no real writes.
Normal signed-in CList: after reload open Read before remaining tools finish; verify
account choices and normal feed selection. Check Annotations, Collections and Calendar
choices, account editing and editors. No new idle startup baseline required for
this menu-only slice. User browser/manual confirmation pending. No commit/push/
deployment; deferred Load blank remains separate.


## FS40 complete; FS41 minimal startup foundation — 2026-12-14

User confirms FS40 PASS:42 and normal CList. Timing already preserved in
outputs/fs40-signed-in-user-2026-12-14.json: Accounts3419ms/full12292ms. FS40 complete.

FS41 moves external-libraries(one script),account-transfer(three),references(three)
out of foundation; catalog+storage-account-data now form the dependency-closed
prefix. Foundation8 instead of15 feature scripts; account-management closure11
instead of18. Existing group IDs/files/dependencies/full common and service sets
retained; these seven remain available through explicit tool prerequisites or
later background loading. No additional server/library or data-shape changes.
Index manifest reordered only for new prefix; historical inventory snapshot remains
immutable, current policy tests describe approved delta. Guest idle payload unchanged.

Broader preference retry check exposed that early presentation-only restoration
must not bypass service preparation for explicit reads AFTER full startup. Session
reconciliation now prepares configured types when startup phase is ready; initial
account presentation remains independent. Existing corrected-preference retry test
verifies newly eligible service loads once, with no accepted script replay.

251 focused Node tests across31 files pass, outputs/fs41-node.txt (zero failures/
skips/cancellations). Covers changed inventories, dependency closures, startup,
accounts, transfers, preferences and service-loading behavior. Full suite not run.

User fixture: https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-14.34
Expected PASS:76 checks:64 earlier foundation +6 current-manifest dependency checks
+6 account-view checks. Local index manifest is read; scripts/storage/service I/O
remain mocked. No agent browser/live-service tests. Confirm normal Login, Accounts,
existing Edit, Add Account choices, reading, editors and Refs. Timing comparison:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.34
Same-tab Signed-in comparison;keep same Regular3G/Disable Cache settings, stay idle,
copy report. App-startup cache version34 marks manifest revision; runtime loader
behavior otherwise unchanged. No measured speed claim, commit/push/deployment.


## FS39 confirmed; FS40 bounded session/background paint waits — 2026-12-14

User confirms FS39 PASS:70 and Accounts/Edit/Add/reading/editors/publishing choices/
normal CList. First report: outputs/fs39-signed-in-user-2026-12-14.json. Accounts
4868ms vs6324ms (-1456ms/~23%);42 scripts vs77;249600 known transfer bytes vs325069.
Full features15021ms vs15824ms;265 scripts/723731 known bytes. Session account
interval595..1342=747ms; preparation/reconciliation467ms. FCP unavailable.
Second report: outputs/fs39-signed-in-inspector-closed-user-2026-12-14.json. User
explicitly closed Inspector: Accounts2160ms, full4514ms,FCP125ms,core download19ms.
Record separately: equivalent throttling/cache conditions not established after
closing tools; do not attribute difference solely to Inspector overhead or compare
it as another controlled Regular3G run. FS39 complete.

FS40 implemented: production application paint adapter reuses existing
waitForCorePaintOpportunity (two animation frames or scheduled100ms timer, first
wins, callbacks cleaned). Applies to initial session and background paint waits.
Core already uses this same helper. Standalone hosts without core gate preserve
old two-frame/zero-timer behavior. Does not prove pixels painted; timer delivery
can itself be delayed. No auth validation, group/order/foreground/background policy,
account records, storage or service calls changed. No new dependencies/modules.

71 focused Node tests across8 files pass, outputs/fs40-node.txt. Shared tests prove
session/background adapter releases via frames or fallback and cleans callbacks;
existing core retry/order, session, signed-in/guest/menu/foundation tests pass.
Initial adapter fallback regression in standalone synthetic hosts was corrected
by retaining their prior frame behavior before final passing run. No agent browser
or live-service checks, no measured performance claim.

Run https://localhost:51888/tests/core-loading.browser.html?v=2026-12-14.33
Expected PASS:42 checks (31 shared +11 native transport). Then normal CList login,
Accounts, reading and editors. Same-tab signed-in timing comparison:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.33
Keep Inspector open with same Regular3G/Disable Cache settings for comparability;
select Signed-in comparison, stay idle, copy report. Expected startupScriptVersion
2026-12-14.33. Browser/manual/timing confirmation pending. Progress independent of
Collab sharing; no commit/push/deployment. Deferred Load blank remains open.


## FS38 confirmed; FS39 independent Accounts presentation — 2026-12-14

User confirms FS38 PASS:27 and Accounts/reading/editors/normal CList. Exact report:
outputs/fs38-signed-in-user-2026-12-14.json. Accounts6324ms vs6100ms; full tools15824ms
vs28367ms (-12543ms/~44%); background9500ms vs22267ms. Full unique scripts265,
known transfer724029bytes essentially unchanged;244 preload entries are included
in unique counts, not additional scripts. Account stage591..1335=744ms and following
preparation/reconciliation1335..3262=1927ms. FCP unavailable. Single observations,
not controlled repeated statistics. FS38 complete.

FS39 implemented: foreground signedInGroups now account-management only, retaining
its storage/catalog prerequisites. Session account view installs registry/essential
visibility without requiring reader/publishing renderers. Shared view helper refreshes
whichever renderers exist; account-panel refresh uses it too. Full startup completion
refreshes tool choices using latest CList.accounts only when accountRegistryCurrent()
accepts its captured ownership. Never reuse original restoration snapshot or replace
registry from tool presentation. Account actions/service selection retain readiness
barriers; background group selection, ordering and signed-in full loading unchanged.
Reader/publishing choices may initialize later, while Accounts is already usable.
No account/session/record shapes changed; no service-specific loading code added.

121 focused Node tests across14 files pass, outputs/fs39-node.txt. Production startup
with held background proves Accounts precedes reader/publishing scripts and configured
services; completion uses latest owned registry and skips unowned registry. Shared
actual session view tests absent/partially/fully available renderers. Existing session,
account forms/reconciliation/readiness/reauthorization, reader/publishing views, guest,
menu and startup regressions pass. No agent browser/live-service tests or speed claim.

User fixture (64 foundation +6 account presentation checks):
https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-14.32
Expected PASS:70 checks. Normal signed-in CList: Accounts list, existing account Edit
without saving, Add Account choices, reading, editors and publishing account choices.
For timing, same-tab Signed-in comparison with same Regular3G/Disable Cache setup:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.32
Stay idle/copy report; expect startupScriptVersion2026-12-14.32. Compare Accounts
and full-tools readiness independently. Browser/manual/timing confirmation pending.
No commit/push/deployment; production compression and deferred Load blank remain open.


## FS37 validated; FS38 bounded background lookahead — 2026-12-14

User confirms FS37 PASS:64 and Accounts/Edit/Add choices/reading/editors/normal
CList. Exact signed-in report: outputs/fs37-signed-in-user-2026-12-14.json.
Accounts/basic6100ms vs11511ms (-5411ms/~47%);77 scripts vs213;325022 known bytes
vs615246. Session account interval589..1358=769ms; preparation/reconciliation
1358..3044=1686ms vs7121ms. Full readiness28367ms vs19430ms (+8937ms),265 scripts
and723982 known bytes; background interval22267ms. FCP unavailable. Single-run
comparison; do not describe the full-load slowdown as a measured per-file cause.
Inspection identifies background lookahead disabled by loader policy while more
services now use that path. FS37 complete; no new speed guarantee.

FS38 reuses shared next-two-selected-script lookahead for background tasks, with
low fetch priority (browser hint, not guaranteed scheduling). Foreground hints
retain high priority; task scheduling still favors foreground at script boundaries.
Execution remains ordered, selected group closure unchanged, accepted scripts are
not replayed, and consumed/abandoned hints use existing cleanup. Removing a hint
does not guarantee cancellation of an in-flight request; a currently executing/
downloading script cannot be preempted. Idle guest still stops before background
work; no additional service groups or guest eager payload. Full readiness behavior
and failure/retry rules unchanged. No speculative execution or service writes.

68 focused Node tests across8 files pass, outputs/fs38-node.txt. Shared planner/
loader tests cover bounded low-priority selected hints, foreground switching,
cleanup/retry/evaluation failure/order; native adapter priority/fallback tested with
mock DOM. Existing core, guest and signed-in/session/menu regressions pass.
No agent browser/live-service tests or performance claim; user validation pending.

Run https://localhost:51888/tests/script-lookahead.browser.html?v=2026-12-14.31
Expected PASS:27 checks (19 shared +8 native local-transport checks). It checks
low-priority native hints, no early execution, ordering, cleanup and fallback.
Then normal CList signed-in Accounts/Edit/reading/editors. For comparable timing,
use same-tab signed-in baseline with same Firefox Regular3G/Disable Cache setup:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.31
Select Signed-in comparison, stay idle, copy report. Expected startupScriptVersion
2026-12-14.31; compare account readiness and full readiness separately. No storage
clear, service write or deployment required.


## FS37 — saved accounts before service implementations

Implemented; user browser/normal-app confirmation pending. Signed-in startup loads
existing account-management/reader-menus/publishing-save presentation prerequisites,
then releases account-view readiness BEFORE configured service implementations.
Session restoration and account-panel read/refresh use presentation-only shared
reconciliation (prepareServices:false). Detached snapshots, captured session/registry
ownership and stale/error checks remain unchanged. All other reconciliation callers
retain service preparation by default. Explicit Add/Edit/reauthorize and service
selection retain existing readiness barriers; configured services/common tools still
load in the background, not newly on-demand for signed-in users. Reader/save view
prerequisites remain foreground; this is not minimal Accounts-only loading.

110 focused Node tests across11 files pass (outputs/fs37-node.txt), including real
startup/session/reconciliation with a stalled configured service, captured session
replacement, production Accounts readiness, account forms/flows/reauthorization,
guest/menu behavior and existing startup regressions. Mocks cover delivery/storage/
crypto/views; no live-service or agent browser evidence, no measured speed claim.

User fixture: https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-14.30
Expected PASS:64 checks. Normal CList: reload while signed in; confirm saved Accounts
list, existing account Edit (without saving), Add Account choices, Read and editors.
Optional same-tab signed-in baseline comparison after login:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.30
Use the same Regular3G/Disable Cache setup and Signed-in comparison label; stay idle
and copy report. Expected startupScriptVersion2026-12-14.30. Compare account-ready
mark/resources separately from full-features readiness. No storage reset or writes
required. Production compression/mobile/deferred Load blank remain separate.


## FS36 — signed-in startup observation before optimization

Guest FS35 complete;next stage is signed-in account restoration/background costs,
measured before changing behavior. Existing baseline now adds safeSessionProgress:
only fixed key/foundation/accounts/features/complete numeric cumulative timings,
fixed stage name and finite nonnegative elapsed. No username/account/token/error
text copied. Adds resourcesAtFeaturesReady and backgroundPreparationWaitMs from
featuresReady-basicReady (not a duration proof for a specific task). Account-ready
mark and stage-relative elapsed have different origins;do not subtract blindly.
Instructions:signed in normal CList,then navigate to observer in SAME TAB because
session encryption material is tab scoped;label does not authenticate. Existing
normal app restoration still happens inside frame. No application session/account
or startup behavior changed,storage not cleared,no automatic login or user actions.
23 focused Node tests /4 files pass,outputs/fs36-node.txt. Synthetic probe tests
verify whitelist/privacy/invalid number rejection and separate account/background
arithmetic;existing signed-in/core/probe regressions pass. No agent browser checks.
User measurement pending:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.29
Select Signed-in comparison,Regular3G+Disable Cache,Run baseline,do not select tools,
copy report. If sessionPhase guest,session not restored;do not classify as signed-in.
No new PASS fixture needed.No measured signed-in result yet,no speed claim/full
sweep/commit/push/deployment. Production compression,mobile validation and deferred
Load blank fresh-document behavior remain pending separately.


## FS35 — bounded shared lookahead for core downloads

Eight staged core scripts still execute serially. Core loader now passes optional
preloadScript adapter into existing createFeatureLoader;production callback checks
for existing preloadStartupScript dynamically (registered by first core module).
No adapter available initially means no hints;subsequent script boundaries use
same next-two bound/exact URL/classic mode/high priority/cleanup and fallback as
feature loader. No new loader,script copies,third-party requests,eager feature or
core execution. Paint gate still precedes actual core requests/hints. Auth remains
eager and complete handoff still waits all core scripts. Optional-hint failure now
uses existing startup status when full showStatusMessage helper is not yet loaded,
so failed optional preloading cannot throw from its feedback path before core UI.
60 focused Node tests /8 files pass,outputs/fs35-node.txt. Includes delayed adapter
availability,no hints before paint,no early execution,hint cleanup,network/unsafe
recovery,unsupported/file fallback/early feedback,auth/guest/signed-in/startup assets.
Native user fixture:https://localhost:51888/tests/core-loading.browser.html?v=2026-12-14.28
Expected PASS:38checks (27 shared+11 native local transport/lookahead). No login,
storage or service writes. Then normal CList checks and fresh private idle baseline
Regular3G+Disable Cache atstartup-baseline.browser.html?v=2026-12-14.28.
startupScriptVersion now.28 because preload feedback code changed;preload resource
entries may appear. Unique script total should remain24;entry counts may include
cache reuse,not duplicate execution. Compare core request interval and transfer,
not just mark names. No speed gain claimed until user measurement. No agent browser,
full sweep,commit/push or production deployment. Deferred Load blank remains open.


## FS34 — bounded initial core paint opportunity

FS33 user confirms PASS:15,file/URL Text/HTML,Cancel,signed-in loading and normal
CList all pass. Latest idle baseline had Login312ms vs core-start1319ms. Inspection
found initial core bootstrap awaiting two RAF callbacks without fallback;off-screen
Firefox iframe frame throttling may explain delay,but cause not yet empirically
confirmed. Added shared injectable waitForCorePaintOpportunity:two RAF callbacks
or scheduled100ms timer,whichever first;cancel unused frames/timer,one continuation.
No-RAF environment retains zero-delay timer yield. Timer delivery can itself be
throttled;100ms is scheduled delay,not a guaranteed wall-clock maximum. No paint
proof claimed. Core script ordering/deduplication/guards/auth staging unchanged.
Managed hasPaintOpportunity still set only after gate resolves. Added fixed marks
corePaintGateStart/Ready/Frames/Fallback;baseline reports start,ready,wait,outcome,
scoped to latest gate start. No user data in marks.
58 focused Node tests /8 files pass,outputs/fs34-node.txt. Covers real scheduler
helper/frame-vs-timer cleanup,core transport/retry/unsafe failure,early auth/guest/
signed-in startup and source inventories. No agent browser/native timing evidence.
User fixture:https://localhost:51888/tests/core-loading.browser.html?v=2026-12-14.27
Expected PASS:31checks:23 shared logic+8 native local script-delivery checks. No
login/storage/service writes. Then normal CList Login/read/editor checks and repeat
fresh private Regular3G+Disable Cache baseline:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.27
Stay idle/logged out;copy report including corePaintGateWaitMs/corePaintGateOutcome.
No performance improvement claim until measurement. No full sweep/commit/push/
production deploy;deferred Load blank fresh-document behavior remains separate.


## FS33 — scoped ordinary file and URL content routing

After FS32 guest validation,next shared bottleneck was full runtime before opening
acquired files/URLs. Added prepareSharedFileRouting shared by Load controller and
From URL. Only recognized string text/plain,text/html,text/markdown,token-free
unregistered guest-ready inputs without collection/specialized editor metadata use
existing editor-framework+tags partial readiness. Native/specialized/unrecognized,
signed-in or retained-token inputs keep full fallback. Caller guard passed unchanged.
Source acquisition/file-picker gesture untouched;URL proxy and Markdown conversion
remain existing paths. No service/account/storage shape changes or writes.
Pure collection-formats.js moved from Collections group to beginning of
local-pages-files (same filename,no duplicate/new module,386 total features). Needed
because recognition must not lose native collection shape before full fallback;
prior menu separation could otherwise mark collection text as recognized too early.
Production test now detects nonempty collection before full routing,opens Markdown
source with exact text and stays guest-ready:46feature scripts vs165 full fallback.
Load choices now42 vs41 because pure format interpreter is correctly included.
138 focused Node tests /11 files pass,outputs/fs33-node.txt:shared eligibility/
fallback guards,actual production routing/native recognition,Markdown/URL/file/
Load/switch/collection regressions and inventory updates. Existing immutable loading
snapshots preserved;comparison documents approved interpreter relocation.
User fixture:https://localhost:51888/tests/file-routing-partial.browser.html?v=2026-12-14.26
Expected PASS:15checks;real shared controller,mocked session/loader,not native picker
or mounts. Normal fresh guest:load text/HTML/Markdown file or URL,select Text/HTML,
verify Cancel and drafts remain;normal signed-in/native collection loading if
available. No agent browser/live-service tests,new timing claim,full-suite rerun,
commit/push/deployment. Deferred Load blank fresh-document behavior remains separate.


## FS32 — full Node regression checkpoint

FS31 user confirms PASS:46,click->Alt+A,drag->correct source Refs and normal CList.
Full command:node --test tests/*.test.cjs. Initial2406 tests:2400pass/6fail. Findings:
three old assertions incorrectly required feature scripts before core interface in
raw HTML;updated to assert interface last within staged core manifest while keeping
feature dependency checks. Two proxy fixture failures loaded URL registration from
its old collections module;Node/native fixture now load file-recognition/files.
One genuine compatibility fix:annotateNavigationReference early stale guard must
returnfalse (established contract),notundefined. Restored false before prep/expired
prep. User native behavior already confirmed;no other runtime behavior changed.
79 affected-file checks passed,then full sweep repeated:
2406/2406 tests pass across288 files,0fail/skip/cancel,~21.8seconds. Evidence:
outputs/fs32-full-node.txt. This is full Node evidence,not browser/native/live-server
or Python validation. Prior launcher3 Python HTTP tests remain separate evidence.
No agent browser checks,commit,push or production deployment.
FS32 next measurement pending:fresh private guest Firefox Regular3G+Disable Cache,
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-14.25
Select Throttled guest,Run baseline,stay idle/logged out and copy result. No repeat
of already-confirmed manual checks requested. Current measurements should include
local gzip;labels do not configure network/cache. Compare transfer and readiness
separately from actual mobile CPU/network and inferred interaction readiness.
Production Caddy compression and actual phone benchmark remain pending;deferred
Load blank fresh-document behavior remains for end of startup work.


## FS31 — click selection and dragged entry references

FS30 user confirms PASS:17,Read/Find,Write about this,Text drag,Alt+A and normal CList.
User requested click-to-select for Alt+A and entry attribution on dragged excerpts.
Navigation now selects current noninteractive row clicks without scrolling;J/K keep
scrolling,buttons/links/editing/modal behavior remains guarded. Existing captured
annotation reference/selection and reader lifetime reused;no parallel selection state.
Dragstart identifies containing current feed row even outside statusSpecific child,
including text-node targets. Source entry takes precedence over embedded link URLs.
Drag-end clears private row/legacy reference capture. Stale source rows are rejected;
source row lifetime also participates in delayed Text preparation guard. Existing
insertLink/insertLinkVia adds page refs;deduplication unchanged. No native service,
account,record or publication changes. User drag to service editors still relies
on their existing insert support;no claim for unsupported targets.
99 focused Node tests /9 files pass,outputs/feed-selection-refs-node.txt. Includes
click->Alt+A/no jump/control/stale guards,real attributed drop with embedded URL,
refs insertion/stale row rejection,lazy Text/newer draft,reader/navigation/annotation/
references/public-feed regressions. No agent browser or live-service checks.
User fixture:https://localhost:51888/tests/navigation.browser.html?v=2026-12-14.24
Expected PASS:46checks (real nav modules,mocked event delivery/scroll/mount).
Normal native gate:reload;click entry body then Alt+A withoutJ/K;drag a text excerpt
from a different entry into Text,openRefs and verify source entry URL/title. Confirm
normal reading/search/editor behavior. Fixture cannot prove native drag data.
No full sweep/commit/push/deploy. Deferred Load blank and Markdown roadmap items
remain separate from this user-requested interaction correction.


## FS30 — Read/Find prerequisites without editor framework

FS29 user confirms PASS:9,URL/Cancel/file/signed-in Load and normal CList pass.
Reader-menus now directly requires references rather than editor-framework;shared
reference modules retained,14 editor scripts deferred. Actual production closures:
Read choices13 vs27;Find14 vs28;public reading26 vs40;four public searches27 vs41.
Full/account-aware fallback script counts165/252 unchanged;editor framework17 still
explicitly available. No new group or source module. Immutable directory snapshot
retained,comparison documents approved new reader dependency edge.
Shared attributed drop handles unregistered Text by capturing transfer text/reference,
original textarea/body/selection/session and loading existing editor-framework via
partial ensureGroups;rejects changed target/session/draft. No native drop replay or
write retry. Existing loaded-editor path unchanged. Navigation Alt+A prepares same
framework when absent before existing annotation switch. Public feed-membership
capture normalizes not-yet-registered default Text identity so valid code registration
does not invalidate original operation;real target/session changes still expire it.
170 focused Node tests /18 files pass in disjoint scopes:161/16 files in
outputs/fs30-node.txt plus9/2 inventory/assets inoutputs/fs30-inventory-node.txt.
Covers actual menu/feed/search closures,lazy drop/newer draft,first membership
handoff,annotation/editor references,navigation/reader/startup/foundation/guards.
No agent browser/live-service evidence or timing speedup asserted.
User fixture:https://localhost:51888/tests/read-find-prerequisites.browser.html?v=2026-12-14.23
Expected PASS:17checks;production manifest/planner only,no feature execution or
service writes. Normal fresh guest:Read/feed expansion/navigation,Find/search,
Write about this,drag a feed excerpt/link to Text,Alt+A;then edit existing personal
feed collection if available,Login and signed-in reader/editor. These native gates
matter because fixture cannot prove drag/keyboard/browser behavior.
No full suite/commit/push/production deploy. Deferred Load blank behavior remains.


## FS29 — URL helper readiness after source selection

FS28 user confirms PASS:14,Markdown Text/HTML/Collab and normal CList all pass.
Roadmap updated:optional Save back to.md after converting Markdown to HTML/editing;
explicit reverse conversion/provenance/fidelity planning deferred,separate from
collaborative Markdown source editing.
Guest Load menu now requests local-pages-files alone:41 feature scripts vs51 in
FS27,vs72 before separation. Existing From URL loader waits for oauth-shared only
when its issuer helper is absent and user explicitly selects that source;guest-ready
uses shared partial ensureGroups,signed-in/other phases retain normal readiness.
Captures current source session,controls/load generations and panel node before
wait;expired controls cannot render a form. Helper failure propagates to existing
Load controller feedback;no automatic retries. File picker path unchanged,retains
click gesture;URL fetch/proxy,full content-routing wait and Markdown choices retained.
126 focused Node tests /8 files pass,outputs/fs29-node.txt:actual41-script menu,
URL selection-only helpers/cancel/stale controls/failure,Load/menu/file recognition,
My Pages/public-feed editor regressions. No agent browser/live-service tests,
new timing claim,full-suite run,commit/push/deployment.
User fixture:https://localhost:51888/tests/load-menu-loading.browser.html?v=2026-12-14.22
Expected PASS:9checks. Normal CList:fresh guest Load->From URL opens form and loads
same public Markdown URL;Cancel and text-file picker still work;signed-in Load.
Production compression and deferred blank-document semantics remain separate.


## FS28 — Markdown source and explicit HTML/Collab conversion

User confirms proxy From URL now works;FS27 normal URL gate complete. User requested
Markdown-specific choices and explicitly added Collab conversion;collaborative .md
plain-text source editing deferred and recorded in docs/roadmap.md.
Shared recognition now retains text/markdown for Markdown MIME (parameters allowed)
or .md/.markdown filenames/URL hints.Native JSON/marked Collections/explicit CList
HTML envelopes retain precedence. From URL passes URL hint through shared detector;
local files already pass filename. Shared choices restrict Markdown to Text source,
explicit Convert Markdown to HTML,and Convert Markdown to HTML->Collab when available
under existing capabilities/registration. LaTeX/Annotate not offered for Markdown.
No custom parser:vendor Marked15.0.12 MIT browser script39903bytes,gzip6 12440bytes,
no runtime dependencies/Node/server/API. Script/license/source map/provenance/hashes
preserved underassets/vendor/marked. Parser requested only after explicit conversion;
Text and Cancel do not load it. Existing external dependency loader deduplicates,
validates API and owns retry behavior. Converted HTML passes existing sanitizeHtml;
original operation checked after parser wait. Same target review/draft/reference/
mount lifecycle retained;local .md/.markdown->HTML filename hint becomes.html,
original file unchanged. No native Markdown collaboration or new stored shapes.
109 focused Node tests /8 files pass,outputs/markdown-loading-node.txt:recognition,
Text exact source/no parser,real Marked headings/emphasis,HTML/Collab dispatch with
sanitizer boundary stub,stale conversion/Cancel/parser failure,URL filename hint,
local vendor hashes,loader deduplication and existing mount/Load regressions.
Browser fixture inline syntax checked;not browser execution. Native DOM sanitizer
and script-loading fixture user-pending:
https://localhost:51888/tests/markdown-loading.browser.html?v=2026-12-14.21
Expected PASS:14checks;real recognition/controller/parser/native sanitizer with mocked
views/mounts,no service writes. Normal CList:user loads same .md URL or local file,
Text source or explicit HTML conversion;when signed in,Collab conversion. Existing
content-review choices still apply. Real Collab writes occur only on user's normal
explicit workflow.No agent browser checks/full-suite run/commit/push/deployment.


## FS27 — Load discovery without Collections

FS26 user confirms PASS:26,DuckDuckGo/OASIS work and normal CList passes.
Moved existing From URL registration/form from collections.js into existing files.js
(no new module/manifest counts). Guest Load explicit groups now local-pages-files+
oauth-shared instead of collections:51 feature scripts vs72;21 fewer. OAuth helpers
remain declared for proxy source/header preparation;URL fetch uses identical proxy
and access checks. After fetching,URL routing explicitly waits full readiness with
captured issuer/proxy guard;file returned-content/blank readiness unchanged. No
fresh-document changes;deferred Load blank behavior still separate. Loader order,
Cancel,visible proxy errors and self-managing legacy limitations retained.
125 focused Node tests /9 files pass,outputs/fs27-node.txt:actual production menu
(no collections/network),URL fetch->readiness->route and Cancel,synthetic loader/
sourceguards,editor Load/file recognition,My Pages/public-feed editor/collection
Save regressions. No agent browser/live proxy tests;no timing claim or full sweep.
User browser fixture:https://localhost:51888/tests/load-menu-loading.browser.html?v=2026-12-14.20
Expected PASS:9checks.Normal CList:Load options,From URL and Cancel/load via existing
proxy if authorized,load a text file,Load blank list and signed-in Load/collections.
Source versions interface/files/collections.20. No startup/server restart needed
for static files. No commit/push/production deployment. Production compression
still pending prepared Claude request;actual phone5G remains unmeasured.


## FS26 — remaining guest search provider closures

DuckDuckGo and OASIS audited against current supportsFindContext implementations:
DuckDuckGo uses explicit query/fetch/context;OASIS uses core kvstoreAuthHeader and
existing proxy POST/context. Both now opt into existing partialSearch metadata.
No transport, parsing, credentials, proxy permission, service policy or UI changed.
Google remains account/login-gated on full readiness;signed-in/retained-token
fallback remains unchanged. All four public provider closures now41 feature
scripts each,observed by actual production Node evaluation with mocked requests/
DOM.OASIS one parsed fixture result and exact proxy POST checked;DuckDuckGo one
abstract result rendered.Guest-ready retained,no collections/publishing loaded.
77 focused Node tests /7 files pass,outputs/fs26-node.txt. Includes real closures,
partial readiness/session/failure guards,Find,metadata,DDG/OASIS demand,observer.
Shared browser fixture expanded18->26checks across four opted-in providers plus
explicit synthetic legacy full-barrier provider. No agent browser/live-service tests.
User fixture:https://localhost:51888/tests/search-partial.browser.html?v=2026-12-14.19
Expected PASS:26checks.Normal check:fresh guest Find->DuckDuckGo and OASIS;results
or service-provided access/error feedback;then Read/editor/Login.A live OASIS access
failure is not evidence of client loading failure;capture exact error separately.
First-search observer instructions now cover all four.Request marks already support
them;no fresh timing requested yet.No speed claim/full suite/commit/push/deployment.
Production compression and deferred Load blank fresh-document semantics still pending.


## FS25 — vendored TinyMCE and static gzip

User authorized vendor+compression;custom HTML editor deferred. Complete official
npm TinyMCE7.4.1 package214files/8582442bytes atassets/vendor/tinymce/7.4.1;main script
matches prior hosted bytes. Published archive SHA512 verified against npm registry;
all214 SHA256 hashes stored/tested. Source/license/upstream provenance preserved.
Git text conversion disabled only for exact upstream vendor tree;authored edits LF.
Shared external loader resolves versioned assets relative to document.baseURI;
base_url/suffix and on-demand API validation/retry unchanged for HTML/Collab/
annotation/gRSShopper. All desktop builds already include assets/. No vendor code
modified or eager requests added. Loaderversion2026-12-14.18.
Launcher negotiates gzip for static text1024bytes..8MiB,LRU64compressed outputs keyed
by path/mtime_ns/size;Vary:Accept-Encoding,correct MIME/length/Last-Modified,HEAD
support. Existing no-store remains. Refused gzip/conditional/range paths retain
standard identity behavior;proxy/runtime config bodies unchanged. Per-request
representation state reset across keepalive methods. Production Caddy is external:
deploy/clist-compression.caddy plusdocs/ai/tinymce-compression-server-request.md
prepared,NOT deployed. Do not claim production compression enabled.
54 focused Node tests /8 files pass (outputs/vendor-tinymce-node.txt):vendor hashes/
build inclusion,external loader,startup assets,TinyMCE init,real scoped closures,
HTML/Collab/annotation demand. Python separately:3 launcher HTTP tests pass
(outputs/launcher-compression-tests.txt),including gzip negotiation/roundtrip,HEAD,
identity refusals/wildcards,range fallback,dynamic response isolation,keepalive.
Local launcher restarted with existing authorized profile certificates,PID10164.
Real HTTPS GET returned200 Content-Encoding:gzip,Vary,main159030encodedbytes vs
454359identity;decoded bytes match vendor exactly. This is HTTP evidence,not native
editor evidence. Approx65% less main-script transfer;no browser timing claim yet.
User browser gate pending:fresh private Regular3G+Disable Cache first-editor page
?v=2026-12-14.18;reportexternalScriptVersion.18;HTML opens/typing;normal Collab and
annotation rich fields. Existing observation now includes externalScriptVersion.
No agent browser checks/full-suite run/commit/push/production deployment. Deferred
Load blank fresh-document semantics remain for end of startup work.


## Editor pane geometry ordering — 2026-12-14

User confirms single selection eventually opens HTML, but slow with two flashes.
Production controller closed chooser only AFTER mount, matching diagnostic first-
ready width~684 vs final~831:late pane resize is real, though not proved sole cause
of flashes. Move existing chooser close to start of accepted switching operation,
before asynchronous readiness/dependencies;remove post-mount close. Native layout
now begins after menu-close dispatch;CSS animation may still run and is unchanged.
Do not claim this alone eliminates all flashes or13s TinyMCE network delay.
60 focused Node tests /5 files pass,outputs/editor-pane-settle-node.txt. New test
checks chooser closes before gated dependencies and not again after success.
Existing switching/HTML/controls/production closure/demand tests pass. No agent
browser evidence. User normal visual gate:observer?v=2026-12-14.17,selectHTML once,
check chooser closes immediately,loading status remains,final editor typing works.
No timing report requested. Source editorScriptVersion.17;HTML remains.12.
Read-only hosted TinyMCE7.4.1 downloaded tooutputs/tinymce-inspect.min.js for code
inspection;not referenced by app and not executed. Its internal loadScripts uses
Promise.allSettled, so ordinary support-script execution already includes parallel
requests;rolled-back early preload hints remain removed. Current CList full styles
are awaited before menu action, so their deferred loading is not proved to explain
post-selection flashes. External asset/initialization delay still unresolved.
No server changes/full-suite run/commit/push. Deferred Load blank behavior remains.


## Opening transition concealment — 2026-12-14

User confirms one selection eventually opens HTML, but loading is slow and Text/HTML
areas can appear together. This confirms eventual first-click opening;does not show
performance improvement. Shared opening view now sets content opacity0 and inert
while persistent loading status is shown, restoring exact prior opacity/inert on
owned completion/failure. Dimensions/display remain unchanged for asynchronous
TinyMCE layout. No editor bodies/drafts/references or initialization changed.
52 focused Node tests /4 files pass,outputs/editor-opening-surface-node.txt;includes
concealment/restoration and stale cleanup test plus mount/HTML/Load regressions.
View sourceversion.16. User native visual gate pending:single HTML selection,
loading message until one finished editor appears;typing works. No timing report
required. Actual HTML network/library/asset delay remains unresolved. No agent
browser tests/full suite/commit/push. Deferred Load blank semantics remain open.


## Editor opening feedback — 2026-12-14

User screenshot shows a plain resizable textarea without TinyMCE toolbar. Cannot
prove when screenshot was taken relative to initialization;completed diagnostics
show initialized geometry. During existing slow mount,old Text and then TinyMCE's
backing textarea can be shown before real rich surface. Added view-owned persistent
Opening <label> editor status covering content area while queued mount prepares,
with content inert to prevent typing into temporary source. Restores prior inert
value and removes status after completion/failure;old cleanup cannot remove a newer
opening view. Does not change TinyMCE init, body, draft, references or libraries.
42 focused Node tests /4 files pass,log outputs/editor-opening-feedback-node.txt;
includes superseded status cleanup and existing mount/HTML/observer regressions.
This clarifies transition and prevents temporary-source typing;not proof that the
reported post-ready visual issue is fixed. User native gate pending:observer URL
?v=2026-12-14.15, single HTML selection;wait until Opening status disappears and
check toolbar/typing. editorScriptVersion should.15,htmlScriptVersion remains.12.
No agent browser tests. Screenshot inspected as supplied image;Windows browser
inspection remains blocked by tool policy. No full suite/commit/push.


## HTML visibility diagnosis — 2026-12-14

User confirms html.12 still needs two selections:textarea briefly appears, disappears,
then no rich surface. Code552ms/dependencies5478ms/ready13629ms;scoped guest-ready
retained. Rolled-back hints therefore do not explain the persistent symptom.
No root cause confirmed. Observer augmented with fixed element geometry/computed
display/visibility/connectivity for Write pane/area/content/HTML root/Tiny container/
iframe;API initialized/isHidden flags and local editor request count. First sampled
ready surface and current surface are distinct; sampling is not exact ready-time
geometry. Does not read textarea content, iframe document/body or resource URLs.
28 focused Node tests /3 files pass;outputs/fs24-visibility-node.txt. Observer tests
include hidden zero-height surface, retries and forbidden-content accessor.
User diagnostic pending:first-editor-baseline.browser.html?v=2026-12-14.13;fresh guest,
select HTML once, wait20 seconds, Stop/Copy BEFORE selecting it again. This avoids
mixing first request with second-attempt readiness. Runtime HTML remains.12;
observer version.13 adds evidence only. No agent browser execution or runtime fix
claimed. Deferred Load blank fresh-document issue remains scheduled for end.


## FS24 — HTML TinyMCE asset lookahead

On explicit HTML loadDependencies only, reuse preloadStartupScript for six fixed
required scripts:Silver theme,DOM model,default icons,link/image/code plugins.
These are the current HTML configuration assets, not new configured features.
Hints start alongside main ensureTinyMCE request, do not execute scripts, do not
await readiness and never replace TinyMCE loading/error/retry ownership. No hints
at startup/menu discovery, no hints for already-present API; Collab/annotation
ensureTinyMCE callers unchanged. Unsupported/file mode retains normal behavior.
Six deduplicated hint links are bounded and retained for document lifetime; they
are downloads for the explicitly selected editor, not general idle prefetching.
Normal shared foreground lookahead logic is unchanged. Asset registration remains
TinyMCE-owned. Cache reuse and performance benefit need native user measurement.
CSS and other editor assets still load through TinyMCE normally.
Empirical hosted theme HEAD returned200,Content-Length440769 (uncompressed HEAD,
not browser transfer evidence). No server configuration or hosted assets changed.
43 focused Node tests /6 files pass;outputs/fs24-node.txt. Covers selection-only
hints/exact assets/deduplication/API reuse/unsupported fallback, TinyMCE lifecycle,
external loader, HTML demand, production scoped closures, observer,shared lookahead.
No agent browser or live TinyMCE test. Observer now reports htmlScriptVersion from
manifest, in addition to editorScriptVersion. Repeat same fresh private guest
Regular3G+Disable Cache observation at:
https://localhost:51888/tests/first-editor-baseline.browser.html?v=2026-12-14.11
Expect htmlScriptVersion2026-12-14.11 (editorScriptVersion remains.10). Confirm HTML
opens/typing;Stop/Copy report. No new PASS fixture; compare with13.622s prior
opening cautiously (single runs). No speed benefit asserted yet. Deferred Load
blank service fresh-document behavior remains open. No commit/push/full-suite run.


## FS23 — first local editor observation

Added passive tests/first-editor-baseline.browser.html. User manually opens Editor
then Text or HTML in a fresh guest frame. Fixed localEditor{Text|HTML} marks record
Requested, CodeReady, DependenciesReady and Ready on the existing queue/mount path;
no bodies/accounts/URLs or service identifiers enter mark names. Completed-resource
counts/known sizes sampled at each stage; external library assets may keep loading
after DependenciesReady. Ready is controller completion, not paint or typing proof.
No automatic application interaction, storage clearing, login or document writes.
Observer removes listeners/timer on Stop/restart/pagehide;120-second maximum.
44 focused Node tests /6 files pass, zero failures/skips/cancellations. Log:
outputs/fs23-node.txt. Synthetic observer tests verify timing arithmetic, unavailable
values, fixed labels/resource URL privacy and listener cleanup. Existing switch,
metadata and scoped production/partial readiness checks pass. No agent browser tests.
User measurement pending:https://localhost:51888/tests/first-editor-baseline.browser.html?v=2026-12-14.10
Fresh private guest, Regular3G +Disable Cache:Start; wait Guest ready;Editor->HTML;
confirm typing then Stop/Copy. This is an observation, no PASS count. Optional Text
comparison needs a fresh run. Do not reuse a run after a failed/retried mount for a
clean first-opening comparison. Desktop iframe is not an actual mobile benchmark.
No measured performance claim yet. Deferred Load blank behavior remains open.


## FS22a — scoped guest Save choices/local file path

User confirms corrected Load blank list loads editors; defer true fresh-document
semantics across service editors until the end of current startup work, as requested.
FS21a menu/other Load functions user-confirmed PASS:9. Deferred issue remains open.
Guest Save now uses existing local-pages-files and publishing-save groups through
shared menu runAction:55 feature scripts in actual production Node evaluation.
No new saver dispatch, data shapes, write/retry behavior or publication workflow.
Signed-in menu retains full readiness. Save destinations reflect existing visible
registrations, including already-open service editors. Existing saver .save() binding
and immediate click dispatch preserved; no new awaits before native saver invocation.
Production Node test opens local Save choices and runs existing raw text-file save
capture/workflow with mocked write handoff/status/native DOM:one write, no network,
guest-ready retained. External file persistence/download is not proved by that test.
86 focused Node tests /7 files pass, no failures/skips/cancellations. Log:
outputs/fs22a-node.txt. Includes save panel, file-save workflow, menu source guards,
production scoped closures, startup/guest idle. No agent browser/live-service checks.
Browser fixture:https://localhost:51888/tests/save-menu-loading.browser.html?v=2026-12-14.9
Expected PASS:9 checks, real shared loader/startup with synthetic delivery/UI.
User normal gate pending:guest Text/HTML->Save to local file (save/download and
Cancel), reload saved file, then signed-in Save destinations. No speed claim, full
suite, commit or push in this slice. Deferred Load blank semantics remain separate.


## Load blank discovery correction — 2026-12-14

User reports FS21a PASS:9 and other Load functions fine; found blank choices only
included already-loaded handlers. Fixed discovery to reuse editorFeatureCandidates
and guarded ensureEditorImplementation before existing blank review/dispatch.
52 focused Node tests /4 files pass (outputs/load-blank-node.txt), including actual
production unloaded guest HTML/Slides/Annotate/Event choices. User visual check
pending:reload, Load->Load blank should match available built-in Editor choices.
Important unresolved behavior:existing _doLoadBlank only clears handlers with
setContent, and collection special case; collaborative/Slides/LaTeX may resume a
live document instead. Do not claim fresh-document semantics for all types. Further
work must use service-owned new-document lifecycle, preserve existing remote data
and explicitly handle account editors; listing fix is not that implementation.
No agent browser execution or live document writes. Current controls version.8.


## FS21a — scoped guest Load menu

FS20c user gate complete:PASS:9 browser checks; normal CList testing all OK.
Guest Load now requests existing collections closure (includes local-pages-files,
editor framework, OAuth helpers),72 feature scripts in production Node evaluation.
Actual guest choices include Load blank, Load from file and From URL; no network
requests or publishing dispatch during menu opening. This deliberately reuses the
large existing collection group; splitting URL discovery further remains possible.
Signed-in menu still uses full runtime. Source invocation is synchronous before
any new readiness wait, preserving native file-picker user activation. Returned
content waits for full readiness before shared loadSavedPage; session/panel/editor
ownership is captured and rechecked. Load blank waits for full readiness before
building the complete existing choices. Self-managing loaders retain internal
lifecycle, routing and limitations; these guards do not cancel their service work.
95 focused Node tests /8 files pass, zero failures/skips/cancellations. Log:
outputs/fs21a-node.txt. Includes synchronous source dispatch and stale content
rejection, production menu closure, editor load/controls/file recognition, startup
menu and guest idle. No agent browser/live-service checks or speed claim.
Browser fixture:https://localhost:51888/tests/load-menu-loading.browser.html?v=2026-12-14.7
Expected PASS:9 checks (real startup/shared loader, synthetic delivery/UI).
User normal gate pending:guest Load choices, open/cancel file picker and load a
text file, Load blank with draft review, From URL if available, signed-in Load.
No full-suite run, commit or push in this slice.


## FS20c — scoped guest HTML opening

Audited guest local mount groups now cover Text and HTML through one helper.
Token-free guest-ready HTML requests existing html-editor and tags; implementation
preparation before a transfer uses the same partial closure. No account-backed,
retained-token, signed-in or other-editor paths opt in. Existing mount queue,
TinyMCE loadDependencies/ensureTinyMCE, transfer/draft/reference lifecycle remain.
Actual production HTML closure31 feature scripts; external TinyMCE and its assets
are additional requested library resources, excluded from that count. Node test
runs the real controller/HTML handler with a mocked external library/native DOM;
reopening preserves HTML/references and initializes once, no service requests.
108 focused Node tests /11 files pass, no failures/skips/cancellations. Evidence:
outputs/fs20c-node.txt. No agent browser or live TinyMCE checks. Browser fixture:
https://localhost:51888/tests/html-editor-partial.browser.html?v=2026-12-14.6
Expected PASS:9 checks, real readiness helper/synthetic loader and session only.
User gate pending:fresh guest HTML opening/typing, tags/Refs, Text<->HTML transfer
and cancellation, reload/draft restoration, signed-in editors. Native external
library loading, visual behavior and normal interaction require those user checks.
No timing improvement asserted; no full suite, commit or push in this slice.


## FS20b — scoped guest Text opening

Token-free guest-ready Text mounts without an account now request editor-framework
and tags through existing partial ensureGroups. Queue and direct mount paths reuse
one preparation helper; mount serialization, body transfer, draft restore and
reference parking remain unchanged. Signed-in/retained-token/account-backed/other
editor mounts retain full-runtime readiness. Guest discovery remains scoped.
Measured production closure in Node is29 feature scripts (17 framework plus tags
and storage dependencies), not26 as initially estimated in commentary. Text opens,
reopens with unchanged body/references, and issues no network request in the fixture.
This is mocked DOM/storage evidence; native events, visual layout and live services
are not covered.99 focused Node tests /9 files pass, no failures/skips/cancellations.
Log:outputs/fs20b-node.txt. Includes editor switches/controls/references/tags,
metadata, startup/guest idle, production Read/Find/Text closure and readiness gates.
Browser fixture:https://localhost:51888/tests/text-editor-partial.browser.html?v=2026-12-14.5
Expected PASS:7 checks. Real readiness helper with synthetic session/loader; no
mounting or writes. User normal checks pending:fresh guest Editor->Text, typing,
Refs and tags; reload and restore the draft; switch to HTML and back, then Login
and normal editor behavior. No agent browser execution or speed claim. No commit/push.


## FS20a — scoped guest Editor choices

Guest Editor menu now requests the existing editor-framework through the shared
runAction/ensureGroups partial path. Both playEditorSwitch and populateEditorList
avoid the full-runtime barrier for guest-ready discovery. Signed-in behavior and
all actual editor mounts retain the existing full barrier and lifecycle. No new
editor/data contracts or service writes. Source/session/picker ownership retained.
Actual production closure evaluated in Node:17 feature scripts; chooser lists
Text, HTML, Slides, Annotate, Collection and Event, no network requests or unrelated
Find/public-feed/publishing code. Repeat discovery reuses accepted scripts.
74 focused Node tests /8 files pass, no failures/skips/cancellations. Log:
outputs/fs20a-node.txt. Synthetic browser fixture:
https://localhost:51888/tests/editor-menu-loading.browser.html?v=2026-12-14.4
Expected PASS:9 checks. Uses real startup/shared loader, synthetic delivery/UI;
it does not mount an editor or contact a live service. User browser/manual gate
pending:reload guest CList, open Editor choices, select Text and HTML, verify
editing/switching, then Login and signed-in editor choices. Actual mounting still
promotes the common runtime intentionally; no first-editor speed claim yet.
No agent browser tests, full-suite run, commit or push in this slice.


## FS19 scoped search measurement complete

User repeated first-search observation with version2026-12-14.3. Exact report:
outputs/fast-startup-fs19c-first-search-user-2026-12-14.json.
Application request mark captured at15912ms. Code preparation555ms; search settled
2304ms. Difference1749ms includes request/normalization/render work, not network
latency alone. Find menu2344ms. Selected search adds13 scripts (52->65) and90951
known transfer bytes (641540->732491). Full common runtime remains deferred:phase
guest-ready and full-runtime marks null. Final65 scripts /732491 known transfer
bytes. Decoded1069155 bytes is a different quantity, not evidence of failed loading.

Guest idle3832ms; Login1184ms; FCP2194ms. User interaction delays before Find/search
are not startup delays. Single requested throttled desktop localhost observation;
settings not restated, no controlled repeated comparison or actual mobile evidence.
Settling alone does not prove result visibility, but the preceding user report had
already confirmed PASS:18 and normal functions. Functional gate and the missing
measurement gate are now complete. Prior126 implementation checks and75 observer
checks remain separate, overlapping scopes, not additive full-suite counts.
No new runtime changes, Node tests or agent browser actions in this recording step.


## FS19b functional confirmation / FS19c search observation repair

User reports PASS:18 checks and everything works. FS19b functional gate complete.
Exact report:outputs/fast-startup-fs19b-first-search-user-2026-12-14.json.
Version.2 Find choices2328ms; final65 scripts (core24 + scoped search41),732297
known transfer bytes; full-runtime marks null. firstSearch and search timing fields
are null, so do not claim a search code/settling duration from this report or infer
which provider was used from script count. User functional evidence is distinct
from timing. Guest idle3605ms/auth1184ms/FCP1684ms. Requested throttle/cache settings
not restated; desktop localhost, no actual mobile or repeated controlled evidence.

Observer had required a trusted provider click with nonempty Find input. Dialog-
submitted queries can bypass that capture. Actual interaction in this report is
unknown. Fix:Find emits a generic findSearchRequested mark only for opted-in
providers after query validation/duplicate suppression. Cold preparation recursion
passes a private prepared flag to avoid recording the same accepted request twice.
No query/provider text or credentials are placed in marks. The observer uses the
first application request mark after Find, with resources filtered to its timestamp;
this supports both input and dialog submission. Report source identifies the
application mark. Runtime request ownership/dispatch/loading paths are unchanged.

75 focused Node checks /8 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs19c-observation-validation.txt. Includes cold mark deduplication,
modal acceptance, passive observer fallback/privacy/arithmetic, production search
closures, pagination, metadata, Read and HTML syntax/path regressions. Not a new
full suite or agent browser test. No live searches made by the agent.

Repeat only the measurement:
https://localhost:51888/tests/first-search-baseline.browser.html?v=2026-12-14.3
Fresh private guest, Regular3G + Disable Cache:Start observation -> Find -> enter
one query -> OpenAlex -> wait for results -> Stop/copy. Dialog submission is now
supported too. Keep one search per run without changing query/provider mid-flight.
Expect source.3, firstSearch.source='application request mark' and non-null code/
settled timing. Settled can include empty/error outcomes; user confirms results.
The existing functional pass stands; timing gate pending.


## FS19b — guarded public searches on scoped readiness

User authorized the next slice after FS19a. Only OpenAlex and Commons opt into
partialSearch metadata. The catalog validates this optional boolean and rejects
opt-in for login/account-required providers. It is dependency metadata, not access
authority. Existing visibility, session and request-context checks remain required.

When an opted-in provider is first selected by a token-free guest at guest-ready,
Find prepares navigation plus that provider group through the existing partial
ensureGroups path. Navigation binds before dispatch; selected query/target/panel/
account/session guards still reject stale preparation. Registered handlers retain
captured request contexts, pagination and reader invalidation. Code preparation
errors keep existing visible error/retry behavior. No new dispatcher/loader, group
metadata ordering or service requests during menu discovery.

Each audited provider closure41 scripts total,13 beyond Find choices28 (core scripts
are additional). OpenAlex246643 /Commons246843 raw source bytes. Source audit:
outputs/fast-startup-fs19b-search-source.json. Other provider implementations are
not loaded by this selection. Signed-in, retained-token and unaudited providers
keep existing full-runtime readiness. Google, DuckDuckGo and OASIS are not newly
opted in. Normal shared row actions may prepare tools via the prior captured path;
reader promotion/reset protections from FS18b remain.

126 focused Node tests /15 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs19b-focused.txt. Actual41-module closures evaluate and render
one OpenAlex/Commons result each with mock DOM/parser/HTTP. Tests also cover metadata
validation, captured query, stale session, explicit retry, existing search/pagination,
Read/row/navigation regressions and observation privacy/arithmetic/HTML paths.
Not a new full suite, native rendering/sanitization or live provider test.
No agent browser/account/service writes. User gates pending.

User fixture:
https://localhost:51888/tests/search-partial.browser.html?v=2026-12-14.2
Expected PASS:18 checks. Real Find/catalog/reader lifetime; mocked views/delivery/
search operations. Normal guest:OpenAlex and Commons show results; test Load more
when available, expand/open controls and Write about this, then Read/Editor/Login.
Signed-in searching should still work. Other providers retain their existing path.

New first-search observation:
https://localhost:51888/tests/first-search-baseline.browser.html?v=2026-12-14.2
Fresh private guest, Firefox Regular3G + Disable Cache. Start observation, wait
Guest ready, click Find, enter a query in the Find input, then click OpenAlex (start
with that provider). When results appear, Stop and copy. Manual nonempty query
selection is required to measure dispatch; a modal-entered query is not an observed
provider click. Query text/results/URLs are never recorded:only a fixed provider
key, times and resource counts. The app's requested search itself contacts the
provider normally. No automatic observer search or click.

searchCodeWaitMs measures scoped preparation; searchSettledWaitMs includes request/
normalization/render completion and may include empty/error outcomes. User confirms
results separately. Full-runtime marks can remain null. App source version.2;
no speedup or live-search success claimed before user evidence.

## FS19a user confirmation

User reports PASS:9 checks and normal CList performs correctly. Exact first-Find
report:outputs/fast-startup-fs19a-first-find-user-2026-12-14.json.
Find-menu code wait2330ms,28 additional scripts (24->52),228400 additional known
transfer bytes (280442->508842). Common runtime remains deferred:guest-ready and
full-runtime marks null. Guest idle3559ms, auth1141ms, FCP1515ms; DOM availability
observed1206ms is a distinct measurement.27 preload entries do not add27 unique
scripts. Final640457 known transfer bytes includes resources completed after the
menu-code checkpoint; do not label that difference rendering latency without
further evidence. Requested Regular3G/Disable Cache not restated; single desktop
localhost observation, no actual mobile or repeated controlled comparison.
FS19a functional and timing gates complete. Prior82 Node checks are separate.


## FS19a — Find provider choices on explicit readiness (2026-12-14)

User requested continuation of startup work after scoped Read loading. Guest Find
now uses the existing find-framework group through the same captured runAction
explicit-group path as guest Read. Signed-in Find and other tools keep their prior
barrier. No new loader, group metadata or service permission rule. CSS21 retains
normal toolbar appearance, including Accounts/Me, with native startup guards.

Production closure28 scripts /158703 raw source bytes, versus165 common scripts:
outputs/fast-startup-fs19-find-menu-source.json. Includes legacy editor/reference
and reader-menu prerequisites; this is the declared closure, not a minimality
claim. Actual modules mount the input and four public choices (DuckDuckGo, Commons,
OASIS, OpenAlex); Google remains gated. No search/API request or provider handler
is installed merely by opening choices. Collections, publication and public-feed
catalog remain absent on first Find. Searching still uses the existing full-runtime
fallback; separating provider execution is a later audited slice.

82 focused Node tests /9 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs19-focused.txt. Includes actual production28-module closure
and mounted choices in a mock DOM, generic readiness/session/style/failure guards,
menu binding, normal Find controller regressions, Read/public-feed regressions,
observer arithmetic/privacy and HTML syntax/path checks. Not a new full suite or
browser/live-service evidence. No agent browser or account/service writes.

User fixture:
https://localhost:51888/tests/find-menu-loading.browser.html?v=2026-12-14.1
Expected PASS:9 checks (real startup/loader with synthetic delivery/session/UI).
Normal fresh-guest:Find opens input and public choices, query prompt and a public
search still work. Check transition to Read, Editor and Login/signed-in behavior.
Existing toolbar normal-colour rule should remain; visual confirmation of its
latest broadening has not been separately reported.

First-Find observation:
https://localhost:51888/tests/first-tool-baseline.browser.html?v=2026-12-14.1
Fresh private guest, Firefox Regular3G + Disable Cache. Start observation, wait Guest
ready, manually click Find. Stop after choices appear, BEFORE selecting a provider
or searching. Probe now records findMenuReadyMarkMs/findMenuWaitMs and
resourcesAtFindMenuReady. Full-runtime marks can remain null. Source version should
be2026-12-14.1 (cache tag, not a commit). Code readiness is distinct from visible
panel timing; user confirms appearance separately. No speedup claim until measured.
The first-feed observer and application reading path remain unchanged.


## All toolbar buttons retain normal appearance

User still saw Accounts/Me dimmed because the prior rule covered only controls
with the initial startup marker. Supersede that rule with .command button:disabled,
covering every toolbar button, including account-dependent controls. Opacity stays1
and cursor stays pointer; native guards remain. Other panels' disabled styling is
outside this toolbar correction. Canonical CSS and generated shell synchronized;
CSS cache tags2026-12-13.21.16 focused checks pass (outputs/toolbar-button-appearance-validation.txt).
No agent browser run; user visual confirmation pending. Runtime loading unchanged.


## Startup toolbar appearance

User confirms simultaneous button appearance and requests no initial grey-out.
Canonical interface.css and generated shell.css now keep normal opacity/cursor
for .command .btn[data-startup-disabled]:disabled. The actual disabled guard remains
until handlers/readiness are safe. The startup marker persists through lock and
is removed by shared releaseControl on enable, so ordinary later disabled/busy
buttons retain their existing styling. No service-specific styles or button design.

Shell/full CSS and startup cache tags updated to2026-12-13.20.44 focused Node checks
/6 files pass (outputs/startup-button-appearance-validation.txt), including generated
CSS synchronization, guarded buttons, marker cleanup, menus and guest startup.
LF verified for edited CSS/JS. No browser or new full-suite validation. User visual
check:reload normal CList and confirm the initial toolbar stays normally coloured
through startup. No new timing run or fixture is needed for this appearance change.


## Initial toolbar visibility correction

User observed Find before Read. Read had inline display:none in index.html and
waited for session-driven updateUIVisibility; Find/Load/Save/Editor were already
visible in the shell. Read now uses their same initial HTML contract:visible,
disabled data-startup-disabled until the existing guarded menu handler/readiness
path enables it. No eager feature downloads, handlers, CSS or group policy changed.
Account/session-dependent controls retain their existing visibility rules.

40 focused Node checks /5 files pass, no failures/skips/cancellations:
outputs/startup-menu-visibility-validation.txt. Existing initial-button safety
checks now include Read and verify these permanent controls are not hidden. Startup,
menu ownership and real scoped Read tests also pass. No agent browser run or new
full-suite validation. User visual gate:reload https://localhost:51888/ (hard reload
if HTML is cached) and confirm Read/Find/Load/Save/Editor appear together; Read still
opens choices after its usual guarded preparation. No additional fixture needed.
FS18b's remaining browser confirmation stays a separate gate.


## FS18b functional gate complete

User confirms the partial-feed fixture passed (15 checks) and all requested normal
CList checks were OK:articles, expand/collapse, keyboard navigation, Write about
this and signed-in reading. This is user browser/live application evidence, distinct
from268 prior focused Node checks and the recorded timing report. FS18b functional
and measurement gates are complete. No new runtime change, automated test run or
agent browser action was performed for this recording update.

Current confirmed result:guest idle24 scripts; Read choices add27; public reading/
navigation adds13 more (64 total). First-feed observation:menu2216ms, additional
code544ms, feed attempt settled2376ms. Full common runtime stays deferred until a
tool needs it. Actual mobile/5G and repeated controlled timing evidence remain
pending. Future work should be selected explicitly; no new runtime slice started.


## FS18b user timing result — functional confirmation still pending

User supplied first-feed report, app version2026-12-13.19:
outputs/fast-startup-fs18b-first-feed-user-2026-12-13.json.
Read-menu wait2216ms; feed code wait544ms; feed settled2376ms. The1832ms between
code readiness and settling includes request/normalization/render completion; do
not call it network latency alone. Settling can include a handled error, so this
report does not establish article visibility or successful service response.

Read menu adds27 scripts (24->51). Feed selection adds13 (51->64) and88158 known
transfer bytes (636486->724644). Full common runtime remains deferred:phase is
guest-ready and featuresReady/sharedRuntime marks are null. Total64 unique scripts
is core24 plus scoped reading40, not all189.38 preload entries are part of the
reported resource accounting, not38 additional unique scripts. Final known bytes
724644; decoded868933 is a different quantity and may reflect resource timing/cache
and encoding details. Do not infer failure from decoded bytes exceeding transfer.

Guest-ready3551ms, auth1132ms, FCP1573ms; those are distinct from DOM availability
observed1206ms. Read requested7545ms, feed13115ms; user interaction intervals are
not loading delays. Requested Regular3G/Disable Cache not restated. Single desktop
localhost run, no controlled repeated A/B or actual phone evidence.

Timing evidence recorded; user has not yet reported PASS:15 for the partial-feed
fixture or confirmed articles, expand/collapse, keyboard navigation, Write about
this and signed-in reading for FS18b. Do not mark its functional gate complete or
start another runtime slice before those checks. Prior268 focused Node pass remains
separate evidence; no new runtime edit, test run or agent browser action here.


## FS18b — public-feed reading without full common runtime

User authorized proceeding after FS18a. A token-free guest in guest-ready, selecting
a public collection (no personal database), now requests explicit navigation and
public-feeds groups via ensureGroups(...,{partial:true}). Existing shared loader,
styles and ownership checks are reused. Both runAction's explicit selection and
partial ensureGroups use the same preparation helper. Partial selection requires
explicit IDs; default ensureGroups behavior remains the full-runtime barrier.

Actual audited closure40 scripts /242646 raw source bytes total including menu27:
13 additional feature scripts after Read choices. Source audit:
outputs/fast-startup-fs18b-public-feed-source.json. Includes existing navigation,
annotation-context dependencies and public requests/reader/presentation. Declared
editor/reference dependencies remain; no claim of theoretical minimum. Normalized
content, captured reader context, request abort/rows and existing API URLs stay on
the same path. Navigation is activated after scoped code preparation, including
when a concurrent earlier reader expired. No full afterFeatures callback claim.

Signed-in/personal-database/retained-token paths keep existing readiness behavior.
In particular, a locally expired session with a leftover token does not use this
fast path. Annotation discovery dependencies remain available on the old path.

Shared entry actions such as Write about this/Collect/Share can promote the common
runtime when required, retaining the captured row/session before/after preparation.
Native reading/expand/browser actions do not promote it. Guest startup completion
must not reset an already-present guest reader when a later tool promotes runtime;
production completion now applies that guest UI once per startup controller. Normal
session restoration/logout still own their explicit guest reset. Captured ownership
prevents a late action after session or row replacement. No automatic write retries.

Validation:172 focused Node tests /24 files pass;96 additional service-reader tests
/4 files pass (268 checks total across disjoint scopes). Logs:
outputs/fast-startup-fs18b-focused.txt and fast-startup-fs18b-other-readers.txt.
Actual40-module closure evaluates and renders one real shared feed row against a
mock DOM/parser/network; unrelated Find, collections and publishing stay undefined.
Tests cover partial selection, stale sessions, retained-token compatibility, row
actions/promotions and guest completion, plus reader/account/editor regressions.
An old LocalRSS order assertion assumed interface.js followed feature scripts;
it now tests real resolved service/reader dependency order after FS13 staging.
No full-suite, native-browser, sanitizer or live-service validation is implied.
No agent browser/account/service writes. Browser/normal/timing gates pending.

User fixture:
https://localhost:51888/tests/public-feed-partial.browser.html?v=2026-12-13.19
Expected PASS:15 checks (real entry/startup/loader, mocked scripts/session/transport).
Normal fresh-guest:Read choices -> public feed -> articles. Check expand/collapse,
keyboard navigation and Write about this; the latter may prepare common tools but
must still act on the original entry. Check Find/Editor, Login and signed-in reading.
No new account required.

New first-feed observation (does not click controls):
https://localhost:51888/tests/first-feed-baseline.browser.html?v=2026-12-13.19
Fresh private guest, Regular3G + Disable Cache. Start observation, wait Guest ready,
click Read, choose a public feed (prefer a regular collection rather than the
multi-repository CList Changelog), wait for articles, Stop and copy. Source version
should be.19. firstFeed records timing only, never feed identity. feedCodeWaitMs
measures scoped code preparation; feedSettledWaitMs also includes transport/render
completion and can include handled failures. Confirm articles appeared separately.
resourcesBeforeFeed/resourcesAtFeedCodeReady distinguish the additional payload.
Full-runtime marks can stay null until another tool requires them. No new speedup
claimed before user measurements. Existing first-Read observer remains available.

## FS18a user confirmation

User reports PASS:11 checks; Read choices, feed reading, other tools and Login work.
Exact report:outputs/fast-startup-fs18a-first-read-user-2026-12-13.json.
Read-menu wait2221ms;27 additional scripts (24->51),227139 additional known transfer
bytes (279523->506662). The earlier full-common readiness wait was19660ms with165
scripts /1091829 additional known bytes. These are different readiness scopes:
menu availability now avoids the common runtime; no claim about feed rendering
speed yet. featuresReady/sharedRuntimeWait remain null as designed.26 preload
resource entries appear in this run; unique JS count remains51, not77. Do not infer
general duplication/cache behavior. User normal checks confirm menus/reading work.
Guest idle3626ms, form1142ms, FCP2033ms. Requested Regular3G/Disable Cache not restated;
single desktop localhost observations, not actual mobile or repeated controlled A/B.


## FS18a — separate the guest Read menu prerequisite closure

Authorized FS18 proceeds incrementally. The first slice separates opening Read
choices; feed loading remains the next slice. Guest Read now passes the explicit
public-feed-presentation group to existing startup.runAction. That group already
requires reader-menus/public-feed-catalog/localrss-shared. Shared loader resolves
its declared closure:27 scripts /157873 raw source bytes, instead of the165-script
common runtime. Source audit:outputs/fast-startup-fs18-read-menu-source.json.
No new group, file moves or duplicate loading algorithm. Existing editor/reference
prerequisites remain in that closure;27 is audited, not a claim of a theoretical
minimum. Feature inventory/common selection counts are unchanged.

runAction's optional groups selection prepares explicit audited groups/styles
without resolving full-runtime readiness or running full afterFeatures callbacks.
Default/null keeps the legacy full-runtime path. Shared action generation and
session/attachment guard still reject retired controls before/after preparation.
Only logged-out Read selects this partial path; signed-in Read and all other menu
actions keep their existing path. Repeated Read reuses code; a later ordinary tool
promotes the normal runtime without repeating accepted modules. Preparation errors
stay visible; a new explicit action retries failed code, never an automatic action.

Scope limit:selecting a feed still uses public-feeds' existing ensureGroups/full
runtime fallback. FS18b will audit public-feed rendering/navigation prerequisites
before changing it. Do not claim full reader or individual-service isolation from
this menu slice. Keep current reading behavior while testing the new boundary.

125 focused Node tests /20 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs18-focused.txt. Includes actual production27-module closure
evaluation and public-choice mounting with mocked DOM/fetch (one mocked collection
list request), plus menu binding, ownership/retry, observer arithmetic, reader and
public-feed/account/editor regressions. Not a browser or live API claim, and not a
new full suite. Actual closure excludes Find, publishing and collection runtime;
public-feed reading implementation itself is not loaded by this first menu action.

User fixture:
https://localhost:51888/tests/read-menu-loading.browser.html?v=2026-12-13.18
Expected PASS:11 checks, real startup/loader with synthetic scripts/session/UI.
Then fresh-guest normal Read should open public collection choices. Selecting a
feed should still work through the existing fallback. Check Find/Editor and Login/
signed-in reading after this partial preparation; no new account required.

Repeat first-Read observation, fresh private guest, Regular3G + Disable Cache:
https://localhost:51888/tests/first-tool-baseline.browser.html?v=2026-12-13.18
Start observation; wait Guest ready; click Read manually; Stop after choices appear,
BEFORE selecting a feed. New readMenuWaitMs/readMenuReadyMarkMs and
resourcesAtReadMenuReady measure code readiness separately. Full featuresReady and
sharedRuntimeWaitMs can remain null on this path. Existing fields retain their
full-runtime meaning. Source version should be2026-12-13.18. Panel rendering/service
success is user evidence, not established by the code-ready mark. No speedup claimed
yet. Browser/normal/timing gates pending before the next Read dependency slice.


## FS17 first Read measurement — common-runtime bottleneck

User supplied first-tool Throttled guest report, app version2026-12-13.16:
outputs/fast-startup-fs17-first-read-user-2026-12-13.json.
Read requested8652ms; shared runtime ready28312ms:19660ms wait. Before request24
scripts /278694 known transfer bytes; at shared readiness189 /1370523. Increment:
165 scripts /1091829 known transfer bytes. This confirms the existing common-runtime
barrier is a substantial first-use cost; moving it off idle startup did not remove
it. No causal/repeated-run claim beyond this single desktop localhost observation.
Requested Regular3G/Disable Cache settings were not restated by user.

Guest idle3942ms and Login1135ms; FCP3331ms in this report, not the same measure as
DOM/handler observation1205ms. At user Stop45142ms, final known transfer1499175 bytes,
128652 beyond shared readiness without more script entries. Do not attribute those
extra resources or the interval after readiness to rendering without resource or
manual evidence. Shared readiness is not panel appearance or service success.
The report does not separately confirm when the Read panel appeared; earlier FS16
user functional confirmation remains distinct. No runtime edits/new tests in this
recording update; prior21 observer-focused Node checks remain prior evidence.

Next recommendation (FS18 proposal):audit the Read action's dependency closure,
separate reader/public-feed choices and reading prerequisites from unrelated common
tools, and route Read through explicit group readiness using the existing shared
loader and captured action/session guards. Keep the full-runtime fallback for
unmigrated actions and preserve Login/signed-in account behavior. Do not claim
individual service isolation until actual dependencies and initialization are
verified. No implementation of FS18 authorized by this result alone.


## FS17 — first-tool observation before the next dependency split

After FS16 confirmation, measure the cost moved to first tool use before selecting
a finer common-tool split. New tests/first-tool-baseline.browser.html reuses the
startup observation approach and stays active after guest-ready. It passively
records the first trusted manual Read/Find/Editor click, resources before that
click, the shared featuresReady mark and sharedRuntimeWaitMs, and resources at that
mark and at user Stop. No automatic clicks, credential/storage changes or service
requests are made by the observer. The normal requested tool can make its usual
requests; do not confuse that with a synthetic fixture.

Shared readiness is not panel rendering or a successful service request. The user
stops after seeing the requested panel. Only fixed tool names, timings and counts
are recorded; no account data, input text, URLs or resource names. Listener cleanup
runs on Stop/restart/page exit. An already-prepared runtime asks for a fresh guest
run. Observation times out after120 seconds and does not report PASS/FAIL.

21 focused Node tests /3 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs17-observer-validation.txt. Includes passive/manual click
filter, report privacy, readiness arithmetic, cleanup, HTML syntax/local paths and
guest lifecycle regressions. Not browser evidence or a new full suite. App runtime
unchanged; startupScriptVersion remains2026-12-13.16.

User measurement:
https://localhost:51888/tests/first-tool-baseline.browser.html?v=2026-12-13.17
Use a fresh private guest session, Firefox Regular3G with Disable Cache. Click
Start observation; wait for Guest ready. Click Read manually inside the embedded
app. After the reader choices/panel appear, click Stop observing and copy the
report. Start with Read, then decide whether Find/Editor comparison is needed.
Keep the browser/tab visible; frame sampling and scheduling add overhead. Report
whether the panel worked, separately from timing. No app changes or normal-test
rerun are required by this measurement-only step.

## FS16 user confirmation

User reports PASS:33 checks; guest tools, Login and signed-in functions work.
Exact report:outputs/fast-startup-fs16-throttled-guest-user-2026-12-13.json.
Version.16 guest-ready3919ms vs4947ms (-1028ms); basic3919ms and core-ready3915ms.
Login1122ms essentially unchanged.24 scripts /278694 known transfer bytes; FCP and
full-tools marks null (unavailable and intentionally unrequested respectively).
Pane/Read observed1205ms. Functional gate complete. Requested throttled settings
not restated; desktop localhost, no actual mobile or repeated controlled A/B.
Prior142 focused Node tests remain separate evidence; no new runtime change from
recording this report. Idle payload remains about80% below FS13 automatic loading.


## FS16 — reuse the managed core paint opportunity

After FS15, the remaining shell-to-basic interval was1023ms. Managed core already
offers a two-frame paint opportunity before its downloads, but startup then waited
for another two frames before session work. Record a private boolean in the core
bootstrap, exposed as hasPaintOpportunity(), only after its paint promise settles.
Plain guest startup can reuse that opportunity instead of repeating the wait.

This is scheduling, not skipping session restoration. The core initial paint and
all guest/session/ownership checks remain. The shortcut requires managed-core paint,
no valid locally saved session and no query/hash intent. Signed-in, incoming URL,
unmanaged/standalone paths keep the original startup paint wait. It does not assert
actual pixels were painted. Guest no-feature-download policy remains unchanged.

142 focused Node tests /18 files pass, no failures/skips/cancellations:
outputs/fast-startup-fs16-focused.txt. Tests cover the managed paint gate, production
shortcut conditions, idle and first-use flows, authentication, session restoration,
transport, HTML paths/syntax and styles. Not a new full suite; last full checkpoint
remains FS12's2303 tests. No agent browser, account or service writes.

User fixture:
https://localhost:51888/tests/guest-idle.browser.html?v=2026-12-13.16
Expected PASS:33 checks, with mocked delivery/session/UI and real startup/loader.
Confirm guest tools, Login and signed-in behavior. Repeat fresh guest Regular3G +
Disable Cache, no tools selected:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.16
Expect version.16, guest-ready and full-tools mark null. Compare basic/idle with
coreDownloadReady; no timing improvement claimed before user measurement.
Browser/normal/timing gates pending. Source payload/feature-group counts unchanged.

## FS15 user confirmation

User reports PASS:31 checks and confirms guest tools, Login and signed-in functions.
Exact version.15 report saved:
outputs/fast-startup-fs15-throttled-guest-user-2026-12-13.json.
Guest-ready4947ms vs6980ms, a2033ms (~29%) earlier idle checkpoint. Basic and idle
marks now coincide; Login1121ms vs1127ms essentially unchanged.24 scripts /278222
known transfer bytes; no payload reduction from this paint-wait change. Full-tools
mark intentionally null; FCP unavailable/null is not zero or evidence of no paint.
Pane/Read observed1206ms; core2279->3924ms, shell3924ms. Requested Regular3G with
Disable Cache not restated; desktop localhost, no controlled repeated A/B or actual
mobile evidence. User functional gate complete; prior139 focused Node checkpoint
remains separate from this user evidence.


## FS15 — remove redundant idle paint wait

After FS14 confirmation, inspect the basic-to-idle delay. The early guest checkpoint
still awaited an extra two-frame paint opportunity intended to precede background
feature work. Since confirmed idle guests do no such work, skip that extra wait.
The initial shell paint before session work remains. Signed-in, incoming URL and
already-requested tool paths keep background preparation behavior. Session settling
and the second captured guest check remain; no readiness or security check removed.

139 focused Node tests /18 files pass (outputs/fast-startup-fs15-focused.txt), no
failures/skips/cancellations. Shared cases check the retained initial paint, no idle
feature downloads, action during the initial paint, later preparation, session/
credential guards and signed-in behavior. This is focused, not full validation.
No agent browser or live-service activity; no measured speed improvement yet.

User fixture:
https://localhost:51888/tests/guest-idle.browser.html?v=2026-12-13.15
Expected PASS:31 checks. Synthetic delivery/session/UI with real startup/loader.
Then check guest tools and Login/signed-in behavior. Repeat fresh guest Regular3G
with Disable Cache, no tool selection, at:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.15
Expect version.15, guest-ready, featuresReadyMarkMs null. Compare guestIdleReady
with basicReady; do not treat the earlier two-second gap as entirely caused by
animation frames until measured. Payload policy/counts are unchanged from FS14.

## FS14 user confirmation

User reports PASS:29 checks; guest Read/Find/Editor and Login/signed-in functions
work. Functional gate complete. Exact report saved in
outputs/fast-startup-fs14-throttled-guest-user-2026-12-13.json.
Version.14 guest-ready, form1127ms, basic4948ms, idle6980ms.24 scripts /277978
known transfer bytes versus FS13's189 /1368216:about80% less known idle transfer.
This compares completed idle loading with the previous automatic full runtime;
it does not prove faster full-tool readiness. First tool still prepares common
runtime. Form timing essentially unchanged (1139->1127ms). FCP is null/unavailable,
not zero or evidence of a blank screen. Pane/Read DOM observed1207ms.

Core2280->3917ms; basic-to-idle gap2032ms. Requested Firefox Regular3G/Disable Cache
repeat; settings not restated. Desktop localhost, not actual mobile or controlled
repeated A/B. No agent browser operation. Actual mobile measurement still pending.


## FS14 — guest runtime on request (2026-12-13)

User authorized reducing unused guest tools after FS13 confirmation. A confirmed
local guest session, with no query/hash URL intent, now pauses before foundation
and common feature downloads. Welcome Read HTML, panes and Login/Register remain
available. No idle automatic feature downloads or full feature styles are needed.
The existing16 eager and8 staged core scripts still load; this is not a zero-JS app.

New guest-ready startup phase means the basic interface is ready but full-runtime
barriers remain pending. It is distinct from ready. afterFeatures callbacks wait
for real runtime readiness; they do not run against missing APIs. The first Read,
Find, Load, Save or Editor action uses existing captured runAction/ensureGroups
paths to resume the same shared loader. Current common tool dependencies still
require the165-script shared runtime as one closure on first use. This slice moves
that closure to first request; it does not make each common tool independent.
Existing service/editor on-demand groups remain independent as before.

Login/Register form opens without promotion. Submit loads credential/storage
prerequisites only; accepted login resumes the runtime before guarded post-login
setup. Captured session/ownership and no-replay rules remain. Concurrent requests,
actions arriving before the idle checkpoint, changed action owners, failure/retry
and foundation barriers are covered. Requested barriers can wake deferred loading
without making session restoration wait for its own full-runtime completion.

Signed-in startup remains automatic. Any nonempty query/hash conservatively keeps
the existing startup path, preserving incoming/OAuth URL handling without recording
or parsing invitation secrets into progress state. Failed/restoring sessions are
not treated as confirmed idle guests. No account/data/permission shape changes.
CListAppStartupState adds guest-ready only; credentials remain outside presentation
state. Shared loader algorithms, selection policy and source filenames are reused.

Validation:138 focused Node tests /18 files pass, no failures/skips/cancellations,
outputs/fast-startup-fs14-focused.txt. Includes production idle/URL policy, real
startup/loader, early credential flow, signed-in restoration, barriers/ownership,
transport, manifest, styles and browser-inline syntax/path checks. Not a new full
suite; the last full checkpoint remains FS12's2303 tests. No agent browser, account
or live-service operations. Browser/normal/timing gates pending.

User browser fixture:
https://localhost:51888/tests/guest-idle.browser.html?v=2026-12-13.14
Expected PASS:29 checks. Real startup/shared loader with synthetic script delivery
and mocked sessions/UI; no storage, credentials or service writes.

Normal gate:in a fresh logged-out app check panes/welcome/Login/Register; first
Read/Find/Editor use should prepare tools and then work. Reload as guest before
checking Login itself, so credential preparation is exercised without a prior
tool request. Check signed-in Accounts, reading and editors after logging in.
Registration Cancel suffices; no new account is required.

Repeat Firefox Regular3G + Disable Cache, fresh guest, without clicking tools:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.14
Expect version2026-12-13.14 and startupPhase guest-ready. guestIdleReadyMarkMs is
the new basic stopping point; featuresReadyMarkMs should remain null because tools
were not requested. The probe now ends on guest-ready instead of waiting60 seconds
for intentionally unrequested tools. Send the report before testing actions.
Compare payload and form/idle readiness with FS13; do not compare guest-ready to
full-tools ready as if they meant the same thing. No measured speedup claimed yet.

Source audit:outputs/startup-fs14-source-audit-2026-12-13.json. Its guestScripts165 /
981163 raw bytes remains the POTENTIAL common guest selection on first tool use,
not automatic idle loading. Source inventory386 feature scripts /84 groups,
414 owned scripts and16 eager +8 staged core scripts is unchanged. An untouched,
confirmed idle guest requests zero feature scripts after core. Action requests,
URL intent or authenticated restoration can legitimately load more.


## FS13 user validation and throttled result

User reports PASS:24 checks and confirms normal CList Login and other functions.
FS13 functional gate complete. Exact supplied report saved:
outputs/fast-startup-fs13-throttled-guest-user-2026-12-13.json.
Version2026-12-13.13, guest session, startup ready. Requested repeat was Firefox
Regular3G + Disable Cache; user did not restate settings. Desktop localhost evidence,
not actual phone/5G or a repeated controlled A/B test. No runtime changes or new test
execution in this recording update;128 focused Node pass remains prior evidence.

| Checkpoint | FS12 | FS13 |
|---|---:|---:|
| First contentful paint |295ms|372ms|
| Pane/Read availability first observed |1205ms|1205ms|
| Guest form ready |1125ms|1139ms|
| Basic controller ready |4148ms|5057ms|
| Full tools ready |26858ms|27456ms|
| Scripts completed at form readiness |21|16|
| Known transfer at form readiness |271542 bytes|106200 bytes|

At form readiness, known transfer fell165342 bytes (~61%). This supports the staged
download separation; form time itself is essentially unchanged (+14ms). It is not
an overall startup speedup:paint+77ms, basic+909ms, full tools+598ms. Pane observation
unchanged. Source costs and measured known transfer are different quantities.

Late core started2389ms, ready4030ms, a1641ms interval. The form was ready1250ms
before late core began; that interval includes remaining early loader scripts and
paint scheduling, not just the requested paint opportunity. Do not attribute it
entirely to two frames or assume it is wasted CPU time without further evidence.
Final189 scripts /1368216 known transfer bytes; eventual tools payload remains.

Next proposed slice:reduce the guest's165 common feature scripts by loading
unrequested tools only when needed. Audit dependencies and reuse existing action
readiness/loader paths; preserve reading, Login/Register Submit and signed-in
restoration. Keep registration distinct from initialization or remote requests.
FS14 implementation remains unstarted; no new authorization inferred from a test
report. Actual mobile evidence remains pending.


## FS13 — staged core downloads (2026-12-13)

User authorized the next slice after confirming FS12's16 checks and normal CList.
Eight larger core scripts moved from eager script tags into app-core-scripts JSON:
app-startup, local-kvstore, utilities, ui, kvstore, session-lifecycle-view,
session-lifecycle and interface. Script order and filenames are preserved.

Small early core-loading controller/view reuse createFeatureLoader and the same
loadStartupScript transport, extracted unchanged into script-loading.js. No second
script-evaluation or retry implementation; no lookahead/preloads for late core.
Pane/form modules still execute first. Two animation frames give the interface a
paint opportunity before late requests begin; this is not a visibility guarantee.
Both guest and signed-in sessions use this download staging.

app-startup registers its controller before interface.js, so interface callbacks
still bind to the existing startup lifecycle. Automatic startup is held until all
eight core scripts finish. The bootstrap then starts the normal session/account/
feature sequence. Login/Register Submit keeps FS12's private wait and source guard.
No changes to credentials, account records, service policy or guest feature groups.
All165 common guest feature scripts still load later; total tools are not yet a
smaller payload. Further guest demand loading is a separate incremental step.

Retry on definite network failure retains accepted code through the shared loader.
Evaluation errors/timeouts require Reload. Early failure feedback uses standard
buttons before ui.js exists; a missing early dependency also gives visible Reload
feedback. No automatic writes or credential retries.

Validation:128 focused Node tests /17 files pass, no failures/skips/cancellations,
outputs/fast-startup-fs13-focused.txt. Includes real transport, staged startup,
guest/signed-in account restoration, form guards, manifest policy, styles and all
browser inline syntax/local-script paths. This is focused validation, not a new
full suite. Last full checkpoint was FS12's2303 tests; no agent browser/service
operations. Browser and normal application gates remain user-pending.

User browser fixture:
https://localhost:51888/tests/core-loading.browser.html?v=2026-12-13.13
Expected PASS:24 checks:16 shared synthetic plus8 native local-script checks.
Native stage verifies no late test-script request/effect before its controlled
paint gate, then ordered single execution with the actual classic transport.
It does not load the production app or establish startup speed.

Normal:reload https://localhost:51888/ and check panes, Login/Register (including
opening/typing while tools load), and signed-in Accounts/reading/editors. No new
registration required. Repeat Regular3G + Disable Cache, Throttled guest:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.13
Expect startupScriptVersion2026-12-13.13; probe now resolves it from the core
manifest and records coreDownloadStartMarkMs/coreDownloadReadyMarkMs. Compare
resourcesAtGuestAuthReady with FS12's21 scripts /271542 known transfer bytes,
alongside form/pane/paint timing. No measured improvement claimed yet.

Source audit:outputs/startup-fs13-source-audit-2026-12-13.json. Initial eager JS
16 scripts /52,749 raw bytes, versus FS12's21 /216591. Late core8 /167,787
raw bytes. Form execution prerequisites remain11 /38205.414 owned JS files include
three new startup modules;386 feature scripts /84 groups and165 common guest
scripts are unchanged. Raw source counts exclude HTML/CSS/images and do not
predict transfer size. Overall payload gains loading machinery, so no total-byte
reduction or full-tools speedup is implied by the early download reduction.


## FS12 user validation and throttled result

User reports PASS:16 early-form browser checks and confirms normal Login/Register
and other CList functions. FS12 functional gate complete. This is user evidence;
no agent browser execution or new automated test run for this recording update.
Full Node checkpoint remains2,303 tests /272 files.

Exact version2026-12-13.12 report saved:
outputs/fast-startup-fs12-throttled-guest-user-2026-12-13.json.
Requested repeat uses Firefox Regular3G + Disable Cache; user labels it Throttled
guest, without restating those settings in this reply. localhost desktop evidence,
not an actual phone/5G measurement or controlled repeated A/B comparison.

| Checkpoint | FS11 | FS12 |
|---|---:|---:|
| First contentful paint |340ms|295ms|
| Pane handlers/buttons and Read DOM first observed |403ms|1205ms|
| Later shell controller mark |2348ms|3120ms|
| Basic controller ready |3488ms|4148ms|
| Guest form available |3488ms|1125ms|
| Full tools ready |26284ms|26858ms|

Guest form availability is2363ms (~68%) earlier in these observations; it now
precedes the broad-core basic mark as designed. Full tools are574ms later, not
faster. Pane/Read observation is802ms later:investigate if repeatable; polling and
main-thread scheduling can delay observation, and this does not establish when
controls first became interactive. Paint is45ms earlier. No causal or statistical
claim from one run per version.

At guestAuthReady the browser already reports all21 initial scripts downloaded,
271542 known transfer bytes (same counts/bytes as basicReady), despite only11
script execution prerequisites for the form. Thus reduced execution dependency
is not reduced early network volume. Final186 scripts /1363371 known transfer
bytes; no preload entries reported. Do not infer general preload support/cache
behavior from zero entries in this particular run.

Next recommendation:separate the early shell/form download phase from broad core
downloads, then keep unused guest tools on demand. Preserve Submit promotion,
ordered execution, signed-in restoration and existing shared loader algorithms.
This is a proposed next slice, not authorized or implemented by this result.
Actual mobile evidence remains pending.


## FS12 — early Login/Register form (2026-12-13)

Automated validation:2,303 Node tests across272 files pass, no failures/skips/
cancellations (outputs/fast-startup-fs12-node-validation.txt). Focused early form,
submit, core, manifest and HTML checks59 pass;183 service-profile checks also pass.
The full rerun includes the corrected current manifest counts after extracting
three form modules; immutable historical snapshots and byte-codec fixtures remain
unchanged. No agent browser or live login/service operations. User16-check browser,
normal CList and throttled timing gates remain pending.

The existing form state/view/controller now load in the head defer sequence,
before broad core/storage/utilities. Shared session-source.js contains the existing
cookie/site-storage functions plus Local sentinel/mode; utilities/local backend and
standalone consumers reuse it. Credential/post-login code remains demand-loaded.
The empty auth-form group preserves dependency compatibility; no duplicate form
execution. Form and captured Submit controller stay together in auth-panel.js.

Opening Login/Register, form validation and server selection need no credential
machinery. Submit locks once and privately captures session source before waiting
for normal session-control binding. Changed source/logout suppresses credentials;
accepted login still defers guarded setup and clears passwords. A60-second core
wait timeout reports an explicit-retry form failure without issuing credentials.
Later core loading preserves typed fields and ready Login/Register controls.

New browser fixture (user-run only):
https://localhost:51888/tests/early-auth.browser.html?v=2026-12-13.12
Expected PASS:16 checks. Real form/controller/submit bridge; session reads and all
credential/setup effects are mocked. No real account/service/storage writes.
Node adds signed-in hint, timeout, actual manifest order and Local/remote/file
storage checks; Node cannot establish real rendering, network speed or login.

Normal gate: reload https://localhost:51888/ as a guest; open Login/Register,
confirm server picker/Cancel, and sign in normally. Reading, Accounts and editors
should still work. With Regular3G + Disable Cache, open Login while tools are
loading and type; fields must survive later startup. Then repeat Throttled guest:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.12
Expect startupScriptVersion2026-12-13.12. guestAuthReady now measures early form
availability; shellReady/basicReady remain later controller marks, so it may precede
them. Compare guestAuthReady/resources, not just full tools or mark ordering.

Source audit:outputs/startup-fs12-source-audit-2026-12-13.json. Form execution
prerequisites11 scripts /38,205 raw JS bytes vs20 /211,911 inFS10. Initial21,
feature386 in84 groups, guest165 /981,163 raw bytes, all-account252, demand-only134.
Other script downloads may be in flight. These are source counts, not transfer
bytes or measured speed. Functional/browser/normal/throttled evidence is separate.


## FS11 user validation and timing: no overall benefit established

User reports PASS:23 checks, Native preload support yes, native test resource
entries3 /1293 known transfer bytes. Normal Login/Register, reading and editors OK.
This validates native fetch-without-execution/order and functionality; no duplicate
resource entries observed in that fixture, not a general cache reuse guarantee.

Updated throttled report version2026-12-13.11 saved:
outputs/fast-startup-fs11-throttled-guest-user-2026-12-13.json.
Paint340ms, pane/Read availability403ms, shell2348ms, basic/auth3488ms,
full tools26284ms. Basic20 unique JS resources/20 entries including2 preload entries,
268240 known transfer bytes; final185 unique JS/185 entries including2 preload
entries,1360069 bytes.

Compared with FS10: auth3472->3488ms (+16ms, effectively unchanged in these single
observations); shell3131->2348ms (-783ms), but shell-to-auth341->1140ms (+799ms).
Thus the earlier shell mark did not yield earlier Login readiness. Paint259->340ms
(+81ms); full tools24089->26284ms (+2195ms). Pre-auth transfer+1678 bytes, consistent
with added orchestration source, not evidence of duplicate script fetches. No
repeated-run or controlled A/B result; do not attribute causation or call this a
measured speedup. Functional gate complete; performance benefit remains unproven.

Recommended next investigation: reduce the initial core prerequisites before form
presentation, and inspect whether foreground hints compete with the current needed
script on a bandwidth-limited connection. Retain ordered execution and minimal
form/session guards. Do not expand lookahead or implement more scheduling solely
on this run. No new runtime changes made in response to this observation.

## FS11 — bounded foreground script lookahead (2026-12-13)

FS10 complete: user confirms normal Login/Register after27 browser checks and
Regular-3G observation. FS11 adds preload hints for the next two scripts in the
current foreground dependency selection. They fetch only; loadStartupScript still
owns classic execution/error detection in the same order. No hints for background
selections, unrelated groups or unselected credential/setup roots. A currently
consumed hint may coexist with the two upcoming hints. Cleanup follows execution
or failure; removing a hint is not a claim that its in-flight fetch was cancelled.

Native adapter uses rel=preload/as=script and exact versioned URLs, matching normal
classic-script request mode without adding crossorigin. Unsupported/file modes
fall back. Hint setup error gives visible feedback once and disables further hints;
normal script loading continues. Actual script errors retain existing explicit
retry and unsafe-evaluation reload behavior. No script executes from a hint.
Browser priority/cache behavior remains a hint, not a timing or reuse guarantee.
Reference: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload

Full Node suite passes2295 tests/271 files, no failures/skips/cancellations:
outputs/fast-startup-fs11-node-validation.txt. Final adapter/harness checks13 pass
(outputs/fast-startup-fs11-final-harness-validation.txt), including ordinary loading
after optional hint failure and updated inline script syntax. Source feature
inventory/count policy unchanged fromFS10. No agent browser or service operations.

User fixture:
https://localhost:51888/tests/script-lookahead.browser.html?v=2026-12-13.11
Expected PASS:23 checks (16 shared synthetic +7 native). Paste the whole result,
including Native preload support and resource diagnostics. Native stage actually
downloads two local test files while first execution is held; verifies no effects
until actual script insertion, ordered single execution, cleanup and fallback.
No account/session/storage writes. Resource entries alone do not prove reuse.
Normal: Login/Register, reading, editors; pane controls remain usable.
Then repeat Firefox Regular3G + Disable Cache using Throttled guest at:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.11
Expected startupScriptVersion2026-12-13.11. Compare first paint/basic/guest auth,
known transfer and full readiness separately. scripts now counts unique JS URLs
including preload entries; scriptResourceEntries/scriptPreloadEntries expose
extra entry records without copying URLs. Cache entries are not automatically
duplicate network transfers. No source-volume or latency improvement claimed
before user evidence. Browser/normal/timing gate pending.

## FS10 user browser and throttled observation

User reports PASS:27 checks. Updated localhost Throttled guest report identifies
startupScriptVersion2026-12-13.10: paint259ms, panes/Read DOM303ms, shell3131ms,
basic/auth3472ms, full tools24089ms. Basic22 resources/20 scripts/266562 known
transfer bytes; last sample192 resources/185 scripts/1358391 bytes. Guest session;
null signed-in account mark expected. Saved outputs/fast-startup-fs10-throttled-guest-user-2026-12-13.json.

Compared with previous Firefox Regular3G/Disable Cache observation: auth6275->3472ms
(2803ms/~44.7% earlier); pre-auth scripts44->20; known transfer at that stage
410273->266562 bytes (~35% lower). Paint263->259ms and pane polling303ms unchanged.
Full tools23546->24089ms (~0.54s later); this is not evidence of a faster complete
startup. Shell mark2272->3131ms varied, so do not attribute all timing change solely
to the split or treat two runs as a controlled statistical benchmark. Network/cache
settings are understood as the requested repeat; not re-stated in this submission.
Actual phone/5G evidence and normal Login/Register confirmation remain pending.

## FS10 — independent Login/Register form, credentials and setup (2026-12-13)

User approved this follow-up after the6.275s Regular-3G guest result.
auth-form contains only the three existing form state/view/controller files and
loads before broad foundation work for guests. Source entry closure20 scripts
(17 initial+3 form), formerly44;211911 raw JS bytes, not measured network transfer.
Generic guest foundation then runs at background priority; basic/auth marks occur
at form readiness. No new module filenames or source moves.

auth-credentials and auth-post-login are demand-only; auth-onboarding remains an
empty compatibility wrapper. Submit captures/locks input and original namespace,
keys, local adapter and existing sessionSnapshot before preparing credentials at
foreground priority. Recheck ownership/source before authentication. Post-login
code prepares only after accepted credentials and full runtime readiness, using a
fresh accepted-session capture. Password clears before that wait. Logout, source
replacement, duplicates and explicit retry retain guards; no credential or setup
write is automatically repeated. Accepted session survives setup-code failure.
Cryptography/API/session record formats unchanged; progress state contains no keys.

Inventory389 feature scripts/84 groups; foundation15 unchanged; guest common168
scripts/992530 raw bytes, previously174/1016795. Six credential/setup files are
not downloaded simply by guest background startup.23 demand groups/134 scripts
(includes empty compatibility wrapper). Historical directory snapshot retained;
only an explicit FS10 auth regrouping is allowed by its policy comparison.
Current profile counts updated; all ordering/service-registration assertions stay.
Source snapshot: outputs/startup-fs10-source-audit-2026-12-13.json.

Full Node suite passes2287 tests/270 files, zero failures/skips/cancellations:
outputs/fast-startup-fs10-node-validation.txt. New shared auth-stage assertions27;
real form state/controller/view, real startup/planner/loader; transport, idle,
storage and credential submission mocked. Additional real submit-bridge tests
cover source change/logout during preparation, duplicate prevention, explicit
retry, accepted-session replacement/failure and early password clearing.
Final five HTML syntax/path/inventory checks pass after browser fixture versions
were refreshed (outputs/fast-startup-fs10-browser-harness-validation.txt).
No agent browser or live-service operations performed.

User browser gate:
https://localhost:51888/tests/auth-stages.browser.html?v=2026-12-13.10
Expected PASS:27 checks. Uses current modal markup and shell CSS only.
Normal: in a private window, open Login and Register; sign into an existing account
and check Accounts/reading/editors. Register form Cancel is enough; no new account
required. Then repeat Firefox Regular3G + Disable Cache with Throttled guest at:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.10
Copy JSON/profile. New probe startupScriptVersion should be2026-12-13.10 (cache tag,
not a Git commit); resource counts now distinguish form from later code. No new
speedup claimed until measured. Browser/normal/timing gate remains pending.

## FS09 throttled guest result — remaining guest readiness gap

User ran Firefox Regular 3G with Disable Cache enabled on localhost. Exact report:
outputs/fast-startup-fs09-throttled-guest-user-2026-12-13.json.

| Observed checkpoint | Time |
|---|---:|
| First contentful paint | 263ms |
| Pane handlers/buttons/default Read DOM available | 303ms |
| Later shell-ready controller mark | 2272ms |
| Basic/guest Login controls ready | 6275ms |
| Full tools ready | 23546ms |

The later shell mark is not the first paint/pane-control event; they run earlier.
At basic readiness46 completed resources/44 scripts/410273 known transfer bytes.
At last sample198 completed resources/191 scripts/1381052 known transfer bytes.
End-of-probe counts are completed browser entries by the ready sample, not a
guarantee all font/image transfers finished. Do not interpret different run totals
as verified cache savings or total download reductions.

Source closure confirmed empirically with createFeaturePlan:17 initial scripts,
15 foundation scripts,12 additional auth/account-management scripts =44 unique
pre-auth scripts. Auth dependency closure alone is20 files with foundation overlap.
Foundation includes account transfer and references; auth-onboarding includes
account management and post-login setup. This remains broader than the guest form.
The ordered request chain is a candidate bottleneck; exact latency/bandwidth/CPU
contributions require a waterfall, not this aggregate report.

Functional validation passes, but6.3s guest-control readiness remains a performance
gap; do not declare the performance objective achieved. Recommend the next bounded
slice separate form display from credential submission and post-login account
setup, then reduce serial fetch round trips while preserving execution ordering,
MVC, encrypted-session and stale-operation guards. No implementation change
authorized or made in response to this observation alone. Record as proposed
follow-up; actual phone/5G remains pending, with no pre-change throttled baseline
for a measured improvement factor.

## FS09 combined browser result confirmed

User reports PASS:6 fixtures,169 checks for combined startup page. Combined
functional browser gate is complete, alongside2275 full Node tests and prior
normal CList confirmations. Cold/warm guest localhost observations recorded.
Throttled guest and real-mobile/5G evidence remain pending; no mobile speedup
claim or deployment authorization. Next user step: repeat timing probe in a
fresh private guest session using a named slow-mobile network profile with
cache disabled, select Throttled guest, copy JSON and profile name. Restore
normal browser network/cache settings afterwards. Labels do not apply throttling.

## FS09 user warm guest observation

User reports localhost Warm guest: first paint45ms, shell53ms, basic/guest auth154ms,
full tools575ms; pane/default Read DOM observed102ms. Basic resources46/44 scripts/
410273 known transfer bytes; final199/191 scripts/1381052 known transfer bytes.
Saved outputs/fast-startup-fs09-warm-guest-user-2026-12-13.json. Warm is a user label,
not independently verified cache state. Basic readiness is similar to cold156ms;
full575ms vs cold567ms is a small single-run difference, not evidence of regression.
No earlier warm baseline exists. Browser size visibility/caching differs (final
known decoded bytes differ too); do not infer cache savings solely from these totals.
User could not find combined fixture in probe: clarify it is a separate page,
/tests/fast-startup-combined.browser.html?v=2026-12-13.9, Run combined checks.
Combined result, throttled and real-mobile observations remain pending.

## FS09 user cold guest observation

User supplied updated localhost Cold guest JSON: first paint73ms, shell72ms,
pane/default Read DOM availability102ms, basic/guest auth156ms, full tools567ms.
At basic readiness46 completed resources/44 scripts/410273 known transfer bytes;
final199 resources/191 scripts/1509704 bytes. Guest session; null account-controls
mark is expected. Saved outputs/fast-startup-fs09-cold-guest-user-2026-12-13.json.

Original baseline: paint91ms, shell88ms, pane/Read101ms, full tools733ms,
198 resources/191 scripts/1479973 known transfer bytes. In these single localhost
runs, paint18ms earlier and tools166ms earlier; total transfer29731 bytes (~2%)
higher, script total unchanged. About27% of final known transfer had completed at
basic readiness. Original auth-ready stage was not collected, so no before/after
factor for that stage. Cold cache remains user-labelled/unverified; this is a
powerful desktop/loopback observation, not phone/5G evidence or statistical proof.
Combined browser result not supplied yet; warm/throttled/mobile observations pending.

## FS09 — combined validation and performance gate (2026-12-13)

FS08 user reports23 browser checks and normal CList works. Full Node command
node --test tests/*.test.cjs passed2275 tests across269 files, no failures/skips/
cancellations. Evidence: outputs/fast-startup-fs09-full-node-validation.txt.
After final test-page updates,15 focused syntax/inventory/assets/style checks pass
(outputs/fast-startup-fs09-harness-validation.txt). No agent browser run.

One combined user page:
https://localhost:51888/tests/fast-startup-combined.browser.html?v=2026-12-13.9
Click Run combined checks; expected PASS:6 fixtures,169 checks. Sequential existing
fixtures: shell28, panes27, Read24, guest8, accounts59, background23. Static DOM/CSS
and real controllers with mocked boundaries; no live service/account writes.
Failures keep the affected frame visible and link to the individual fixture.
Run functional fixtures without network throttling.

Then obtain timing JSON from:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.9
Fresh private guest/Cold guest, repeat Warm guest, then a named slow-mobile network
profile/Throttled guest with cache disabled in browser tools. Labels apply neither
cache clearing nor throttling. Optional signed-in observation. Actual phone/5G
requires this build at a reachable origin; phone localhost is not the desktop.
No deployment authorized by this step. Probe observes normal startup and stores no
credentials/accounts/documents/resource URLs; user chooses whether to copy results.
It now separates first paint/basic/auth/account readiness from full tool completion
and summarizes completed resource entries by stage, excluding in-flight requests.

Condensed current map: docs/ai/fast-startup-plan.md. Evidence, exact source costs
and pending benchmark protocol: docs/ai/fast-startup-validation.md. Render-blocking
CSS59666->16196 raw bytes; total eventual shared CSS59666->75862 due to the generated
subset plus compatibility full CSS. Initial JS183905->197140 raw bytes. Guest common
feature closure remains174 scripts/1016795 bytes. No measured speedup or total
download reduction claimed. FS09 remains open for user browser/timing evidence.

Node prerequisites: existing Slides development installation supplies PostCSS for
the shell generator/drift test; if missing use npm ci --prefix slides/clist-slides-poc
before running these checks. No npm dependency was added to application startup.
The two source tools are explicitly unignored; downloaded tools remain ignored.

## FS08 — background priority and guarded menu promotion (2026-12-13)

FS07 complete: user reports59 browser checks, restored Accounts, existing form,
reading and editors. FS08 serializes classic scripts at script boundaries with
foreground/background requests. Pending identical selections share ownership and
can be promoted; foreground work wakes an idle wait. In-flight scripts are never
interrupted. Dependency closure, accepted-file deduplication, explicit network
retry and unsafe-evaluation reload behavior remain. Independent work can continue
after an unrelated download failure. No writes are automatically repeated.

Production background uses scheduler.postTask priority background when available,
otherwise requestIdleCallback with200ms bound, then16ms timer fallback. Basic
guest/account checkpoint gets a paint opportunity first. Remaining tools report
Preparing other tools. Selected navigation promotes required preparation and opens
only after runtime/session readiness. Existing global callbacks require the common
runtime: promotion currently includes that actual shared prerequisite, rather than
claiming each tool is independent. Total common script volume is unchanged; future
dependency refinement can reduce this closure.

interface.js owns capture-phase menu feedback/binding; app-startup owns queued
intent/readiness. Navigation only: no Save/Post data action is queued. Latest menu
intent wins; original server/user/epoch/token/local-mode and control attachment
must still match. Credentials remain private closures, never state/logs. Native
ready Accounts, Login/Register/Logout and pane controls remain immediate and cancel
older pending navigation. Initially visible feature buttons are disabled in HTML
until the guard is installed, preventing calls to missing early globals.

Styles now follow shared shell/accounts/tools stages: shell is already linked;
guest forms use shell styles; account phase requests interface/kvlist/icon styles;
remaining shared styles load for tool preparation (selected or background).
Successful sheets remain deduplicated across stages/retries. These remain shared
bundles, not independent per-service stylesheets. Startup observation now includes
basicReady, guestAuthReady and accountControlsReady marks, separate from final
featuresReady. Marks are availability signals, not paint or live-service evidence.

317 focused Node tests across56 files pass (outputs/fast-startup-fs08-validation.txt
contains the exact command): scheduler/foreground wake and failures, menu capture
and stale intent, guest/signed-in/auth/session/account checks, feature readiness,
demand/entry/passive consumers, existing startup/panes/assets/inventory. Not full
repository validation. No agent browser or live-service requests.
New focused command: node --test tests/background-loading.test.cjs tests/startup-menu.test.cjs tests/feature-groups.test.cjs

User fixture:
https://localhost:51888/tests/background-loading.browser.html?v=2026-12-13.8
Expected PASS:23 checks. Real startup/planner/loader with synthetic transport, idle
and view dependencies: ordering, deduplication, idle wake, failure isolation, CSS
stage order and obsolete navigation rejection. Normal CList: guest Login/Register,
signed-in Accounts, Find/Read/Chat and editor/Load/Save/Post panel opening (no need
to submit a post); pane controls continue working. During preparation an early
menu click should report Preparing and open once ready; a later menu choice should
replace the earlier pending intent. Browser/live gate pending. FS09 handles the
combined suite and cold/throttled/mobile measurements; no speedup claimed yet.

## FS07 — foreground signed-in account restoration (2026-12-13)

FS06 complete: user reports8 browser checks and live Login/Logout/Register work.
FS07 loads account-management/reader-menus/publishing-save and enabled configured
service dependency closures after discovery, before unrelated common roots.
whenAccountViewReady releases the existing captured session reconciliation;
configured ensureAccountTypes can use that checkpoint with servicesOnly selection.
It installs through unchanged reconcileAccountRecords, retaining stale registry/
session checks. Only Accounts unlocks after current lifecycle reaches ready;
ordinary service-opening actions continue to await runtime. Other controls unlock
at final readiness. No auto-navigation, account writes, credential/data changes.

Feature plan/loader accept shared optional servicesOnly selection; defaults remain
unchanged. Already registered groups bypass an unrelated pending download, but
unsafe evaluation failures still reject. Unknown type selection stays conservative
and disabled service filtering is retained. Session view waits for account-view
readiness with legacy fallback to features readiness.

168 focused Node tests pass (outputs/fast-startup-fs07-validation.txt): signed-in
production installer, guest/auth/post-login, account state/panel/readiness/
reconciliation, startup/foundation/session/recovery, pane/assets/style/inventory.
Shared browser fixture contains59 assertions: early real account reconciliation
for local/remote profiles during stalled runtime, stale session rejection,
service-only dependencies/disabled filtering, loaded-code fast path, prior guards.
No agent browser or real service/account restoration run.
Commands include node --test tests/signed-in-startup.test.cjs tests/startup-foundation.test.cjs tests/feature-groups.test.cjs

User gate:
https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-13.7
Expected PASS:59 checks. Real startup/session/account/loader logic, mocked script
transport, key, storage, clock and UI. Normal: reload signed in, confirm username,
Accounts saved list and edit form (Cancel), Read choices and actual reading, editors
and logout. Check disabled service choices remain excluded. Browser/live gate
pending; no mobile/5G speedup claimed; later background policy is FS08.

## FS06 — guest authentication foreground stage (2026-12-13)

FS05 user reports24 browser checks and normal Read works. FS06 now prioritizes
existing auth-onboarding group after foundation/discovery, before common runtime.
Guest Login/Register alone unlock after their actual dependencies load; other
tool controls stay guarded. Signed-in startup skips guest activation. Shared
loader deduplicates the later common pass. No new manifest groups, credentials
or session/data shapes. Existing group includes credential and post-login code,
but loading it performs no unsolicited account or service setup.

Accepted early login clears its captured password and waits for runtime via
existing guarded ensureGroups([], ownsSetup) before finishAuthSetup. No credential
replay; ownership checked again after the wait. Existing registration receipts,
server selection, accepted session and setup error feedback retained. This stage
changes ordering, not total downloads; broader background policy is FS08.

104 focused Node tests pass (outputs/fast-startup-fs06-validation.txt): guest
priority/production button locking, auth panel/credentials/post-login, startup/
foundation/session/recovery, pane, styles/assets/inventory. Explicit early submit
test covers pending tools, duplicate prevention, immediate password clearing and
expired setup ownership. No agent browser or live credential operations.
Focused new commands: node --test tests/guest-startup.test.cjs tests/auth-panel.test.cjs

User browser fixture:
https://localhost:51888/tests/guest-startup.browser.html?v=2026-12-13.6
Expected PASS:8 checks. Real startup/feature loader; mocked scripts/session/views
and stalled unrelated runtime, not browser timing or live auth proof.
Normal app: logged out, reload and open Login and Register (Cancel is sufficient
for Register; no need to create an account), then check existing-account Login
and ordinary reading/editors. Early availability is easier to observe on slow
loads; no mobile speedup is claimed from mocks. Browser/normal gate pending.

## FS05 — default Read before features (2026-12-13)

FS04 complete: user reports44 browser checks and confirms username/accounts
reload and editors work; earlier resizing/layout persistence confirmed too.
FS05 inspection found default Read already uses inline welcome HTML, with no
saved default remote reader selected at startup. Preserve that behavior; do not
add automatic remote feed/account requests or a competing reader dispatcher.
Welcome is now an explicitly labelled article. Banner width/height match actual
PNG842x159; responsive auto height reserves its ratio, decoding is asynchronous
and fetch priority low. No new script, dependency group or session/data contract.
Existing reader selection/lifetime and private account restoration are unchanged.
This stage establishes the first-content contract; it does not reduce JS volume.

70 focused Node tests pass (outputs/fast-startup-fs05-validation.txt): startup,
foundation, session, pane, style/assets and inventory. Includes actual PNG size
and initial content-before-manifest checks. No agent browser run.
User browser fixture:
https://localhost:51888/tests/startup-read.browser.html?v=2026-12-13.1
Click Run checks; expected PASS:24 checks. Actual HTML/shell CSS, all scripts
and deferred styles omitted, banner intentionally unavailable. Desktop/mobile
light plus mobile dark: welcome presence/layout, internal scrolling, reserved
banner geometry and plain About link. No storage/session/service operations.
Normal: reload CList; welcome remains readable, then Login/account reading and
editors work. Browser gate pending; no mobile/5G timing gain claimed.

## FS04 — shell readiness before session work (2026-12-13)

FS03 complete: user reports27 browser checks and normal CList works. FS04 now
restores layout using the existing synchronous local session check, marks shell
ready and gives two animation frames for painting before initializeSessionControls.
Session/key validation then runs alongside ordered foundation loading. Identity
notification is retained for existing views but no longer gates shell readiness.
The local layout/session hint grants no access: validated identity, captured
account reads, discovery, supersession/logout guards and final readiness remain
on the existing session lifecycle. No account/cookie/key data shapes changed;
local/file/launcher/server selection is unchanged. Head synchronous downloads
and later account waits still exist; later stages address those costs.

69 focused Node tests pass: early panes/panes, styles/assets, startup/core,
foundation, recovery, inventory and session lifecycle. Evidence:
outputs/fast-startup-fs04-validation.txt. Stalled key tested for local/remote
profiles; shell and foundation advance without identity/account/UI claims.
Existing logout, expiry and superseding-session tests remain passing.

User browser gate (real startup/session/group/account code; transport, key import,
clock and views mocked; no external writes):
https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-13.4
Expected PASS:44 checks. No agent browser run or measured speedup claim.
Normal app: reload as guest and confirm pane controls/Login; sign in or reload
your existing session, confirm username/accounts/read/editor availability and
saved layout. Local/file/launcher operation not claimed live-tested by mocks.

## FS03 — early pane controls (2026-12-13)

FS02 is complete: user confirms28 fixture checks and normal localhost CList.
FS03 moves the existing pane-state/view/controller defer scripts into the head,
ahead of account/session/startup modules. Main-entry opt-in initializes the same
controller immediately after parsing; no duplicate layout implementation. The
pre-paint token-presence hint selects only a local layout profile, not authenticated
access. Existing validated-session restoration still runs later and reads latest
saved choices. Early drag context guards optional cookie helpers; storage failures
use visible startup status until the ordinary status helper exists.

57 focused Node checks pass (outputs/fast-startup-fs03-validation.txt), including
early real modules without account/UI helpers, persistence/profile restoration,
blocked storage, existing pane transitions and startup/inventory regressions.
No agent browser run. User gate pending:
https://localhost:51888/tests/early-panes.browser.html?v=2026-12-13.1
Click Run checks; expected PASS:27 checks. Uses real pane scripts/markup with
all later modules omitted; per-frame in-memory storage, desktop guest/session-hint
and mobile guest. Programmatic native Menu clicks, desktop snap, existing mobile
reveal path; no live authentication/services or actual phone/network measurement.
Normal app: reload, Menu and desktop snap buttons, drag sizing, saved layout;
confirm Login, reading and editor opening still work. Later session/network waits
are FS04; no timing speedup is claimed from Node tests.

## FS02 browser result confirmed

User reports PASS:28 checks for the corrected shell stylesheet fixture
(2026-12-13). Desktop/mobile light/dark static geometry, theme and inline icons
pass. This is user-run browser evidence, separate from54 focused Node checks.
Normal application reload/panes/Login/editor styling confirmation remains pending;
no mobile network performance claim.

## FS02 desktop width correction

User diagnostic run failed10/28 checks: desktop shell width965.2px vs1024px
with full styles, in light/dark; mobile/theme checks passed. Root cause found:
#loading-indicator hide/fixed rule was omitted from critical extraction, leaving
its Loading text as a body flex sibling. Generator now includes the canonical
overlay rule. Regression asserts display:none and position:fixed. Shell CSS now
16196 raw bytes.54 focused Node checks pass; browser confirmation pending.
Rerun https://localhost:51888/tests/startup-shell-styles.browser.html?v=2026-12-13.3
Expected PASS:28 checks. No agent browser run.

FS02 browser follow-up: user reported geometry fixture FAIL at its comparison
(line37); original Firefox stack omitted the assertion message. Not a pass.
Diagnostic revision reports all failed sizes with shell/full rectangles and
explicit error.message. Please rerun startup-shell-styles.browser.html?v=2026-12-13.2;
expected28 checks. Underlying layout cause remains unconfirmed; no speculative
production CSS changes.

## FS02 — shell-first styles (2026-12-13)

Initial page now blocks on css/shell.css only (15945 raw bytes, previously59666).
Five full stylesheets, including icons, load after the shell paint opportunity and
before feature scripts; failed downloads use existing visible Retry. Successful
styles remain installed on retry. Three pane controls use inline SVG.

Canonical full styles remain unchanged for standalone compatibility and final
cascade. Shell rules are a generated subset, intentionally repeated in the full
stylesheet. Run node tools/build-shell-css.cjs after relevant CSS edits; generator
uses the existing Slides PostCSS development dependency. A drift test enforces it.
This reduces render-blocking CSS, not total CSS/JS volume; no speedup measured yet.
Session ordering and early pane handlers are subsequent stages.

53 focused Node checks pass: startup/core/foundation/recovery/panes/assets/styles/
inventory. Evidence: outputs/fast-startup-fs02-validation.txt. No agent browser run.
User gate pending:
https://localhost:51888/tests/startup-shell-styles.browser.html?v=2026-12-13.1
Click Run checks; expected PASS:28 checks (static geometry/theme/icon comparison;
no application JS/service integration). Normal app: reload, check light/dark and
narrow/wide pane controls, welcome scrolling, Login, and Collab/Slides/LaTeX styles.
Optionally rerun startup-baseline.browser.html under comparable cache conditions.
Local desktop timing is not mobile/5G evidence.


## FS01 user localhost baseline (2026-12-13)

User supplied Cold guest observation at https://localhost:51888: FCP91ms; shellReady
mark88ms; pane handlers/buttons and default Read DOM observed101ms; featuresReady
733ms; last sample803ms;198 resources including191 scripts; known transfer1479973
bytes and decoded bodies1420573 bytes. Session guest/startup ready. Saved:
outputs/fast-startup-cold-guest-user-baseline-2026-12-13.json.

This completes the first local browser observation, not mobile/5G verification.
Cold is the user's label, not independently verified cache state. Loopback latency
is unlike remote5G; transfer sizes include browser-visible overhead, while opaque
entries may omit sizes. Availability polling is not successful interaction. No
speedup has been implemented or claimed. Main finding: broad request/byte volume
remains despite fast local timing. Preserve this comparison point for FS02 onward.

## Fast startup FS01 — separate from Collab (2026-12-13)

User approved saving the [guest-first startup plan](fast-startup-plan.md) and beginning
FS01 while Collab proceeds. FS01 source audit/probe prepared; no application runtime
CSS/JS changes. Read-only inventory command:node tools/startup-baseline.cjs; snapshot:
outputs/startup-baseline-2026-12-13.json. Actual guest dependency closure174 scripts/
1016795 raw bytes. Initial scripts17/183905 raw bytes, styles59666; not measured network
time/transfer. Startup/account/pane dependencies documented in plan.

47 focused Node tests pass (app-startup/core/foundation/assets/recovery/panes/inventory),
outputs/fast-startup-fs01-validation.txt. Baseline probe inline syntax included in
inventory checks; no agent browser or mobile measurement. Earlier Collab Node/browser
results remain separate; startup performance is not yet improved by this step.

User observational page:
https://localhost:51888/tests/startup-baseline.browser.html?v=2026-12-13.1
Open in a fresh private guest session. Select Cold guest, Run baseline, copy results;
optionally rerun Warm guest. Labels do not clear cache. User manually checks whether
pane controls respond while loading. No expected PASS count:returns observed marks,
handler/button/default Read availability and resource counts/known sizes. Missing
metrics are null, not zero. Normal app startup runs in frame; no credentials/account
records/document bodies/resource URLs are copied. No automatic application clicks,
login, storage clearing, or telemetry. Frame/sampling overhead and opaque/cached
resource sizes limit comparisons; not an exact top-level real5G benchmark.
On a phone, localhost refers to the phone; real mobile measurement requires serving
this probe on the accessible target origin. Do not expose/deploy server automatically.
Guest timing evidence pending before implementation stages; Collab editing stays
with Claude and continues independently.

## Literal question mark for untyped rows (2026-12-13)

User clarified older/untyped document icon should just be a question mark. Unknown
rows now use literal ? in a normal span, not an icon-font ligature. Known icons and
legacy editor-choice behavior unchanged.11 focused directory/routing Node checks
pass (outputs/collab-literal-question-mark-validation.txt). No browser run by agent.
Affected icon fixture retains8 checks:
https://localhost:51888/tests/collab-document-icons.browser.html?v=2026-12-13.3
Normal:reload document list and check literal unknown marker.

## Live icons/read confirmation and icon preference (2026-12-13)

User confirms real document types now display correctly and a standalone reading
link works perfectly (format not specified in that confirmation). Completes the
real list metadata/icon integration check; maintainer's separate hosted browser
matrix remains distinct. User requests a plain question mark for unknown types and
a Slides icon that does not resemble video. Changed unknown to question_mark and
Slides to co_present (presentation board); labels/tooltips retained, metadata-only
type selection unchanged.16 focused Node tests pass (directory/routing/inventory),
outputs/collab-document-icons-2026-12-13-validation.txt. No agent browser/live writes.
Reload Load -> Collab documents to check appearance. Optional affected fixture:
https://localhost:51888/tests/collab-document-icons.browser.html?v=2026-12-13.2
Expected PASS:8 checks. Final visual preference confirmation pending; no full-suite
rerun for icon-only change. Hosted editing remains Claude's independent task.

## Hosted reader release review (2026-12-13)

Claude report reviewed:[review](document-sharing-hosted-readers-report-review-2026-12-13.md).
Maintainer reports deployed Slides/LaTeX source readers,97 server protocol/storage
tests (identity stubbed) and isolated Chrome tests. Agent independently verified
public health/capabilities only:hostedReaders all3, hostedEditors richtext, groups
false. List-format metadata also reported deployed; normal user icons/viewers remain
to be checked. User asked Claude directly to implement editing; no competing request.

Client Share reading/editing capability caption separated;16 focused Node tests
pass (outputs/hosted-reader-report-client-validation-2026-12-13.txt). No agent browser
or user document access. Earlier2239 Node and22/481 browser checkpoint is separate.
Normal:reload Share and verify accurate reader/editor wording; check existing valid
reading links in a separate browser tab for hosted Slides/live LaTeX source, and
Load -> Collab documents icons. No need to create invitations if valid saved links
are available. Existing panel fixture remains34 checks:
https://localhost:51888/tests/collab-invitation-panel.browser.html?v=2026-12-13.1
It is mocked and does not establish hosted server behavior. Editing remains Claude's
ongoing separate task, not implemented by this client caption change.

## SH10b user confirmation (2026-12-12)

User confirmed the consolidated browser run PASS:22 fixtures,481 checks, then normal
CList looks to be working after the requested smoke check. SH10b client checkpoint
is complete. Evidence is separate:full Node2239/2239, zero failures/skips
(outputs/document-sharing-current-node-validation.txt); user browser22/481; user
normal-app confirmation. No additional tests or production writes in this recording
turn. No commit/push requested.

This does not close server-list metadata/real icon coverage (Claude request prepared),
hosted Slides/LaTeX-source viewer handoff, richer previews/titles/empty data, explicit
legacy migration, or outstanding detailed server/live multi-user authorization and
delivery/discovery evidence. Do not mark the entire sharing plan complete.

## SH10b consolidated current sharing checkpoint (2026-12-12)

Current client sharing paths have incremental user confirmation through reading/
editing links, live Read updates, Chat local cards, holder Chat/Post and typed owner
opening. Server metadata/icon completion and hosted viewers remain separate pending
Claude work; no overall server/security completion claim.

Full Node command:node --test tests/*.test.cjs
Result:2239/2239 pass, zero failures/skips.
Evidence:outputs/document-sharing-current-node-validation.txt. Includes all current
root *.test.cjs tests, not Python, browser or live-service validation. No code fix
was required for this run. Combined wrapper paths (22 unique existing children)
and inline syntax checked separately; git diff --check passes. No agent browser,
clipboard, accounts, messages, grants or publication writes.

One user browser URL:
https://localhost:51888/tests/document-sharing-current.browser.html?v=2026-12-12.19
Expected PASS:22 fixtures, plus an aggregate assertion count. Sequential isolated
children cover prior12 sharing fixtures and10 additions:local promotion, Slides,
LaTeX source, reading copy, edit forwarding, local Chat, holder editing/reading
announcements, directory routing and icons. Real bundled libraries/Yjs/native DOM
where noted; accounts/storage/HTTP/peer delivery/compile/publication are simulated.
Intentionally rejected/failure cases may log console errors. Child failure names
and details remain visible in the combined page; no full live-service claim.

Normal smoke after reloading:startup, editor choices, existing shared Read/Write,
Share/Chat, Post -> Cancel and Load -> Collab documents remain usable. Create/join
Chat after reload; old cards are not restored. No need for an actual account post
or new invitation if an existing private link is available in the current session.
Neutral real list icons are expected until Claude supplies server format metadata;
icon fixture uses synthetic explicit formats. User consolidated gate pending.

Remaining:server format-list report and real icon confirmation; standalone hosted
Slides/LaTeX-source viewers; richer title/preview/empty list data; explicit legacy
migration/reissue if desired; detailed server authorization/revoke/expiry matrix;
live multi-user/guest/publication/discovery evidence and future public-history work.
Do not silently expand this checkpoint into those features or mark all work complete.

## SH05c2 descriptive document icons (2026-12-12)

User confirmed PASS:17 corrected routing fixture and normal opening works perfectly;
SH05c1 scoped gate complete. Requested list icons matching document type. Reader now
preserves optional explicit format from list response, instead of discarding it.
View uses Collab/groups, Slides/slideshow, LaTeX/functions and neutral description
for missing/unknown formats, with type tooltip/accessible label. Never infer v1 or
legacy format from namespaced IDs. On-click authoritative metadata routing remains
unchanged. No extra per-row metadata requests or stored record writes introduced.

Coverage depends on actual server list metadata; client cannot truthfully label a
legacy row without recorded format. Add explicit format in list responses to pending
Claude server handoff for full typed coverage. Legacy unknown rows retain explicit
editor choice. Preview/title/empty detection remain separate server work.

16 focused Node tests pass: directory/view, routing and inventory,
outputs/collab-document-icons-validation.txt. Actual icon/label/selection view with
mocked list HTTP and Node DOM. No agent browser/live API writes.
User fixture:
https://localhost:51888/tests/collab-document-icons.browser.html?v=2026-12-12.18
Expected PASS:8 checks. Typed and unknown fixtures, real DOM, mocked list metadata.
Normal:reload, Load -> Collab documents; types supplied by server should have matching
icons. Missing format stays neutral. If every entry is neutral, server list format
metadata is not available; this client-only change does not manufacture it. Gate pending.

## Document-routing fixture modal dependency correction (2026-12-12)

User browser failed at routing fixture line18: no generic-modal existed. Standalone
fixture loaded ui.js's buildDialogModal but omitted showModal, which main CList
normally supplies from interface.js. Added an explicitly simulated modal host before
the real builder. Production routing code unchanged. Node routing test now executes
the actual extracted interface showModal and actual shared dialog builder, rather
than substituting both; added fixture dependency-order regression.
15 focused Node tests pass (routing, document list and inventory), recorded in
outputs/collab-document-routing-fixture-validation.txt. Earlier164-test implementation
run remains separate. No agent browser/live writes.
Corrected user URL:
https://localhost:51888/tests/collab-document-routing.browser.html?v=2026-12-12.17
Expected PASS:17 checks. Browser/normal directory-routing gate remains pending.

## SH05c1 owner document browser format routing (2026-12-12)

User confirmed PASS:13 reading-holder announcements, normal Chat/Post, and observed
live Read updates while editing. SH05b4 scoped browser/normal gate complete; this
is not a separate-user authorization matrix. Next selected directory rows now read
owner v1 metadata before mounting and route richtext/Slides/LaTeX to the matching
existing editor/openSharedDocument path. ID spelling never determines v1 format.
List endpoint remains unchanged; this only routes rows actually returned by server.
Richer list metadata/preview/empty indicators and any missing server listing remain
separate work. Current public API documentation read to outputs/collab-api-directory-
review.md; no owner credentials used by agent.

Only explicit404/409 can lead to legacy lookup; legacy existence is confirmed before
showing a Collab/Slides/LaTeX/Cancel format chooser. No silent legacy policy migration
or namespace inference. Deleted/inaccessible/mismatched/unknown-format rows stop
before opening rather than recreating a document. Existing draft Open/Save/Cancel
review and captured session/panel/row opening generation retained. Cancel propagates
false through document controller. No new document/grant write is added by browsing.

Mount-only initializeEditor gains optional captured openingExistingDocument hint,
passed to handler as second initialize argument only when explicitly selected.
Default calls retain their original one-argument account semantics. LaTeX uses this
hint to suppress fresh blank document creation while opening an existing/invited
document. Its getContent returns empty before a resource exists, allowing shared
review; ordinary editor startup is unchanged. This hint is not authorization or
cancellation of asynchronous service mounting. Existing editor queue guards remain.

164 focused Node tests pass, zero failures/skips:
outputs/collab-document-routing-validation.txt. All editor-* and latex-* tests plus
routing/directory, preparation, invitation entry/owner/Reader and script inventory.
New cases execute metadata choice/routing, legacy dialog, actual queued initializer
hint/account semantics and LaTeX startup block. Providers/HTTP/editor mounts/draft
review and Node dialog builder mocked; no agent browser/production document/grant
writes. No full-suite claim.

User fixture:
https://localhost:51888/tests/collab-document-routing.browser.html?v=2026-12-12.16
Expected PASS:17 checks; native choice UI/shared modal helper, metadata/editor mounts
simulated. No server calls or creation. Normal:reload, Load -> Collab documents;
open existing richtext, Slides and LaTeX entries if present and confirm correct
editor/content. Confirm Open/Save/Cancel review for content already in the selected
editor. Legacy entries ask which editor; Cancel should leave current editor intact.
If a newly created document is absent from list, report it rather than creating
another:server listing/preview support is not assumed. User gate pending.

## SH05b4 reading-holder Chat/Post (2026-12-12)

After SH05b3 user confirmation, shared reading views now offer Share reading link
alongside Copy reading link. Opens the existing captured sharing panel with only
links.read; exact original invitation/mode/ID are retained. Shared factory supports
strict read or edit wrappers; a read holder cannot become an edit resource. Owner
access settings, new grants and public-stream owner publication remain unavailable.
No new invitation or announcement is created by opening Share.

Reuse openEditorSharing, generic sharing controller/view, local/peer Chat receipts,
existing announcement composer/publishing workflow. Optional resource.editorName
labels reading-link context while editorType captures the unrelated Write context
for existing composer ownership/restoration. links.edit/read are individually
optional for single-role holder resources. Public state has no private link proof.
Reader header action deduplicates readiness, expires with its reader and disables
on disposal; late failures cannot repaint another document. Generic notice now
states read versus edit authority accurately. Copy-only optional behavior retained.

95 focused Node tests pass, zero failures/skips:
outputs/reading-invitation-announcements-validation.txt. Reading-holder factory/
controller/view and actual Reader header lifecycle, unrelated Write capture, edit
forwarding, shared entry, composer, Chat, publishing controller/workflow and inventory.
Transport/clipboard/TinyMCE/provider/Node DOM mocked. No agent browser, real messages,
posts, grants or production writes. No full-suite claim.

User fixture:
https://localhost:51888/tests/reading-invitation-announcements.browser.html?v=2026-12-12.15
Expected PASS:13 checks; real sharing controller/view, external actions simulated.
An intentional changed-discussion error may be logged. Normal:reload, then join/create
Chat (cards/session disappear on reload). Open an owner document's reading invitation
inside CList via Read in CList, then Share reading link near the Read title. Chat
should add a local reading-invitation card. Post should open an announcement with the
same reading link; Cancel should leave both Read and unrelated Write intact. No
actual publication needed, no outside standalone viewer test. Create only one test
reading invitation if none is privately available in this session. Gate pending.

## SH05b3 confirmation and Chat test correction (2026-12-12)

User confirmed PASS:11 editing-invitation announcements fixture and that normal
Chat/Post behavior seems to work properly using a newly generated invitation.
Scoped browser/normal gate complete. Earlier instruction to reuse an existing
Chat card after reloading was incorrect: current Chat cards are session-only and
disappear on reload. This is a test-instruction correction, not authorization to
persist private Chat history. No repeat test required and no persistence added.

For future manual checks that require a reload, create/open the test chat and its
invitation card afterward. Within the same session, reuse an existing invitation
when its link is available rather than creating another solely to repeat an action.
Automated evidence remains93 focused Node tests in
outputs/editing-invitation-announcements-validation.txt, separate from user evidence.
No full-suite, remote receipt or durable Chat-history claim. Hosted server viewer
handoff to Claude remains pending for a later agreed step.

## SH05b3 editing-holder Chat/Post (2026-12-12)

User confirmed PASS:11 and normal Chat local invitation behavior works perfectly.
Owner Share -> Chat receipt/list fix gate complete. Next holder slice enables Chat
and Post in the editing-invitation Share panel, with existing captured discussion,
local/peer receipt and announcement composer/publishing paths. Uses the exact original
edit link; no reading link manufacture, grant creation, owner capability/access
request or public-stream owner workflow. Actual publication still requires explicit
account selection/Publish; fixture/Post Cancel do not publish anything.

Shared resource adds invitationHolder:true (accessSettings:false, links.edit only).
forwardOnly remains an optional copy-only restriction, no longer the default for
editing holders. Slides Share recognizes invitationHolder and bypasses local owner
preparation. All three service lifecycle guards remain. UI explains that recipients
holding this edit link can edit and only owner can change access. No active discussion
means no Chat control. Changed discussion or expired document/session rejects old
handoffs. Holder public-stream publication remains explicitly refused.

93 focused Node tests pass, zero failures/skips:
outputs/editing-invitation-announcements-validation.txt. Actual holder resource/
controller/view, registry/owner bypass, Slides Share, entry, owner panel, composer,
Chat dispatch, publishing controller/workflow and script inventory. Boundaries for
Chat/HTTP/clipboard/TinyMCE/publication simulated; no agent browser or live posts,
grants, messages or writes. Historical copy-only tests still run explicitly.

User fixture:
https://localhost:51888/tests/editing-invitation-announcements.browser.html?v=2026-12-12.14
Expected PASS:11 checks:exact editing-link Chat/Post, local receipt, owner isolation,
missing read/public stream/access rejection, changed discussion and stale source.
Real DOM/controller/view; all external actions simulated. An intentional changed-
discussion error may appear in console. Normal:reload; use Open in CList on the local
Chat editing-invitation card from the previous check, then Share. Chat should add a
card locally with the same editing invitation. Post should open its announcement
composer with that editing link; Cancel should preserve the shared document. No
need to create a new invitation, publish to an account or open the server's standalone
viewer. Owner settings/new link controls remain absent. Browser/normal gate pending.

## Share -> Chat local card and bounded invitation history (2026-12-12)

User could not test editing invitation forwarding because owner Share -> Chat with
no peers returned No connected peers to send to and showed no local card. New
sendCollabInviteReceipt / controller.inviteReceipt distinguish sent/failed peer
attempts from local card acceptance. Share opts into that receipt: always attempts
one local invitation card in the captured active chat, even with zero peers, and
reports local-only versus accepted/uncertain peer delivery truthfully. Preview
failure does not replay transport. Old sendCollabInvite synchronous boolean contract
and Chat Start document behavior are retained to avoid duplicate fallback cards.
No offline delivery queue or automatic future-peer replay is implied.

Each Create link is a separate invitation, not replacement. Share now shows total/
active counts, reuse guidance and a bounded scrollable history. Existing Copy/Chat/
Post rows can be reused when their private links remain available. No invitation
was automatically revoked/deleted or rewritten; owner may explicitly revoke extras.
The server cannot recover old private links after reload. User's existing grants
remain intact.

57 focused Node tests pass, zero failures/skips:
outputs/chat-invitation-local-validation.txt. Actual outgoing controller/bridge,
sharing controller/view and owner dispatch, Chat creation, editing forwarding,
cards and script inventory. Peers/transport/card preview/clipboard/HTTP and Node
DOM mocked; no live user messages, grants or server writes by agent.

User fixture:
https://localhost:51888/tests/chat-invitation-local.browser.html?v=2026-12-12.13
Expected PASS:11 checks (5 local/peer receipt plus6 panel/status/list checks), real
DOM/CSS; peers/transport and invitation API mocked. Contains an intentional local
preview failure case to verify no transport replay; a console error for that case
is expected. Normal:reload CList, join/create a Chat, open owner Share and reuse an
existing editing invitation's Chat button. With no peers, a local invitation card
should appear and status should say nobody received it. Open in CList on that card,
then Share should offer the original editing link/Copy without owner controls.
Invitation list should scroll within the panel and explain creating versus reuse.
New user browser/normal gate and previous SH05b2 gate remain pending.

## SH05b2 editing-holder copy forwarding (2026-12-12)

Shared editing entry passes the original portable invitation privately to Collab,
Slides or LaTeX openSharedDocument as an optional third argument. A shared resource
factory checks edit mode/role/kind and matching invitation ID, then returns an
accessSettings:false,forwardOnly:true resource with only the exact editing link.
No manufactured read link, new grant, owner metadata/access request, role upgrade or
announcement. Resource links are intentionally forwardable authority, not account
credentials. No proofs are added to presentation state or document content.

Collab/LaTeX resources are pinned to their live lifecycle/editor identity and reset
on replacement. Slides captures provider/document/auth ownership in the bundle;
registry handles forwarding through the same Share controller. Share on an invitation
now opens a copy-only panel, bypassing owner capability/access discovery. Settings
controls are hidden and data operations refuse access writes. Chat/Post/activity
are explicitly refused for forwardOnly resources; those holder workflows remain
separate. Missing link roles cannot copy. Clipboard rejection is not a success.
Owner documents keep their existing invitation administration.

97 focused Node tests pass, zero failures/skips:
outputs/editing-invitation-forward-validation.txt. All LaTeX tests plus forwarding,
actual Collab/Slides/LaTeX opening adapters/resource guards, entry exact-link handoff,
owner-dispatch bypass, sharing/preparation, Slides reader/connection capture, reading
copy and script inventory. Embed build passes. Provider/HTTP/clipboard/Node DOM
mocked; no agent browser or live service/clipboard writes. No full-suite claim.

User fixture:
https://localhost:51888/tests/editing-invitation-forward.browser.html?v=2026-12-12.12
Expected PASS:13 checks. Actual shared factory/controller/view; clipboard, owner
API and session simulated. No external requests/writes.
Normal:reload CList and use Open in CList on a Chat card containing an editing
invitation (existing card, or Chat -> Start document to create one explicitly).
After opening through the invitation, Share should show one editing link and Copy,
without owner settings or link creation. Copied link must match that invitation.
Try another editor format if available. Owner-mode Share should retain normal
Create reading/editing link and settings controls. Browser/normal gate pending.

## Reading-link copy confirmation and hosted-viewer follow-up (2026-12-12)

User confirmed PASS:12 forwarding fixture and that the original reading link copies
correctly. SH05b1 scoped browser/normal copy gate is complete. External copied links
reach the Collab server landing page; missing hosted Slides/LaTeX viewers are separate
from CList Read and do not invalidate the copy result. Owner-setting restrictions
and lifecycle behavior have automated/fixture evidence; no new live authorization
matrix or full-suite claim.

User requests a future Claude implementation request to finish server viewers.
Prepare it at a later agreed step:Slides read-only presentation/navigation, live
read-only LaTeX source (PDF strictly optional export), existing invitation-only
role/expiry/revocation enforcement including passive connections, no ambient owner
credentials, and preservation of server uncommitted changes. Reuse existing renderer/
contracts where practical; retain server/client and real/mock test distinctions.
No request sent and no server changes made in this confirmation turn.

## SH05b1 reading-holder link forwarding (2026-12-12)

LaTeX user confirmed normal reading after PASS:25. Next incremental holder step:
shared richtext/Slides/LaTeX readers offer Copy reading link. The original resolved
portable reading invitation is passed privately through entry -> shared reader ->
clipboard closure, never presentation state, references or DOM text. No link is
reconstructed from document identity; no owner token/API, grant creation, role
upgrade, settings or publication. Explicit copying forwards the same authority.
Editor invitation forwarding and Chat/Post holder controls remain separate work.

Copy button near Reader header uses existing clipboard helper and captured reader
lifetime. Duplicate clicks share one pending copy; old/closed/auth-refused readers
cannot copy. Late feedback is suppressed after replacement. Clipboard dispatch
already accepted cannot be recalled. Server revocation still governs future use of
any copied invitation. Only resolved read-role entry exposes this labelled control;
a higher-authority editing invitation is never mislabeled as a reading link.

Shared clipboard helper now returns true/false while retaining existing feedback;
logs failure without copied text. This permits caller-owned feedback without false
success when clipboard rejects. Prior callers ignoring its result retain behavior.

61 focused Node tests pass, zero failures/skips:
outputs/shared-reading-forward-validation.txt. Forwarding controller/view and
clipboard return semantics, actual Reader lifecycle/entry, sharing/preparation,
editor dispatch, LaTeX/Slides and script inventory. Clipboard/provider/transport/
Node DOM mocked; no agent browser, clipboard, grants or live writes. Existing
source-reader confirmations remain separate. No full-suite claim.

User fixture:
https://localhost:51888/tests/shared-reading-forward.browser.html?v=2026-12-12.11
Expected PASS:12 checks. Real DOM/action/view; clipboard and authorization simulated.
Normal:reload CList; open a reading invitation for a shared document. Copy reading
link should appear near its title. Copy and paste into an unsent plain-text draft
to confirm the original invitation, then open that reading link through existing
CList opening/Chat flow. No owner settings or new invitation should be offered.
Switch Read to another feed/document: old controls must no longer work. Browser/
normal gate pending. A newly copied link retains original revocation/expiry limits.

## LaTeX source reading confirmation (2026-12-12)

User confirmed the LaTeX reading link works properly after the startup-title fix.
Together with their earlier PASS:25 source-reader fixture, this completes the scoped
LaTeX source-reading browser/normal gate. Latest targeted automated evidence is82
Node tests in outputs/latex-startup-title-validation.txt; different earlier82-test
reader run is separate. Optional live PDF export, anonymous/multi-user authorization
matrix and hosted tools are not established by this confirmation. Source, not PDF,
is the shared reading document. No agent browser/live writes.

## LaTeX editor startup title correction (2026-12-12)

User confirmed PASS:25 source-reader fixture twice, but normal editor startup failed.
Console identified server Invalid document title. captureLatexConnectionTarget retains
title as a DOM identity and titleValue as captured text; the owner metadata adapter
incorrectly forwarded the DOM element as title. Fixed that adapter to pass trimmed
captured titleValue, falling back to the document's local name. Captured DOM identity
and preparation lifetime guards are retained; no stored data shape changes.

Startup popup now displays the actual error rather than always claiming a network
failure. Expired preparation remains silent; console logging remains.82 focused
Node tests pass: all LaTeX tests, owner preparation, invitation transport/reader/entry/
panel and script inventory. outputs/latex-startup-title-validation.txt. New actual-
adapter tests check DOM/title text distinction, fallback and original capture; actual
startup catch tests check visible cause and expired silence. No agent browser/live
service writes. Existing source-reader fixture PASS:25 remains separate evidence.

Reload normal CList (latex.js cache marker2026-12-12.10), open LaTeX and confirm it
starts. Then Share -> Create reading link -> Read in CList; source should appear in
Read while Write retains its document. Normal app confirmation remains pending.
No request to repeat the unchanged25-check fixture for this adapter-only correction.

## LaTeX browser fixture markup correction (2026-12-12)

User saw inline test code printed instead of results. A literal closing script tag
inside the source-escaping sample prematurely terminated the HTML module. Split the
sample string so the HTML parser cannot treat it as markup; production code unchanged.
Added a regression that extracts the actual HTML module, checks its complete result
code and parses its async body.9 focused Node tests pass (LaTeX reader and script
inventory), outputs/latex-reader-fixture-markup-validation.txt. Earlier82-test reader
validation is separate. No agent browser execution.

Corrected URL:
https://localhost:51888/tests/latex-shared-reader.browser.html?v=2026-12-12.9
Expected PASS:25 checks. Browser/normal source-reading confirmation remains pending.

## Shared LaTeX source reader (2026-12-12)

User clarified: shared LaTeX reading means live source, not rendered PDF. PDF is
strictly an optional export which a read-only holder may generate. Contract updated;
this overrides earlier rendered-LaTeX plans. Source stays visible, literal and
noneditable, updated from Y.Text latex-source. No CodeMirror/Write mounting, seeding,
reference clearing or shared-data writes. Read in CList reveals Read using the same
invitation-only connection and pane controller as richtext/Slides.

Reuse latex_controls.js/controller and latex_controls_view.js for source reading
and optional PDF export, with compileLatexSource unchanged. Existing latex feature
registration loads on demand, without initializing its editor/vendor CodeMirror.
Export is explicit and sends the captured source to the existing texcompile service
using the reader's own CList sign-in, never the invitation proof. Guests can read
source without login; current compiler requires sign-in. No automatic compilation,
PDF preview or source disclosure to the compiler on opening. Generated PDF is a
separate download with freshness text; source edits mark an earlier export stale.
In-flight exports keep captured source/revision. Duplicate exports share one job;
failed/non-PDF responses keep previous export; navigation/closed viewers discard
late completions, unobserve source and release object URLs. No automatic retry.

82 focused Node tests pass, zero failures/skips:
outputs/latex-shared-reader-validation.txt. All LaTeX tests, invitation connection/
entry/panel/Reader, sharing adapters/dispatch, panes and script inventory. Real Yjs
and independent peer; compiler/PDF bytes/provider/DOM and sign-in boundaries mocked.
Actual reader glue checks optional compile sign-in separately from invitation auth.
No agent browser, production document/grant/compile/export writes or visual PDF proof.

User browser:
https://localhost:51888/tests/latex-shared-reader.browser.html?v=2026-12-12.8
Expected PASS:25 checks:19 controller/Yjs/export lifetime plus6 native view checks.
Peer/compiler/PDF output simulated, no account/service writes.
Normal:reload CList; open an existing connected LaTeX document, Share -> Create
reading link -> Read in CList. Confirm literal source in Read updates with edits,
is not editable there, and Write retains its document. Optional Export PDF should
produce a download (requires CList login); no PDF replaces the source. Change source
after export and confirm stale-export label. Export is an explicit real compiler
request; no automatic one occurs on reading. Browser/normal gate pending.


## Slides reading confirmation (2026-12-12)

User confirmed PASS:34 checks for collab-invitation-panel.browser.html?v=2026-12-12.7
and that Read in CList works. This completes the scoped Slides reader/pane visibility
browser and normal-app gate. Automated evidence remains44 focused Node tests in
outputs/shared-reading-pane-validation.txt, separate from user browser evidence.
No broader multi-user/server authorization or full-suite claim. Next remaining
reader slice is LaTeX; hosted Slides/LaTeX tools remain separate server work.

## Read in CList and pane visibility (2026-12-12)

User confirmed PASS:28 sharing-panel checks and button presence. Reader was hidden
because Write was maximized. Renamed the reading invitation action Read in CList.
Accepted richtext/Slides reader mounting now calls revealReaderPane through the
existing pane controller. Generalized existing reveal(surface='write') rather than
adding service-specific layout code. Desktop hidden Read restores split and closes
its left drawer; existing visible split is retained. Mobile closes drawers and shows
Read. Write DOM/content are retained; existing revealEditorPane keeps default behavior.

44 focused Node tests pass, zero failures/skips:
outputs/shared-reading-pane-validation.txt. Pane state/controller/view, shared reader
reveal after accepted mount, panel/entry, dispatch, Slides and script inventory.
Geometry/viewports/provider/network are simulated; no agent browser/live writes.

User browser fixture:
https://localhost:51888/tests/collab-invitation-panel.browser.html?v=2026-12-12.7
Expected PASS:34 checks (28 panel plus6 pane reveal assertions). Real DOM; pane
geometry/preferences/viewport simulated. Reload CList; maximize Slides Write,
Share -> Create reading link -> Read in CList. Confirm Read is visible with shared
slides and Write retains its deck. Normal app/mobile visual confirmation pending.
Recipient intent:another CList user can open the reading invitation in their own
Read pane; richtext/Slides currently supported. LaTeX reading and extending this
invitation contract to collections/lists remain further work, not implemented here.

## Reading invitation Open in CList (2026-12-12)

User confirmed PASS:32 for Slides fixture. Create reading link worked, but the share
panel had no Open in CList action despite earlier manual instructions. Added that
button for active retained reading invitations in supported richtext/Slides formats.
It calls existing window.openCollabUrl with the exact link and captured lifetime,
rejects duplicate pending opening and stale/revoked controls, and closes the original
panel only after accepted opening. Errors remain visible. No editing-link shortcut,
new invitation, automatic announcement or Write replacement is added by the button.

32 focused Node tests pass, zero failures/skips:
outputs/sharing-open-reading-link-validation.txt. Actual panel controller/view,
entry/Reader, sharing dispatch, Slides reader/controller and script inventory.
New panel checks include Slides reading action, exact-link handoff, close after
success, visible failure, stale controls and no editing-link action. Transport/opening
is mocked in panel checks; existing Reader/entry cases are separate. No agent browser
or live writes. Normal user confirmation remains pending.

User fixture:
https://localhost:51888/tests/collab-invitation-panel.browser.html?v=2026-12-12.6
Expected PASS:28 checks. Reload normal CList, Slides -> Share -> Create reading link.
Open in CList should appear in that reading invitation's row. Click it and confirm
Read shows the slides, navigation works and Write retains the deck.

## Slides first-Share identity and feedback (2026-12-12)

User confirmed PASS:28, but live Share failed because the default presentation name
matched an existing legacy server document. The collision guard correctly kept the
local deck. The Share controller received false instead of the error, so feedback
was too easy to miss.

First local Share now allocates a UUID-based name through existing expandDocId/slides
namespace. Wrapper-private WeakMap keys the name by exact Y.Doc and destination/
authentication source; retries retain that identity (including unconfirmed creation),
not a new automatic attempt. Different local decks get distinct names. Ordinary
Connect/existing owner resources retain their explicit naming. Existing collision,
uncertain-write and session guards remain. Metadata uses the presentation title or
Untitled presentation independently of its storage identity. The mapping is transient,
not a new persisted cross-reload migration/receipt guarantee.

Local Share connection failures propagate to the captured controller's visible error
modal, with console logging and the original deck kept. Other Connect feedback is
unchanged. No old legacy content or server settings changed; no live writes by agent.
153 focused Node tests pass, zero failures/skips; embed rebuilt:
outputs/slides-sharing-identity-validation.txt. All Slides Node tests and sharing/
owner preparation/entry/panel/reader/opening/dispatch/inventory checks. New cases
execute actual wrapper name allocation and controller error feedback with mocks.

User fixture:
https://localhost:51888/tests/slides-shared-reader.browser.html?v=2026-12-12.5
Expected PASS:32 checks (previous28 plus4 real-editor preparation-failure/content
preservation assertions). No real server writes. Reload normal CList; open Slides,
add text, Share -> Create reading link -> Open in CList. Share should open its panel
without colliding with the old presentation document, and body should remain.
User browser/normal gate pending; earlier PASS:28 is recorded separately.

## Slides editor Share control (2026-12-12)

User noted there was no Share control in Slides. The removed global header button
was not a replacement for a service-owned control. Slides now has a labelled Share
button in its own toolbar, through options.onShare and the captured Slides controller.
It prepares collab-core on demand, preserves the current Y.Doc/body/references and
uses openEditorSharing/the existing invitation panel. No global Share button added.

First Share uses prepareCollabOwnedDocument's localDraft guard with the actual Y.Doc:
reject another existing v1/legacy identity and unsupported/anonymous creation; retain
confirmed creation receipts and do not replay uncertain writes. Existing owned remote
resources reuse their connection. Invitation-held decks cannot create owner grants;
forwarding remains deferred. Session/editor/document replacement expires preparation.

151 focused Node tests pass, zero failures/skips:
outputs/slides-share-control-validation.txt. All Slides tests plus sharing adapters,
owned preparation, Reader, entry/panel, opening, dispatch and script inventory.
Actual startup and connection/controller paths execute with mocked provider/HTTP/DOM;
real bundled Yjs checks retain deck identity/content. Embed rebuilt. No agent browser
or live service writes. Recovery initializer fixture supplies the new callback dependency.

Updated user fixture:
https://localhost:51888/tests/slides-shared-reader.browser.html?v=2026-12-12.4
Expected PASS:28 checks:16 reader assertions,6 real editor startup/cleanup assertions,
6 toolbar Share visibility/dispatch/release assertions. The fixture's onShare callback
is simulated; normal CList validates actual document preparation and invitation UI.
Reload CList, open Slides, add distinctive text, click Share in the Slides toolbar.
Confirm text remains, Create reading link appears, and Open in CList shows the deck
in Read while Write remains unchanged. If a remote name already exists, local draft
is retained with an error; choose a fresh document name in connection settings.
Browser/normal gate remains pending; previous user PASS:16 covers only the reader.

## Slides startup correction (2026-12-12)

User reported PASS:16 for the read-only viewer, but normal Slides startup failed:
sharedTarget is not defined. A connection-only parameter had been referenced in
the editor's local initialization branch. Removed that check only at startup;
invitation connection seeding restrictions remain unchanged. A Node regression
executes the actual startup block: reproduced the ReferenceError before the fix,
passes afterward for default local, seed:false and remote-connect startup.
137 focused Node tests pass; embed rebuilt. Evidence:
outputs/slides-shared-reader-startup-validation.txt. No agent browser execution.

Updated browser fixture also mounts/destroys the real full editor in both local
seed modes, in addition to the previously confirmed16 reader assertions:
https://localhost:51888/tests/slides-shared-reader.browser.html?v=2026-12-12.3
Expected PASS:22 checks. User run pending. Reload normal CList and retry opening
Slides, editing and Share -> Create reading link -> Open in CList. Normal Slides
and live sharing remain pending; the earlier viewer PASS does not establish them.

## Shared Slides reader (2026-12-12)

Local Collab promotion: user confirmed PASS:33 and Share works properly.
Slides reading links now open a live read-only slide viewer in Read; Write is retained.
136 focused Node tests pass (outputs/slides-shared-reader-validation.txt): all Slides
Node tests plus shared Reader, invitation entry/panel, opening, sharing dispatch and
script inventory. Embed build passes. Actual bundled renderer/Yjs/independent peer;
Node DOM/provider/HTTP simulated. No agent browser or live service writes.

Browser URL: https://localhost:51888/tests/slides-shared-reader.browser.html?v=2026-12-12.2
Expected PASS:16 checks: native DOM, real bundled renderer/Yjs, simulated peer,
text/shapes, safe images, navigation, no shared-data writes, live update and cleanup.
Normal:reload CList; open a Slides document with content, Share -> Create reading link
-> Open in CList. Check Read shows slides/navigation without editing controls and
Write retains its document. Check existing Slides editing/presentation/export.
Standalone Slides tools and LaTeX reader remain future work. User gate pending.
Command: Node tests/slides-*.test.cjs plus collab-shared-reader,collab-invitation-entry,
collab-invitation-panel,collab-opening,editor-sharing-dispatch,js-organization.test.cjs.
Full-suite2187 remains a prior checkpoint, not validation of these later changes.

## Local Collab draft -> first Share (2026-12-12)

User confirmed SH10 PASS:12 fixtures and normal CList works. Local promotion slice:
74 focused Node tests pass (outputs/collab-local-promotion-validation.txt). Actual
bundled Yjs/independent Y.Doc; provider/editor/DOM handoff mocked. Preparation test
executes the actual Collab header/owner metadata/unified-sharing path with synthetic
HTTP and verifies body/Y.Doc/reference retention. Full suite2187 remains the prior
SH10 baseline, not a claim of a new full run after this slice.
User browser:
https://localhost:51888/tests/collab-local-promotion.browser.html?v=2026-12-12.1
Expected PASS:33 checks, including6 actual bundled TipTap/native staging assertions;
HTTP/provider transport simulated. No live account, document, grant or public writes.
Normal:reload/open local Collab, type text before first Share and add a reference;
confirm retained body and Refs, then reading-link body on the real service. Existing
remote opening/sharing should still work. No agent browser execution/live writes.
Command scope:collab-local-promotion,collab-owned-preparation,collab-preparation,
collab-lifecycle,collab-header,collab-invitation-connections,collab-opening,
collab-creation,editor-sharing-dispatch,js-organization.test.cjs.


## SH10 sharing regression checkpoint (2026-12-11)

User confirmed corrected editor Share controls, public reading-link publication and
public stream inspection. Full Node suite2187/2187 pass, zero failures/skips
(outputs/document-sharing-final-node-validation.txt). Initial7 fixture dependency
failures corrected in editor-metadata/editor-references; full rerun passes. Separate
final asset/inline checks5/5 pass (outputs/document-sharing-final-assets.txt).
User closing URL:
https://localhost:51888/tests/document-sharing-final.browser.html?v=2026-12-11.14
Expected PASS:12 fixtures plus aggregate assertions. Child cases cover capabilities,
shared preparation, invitation panel, shared entry, header, draft review, main/popup
Chat, blank creation, composer, discovery and public publication view/workflow.
Mocks only:no live requests, grants, posts or public stream writes; no agent browser
execution. User guide:docs/document-sharing.md (repository-root-relative).
Do not mark all sharing work complete:Slides/LaTeX readers/hosted tools, holder
forwarding, owner directory routing, local draft promotion and additional live/server
authorization evidence remain tracked in docs/ai/document-sharing-plan.md.


## SH09b public-stream publication (2026-12-11)

SH09a user confirmed PASS:22 and normal Read announcements/Following/Unfollow.
206 focused Node tests pass (outputs/sh09b-validation.txt). Scope:public-document-
announcement, document-announcement, collection*, web-page*, did-update*, clistbin*,
editor-sharing*, collab-invitation-panel and js-organization.test.cjs. Services,
storage/crypto/HTTP are mocked; no agent browser or live public writes.
User browser:
https://localhost:51888/tests/public-document-announcement.browser.html?v=2026-12-11.12
Expected PASS:14 checks. Actual public-disclosure view and staged publication;
additional catalog/controller/metadata recovery/Following round-trip tests Node-only.
Normal:reading invitation -> Public stream; opening/Close has no writes. Publishing
is PUBLIC and requires Publish publicly. Use a document intentionally made public;
check resulting stream and Following discovery. First stream may need existing
Me -> Update DID to advertise URL. No automatic identity/access changes.
Check published stream reads only; Save stream settings writes metadata only;
Update existing stream requires known IDs and never creates catalog replacements.
See document-sharing-plan SH09b for retained/uncertain outcomes and limitations.


## SH09a document announcement discovery (2026-12-11)

SH08 user confirmed PASS:31, Share/Post/Cancel and preserved source document.
User browser:
https://localhost:51888/tests/document-announcement.browser.html?v=2026-12-11.11
Expected PASS:22 checks. Actual public projection and explicit Following discovery;
DID/outbox HTTP and ownership simulated; no live reads/writes/invitation resolution.
Node coverage includes literal cards, click ownership and actual Following action
using Reader commit (not render) with ownership transfer after accepted result.
Normal:Following has Read announcements; no advertised outbox or no announcements
is explained. Publication into outbox is the next SH09b slice, so existing streams
need not have any document entries yet. Existing Following/Unfollow remain available.
Focused results:outputs/sh09a-validation.txt; no full-suite/browser/live-service claim.


## SH08 shared-document announcements (2026-12-11)

User confirmed SH07 PASS:24 checks and normal no-peer creation/Copy editing link.
51 focused Node tests pass (outputs/sh08-validation.txt). Includes composer, publishing
controller/workflow, invitation panel, sharing dispatch, preparation and directories.
Mocked publishing/TinyMCE/service boundaries; no browser/live publication by agent.
User browser URL:
https://localhost:51888/tests/collab-composer.browser.html?v=2026-12-11.10
Expected PASS:31 checks. Additional controller/required-link tests are Node-only.
Normal:Share link -> Post; confirm announcement body and Cancel preserve document.
Final Publish to selected accounts is an explicit real write; result rows retained,
partial/unconfirmed results keep composer. No automatic retry of attempted destinations.
Reading/editing access remains the originally selected invitation, never inferred
from the announcement destination. See document-sharing-plan SH08 checkpoint.


## SH07 blank Chat document creation (2026-12-11)

186 focused Node tests pass (outputs/sh07-validation.txt); Slides embed rebuilt.
Node/service/provider/draft/Chat boundaries mocked; no agent browser/live writes.
User confirmed SH06 PASS:2 fixtures and main/pop-out Open in CList works.
Current browser URL:
https://localhost:51888/tests/chat-document-creation.browser.html?v=2026-12-11.8
Expected PASS:23 checks. Actual staged workflow and Chat controller, synthetic
HTTP/editor/review/Chat operations. Additional Node tests execute title/type modal
and actual creator bridge, including an accepted write followed by newer draft.
Normal:Start document asks title/type (Collab, Slides, LaTeX); blank content, editing
invitation, draft review and Save continuation; opening works from another peer.
Failed announcement continuation must retain original resource/grant, not create
another. Legacy transcript helpers remain compatibility-only; normal flow is blank.


## SH06 document Chat cards (2026-12-11)

User confirmed previous5 browser fixtures and normal read/edit links/settings behavior;
extra main-menu Share button removal confirmed. Current user browser gate:
https://localhost:51888/tests/document-sharing-chat.browser.html?v=2026-12-11.7
User confirmed PASS:2 fixtures and opening from both main/pop-out Chat. Real client controllers/views;
channels/windows/peers/document opening are mocked, no live requests/writes.
Normal:connected Chat with pop-out open, send an invitation and Open in CList from
each view; confirm draft review. Main owns private proof and popup uses opaque IDs.
Focused combined Node42/42 pass; exact tested scope recorded
in outputs/sh06-validation.txt. Server API now states5-second passive revalidation;
this is documentation evidence, not agent protocol/expiry/revocation testing.


## Document invitation integration (2026-12-11)

Full Node suite:2148/2148 pass (outputs/document-sharing-integration-validation.txt).
Mocked client evidence only; no browser execution or live grants/writes. User confirmed
previous capability fixture PASS:36. Current combined browser URL:
https://localhost:51888/tests/document-sharing-integration.browser.html?v=2026-12-11.6
User confirmed PASS:5 fixtures; normal CList reading/editing links work and settings
checks do not open the composer. Removed unrequested main-menu Share button; editor
Share controls remain. Additional limitations:
[invitation checkpoint](../docs/ai/document-sharing-integration.md).
Invitations panel alone:collab-invitation-panel.browser.html?v=2026-12-11.6,23 checks.
New Node coverage:collab-v1-transport, collab-owned-preparation, collab-invitation-panel,
collab-invitation-connections, collab-shared-reader, collab-invitation-entry and
editor-sharing-dispatch.test.cjs. Passive-reader server revocation fix pending separately.


## SH03 capability discovery (2026-12-11)

31 focused Node tests pass, including36 capability assertions and current sharing/
composer/entry/demand/preparation/settings/directory regressions. Live read of public
capabilities matches the deployment report; no live invitation/permission/write test.
Review:../docs/ai/document-sharing-sh03-review.md. Exact HTTP/WS auth/request response handoff remains pending.

User browser fixture:
https://localhost:51888/tests/collab-sharing-capabilities.browser.html?v=2026-12-11.5
Expected PASS:36 checks. Actual validator/guarded reader with synthetic HTTP;
no credentials, live services, storage or grant issuance. User confirmed PASS:36 browser checks (2026-12-11).
Do not mark role-sensitive invitation integration complete from capabilities alone.

## Shared-document client preparation (2026-12-11)

42 focused Node tests pass across preparation, opening, editor sharing, Collab/
LaTeX preparation, Slides recovery, settings diagnostic and directory invariants.
Exact selection/evidence:../docs/ai/document-sharing-client-preparation.md. Inventory/order unchanged; normal script
cache versions updated. Pure helpers/new descriptor formats only; no server API,
invitation issuance, access changes or new sharing UI activated.

Browser URL:
https://localhost:51888/tests/shared-document-preparation.browser.html?v=2026-12-11.4
Expected PASS:21 checks. Pure validation and real Web Crypto; no service/storage/
publication/document writes. User confirmed PASS:21 browser checks (2026-12-11). No full suite or
live collaboration claim; integration waits for Claude's SH03 protocol return.

## SH01a server repair - maintainer confirmed (2026-12-11)

User supplied maintainer report:connection.readOnly correction deployed, existing
uncommitted work preserved. Isolated actual Hocuspocus2.15.3/provider2.15.3/Yjs13.6.18
before/after tests cover anonymous/authenticated readers, ordinary editors and
anonymous-disabled rejection. Independent connection and SQLite checks show buggy
reader writes before, rejection after. Opaque-token identity lookup is stubbed;
this is not live JWT/federation or production document-write evidence. Internal/
public health checks passed; existing sessions reconnect after graceful restart.
No agent-run server validation or additional local test sweep. SH01a complete.
See ../docs/ai/document-sharing-sh01a-results.md. Role-bound invitations/revocation/expiry remain separate.

## SH01 document-sharing diagnostic (2026-12-11)

User approved saving the shared-document plan and beginning SH01 only. No application
behavior or live document/access changes. Plan:../docs/ai/document-sharing-plan.md; evidence audit:../docs/ai/document-sharing-sh01-audit.md.
21 focused Node tests pass across sharing-settings-diagnostic, collab-share,
collab-composer and editor-sharing. Published-server authentication was separately
evaluated with a mocked DB (8 assertions); not live authorization evidence.

User diagnostic URL:
https://localhost:51888/tests/sharing-settings-diagnostic.browser.html?v=2026-12-11.3
Expected PASS:14 checks. Real Share/composer and production modal shell; synthetic
404/GET recovery, no live service/clipboard/access/publication writes. This does
not exercise all global app handlers or reproduce the original user's session.
Normal read-only check:existing document Share -> Check current settings; report
whether composer appears. Do not toggle access or click Post for that manual check.
User confirmed PASS:14 browser checks and normal Check current settings does not
open composer (2026-12-11). Maintainer supplied deployed-code audit:readOnly
property typo prevents Hocuspocus enforcement. The8 source-mock assertions only
checked assignment, not library enforcement; do not cite them as access protection.
SH01 complete; proposed enforcement repair and later server contracts await approval.

## JavaScript directories (2026-12-11)

Moved410 owned files into service/feature directories while retaining filenames.
Main/standalone entries, source-relative imports/JSDoc, Node/browser test paths
and documentation are updated. Vendor bundles unchanged. Loading policy/order
retained:389 feature scripts/15 foundation/174 common/87 account-dependent/
261 all-account automatic/128 demand scripts in20 groups.

Full combined Node suite PASS:2109/2109, zero failures/skips (outputs/js-organization-validation.txt). Initial run found five remaining test path/stub assumptions (27 failed cases); corrected the test references and reran the full suite successfully. File/import/entry/inline-syntax checks passed; User confirmed PASS:18 combined browser fixtures and all normal CList checks (2026-12-11). Directory reorganization is complete. This is separate from automated Node evidence and does not assert untested live writes. Local server HTTP read of combined fixture returned200; this is asset delivery, not browser execution. One user browser URL:
https://localhost:51888/tests/js-organization.browser.html?v=2026-12-11.2
Expected PASS:18 fixtures plus aggregate count. Mocked services/peers/storage;
layout cases measure fixture geometry. Normal application confirmation remains
user-run. See [directory guide](../docs/js-organization.md) and [AI progress plan](../docs/ai/js-organization-plan.md).

## Identity, migration and administration loading (2026-12-11)

Implemented all three approved groups before one combined validation checkpoint.
Identity21, migration7 and App Settings4 now load on demand. Common entries retain
menus/loading/retry; migration is opened separately inside hosted Identity.
Following and Chat no longer depend on identity management; common crypto remains.
Existing operation coordination, write receipts and explicit recovery remain.

Current feature counts:389 total/15 foundation/174 common/87 account-dependent/
261 all-configured automatic;20 demand groups defer128 scripts. Foundation is
included in common; shell/vendor scripts are outside these feature counts.
No speed measurement or live-write claim. See [management loading plan](../docs/ai/management-loading-plan.md).
Combined full Node suite PASS:2104/2104, zero failures/skips (outputs/management-loading-validation.txt). Initial run exposed missing methods in the new synthetic DOM fixture; corrected its HTML-model setup and reran the full suite successfully. User confirmed PASS:43 browser checks and normal CList:Identity, migration form and App Settings open correctly; Following and Chat still work (2026-12-11). This phase is complete. This confirms opening/reading behavior, not live identity mutations, migration execution or settings writes.

Browser URL: https://localhost:51888/tests/management-demand.browser.html?v=2026-12-11.1
Expected PASS:43 checks. Actual modules/controller/view mounting with synthetic
HTTP/storage/crypto; no identity, migration or administration writes.
Normal checks:Identity/status, explicit migration form (no Preview/Run), App Settings
picker if authorized, Following and Chat identity display. No destructive checks.

## Selective-loading closeout - complete: Node and user checks passed (2026-12-10)

User confirmed translation entry fixture19 and normal preference/toggle/translation,
then authorized completing remaining implementation before one combined test set.
This supersedes the intermediate per-child browser gates for this closeout.

Final runtime changes: translation workflow1 onDemand; Event editor1 onDemand.
Calendar publish helper moves to its own common group; calendar data/browser/ICS4
and account-scoped subscriptions2 retain behavior. Common Event opening entry uses
existing loader, captures owner/session/reader/editor/event/caller, preserves durable
event identity, coalesces duplicate waiting edits and rejects stale targets. Loaded
opening returns existing switch promise; actual handler/savers register late.
Calendar/collection actions return/await that completion. These guards cover code
readiness, not cancellation of queued or service-owned asynchronous editor mounting.
No event data/publishing/Save protocol change and no new enablement algorithm.

Audit of remaining common roots and explicit reasons:docs/ai/selective-loading-closeout.md.
Final inventory389 total/15 foundation/206 automatic common/293 all configured;
17 demand groups defer96 files. Counts are not latency measurements. Deferred
Collab Share, server titles/previews/empty documents and Google access remain roadmap
items; no server/deployment/git publication work in this closeout.

Full Node suite: PASS 2103/2103, zero failures/skips (outputs/selective-loading-final-validation.txt). Initial run found one outdated account-panel fixture loading the former Public Feed hook module; corrected it to use the common entry and reran the full suite successfully. User reported PASS:14 fixtures and all normal CList checks passed (2026-12-10). Command:

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | ForEach-Object { 'tests/' + $_.Name }
node --test @testFiles
```

One user browser URL: https://localhost:51888/tests/selective-loading-final.browser.html?v=2026-12-10.46
Expected PASS:14 fixtures, followed by aggregate assertion count. Runs isolated
fixtures sequentially in one visible iframe; no paid/live API, publishing, account
import or event writes. Actual local scripts/graph and layout geometry where stated;
HTTP/services/storage/contexts/editor mounting are mocked as each fixture describes.
Do not equate this with normal-app or live service coverage.

After browser fixture, normal CList checklist:reload; confirm translation preference/
toggle/first translation, Calendar view, first Event picker/Add/Edit and existing
collection event opening. Confirm Event/ICS choices remain independent of Calendar
subscription enablement. Spot-check Read/Find, public feeds, editors/Collab, summary,
Chat and Save as configured. No publish/delete/new import requested.

## S10j4b guarded translation entry - user confirmed (2026-12-10)

User confirmed translation boundary fixture14 and stored toggle preference/normal
translation after reload. Common API now prepares absent translation workflow via
existing ensureGroups(['translation'], current), reusing controller assertCurrent.
Workflow exports CList.translationImplementation run/step methods. Loaded dispatch
remains direct; preference/controller initialization and synchronous toggle stay
common. Disabled automatic/no-account fallbacks do not request workflow code.

Controller still owns captured key/source/service access/revision/form lifetime
and original-text fallback. Code readiness is inside its existing5-second timed
work, so timeout or expiry prevents late transport after script delivery. Explicit
detectLanguage/translateToEnglish capture key/session/service access before waiting
and reject an expired caller. Raw explicit APIs preserve their no-account defaults.
No API endpoint, detection/translation behavior, timeout duration or preference key
change. Code guards do not cancel already-dispatched remote calls. Workflow1 stays
eager pending its separate omission gate; counts389/208/295 and15 demand groups/94
files unchanged. Existing data workflow has no new UI side effects.

58 focused Node tests pass (outputs/translation-entry-validation.txt): real common
preference/controller/view/API with new readiness19 assertions, existing translation,
preference restoration, AI access, reader/row and graph regressions. New fixture19
mocks transport implementation, readiness, storage/account/session and timeout
delivery; no external requests or real preference writes. It checks loaded/cold
paths, stale key/reader/session/toggle/access, visible failure/explicit retry, direct
APIs, timeout/late delivery and changed form. No agent browser/live API evidence.

User fixture: https://localhost:51888/tests/translation-entry.browser.html?v=2026-12-10.45
Expected PASS:19 checks. Reload normal CList; confirm saved translation preference,
toggle and normal translation still work. Next:j4c workflow1 onDemand plus real
late workflow evaluation/transport mocks before its browser/normal gate.

### Reproduce S10j4b validation

```powershell
node --test tests/translation-entry.test.cjs tests/translation-boundary.test.cjs tests/translate.test.cjs tests/feature-groups.test.cjs tests/preference-restoration.test.cjs tests/ai-enablement.test.cjs tests/reader-controller.test.cjs tests/reader-row-context.test.cjs
```

58/58 Node tests, zero failures/skips. Fixture19 exercises actual common controller/
view/API with synthetic workflow/timeout/loading and source/storage. Existing real
workflow tests remain separate HTTP-mock evidence; no live translation coverage.
Affected browser references use common API/workflow cache version45.

## S10j4a translation boundaries - user confirmed (2026-12-10)

User confirmed summary demand fixture14 and normal first/subsequent thread
summaries after reload. Summarization loading complete within reported scope;
raw API transport/ownership evidence remains mocked, not new live AI coverage.

Translation audit: translate.js constructs its controller during evaluation,
restores stored preference and publishes enabled/pending state and toggle label.
That preference/toggle lifecycle must stay common. Controller run captures key/
source/access/revision and handles timeout/original-text fallback; explicit legacy
detect/translate APIs also need preparation before future workflow omission.

Manifest-only split: translation-entry3 holds existing view/controller/API;
translation1 holds request workflow and requires entry. Both remain eager. View/
controller/API now precede workflow; APIs/dependency closures defer references
until actual requests, and initialization does not call transport. No preference,
key/account, endpoint, prompt, response, timeout or translation behavior changed.
Counts389/common208/all configured295,15 demand groups/94 deferred unchanged.

42 focused Node tests pass (outputs/translation-boundary-validation.txt): actual
common preference/controller/view and late workflow registration, existing
translation, preference restoration, AI access and manifest-order regressions.
Fixture14 uses actual four scripts/production loader with common delivery,
localStorage, account/source and transport mocked. Storage is a global lexical
fixture binding; real browser preferences are not changed. Native local manifest
fetch is captured before HTTP guard. No live translation or agent browser evidence.

User fixture: https://localhost:51888/tests/translation-boundary.browser.html?v=2026-12-10.44
Expected PASS:14 checks. Reload normal CList; confirm translation toggle reflects
its stored preference and translation behaves as before if configured. Next:j4b
guarded transport readiness preserving synchronous toggle and controller timeout/
ownership, then j4c workflow1 demand flag after its own gate.

### Reproduce S10j4a validation

```powershell
node --test tests/translation-boundary.test.cjs tests/translate.test.cjs tests/feature-groups.test.cjs tests/preference-restoration.test.cjs tests/ai-enablement.test.cjs
```

42/42 Node tests, zero failures/skips. New fixture14 verifies real preference
initialization/toggle without workflow, disabled/no-account fallback paths, late
workflow registration and safe state. HTTP is guarded; storage/account/source are
synthetic. User browser and normal-app confirmation remain separate.

## S10j3c summary demand loading - user confirmed (2026-12-10)

User confirmed summary-entry fixture20 and normal thread summary after reload.
Production change only: summarization2 (request workflow/controller) becomes
onDemand. Common summary-entry2 retains view/capture, APIs and guarded readiness;
existing shared loader/controller handle first use. AI account presence/permission
z and service access remain separate from code selection. No prompt/model, account
configuration, HTTP/response, literal output or editor-load behavior changed.

Inventory389/foundation15/common208/all configured295;15 demand groups defer94
files. Common/configured selection falls2 from210/297; total unchanged. Counts
represent code selection, not measured latency or byte savings.

816 focused Node tests pass (outputs/summary-demand-validation.txt): account-profile
matrices, startup/loader, actual summary late evaluation/transport with mocks, entry
ownership and previous public/reader/editor/Chat/Save regressions. New fixture14
evaluates all four real summary files using production graph/loader; ordinary
profiles omit implementation, first explicit API request loads workflow then
controller and uses captured fake account through mocked HTTP, second request
reuses code. No live AI calls or agent browser evidence. Entry fixture20 separately
covers duplicate/stale UI/readiness failures. Existing summary fixture covers real
view input/output/Load bindings with browser DOM and mocked external effects.

User fixture: https://localhost:51888/tests/summary-demand.browser.html?v=2026-12-10.43
Expected PASS:14 checks. Reload normal CList; confirm the first Summarize thread
action works and subsequent summaries still work. No model/account changes
requested. After confirmation: summary consolidation, then translation audit.

### Reproduce S10j3c validation

816/816 Node tests pass, zero failures/skips.

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(summary-.+|summarize|public-feed-.+|other-readers|post-login|service-dispatch|save-panel|collection-browser|editor-sharing-demand|editor-sharing-entry|editor-sharing|collab-.+|account-flows|chat-demand|chat-passive-consumers|annotation-context|etherpad-document|chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }
node --test @testFiles
```

New fixture14 binds local manifest fetch before synthetic HTTP installation, then
delivers actual summary scripts. All AI requests/responses and account lookup are
mocked; no live AI usage. Historical boundary fixture12 now expects demand
implementation while entry remains common; profile assertions reflect the2-file
omission. Earlier reported browser results describe their original versions.

## S10j3b guarded summary entry - user confirmed (2026-12-10)

User confirmed summary boundary fixture12 and normal Summarize thread. Common
summarize.js now owns first-use preparation through existing shared ensureGroups
(['summarization'], current). Existing controller registers summaryImplementation
show/request methods. Loaded calls delegate without waiting for code. Existing
summarySource helper moves to common entry and remains shared with controller.

Cold UI capture retains input/output view, excluded-output input snapshot, type,
account, reader/session/auth source and shared AI service-access guard before waits.
Identical waiting clicks coalesce; newer intent, changed input/account/session/reader
or replaced surface/application expires old dispatch and feedback. Preparation
errors use existing view feedback and explicit retry; no automatic AI request retry.
Direct summarizeText retains supplied text/account and guards auth/account/service
across code readiness; unlike a feed action, it is not scoped to reader navigation.
Credentials/text/callbacks remain transient, outside presentation state.

After handoff, existing summary controller owns requests, result and Load actions;
readiness guards do not cancel already-dispatched AI calls. Existing request
workflow/model/prompts/permission z and literal output are unchanged. Both groups
still eager:389 total/common210/all configured297,14 demand groups/92 deferred.

55 focused Node tests pass (outputs/summary-entry-validation.txt): entry20 plus
existing summary workflow/controller/view, AI access, reader/row ownership, dispatch
and manifest regressions. New fixture20 uses actual common API/readiness with
view/account/session/loader and AI handoff mocked; no AI calls or writes. Existing
summary fixture separately checks real DOM input exclusion/literal results in user
browser; its common/controller cache references are updated42. No agent browser.

User fixture: https://localhost:51888/tests/summary-entry.browser.html?v=2026-12-10.42
Expected PASS:20 checks. Reload normal CList; confirm Summarize thread still works
as before. After confirmation:j3c request/controller2 demand flag and actual late
registration coverage. No model or account configuration change requested.

### Reproduce S10j3b validation

```powershell
node --test tests/summary-entry.test.cjs tests/summarize.test.cjs tests/summary-boundary.test.cjs tests/reader-controller.test.cjs tests/service-dispatch.test.cjs tests/feature-groups.test.cjs tests/ai-enablement.test.cjs tests/reader-row-context.test.cjs
```

55/55 Node tests, zero failures/skips. New shared fixture20 checks UI/raw APIs,
waiting duplicate coalescing, stale ownership/access, explicit retry and missing
registration with synthetic handoff. Existing summary fixture covers the actual
request/controller/view separately, including nested output exclusion.

## S10j3a summary boundaries - user confirmed (2026-12-10)

User confirmed public reading demand fixture18 and normal public choices/first-use
reading/existing personal collection editing after reload. Public-feed loading is
complete within reported scope: catalogue/presentation2 common, reading2 and
membership1 independently demand-only. Earlier mocks/live distinctions remain.

Summarization audit: ui.js thread actions call handleSummarize; legacy explicit
summarizeText and synchronous getInputText also remain public APIs. Existing
controller captures view text/account, coalesces identical busy requests and guards
reader/session/account/input lifetime. Future readiness must capture before waiting,
preserve exclusion of nested summary output from input and expire replaced DOM.
No model/prompt/API policy change authorized by this loading work.

Manifest-only preparation: common summary-entry2 contains existing view then API;
summarization2 contains workflow then controller and requires entry. Both groups
remain eager. Declarative API functions reference implementation only when called;
registration has no request. Flat-order regression explicitly updates this four-file
sequence. No service bodies, data shapes, account permission z or summary UI changed.
Inventory389/common210/all configured297;14 demand groups/92 deferred unchanged.

41 focused Node tests pass (outputs/summary-boundary-validation.txt): actual four
summary scripts in separate production closures, existing summary request/controller/
view regressions, manifest, reader dispatch and service policy. Fixture12 uses real
module evaluation with common dependency delivery and z account lookup mocked.
No AI calls, credentials in state, agent browser or live model evidence.

User fixture: https://localhost:51888/tests/summary-boundary.browser.html?v=2026-12-10.41
Expected PASS:12 checks. Reload normal CList; confirm Summarize thread remains
available and normal summarization works if configured/used. Next:j3b guarded
common summary readiness, then j3c demand implementation after its own gate.

### Reproduce S10j3a validation

```powershell
node --test tests/summary-boundary.test.cjs tests/summarize.test.cjs tests/feature-groups.test.cjs tests/reader-controller.test.cjs tests/service-dispatch.test.cjs
```

41/41 Node tests, zero failures/skips. Fixture12 checks independent actual entry
registration, public compatibility APIs and z account lookup, ordered late module
evaluation and empty presentation state; no model request. Existing summary fixture
continues to test mocked transport/controller/view behavior separately.

## S10j2d2 public-feed reading demand loading - user confirmed (2026-12-10)

User confirmed reading-entry fixture16 and normal public choices/reading/personal
collection editing after reload. Production change only: public-feeds2 (requests
and reader controller) becomes onDemand. Public-feed-catalog1 and presentation1
remain common, preserving visitor discovery, schemas/form hook and post-login
setup; membership1 remains independently demand-only. Common loadPublicFeed
captures/retains reader context and uses existing shared ensureGroups. No new
transport, permissions, enablement, rendering or service write behavior changed.

Inventory389/foundation15/common210/all configured297;14 demand groups defer92
files. Common/configured counts decrease2 from212/299; total unchanged. Script
selection counts are not measured startup latency or byte savings.

806 focused Node tests pass (outputs/public-feed-reading-demand-validation.txt):
account matrices, startup/loader/demand/ownership, public/LocalRSS/post-login and
earlier feature regressions. New fixture18 evaluates actual common/reading modules
through production graph/loader; guest discovery stays available before reader
registration, first selection delivers request then controller once, actual mocked
HTTP result reaches captured context, second selection reuses code and membership
remains omitted. Common dependency delivery, HTTP, rendering/context are mocked.
No agent browser, live service or write evidence. Entry fixture16 separately
covers stale contexts/session/application, errors and explicit retry.

User fixture: https://localhost:51888/tests/public-feed-reading-demand.browser.html?v=2026-12-10.40
Expected PASS:18 checks. Reload CList; confirm public-feed choices, first selected
feed reading, and editing an existing already-personal collection. No import/save
requested. After this gate: consolidate public-feed selection/evidence, then
S10j3 summarization audit. Common discovery/presentation have intentional reasons.

### Reproduce S10j2d2 validation

Use the S10j2c broad focused command below unchanged: public-feed-.+ includes the
new reading-entry and reading-demand cases. Current result806/806 Node, zero
failures/skips; output in outputs/public-feed-reading-demand-validation.txt.

Small demand/entry regression selection:

```powershell
node --test tests/public-feed-reading-demand.test.cjs tests/public-feed-reading-entry.test.cjs tests/public-feed-demand.test.cjs tests/public-feed-boundary.test.cjs tests/other-readers.test.cjs tests/demand-loading.test.cjs
```

New fixture18 binds native fetch before the synthetic HTTP helper so only local
manifest/script delivery is real; discovery/items responses and rendering/context
are mocked. No live service or credential usage. Older profile fixtures now expect
reading demand selection and updated counts; previous browser results are historical.

## S10j2d1 public-feed reading entry - user confirmed (2026-12-10)

User confirmed membership demand fixture15 and normal public reading/first-use
personal collection editing. Audit: guest Read opens public discovery; feed loading
need not be present until a collection is selected. Prepare that boundary first.

Move unchanged discovery controller/WeakMap into common public-feeds.js and keep
public-feed-view.js in common public-feed-presentation1. Remaining public-feeds
implementation group now has request/controller2; both remain eager in this step.
Presentation precedes request/controller in manifest (declarations only); graph
order regression updated explicitly. No new files/count changes. Membership remains
demand-only and does not require reading/presentation implementation.

Common loadPublicFeed captures accountless reader surface before readiness or uses
provided account context unchanged. Common PublicFeed initialize forwards that
context and advertises supportsRequestContext. Use shared ensureGroups with original
reader guard; reject stale session/request/application, report owned readiness errors
through existing feed feedback and permit explicit retry. Existing implementation
loadPublicFeedImpl registers CList.publicFeedReading.load and retains transport,
private/public routes, credentials, normalizing/rendering and row binding. It no
longer overwrites common compatibility entries. No new cancellation/write claims.

115 focused Node tests pass (outputs/public-feed-reader-entry-validation.txt): new
common discovery/readiness16 assertions, real public/LocalRSS operations with mocks,
post-login/dispatch, reader ownership/row contexts, demand selection and manifest
order. New fixture16 uses actual common controller/presentation; discovery HTTP,
request contexts, readiness and reading implementation mocked. No agent browser,
live reading or write evidence. Inventory389/common212/all configured299;13 demand
groups/90 deferred files unchanged. Updated common/reader fixture caches39.

User fixture: https://localhost:51888/tests/public-feed-reading-entry.browser.html?v=2026-12-10.39
Expected PASS:16 checks. Reload CList; confirm public-feed choices/reading and
existing personal collection editing. Visitor discovery should remain available
where normally offered. Next:j2d2 demand flag for the two loading implementation
files after this gate; common discovery/presentation stay available.

### Reproduce S10j2d1 validation

```powershell
node --test tests/public-feed-reading-entry.test.cjs tests/public-feed-entry.test.cjs tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs tests/public-feed-boundary.test.cjs tests/public-feed-demand.test.cjs tests/feature-groups.test.cjs tests/post-login.test.cjs tests/service-dispatch.test.cjs tests/other-readers.test.cjs tests/localrss-enablement.test.cjs tests/reader-controller.test.cjs tests/reader-readiness.test.cjs tests/reader-row-context.test.cjs tests/demand-loading.test.cjs
```

115/115 Node tests, zero failures/skips. Existing boundary/demand fixture helpers
now include common presentation and current registry ownership; earlier browser
results are historical. New fixture16 focuses on discovery and captured reading
readiness with request/transport/implementation mocks.

## S10j2c public-feed membership demand loading - user confirmed (2026-12-10)

User confirmed common entry fixture26 and normal public reading/existing personal
feed collection editing. Production change only: public-feed-membership1 becomes
onDemand. Catalogue/schema/form hook, post-login setup and visitor reader3 remain
common. Existing wrappers use shared ensureGroups; no operation/transport/permission
or enablement code changed. Both PublicFeed and LOCALRSS consumers use the same
implementation; legacy internal write limitations remain as previously documented.

Inventory389/foundation15/common212/all configured299;13 demand groups defer90
files. Common/configured selection falls1 from213/300; total unchanged. These are
selection counts, not measured latency or byte savings.

804 focused Node tests pass (outputs/public-feed-demand-validation.txt): account
profile matrices, production graph/loader, startup/readiness, existing editor/
reader/Chat/Save and public-feed/post-login/LocalRSS regressions. New fixture15
evaluates real common metadata/reader scripts and late membership script, with
other common delivery mocked. First operation is real already-personal account
preparation (no import/write); verifies one-time delivery, both service consumers,
retained form/schema and visitor reader. No agent browser or live service evidence.

User fixture: https://localhost:51888/tests/public-feed-demand.browser.html?v=2026-12-10.38
Expected PASS:15 checks. Reload local CList; confirm public-feed reading, then
open an existing already-personal feed collection for editing as its first editing
action. No import/save requested. After confirmation:j2d visitor-reader/discovery
audit and readiness decision before any further omission.

### Reproduce S10j2c validation

804/804 Node tests pass, zero failures/skips.

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(public-feed-.+|other-readers|post-login|service-dispatch|save-panel|collection-browser|editor-sharing-demand|editor-sharing-entry|editor-sharing|collab-.+|account-flows|chat-demand|chat-passive-consumers|annotation-context|etherpad-document|chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }
node --test @testFiles
```

New fixture15 uses actual late implementation with an existing-personal synthetic
account; no service operations. Earlier fixture26 covers stale caller/access/input
and failures with implementation/readiness mocked. Profile-count assertions follow
the single manifest flag; legacy boundary fixture18 now expects demand membership
while retaining common visitor reading. Earlier browser results are historical.

## S10j2b public-feed editing entry - user confirmed (2026-12-10)

User confirmed boundary fixture18 and normal public-feed reading/existing personal
collection editing. Prepare editing readiness without omitting implementation yet.

Common public-feeds.js now owns the existing three compatibility functions and
PublicFeed account form hook. public-feed-editor.js retains existing data/request
operations with Impl names and registers CList.publicFeedMembership ensure/open/
save methods. Loaded dispatch preserves direct method binding and arguments; no
new delay/readiness request. Cold dispatch captures detached account/binding/member
inputs (preserving extensions), original credentials/key privately, caller/session/
account/editor ownership and shared serviceAccess capture; it uses existing
startup.ensureGroups(['public-feed-membership'], current), then checks before handoff.
Missing/failed preparation rejects to existing feedback and never automatically
retries imports or writes. LocalRSS effective requestBase/caller assertion preserved.
No new enablement algorithm, data contract or service transaction behavior.

Account Edit Feed Collection remains available before implementation registration.
Retired forms/dirty edits reject readiness and stale completion cannot update their
fields; existing account update and editor-opening paths remain reused. Transport/
legacy write internals still own their asynchronous work after handoff. Readiness
guards do not cancel dispatched writes or add full legacy session safety.

81 focused Node tests pass (outputs/public-feed-entry-validation.txt): new common
entry/capture/form checks, actual public editing/account/reader/post-login/LocalRSS
and dispatch/manifest regressions. Fixture26 uses actual common entry/form hook
with synthetic readiness, implementation, session/access and feedback. No service
request, database import/account save or editor mount in the new fixture; existing
operation tests remain mocked evidence. No agent browser/live validation.

All three groups remain eager; visitor reading and inventory389/213 common/300
configured,12 demand groups/89 deferred files unchanged. New browser asset version
2026-12-10.37 for common/editor modules and affected fixture references.

User fixture: https://localhost:51888/tests/public-feed-entry.browser.html?v=2026-12-10.37
Expected PASS:26 checks. Normal CList: public-feed reading and opening an already
personal feed collection for editing; no import/save requested. Next:j2c mark
membership implementation demand-only after this gate.

### Reproduce S10j2b validation

```powershell
node --test tests/public-feed-entry.test.cjs tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs tests/public-feed-boundary.test.cjs tests/feature-groups.test.cjs tests/post-login.test.cjs tests/service-dispatch.test.cjs tests/other-readers.test.cjs tests/localrss-enablement.test.cjs tests/collection-save.test.cjs
```

81/81 Node tests, zero failures/skips. New fixture26 covers three loaded calls,
guarded preparation, detached input, private token/key, stale owner/access, retry,
missing registration and actual common form dirty/valid/retired controls. Readiness
and operation handoff are mocked; no claim of new cancellation for legacy writes.

## S10j2a public-feed boundaries - user confirmed (2026-12-10)

Audit: public feeds5 combine visitor reading, account schema/post-login discovery
and personal collection editing used by both PublicFeed and LOCALRSS. PublicFeed
must not be scoped solely to saved accounts: guest collections are an intentional
entry. Editor file also registers account form decoration and exposes helpers used
by LocalRSS and collection Save; defer only after common compatibility is prepared.

Manifest-only production change: public-feed-catalog1 (existing public-feeds.js),
public-feeds3 (request/view/reader) and public-feed-membership1 (existing editor).
Reading and membership both require catalogue; neither requires the other. All
remain common/eager here, preserving exact five-file order, guest discovery,
post-login seeding, schemas, guarded readers/rows and existing edit/save operations.
No function bodies, data shapes, service policy, requests or write behavior changed.
Inventory unchanged389/15 foundation/213 automatic common/300 all configured;
12 demand groups still defer89 files. This is preparation, not a latency claim.

80 focused Node tests pass (outputs/public-feed-boundary-validation.txt): actual
five-file registration in separated production closures, public account/editor
regressions, other readers, LocalRSS, post-login setup, service dispatch and graph
order. LocalRSS test bootstrap now includes all three split groups, equivalent
to its previous five-file bootstrap. New fixture18 evaluates real public modules
with common dependency delivery mocked; no service operations, editor/reader
mounting, account or database writes. Browser/live evidence remains user-run.

User fixture: https://localhost:51888/tests/public-feed-boundary.browser.html?v=2026-12-10.36
Expected PASS:18 checks. Normal CList: read a public feed; verify visitor/public
feed choices and existing personal feed collection editing if already configured.
No creation/import/save requested for manual checks. Next:j2b common editing
entry/form-hook readiness, then j2c editing demand flag; reader/visitor work later.

### Reproduce S10j2a checks

```powershell
node --test tests/public-feed-boundary.test.cjs tests/feature-groups.test.cjs tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs tests/post-login.test.cjs tests/service-dispatch.test.cjs tests/other-readers.test.cjs tests/localrss-enablement.test.cjs
```

80/80 Node tests, zero failures/skips. Shared fixture18 demonstrates actual
registration without requests, not live public collection/database behavior.

## S10i5 consolidation complete; S10j1 video audit (2026-12-10)

User confirmed document-list fixture6 and scrolling to final Collab row in normal
CList. Close the Collab loading stage within recorded evidence: core fixture22 and
fresh-reload Collab/LaTeX/Load; earlier link/creation/transfer, Start/Save/Cancel,
Save continuation/visible message, editor layout8 and list layout6 confirmations.
Account edit-form manual result and live invitation/synchronization are not newly
claimed. Server titles/previews/empty-record investigation and deferred Share
behavior remain roadmap work, separate from selective loading.

29 focused Node consolidation tests pass (outputs/collab-consolidation-validation.txt):
production manifest/selection/loader and actual late core registration plus document
browser with service effects mocked. Current inventory probe:389 total,15 foundation,
213 automatic common,300 all configured,12 demand groups/89 deferred files. These
are script-selection counts, not measured latency or full-suite/live validation.
No production code changed in consolidation.

S10j1 audit: youtube.js + peertube.js total3261 bytes, register only synchronous URL
parsers consumed by ui.js getVideoEmbedUrl during feed-row rendering. They perform
no transport, player construction, account or session setup themselves. Retain them
common: deferring two parsers would require changing synchronous generic rendering
for negligible code omission. This does not change the renderer's existing lazy
iframe behavior or promise no external requests by rendered players. Future video
API/player implementations should use a separately audited demand group. No
service-specific enable/disable algorithm is introduced.

Next:S10j2 public-feed consumer/discovery audit before omission; preserve public
feed collections, reader/row contexts, account-free entry reasons and editor loading.
No new browser gate for this documentation/audit-only step.

### Reproduce S10i5 consolidation

```powershell
node --test tests/feature-groups.test.cjs tests/demand-loading.test.cjs tests/collab-core-demand.test.cjs tests/collab-documents.test.cjs
```

29/29 Node tests pass. No new fixture or changed coverage; existing results retain
their mocked/browser/live distinctions. Manifest probe separately verifies script
counts389/15/213/300 and12 demand groups/89 files.

## Collab document-list scrolling - user confirmed (2026-12-10)

User confirmed editor layout fixture8: internal editor scrolling, contained tags
and visible/working Refs. New issue: Collab documents list extends below viewport;
server entries include opaque IDs and apparently empty documents.

Right drawer now uses column flex: command/status headers do not shrink and
right-content takes remaining height instead of100% plus headers. Internal overflow
remains on the existing shared content region, making final rows reachable.
Document view shows returned document count; missing title is labelled Untitled
document with local ID, and row title retains full identifier. This is display
only, not renaming or inferred content/empty metadata.

Current list request adapter retains id/title only; actual server metadata beyond
that is unverified. Client creation connects even when there is no seed content;
which operations caused stored empty records remains unconfirmed. Better saved
titles/previews/empty-state metadata need server-contract investigation (roadmap).
No changes to remote resources, document identity, writes or deferred Share behavior.

19 focused Node tests pass: document browser, cold core/Load entry and actual
adapter with transport/provider mocks (outputs/collab-documents-layout-validation.txt).
New fixture6 uses actual CSS/list view and50 synthetic rows to measure drawer
containment/internal scroll, final-row reachability/selection and count/title
fallback. Geometry and normal app confirmation remain user-run, not Node evidence.

User fixture: https://localhost:51888/tests/collab-documents-layout.browser.html?v=2026-12-10.35
Expected PASS:6 checks. Reload CList, Load > Collab documents, scroll to the end
and confirm every row is reachable. Server title/preview work remains outstanding.

### Reproduce document-list checks

```powershell
node --test tests/collab-documents.test.cjs tests/collab-core-demand.test.cjs tests/collab-preparation.test.cjs
```

19/19 Node tests, zero failures/skips. New layout fixture6 and normal application
scrolling are separate user browser evidence. Existing document browser fixture
loads view version2026-12-10.35; its earlier reported results remain historical.

## Collab editor layout correction - user confirmed (2026-12-10)

User confirmed core demand fixture22 and fresh-reload Collab/LaTeX/Load Collab
documents. Reported editor extending below viewport and tags spanning bottom;
references could not be checked. Remaining normal paths were not explicitly
reported in that message. Pause consolidation for layout confirmation.

Collab mount declared column flex CSS but applied inline display:block, disabling
its scrolling flex child. Mount now applies flex; root and scrolling editor zone
have min-height/min-width0. Shared write pane can shrink in both axes; tags bar
and row have width constraints and tag input uses a shrinkable basis rather than
a hard minimum. Retain existing document DOM/resources and shared button styling.
No editor mounting lifecycle, references data, loading policy or Share changes.

56 focused Node tests pass (outputs/collab-layout-validation.txt): mount/controller,
actual adapter with vendor/provider mocks, editor switching and tags. They do not
measure browser geometry. New standalone layout fixture uses actual shared CSS/
Collab mount view and synthetic long content/tags in a bounded pane; it measures
scroll/containment and Refs visibility at normal/narrow widths. No live library,
service request or write; full application geometry remains user verification.

User fixture: https://localhost:51888/tests/collab-layout.browser.html?v=2026-12-10.34
Expected PASS:8 checks. Reload normal CList, open Collab and long content; confirm
editor scrolls inside its area, tags stay inside the write pane and Refs is visible
and opens references. Check at narrower pane width as well.

### Reproduce layout regression checks

```powershell
node --test tests/collab-mount.test.cjs tests/collab-preparation.test.cjs tests/editor-switch.test.cjs tests/tags.test.cjs
```

56/56 Node tests pass. Geometry is exclusively user-run browser evidence: fixture8
uses real shared CSS/mount DOM with synthetic long content, plus direct normal-app
confirmation. No Node/static style check is reported as visual validation.

## S10i4b Collab core demand loading - cold fixture/editors/browser user confirmed; layout correction pending (2026-12-10)

i4a user-confirmed: boundary fixture21; Collab/Slides/LaTeX open normally. Existing
account edit form was not explicitly reported; schema registration/fields have Node
and fixture evidence. No account-write or live provider claim is inferred.

Mark core28 onDemand after common URL/invite/creation, editor discovery, account
schema and sharing readiness preparation. Final audit also found the Collab documents
Load descriptor in core: move discovery to common collab-entry.js, retain the real
implementation in CList.collabDocumentsLoader and delegate after existing shared
ensureGroups. Capture original session/editor/account/handler plus Load controls/
file-load ownership before waiting. Reject stale controls and propagate errors to
existing loader feedback; retry remains explicit. Late registration does not replace
the descriptor or create duplicates. Existing document browser internals unchanged.

Core28 evaluates on first editor/native-file/link/invite/Chat/collection/browser
request via existing readiness. LaTeX explicitly requires core; Slides/account
setup remain independent. Generic sharing dispatch can request core as its declared
dependency. No new loader algorithm, fake editor handler, provider lifecycle or
deferred Share behavior change. Schema stays in account module.

Inventory389/foundation15/common213/all configured300;12 demand groups defer89
scripts. Common and all-configured counts fall28 from241/328. Total unchanged;
no measured startup latency claim.

746 focused Node tests pass (outputs/collab-core-demand-validation.txt), including
all account profiles, actual28-script late core evaluation in production order,
metadata/dependency/Load discovery, existing connection/creation/Save/Chat regressions
with providers and transport mocked, stale Load controls and explicit retry.
New fixture22 evaluates actual core scripts through real graph/loader with common
delivery mocked; no editor mount, dynamic vendor import or live service/write.
It checks late registration, stable APIs/menu, delegated browser method binding
and no replay. Cold entry seam tests and actual adapter mocks remain separate.

User fixture: https://localhost:51888/tests/collab-core-demand.browser.html?v=2026-12-10.33
Expected PASS:22 checks. Reload before first-use paths: Collab editor; LaTeX editor;
Load > Collab documents. Confirm Slides/choices remain normal; check existing
document links, Chat Start document/collection Open in Collab and Save continuation
with visible confirmation. Fresh reloads distinguish first-use from already loaded
core. No live document Share workflow test requested. After confirmation:i5 evidence
consolidation and remaining dependency/startup review.

### Reproduce S10i4b validation

Use the S10i3 focused selection below unchanged: collab-.+ includes the new cold
core registration and three Load entry cases. Current result746/746 Node, zero
failures/skips. Output:outputs/collab-core-demand-validation.txt.

```powershell
node --test tests/collab-core-demand.test.cjs tests/collab-entry.test.cjs tests/collab-preparation.test.cjs tests/editor-sharing-demand.test.cjs tests/editor-sharing-entry.test.cjs tests/demand-loading.test.cjs
```

New browser fixture22 dynamically evaluates actual28 core files; common dependency
delivery and document-browser delegate are mocked. Existing boundary and sharing
fixtures keep their assertion counts but now expect core demand selection. Earlier
reported browser results describe their original implementation versions.

## S10i4a Collab account schema ownership - fixture/editors user confirmed (2026-12-10)

User confirmed i3 fixture14 plus editor choices, Collab/LaTeX opening and Save
continuation/visible message. Final core-consumer audit found the Collab generic
account edit schema still registered only by collab.js. Account setup readiness
alone would not register that schema after future core omission.

Move the unchanged schema declaration/namespace initialization from collab.js into
collab_account.js, alongside its existing custom setup factory. Retain type,
instanceFromKey, WebSocket key, title/permissions definitions and defaults exactly.
No stored account shape or service behavior changes. Core28 stays eager for this
preparation slice; no further omission or inventory/count changes. Common account
catalogue/type selection still uses existing account readiness and generic form.

63 focused Node tests pass (outputs/collab-account-schema-validation.txt): actual
four-file setup registration without core now asserts real schema/fields, setup
and account form/panel/flow regressions, Collab adapter preparation with provider
mocks, configured profiles and manifest order. Shared boundary fixture19->21.
No agent browser, account save/registration or live editor/service evidence.

User fixture: https://localhost:51888/tests/collab-setup-boundary.browser.html?v=2026-12-10.32
Expected PASS:21 checks. In local CList, open an existing Collab account edit form
without saving (if available); confirm normal fields, and confirm Collab/LaTeX
still open. No new account/service writes required. After this gate: complete
cold-core evaluation/first-entry coverage, then core demand omission.

### Reproduce S10i4a checks

```powershell
node --test tests/collab-setup-boundary.test.cjs tests/collab-setup.test.cjs tests/collab-preparation.test.cjs tests/collab-loading.test.cjs tests/account-flows.test.cjs tests/account-form.test.cjs tests/account-panel.test.cjs tests/feature-groups.test.cjs
```

63/63 Node tests, zero failures/skips. Boundary fixture21 evaluates the four actual
setup files with common dependency delivery mocked; no core/provider registration.
The two new assertions check real generic account-edit schema and unchanged fields.

## S10i3 shared panel dispatch demand loading - user confirmed (2026-12-10)

User confirmed persistent Save confirmation fixture27, visible message and automatic
continuation. Content review and Save continuation corrections are now user-confirmed.

Production change only: mark editor-sharing (editor-sharing-panel.js, one file)
onDemand. Common editor-sharing-entry remains eager, retaining toolbar visibility,
notifications and original-resource capture. Its existing shared ensureGroups call
loads dispatch on first action. Core28 remains eager; no new loader, service scripts,
Save/creation behavior or deferred document Share logic changed.

Inventory389/foundation15/common241/all configured328;11 demand groups defer61
scripts. This omits one dispatch script, not the core Share controller/view/request
files or Collab core. No measured latency improvement claim.

742 focused Node tests pass (outputs/editor-sharing-demand-validation.txt): account
profile matrices, startup/loading, real dispatch late evaluation and earlier
Collab/editor/Chat/Save regressions. Fixture14 uses production manifest/loader and
evaluates actual panel dispatch on first action, with common delivery/resources/
HTTP/clipboard/Post mocked. It renders the existing Etherpad panel without access
API, clipboard or publication action. Common toolbar refresh does not load code;
second action does not replay delivery. No agent browser or live integration evidence.

User fixture: https://localhost:51888/tests/editor-sharing-demand.browser.html?v=2026-12-10.31
Expected PASS:14 checks. Reload local CList; confirm editor choices, Collab/LaTeX
opening and normal document behavior including Save continuation/visible message.
No live document Share workflow test requested; that behavior remains deferred.
After confirmation:i4 audit/final cold-entry coverage before core omission.

### Reproduce S10i3 Node checks

742 focused Node tests pass, zero failures/skips.

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(save-panel|collection-browser|editor-sharing-demand|editor-sharing-entry|editor-sharing|collab-.+|account-flows|chat-demand|chat-passive-consumers|annotation-context|etherpad-document|chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }
node --test @testFiles
```

Fixture14 browser uses native local manifest fetch saved before synthetic HTTP
helper installation, then dynamic local panel script delivery. All other selected
common script delivery is mocked. Earlier fixture20 still covers stale owner,
loading failure and explicit retry at the common entry seam.

## Save confirmation visibility - user confirmed (2026-12-10)

User confirmed review fixture24 and automatic Save-to-new-document continuation.
The transient identity-bar message was not noticed. Keep it and also render a
persistent role=status notice at the top of collabDiv, with shared Dismiss button.
It starts with 'Document saved. Creating the new document…' and becomes 'Document
saved. New document created.' after an owned connection succeeds. Download receipts
retain the accurate 'Download started' prefix. New creation/error clears old notice;
no timer hides it. No Save, creation, provider or selective-loading policy changes.

37 focused Node tests pass: review/controller/actual Collab adapter with mocked
provider and Save, plus shared Save controller. Output:outputs/save-message-validation.txt.
Shared fixture24->27 adds persistent location/accessibility, completion text and
dismissal assertions. No agent browser/live write evidence.

User fixture: https://localhost:51888/tests/collab-creation-review.browser.html?v=2026-12-10.30
Expected PASS:27 checks. Normal CList: Start document > Save > finish saving;
confirm a persistent confirmation above the Collab editor and its Dismiss button.
Automatic continuation is already user-confirmed; loading work waits for display gate.

### Reproduce Save confirmation checks

```powershell
node --test tests/collab-creation-review.test.cjs tests/collab-creation.test.cjs tests/collab-preparation.test.cjs tests/save-panel.test.cjs
```

37 Node tests pass. Actual adapter regression also checks that the saved/new-document
notice survives connection replacement. The browser review fixture now expects27
checks with helper/view/controller cache version2026-12-10.30.

## Save then create continuation - flow user confirmed; visible message correction pending (2026-12-10)

User confirmed content-review fixture17 and normal Start/Save/Cancel, then required
Save to resume the pending document creation after actual success. This supersedes
the earlier Save-and-stop policy.

Generic save-panel.js now offers playSaveAndWait(current), a private captured
continuation around the unchanged no-argument saver dispatch. Opening Save does
not count as completion. Explicit saved/downloaded results can settle it once;
failed/cancelled/unknown/metadata-error results cannot resume creation. Pending
service controls/keepOpen and explicit retry are preserved. Closing Save, stale
editor/document/session/caller or a superseding continuation cancels the old wait.
No credentials, callbacks, bodies or service receipts are added to presentation
state. Ordinary Save without a continuation retains its existing behavior.

Collab review awaits this continuation and rechecks its original resource/content
ownership. Confirmed Save shows 'Document saved. Creating the new document…' and
continues the captured creation once. Browser download receipt shows 'Download
started. Creating the new document…'; it is handoff, not proof of disk persistence.
Newer document edits during Save are preserved by rejecting automatic continuation.
Existing creation/seed/provider ownership and deferred Share behavior unchanged.

98 focused Node tests pass (outputs/save-continue-validation.txt): shared Save
completion/retry/cancellation, actual Collab adapter with mocked saves/vendor/
transport, review, existing creation/Chat/collection and local-page/file/Dropbox
save regressions. New review fixture24 uses actual review/view/shared dialog with
synthetic Save completion and editor resource. Node dialog is a small stand-in;
browser modal mount is mocked. No agent browser or live write evidence inferred.
Manifest inventory/loading policy unchanged.

User fixture: https://localhost:51888/tests/collab-creation-review.browser.html?v=2026-12-10.29
Expected PASS:24 checks. Normal local CList: with an existing document's content,
Start document > Save > choose destination and complete Save. Confirm success
message and automatic creation of the pending document. Cancelling Save must not
start it. Start/Cancel behavior remains available. Loading work awaits this gate.

### Reproduce Save continuation checks

```powershell
node --test tests/collab-creation-review.test.cjs tests/save-panel.test.cjs tests/collab-preparation.test.cjs tests/collab-creation.test.cjs tests/collab-creation-entry.test.cjs tests/p2p-collaboration.test.cjs tests/collection-browser.test.cjs tests/page-store-save.test.cjs tests/file-save.test.cjs tests/dropbox-save.test.cjs
```

98/98 Node tests, zero failures/skips. Review shared assertions17->24; seven new
assertions cover pending Save, confirmed resume/message, accurate download message,
cancellation, stale content/resource, metadata issues and cleanup. The Save panel
browser fixture loads the updated controller version2026-12-10.29. Earlier results
and Save-and-stop expectations below are historical.

## Start document content review - user confirmed; Save continuation supersedes stop policy (2026-12-10)

User confirmed i2d PASS:25 and normal Chat Start document/collection Open in Collab
content, then requested a choice before replacing an editor with content. Selected
policy: Start, Save or Cancel; no transfer of the existing document into the new one.

Before creating/reconnecting, the creation adapter checks the actual selected
Collab resource. Empty resource proceeds; nonempty resource uses existing
buildDialogModal with Start/Save/Cancel and Cancel focus/Escape. Start authorizes
the existing creation action. Save calls the existing playSave controls and stops
creation; it does not assume saving completed or automatically resume. Cancel
keeps the resource. Both Chat and collection creation pass through this review.
Existing transcript/collection seed behavior is otherwise retained; the old
document body is not transferred. Link/invite opening and deferred Share untouched.

Review retains exact editor/docId/server and selected/caller ownership. Content
updates during review expire its Start/Save controls; old controls cannot act on a
new document. Listeners/observer are released on settlement and closing/replacing
the dialog cancels it. Connection preparation/writes only follow accepted Start.
No claim that a generation guard cancels already-dispatched provider operations.

51 focused Node tests pass: review, actual adapter with mocked vendor/transport/
dialog choices, existing creation/capture, Chat/collection and Save controller.
Output:outputs/collab-creation-review-validation.txt. New fixture17 exercises real
review helper/view/shared builder; editor resource and Save handoff are synthetic,
modal mounting mocked. Node uses a small dialog stand-in. No agent browser or live
provider, document/save writes. Manifest counts/loading policy unchanged.

User fixture: https://localhost:51888/tests/collab-creation-review.browser.html?v=2026-12-10.28
Expected PASS:17 checks. Normal CList: with content in Collab, Start document should
offer Start/Save/Cancel. Cancel retains content; Save opens normal Save controls
without starting a document; Start continues existing new-document behavior.
Confirm blank Collab does not prompt. Loading work waits for this correction gate.

### Reproduce content-review validation

```powershell
node --test tests/collab-creation-review.test.cjs tests/collab-preparation.test.cjs tests/collab-creation.test.cjs tests/collab-creation-entry.test.cjs tests/p2p-collaboration.test.cjs tests/collection-browser.test.cjs tests/save-panel.test.cjs
```

51/51 Node tests, zero failures/skips. New shared review fixture17 covers empty/
nonempty resources, exact choices, retired controls, Start, Save without automatic
continuation, Cancel/Escape, changed content/resource and failure cleanup. Existing
creation controller fixture now loads view/controller cache version 2026-12-10.28.

## S10i2d Chat/collection creation entries - user confirmed; content review correction pending (2026-12-10)

i2c user-confirmed: PASS:27; Collab/LaTeX opening and text transfer work; document
links open correctly. Chat invite live use was not reported; retain its fixture/
Node ownership evidence separately.

Chat Start document and collection Open in Collab now have common compatibility
entries. They reuse the same createCollabEntryController and captured owner helper
as URL/invite entries, with input/dispatch supplied explicitly. No second loader:
startup.ensureGroups(['collab-core'], guard) remains the readiness mechanism.
Moved collab_creation_workflow.js to common entry3; core28 still stays eager. Its
existing collection presentation projection is shared by input capture and creation
preparation. Preserve detached transcript/name/member URL/title before waits, stored
membership extensions, and the existing slug/title/sanitized seed behavior.

Creation controller receives the caller guard through selection, connection, invite
and delayed seeding. Chat passes its existing session/discussion/transcript-surface
ownership and retains explicit false results. Collection action passes its existing
panel/session guard and awaits opening, retaining busy/error handling until settled.
Loaded dispatch retains existing return semantics; retry is explicit, never automatic.
The 800 ms seed delay remains heuristic. Guards do not cancel provider mounts, remote
connections or accepted writes; expired caller simply prevents later owned effects.
Document Share behavior remains deferred and unchanged.

723 focused Node tests pass, including account-profile/startup/loading regressions,
actual adapters with vendor/transport mocks, creation seed/ownership, Chat and
collection bridge/completion checks. Output:outputs/collab-creation-entry-validation.txt.
New shared fixture25 evaluates common entry and presentation capture with readiness/
creation implementation mocked. No agent browser, remote document, provider or live
chat evidence. Inventory unchanged389/foundation15/common242/all configured329;
core29->28 and common entry2->3. Ten demand groups still defer60 scripts.

User fixture: https://localhost:51888/tests/collab-creation-entry.browser.html?v=2026-12-10.27
Expected PASS:25 checks. In local CList, try Chat Start document and a collection's
Open in Collab control; confirm the expected transcript/collection content appears.
These normal checks use the existing creation behavior and can create documents.
No document Share workflow test requested. After confirmation:i3 demand-only shared
panel dispatch; keep core eager until its separate omission gate.

### Reproduce S10i2d

723 focused Node tests pass, zero failures/skips. The selection adds collection-
browser to the preceding scope and includes new creation entry/caller tests:

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(collection-browser|editor-sharing-entry|editor-sharing|collab-.+|account-flows|chat-demand|chat-passive-consumers|annotation-context|etherpad-document|chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }
node --test @testFiles
```

Changed browser assets: common entry, creation workflow/controller/helper, Chat
collaboration and collection browser now use 2026-12-10.27. Existing creation
controller fixture includes two caller-expiry assertions (selection and delayed
seed); earlier reported browser counts remain historical. New fixture25 tests the
common creation readiness seam, without invoking real document creation.

## S10i2c common Collab URL/invite entry - user confirmed (2026-12-10)

i2b user-confirmed: PASS:20, editor choices and Collab/LaTeX opening/text transfer.
Moved unchanged opening normalizer into common collab-entry with new collab-entry.js.
Core now requires this common entry; its29 implementation scripts remain eager.
The entry exports existing openCollabUrl/openCollabInvite APIs, keeps the original
public input/session/editor/account/switch/handler/caller before loading, and uses
startup.ensureGroups(['collab-core'], guard). Loaded calls retain the existing
opening controller. Duplicate waiting requests coalesce; newer intent expires old
waiting work; failures show existing-style modal feedback and permit explicit retry.

Moved the existing delegated /doc/ listener out of collab.js exactly once. Original
link attachment/href guards persist after handoff. Chat cards pass their existing
row/session guard through the common API and opening controller. Intentional editor
selection remains controller-owned; entry waiting guards are not carried across
that intentional switch. Provider preparation/lifecycle, parsing rules, connection
routing and document Share behavior remain unchanged. No new mount cancellation claim.

710 focused Node tests pass (outputs/collab-entry-validation.txt), including actual
Collab adapter preparation/connection routing with vendor/transport mocks, actual
chat-card caller bridge, account profiles/startup/loading and earlier editor/Chat
regressions. New shared fixture27 evaluates common entry/normalizer; implementation
opening and script readiness are mocked. No browser/live collaboration/provider or
external-write evidence is inferred. Inventory389/foundation15/common242/all configured329;
ten demand groups still defer60 scripts. Core29 + entry2 replaces core30 plus1 file.

User fixture: https://localhost:51888/tests/collab-entry.browser.html?v=2026-12-10.26
Expected PASS:27 checks. Reload local CList; confirm Collab/LaTeX opening and transfer,
and open an existing document link or chat invite if available. No document Share
workflow test requested. After confirmation:i2d chat/collection creation entries.

### Reproduce S10i2c

Use the S10i2b broader focused command below: its collab-.+ and p2p-.+ selectors
include the new entry and caller-lifetime tests. Current result:710/710 Node, zero
failures/skips. A smaller entry/controller/adapter/card/manifest command is:

```powershell
node --test tests/collab-entry.test.cjs tests/collab-opening.test.cjs tests/collab-preparation.test.cjs tests/p2p-cards.test.cjs tests/feature-groups.test.cjs
```

The existing collab-opening browser fixture now includes caller lifetime during
selection; controller/helper cache versions are 2026-12-10.26. Its earlier reported
result remains historical. p2p-cards.browser.html uses the updated adapter version.

## S10i2b common editor sharing entry - user confirmed (2026-12-10)

Split editor-sharing.js (common visibility, notifications, capture/readiness and
compatibility APIs) from editor-sharing-panel.js (existing captured panel dispatch).
New editor-sharing-entry group requires only editor-framework; editor-sharing still
requires that entry and collab-core. Both implementation groups remain eager.
Missing dispatch uses the existing startup.ensureGroups(['editor-sharing'], guard);
loaded dispatch keeps its immediate return. Capture original editor/handler/account/
switch/session/resource and copy public links before waiting; reject replaced owners.
Errors propagate to existing callers for feedback and explicit retry. No provider
request, publication behavior, account shape or deferred Share panel logic changed.

706 focused Node tests pass (outputs/editor-sharing-entry-validation.txt), including
all account profiles, startup/loading, editor and existing Share regressions. Shared
new fixture20 uses actual common entry with synthetic resources/session and mocked
readiness/dispatch. No actual lazy script delivery, panel, browser, live services,
clipboard or publication evidence from that fixture. Existing 18-check shared panel
regression passes in Node with external effects mocked. Inventory388/foundation15/
automatic common241/all configured328; ten demand groups still defer60 scripts.

User fixture: https://localhost:51888/tests/editor-sharing-entry.browser.html?v=2026-12-10.25
Expected PASS:20 checks. Reload local CList; confirm editor choices and normal
Collab/LaTeX opening/text transfer. Do not test the deferred document Share flow.
After confirmation: i2c common URL/invite entries; core omission still waits.

### Reproduce S10i2b Node checks

Small entry/panel/manifest regression: 14 Node tests pass.

```powershell
node --test tests/editor-sharing-entry.test.cjs tests/editor-sharing.test.cjs tests/feature-groups.test.cjs
```

Broader focused regression: 706 Node tests pass; output in
outputs/editor-sharing-entry-validation.txt.

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(editor-sharing-entry|editor-sharing|collab-.+|account-flows|chat-demand|chat-passive-consumers|annotation-context|etherpad-document|chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }
node --test @testFiles
```

## S10i2a entry-point audit (2026-12-10)

S10i1 user-confirmed: PASS:19; Collab account form opens; Collab and LaTeX
editors open and transfer text. This is user browser/normal-flow evidence, separate
from the previously recorded 599 focused Node tests.

Completed the entry-point audit in docs/ai/collab-loading-plan.md. No runtime,
manifest, data or test coverage changes in this audit; no additional tests run.
Core30 remains eager. Next: i2b common editor-sharing visibility/entry preparation,
then separate link/invite/creation readiness slices before core omission.
Document Share behavior remains deferred; do not ask for its functional retest.

## S10i1 Collab account/editor dependency separation - user confirmed (2026-12-10)

User confirmed directory-visibility fixture PASS:54 and normal CList. Proceeding
from Chat loading with that reported evidence; original demand fixture29 was not
explicitly reported. Keep fixture/live evidence distinct. Document sharing and
Google access remain deferred in roadmap.md.

Moved unchanged collab_setup_workflow.js from collab-core into the Collab account
setup group, before its controller/view/account entry. Collab-setup now depends only
on account-registration-shared, not the whole editor core. Audit finds workflow
functions used only by setup/account code. Four setup files now follow configured/
enabled Collab account selection; the common account catalogue still discovers the
type and the existing type-selection readiness loads setup before opening its form.
Collab core30 and editor-sharing1 remain eager. No service function bodies, requests,
account data/contracts, registration receipts, MVC or editor/share behavior changed.
See docs/ai/collab-loading-plan.md for reorderable i1-i5 steps.

599 focused Node tests pass, including all262,144 account profiles, real Collab setup
registration/save controller regressions, previous services/editors/search/Chat and
startup/profile checks. New shared fixture19 assertions uses production graph and
actual4 setup scripts with common delivery mocked. It verifies setup closure excludes
editor core, configured/disabled selection, late custom factory/interface registration,
URL/account format/rejections and no service/editor initialization. Common account
form mounting still requires its existing modules; fixture does not pretend to mount
it without them. No agent browser, live registration or editor/service writes.

Inventory remains387/foundation15; automatic common241->240 when Collab is not
configured. All configured account groups remain327; ten demand groups still defer60
scripts. Setup4 replaces setup3, core30 replaces core31, preserving order of remaining
scripts. No measured latency improvement or core omission is claimed yet.

User fixture: https://localhost:51888/tests/collab-setup-boundary.browser.html?v=2026-12-10.24
Expected PASS:19 checks. Reload local CList; where Collab account setup is available,
confirm Accounts > Add New Account > Collab opens without submitting/registering.
Confirm normal Collab and LaTeX editors still open and transfer text. No document
Share test requested; that behavior stays deferred. After confirmation:S10i2 common
entry/consumer readiness audit and implementation, keeping editor core eager first.

### Reproduce S10i1 Node validation

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New collab-setup-boundary test/helper/browser page evaluate actual4 setup scripts
against the production graph with common delivery mocked.19 assertions cover graph
separation, optional/disabled selection, registration without editor code and existing
URL validation/account format. They do not open the form without its shared modules
or register against a real service. Existing collab-setup/account-flow tests exercise
controller/save/receipt behavior with mocked credentials/HTTP/storage.

## Discussion-list visibility correction (2026-12-10)

User reports normal Chat functions work after omission, but successful Create leaves
the discussion list/empty-status message visible. The action view now hides the
whole discussionListDiv only on accepted active-state completion and restores it
on accepted Leave. Pending/rejected Create retains existing directory/status. No
write/controller/receipt/loading changes. Late directory rendering cannot reveal
its hidden wrapper. Existing Join behavior is unchanged.

55 targeted Node tests pass: Create/Leave/name dialog, captured action ownership,
directory list and actual31-script demand evaluation. Added4 shared visibility
assertions; action fixture now54. No agent browser/live writes. User has reported
normal Chat operation; Chat demand fixture29 result has not been explicitly supplied.

Retest: https://localhost:51888/tests/p2p-discussion-actions.browser.html?v=2026-12-10.23
Expected PASS:54 checks. Reload local CList, create a discussion and confirm the list
or empty message disappears; Leave should restore the directory area. Remaining
Chat omission validation stays scoped to reported fixture/normal evidence. Google
and document Share remain deferred.

### Reproduce directory visibility correction

```powershell
node --test tests/p2p-discussion-actions.test.cjs tests/discussions-action-ownership.test.cjs tests/p2p-discussions.test.cjs tests/chat-demand.test.cjs
```

## S10h3d Chat demand loading - user validation pending (2026-12-10)

S10h3c user-confirmed: PASS:12 checks; Chat, Pop out and annotation reading work.
The31-file chat implementation group is now onDemand. No other production code
changed. Common Chat menu/toggle, captured feed-share view/entry and Room directory
schema/resolver remain automatic. First explicit menu/feed entry prepares the
existing ordered group through startup.ensureGroups, then hands off to the existing
owned session/share workflow. All31 scripts are delivered once per page; leaving or
hiding Chat does not unload them or change existing peer/session behavior.

580 focused Node tests pass, including all262,144 account profiles, every earlier
service/editor/search demand slice, startup/foundation, all P2P workflows, real
resolver ownership, passive annotation/invite and Etherpad boundaries. Final focused
49-test rerun also passes with added actual registered feed-share dispatch assertions.
New shared fixture29 assertions uses the real production graph/serialized loader and
evaluates all31 actual Chat scripts. Common script delivery, PeerJS/windows/DOM (Node)
and identity HTTP are mocked; browser uses native DOMParser while Node supplies a
strict plaintext-event stub. It verifies automatic omission across ordinary account
modes, no Peer construction during evaluation/passive discovery, first-use coalescing,
actual handler/session/name/ready rendering, feed dispatch without redelivery, menu
toggle, auth-source replacement and owned cleanup. No real room writes, message sends,
PeerJS connections or agent browser tests. Guest/pop-out pages retain separate scripts;
asset independence is not proof of live guest/WebRTC behavior.

Inventory remains387/foundation15. Automatic common272->241; all configured account
groups358->327. Ten demand groups defer60 scripts total (previous29 plus Chat31).
All profile selections preserve the current manifest order; no measured startup
latency/bytes improvement is claimed. Account discovery alone does not initialize
Chat or create PeerJS resources. Google and document Share investigations remain
deferred in roadmap.md.

User fixture: https://localhost:51888/tests/chat-demand.browser.html?v=2026-12-10.22
Expected PASS:29 checks. It reads only the local production manifest/scripts and
mocks service traffic/peer transport. After fresh local CList reload, confirm normal
reader/editor and annotation access before Chat, then first Chat open, username,
Join/Create/Leave, Pop out and a feed item's chat-bubble Share to chat. Keep a test
discussion open past one minute and check heartbeat/Leave. If using the standalone
guest chat page, report its behavior separately. User browser/live omission evidence
is pending. After confirmation, consolidate S10h and proceed to S10i Collab core/
editor-sharing loading audit without reopening deferred document Share behavior.

### Reproduce S10h3d Node validation

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
node --test tests/chat-demand.test.cjs tests/chat-entry.test.cjs tests/chat-share-entry.test.cjs tests/chat-passive-consumers.test.cjs tests/p2p-share.test.cjs tests/p2p-session.test.cjs
```

New chat-demand.test.cjs/shared helper/browser page exercise the production graph
and actual31-script evaluation, with common delivery and peers/services mocked.
The browser reads its local index.html manifest; it uses native DOMParser. Node
limits its DOMParser stub to plaintext event messages and rejects HTML input.
29 shared assertions cover automatic omission, no evaluation/passive initialization,
first open/coalescing, real session/name/feed dispatch, reuse, auth-source change and
cleanup. External library/WebRTC/guest/server behavior still needs user evidence.

## S10h3c passive consumers and lifecycle coverage - user validation pending (2026-12-10)

S10h3b user-confirmed: PASS:18 checks; feed Share to chat and both Chat menus work.
Existing passive boundaries are correct; this increment adds evidence without
application changes. Actual annotation aggregation works with the peer-store API
absent, deduplicates currently announced peer stores and drops expired stores without
creating Chat state. Actual invite controller retains synchronous false when inactive
and true only for existing-peer dispatch, preserving extensions and stale-session
rejection. It requests the existing session only (open=false); no auto-initialization.
These low-level invite checks do not revisit the deferred document Share panel.

Added an actual Etherpad adapter test with Chat globals absent and loaders/session
creation trapped: its ordinary pad-link card works with no Chat load, message or
extra service request. Existing popup/session tests cover owned window/channel
replacement, cleanup, stale callbacks, source replacement, library readiness and
message ownership. Static entry checks confirm chat.html and chat-popup.html have
independent script bootstraps; this is not live guest/WebRTC/browser popup evidence.
Logout normally reloads the page; source guards reject stale activity and owned
controllers dispose on stale callbacks/replacement. Do not claim these checks prove
immediate network teardown independent of reload. Fresh loaded/unloaded entry and
auth/guest behavior still need S10h3d's omission matrix and user evidence.

96 targeted Node tests pass: new passive cases, existing annotation/Etherpad/share/
popup/session, common entries, startup/core and feature graph. New browser fixture12
assertions use real annotation/invite functions with mocked federation/session/peer
transport. No agent browser, live room/message/share or server changes. Inventory
unchanged387/foundation15/common272/all configured358;31-file Chat group stays eager.

User fixture: https://localhost:51888/tests/chat-passive-consumers.browser.html?v=2026-12-10.21
Expected PASS:12 checks. In normal local CList, confirm Chat and Pop out still open,
normal messaging/Join/Leave work, and annotation reading remains available. If using
Etherpad, its existing pad-link card should still work. Document Share behavior stays
deferred. After confirmation:S10h3d actual Chat omission through existing manifest/
loader, with explicit entry/guest/auth matrix and separate normal-service validation.

### Reproduce S10h3c Node validation

```powershell
node --test tests/chat-passive-consumers.test.cjs tests/annotation-context.test.cjs tests/etherpad-document.test.cjs tests/p2p-share.test.cjs tests/p2p-popup.test.cjs tests/p2p-session.test.cjs tests/chat-entry.test.cjs tests/chat-share-entry.test.cjs tests/feature-groups.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs
```

The new passive fixture has12 shared assertions. It uses actual annotation aggregation
and invite controller with fake federation/session/peer transport and no Chat API or
PeerJS initialization. A separate existing Etherpad fixture now traps Chat loading/
initialization while displaying its actual pad-link card. Existing popup/session
fixtures use mocked windows/channels/PeerJS. Public-page script inspection establishes
asset independence only; real browser/guest/service behavior requires user evidence.

## S10h3b captured feed-share entry - user validation pending (2026-12-10)

User authorized moving on after chat-entry PASS:12; the separate collaborative
Share behavior is explicitly deferred in roadmap.md. No document-sharing code
changed in this increment.

Reader Share to chat now uses common shareItemToChat. Reused createP2pShareView
capture by moving its existing file from Chat to the common chat-entry group.
Capture detached reference/extensions, text and public choice before readiness;
retain original node/row binding and account/session ownership across delivery and
handoff while the existing share controller waits for PeerJS. Rebound row validators,
retired/replaced rows, changed source and superseded item selections expire old
preparation. Duplicate pending item clicks coalesce; failures require explicit retry.
The loaded implementation receives the captured item through its existing enqueue
workflow, preserving first-share Create, queued peer readiness, receipts/uncertainty
and no automatic write/message replay. Legacy shareToChat still captures normally.

Both Chat menu entry paths now have common readiness. Existing loaded toggle keeps
its hide/show helper; unloaded hidden toggle prepares through main-menu readiness.
No change to body.chat-active visibility policy for feed-share controls. Only start/
join a normal discussion exposes these buttons as before. Synchronous editor invites,
Etherpad sharing, annotation discovery, pop-out/guest and teardown remain S10h3c.

555 focused Node tests pass, including all262,144 account profiles, all P2P workflows,
room ownership, reader rows, startup/feature/editor and earlier demand cases. Shared
feed-entry fixture18 assertions use actual DOM capture/common readiness with mocked
registration/delivery/source and share handler. Additional existing share-fixture
cases exercise actual enqueue/Create/packet flow after captured handoff and verify
source expiry while waiting for peer sends/creates nothing. No agent browser or live
room/message writes. Document Share404/composer behavior remains uninvestigated.

Inventory unchanged387/foundation15/common272/all configured358. Chat group has31
implementation files, still eager; its one capture-view file is now common. Nothing
is newly omitted at startup and no startup speedup is claimed.

User fixture: https://localhost:51888/tests/chat-share-entry.browser.html?v=2026-12-10.20
Expected PASS:18 checks. Reload local CList; confirm both Chat menu opening/toggling
and normal Join/Create/Leave. Start/join a test discussion, then use a reader/feed
item's chat-bubble Share to chat icon and confirm that item appears in chat. This
is the feed action, separate from the deferred document Share panel. Record normal
results separately from mocks. Next after confirmation:S10h3c active-only consumers,
pop-out/guest and auth/teardown checks before S10h3d actual Chat omission.

## S10h3a Chat menu readiness - user validation pending (2026-12-10)

S10h2 user-confirmed: PASS:39 checks; Join/Create/Leave and username work.
Recorded entry/consumer contracts and reorderable children in docs/ai/chat-loading-audit.md.
Added common chat-entry.js, dependent only on common directory account support.
Main Chat menu now uses it; the existing implementation registers its open handler
at the end of dynamicp2p.js evaluation. Ready opening keeps its synchronous session
return and binding. Missing implementation prepares existing chat group through
startup.ensureGroups; repeated clicks coalesce, changed source/account/session
expires opening/feedback, failures allow explicit retry. Registration does not
initialize PeerJS, create a session or connect peers. No second script loader.

All32 Chat implementation files remain eager. The existing-chat toggle, feed-share
capture, loaded-only editor/Etherpad helpers, pop-out/guest page and auth/teardown
need their mapped follow-ups before omission. Synchronous invite results must not
become Promises, and annotation discovery must not load/connect Chat. Existing
session mounting/library work is not cancelled by these script readiness guards.

542 focused Node tests pass, including all262,144 account profiles, P2P workflows,
room ownership, feature/startup and previous demand-loading checks. New menu shared
fixture has12 assertions with mocked registration/delivery/source and opening; Node
also checks common/eager manifest structure and late registration. This does not
establish missing-Chat behavior in production, where implementation is still eager.
No agent browser, live PeerJS/service or new connection checks were performed.
Inventory387/foundation15/common272/all configured358; demand groups still29 scripts.
The extra common entry file is preparation, not a measured startup saving.

User fixture: https://localhost:51888/tests/chat-entry.browser.html?v=2026-12-10.19
Expected PASS:12 checks. Reload local CList and confirm the main Chat menu opens;
normal Join/Create/Leave/name display and Share to chat should still work. Record
normal results separately from mocks. Next after confirmation:S10h3b captured feed
share and remaining menu readiness, initially retaining eager implementation.
Google live access remains deferred to roadmap.md.

### Reproduce S10h3a Node validation

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New chat-entry.test.cjs/shared helper/browser fixture check ready synchronous return
and binding, coalescing, expired ownership, download/missing-registration failures,
explicit retry and stale feedback.12 shared assertions. Script effects and opening
are mocked. Existing P2P fixtures exercise actual controllers/handlers separately.

## S10h2 directory application contract - user validation pending (2026-12-10)

Chat display-name fix user-confirmed: PASS:43 checks and normal username appears.
The existing directory transport/filter already preserves the intended boundary;
this step adds evidence rather than changing application code or the wire format.
The directory may contain other applications and opaque joinInfo. This P2P client
only exposes application p2p-chat with a nonempty string joinInfo.peerId, mapping it
to detached internal name/peerId entries. Other providers need their own future
adapters. No Jitsi/Zoom/other-app joining is invented by recognizing their records.

New shared cases cover mixed Jitsi/Zoom/unknown applications, malformed P2P targets,
all-unsupported/empty supported lists, unchanged original extension data, absence of
opaque join data from state/dispatch, and structurally invalid records retaining
visible error/explicit retry. Existing duplicate rows, stale callbacks, accepted
Create payload and heartbeat application/joinInfo contract tests remain in scope.
The legacy directory fixture now shares its resolver mock between Node/browser
instead of a private Node override; actual resolver ownership remains covered by
the separate S10h1 fixtures. No new transport, data shape, category or service policy.

91 targeted Node tests pass: directory contract, Create/Leave/heartbeat and real
resolver ownership/account fixtures. Shared directory page has39 assertions with
mocked HTTP, directory resolution, peer dispatch and listing feedback. No agent
browser or live room requests/writes performed. Chat remains eager; inventory
unchanged386/foundation15/common271/all configured357.

User fixture: https://localhost:51888/tests/p2p-discussions.browser.html?v=2026-12-10.18
Expected PASS:39 checks. In normal CList, confirm Join still lists P2P discussions,
Create/Leave/name dialog and your displayed username remain correct. Normal service
results stay separate from fixture evidence. After confirmation: S10h3 Chat entry-point
and demand-loading work, incrementally after the menu/invite/auth/lifecycle audit.
Google live access remains deferred to roadmap.md.

### Reproduce S10h2 Node validation

```powershell
node --test tests/p2p-discussions.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-heartbeat.test.cjs tests/discussions-account.test.cjs tests/discussions-action-ownership.test.cjs tests/discussions-list-ownership.test.cjs tests/discussions-heartbeat-ownership.test.cjs
```

## Chat signed-in display name correction - user validation pending (2026-12-10)

S10h1c user-confirmed: PASS:34 checks; no heartbeat errors after one minute and
Leave works. S10h1 is complete within that recorded scope. Before S10h2, user reports
own messages displayed as You (Anonymous) while signed in.

Reproduced with a signed-in state username and no username cookie. Session opening
read only the cookie and identity announcement could preserve Anonymous before Peer
readiness. Added shared p2pSessionUsername in the existing session bridge: current
state username first, cookie fallback, then Anonymous for guests. Activation installs
the name before async identity loading; open/readiness and identity announcement
reuse it. Session source now includes state username so another signed-in identity
cannot reuse the previous chat source. Existing nonempty chat name at readiness is
preserved. No new name field, account shape, message wire format, crypto/signature
behavior or claim of verified identity; these are display/announced usernames.

139 targeted Node tests pass across session/identity/messages/control, heartbeat,
Create/Leave/list ownership, room account and feature graph. New shared session cases
failed before the fix and pass now, covering actual own-message rendering, identity
completion before Peer open, changed signed-in name, cookie fallback and guests.
All peers, transport, cookies/identity services and signing are mocked. No agent
browser, live message sends or service changes were performed. Inventory unchanged.

User fixture: https://localhost:51888/tests/p2p-session.browser.html?v=2026-12-10.17
Expected PASS:43 checks. Reload local CList while signed in, open Chat and confirm
your own message displays your current username instead of Anonymous. Check the
usual Join/Create/Leave flow still works. Fixture sends are mocked; live message
confirmation is separate user evidence. Next after confirmation remains S10h2
application-neutral directory/P2P filtering checks. Chat remains eager; Google live
access is deferred to roadmap.md.

### Reproduce the chat display-name correction

```powershell
node --test tests/p2p-session.test.cjs tests/p2p-identity.test.cjs tests/p2p-messages.test.cjs tests/p2p-control.test.cjs tests/p2p-heartbeat.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-discussions.test.cjs tests/discussions-heartbeat-ownership.test.cjs tests/discussions-action-ownership.test.cjs tests/discussions-list-ownership.test.cjs tests/discussions-account.test.cjs tests/feature-groups.test.cjs
```

## S10h1c captured heartbeat setup - user validation pending (2026-12-10)

S10h1b user-confirmed: PASS:64 checks; normal Create/Leave, name dialog and Join work.
Heartbeat setup now captures original peer object/ID, active name, session, directory
source/default and token before real asynchronous resolution, reusing the common
captured directory request. Only the newest setup can install a timer. Stop and a
new empty start expire pending setup. Invalid or late setup cannot stop/replace an
existing newer timer. Existing captured URL/token targets from accepted Create still
start without another directory lookup.

Running timer ownership checks the original directory/account/session/peer/name;
changed sources expire it before transport. Setup generations remain private and
separate from live timer ownership, so pending replacement resolution does not
itself stop a valid running timer. Controller start validates before stopping its
previous timer, and retired timer callbacks still cannot stop replacement timers.
Channel/participant growth does not invalidate the room heartbeat. The60-second
interval, wire payload, 401/error feedback and overlap prevention are unchanged.
No cancellation of already-dispatched heartbeats or automatic retry is claimed.

139 targeted Node tests pass: new real resolver/heartbeat bridge/controller/workflow,
Create/Leave and list ownership, legacy P2P session/heartbeat/actions/list, account
picker/catalogue/feature graph. Shared fixture34 assertions use mocked KV, timers,
transport/session and feedback; no real heartbeat requests or waits. Legacy Node
and browser session/heartbeat fixtures now load the common directory module too.
No agent browser/live service checks performed. Chat remains eager and inventory
unchanged386/foundation15/common271/all configured357.

User fixture: https://localhost:51888/tests/discussions-heartbeat-ownership.browser.html?v=2026-12-10.16
Expected PASS:34 checks. Reload local CList, confirm Create/Join/name dialog still
work; keep a test discussion open for at least one minute and check for heartbeat
errors, then confirm Leave still works. Fixture timing is mocked; user normal-service
evidence stays separate. After confirmation, complete S10h1 and proceed to S10h2
application-neutral directory contract/P2P filtering checks before Chat omission.
Google live access remains deferred in roadmap.md.

### Reproduce S10h1c Node validation

```powershell
node --test tests/discussions-heartbeat-ownership.test.cjs tests/discussions-action-ownership.test.cjs tests/discussions-list-ownership.test.cjs tests/discussions-account.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-discussions.test.cjs tests/p2p-heartbeat.test.cjs tests/p2p-session.test.cjs tests/service-catalog.test.cjs tests/account-panel.test.cjs tests/feature-groups.test.cjs
```

## S10h1b captured Create/Leave lookup - user validation pending (2026-12-10)

S10h1a user-confirmed: PASS:22 checks and normal Join/list loading still works.
Create/Leave now reuse captureDiscussionsRequest to capture directory/token before
awaiting the actual account resolver. The bridge captures original operation/name,
visibility, peer/session, active conversation and channels first. The controller
passes its captured controls/form guard and rechecks after resolution. Changed
account/default/token/session/peer/conversation/channels/input/visibility/panel or
rebound controls cannot dispatch a stale write. Cancelled preparation releases the
owned pending lock. The existing name dialog and generic write workflow remain.

Directory ownership stays separate from the controller's session/source lifetime.
Accepted/uncertain receipts stay on the original private operation; replacing an
account after dispatch cannot replay the write or apply effects to another chat.
Explicit uncertainty review still reads its original URL/token. A changed account
prevents retry; an unchanged account allows an explicit original-request retry after
view rebuild, preserving newer visible draft/name/visibility. Original endpoints,
receipts and payloads are not recaptured from replacement controls. No automatic
write retry or claim that an already-dispatched write was cancelled.

123 targeted Node tests pass: new actual resolver/action bridge/controller/view and
write-workflow checks plus directory-list/account, legacy Create/Leave/name dialog,
P2P session/heartbeat, account picker, catalogue and feature graph. New shared fixture
has64 assertions with mocked KV, directory requests, Peer resources and local effects.
It includes both operations across10 expiry sources, rebound controls, accepted
completion after account replacement and explicit uncertainty review/retry. No agent
browser or live Create/Leave/Send was performed. Existing pending-write rebuild test
now waits until transport has actually started; it retains its original lock/source
assertions. Node/browser legacy action fixtures both load the common account module.

User fixture: https://localhost:51888/tests/discussions-action-ownership.browser.html?v=2026-12-10.15
Expected PASS:64 checks. Reload local CList and confirm normal Create/Leave, the name
dialog, Join/list loading and small green controls still work in your usual test flow.
Fixture requests are mocked; normal live-service results remain separate user evidence.
Inventory unchanged386/foundation15/common271/all configured357; Chat remains eager.
Next after confirmation: S10h1c captured heartbeat setup/teardown across directory
resolution. Google live access stays deferred to roadmap.md.

### Reproduce S10h1b Node validation

```powershell
node --test tests/discussions-action-ownership.test.cjs tests/discussions-list-ownership.test.cjs tests/discussions-account.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-discussions.test.cjs tests/p2p-heartbeat.test.cjs tests/p2p-session.test.cjs tests/service-catalog.test.cjs tests/account-panel.test.cjs tests/feature-groups.test.cjs
```

## S10h1a captured directory-list lookup - user validation pending (2026-12-10)

User confirms Join works and the small green controls look good after Claude's
server fix. Claude reports /srv/proxy/Caddyfile now reflects the exact production
and localhost origins, including preflight/auth-failure responses and Vary:Origin;
unrelated origins receive no CORS headers. Backup:
/srv/shared/backups/Caddyfile.bak.20261210-103022. Claude reports health200 and no
room writes. These server checks are user/Claude evidence, not repeated by Codex.
S10h0 correction is confirmed within its recorded fixture/account/Join scope;
Google live access remains deferred to roadmap.md.

S10h1 is split incrementally: a=directory listing, b=Create/Leave, c=heartbeat.
This increment adds private discussionsAccountSource/captureDiscussionsRequest
helpers to the existing common account module. Capture store/token/login epoch,
username, default endpoint and account records before awaiting the real resolver.
A changed owner returns no request. Listing passes its generation/panel guard and
checks ownership after resolution before transport; configured-account changes now
also invalidate its results and Join callbacks. No private fingerprint/token enters
presentation state. The resolver's configured/default/storage fallback is unchanged.
An already-dispatched KV read is not cancelled; obsolete directory dispatch is
suppressed. Create/Leave and heartbeat still need their separately planned captures.

97 targeted Node tests pass: actual asynchronous resolver/list-controller cases,
room account schema, P2P list/actions/session/heartbeat/control, catalogue, account
picker and feature graph. New shared fixture uses real resolver and controller with
mocked KV, directory transport and view. It covers original endpoint/token, eight
expiry sources and overlapping refreshes. Existing transport-abort test now lets
the first GET dispatch before superseding it; new tests separately cover suppression
before dispatch. No agent browser, directory writes or PeerJS checks were performed.
Inventory unchanged386/foundation15/common271/all configured357; Chat remains eager.

User fixture: https://localhost:51888/tests/discussions-list-ownership.browser.html?v=2026-12-10.14
Expected PASS:22 checks. Reload local CList; Join should still load the configured
Room directory's list, refresh/retry should work, and normal Live chat/reader/editor
choices should remain available. No room Create/Leave or Send is required.
After confirmation: S10h1b Create/Leave asynchronous capture and receipt ownership.

### Reproduce S10h1a Node validation

```powershell
node --test tests/discussions-list-ownership.test.cjs tests/discussions-account.test.cjs tests/p2p-discussions.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-heartbeat.test.cjs tests/p2p-session.test.cjs tests/service-catalog.test.cjs tests/account-panel.test.cjs tests/feature-groups.test.cjs
```

## Live chat controls and server CORS handoff (2026-12-10)

User reports Join -> Could not load discussions: NetworkError; configured directory
is https://discussions.mooc.ca. Empirical live OPTIONS request to /api/discussions
with Origin https://localhost:51888, requested GET and authorization,content-type
returned204 but Access-Control-Allow-Origin https://clist.mooc.ca. This confirms a
server origin mismatch for local CList, separate from PeerJS or room join logic.
Read the Discussions Caddy block in proxy-caddy-1:/etc/caddy/Caddyfile on vps-158;
it sets that production-only origin in preflight and normal responses, proxying
requests to discussions:8082. Host persisted configuration location is unverified.
No server writes/reload occurred. User says Claude manages servers and requests a
handoff for allowing the exact local and production origins on both response paths.

Labelled controls inside Live chat now use shared btn-small, including Create,
Join, Leave, Start document, Send, Connect and dynamic room Join/Retry/status actions.
Standard icon buttons retain clist-action-btn. No custom button sizing/CSS was added.
37 focused Node discussion/actions/account/control tests pass; no agent browser
checks. Client script cache versions for changed views are2026-12-10.13. Normal
Live chat appearance remains user-pending. Recheck local Join after Claude's server
change, with API preflight/actual response headers verified independently of fixtures.
Prior user fixture results remain Create/Leave50 and Room directory18.

## Create/Leave browser fixture correction (2026-12-10)

User reports Room directory fixture PASS:18 and Create/Leave FAIL at keyboard Enter
write count. Reproduced that exact failure in Node by removing the Node-only
getDiscussionsUrl mock. The browser fixture lacked that resolver, so capture failed
before any request. Moved the existing mock into discussion-actions-fixture.js and
removed private Node bootstrap; both surfaces now share the same resolver setup.
No application/controller/view code changed for this correction. This fixture still
mocks directory resolution; it does not establish S10h1 actual async ownership.

124 targeted Node tests pass with shared setup (50 Create/Leave assertions). User
browser retest: https://localhost:51888/tests/p2p-discussion-actions.browser.html?v=2026-12-10.12
Expected PASS:50 checks. Room directory's18 checks are recorded separately. Browser
correction and normal Live chat dialog/account-picker validation remain pending;
no agent browser or live room-write checks were performed.

## S10h0 corrections and Live chat naming - user validation pending (2026-12-10)

User confirmed the discovery fixture PASS:18, but could not find the account form.
The schema existed while account-panel.js's picker list omitted Discussions; added
it to the existing generic picker/form path. Picker labels now use common catalogue
display labels, preserving the selected internal key and normal service filtering.
User adopted Live chat as the category and Room directory as this account's label.
Updated Chat menu/header labels, common catalogue, endpoint field and planning docs.
Internal Discussions type, stored records, permissions d and resolver are unchanged.
No Jitsi implementation or new permission letter is implied by the category name.

Empty Create now opens a small discussion-name dialog through buildDialogModal.
The view owns labelled input, Create/Cancel, Enter/Escape and owned cleanup. The
existing action controller captures the visibility choice, guards session/peer,
conversation/channels/accounts and controls, then passes the accepted trimmed name
through the existing Create workflow. Blank input remains in the dialog. Cancel,
source/replaced controls or newer input cause no write. Accepted input synchronizes
the main name field. A removed modal/disposed view cancels its pending choice.
Existing receipt/uncertainty/retry/Leave handling remains; no automatic create retry.
S10h1 must still cover ownership across actual asynchronous endpoint resolution.

124 targeted Node tests pass: actual Create/Leave workflow/bridge/view, prompt
keyboard/cancel/stale/private choices, room-account schema/resolver, real New Account
picker/form without saving, account readiness/flows/reconciliation/state/form,
P2P list/session/heartbeat and catalogue/feature graph. Modal shell, HTTP, sessions,
channels and storage are mocked. No browser or live room writes by the agent.
Inventory stays386/foundation15/common271/all configured357; no new Chat omission.

User fixtures:
- https://localhost:51888/tests/p2p-discussion-actions.browser.html?v=2026-12-10.11
  Expected PASS:50 checks. Real prompt/controller/view with mocked modal shell,
  requests, peers and completion effects; no live rooms are created.
- https://localhost:51888/tests/discussions-account.browser.html?v=2026-12-10.11
  Expected PASS:18 checks, now checking Room directory display metadata.

Reload local CList: confirm Live chat labels, empty Create opens the name dialog,
Cancel searches/creates nothing, and Accounts > Add New Account > Room directory
opens the URL/server/permissions form without saving. Confirm normal choices still
work. Creating a real room is separate live evidence, not inferred from fixtures.
Google access remains deferred in roadmap.md. S10h0 correction validation is pending;
next remains S10h1 after confirmation.

### Reproduce the dialog/account naming checks

```powershell
node --test tests/p2p-discussion-actions.test.cjs tests/p2p-discussions.test.cjs tests/p2p-session.test.cjs tests/p2p-heartbeat.test.cjs tests/discussions-account.test.cjs tests/account-panel.test.cjs tests/account-state.test.cjs tests/account-form.test.cjs tests/account-readiness.test.cjs tests/account-flows.test.cjs tests/account-reconciliation.test.cjs tests/feature-groups.test.cjs tests/service-catalog.test.cjs
```

## S10h0 Discussions account separation - user validation pending (2026-12-10)

User explicitly deferred the live Google permission issue and authorized proceeding.
Recorded it in docs/roadmap.md, including key/project/eligibility checks and Google's
API transition deadline. Google fixture PASS:57 is confirmed; live Google success
is not. S10g loading is implemented and fixture-confirmed within that limitation.

Moved the unchanged Discussions schema and getDiscussionsUrl from the P2P controller
into common discussions-account.js. Its group depends on storage-account-data; Chat
explicitly depends on it. Account recognition remains in common service-catalog.js.
Schema fields, permission d, instanceFromKey, existing registry reuse, getAccounts
fallback, first matching directory and configured default/read-failure fallback are
unchanged. No data shapes, directory wire contract, room applications or service
switches changed. The module does not create PeerJS resources or issue directory
requests during discovery. All32 Chat files remain eager; no Chat omission yet.

423 focused Node tests pass, including actual generic resolver/schema/utilities,
Discussions/room actions/heartbeat/session/control, catalogue, startup, Find/editors
and all262,144 account profiles. The new fixture loads no Chat/PeerJS and mocks KV
reads only. Existing session heartbeat fixture lacked the incoming async resolver
and assumed synchronous timer setup; it now explicitly mocks that resolver and
awaits setup. Its original stale timer/captured endpoint assertions remain. This
does not test real async resolver ownership at Chat entry points; S10h1 still must.
No live directory writes, room Create/Leave or agent browser checks were performed.

Inventory386/foundation15/common271/all configured357. The extra common file is a
separation step, not startup savings. Nine demand groups still defer29 scripts.
User fixture: https://localhost:51888/tests/discussions-account.browser.html?v=2026-12-10.9
Expected PASS:18 checks. Reload local CList: verify Discussions remains in New
Account choices and its form opens without saving; confirm Chat/discussion listing
and normal reader/editor choices still open. An existing configured directory should
remain selected. No room Create/Leave, Send or new account is required.
After confirmation: S10h1 actual asynchronous directory resolution ownership at
list/Create/Leave/heartbeat entry points, before any Chat demand loading.

### Reproduce S10h0 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(discussions-account|service-catalog|p2p-discussions|p2p-discussion-actions|p2p-heartbeat|p2p-session|p2p-control|find|google-demand|oasis-demand|duckduckgo-demand|commons-demand|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New discussions-account.test.cjs/shared helper/browser page check schema/catalogue
discovery without Chat, actual safe account selection, configured KV fallback reads,
empty/unrelated/corrupt records and read-failure default. KV responses are mocked.
Production closure excludes dynamicp2p modules while Chat depends on discovery.
Session heartbeat tests explicitly mock resolution and await async setup; they do
not substitute for S10h1 real resolver integration. Existing P2P fixtures remain
separate from live directory/PeerJS evidence.

## S10g5 Google demand loading - user validation pending (2026-12-10)

S10g4 user-confirmed: PASS:54 checks and OASIS works. Google is now the fifth
and final demand-loaded search implementation. Only search-google's manifest flag
changed; googlesearch.js and shared controllers are unchanged. Audit found no external
consumers of Google's implementation helpers. Reuse shared discovery, query dialog,
reader lazy initialization and serialized startup readiness. No service-specific
loading, enable/disable or authorization code was added.

Metadata retains Google's existing login plus any-account visibility rule; actual
search still requires the existing Google Search account/API key/Search Engine ID.
First selection prepares the real handler once. Captured query/account credentials,
continuation indices, Web/Images modes, normalization, row binding, missing-account
feedback and API errors retain their existing behavior. Old mode callbacks cannot
recapture a changed account. All five provider implementations are now onDemand;
Find metadata/controller/view and search-provider-view remain common.

362 focused Node tests pass, including all262,144 account profiles, five deferred
providers, Find/query dialog, reader/controller/rows and startup/editor readiness.
The new fixture evaluates actual Google through shared loader/Find/reader without
pre-created reader state. Accounts/API/delivery/views are mocked. Checks cover
visibility, coalesced first use, ordered closure, credentials outside presentation
state, captured pagination/modes, changed-account rejection, explicit recapture,
script reuse and missing-account/API feedback. These are not live Google results.

Inventory385/foundation15; automatic common270/all configured356. Nine demand
groups defer29 scripts (24 editor scripts plus all five providers). No measured
startup speedup is claimed. No agent browser checks were run.

User fixture: https://localhost:51888/tests/google-demand.browser.html?v=2026-12-10.8
Expected PASS:57 checks (34 metadata plus23 late Google checks). Reload local CList;
with an existing Google Search account, confirm Google search, Load more if available,
and Web/Images switching. Confirm the query dialog, public provider choices and
normal reader/editor choices. No new account or live write is required. If no Google
Search account is configured, report that separately; fixture evidence does not prove
a live query. S10g5 and normal-app evidence remain pending. After confirmation,
complete S10g and proceed to planned S10h0 Discussions/Chat discovery separation.

### Reproduce S10g5 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|google-demand|oasis-demand|duckduckgo-demand|commons-demand|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New google-demand.test.cjs and helpers/google-demand-fixture.js verify production
omission/explicit closure and actual late Google registration/search. Browser page
uses mocked accounts/API/views and real shared loader/Find/reader;34 metadata plus
23 provider checks total57. Captured credentials, continuation, Web/Images and
changed-account callbacks are checked without live credentials or API access.
Existing Find tests separately cover normalization, rows and failed continuations.
Live Google confirmation requires an existing configured account and user evidence.

## S10g4 OASIS demand loading - user validation pending (2026-12-10)

S10g3 user-confirmed: PASS:51 checks and CList works. OASIS is now the fourth
demand-loaded search provider. Only search-oasis's manifest flag changed. Audit
found no external consumers of its implementation helpers; oasis.js and shared
controllers are unchanged. Reuse the common metadata/Find query dialog, reader
lazy initialization and serialized startup loader. No service-specific loading,
enable/disable, proxy switch or authorization algorithm was added.

The public Find choice remains visible before registration. First selection loads
its implementation once, then runs the captured query through the existing proxyp
request with detached proxy headers and abort signal. HTML parsing, normalization,
row binding, empty/error feedback and existing start/append rules are unchanged.
No new pagination UI was added. Google is the only search implementation still
eager; the shared search-provider view remains common.

360 focused Node tests pass, including all262,144 account profiles, four demand-loaded
providers, Find/query dialog, reader/controller/rows and startup/editor readiness.
The new fixture evaluates actual OASIS through the real loader/Find/reader, initially
without reader state. Proxy responses, delivery and views are mocked. It checks
coalescing/order, encoded destination and method, header snapshots, signal, parsed
results/normalization, reuse, empty results, stale responses and HTTP failure.
Node uses a minimal DOMParser stub for synthetic fixture HTML; the browser page
uses native DOMParser. This does not establish live OASIS/proxy behavior.

Inventory385/foundation15; automatic common271/all configured357. Eight demand
groups defer28 scripts (24 editor scripts plus four providers). No measured startup
speedup is claimed. No agent browser checks were run.

User fixture: https://localhost:51888/tests/oasis-demand.browser.html?v=2026-12-10.7
Expected PASS:54 checks (34 metadata plus20 late OASIS checks). Reload local CList,
select OASIS OERs before opening Read and run a normal query. Check the query dialog,
other Find providers and normal reader/editor choices. No account setup or live write
is required. Browser/live evidence is pending. After confirmation: S10g5 Google.

### Reproduce S10g4 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|oasis-demand|duckduckgo-demand|commons-demand|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New oasis-demand.test.cjs and helpers/oasis-demand-fixture.js verify production
omission/explicit closure and actual late registration/search. The browser page
uses native DOMParser with synthetic returned HTML; Node supplies a minimal parser
stub for that fixture only. Proxy responses/views/delivery are mocked in both.
34 shared metadata checks plus20 OASIS checks total54. Existing Find tests retain
row and transport coverage. Live proxy/OASIS behavior is a separate user check.

## S10g3 DuckDuckGo demand loading - user validation pending (2026-12-10)

S10g2 user-confirmed: PASS:52 checks and Wikimedia Commons works. DuckDuckGo is
now the third demand-loaded search provider. Only the search-duckduckgo manifest
flag changed; no provider/transport/controller code changed. Audit found no external
consumers of its implementation helpers. Reuse shared discovery, Find query dialog,
reader lazy initialization and serialized startup readiness. No service-specific
loading, enable/disable or authorization algorithm was added.

The public Find choice remains available before its real handler registers.
Selection prepares the implementation once and runs the captured query. Existing
Instant Answer endpoint, abstract/nested-topic parsing, normalization, row binding,
empty-result and failure behavior are retained. DuckDuckGo has no continuation
interface here; this step does not invent pagination or general web-search results.
Google, OASIS and shared search-provider-view remain eager. OpenAlex/Commons remain
demand-loaded independently.

358 focused Node tests pass, including all262,144 account profiles, three deferred
providers, Find/query dialog, reader/controller/rows and startup/editor readiness.
The new fixture evaluates the actual DuckDuckGo module through real shared loader,
Find and reader controllers, initially without reader state. API/delivery/views are
mocked. It checks coalesced first use, dependency order, captured encoded query,
answer parsing, repeated search/script reuse, empty results, late response rejection
and owned failures. Existing Find tests cover nested topics, normalization and rows.
This does not establish browser or live DuckDuckGo behavior.

Inventory385/foundation15; automatic common272/all configured358. Seven demand
groups defer27 scripts:24 editor scripts plus three provider files. No measured
startup speedup is claimed. No agent browser checks were run.

User fixture: https://localhost:51888/tests/duckduckgo-demand.browser.html?v=2026-12-10.6
Expected PASS:51 checks (34 metadata plus17 late DuckDuckGo checks). Reload local
CList, select DuckDuckGo before opening Read and try a normal query; verify expected
answer or empty-result feedback. Check the query dialog, Commons/OpenAlex and normal
reader/editor choices. No account setup or live write is required. User browser/live
evidence is pending. After confirmation, proceed to S10g4 OASIS.

### Reproduce S10g3 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|duckduckgo-demand|commons-demand|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New duckduckgo-demand.test.cjs and helpers/duckduckgo-demand-fixture.js verify
production omission/explicit closure and actual late module registration/search.
The browser counterpart loads the real local module once with mocked API/views,
running 34 shared metadata plus17 provider checks (51 total). Existing Find tests
retain nested-topic, normalization and row coverage. Actual DuckDuckGo behavior
requires the separate normal-app user check.

## S10g2 Commons demand loading - user validation pending (2026-12-10)

S10g1 correction is user-confirmed: PASS:52 checks; OpenAlex search and the new
query interface both work. Commons is now the second demand-loaded search provider.
Only its search-commons manifest flag changed; commons.js, transport, normalization,
row binding and continuation logic are unchanged. Audit found no external consumers
of its implementation helpers. Reuse the existing Find metadata/controller, reader
lazy initialization, query dialog and serialized startup loader; no service-specific
readiness, authorization or enable/disable code was added.

Discovery remains available before the real handler registers. Explicit selection
loads the provider once and searches the captured query. Pagination retains that
query and the API's continuation offset; repeated searches reuse the implementation.
Google, DuckDuckGo, OASIS and the shared search view remain eager. Existing stale
preparation, retry, reader/session/target ownership and query-dialog rules still apply.

356 focused Node tests pass, including all262,144 account profiles, both demand-loaded
providers, Find/query dialog, reader/controller/rows, startup and editor readiness.
The new shared fixture evaluates actual Commons after selection through the real
plan/loader/Find/reader controller, starting without reader state. Delivery, views,
sessions and API responses are mocked; it checks duplicate first use, dependency
order, original-query offsets, append, closed Find pagination, new-query invalidation,
script reuse and owned API errors. This does not establish live Commons behavior.

Inventory385/foundation15; automatic common273/all configured359. Six demand groups
defer26 scripts (24 editor scripts plus OpenAlex1 and Commons1). No measured startup
speedup is claimed. No agent browser tests were run.

User fixture: https://localhost:51888/tests/commons-demand.browser.html?v=2026-12-10.5
Expected PASS:52 checks (34 metadata plus18 late Commons checks). Reload local CList;
select Wikimedia Commons before opening Read, search for media and try Load more if
available. Confirm the empty-query dialog, OpenAlex and normal reader/editor choices
still work. No live write or account setup is required. Browser/live Commons evidence
is pending. After confirmation, proceed to S10g3 DuckDuckGo.

### Reproduce S10g2 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|commons-demand|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New commons-demand.test.cjs and helpers/commons-demand-fixture.js cover actual
late Commons evaluation and production-manifest omission. The browser counterpart
loads the real local module once and runs the existing metadata checks alongside
18 provider checks (52 total), with mocked API/views. Existing Find tests separately
cover normalization/row bindings, errors and empty results. Profile matrices establish
selection/order, not live services. Normal Commons checks remain a separate user gate.

## S10g1 correction and Find query dialog - user validation pending (2026-12-10)

User reported PASS:51 for the OpenAlex fixture, but normal OpenAlex failed with
state.reader undefined. S10g1 is not confirmed complete. Reproduced the exact
requestId exception in Node by removing pre-created reader state. Find now uses
the existing readerState() lazy initializer; the shared fixture loads the actual
reader controller instead of replacing invalidation. No service-specific fix.

At the user's request, selecting a provider with an empty query opens a small
Search dialog rather than an error. find-view.js reuses buildDialogModal for a
labelled search input, Search/Cancel, Enter submission and Escape dismissal. The
controller captures provider/panel/session/reader/feed/accounts, rejects stale
submission and synchronizes the accepted term to the sidebar before dispatch.
Whitespace leaves the dialog open. Cancel sends nothing. It does not change an
already captured search or pagination. The dialog can later gain query fields
without putting query ownership into the view. Legacy direct finderString()
validation remains unchanged outside this provider-selection path.

105 targeted Node tests pass: Find/metadata/OpenAlex, feature graph, reader
controller/readiness/rows and startup/foundation. The regression failed before the
fix and passes afterward. Real view tests cover blank/Enter/Cancel/stale dialogs;
OpenAlex transport and modal shell/services remain mocked in automated evidence.
The previous 327-test profile run is historical, not a new full-suite claim.

Retest fixture: https://localhost:51888/tests/openalex-demand.browser.html?v=2026-12-10.4
Expected PASS:52 checks (34 metadata plus18 actual late-provider checks). Reload
local CList and select OpenAlex before opening Read; confirm an actual search and
pagination. Clear Find's input, select a provider, enter a term in the dialog and
submit; check that Cancel searches nothing and other Find/reader/editor choices
still work. Browser/live correction evidence is pending; no agent browser checks.
Inventory and provider flags are unchanged. Do not advance to Commons until these
checks pass.

### Reproduce the correction/dialog checks

```powershell
node --test tests/openalex-demand.test.cjs tests/search-metadata.test.cjs tests/find.test.cjs tests/feature-groups.test.cjs tests/reader-controller.test.cjs tests/reader-readiness.test.cjs tests/reader-row-context.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/startup-foundation.test.cjs
```

## S10g1 OpenAlex demand loading - user validation pending (2026-12-10)

S10g0 user-confirmed: PASS: 34 checks and browser tests pass. OpenAlex is now the
first search provider omitted from ordinary startup. Its single search-openalex
group is onDemand; the other four provider implementations and shared search view
remain eager. Audit found no external callers of OpenAlex's implementation helpers.

No OpenAlex service code or transport changed. Existing metadata keeps its Find
choice visible before registration. The shared Find controller and serialized
startup loader prepare its real handler on explicit selection, then search the
captured query. No new service-specific readiness or enable/disable algorithm.
Existing result normalization, API error handling, pagination, row binding and
ownership rules remain in place. Scripts already delivered are reused; API errors
do not reload them. Closed Find controls still leave owned feed pagination usable.

327 focused Node tests pass, including all 262,144 account profiles. The new
fixture uses the actual OpenAlex module, shared feature plan/loader and Find
controller with mocked views, script transport, sessions and API responses. It
covers first selection, duplicate clicks, dependency order, repeated searches,
captured pagination, stale controls and owned API errors, alongside the 34 existing
metadata/controller checks. Node verifies the production manifest's omission and
explicit closure. These are not live OpenAlex or browser results.

Inventory remains385/foundation15; automatic common274/all configured360. Five
demand groups now defer25 scripts total (the previous24 editor scripts plus
OpenAlex1). This is script-selection evidence, not a measured startup speedup.

User fixture: https://localhost:51888/tests/openalex-demand.browser.html?v=2026-12-10.2
Expected PASS: 51 checks. Reload local CList, open Find and confirm OpenAlex is
listed; select it for a normal search and try another result page if available.
Confirm another provider and normal reader/editor choices still work. No account
creation, Send or other live write is required. Browser/live results remain pending;
no agent browser checks were performed.

After user confirmation, proceed to S10g2 Commons through the same shared mechanism.

### Reproduce S10g1 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|search-metadata|openalex-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New files: openalex-demand.test.cjs, openalex-demand.browser.html and
helpers/openalex-demand-fixture.js. The browser page runs the existing metadata
cases plus actual late registration/search with mocked API/view inputs (51 checks).
The real provider is delivered once as a local classic script; live API calls are
not made by the fixture. Existing Find tests separately cover normalization, rows,
query encoding, failed continuations and stale responses with mocked APIs.

## S10g0 Find provider metadata - user validation pending (2026-12-10)

S10f2 is user-confirmed: PASS: 21 checks and normal CList tests pass. The HTML
handler demand-loading increment is complete.

Added common search-provider-catalog.js with five immutable discovery descriptors
and shared JSDoc contracts. Find combines metadata with registered providers; real
handlers retain authority for labels, visibility and search behavior. Metadata
contains no credentials, account snapshots, callbacks or fake search handlers.
Google retains its existing login plus account requirement; four public providers
remain available without them. No new service category or authorization policy.

Split the old six-file search-providers group into its shared view and five named
provider groups, preserving script order. All five implementations remain eager.
Find's existing controller prepares a missing implementation through shared
startup.ensureGroups before dispatch, preserving captured query, panel, reader,
feed target, account records and session. Repeated selection coalesces; expired
preparations cannot search or report stale errors. Failures allow explicit retry.
Actual handlers are rechecked after preparation. Loaded legacy providers retain
method binding, no-argument search() and finderString(); their internal DOM work
is not newly protected. Closing Find controls still preserves owned pagination.

325 focused Node tests pass, including all 262,144 account profiles, provider
registration/visibility, Find transport/pagination/rows, editor readiness, demand
loading, foundation/startup and recovery. The shared fixture uses mocked delivery,
views, sessions and searches; actual provider evaluation and shared visibility are
also checked in Node. This does not establish browser or live-service behavior.
No agent browser tests were run.

Inventory: 385 scripts; foundation 15; automatic common 275; all configured account
groups 361. Four existing demand groups still defer 24 scripts. Adding one common
metadata file does not yet reduce provider loading or demonstrate faster startup.

User fixture: https://localhost:51888/tests/search-metadata.browser.html?v=2026-12-10.1
Expected PASS: 34 checks. Reload local CList, open Find and confirm the usual
provider choices and a normal search, including another result page if available.
Google remains dependent on its existing login/account/credential setup; no new
account or live write is required. Confirm normal reader/editor choices still work.
Record fixture and normal-app results separately from the Node evidence.

S10g0 awaits user confirmation. Next children: S10g1 OpenAlex, g2 Commons,
g3 DuckDuckGo, g4 OASIS, g5 Google, one provider omission and test gate at a time;
reorder if a consumer audit warrants it. Shared search-provider-view remains common.

### Reproduce S10g0 Node validation (PowerShell, repository root)

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(find|search-metadata|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

The new shared fixture covers metadata-only discovery, public/Google visibility,
coalesced first use, eight expiry sources, later selections, missing loader/handler,
visible failures, explicit retry and legacy binding. Node additionally checks actual
shared visibility and evaluation of all five unchanged provider registrations against
the production descriptors/groups. Existing Find tests exercise explicit transport,
pagination, row ownership, query encoding and credential handling with mocked APIs.
The profile matrices verify selection/order rather than service operation.

## S10f2 HTML/TinyMCE handler demand loading - user validation pending (2026-12-08)

S10f1 user-confirmed: PASS: 27 checks and CList test passes. The shared-helper audit
found createReference, pushAndDisplayReference and displayReferences in tinymce.js,
used by Text, Event, Annotation, Collab, LaTeX and Etherpad. Moved these unchanged
compatibility APIs to existing common references.js, preserving argument/return values,
live identity, deduplication and extension/reply metadata. Updated annotation dependency
comment; no new shared module, reference shape, UI pattern or attribution algorithm.

The single html-editor implementation script is now onDemand. Local annotation-editor
now depends on external-libraries directly rather than forcing the main HTML handler.
Both use existing ensureTinyMCE for their library; annotation/Event body configurations
remain independent. tinymceConfig, insertion logic and TinyMCE_Intialized stay private
to the main HTML implementation; audit found no external consumers. Library loading,
assets, rich initialization, fallback, draft and captured session checks are unchanged.

Picker and HTML file selection use existing metadata/shared readiness. First selection
prepares the real handler before transfer choices; mounting then waits on its existing
library lifecycle. Common attribution works without either main HTML handler or library.
Opening Annotate no longer loads main HTML implementation just to get those helpers.
Service account discovery/authorization and native annotation publication are unchanged.

455 focused Node tests pass: 273 HTML/reference/annotation/Event/gRSShopper/collaborative/
editor/file/startup/group checks and 182 service/profile checks. All 262,144 profiles
preserve order and demand omission. Actual late main-handler evaluation registers its
configuration without loading TinyMCE or defining common reference APIs. Shared fixture
mocks mounts, library/script delivery, sessions and views; real iframe/assets and live
editor/service behavior require separate evidence. No agent browser checks performed.

Inventory stays384/foundation15. Common automatic scripts275->274; all configured account
groups select360. Four demand groups defer24 classic scripts total: HTML1, LaTeX8,
Slides7 and annotation-editor8. This is script-selection evidence, not measured latency.

User fixture: https://localhost:51888/tests/html-editor-demand.browser.html?v=2026-12-08.8
Expected PASS: 21 checks. Fresh local CList reload: confirm Text citations/Write about
this work before opening HTML; then first-open HTML (TinyMCE), edit/transfer text, switch
away/back and load an HTML file if available. Confirm Alt+A/annotation draft and Event
editor still work; normal Collab/LaTeX/Etherpad reference behavior may be checked when
used. No Send, publication or forced live service writes required.

S10f2 awaits user results, completing S10f after confirmation. Next is S10g: separate
search-provider discovery metadata, then demand loading one provider at a time while
retaining Find, queries, credentials/session captures and legacy provider semantics.

## S10f1 local annotation editor demand loading - user validation pending (2026-12-08)

S10e user-confirmed: PASS: 23 checks and CList tests pass. The local annotation editor's
eight files are now onDemand. Navigation now requires common annotation-context rather
than forcing annotation-editor. Keep HTML/TinyMCE handler common for this increment;
S10f2 must audit its other shared helpers before omitting that separate file.

Existing shared metadata/readiness prepares the real local handler for editor picker,
direct switching, captured Alt+A, reference-panel Annotate and native annotation files.
Those first-use entry points already await the switch, so no additional adapter or
policy engine was required. Common Write about this works in the active editor without
loading the dedicated annotation implementation. Common annotation reading/discovery,
native/Hypothesis/gRSShopper publication workflows and service controls remain independent.
Local editor is still available with native Annotate disabled; loading does not authorize
native service use. Body fallback, private drafts, citation/reference extensions, return
editor and accepted/uncertain Send rules retain their existing implementation.

406 distinct focused Node tests pass across focused runs: 224 annotation/body/Send/file/
references/navigation/editor/startup checks and 182 service/profile checks. All 262,144
account profiles preserve order and demand omission. New entry tests use real quote,
reference action and editor/file/loader controllers with mocked delivery/mounts/body/views.
Actual late script evaluation registers only local editor APIs, not native service schema
or publisher. TinyMCE/browser rendering and live Send are not established by these mocks.

Inventory stays 384 /15 foundation; common automatic scripts fall from 283 to 275 and
all configured account groups select 361. Three demand groups defer 23 classic scripts:
LaTeX8, Slides7, annotation-editor8. No measured startup latency claim; scripts/mounts
already dispatched are not cancelled by caller expiry. Source remains intact when
preparation fails/expires; explicit retry reuses accepted dependencies.

User fixture: https://localhost:51888/tests/annotation-editor-demand.browser.html?v=2026-12-08.7
Expected PASS: 27 checks. Fresh local CList reload: confirm Write about this works in the
active editor, Alt+A opens Annotate on first use with its quote/citation, reference-panel
Annotate works, drafts remain editable and native annotation files load if available.
Confirm annotation reading/ordinary CList still work. No Send/publication required.
S10f1 awaits user reports. Next after confirmation: S10f2 HTML/TinyMCE dependency audit,
then its independently verified omission if shared helpers can remain available.

## S10e LaTeX demand loading - user validation pending (2026-12-08)

S10d user-confirmed: PASS: 26 checks and normal CList all good. LaTeX is now the second
production onDemand editor: eight implementation files no longer enter ordinary startup
or account readiness. Shared Collab core remains common for independent callers; its
31 files are not claimed as removed here. No LaTeX implementation/connection/compile
code, account shape, publication transport or service preference changed.

Audit: LaTeX exposes its editor handler rather than a separate global opening API.
Picker/direct mount/text-file choices use common metadata and shared readiness. Keep
its existing isRegistered visibility both before download and on the real handler.
Transfer offers the handler's actual Insert support, not a fabricated Overwrite method.
Reference parking/reactivation retains handler-owned live resync. Doc-ID connection,
read/edit links, compile/PDF controls, bibliography, drag/drop and shared resources stay
inside the original lifecycle after implementation loading. Generic Share uses the
mounted handler; external REST share links remain external service entry points.

338 focused Node tests pass: 156 demand/editor/file/LaTeX preparation/resource/control/
sharing/startup checks and 182 service/profile checks. All 262,144 account profiles
retain order while omitting demand roots. Actual late evaluation registers LaTeX and
its resource/content/control/preparation factories without mounting/network; registration
visibility and unmounted sharing/doc identity are checked. Shared fixture mocks actual
mounts, delivery, resources and views; it does not establish CodeMirror, WebSocket,
compile/PDF or live shared-document behavior.

Full inventory stays 384 /15 foundation. Common automatic scripts fall from 291 to 283;
all configured account groups select 369. Slides and LaTeX together defer 15 scripts;
no measured startup latency claim. Existing profile expectations now reflect the eight
additional omitted files; Collab common-dependency coverage is retained.

User fixture: https://localhost:51888/tests/latex-demand.browser.html?v=2026-12-08.6
Expected PASS: 23 checks. Normal local CList, as a registered user: fresh-reload and open
LaTeX, insert text from another editor, edit, switch away/back, and open a text/TeX file
using LaTeX if available. Confirm usual connection/share/compile controls remain present
and normal Collab/Slides/CList behavior works. Live connection/compile results are
separate user evidence; no publication required. Guests should retain the existing
hidden LaTeX choice until registration, not a new behavior from demand loading.

S10e awaits user reports. Next after confirmation: S10f local annotation editor and
HTML/TinyMCE dependencies, preserving common quotes, native drafts, Alt+A and services.

## S10d Slides demand loading - user validation pending (2026-12-08)

S10c user-confirmed: PASS: 30 checks and normal CList tests pass. Slides is now the
first production onDemand group: its seven classic implementation scripts are omitted
from ordinary startup/readiness for guests and configured accounts. Metadata still
provides editor and native snapshot/layout/PowerPoint representation choices. No new
entry module, service switch, external library loader or data format was introduced.

Picker, direct switch/mount and saved-file selection reuse shared explicit group
readiness. Fixed the transfer prompt's assumption that its target handler was already
registered: capture source/content/references/ownership first, prepare missing target,
then offer its real supported transfer actions. Actual Slides offers Insert rather
than Overwrite. Expired picker/file waits cannot mount or replace the source; script
delivery already in progress can finish. Ready handlers keep their existing paths.

Audited implementation consumers: other modules refer to Slides through metadata/file
recognition or editor registration, not direct Slides APIs. Import/recovery/export/layout
controls register with the real implementation and are only visible for a mounted Slides
instance. Existing dynamic vendor/recovery imports, mount lifecycle, parking, native
loading, publication content and saver/loader APIs are unchanged. Do not infer cancelled
mounts, live rendering, recovery persistence or successful exports from mocked delivery.

345 distinct focused Node tests pass across focused runs: 163 editor/file/recovery/
layout/IO/startup/group tests and 182 service/profile tests. All 262,144 account profiles
preserve selection order with demand groups omitted. Corrected older profile expectations
for seven fewer automatic scripts, and an older recovery-startup fixture's extraction
boundary so it isolates initialize rather than including the newer getSharing property.

Production inventory stays 384 total /15 foundation. Common automatic scripts fall
from 298 to 291; all configured account groups plus common select 377 rather than 384.
Only Slides is demand-only. Explicit dependency closure and subsequent reuse load its
seven files once. This establishes script selection, not measured wall-clock improvement.
Actual late evaluation confirms Slides and its two loaders/four savers register without
mounting/network and remain hidden outside Slides. Shared fixture mocks mounting,
delivery/storage/views while exercising real picker/file/loader controllers.

User fixture: https://localhost:51888/tests/slides-demand.browser.html?v=2026-12-08.5
Expected PASS: 26 checks. Normal local CList: on a fresh reload, confirm Slides appears
and opens on first selection; Insert text from another editor, edit, switch away/back,
and check saved native Slides/layout loading if available. Import/recovery/export choices
should still appear inside Slides. Confirm other editors/normal CList work. No publication
needed; real recovery/export/live collaboration evidence is separate.

S10d awaits user reports. Next after confirmation: S10e LaTeX, with its actual registration
visibility, local/shared entry points and file/export paths audited before omission.

## S10c demand-only selection - user validation pending (2026-12-08)

S10b user-confirmed: PASS: 21 checks and all normal CList functions pass. This is
separate browser/manual evidence, not a live service or publication claim.

Extended trusted feature group metadata with optional onDemand boolean. Common/account
selection excludes independent demand-only roots, including null/conservative and
failed-discovery selection. Explicit ensureGroups IDs still resolve the full dependency
closure through the existing serialized loader. A common/account consumer that requires
a demand group still loads it: the flag controls automatic roots, not dependencies or
service authorization. Explicit loadAll retains its existing full-inventory meaning.

Demand-only groups cannot be foundation groups, accountType groups, or dependencies
of the foundation. Account groups retain their existing configured/disabled selection;
independent-feature demand is a separate reason. Validate bad flags and unused dependency
errors before delivery. Definitions are captured immutably. No second loader, policy,
preference, runtime state object or loading UI was introduced.

Existing download retry, shared-file deduplication, overlap serialization and permanent
reload-required state after unsafe evaluation remain. Caller ownership is checked before
and after explicit readiness; delivery already underway may finish and is not cancelled.
Expired callers receive false and may not mount/use the result. This does not cancel
legacy mounts or service requests already dispatched.

103 focused Node tests pass across demand/startup/foundation/preferences, editor and
reader readiness/metadata, groups and all 262,144 existing account profiles. Corrected
one older preference-restoration inventory assertion from 381 to the current 384 scripts.
Production manifest remains 384 total /15 foundation /298 common; no onDemand groups
are enabled in production yet, so there is no new startup omission or performance claim.

User fixture: https://localhost:51888/tests/demand-loading.browser.html?v=2026-12-08.4
Expected PASS: 30 checks. Production plan/loader/startup/session/account logic with
mocked delivery, KV, credentials and views; no native editor mount, browser network
failure or live-service evidence. Normal local CList: confirm startup completes and
editor/service choices and ordinary reading/editing still work. No publication needed.
S10c awaits user reports. Next after confirmation: S10d Slides as the first actual
independent demand-only implementation, after auditing all picker/file/import entry paths.

## S10b editor feature metadata - user validation pending (2026-12-08)

Added common editor-feature-catalog.js with immutable discovery metadata for Text,
HTML/TinyMCE, Collab, LaTeX, Slides, Annotate, Collection and Event. Fields describe
key, group, label/icon, content types and registration visibility; no credentials,
content or executable handlers. Service/extension editors continue through their
existing registry and policy; Discussions account metadata stays in the service catalogue.
Search/read metadata remains a separate S10g concern, not an invented editor interface.

Picker and file-representation discovery merge metadata with actual handlers. Loaded
handlers remain authoritative, retaining order/visibility/active service rules. No
fake handler is registered. For a genuinely missing implementation, selection uses
existing ensureGroups with the explicit metadata group and original ownership guard
before source parking, mounting or file review. Ready handlers retain their existing
mount timing; direct initializeEditor remains mount-only. Guards cannot cancel a
service editor mount already dispatched. Existing content-first/native routing stays.

All production implementations remain eager. This is metadata groundwork, not script
omission or a measured startup speedup. Existing ordered scripts plus one common file:
384 total /15 foundation /298 common, 18 account-selectable types. All 262,144 account
profiles preserve order. S10c still must implement demand-only group selection before
S10d can omit Slides.

307 distinct focused Node tests pass (125 editor/loading/recognition/references/controls/
startup/group tests across focused runs, 182 prior service/profile tests). Actual late
registration confirms all eight descriptors match production labels/icons/content types
without mounting or network. Shared metadata fixture has 21 assertions with mocked
script delivery, sessions, mounts and views; no browser or live editor evidence inferred.

User fixture: https://localhost:51888/tests/editor-metadata.browser.html?v=2026-12-08.3
Expected PASS: 21 checks. Normal local CList: confirm editor choices remain available,
Slides and LaTeX open as before, text/citation transfer works, and Load still offers
appropriate editors for a saved file (native Slides if available). No publishing needed.
S10b awaits user reports. Next after confirmation: S10c demand-only manifest selection.

## Discussions pull integration (2026-12-08)

PR #16 is integrated with the selective-loading work. Service catalogue recognition
now includes saved Discussions accounts without requiring their schema at discovery.
58 focused Node tests pass with:
`node --test tests/p2p-discussions.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-heartbeat.test.cjs tests/service-catalog.test.cjs tests/feature-groups.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/startup-assets.test.cjs`
Discussion bridge fixtures mock getDiscussionsUrl; actual configured-account resolver
ownership is planned in S10h1, not established by those results. No agent browser or
live directory/PeerJS checks. See [S10 map](../docs/ai/feature-loading-plan.md).

## S09f9e Annotate service control - user validation pending (2026-12-08)

Implemented the approved complete native Annotate policy using existing shared service
preferences, encrypted storage, settings view, account filtering and generation guards.
One Annotate control governs native configured/federated/peer/typeless stores, reads,
counts, health/registration and writes. Filter discovery at consumption, including
cached records; keep other providers and shared DID/follow discovery independent.
Unknown/failed preferences follow the existing audited-type fail-closed behavior.

Local Annotate editor, quotes, Alt+A, drafts, native files and references remain common.
Disabling immediately removes tracked native rows and native count contributions;
independent rows/counts remain. Re-enable does not resurrect stale rows/counts or start
native reads/writes. Shared Send choices refresh without changing draft/body/references
or privacy. Original capture guards stop expired sends, including disable/re-enable
during body preparation. Accepted/uncertain results and registration receipts remain;
no automatic write/registration replay. Native reads retain original service/session
ownership; provenance/guards stay private in WeakMaps, outside serialized records.

Setup uses shared accountSetupDependencies serviceType support and captured compatibility
operations. Health/direct registration and raw publication transport also enforce policy.
Post-login reads current preferences when needed, omits disabled native defaults and
captures service use per step; accepted registration recovery saves the account without
registering again. Login and independent default setup continue. No stored data-shape
change, new preference engine, service-specific toggle UI or server logic.

358 distinct focused Node tests pass across integration and existing service profiles
(183 integration checks across focused runs; 175 prior service/profile checks). All
262,144 production profiles retain order: 383 total scripts /15 foundation /297 common;
six optional Annotate files. Scope includes cached/peer sources, raw boundaries, delayed
readiness/HTTP/body, mixed provider completion, setup/default recovery, Send privacy and
acceptance, active row/count updates, publication, local editor/navigation and startup.
These are mocked/in-process checks; browser, real registration and live Send remain
separate evidence. No agent-run browser tests.

User fixture: https://localhost:51888/tests/annotate-enablement.browser.html?v=2026-12-08.1
Expected PASS: 31 checks. Uses real shared settings/policy and annotation workflows/view
availability with mocked KV/crypto/session/delivery/HTTP/row rendering; no live writes.

Normal local CList: confirm one Annotate control in Options. Disable it: native Annotate
must disappear from New Account, publication/Send destinations and discovered sources;
loaded native rows/count contributions disappear. Saved account management records and
local editor/draft/citations/Alt+A/Write about this remain. Independent Hypothesis/
gRSShopper choices/results follow their own controls; shared annotation reading controls
may remain available. Re-enable restores choices; explicitly request reading to refresh
native results. No Send or registration required. Report live reads separately.

S09f9e awaits user fixture and normal-app confirmation. After confirmation, scope S10
children for independent editor/search/Chat/accountless loading before changing runtime.
See the [original policy audit](../docs/ai/annotate-service-policy-audit.md) for the consumer map.

## S09f9c native Annotate readiness - user validation pending (2026-12-07)

S09f9b user evidence: PASS: 21 checks; Alt+A, annotation drafts/citations and annotation
reading work. Write about this was not separately confirmed; retain that manual check.

The two native schema/publisher scripts now use accountType Annotate, alongside the
already optional four setup files. Configured accounts use existing startup readiness.
Discovered/peer reads and batch counts explicitly prepare only the annotate group,
not account setup. Original session/current-operation checks run after preparation
and native response/body reads; peer records without a type retain their native-store
loading reason. Common annotation context/editor/read controls remain independent.

Shared annotation publication prepares native transport inside the existing locked
workflow before its first write. One preparation promise is retained across targets;
loading failure cannot trigger repeated preparation or writes. Original account/body/
privacy/session captures, per-target failures, accepted/uncertain receipts and provider
routes are preserved. Hypothesis and gRSShopper writes keep their existing paths.
No new account shape, server behavior or UI; no Annotate switch is introduced here.

331 focused Node tests pass: 156 annotation/editor/navigation/setup/startup checks and
175 earlier service/profile checks. All 262,144 production profiles retain order:
383 total scripts, 15 foundation, 297 common; Annotate contributes six optional files.
Actual native-free editor evaluation and late native/setup registration pass. New
readiness fixture uses production request/publication workflows with mocked delivery,
HTTP, credentials and writes; native batch expiry has a separate Node test. No browser,
live annotation read/registration or publication evidence is inferred.

User fixture: https://localhost:51888/tests/annotation-readiness.browser.html?v=2026-12-07.28
Expected PASS: 15 checks. Normal local CList: confirm Annotate New Account and editor
open, Alt+A/citations/drafts still work, and annotation reading/count controls work.
Please also check Write about this inserts a quote in the active editor. No Send or
registration required. Report any user-directed live annotation read separately.

After S09f9c confirmation, S09f9d audits the complete native-service enable/disable
boundary (discovered/peer sources, reads, setup and writes) before adding any switch;
then proceed to remaining S10 independent feature-loading work. Do not equate optional
account setup/native loading with completed native-service policy enforcement.

## S09f9b shared annotation context - user validation pending (2026-12-07)

S09f9a is user-confirmed: PASS: 26 checks; Annotate New Account opens; Annotate editor
accepts citations and editable draft text. Separate from automated Node evidence.

Extracted annotation-quotes.js (quote formatting, Alt+A navigation and existing
clistAnnotate/openAnnotationEditor compatibility controllers) and annotation-context.js
(profile/source helpers, configured/federated/peer discovery, existing Flow feedback,
handle/feed-author lookup). Moved existing functions without changing their contracts,
provider selection, privacy or network behavior. annotate.js now owns the native account
schema only. Cross-provider requests/view/reader remain in their existing modules.
The common annotation-context group owns those three modules plus the two extractions;
annotation-editor depends on that group rather than native annotate. Setup requires
native metadata and common context. Shared publication workflow remains unchanged.

This prepares native service omission; it does not yet omit the two native scripts
or introduce an Annotate switch. Shared/local editor registration and quote helpers
now evaluate without native schema/publisher/transport/account setup. Drafts, native
files, reference identity/extensions, body fallback and captured navigation ownership
retain their existing APIs. Flow/discovery still have independent provider reasons.

325 focused Node tests pass: 150 annotation/editor/navigation/setup/startup tests and
175 earlier service profile tests. All 262,144 production account profiles preserve
existing script order plus the two new common modules. 383 total scripts, 15 foundation,
299 common. Native-free evaluation and 21 shared fixture assertions use mocked service,
editor and account effects; no browser, live service or publishing evidence inferred.

User fixture: https://localhost:51888/tests/annotation-context.browser.html?v=2026-12-07.27
Expected PASS: 21 checks. No native service scripts or live network/writes in fixture.
Normal CList: confirm Write about this still inserts a source quote in the active editor;
Alt+A opens Annotate with the selected source/quote; Annotate accepts editable draft text
and citations; annotation reading/New Account still open. No Send required.

S09f9b awaits user validation. Next S09f9c: make native schema/publisher optional through
captured readiness at actual read/write/discovered-provider boundaries. Preserve shared
annotation requests/Flow and accountless editor entry points; decide the full native
service policy only after auditing all native transport consumers. No partial switch.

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

## S09f7 Calendar subscriptions - user validation pending (2026-12-07)

Removed the obsolete relay-capability-policy.md at the user's request. Calendar
subscriptions now use the existing shared service preference, account filtering,
startup readiness and operation guards. Only calendar-subscription.js and
calendar-subscriptions.js are optional for account type Calendar. The six local
Calendar/ICS/Event editor modules remain common; full script order is unchanged.
No saved account shape, local event storage or publication behavior changed.

Disabling Calendar hides its subscription account choices and immediately removes
external sources/events from an open Calendar view. Saved accounts and local events
remain. Re-enabling restores availability without an automatic network request.
An expired readiness/key/feed operation cannot revive after disable/re-enable or
account replacement. Source failures remain separate from local event results.

**294 focused Node tests pass**: 132 Calendar/controller/transport/Event editor,
account/settings/startup/relay tests and 162 existing service-loading tests. The new
production graph check covers all 65,536 combinations of 16 service types:
381 scripts total, 15 foundation, 304 common, plus the selected optional scripts.
These are mocked/in-process checks, not browser or live subscription evidence.

User checks: https://localhost:51888/tests/calendar-enablement.browser.html?v=2026-12-07.24
Expected **PASS: 22 checks**. This fixture uses production policy/filter/controller/
transport with mocked HTTP, session and rendering. In normal local CList, confirm
Calendar and Event editor open; disable Calendar in Options and confirm it disappears
from New Account and any subscription sources while local events remain; re-enable
and confirm choices return. If a subscription is configured, explicitly refresh it
and report that live read separately. No publication or account deletion is required.

S09f7 awaits those user results. Next after confirmation: S09f8 Collab account setup
boundary, retaining independent local documents and shared-link/editor entry points.

## Web relay removal confirmed (2026-12-07)

User reported retained relay fixture **PASS:34 checks** and confirmed the Web relay
switch is gone from local CList Options. Removal is complete within259 focused Node
tests and these separate user reports. Endpoint-scoped cache/capture fixes and normal
account/service controls remain. Additional proxy servers besides Proxyp are planned
in docs/roadmap.md; no new provider implementation or routing change is inferred.
Next selective-loading item: S09f7 Calendar local/account boundary.

## Web relay switch removed; additional proxy providers planned (2026-12-07)

User requested removal of the Web relay switch and a roadmap note for additional
proxy servers besides Proxyp. Removed the separate capability model/controller
branches, guest visit policy/button, request guards and obsolete capability fixtures.
Existing account/service controls and their original ownership guards remain.
Old disabledCapabilities data is preserved as an opaque extension and ignored;
previously disabling web-relay cannot keep requests blocked. No user-record rewrite.
Retained endpoint-scoped key caching, captured destination/header/issuer checks,
Services placement and accepted-write receipts. No provider routing change.

**259 focused Node tests pass** across retained relay cache/consumers, service policy/
settings/lifecycle, accounts, Options/transfer, Calendar, collections, Etherpad, Find,
startup and feature groups. The former64-check capability fixture is withdrawn;
its reported PASS is historical, not validation of a current control.

[Run retained relay checks](https://localhost:51888/tests/proxy-relay.browser.html?v=2026-12-07.23)
now expects **PASS:34 checks**, including an old saved relay-off flag being ignored.
In updated local CList, reload Options and confirm Web relay is absent, ordinary
service-type controls remain, and normal reading/editing still work. No actual
proxy operation or settings write is required. No agent-run browser checks.

Future support for additional proxy servers is in the roadmap; it is not implemented.


## S09f6a complete - user confirmed 2026-12-07

User reported **PASS:32 checks** and that all CList functions are working. The
captured relay/cache increment is complete within150 focused Node tests and those
separate user reports. No specific live relay import or feed request is inferred.
No Proxyp toggle or relay-selection policy was added. Next planned item: concrete
S09f6b relay-capability policy design, coordinated with S10; provider selection
remains separate from stored Proxyp account recognition.

## S09f6a captured relay/cache fix - user validation pending, 2026-12-07

**150 focused Node tests pass** across relay cache/consumers, Calendar subscriptions/
sessions, collection import/browser/publication, Etherpad connection/documents,
account/settings and manifest/startup. No service toggle/default behavior changed.
Manifest381/foundation15/common306 counts unchanged; collections now explicitly
requires oauth-shared for its original-issuer guard.

[Run relay checks](https://localhost:51888/tests/proxy-relay.browser.html?v=2026-12-07.21).
Expected **PASS:32 checks**. Production public-key helper, Calendar subscription path,
From URL loader and issuer captures, with mocked HTTP/cookies/editor handoff. Covers
normalized endpoint coalescing, independent/out-of-order completions, default changes,
fresh returned headers, disabled/missing/null/HTTP/network no-key fallback without
retry, invalid endpoints, Bearer/public-header compatibility and stopped requests
following relay/session changes. No agent-run browser or live relay/feed request.

Focused rerun:
`node --test tests/proxy-relay.test.cjs tests/calendar-subscriptions.test.cjs tests/calendar-session.test.cjs tests/collection-import.test.cjs tests/collection-browser.test.cjs tests/collection-publishing.test.cjs tests/etherpad-connection.test.cjs tests/etherpad-document.test.cjs tests/account-state.test.cjs tests/service-settings.test.cjs tests/feature-groups.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/startup-assets.test.cjs`

Normal local CList: confirm startup, reading/editing, Load -> From URL form and
Calendar controls still open normally. No relay setting changes, URL import, account
save, publication or live feed test is required. Existing user-directed URL/Calendar
reads may be checked separately if desired. Report fixture and normal-app evidence
separately. S09f6a remains user-pending; no Proxyp service toggle was added.


## S09f6 proxy audit complete (2026-12-07)

Documentation-only dependency/policy audit: saved Proxyp accounts currently do not
select transport; default and fixed relays serve accountless features. No toggle or
module omission added. A mocked production-code probe confirms the public-key cache
is not scoped to changed default relay URLs and OASIS retains its fixed endpoint.
46 existing focused Node tests pass (Calendar subscriptions, collection import,
Etherpad connection/document). No agent browser, live proxy or write tests.
See [proxy audit](../docs/ai/proxy-service-audit.md) for evidence and children. Next safe
increment: S09f6a endpoint-scoped cache/captured header preparation. Broader relay
capability policy and configured provider selection remain design work with S10.

## CListBin complete; Options report resolved by environment (2026-12-07)

User clarified the missing Services list was observed on the older public
clist.mooc.ca deployment, not the updated local app. User subsequently confirmed
local CList tests pass. Combined with the separately reported **PASS:30 checks**,
S09f5d is complete within recorded scope. No local missing-list defect or cache
failure is established; the earlier cache explanation was a possibility, not a
confirmed diagnosis. No public deployment, commit or push occurred.

During investigation, moved the Services section above account migration and
refreshed cache versions consistently after the catalogue module relocation.
**98 focused Node tests pass** across Options/settings/CListBin/post-login/
collection/local-entry publishing and feature groups. The real Options regression
checks all15 service controls and section ordering. The updated standalone Options
fixture expects28 checks, but no user-run result for that fixture is inferred.
No live CListBin writes or catalogue changes were required. Next: S09f6 proxy audit.

## CListBin fixture pass; normal Options issue unresolved (2026-12-07)

User reported **PASS:30 checks**, but normal Options no longer shows the service
enable/disable list. S09f5d remains normal-app-pending. No fix or root cause claimed.
23 focused personal-options/settings Node tests pass; an additional current-code
Options mount probe renders the Services section and all15 audited controls (policy
unavailable in that isolated fixture, with Read services recovery). This does not
reproduce or disprove the user's normal-browser failure. Requested whether Services
heading, error text or neither appears; further diagnosis awaits that evidence.

## S09f5d CListBin integration - user validation pending, 2026-12-07

0x0 S09f5c is complete: user reported **PASS:27 checks**, normal CList checks and
authorized proceeding. No real upload inferred.

**715 focused Node tests passed** across CListBin and prior services, page/collection/
local-entry publishing, My Pages, default post-login setup and shared startup/account/
settings/editor paths. After final catalogue relocation/dependency declaration, **53
focused Node tests pass** (CListBin enablement, collection publishing, feature groups).
All32768 fifteen-service profiles preserve order:381 total scripts,15 foundation,
306 common plus9/5/9/3/6/10/13/8/2/2/4/1/1/1/1 for Mastodon/Bluesky/Discord/Blogger/
WordPress/Dropbox/LOCALRSS/Etherpad/gRSShopper/Hypothesis/AI/JSONBin/Gist/0x0/CListBin.

[Run CListBin checks](https://localhost:51888/tests/clistbin-enablement.browser.html?v=2026-12-07.19).
Expected **PASS:30 checks**. Production shared loading/settings/policy, raw adapter,
page/collection workflows, default setup descriptor and catalogue sequence; delivery,
KV/crypto, HTTP and effects mocked. Covers one switch, retained accounts, disabled
create/update/delete, accepted results, original captures across preparation,
metadata-only deletion recovery, default descriptor without adapter code, original
endpoint/session headers and partial catalogue receipts. Separate Node local-entry
controller test checks expiry during content reads. No agent browser, live CListBin
writes, new login/registration, remote catalogue changes or deletion evidence.

Focused subset rerun:
`node --test tests/clistbin-enablement.test.cjs tests/collection-publishing.test.cjs tests/collection-entry-publishing.test.cjs tests/web-page-publishing.test.cjs tests/post-login.test.cjs tests/my-pages.test.cjs tests/feature-groups.test.cjs`

Normal CList: toggle CListBin off/on in Options -> Services. Confirm New Account
and configured collection publication destinations follow the flag; existing accounts
and My Pages listings remain accessible. Confirm normal reading/editing. No login,
publication, To Web Page, overwrite or deletion is required. Report fixture and
normal-app results separately; S09f5d awaits user reports. Next: S09f6 proxy policy audit.


## S09f5c 0x0 integration - user validation pending, 2026-12-07

Gist S09f5b is complete: user reported **PASS:30 checks**, normal CList behavior
and authorized proceeding. No live Gist writes inferred.

**702 focused Node tests pass** across0x0/Gist/JSONBin, page/collection publishing,
My Pages and earlier services/account/settings/editor/startup. All16384 fourteen-
service production profiles preserve order:381 total scripts,15 foundation,307 common
plus9/5/9/3/6/10/13/8/2/2/4/1/1/1 for Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/
LOCALRSS/Etherpad/gRSShopper/Hypothesis/AI/JSONBin/Gist/0x0. Real one-file late registration
adds schema/adapter without network. CListBin remains eager pending its separate pass.

[Run 0x0 checks](https://localhost:51888/tests/zero-bin-enablement.browser.html?v=2026-12-07.18).
Expected **PASS:27 checks**. Production shared loading/settings/policy,0x0 adapter,
collection/page workflows and My Pages delete handling; script delivery, KV/crypto,
HTTP and effects mocked. Native Blob/FormData exercised in Node and browser fixture.
Covers one switch, retained records, blocked operations, accepted upload URL, multipart
filename/MIME/content and anonymous headers, original captures across preparation,
metadata failure and unsupported deletion preserving saved-page metadata.0x0 has no
update/delete support; those errors now carry definite:true to avoid uncertain-write
classification. No agent browser or live0x0 upload/deletion/publication evidence.

Focused subset rerun:
`node --test tests/zero-bin-enablement.test.cjs tests/gist-enablement.test.cjs tests/jsonbin-enablement.test.cjs tests/collection-publishing.test.cjs tests/web-page-publishing.test.cjs tests/my-pages.test.cjs tests/service-settings.test.cjs`

Normal CList: toggle0x0 off/on in Options -> Services. Confirm New Account and,
if configured, collection publication destinations follow the flag; existing account
forms stay accessible. Confirm normal reader/editor and My Pages listings. No upload,
publication, update or deletion needed. Report fixture and normal-app results
separately; S09f5c awaits those reports. Next child: CListBin (S09f5d).


## S09f5b Gist integration - user validation pending, 2026-12-07

JSONBin S09f5a is complete: user reported **PASS:24 checks**, normal CList checks
passed and authorized the next service. No live JSONBin writes inferred.

**691 focused Node tests pass** across Gist/JSONBin enablement, page/collection
publishing, My Pages and prior service/startup/account/settings/editor paths.
All8192 thirteen-service production profiles preserve order:381 total scripts,
15 foundation,308 common plus9/5/9/3/6/10/13/8/2/2/4/1/1 for Mastodon/Bluesky/Discord/
Blogger/WordPress/Dropbox/LOCALRSS/Etherpad/gRSShopper/Hypothesis/AI/JSONBin/Gist.
Real one-file late Gist registration adds schema and create/update/delete without HTTP.

[Run Gist checks](https://localhost:51888/tests/gist-enablement.browser.html?v=2026-12-07.17).
Expected **PASS:30 checks**. Production shared loading/settings/policy, Gist adapter,
collection/page workflows and My Pages metadata recovery; delivery, KV/crypto, HTTP
and effects mocked. Covers single switch, retained records, disabled operations,
accepted create/update/delete receipts, original target expiry across preparation,
metadata-only delete recovery, GET-to-PATCH expiry, captured credentials/filename,
raw URL and HTML URL fallback, and unchanged public visibility. No agent browser,
real GitHub authentication, Gist creation/update/delete or live metadata writes.

Focused subset rerun:
`node --test tests/gist-enablement.test.cjs tests/jsonbin-enablement.test.cjs tests/collection-publishing.test.cjs tests/web-page-publishing.test.cjs tests/my-pages.test.cjs tests/service-settings.test.cjs`

Normal CList: toggle Gist off/on in Options -> Services. Confirm New Account and,
if configured, collection publication destinations follow the flag; existing account
forms remain accessible. Confirm normal reader/editor and My Pages listing behavior.
No publication, update or deletion required. Report fixture and normal-app results
separately; S09f5b awaits user reports. Next separate child:0x0 (S09f5c).


## S09f5a JSONBin integration - user validation pending, 2026-12-07

AI S09f4 is complete within591 focused Node tests and the user's **PASS:28 checks**
and confirmed normal CList behavior. No live AI processing is inferred.

**679 focused Node tests pass** across JSONBin enablement, collection/page publishing,
My Pages, local-entry publishing, prior service integrations and shared startup/
account/settings/editor paths. All4096 twelve-service production profiles preserve
order:381 total scripts,15 foundation,309 common plus9/5/9/3/6/10/13/8/2/2/4/1 for
Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/LOCALRSS/Etherpad/gRSShopper/Hypothesis/AI/JSONBin.

[Run JSONBin checks](https://localhost:51888/tests/jsonbin-enablement.browser.html?v=2026-12-07.16).
Expected **PASS:24 checks**. Production shared loading/settings/policy, JSONBin raw
adapter, collection/page workflows and My Pages metadata recovery, with mocked
script delivery, KV/crypto, HTTP and effects. Covers one switch, retained records,
disabled create/update/delete, accepted write receipts, original captures across
collection flatten/page preparation, metadata failure and metadata-only delete
recovery. Additional Node controller regression proves definite pre-dispatch expiry
does not set the uncertain-delete lock. Real one-file late registration is network-free.
No agent browser or live JSONBin create/update/delete; existing public saved-page
URL reads remain independent of credentialed JSONBin API operations.

Focused subset rerun:
`node --test tests/jsonbin-enablement.test.cjs tests/collection-publishing.test.cjs tests/web-page-workflow.test.cjs tests/web-page-publishing.test.cjs tests/my-pages.test.cjs tests/service-settings.test.cjs`

Normal CList: toggle JSONBin off/on under Options -> Services. Confirm New Account
and, if configured, collection publication destination choices follow the flag;
existing account forms remain accessible. Confirm ordinary editor/reader and My Pages
listing behavior. No publication, overwrite or deletion is required. Report fixture
and normal-app results separately; S09f5a awaits user reports. Gist follows separately.


## AI fixture result - user reported 2026-12-07

User reported **PASS:28 checks** for the AI enablement browser fixture. This is
separate from591 focused Node tests. Normal CList AI off/on, New Account/Generate
template availability and ordinary reader/editor checks have not yet been reported.
S09f4 remains normal-app-pending; no live AI requests or costs are inferred.

## S09f4 AI integration - user validation pending, 2026-12-07

Hypothesis S09f3 is complete: user reported **PASS:38 checks** and confirmed normal
CList behavior. No real annotation publication is inferred.

**591 focused Node tests pass** across AI enablement/templates/summary/translation,
session/account/settings, previous services and startup/editor/read paths. All2048
eleven-service production profiles preserve order:381 total scripts,15 foundation,
310 common plus9/5/9/3/6/10/13/8/2/2/4 for Mastodon/Bluesky/Discord/Blogger/WordPress/
Dropbox/LOCALRSS/Etherpad/gRSShopper/Hypothesis/AI.

[Run AI checks](https://localhost:51888/tests/ai-enablement.browser.html?v=2026-12-07.15).
Expected **PASS:28 checks**. Real shared policy/loading/account/settings, template
entry/request continuation, summary request and translation workflow/controller;
delivery, accounts, KV/crypto, HTTP and UI effects are mocked. Checks cover one
switch, retained records, permission filtering, disabled direct requests, stale
code waits, stopped continuation/detection sequences, expired output and explicit
non-AI permission accounts. Real common entry plus four-file template runtime late
registration is network-free. No agent browser or live AI request/cost/disclosure.

Focused subset rerun:
`node --test tests/ai-enablement.test.cjs tests/chatgpt-requests.test.cjs tests/template-form.test.cjs tests/summarize.test.cjs tests/translate.test.cjs tests/service-settings.test.cjs`

Normal CList: disable/re-enable AI under Options -> Services. Confirm New Account
and Generate template choices follow the setting when an AI account is configured,
and existing accounts stay manageable. Confirm normal reader/editor functions.
Summary/translation controls remain shared reader tools; their request paths are
blocked by AI disable. Their separate permissions/preferences remain unchanged.
No template generation, summary or translation request is needed. Report fixture
and normal-app results separately; S09f4 awaits those reports.


## S09f3 Hypothesis integration - user validation pending, 2026-12-07

**541 focused Node tests pass** across Hypothesis enablement, annotation reads/
publishing/Send, account hooks/settings, preceding service integrations, editor
controls and startup/loading. All1024 ten-service production profiles preserve order:
381 total scripts,15 foundation,314 common plus9/5/9/3/6/10/13/8/2/2 for
Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/LOCALRSS/Etherpad/gRSShopper/Hypothesis.
Real two-file late registration adds schema, validation hook, read APIs and publisher
without service requests. Historical service matrices keep Hypothesis configured
when isolating earlier groups.

[Run Hypothesis checks](https://localhost:51888/tests/hypothesis-enablement.browser.html?v=2026-12-07.14).
Expected **PASS:38 checks**. Production startup/settings/policy, profile validation,
DID/user discovery, fetch/feed/count functions, shared annotation loading/filtering
and convergent publication are exercised with mocked delivery, KV/crypto and HTTP.
Covers disabled direct boundaries, original credentials across waits, stale profile/
follow/DID/search responses, discovered accountless reads, independent native sources,
private publication permissions and accepted target receipts with later writes stopped.
No agent-run browser, live Hypothesis profile/search/publication or real identity-host
request is inferred. Shared native/identity discovery remains independent; dispatched
requests are not cancelled.

Focused rerun command (a subset of the541-test validation):
`node --test tests/hypothesis-enablement.test.cjs tests/annotation-reader.test.cjs tests/annotation-publishing.test.cjs tests/account-state.test.cjs tests/service-settings.test.cjs`

Normal CList: toggle Hypothesis off/on under Options -> Services. Confirm New Account,
Post and Annotation Send choices follow the flag, existing accounts remain inspectable,
and native annotations remain available. If configured or discovered through follows,
confirm annotation reading works after enabling. Hypothesis uses the annotation paths,
not a separate ordinary Read account button. No account save, token change or annotation
publication is required. Report fixture and normal-app results separately; S09f3 pending.


## gRSShopper completion - user confirmed 2026-12-07

User reported **PASS:27 checks** and confirmed normal CList behavior. S09f2 is
complete within521 focused Node tests and those separate user reports. No live
publication, image upload or real TinyMCE synchronization coverage is inferred.
Next planned service: S09f3 Hypothesis.

## S09f2 gRSShopper integration - user validation pending, 2026-12-07

**521 focused Node tests pass** across gRSShopper enablement/editor, annotation
workflow/Send, shared uploader panes, prior services, account/settings/lifecycle,
editor switching and startup/loading. All512 nine-service production profiles
preserve order:381 scripts,15 foundation,316 common plus9/5/9/3/6/10/13/8/2 for
Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/LOCALRSS/Etherpad/gRSShopper.
The real two-file group registers schema/publisher/uploader/editor without network.

[Run gRSShopper checks](https://localhost:51888/tests/grsshopper-enablement.browser.html?v=2026-12-07.13).
Expected **PASS:27 checks**. Real startup/account/settings/policy, raw post/upload
transport, convergent annotation workflow and shared upload controller; script
delivery, KV/crypto, HTTP and UI/editor effects mocked. Checks include duplicate
loading, one switch, retained records, disabled direct APIs/mounts, interrupted file
preparation, caller expiry, accepted results, later-target suppression and retired
upload controls. Separate Node editor tests use actual pane controllers with mock
TinyMCE/DOM to verify retained accepted receipts and stopped queued upload effects.
No agent-run browser, live gRSShopper API, publication, image upload or real TinyMCE.

Normal CList: toggle gRSShopper off/on under Options -> Services. Confirm New Account,
Post and its editor choice follow the flag; existing accounts remain editable.
If configured with write permission, confirm the editor opens after enabling and its
Write/Edit/Upload/Publish panes remain available. No Publish or upload is required.
Report fixture and normal-app results separately; S09f2 awaits those user reports.


## Etherpad completion - user confirmed 2026-12-07

User reported **PASS:35 checks** and confirmed normal CList now works, including
single Services control, account editor filtering and automatic list refresh.
S09f1 is complete within the recorded443-test integration run,114 focused correction
tests and user reports. No live pad creation/import/append or iframe synchronization
coverage is inferred. Next planned service: S09f2 gRSShopper.

## Automatic editor-choice refresh (2026-12-07)

User reported **PASS:34 checks** and correct filtering after manually reloading the
editor list. Shared service-setting completion now refreshes an existing editor
choice list automatically through `populateEditorList`. The view reports whether
its surface contains choices or a transfer prompt; refresh preserves transfer
controls and does not open a closed pane. Hidden cached choice lists also update.
**114 focused Node tests pass**, including settings-driven picker refresh and the
real view's transfer-preservation contract. The shared fixture now expects
**PASS:35 checks** at
[Etherpad checks](https://localhost:51888/tests/etherpad-enablement.browser.html?v=2026-12-07.12).
Reload CList once for updated scripts; disabling/re-enabling Etherpad should then
update the existing editor choices without manually reloading that list.
User confirmation remains pending; no agent browser or live pad writes.

## Etherpad editor-choice correction (2026-12-07)

User confirmed31 fixture checks and a single Services button, then reported disabled
Etherpad still appearing in account editor choices. Normal-app validation remains
pending. `_populateAccountEditors` now reuses `availableServiceAccounts`; captured
editor readiness also carries the shared service-use guard. Account records stay
editable, stale picker/mount intents cannot revive after disable/re-enable, and
account-free guest entries retain their existing behavior.
**113 focused Node tests pass**, including real editor-picker policy integration.
[Updated Etherpad fixture](https://localhost:51888/tests/etherpad-enablement.browser.html?v=2026-12-07.11)
now expects **PASS:34 checks**. Reload CList, disable Etherpad and reopen the editor
picker: its configured account must be absent. Re-enable and confirm it returns.
No browser checks were run by the agent; no remote content writes required.

## Etherpad duplicate-control correction (2026-12-07)

User reported **PASS:31 checks**, then identified duplicate Etherpad Services
buttons. Normal-app acceptance remains pending this correction. Removed the repeated
Etherpad entry from the shared audited type list; added a uniqueness invariant and
strengthened the same browser assertion to require exactly one Etherpad button.
**59 focused Node tests pass** (policy/settings/Etherpad enablement/connection/document).
Reload and rerun [31 Etherpad checks](https://localhost:51888/tests/etherpad-enablement.browser.html?v=2026-12-07.10),
then confirm exactly one Etherpad Services control and its off/on behavior.
No service writes or agent-run browser evidence. Cache version for the policy module
and fixture helper updated; no persisted preference changes or duplicate repair needed.

## S09f1 Etherpad integration - user validation pending, 2026-12-07

**443 focused Node tests pass** across Etherpad enablement/connection/documents,
editor readiness/switching/sharing, chat-link handling, account/settings and prior
service/startup/loading suites. All256 eight-service profile/order combinations
pass:381 total scripts,15 foundation,318 common plus9/5/9/3/6/10/13/8 for
Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/LOCALRSS/Etherpad.

[Run Etherpad integration checks](https://localhost:51888/tests/etherpad-enablement.browser.html?v=2026-12-07.9).
Expected **PASS:31 checks**. Production shared loader/settings/policy, account and
guest transport, entry readiness, connection controller and creation workflow are
exercised with mocked script delivery, KV/crypto, HTTP, UI surfaces and editor effects.
The fixture checks account omission/duplicates, encrypted toggles, definite blocked
requests, guest reads and mount, stale load/session/link intent, expired pad listing,
non-reviving connections and retained accepted Create receipts without welcome replay.
No agent-run browser, real iframe, relay, pad creation/import or live synchronization.

Normal CList: toggle Etherpad off/on under Options -> Services. If configured,
confirm its New Account/editor account choices follow the setting, its existing
account remains editable, and the editor opens after enabling. Confirm normal text
editing still works. If you have an existing guest/shared pad link, confirm opening
it while account access is disabled still works; this is a separate guest access
path. No pad creation, append, import or sharing write is required.
Report fixture and normal-app results separately; S09f1 remains user-pending.


## LocalRSS completion and remaining-service audit (2026-12-07)

User reported LocalRSS fixture **PASS:39 checks** and normal CList pass, alongside
382 focused Node tests. S09e is complete within that evidence. No live import,
database creation or backend/Python coverage is inferred.
S09f documentation-only dependency audit resolves the real380-script manifest
(15 foundation,325 common); see the [child map](../docs/ai/selective-loading-plan.md#s09f-remaining-service-dependency-audit-2026-12-07).
Runtime children remain pending; no additional browser fixture for the audit.

## S09e LocalRSS integration - user validation pending, 2026-12-07

Dropbox S09d is complete within the user's reported **PASS: 40 checks** and normal
CList pass. No separate live authorization or file-operation evidence is inferred.

LocalRSS: **382 focused Node tests pass** across enablement, reader/options,
collection/public-feed paths, account/settings/lifecycle/dispatch, prior service
integrations and startup/loading. All128 seven-service production profiles preserve
order:380 scripts/foundation15,325 common plus9/5/9/3/6/10/13 for
Mastodon/Bluesky/Discord/Blogger/WordPress/Dropbox/LOCALRSS.

[Run LocalRSS integration checks](https://localhost:51888/tests/localrss-enablement.browser.html?v=2026-12-07.8).
Expected **PASS: 39 checks**. Production loading/settings/service guards and LocalRSS
transport/workflows are exercised with mocked delivery, KV, crypto, HTTP and editor
effects. Node uses a minimal OPML parser double; browser uses native DOMParser.
Covers disabled direct requests, local-first resolution, expired rows/options/imports,
accepted import/membership receipts and independent PublicFeed access. No agent-run
browser, backend/Python changes, performance measurement or real service writes.

Normal CList: toggle LOCALRSS off/on in Options -> Services. Confirm Read, New Account
and personal collection choices follow the flag; existing accounts remain editable.
After enabling, confirm the reader opens. Public/guest feeds should remain available.
No import, new database, feed edit or Mark all as read is required. Report fixture and
normal-app results separately; S09e remains pending those reports.


## S09d Dropbox full integration - user validation pending, 2026-12-07

369 focused Node tests pass across Dropbox enablement/save/picker/views/setup,
WordPress/Blogger/Discord integration and affected setup, shared OAuth/account/
reauthorization, account readiness/reconciliation, Save/Load controllers, service
settings/lifecycle/dispatch/preferences/restoration, feature groups, loading and
startup foundation/core/assets. No agent-run browser or real Dropbox operations.

[Run Dropbox integration checks](https://localhost:51888/tests/dropbox-enablement.browser.html?v=2026-12-07.7).
Expected **PASS: 40 checks**. Production shared startup/settings/callback scheduling,
typed account lookup, Dropbox session/refresh/API and save/picker workflows. Delivery,
KV, crypto, sessions, transport and choice effects mocked. Covers configured/duplicate
loading, Save/Load availability and retained accounts, all direct APIs blocked while
disabled, setup/session expiry, refresh interruption, single explicit401 refresh,
folder continuation/overwrite expiry, accepted upload receipts, late callback handler
loading, idle-list updates and preservation of active/completed service forms. Node
separately checks common callback autostart with no provider registration and all64
six-service production profile/order combinations plus real ten-file registration.

Normal CList: toggle Dropbox off/on under Options -> Services. Confirm New Account
and, if configured, Save/Load availability follow the flag; its existing account stays
editable. Normal editor/account functions should work. No upload/download, token
refresh, authorization or account creation required. Report fixture and normal-app
results separately; Dropbox completion awaits those reports.

## WordPress completion - user confirmed 2026-12-07

User reported WordPress fixture **PASS: 38 checks** and that it passes CList tests.
S09c is complete within 291 focused Node tests and those user reports. No separate
real authorization, media upload or publication result is inferred. Dropbox follows.

## S09c WordPress full integration - complete within recorded scope, 2026-12-07

291 focused Node tests pass across WordPress enablement/auth/setup, shared OAuth
callback/account/readiness/reauthorization, account forms/flows, other affected setup
suites, Blogger/Discord integration, shared service settings/lifecycle/dispatch/
preferences/restoration, feature groups, social loading and startup foundation/core/
assets. No agent-run browser, live WordPress auth, credential writes, media or posts.

[Run WordPress integration checks](https://localhost:51888/tests/wordpress-enablement.browser.html?v=2026-12-07.6).
Expected **PASS: 38 checks**. Production core loading/settings/guards, WordPress
application-password authorization, callback pickup, mounted setup and post/media
requests. Script delivery, KV, crypto, sessions, navigation and HTTP are mocked.
Node uses a small HTML parser double; the user browser fixture uses native DOMParser.
Coverage: configured/duplicate/mixed/guest profiles, shared switch/action filtering,
blocked direct API/auth entry, hash/setup lifetime expiry, disabled and late-handler
callbacks, accepted post URLs, stopped later uploads/posts with retained media
receipts, image deduplication and prepared HTML. Node separately verifies all32
five-service production profile/order combinations and six-file late registration.

Normal CList: toggle WordPress off/on under Options -> Services. Confirm New Account
and Post choices follow the flag, and an existing WordPress account remains editable
if configured. Confirm normal reader/editor/account functions. No authorization,
credential change, media upload or post is required. Report fixture and normal-app
results separately; WordPress completion awaits user verification.

## Blogger completion - user confirmed 2026-12-07

User reported Blogger fixture **PASS: 36 checks** and that it passes live CList
tests. S09b is complete within its 254 focused Node tests and these user reports.
No separate Google authorization or posting result is inferred. WordPress is next.

## S09b Blogger full integration - complete within recorded scope, 2026-12-07

254 focused Node tests pass across Blogger enablement/publishing/setup, account
flows and all existing service setup suites, Discord enablement/setup/loading,
Mastodon/Bluesky loading, account readiness/panel/state, shared service settings/
lifecycle/dispatch/preferences/restoration, feature groups, external libraries
and startup foundation/core/assets. No agent-run browser or real Google/API work.

[Run Blogger integration checks](https://localhost:51888/tests/blogger-enablement.browser.html?v=2026-12-07.5).
Expected **PASS: 36 checks**. Production loading/settings/guards, Blogger publication
and shared setup with script delivery, KV, crypto, sessions, Google library/popup/
callbacks and transport mocked. Covers configured/duplicate/mixed/guest loading,
first-account readiness, shared flags/action filtering, blocked direct entry points,
library-wait/token/error-callback expiry, accepted POST receipts, queued/pending
setup ownership, fresh setup and publishing recovery. Node separately checks all
16 four-service production profile/order combinations and real three-file late
registration with network forbidden. Mock Google is not a real popup/OAuth test.

Normal CList: toggle Blogger off/on under Options -> Services. Confirm New Account
and Post choices follow the flag and its existing account stays editable, if one
is configured. Ordinary reader/editor/account functions should still work. No new
Blogger account, Google authorization or real post is required. Report fixture and
normal-app results separately; full Blogger completion awaits those reports.

## Discord completion - user confirmed 2026-12-07

User reported enablement fixture **PASS: 20 checks** and that it passes live
CList tests. Discord loading and enable/disable integration (S09a1/S09a2) are
complete within 207 focused Node tests, the recorded fixtures and user-confirmed
normal/live CList checks. This does not infer separate posting, subscription or
channel-admin write tests. Next: S09b Blogger, implemented as one complete service
pass with focused tests and user validation before advancing. S09 remains active.

## S09a2 Discord enable/disable - complete within recorded scope, 2026-12-07

207 focused Node tests pass across Discord loading/enablement/setup/publishing,
other readers, account readiness/flows/panel, reader readiness/controller, shared
service settings/lifecycle/dispatch/preferences/restoration, feature groups,
Mastodon/Bluesky loading and startup foundation/core/assets. No agent-run browser,
real bridge request, post, subscription, channel administration or authorization.

[Run Discord enablement checks](https://localhost:51888/tests/discord-enablement.browser.html?v=2026-12-07.4).
Expected **PASS: 20 checks**. Production core settings/storage/cache/guards and
Discord publisher/reader/setup/admin boundaries, controllers and views; KV, crypto,
sessions, bridge transport and choice effects mocked. Covers shared save/re-enable,
retained accounts and filtered choices, blocked direct requests, captured publisher
expiry, accepted post/admin receipts, stale subscription preparation, fresh setup
reopening, expired admin actions/reads and fresh management recovery.

Normal app: in Options -> Services toggle Discord off/on. Confirm Read/New Account/
Post choices follow the flag, the existing Discord account stays editable, and its
reader opens after re-enabling. No posting, subscription or channel-admin changes
are required. Report fixture and normal-app checks separately. Discord completion
remains pending this user verification; no additional service is marked complete.

## S09a1 completion - user confirmed 2026-12-07

User reported Discord loading fixture **PASS: 28 checks** and confirmed the
Discord reader opens. S09a1 is complete within 203 focused Node tests, the mocked
browser fixture and this normal-reader evidence. No additional normal-app, live
write/subscription/admin or timing result is inferred. Next: S09a2 audit Discord
bridge dispatch/lifetimes and reuse the central enable/disable controller before
exposing its Services switch. S09 as a whole remains active.

## S09a1 Discord selective loading - complete within recorded scope, 2026-12-07

203 focused Node tests pass across Discord loading/setup/publishing/other readers,
account flows/panel/readiness/reconciliation, reader readiness/controller, service
settings/lifecycle/dispatch, preference restoration, feature groups, social loading
and startup foundation/core/assets. Actual late evaluation of all nine Discord
files registered schema, reader, publisher, setup flow and hooks with network
forbidden. No agent-run browser, real bridge, credential or write checks.

[Run Discord loading checks](https://localhost:51888/tests/discord-loading.browser.html?v=2026-12-07.3).
Expected **PASS: 28 checks**. Real shared planner/loader/startup/account/reader
controllers with delivery, service registration, KV, crypto, sessions and views
mocked. Covers no-account/configured/duplicate/mixed/guest profiles, discovery
failure, candidate reconciliation, first-account custom setup, captured reader,
load-once and isolated download retry. Node separately checks all eight production
Mastodon/Bluesky/Discord profiles and real nine-file registration without effects.

Normal app: reload and confirm ordinary accounts, reader/editor/Post choices work.
If Discord is configured, open its existing reader; otherwise confirm Discord stays
available under Add New Account without authorizing or creating an account. No
posting, subscription changes or bridge admin actions are required. Report results
separately. This adds account-driven loading only; a Discord Services toggle/full
direct-adapter disable audit remains S09a2. Imported disabled flags constrain the
shared loader, but complete Discord use enforcement is not claimed in this child.

## S08 completion - confirmed 2026-12-07

User reported lifecycle fixture **PASS: 32 checks** and confirmed the requested
normal CList checks: draft preservation through disable/re-enable, existing-account
editing, and disabled preference persistence after reload. S08d and S08 are complete
for the audited Mastodon/Bluesky milestone, alongside 258 focused Node tests and
earlier recorded user checks. Mocked transfer/crypto/session tests remain distinct
from the user's normal-app evidence; no live migration or social-write claim.
Next is S09: split expansion into stable service-specific children before choosing
and implementing the next service. No other integration is marked complete.

## S08d lifecycle and transfer checks - complete within recorded scope, 2026-12-07

258 focused Node tests pass across service lifecycle/settings, personal options,
account state/readiness/reconciliation/transfer, session lifecycle, preference
model/storage/restoration, reader readiness/controller, service dispatch, social
publishing/Bluesky account preparation, ordinary/collection publishing controllers/
workflows, feature groups, social loading and startup foundation/core/assets.
No agent-run browser, live storage, real crypto, OAuth or service writes.

[Run lifecycle and transfer checks](https://localhost:51888/tests/service-lifecycle.browser.html?v=2026-12-07.2).
Expected **PASS: 32 checks**. Production settings/cache, account export/import,
account restoration and startup with mocked transports, keys/crypto, sessions,
script delivery and choice rendering. Idle controls expire for token/store/epoch/
username/local-mode/adapter changes. Old pending writes cannot block a replacement
scope or repaint its policy; the original caller retains accepted receipts.
Uncertain recovery is not inherited by another scope. Portable bundles carry the
preference system record/unknown extensions, while existing destination metadata
is skipped under the unchanged add-only import contract. Startup omits disabled
code; explicit management loading does not enable it. Draft preservation here is
sentinel metadata/API evidence, not a real editor-mount integration test.

Normal app: keep a short draft open, disable/re-enable Mastodon or Bluesky through
Options, and confirm the draft remains, Read/New Account choices follow the flag,
and the existing account is still editable in Manage Accounts. For persistence,
save the draft first, disable the service, reload and confirm it stays disabled,
then re-enable it. No account migration, sign-out or social publication required.
Report fixture and normal-app results separately. S08d/S08 remain open until user
verification; other services remain outside this audited two-service milestone.

## Disabled New Account choices follow-up - 2026-12-07

User verification (2026-12-07): account picker fixture **PASS: 29 checks**.
User confirmed disabled Mastodon does not appear in New Account choices.
This closes the reported picker defect within the recorded scope. Existing-account
editing and type reappearance after re-enable are covered by mocked checks but
were not separately confirmed in this report. S08d remains outstanding.


User reported Services fixture **PASS: 42 checks**, working disable/re-enable,
and disabled accounts correctly omitted from Read. They found disabled types
still offered under Add New Account. The picker now filters service availability;
its captured selection also expires across readiness/disable/re-enable waits.
Manage Accounts still lists and opens existing disabled accounts for editing.

51 focused Node tests pass: account-readiness, account-panel, account-flows and
service-settings. No agent-run browser checks or live writes.
[Run account picker checks](https://localhost:51888/tests/account-readiness.browser.html?v=2026-12-07.1)
expects **PASS: 29 checks**, with startup/KV/crypto/session effects mocked.
Normal app: disable a configured service, confirm Add New Account omits its type
and its existing account remains manageable, then re-enable and confirm the type
returns. User checks pending; no broader S08d completion claim.

## S08c2 Services controls - user validation pending, 2026-12-06

217 focused Node tests pass across service-settings, personal-options, account-state,
service-preferences, preference-restoration, reader readiness/controller, service-dispatch,
social-publishing, Bluesky publishing-account, collection publishing/republishing,
publishing workflow/controller, account reconciliation, feature groups, Mastodon/Bluesky
loading, startup foundation/core and assets. No agent-run browser or live writes.

```powershell
node --test tests/service-settings.test.cjs tests/personal-options.test.cjs tests/account-state.test.cjs tests/service-preferences.test.cjs tests/preference-restoration.test.cjs tests/reader-readiness.test.cjs tests/reader-controller.test.cjs tests/service-dispatch.test.cjs tests/social-publishing.test.cjs tests/bluesky-publishing-account.test.cjs tests/collection-publishing.test.cjs tests/collection-republishing.test.cjs tests/publishing-workflow.test.cjs tests/publishing-controller.test.cjs tests/account-reconciliation.test.cjs tests/feature-groups.test.cjs tests/bluesky-loading.test.cjs tests/mastodon-loading.test.cjs tests/startup-foundation.test.cjs tests/app-startup-core.test.cjs tests/startup-assets.test.cjs
```

[Run Services settings checks](https://localhost:51888/tests/service-settings.browser.html?v=2026-12-06.13).
Expected **PASS: 42 checks**. Actual settings controller/view, scoped policy cache,
encrypted preference workflows and startup, with KV, crypto, sessions, script delivery
and choice rendering mocked. Covers Local/hosted scope, initial no-write display,
add/update, preserved extensions/accounts, code-load failure before enablement,
panel replacement/pending lock, accepted completion after navigation, refresh-only
retry, uncertain ciphertext verification/mismatch, stale cache reads, session/store
changes and malformed explicit-read failure. No real service/crypto/storage evidence.

Normal app: open Options -> Services and confirm Mastodon/Bluesky controls appear.
If configured, disable then re-enable one of these services; confirm Read/Post choices
follow the flag and Manage Accounts retains the account. Each click saves the flag
to this user's existing encrypted account store. No social post, OAuth or credential
change is required. Confirm normal reader/editor/account functions afterward.
Report fixture and normal-app results separately. Full lifecycle/portable-import/
session-store integration acceptance remains S08d, not implied by these mocks.

S08c1b completion: user reported **PASS: 51 checks** and normal CList works.

## S08c1b publishing and authorization guards - complete within recorded scope

211 focused Node tests pass (2026-12-06): service-dispatch, social-publishing,
Bluesky publishing-account, publishing workflow/controller, collection publishing/
republishing, OAuth callback/readiness/reauthorization/account, account reauthorization,
Mastodon/Bluesky readers/loading, Mastodon setup, reader readiness, preference
restoration, startup-assets and feature-groups. The scoped fixture evaluation was
also checked in Node. No agent-run browser, live network, crypto or service writes.

```powershell
node --test tests/service-dispatch.test.cjs tests/social-publishing.test.cjs tests/bluesky-publishing-account.test.cjs tests/publishing-workflow.test.cjs tests/publishing-controller.test.cjs tests/collection-publishing.test.cjs tests/collection-republishing.test.cjs tests/oauth-callback.test.cjs tests/oauth-readiness.test.cjs tests/oauth-reauthorization.test.cjs tests/account-reauthorization.test.cjs tests/oauth-account.test.cjs tests/mastodon-reader.test.cjs tests/bluesky-reader.test.cjs tests/mastodon-setup.test.cjs tests/reader-readiness.test.cjs tests/preference-restoration.test.cjs tests/startup-assets.test.cjs tests/feature-groups.test.cjs tests/mastodon-loading.test.cjs tests/bluesky-loading.test.cjs
```

[Run service dispatch checks](https://localhost:51888/tests/service-dispatch.browser.html?v=2026-12-06.12).
Expected **PASS: 51 checks**. The fixture evaluates production sources against a
private mock window and local transport/storage/session/navigation doubles. It
fetches source files only from this test origin. It never replaces browser-native
storage or location and never contacts external services. Covers blocked direct
requests, preparation/authentication waits, multi-request readers, ordinary and
collection destinations, OAuth start/callback lifetime and accepted POST receipts.
Older account-form OAuth fixtures explicitly inject ready startup policy; real
policy restoration/failure is covered separately, without enabled-default fallbacks.

Normal CList: reload and confirm account, reader and Post controls still open/work.
No live post, authorization, credential or preference changes are required. Report
fixture and normal-app results separately. Settings switches/save/recovery remain
S08c2. A separately opened OAuth callback page may already exchange a code; these
guards gate main-app pickup/account preparation, not remote revocation or cancellation.

S08c1a completion: user reported **PASS: 32 checks**, then confirmed all normal
CList functions are OK. Complete within its recorded Node and user-reported scope.

## S08c1a reader service guards - complete within recorded scope, 2026-12-06

163 focused Node tests pass across reader readiness/controller/row contexts/state,
preference restoration/model/storage, account state/reconciliation, startup foundation/
core/launcher/assets, feature groups, catalogue, session lifecycle and Mastodon/Bluesky
loading/readers. No agent-run browser or live-service checks.

[Run service-aware reader checks](https://localhost:51888/tests/reader-readiness.browser.html?v=2026-12-06.11).
Expected **PASS: 32 checks**. Real policy, account-read, startup and reader controllers;
KV, crypto, script delivery, sessions and views are mocked. Covers disabled dispatch
before code loading, retained accounts, permanent expiry across disable/re-enable,
new explicit selection, unavailable policy and unrelated-service independence.

Normal app: reload; confirm Manage Accounts and reader choices remain available,
and open an existing reader. No preference or credential changes are needed.
Report fixture and normal-app results separately. Publishing/authorization/direct
adapter guards remain S08c1b; live switches and save/recovery controls remain S08c2.
This checkpoint does not claim complete disabling, write cancellation or unloading.

## S08b preference restoration - complete within recorded scope, 2026-12-06

376 distinct focused Node tests pass across preference-restoration, service-preferences,
account state/panel/readiness/reconciliation/transfer/flows, OAuth account/readiness/
reauthorization, post-login, personal-options, session-lifecycle, startup-foundation,
app-startup/core, feature-groups, service-catalog, Mastodon loading/setup/reader,
Bluesky loading/reader/publishing-account, LocalRSS reader, reader readiness/controller,
editor readiness/switch and startup-assets. No browser or live persistence tests
were run by the agent. Direct account-loader fixtures now load the model/workflow
before account-state and declare the preference-key constant; do not hide missing
prerequisites with enabled-default fallbacks.

```powershell
node --test tests/preference-restoration.test.cjs tests/service-preferences.test.cjs tests/account-state.test.cjs tests/startup-foundation.test.cjs tests/app-startup-core.test.cjs tests/mastodon-loading.test.cjs tests/bluesky-loading.test.cjs
```

[Run preference restoration checks](https://localhost:51888/tests/preference-restoration.browser.html?v=2026-12-06.10)
using the actual launcher origin. Expected **PASS: 44 checks**. Real preference/account/
startup code runs with mocked KV, crypto, sessions, script delivery and views. Coverage:
one-list Local/hosted restoration; system-key separation even with account-like fields;
missing defaults; malformed/future/colliding/duplicate data; explicit read retry; cache
scope and mutable-session guards; superseded decryption; default/candidate policy;
explicit management loading; known preferences with unreadable accounts; failed refresh.
No real preference writes, full dispatch enforcement, crypto or live service evidence.

Normal app: reload with the usual session and confirm Manage Accounts plus reader/
editor choices and an existing reader still work. A separate guest check is useful
if available; no settings, account data or credentials need changing. Report fixture
and normal-app results separately. This restores loading policy only: live controls
and complete dispatch enforcement remain S08c/d. All disabled account records are
retained; explicit management may load their code without enabling them.

Two preference foundation scripts bring the manifest to 377 (foundation 15).
With known default-enabled metadata: neither social type 363, Mastodon only 372,
Bluesky only 368, both 377. Failed/unknown preference reads select common groups
only; they are never treated as an empty disabled list. Unknown accounts with known
preferences remain conservative while respecting known disabled flags. Older S06/7
profile counts and failed-read assertions are historical. No timing improvement claim.
User reported **PASS: 44 checks** and a successful normal CList test (2026-12-06).
S08b is complete within 376 focused Node tests and these reports. No live preference
write or full disable-enforcement evidence is claimed. Next: S08c controls/dispatch.


## S08a preference model/storage - complete within recorded scope, 2026-12-06

54 distinct focused Node tests pass across service-preferences, account-transfer,
account-state, service-catalog, startup-assets and app-startup. The model is also
run without browser globals. Actual existing bundle export/import operations preserve
and re-encrypt the preference body while retaining add-only destination conflicts;
the normal preference body is excluded by existing account-type recognition. No
browser or live-storage tests were run by the agent.

```powershell
node --test tests/service-preferences.test.cjs tests/account-transfer.test.cjs tests/account-state.test.cjs tests/service-catalog.test.cjs tests/startup-assets.test.cjs tests/app-startup.test.cjs
```

[Run preference model/storage checks](https://localhost:51888/tests/service-preferences.browser.html?v=2026-12-06.9)
using the actual launcher origin. Expected **PASS: 32 checks**. Real pure model and
workflow logic use mocked encryption, in-memory KV and session guards. Coverage:
missing/default behaviour, unknown types/extensions, bad/future versions, explicit
disable/re-enable writes, unchanged no-op, read/crypto failures, expiry at async
boundaries, captured key/writer identity, observed conflicts, accepted versus
uncertain/rejected receipts and read-only confirmation. No real storage is written.

This is S08a groundwork. The new scripts are not in the application manifest and
no controls or active disabling are added. Normal app loading remains S07; no new
normal-app disable test is requested yet. S08b restores preferences with discovery;
S08c/d must enforce and validate disabling before exposing it. A read/compare/write
preflight is not a remote atomic concurrency guarantee. User reported
**PASS: 32 checks** on 2026-12-06. S08a is complete within 54 focused Node tests
and this mocked browser fixture; no live persistence or disabling is claimed. See [service preferences](../docs/service-preferences.md).


## S07 Bluesky pilot - complete within recorded scope, 2026-12-06

281 distinct focused Node tests pass across Bluesky loading/reader/publishing-account,
Mastodon loading/reader/setup, feature-groups, startup-foundation, app-startup/core,
account state/panel/readiness/reconciliation, reader controller/readiness, editor
readiness/switch, OAuth readiness/account, post-login, personal-options, gRSShopper
editor and collection publishing. No browser or live-service tests were run by the agent.

```powershell
node --test tests/bluesky-loading.test.cjs tests/bluesky-reader.test.cjs tests/bluesky-publishing-account.test.cjs tests/mastodon-loading.test.cjs tests/feature-groups.test.cjs
```

[Run the Bluesky loading fixture](https://localhost:51888/tests/bluesky-loading.browser.html?v=2026-12-06.8)
using the actual launcher origin. Expected **PASS: 35 checks**. Actual startup/session/
selection, account form/data and reader controllers run with mocked script effects,
credentials, storage, service handlers and views. It checks social profile combinations,
guests/unknown discovery, load-once, first-account candidate/Add form, captured reader
credentials, cancelled requests, optional failure and explicit retry. Node also selects
the production manifest for every profile and evaluates the actual five Bluesky files
late without service effects. Separate existing publishing tests verify selected-account
authentication independent of reader globals. No real crypto/storage/service writes,
live authentication or browser script transport is established by this fixture.

Normal app: reload and confirm reader/editor/account choices work. With Bluesky
configured, open its reader and edit form without saving. Without Bluesky, open and
cancel Add Bluesky. Confirm Mastodon still works if configured; no account removal,
password entry, saving or publication is requested. Report unavailable paths separately.
Startup counts: neither social type 361; Mastodon only 370; Bluesky only 366; both or
unknown discovery 375. No-social source omission is 14 files/68,872 source bytes;
this is not measured transfer or startup-time improvement. The loading warning can
still appear because all other service groups remain eager. User reported
**PASS: 35 checks** and confirmed normal CList is OK (2026-12-06). S07 is complete
within 281 focused Node tests and those reports. No separate live-write, timing or
unreported alternate-account-path evidence is claimed. Next: S08 type preferences.


## S06 Mastodon pilot - complete within recorded scope, 2026-12-06

245 distinct focused Node tests pass across mastodon-loading, feature-groups,
app-startup/core, startup-foundation, account-reconciliation/readiness/panel/state,
service-catalog, OAuth readiness/callback/account/reauthorization, account
reauthorization, Mastodon setup/reader, reader readiness/controller, post-login,
personal-options, session-lifecycle and editor readiness/switch. No browser or
live-service checks were run by the agent. Older S05 entries describe historical
eager-all readiness; S06 changes the current null/default selection policy.

```powershell
node --test tests/mastodon-loading.test.cjs tests/feature-groups.test.cjs tests/startup-foundation.test.cjs tests/mastodon-reader.test.cjs tests/mastodon-setup.test.cjs
```

[Run the Mastodon loading fixture](https://localhost:51888/tests/mastodon-loading.browser.html?v=2026-12-06.7)
using the actual launcher origin. Expected **PASS: 25 checks**. Real startup/session/
loader, callback validation and account form/data boundaries run with mocked script
delivery, credentials, storage, registration effects and writes. It covers guest/
other-account omission, configured accounts, ordinary readiness, conservative
failure/corruption fallback, first-account Add/Save/callback/reconciliation, duplicate
requests and optional download retry. A separate Node check selects the production
manifest: exactly nine Mastodon files omitted, all other paths/order retained; actual
late evaluation of those nine files registers schema/reader/publisher/setup/callback
without service calls. Neither proves real browser transport or live OAuth/writes.

Normal app: reload, confirm startup and existing reader/editor/account choices work.
If a Mastodon account is configured, open its reader and edit form without saving.
If none is configured, open/cancel Add Mastodon without authorizing. A guest/private
window check is useful if available; do not delete accounts to manufacture a test.
Report unavailable paths separately. No publishing or real authorization is requested.
The manifest retains 375 files; known guest/non-Mastodon startup selects 366, while
configured Mastodon or unknown discovery selects all 375. Omitted source totals
35,988 bytes, not measured network transfer or startup-time savings. Other services
remain eager, so the five-second warning may still appear. User reported
**PASS: 25 checks** and confirmed normal CList Mastodon tests pass (2026-12-06).
S06 is complete within the 245 focused Node tests, mocked browser fixture and
reported normal-app Mastodon scope. No separate live authorization/write, network
measurement or unreported alternate-account/guest-path claim. Next: S07 Bluesky.


## S05e account reconciliation - complete within recorded scope, 2026-12-06

239 distinct focused Node tests pass: account-reconciliation, account-state/panel/
readiness/flows/transfer, oauth-account/readiness, post-login, personal-options,
Discord setup, LocalRSS reader, session-lifecycle, startup-foundation, app-startup/
core, reader-readiness and feature-groups. Browser/live-service checks were not
performed by the agent. The core startup fixture now loads the actual foundation
account helper after asserting identity does not need it; post-login fixtures load
the shared account-state prerequisite. Keep those dependencies explicit.

[Run the reconciliation fixture](https://localhost:51888/tests/account-reconciliation.browser.html?v=2026-12-06.6)
using the actual launcher origin. Expected **PASS: 24 checks**. Real reconciliation,
general account loading and OAuth/import/Discord controllers run with mocked
readiness, sessions/accounts, storage, writes and views. Coverage includes detached
snapshots, registration waits, session/adapter/registry changes, intervening installs,
current versus stale errors, partial installation errors, cache ownership/coalescing/
known-empty reuse and accepted-write refresh-only recovery. Node regressions also
cover already-stale panels, registry changes during Save/Delete, old auth epochs,
captured legacy store reads and startup snapshots superseded during runtime waits.
No real storage, imports, writes, OAuth or service connections are tested here.

Normal app: reload CList with the usual session; open Manage Accounts, an existing
reader and the editor choices. Confirm accounts/choices remain correct and existing
reader/editor functions work. No Save/Delete/import, store change or publication is
requested for this check. Report fixture and normal-app results separately. All
375 feature scripts remain eager; the startup delay warning may still appear.
S06 service selection follows validation of S05e; no performance saving is claimed.
User reported **PASS: 24 checks**, confirmed reader/editor choices are OK, and
subsequently confirmed Manage Accounts opens and displays correctly (2026-12-06).
S05e and the S05 preparation stage are complete within the recorded focused Node,
mocked browser and normal-app scope. No live-write or performance claim. Next: S06
Mastodon selective-loading pilot.


## S05d editor readiness - complete within recorded scope, 2026-12-06

132 distinct focused Node tests pass: editor-readiness, editor-switch,
editor-controls, editor-load-state, editor-references, editor-sharing,
editor-sharing-adapters, collection-opening, collab-mount, etherpad-document,
tags, external-libraries, reader-readiness and startup-foundation. Browser and
live editor/service checks have not been run by the agent.

[Run the editor readiness fixture](https://localhost:51888/tests/editor-readiness.browser.html?v=2026-12-06.5)
using the actual launcher origin. Expected **PASS: 28 checks**. Real editor state/
switch logic runs with mocked registration waits, handlers, session/accounts and
views. It covers late accountless choices/handlers, closed/expired pickers, detached
carried content, newer source edits, serialized/superseded requests, account/session
changes, mount-only initialization, explicit retry and library waits. Existing
editor-switch tests separately cover real view construction, transfer choices,
park/restore, draft storage/restore and dispatched-mount metadata behaviour. No
real editor library, file write, service connection or publishing is exercised.

Normal app: confirm editor choices appear, switch between two available local
editors with temporary text, and check the usual transfer choices preserve that
text. Preserve any existing work; do not publish or save for this check. If only
one editor is available, report the unavailable part. Keep normal-app and fixture
results separate. User reported **PASS: 28 checks** and confirmed editors work
and transfer text (2026-12-06). S05d is complete within 132 focused Node tests and
these reports. User also reported the existing five-second application-tools
recovery warning; this is retained as a startup-delay concern, not evidence of
failed editor checks or measured performance improvement. All groups remain eager.
Next: S05e account reconciliation.


## S05c OAuth readiness - complete within recorded scope, 2026-12-06

114 distinct focused Node tests pass: oauth-readiness, oauth-callback, oauth-account,
oauth-reauthorization, account-reauthorization, account-readiness, account-panel,
account-flows, account-state, app-startup, reader-readiness and startup-foundation.
No browser or live-service checks were run by the agent.

[Run the OAuth readiness fixture](https://localhost:51888/tests/oauth-readiness.browser.html?v=2026-12-06.4)
using the actual launcher origin. Expected **PASS: 29 checks**. Real callback
validation and account/form/reauthorization controllers run with mocked readiness,
storage, crypto, issuer fingerprints, service hooks and feedback. Coverage includes
late handlers, validation before loading, receipt/result/session/time changes during
loading, single consumption, coalesced pickup, explicit load retry, captured form
input, live hook lookup, stale forms and inline feedback. No token exchange, real
authorization, navigation, credential storage or publication occurs. Existing OAuth
account-save tests separately cover accepted/uncertain writes and refresh recovery.

Normal app: confirm Manage Accounts still opens an OAuth account's edit form and
shows its usual Re-authorize/manual-token controls, without starting authorization
or saving. If no suitable OAuth account exists, report that check unavailable.
Fixture and normal-app evidence remain separate; all groups still load eagerly.
User reported **PASS: 29 checks** and confirmed Re-authorize/manual-token
controls appear correctly (2026-12-06). S05c is complete within 114 focused Node
tests and these reports; no live authorization or account-write claim. Next: S05d
editor readiness.


## S05b account setup/form/Save readiness - complete within recorded scope, 2026-12-06

105 distinct focused Node tests pass across account-readiness, account-state,
account-panel, account-flows, account-reauthorization, oauth-account,
oauth-reauthorization, service-catalog, startup-foundation, reader-readiness and
feature-groups. Browser and live-service checks have not been run by the agent.

[Run the account readiness fixture](https://localhost:51888/tests/account-readiness.browser.html?v=2026-12-06.3)
using the actual launcher origin. Expected **PASS: 25 checks**. Real account
panel/form/data operations run with mocked script readiness, crypto, KV, service
hooks and feedback. Coverage includes delayed schemas/decorations/factories/hooks,
cancelled choices, replaced sessions/panels, newer input, duplicate Save locking,
visible current failures, stale-error suppression and explicit retries. Existing
account-panel tests separately cover accepted-write versus refresh failures.
This fixture does not exercise real storage/encryption, OAuth or service writes.

Normal app: open Manage Accounts, view an existing account's edit form without
saving, return to the list and inspect Add Account choices; open a setup/form and
cancel. Confirm forms/choices work and no unexpected errors appear. No real Save
or authorization is requested. Report this separately from the fixture result.
User reported **PASS: 25 checks** and confirmed the normal CList account checks
all work without error (2026-12-06). S05b is complete within the 105 focused Node
tests, mocked browser fixture and reported normal-app form scope. No live Save or
authorization evidence is claimed. All groups remain eager. Next: S05c OAuth
callback and reauthorization readiness.


## S05a guarded reader readiness - complete within recorded scope, 2026-12-06

159 distinct targeted Node tests pass: reader-readiness/controller, app-startup/core,
startup-foundation, feature-groups, session-lifecycle, startup-recovery/assets,
Mastodon reader, Bluesky reader and LocalRSS reader. No browser was operated.

[Run the reader readiness fixture](https://localhost:51888/tests/reader-readiness.browser.html?v=2026-12-06.2)
using the running launcher origin. Expected **PASS: 20 checks**. Real group/startup/
session/account/reader controllers run with mocked script delivery, storage, crypto,
views and service handlers. This checks delayed registration, load-once behaviour,
load failure/explicit retry, selection/session/account/navigation changes, missing
handlers and stale-error suppression. It does not test real script transport or
live services. Existing reader-controller cases retain standalone/legacy dispatch.

Normal app: reload, open an existing reader, use a feed button or Refresh, and
switch to another readable account if available. Confirm the selected account/feed
stays correct and choices remain available. Do not publish or change accounts for
this check. User reported fixture **PASS: 20 checks** and normal CList functions
OK on 2026-12-06. S05a is complete within focused Node, mocked browser fixture
and the reported normal-app scope. All groups remain eager; no startup savings
or live-write guarantee is claimed. Next: S05b account setup/form/hook readiness.


## S04 foundation/account readiness - complete within recorded scope, 2026-12-06

Run `node --test tests/startup-foundation.test.cjs` with the grouped-loader,
startup/core, recovery/session, startup-assets, account-state/panel, OAuth,
external-library and tag checks. Focused runs passed **129 distinct Node tests**;
the core bridge test was strengthened and rerun. No browser or live-service test
was run by the agent.

[Open the foundation fixture](https://localhost:51888/tests/startup-foundation.browser.html?v=2026-12-06.1)
(or use the actual running CList origin). Expected: **PASS: 36 checks**.
This uses real catalogue/account/group/startup/session logic with mocked script
delivery, storage, crypto, clocks and views. It checks hosted/Local discovery,
guests, key/read failures, download retries, expiry, logout and superseded restores;
it does not establish real service, encryption, storage or browser transport coverage.

User normal-app checks: reload CList with the usual saved session, confirm startup
completes, account/reader/editor choices remain available and an existing reader
opens. Check guest startup in a separate private window if available. Record Local
and hosted results separately; do not change accounts or publish for this check.
User reported **PASS: 36 checks** on 2026-12-06, followed by a normal-app
loading-tools warning. User subsequently confirmed startup finished after a delay.
User also confirmed account/reader/editor choices are available and an existing
reader opens. S04 is complete within this recorded scope. Guest-window and
separate Local/hosted comparisons were not reported. All 375 feature scripts
still load in order; no timing improvement or live-write guarantee is claimed.


## Feature dependency groups (S03)

Run:

```powershell
node --test tests/feature-groups.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/startup-assets.test.cjs tests/startup-recovery.test.cjs tests/session-lifecycle.test.cjs
```

The 40 focused tests and 95 affected account/OAuth/editor/tag/library regressions
pass (135 distinct tests, not the full suite). The shared cases test graph validation,
dependency order, concurrent load-once behaviour, private queue recovery after a
download failure and poisoning after evaluation/timeout. Node also verifies the
production eager-all order against the S01 snapshot plus the S02 catalogue, and
visible installer failure for malformed JSON/cycles after shell paint.

Browser URL:
[https://localhost:51888/tests/feature-groups.browser.html?v=2026-12-05.1](https://localhost:51888/tests/feature-groups.browser.html?v=2026-12-05.1)

Expected **PASS: 34 checks**: 31 shared assertions with delivery mocked plus three
checks using `fixtures/feature-group-a.js` / `feature-group-b.js` through the actual
DOM script loader. Use the actual launcher origin. User reported **PASS: 34 checks**
at `.1` on 2026-12-05, then confirmed normal startup and account/reader/editor
choices and opening an existing reader. S03 is complete within this recorded scope.
The fixture establishes no
service activation, real-account or arbitrary
subset correctness. Account-based selection/readiness changes remain later slices.

## Service catalogue recognition (S02)

Run:

```powershell
node --test tests/service-catalog.test.cjs tests/account-state.test.cjs tests/account-panel.test.cjs tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/session-lifecycle.test.cjs tests/startup-assets.test.cjs tests/oauth-account.test.cjs tests/oauth-callback.test.cjs tests/account-flows.test.cjs
```
The focused run passed 81 tests; additional affected consumers passed 624 tests,
with 17 overlapping catalogue/startup checks rechecked after final edits.
These are focused/dependency regressions, not a full-suite result.

`service-catalog.browser.html?v=2026-12-05.1` shares seven behavioural cases with
Node; expect **PASS: 19 checks**. It runs actual catalogue and account loader with
storage/crypto/session mocked. A separate Node check compares catalogue types to
actual schema producers. No UI dispatch, complete startup, real cryptography,
backend durability or live integration is established. User reported **PASS: 19 checks**
at `.1` on 2026-12-05, followed by PASS for the specified normal-app account/
Add/Edit/reader/editor checks. Live-service operations remain separate.

Start with [Testing CList](../docs/testing.md) for setup, running Node/browser
checks and reporting results. AI coding tools must also read
[Testing instructions](../docs/ai/testing.md). This catalogue retains the detailed
feature checks and acceptance IDs; the guides do not replace them.

Run commands from the repository root.

## Collection save separation

Run `node --test tests/collection-save-request.test.cjs tests/collection-save-controller.test.cjs tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs`.

Request/persistence/controller tests run without a document. They check detached
save inputs and results, registered feed savers, missing credentials, duplicate
invocations, explicit retry, newer draft edits, and collection switches during
a save. The editor fixture checks normal and feed saves through the existing
Save to CList control, visible failures, and protection of a newly opened view.
No live data is written.

## Public feed accounts

Run `node --test tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs`.
These mock network requests and account storage. They cover registration-only
subscriptions, personal collection copying, independent collections for two
users, feed additions/removals, saved-copy reading, export failures, and retry
after an account-save failure. They never change live feed collections.

In CList, open Accounts, edit a subscribed public collection, and select
**Edit Feed Collection**. The first edit copies its feeds into a user-owned LocalRSS
collection and opens it in the existing Collection editor. Use **Save → Save to
CList** to apply edits to the subscribed feeds. Entry order and descriptions
are preserved when reopening; the public collection is unchanged. This uses
LocalRSS's existing authenticated OPML and feed
membership APIs; local-only CList identities cannot authenticate to that service.

## Publishing selection

Open `tests/publish-selection.browser.html` through the local CList
server or desktop launcher. The page must report PASS.

It checks selection toggling, panel rebuilding, accessibility state,
DOM-independent publishing targets, removed accounts, write permissions,
and visible feedback for empty selection. Publishers are mocked.

## WordPress progress

Open `tests/slides-article-wordpress.browser.html` through the local
CList server or desktop launcher. The page must report PASS.

All network requests are mocked. This test never publishes a live post.

| ID | Behaviour |
|---|---|
| WP-P1 | Upload progress reports stage, completed count, and total; counts advance across distinct images |
| WP-P2 | Duplicate images upload once and do not inflate progress totals |
| WP-P3 | Post-creation progress follows successful uploads |
| WP-P4 | Publishing works without a progress callback |
| WP-P5 | The controller translates progress into visible messages |
| WP-P6 | An existing publisher accepts calls containing the optional fifth argument |
| WP-P7 | Failed uploads prevent post requests and post-creation progress |
| WP-P8 | Progress is removed after success or failure |

WP-P6 is covered by `publish-selection.browser.html`.
The remaining WP-P tests are covered by
`slides-article-wordpress.browser.html`.

The WordPress fixture also checks article conversion, image cropping,
media deduplication, URL rewriting, publication links, missing-link
feedback, upload errors, and preservation of editable slide data.

## Publisher error boundaries

All requests and publishers in these checks are mocked.

| ID | Behaviour |
|---|---|
| WP-E1 | Controller preserves the ID of an accepted post with no valid link |
| WP-E2 | WordPress rejects with useful error details |
| WP-E3 | The WordPress operation does not display an error modal |
| WP-E4 | Upload failure prevents post creation |
| WP-E5 | The controller displays one error modal per failed operation |
| WP-E6 | Failure feedback identifies the destination |
| WP-E7 | Known failures do not produce generic missing-link feedback |
| WP-E8 | Publish is enabled again after failure |
| WP-E9 | A failed destination is reported once |
| WP-E10 | Other selected destinations still run |
| WP-E11 | Button and progress cleanup survive destination failure |
| WP-E12 | The direct publishing controller reports rejection and returns null |

WP-E1 through WP-E8 are covered by
`slides-article-wordpress.browser.html`.

WP-E9 through WP-E12 are covered by
`publish-selection.browser.html`.

## Publication success feedback

Open `tests/publication-success.browser.html` through the local
CList server or desktop launcher. The page must report PASS.

| ID | Behaviour |
|---|---|
| PUB-S1 | Standard success feedback contains the destination and URL |
| PUB-S2 | Publication links retain href, new-tab behaviour, and noopener |
| PUB-S3 | Supplied text is not interpreted as HTML |
| PUB-S4 | Additional results preserve earlier feedback |
| PUB-S5 | Success wrapper uses the view-configured container |
| PUB-P1 | Progress uses the standard accessible feedback element |
| PUB-P2 | Progress updates reuse the existing element |
| PUB-P3 | The view formats post-creation progress |
| PUB-P4 | Progress cleanup is safe when repeated |
| PUB-E1 | Error feedback uses the view-configured container |
| PUB-E2 | Error text stays literal and one modal is requested |
| PUB-E3 | A missing results container does not prevent modal feedback |

The mocked WordPress browser test also checks the controller's use
of the real success renderer. No live publication is required.

## Publishing busy state

Covered by `publish-selection.browser.html`, using mocked publishers.

| ID | Behaviour |
|---|---|
| PUB-B1 | Active publishing is represented in application state and UI |
| PUB-B2 | State blocks duplicate submissions despite DOM changes |
| PUB-B3 | Rebuilding the Post panel preserves its busy appearance |
| PUB-B4 | Completion resets busy state and enables the rebuilt button |

WP-E11 also verifies busy-state cleanup after a destination failure.

## Publication request capture

Open `tests/publication-request.browser.html` through the local
CList server or desktop launcher. The page must report PASS.
Editor retrieval and publishers are mocked; no live posts are sent.

| ID | Behaviour |
|---|---|
| PUB-R1 | Publishing awaits the active editor API |
| PUB-R2 | Captured destinations retain full-first ordering |
| PUB-R3 | Captured metadata and retrieved HTML reach the full-content destination |
| PUB-R4 | Destination construction, character limits, and returned-link sharing remain intact |
| PUB-R5 | Reference copies resist live edits and mutations by another publisher |
| PUB-R6 | Account lookup and WebMentions receive captured inputs |
| PUB-R7 | Publication-specific editor content is preferred over native content |
| PUB-R8 | Editor retrieval failure stops publishing and clears busy state |

These tests exercise the editor-handler contract, not the implementation
of every editor's snapshot semantics. They also do not establish that
a changed account-store session can safely complete an earlier request.
Publication-record identity remains a separate follow-up.

## Other existing tests

Run the Node regression tests with:

    node --test tests/*.test.cjs

Other `*.browser.html` files are individual browser test pages.
Their names identify the feature under test. Each must report PASS;
absence of a result is not success.

## Manual checks

After changing authentication or publishing selection:

- Reopen Post and confirm selections persist.
- Change account servers and confirm selection clears.
- Log out and confirm selection resets.
- Confirm the separate collection-publishing flow still opens.

Manual checks are not covered by the automated results above.
Record their outcome separately when performed.


## Service account flows

Run `node --test tests/account-flows.test.cjs` for custom account dispatch,
per-panel instances, OAuth delegation, manual account persistence, registration
adapters, and error handling. These use mocked service responses and DOM controls;
they do not authorize against live services or verify visual rendering.


Generic account data and panel checks:

```powershell
node --test tests/account-state.test.cjs tests/account-panel.test.cjs
```

These cover registered-type filtering, compatibility loading, request snapshots,
service validation hooks, session switches, extension/credential preservation,
panel isolation, dirty navigation, save/delete failures, and refresh-only retries.
The DOM fixture verifies behaviour; it does not verify browser layout or live OAuth.


## Ordinary publishing workflow separation

```powershell
node --test tests/publishing-workflow.test.cjs tests/publishing-controller.test.cjs tests/publishing-view.test.cjs
```

The workflow runs without `window` or `document`. Mocked publishers cover
full-first ordering and returned-link handoff, construction/limit handling,
reference/account snapshots, errors, missing handlers, null links, and progress.
Controller tests cover actual `packagePost()` editor API capture, busy guards,
cleanup, captured page identity, and post-publication metadata/WebMention errors.
View tests verify reuse of existing feedback helpers. No live posts are created.
The existing selection/request/WordPress browser fixtures load both extracted
scripts before `publish.js`; their browser layout/API checks remain separate.


## Bluesky selected publishing account

Run `node --test tests/bluesky-publishing-account.test.cjs`. Mocked HTTP requests
verify that selected and concurrent publishing accounts use their own credentials,
PDS, and repository, without changing a pre-existing reader session. Failed or
missing credentials cannot fall back to the reader. Reply construction and the
standalone reader-post path are also checked. No live authentication or posts occur.


## Blogger publisher errors

Run `node --test tests/blogger-publishing.test.cjs`. Mocked Google token callbacks
and HTTP responses cover authorization denial, popup closure/blocking, SDK errors,
API/network/response parsing failures, missing publication URLs, and successful
HTML posting. Controller integration checks one visible failure without secondary
missing-link feedback; duplicate token callbacks produce only one post request.
No real Google authorization or publication occurs.


## Mastodon and Bluesky adapter separation

Run `node --test tests/social-publishing.test.cjs tests/bluesky-publishing-account.test.cjs tests/publishing-controller.test.cjs`.
Mocked HTTP requests verify URL returns, API/network errors, missing links,
reply IDs/roots, selected-account isolation, instance limits, clean-text Unicode
truncation, warning callbacks/state, and standalone form draft preservation.
Data-operation tests run without a document. These do not authenticate with or
write to live services. Browser layout and real authorization remain separate.


## Standalone web-page publishing and Republish

```powershell
node --test tests/web-page-content.test.cjs tests/web-page-workflow.test.cjs tests/web-page-publishing.test.cjs tests/web-page-view.test.cjs
```

Mocked tests cover awaited editor APIs, viewable versus native formats, new and
independent-version identities, destination-matched overwrite, cancellation,
PageStore annotations, same-author/alias versus derived metadata, page switches,
duplicate guards, session changes, metadata failures after a successful external
write, and standard view controls. Workflow tests run without `window`/`document`.
Collection Republish delegation and file-save helper compatibility are preserved.
No live service writes occur; visual layout and real authorization are not checked.

## Annotation publishing separation

Run `node --test tests/annotation-publishing.test.cjs`, then the full suite.
Mocked tests cover captured targets/tags/session, service payloads, no-DOM
workflow/transport, opaque IDs, partial/uncertain results, accepted responses
without links, in-flight locks, Flow fallback/attribution, collection eligibility,
TinyMCE API HTML capture, append-only insertion, and newer draft preservation.
No live annotations are created. Real browser/editor authorization checks remain
manual: verify Post results across several references, Send with a newer draft,
and Flow on a test account only when a live write is intended.

## Collection Post separation

Run `node --test tests/collection-publishing.test.cjs`, then the full suite.
Mocked tests cover DOM-free workflows, format negotiation/flattening, captured
requests/accounts, full-first/link handoff, partial failures, missing URLs,
metadata-only failures, captured overwrite/cancellation, session guards,
selection/busy state, save/publication overlap, and newer drafts/collection switches.
No live publications are created. Real browser/account authorization checks remain
unrun: verify destination selection, overwrite/cancel, and results manually with
an intentional test publication. Local-entry Publish has its own separated-controller coverage below. To Web Page now shares
the separated collection workflow, with the additional coverage below.


Collection To Web Page coverage in the same suite also checks automatic CListBin
selection, capture before asynchronous account/key loading, exact overwrite
matching, cancellation, overlapping clicks, raw-versus-flattened content, missing
destinations/URLs, changed sessions, metadata-only failure, and loaded-page/draft
reconciliation. The view test checks the existing public icon and disabled state.
These are mocked tests; real-browser and live account checks remain unrun.

## Direct collection Republish separation

Run `node --test tests/collection-republishing.test.cjs`, then the full suite.
Mocked tests check exact service/account/resource/format targeting, update-only
adapters, captured draft/page context, missing accounts and unsupported updates,
shared duplicate guards, metadata-only failures, session changes, timestamp-only
persistence, and status-indicator isolation. Shared collection fixtures are in
`tests/helpers/collection-publishing-fixture.cjs`. No live service writes occur;
real-browser/account checks remain unrun. Local-entry Publish also uses a separated controller.


## Local-entry Publish separation

Run `node --test tests/collection-entry-publishing.test.cjs`, then the full suite.
Mocked checks cover shared workflow/identity/page metadata, captured blob/member/
authorship/account/session inputs, duplicate guards and receipt replay, newer or
removed members, collection switches, missing links, metadata-only failures,
revocation/refresh, and read/upload errors. No live publications occur. Browser
blob lifecycle and live authorization checks remain unrun.

## Discord publishing errors

Run `node --test tests/discord-publishing.test.cjs`. Mocked tests cover the selected
account/channel and existing bridge authentication/payload, missing channels,
bridge/API/network failures, missing links, and one controller-owned failure
result without adapter modals. No Discord messages are sent.

Ordinary Post panel regression checks in `publishing-view.test.cjs` exercise
controller-owned selection through rebuilds, altered button attributes, read-only
account filtering, annotation highlighting/aria state, and publishing/page action
callbacks. The existing `publish-selection.browser.html` fixture still loads the
real view/controller; its real-browser checks remain separate from automated tests.

## Reader selection/loading boundary

Run `node --test tests/reader-controller.test.cjs`, then the full suite.
Mocked checks cover pure transitions, detached account capture, credential-free
state, overlapping initialization/feed requests, errors/cleanup timers, session
changes, removed accounts, Refresh semantics, legacy argument compatibility and
shared rendering after asynchronous normalization. Public-feed editor tests also
preserve Read-menu ordering and the Collections action.

Open `reader-boundary.browser.html` through the local server. It uses the real
Read/account/feed-menu UI and shared renderer with synthetic handlers and no live
requests. It reported PASS in the ChatGPT in-app browser on 2026-11-14; the Node
suite passed 231 tests. Legacy service direct-DOM writes, search/load-more internals
and shared reader-session variables still require service migrations. See
[Reader workflow](../docs/reader-workflow.md) for that explicit limit.

## LocalRSS guarded reader

Run `node --test tests/localrss-reader.test.cjs tests/reader-controller.test.cjs`,
then the full suite. Explicit-transport and integration checks cover captured
endpoints/auth/filter/offsets, local-first reconnect, stale probe/item/error
results, loader ownership, pagination duplicates/retry, Feeds/Refresh, session
changes and audio-majority account metadata. Shared reader fixtures live in
`tests/helpers/reader-fixture.cjs`.

Open `localrss-reader.browser.html` through a local server. It exercises real
reader/LocalRSS modules and normalization/rendering with all service responses
mocked. It reported PASS in the ChatGPT in-app browser on 2026-11-14. This does
not test deployed LocalRSS authorization or migrate its database-management paths.

The LocalRSS step also verifies that Options preserves the current pagination and
its Show filter survives Refresh. The full Node suite passed 245 tests after this
step; the LocalRSS browser fixture was rechecked and passed with mocked services.

LocalRSS row toggles use `CListLocalrssToggleRequest` (detached account, entry ID,
read/bookmark action) and return `{value: boolean}` from explicit transport.
Credentials remain in transient bindings outside `CList.state`. Regression checks
in `tests/localrss-reader.test.cjs` cover duplicate clicks, account/session switches,
pagination, replaced rows, API/malformed responses and uncertain writes. The
`localrss-reader.browser.html` fixture also checks actual row buttons after pagination.

Bookmark controls use the common Material `star` icon and existing `action-active`
orange highlight. LocalRSS action tests verify successful bookmark/unbookmark
updates; Mastodon retains its existing API-backed active state. Bluesky Likes
remain hearts (there is currently no bookmark control in that adapter).

Marking a LocalRSS entry read leaves its row visible and allows toggling back.
Unread/Refresh applies the unread filter on reload. LocalRSS regressions verify
the icon change, retained row and invalidation of old actions after reload.

## Bundled LocalRSS backend concurrency

Run `python -m unittest discover -s tests -p 'localrss_backend_test.py' -v`.
These three tests use the real harvest/toggle functions extracted without Flask
startup, a temporary SQLite database, and mocked network fetching. They check
read/unread/bookmark writes during a stalled harvest, committed-feed isolation
when another feed fails, retention of bookmarks, and lock release. They require
only Python's standard library and are separate from the Node suite. They do not
test deployed HTTP/authentication or restart a running service.

The bundled backend now serializes harvests separately from database writes and
commits each completed feed before awaiting another network result. Restart the
bundled LocalRSS backend to load this change. A remote LocalRSS service needs the
same backend fix deployed separately; CList's launcher timeout is unchanged.

LocalRSS packaging checks: run
`python -m unittest discover -s tests -p 'localrss_*test.py' -v` for backend and
bundle preflight tests (six checks, separate from Node). With backend dependencies
installed, `python launcher.py --check-localrss` verifies dependency imports,
required bundle files and Python syntax without starting servers or touching a DB.
All platform bundle scripts perform this preflight and repeat the check through
the finished executable before reporting success. This executable check verifies
packaged dependencies/assets, not successful authenticated backend HTTP requests.

## Document references without last-source editor blocks

Run `node --test tests/editor-references.test.cjs`, then the full Node suite.
Checks cover real text/TinyMCE/Etherpad/Collab/LaTeX handlers with editor and
transport fakes: source loading, resolved-link insertion after source rows leave
the reader, URL deduplication, reply tokens, shared collaborative map updates and
resynchronization. Document references and the Refs panel remain; the former
per-editor attribution blocks and placeholders are removed.

Open `/tests/editor-references.browser.html` through a local server. It checks
actual DOM collection/rendering and panel opening with a mocked TinyMCE API,
without loading TinyMCE or live collaboration servers. It reported PASS in the
ChatGPT in-app browser on 2026-11-16. Normal live editor/server sessions were not
tested. The complete Node suite passed 255 tests after this change.

Active-editor quote regressions in `editor-references.test.cjs` and the browser
fixture exercise visiting Annotations, activating Text or TinyMCE, then inserting
from the feed arrow. The quote goes to the active editor, the inactive annotation
draft stays unchanged and source metadata is still collected. Generic handlers,
selected-text quotes and unsupported editors are covered. On 2026-11-16 all 257
Node tests passed, and the updated DOM fixture passed in the ChatGPT in-app
browser with editor APIs mocked; live service sessions were not exercised.

## LocalRSS Options regression checks

Run `node --test tests/localrss-reader.test.cjs tests/reader-controller.test.cjs`.
Options checks cover captured database/endpoint/authentication, replaced/closed panels,
account/session changes, statistics request ordering, duplicate/obsolete confirmations,
uncertain writes and separate write/refresh outcomes. The simulated view check covers
Show, reconnect, close, statistics and Mark all controls. Run the full Node suite after
shared changes. `localrss-reader.browser.html` also builds the actual Options panel,
checks statistics, rejects a closed panel confirmation and performs one mocked Mark all
write. All fixture writes are mocked; no live database changes are needed.
For a deliberate manual service check, use a disposable database: open Options,
change Show, reconnect, close/reopen, and verify counts; confirm Mark all only when
intending to change that database. OPML import/export and account creation now use separate guarded modules.

## LocalRSS post search and Show posts checks

Run `node --test tests/localrss-reader.test.cjs tests/reader-controller.test.cjs`
and the full Node suite. Check query/feed capture, overlapping loads, old callbacks,
account/session changes, empty/error responses, row actions and Refresh retaining
both successful and failed selections. The `localrss-reader.browser.html` fixture
adds mocked search and feed-post controls. Its previous PASS predates these additions;
rerun it and wait for the final PASS. In the normal app, search from Options, use
Show posts from Feeds and the feed editor, then Refresh and switch to Unread.
Confirm titles, audio and read/bookmark controls match the displayed results.
Live read/bookmark actions modify the selected database; fixture writes are mocked.

## LocalRSS feed-management checks

Run `node --test tests/localrss-reader.test.cjs tests/reader-controller.test.cjs`, then
`node --test tests/*.test.cjs`. Feed-management checks cover panel-owned cache reuse,
in-flight deduplication/invalidation, stale search/editor responses, captured write
payload/authentication, duplicate clicks and obsolete delete confirmations, uncertain
write outcomes, newer drafts and independent refresh failures. The updated
`localrss-reader.browser.html` builds real controls and mocks create, cached lookup,
editor load/save/retry/delete. Rerun it and wait for its final PASS; earlier PASS results
predate these checks. Manual live feed mutations require a disposable database and
change that database; no live-service mutation is part of the automated fixture.
OPML import/export and account creation have since migrated in a separate step below.

## LocalRSS OPML and account-creation checks

Run `node --test tests/localrss-reader.test.cjs tests/reader-controller.test.cjs`
and the full Node suite. OPML regressions cover captured multipart fields/auth,
malformed and uncertain responses, duplicates, panel/account/session invalidation,
exports/downloads, seed-form edits/navigation, and account writes versus refresh
failures. The account helper's optional lifetime guard is exercised before writing.
The browser fixture `localrss-reader.browser.html` now mocks merge/newdb imports,
export download, encrypted KV account creation and the optional seed form. Rerun
it and wait for the new final PASS; earlier results predate these additions.
No fixture sends a real import, download or KV write. Normal-application checks
and live-service authorization remain separate, unverified evidence.

## Saved-file recognition

Run `node --test tests/file-recognition.test.cjs tests/annotation-file.test.cjs`
then the full Node suite. These checks exercise wrong/absent MIME and extensions,
byte-first browser pickers, BOM/UTF-16, binary signatures, native slides/annotations,
unknown JSON preservation, empty collections, overwrite review and anonymous saves.
Annotation checks use the actual handler with mocked TinyMCE and references.
`/tests/file-recognition.browser.html` uses real DOMParser and Files to round-trip
all six collection formats (empty and populated), XML fallback, exact document
metadata, legacy HTML, native annotation saves and Replace choices. Run through
the local server and wait for final PASS. Editor mounting/sanitizing is mocked;
there are no external requests or filesystem writes. Normal-application checks:
while logged out save/reopen a document, annotation and each collection format;
rename files to .xml/.json/.txt or remove the extension and verify content still
selects the correct editor without losing an existing draft. Older unmarked
annotation HTML remains ambiguous and should load as a document.

## Editor choice before overwrite review

File loads always offer the compatible local editor representations before reading
any existing editor draft. This includes the current editor: loading the same file
again must not bypass selection. Legacy CList HTML wrappers can be opened in Text,
HTML or Annotate even without an annotation marker. This offers a compatible editor;
it does not claim that an unmarked wrapper uniquely identifies an annotation.
Collections always offer Collection versus native text (HTML for HTML exports).
Choosing plain text passes the original XML/JSON/text bytes decoded as text/plain
to the Text editor, never to whichever editor happens to be current. Only after
selection do the existing Insert/Replace/Cancel controls appear. Unknown unsupported
binary types report an unavailable editor instead of loading into an incompatible one.

The saved-file browser fixture now reads the two local regression samples in
`tests/fixtures/legacy-annotation.html` and `tests/fixtures/saved-collection.xml`.
It checks repeated HTML choices with drafts in each editor and RSS plain-text
routing. These are test data, not instructions. Rerun the fixture and wait for PASS.

## Annotation file body delivery and HTML fields

Annotations use JSON (`clist-annotation-v1`) as their native local-save format;
the publishable body API remains HTML. XML is not required as a second native
format. HTML can be recognized as an annotation when its fields are explicit:
`#clist-annotation` (or `data-clist-kind="annotation"`) contains
`#annotation-body`/`#annotation-description` and optional `#annotation-title`,
`#annotation-url`, `#annotation-author`, `#annotation-author-id`, `#annotation-feed`,
`#annotation-image`, `#annotation-summary` and `#annotation-service`. Without the
container, body/title/url together form the explicit signature. Field text is
read as data; the body uses the shared sanitizer. Generic old `post-title` and
`post-content` wrappers are not unique annotation signatures, but choosing Annotate
recovers the saved title and body without guessing target fields from arbitrary links.

Annotation initialization now awaits TinyMCE readiness and consumes queued file
content through `loadPredefinedContent`. Rich initialization failure now leaves
a usable textarea, which consumes the queued content once; explicit rich retry
retains that fallback body. Node tests exercise the real switch and initialize functions
with delayed/rejected TinyMCE startup. The browser fixture also exercises the real
queued-content switch (editor widgets remain mocked) and explicit HTML fields.
See the latest annotation description lifecycle section for current results and browser regressions.

Legacy CList HTML quote recovery recognizes the exact quoted-citation form
`Author wrote: "quote" [linked citation]` within a post paragraph. It restores
that source URL and author when opening in Annotate, and deduplicates repeated
citations without rewriting the saved body. Ordinary body links are not promoted
to targets. A feed name absent from an old file is not inferred from the URL,
author or active feed; native annotation JSON and explicit HTML annotation fields
retain the saved feed. The browser fixture checks the supplied legacy quote's
URL/author, absence of fabricated feed metadata, and native JSON feed retention.

## Separated editor loading

Run `node --test tests/editor-load-state.test.cjs tests/file-recognition.test.cjs tests/annotation-file.test.cjs`,
then `node --test tests/*.test.cjs`. State checks require no DOM and cover immutable
transitions, generation ownership, representation rules and literal XML drafts.
Controller/view checks cover captured payloads, stale choices/reviews, double clicks,
delayed draft checks, manual editor changes, visible failures and unsuccessful mounting.
The existing file-recognition browser fixture loads the real new modules, keeps its
format/annotation regressions, and adds a superseded-choice check plus safe-state
inspection. Rerun it and the normal application after this split; previous browser
PASS results predate it. All fixture editor services remain mocked.

## Editor switching and draft restoration

Run `node --test tests/editor-switch.test.cjs tests/annotation-file.test.cjs tests/editor-references.test.cjs tests/file-recognition.test.cjs tests/loaded-page-messages.test.cjs`,
then the full Node suite. These tests use real state/controller/view modules with
simulated DOM, storage, accounts and editor APIs. They cover account-specific
page/reference restoration, collaborative resync, all transfer choices, duplicate
and stale controls, delayed account listing, serialized mounts, rejected delivery,
corrupt accounts/drafts, retry and newer-content preservation.

Open `https://localhost:51888/tests/editor-switch.browser.html` through the source
launcher (adjust the port to its actual URL). Expect a final `PASS:` covering real
DOM controls and the new modules; editor APIs, accounts and storage are mocked,
with no external requests or file writes. Also rerun
`tests/file-recognition.browser.html` and `tests/editor-references.browser.html`
for the real-handler integration paths. The visible editor marker is
`test 2026-11-19.1`.

In the normal app, switch between Text, HTML and Annotation with bodies, references
and loaded files. Check Overwrite, Insert, Don't transfer and Cancel; confirm that
returning to an editor resumes its page and references. Refresh with a saved local
draft, then test Restore and Discard. Type newer content while the restore dialog
is open and confirm it survives. Check a live collaborative editor separately if
available; fixture success does not establish its connectivity or authorization.

## Load/Blank controls and loaded-page presentation

Run `node --test tests/editor-controls.test.cjs tests/loaded-page-messages.test.cjs tests/editor-switch.test.cjs tests/file-recognition.test.cjs`,
then the full Node suite. These tests exercise real controller/view/state modules
with simulated DOM and mocked editor/storage/loader APIs: filtered sources,
shared routing, duplicate/stale requests, navigation/session/store/editor/file
changes, source failure/retry, blank Cancel/Discard, outgoing page/reference
restoration, newer content, failed/superseded initialization, publication controls
and stale/erroring toolbar actions.

Open `https://localhost:51888/tests/editor-controls.browser.html` through the
source launcher (adjust to its actual port). Expect a final `PASS:` for Load/Blank
and loaded-page controls. It uses real DOM/modules with mocked editors, loaders
and memory-only storage; no external requests or file writes. Also rerun
`tests/editor-switch.browser.html`, `tests/file-recognition.browser.html` and
`tests/editor-references.browser.html`. Marker: `test 2026-11-19.1`.

In the normal app, open Load, select a source and cancel; check Load blank on the
current editor (Cancel and Discard), then on another editor and back. Confirm that
the outgoing content, page and references resume. Check file-load notices and
Republish visibility for unpublished versus published records. Self-managing
service loader UI and live publishing remain separate integration checks.

## Save destination panel

Run `node --test tests/save-panel.test.cjs tests/publishing-controller.test.cjs tests/publishing-view.test.cjs`,
then the full Node suite. Tests use real Save state/controller/view modules with
simulated DOM and mocked savers. Coverage includes filtered destinations/icons,
original method binding/no arguments, keepOpen forms, the real Dropbox overwrite/cancel promise with mocked uploads, pending/duplicate locks
across rebuilds, editor/account/session/store/file/panel ownership, visible errors
and explicit retry, stale completion/failure, and existing collection delegation.

Open `https://localhost:51888/tests/save-panel.browser.html` through the source
launcher (adjust to its actual URL). Expect final `PASS:` from real DOM/modules
with mocked savers/accounts/storage, no external requests or file writes. Also
rerun `tests/publish-selection.browser.html` for adjacent Post-panel behavior.
The normal-app editor marker is `test 2026-11-19.1`.

In the normal app, check the Save destination list, cancellation of local saving,
and successful saving of an existing sample document/annotation. For available
service savers, check that keep-open forms and explicit overwrite choices remain
usable. These manual file/service actions are separate from the mocked fixtures;
no real file, upload or authorization is validated by their PASS result.

## References panel

Run `node --test tests/references-panel.test.cjs tests/editor-references.test.cjs tests/annotation-file.test.cjs`,
then the full Node suite. Coverage uses real References modules and simulated DOM:
exact URL dedup, structural/reply/extension retention, live target identity,
click/keyboard edits, single Enter/blur commit, stale row/editor/account/session/
document controls, state-owned visibility, Save metadata/unfinished edits,
failed/superseded annotation dispatch, detached collection snapshots, visible
errors, and standalone view operation without reference-state reads.

Open `https://localhost:51888/tests/references-panel.browser.html` through the
source launcher (adjust the port as needed), then rerun
`tests/editor-references.browser.html` and `tests/editor-switch.browser.html`.
Expect final `PASS:` from each. The new fixture uses real DOM and modules with
mocked editor switching and collection APIs, with no external requests or
file/storage writes. Normal-app editor marker: `test 2026-11-19.1`.

In the normal app, open Refs, edit author/title/feed/URL, remove a reference and
switch away/back. Check that reply metadata remains intact, explicit Annotate
keeps the source draft, and saving the current document leaves an unfinished
reference edit usable. Check Save as collection with a deliberate authorized
manual save separately. Shared-map synchronization and collection-helper live
writes are separate integration checks, not established by fixture PASS.

## Write tags and collection suggestions

Run `node --test tests/tags.test.cjs tests/editor-switch.test.cjs tests/file-recognition.test.cjs tests/annotation-publishing.test.cjs`,
then the full Node suite. Tags tests load real state/workflow/controller/view
modules with simulated DOM and mocked KV/crypto: exact duplicates/case, API
snapshots, keyboard/removal, prefix suggestions, delayed reads, anonymous and
expired-session tagging, session/server/mode cache isolation, stale dropdowns,
blur/refocus, global draft retention during a real delayed editor mount, creation
No/Yes, encrypted empty-array/add-only payload, AlreadyExists, uncertain failure,
no automatic retry, stale preparation and preservation of newer selections.

Open `https://localhost:51888/tests/tags.browser.html` through the source launcher
(adjust its port if needed). Expect final `PASS:` from real DOM/modules with
mocked storage/encryption/sessions, no external requests or file/storage writes.
Also rerun `tests/editor-switch.browser.html` and
`tests/file-recognition.browser.html` for adjacent mount/load paths. Normal-app
marker: `test 2026-11-19.1`. These browser checks remain separate from Node.

In the normal app, add/remove tags using Enter, comma, Backspace and suggestions;
check that unfinished text and selected tags survive editor switching. Check
anonymous tagging and the No choice without storage writes. A deliberate Yes on
a new test collection and live storage authorization are separate manual actions,
not established by mocked fixture PASS. No real collections are created by the
automated checks.

## Find/search

Run `node --test tests/find.test.cjs tests/reader-controller.test.cjs tests/localrss-reader.test.cjs`,
then the full Node suite. Find tests use real state/controller/view, central reader
invalidation, shared progressive renderer and real OpenAlex/Commons request code,
with mocked requests/normalizers/listing widgets. They cover query capture versus
DOM tampering, visibility, empty input, legacy method binding/no arguments,
duplicates, supersession, session/target/reader invalidation, late normalization,
encoded queries/cursors, retained earlier pages, failed-page explicit retry,
empty continuations, and safe literal feedback. They do not establish live APIs.

Open `https://localhost:51888/tests/find.browser.html` through the source launcher
(adjust the port as needed), plus `tests/reader-boundary.browser.html` for adjacent
central account reading. The Find fixture uses real DOM/modules/shared renderer
and OpenAlex/Commons normalizers, with mocked API responses, listing widgets,
feedback and reader invalidation. Expect final PASS. It does not run live searches
or perform storage writes. Editor marker: `test 2026-11-19.1`.

On 2026-11-19 the Tags fixture (`tests/tags.browser.html`, source marker
2026-11-18.5) was run in the in-app browser and reported its full PASS. The Find
fixture also reported PASS (21 checks), and the adjacent reader-boundary fixture
also reported PASS. These browser observations are separate from Node evidence.
In the normal app, check Find query input, provider changes and pagination; legacy
Google/DuckDuckGo/OASIS service behavior remains a separate integration path.


## Local file saving and My Pages

Run `node --test tests/file-save.test.cjs tests/my-pages.test.cjs tests/file-recognition.test.cjs`
and then the full Node suite. These checks mock browser file APIs, encryption,
accounts and storage. They cover captured native/raw/HTML exports, exact filenames
and document metadata, cancellation, duplicate saves, write-before-index ordering,
metadata-only failures, session/editor changes and permission-revoked handles.
My Pages covers global sorting/pagination, mixed page/collection records, content
routing, stale rows/loads, exact original deletion targets, uncertain deletion and
metadata-only retry after confirmed deletion. Collection cleanup keeps other
publications, members and extension metadata.

Open `/tests/file-save.browser.html`, `/tests/my-pages.browser.html` and
`/tests/file-recognition.browser.html` on the local server. These use real modules
and DOM, with file writes, downloads, service calls and storage mocked. Browser
results are separate from the Node run; no real local file or remote page is
created/deleted by these fixtures.

For normal-app checks, use disposable content: save native annotations/slides,
round-trip a loaded file under its original name, cancel both filename pickers,
then save again. Check My Pages sort, pagination, loading, local-only entries and
the inline delete choice. Real downloads, filesystem permissions and live-service
deletion require separate deliberate checks. Dropbox coverage is described in the following section.


Verified on 2026-11-19 for editor marker `test 2026-11-19.2`: full Node
suite **474/474 pass**, no skips/failures. The in-app browser reported PASS for
local file saving (18 checks), My Pages (23 checks), saved-file recognition,
Load/Blank and editor switching. File/service/storage writes were mocked in
these browser fixtures; ordinary-browser filesystem permissions and live-service
operations were not exercised.


## Dropbox file saving and picker

Run `node --test tests/dropbox-save.test.cjs tests/dropbox-save-view.test.cjs tests/dropbox-picker.test.cjs tests/save-panel.test.cjs tests/public-feed-editor.test.cjs`,
then the full Node suite. All Dropbox HTTP, account persistence and file writes
are mocked. Tests cover captured native/raw/HTML exports, exact filenames and
folders, collection-format exports through the same save controller, explicit
overwrite/Cancel and add-conflict choices, duplicate/stale controls, uncertain
uploads without automatic replay, definite-401 refresh, captured credential
persistence, and accepted upload receipts after an editor/session expires.
Picker tests cover ordered folder continuation updates/deletes, global date
ordering, invalid cursors, exact filenames, content-first routing, explicit read
retry, missing scopes, Cancel and stale/removed source controls.

Open `/tests/dropbox-save.browser.html`, `/tests/dropbox-picker.browser.html` and
`/tests/save-panel.browser.html` through the local server. They use real modules
and DOM with mocked HTTP, account persistence and editor APIs; no external
requests or file/storage writes occur. Verify each final PASS separately.
Normal-account OAuth, live Dropbox permissions, large uploads and actual service
writes remain separate deliberate integration checks. Initial OAuth setup remains
on its existing path; file-operation refresh now uses captured session persistence.

Editor marker: `test 2026-11-19.3`. On 2026-11-19 the full Node run passed
**505/505**, with no failures/skips. The in-app browser reported PASS for Dropbox
saving (24 checks), Dropbox picker (18 checks), and the generic Save panel.


## Collection browsing, imports, memberships and opening

Run `node --test tests/collection-browser.test.cjs tests/collection-import.test.cjs tests/collection-members.test.cjs tests/collection-opening.test.cjs tests/collection-entry.test.cjs tests/public-feed-editor.test.cjs`,
then the full Node suite. The 2026-11-19 full run passed **553/553**, with no
failures or skips. These checks mock storage, encryption, service/editor APIs and
file inputs; they do not establish ordinary-browser or live-service success.

The user performs browser checks. The following new fixtures are **pending**;
open each through the launcher and report its final PASS or FAIL:

- `/tests/collection-browser.browser.html`: saved/feed collection listing, My Collections loading, deletion choices/errors, reader/session isolation and detail actions.
- `/tests/collection-import.browser.html`: content-first URL/file recognition, identity/extensions, Overwrite/Merge/Cancel, incoming destination protection, chat imports and explicit retry.
- `/tests/collection-members.browser.html`: captured feed references, independent duplicate memberships, preserved incoming members/extensions, failed-write isolation, replaced rows/pickers/session guards and nested-cycle rejection.
- `/tests/collection-opening.browser.html`: Open/Insert/Cancel, references and unsaved drafts, failed-mount recovery, stale member loads, local blob entries, add-only nested imports and existing-resource choices.

Each should report its final **PASS**. HTTP, KV storage, encryption, editor APIs,
sharing and file effects are mocked where used; the fixtures make no external
requests or real file/storage writes. Browser fixture preparation is separate
from execution. Editor marker: `test 2026-11-19.4`.

In the normal app, additionally check Collections list/detail/back, feed collection
read/edit, collecting the same item twice and removing one copy, import preview
and conflict Cancel, and return to an unsaved collection after editing one owned
member. Ordinary editor row widgets, collection Save/publication, generic From URL
loading and catalogue publication retain their existing implementations; they
are not newly migrated by this browsing/import/membership slice.


Collection browser results reported by the user: browsing **PASS (15 checks)**,
memberships **PASS (17)** and opening/draft entries **PASS (18)**. Imports failed
at the membership-preservation assertion: the real shared JSON parser discarded
member IDs/extensions. The parser now retains open member fields, native author
metadata and nested memberships. A regression runs actual recognition through
import persistence; the full Node suite passed **554/554**. The user subsequently
reported imports **PASS (23 checks)** and saved-file recognition **PASS** with
marker `test 2026-11-19.5`. All four collection browser fixtures and the adjacent
recognition regression now have user-reported PASS results. These use mocked
services/storage; no live-service or ordinary-account validation is implied.


## Service readers and row actions — 2026-11-20

Fresh automated result: `node --test tests/*.test.cjs` — **597 passed, 0 failed,
0 skipped**. Focused reader/search/public-feed/publishing compatibility checks:
**167 passed**. Script paths and JavaScript syntax checked for `index.html` and
the six pages below; this is not browser execution. Editor marker:
`test 2026-11-20.1`. All six browser fixtures for this stage have user-reported **PASS** results.

Ask the user to open these pages on their existing launcher (port 51888):

- [Shared row context](https://localhost:51888/tests/reader-row-context.browser.html): real shared renderer/context, common controls, private credentials, earlier-page actions and stale row/account/public surface rejection.
- [Mastodon](https://localhost:51888/tests/mastodon-reader.browser.html): captured account, paging, toggles, Reply and newer-draft protection.
- [Bluesky](https://localhost:51888/tests/bluesky-reader.browser.html): selected-account authentication, opaque cursors, toggles, Reply/Search/Recommended and uncertain failures.
- [Discord and public feeds](https://localhost:51888/tests/other-readers.browser.html): captured channel, private/public headers, partial changelog errors and stale public pickers.
- [Annotations](https://localhost:51888/tests/annotation-reader.browser.html): discovery, counts, follow controls, exact node/thread restoration and session isolation.
- [LocalRSS regression](https://localhost:51888/tests/localrss-reader.browser.html): existing full LocalRSS fixture with callback-bound row/audio/Show posts controls.

Each should end with **PASS**. Service HTTP/authentication/storage/publication
and related effects are mocked; these fixtures do not establish live service or
OAuth behavior. The shared-context page uses the real listing renderer and reader
controller; individual service pages mock shared chrome/context as described on
those pages. In the normal app, separately check initial feed selection, paging,
opening a post/thread and returning, account switching and surviving shared row
controls. Do not send live posts or toggle real service data merely to validate
this refactor without the user's authorization.

Google/DuckDuckGo/OASIS internals and remaining stateless search-row controls are
deferred to the next small stage. Annotation controller presentation cleanup,
initial OAuth/identity/admin workflows and later roadmap stages remain separate.

Targeted service checks use:

```powershell
node --test tests/mastodon-reader.test.cjs tests/bluesky-reader.test.cjs tests/annotation-reader.test.cjs tests/other-readers.test.cjs tests/reader-row-context.test.cjs tests/reader-controller.test.cjs tests/localrss-reader.test.cjs tests/find.test.cjs tests/social-publishing.test.cjs tests/public-feed-accounts.test.cjs tests/public-feed-editor.test.cjs
```

Data checks exercise explicit transport without a DOM, captured accounts/targets,
wrong-origin Mastodon cursors, opaque Bluesky cursors, partial read failures and
uncertain writes without automatic retry. Controller/view checks exercise pending
locks, stale account/session/row/read completions, unchanged versus newer form
text, earlier-page actions, public picker replacement, annotation exact-node batch
counts and delayed follow preparation. Existing publishing tests retain their
explicit-account contract. No successful mocked result is a live-service claim.

The shared-row Node checks also preserve thread/summary Load into editor controls
after removing the old Mastodon action dispatcher. They invoke the shared loader
with the original source IDs.

User-reported browser results for the 2026-11-20 service-reader stage:

- Shared row context: **PASS (14 checks)**.
- Mastodon: **PASS (13 checks)**.
- Bluesky: **PASS (15 checks)**.
- Discord/public feeds: **PASS (15 checks)**.
- Annotations: **PASS (14 checks)**.
- LocalRSS: **PASS**, including Options, search, Show posts/Refresh, feed management/cache and OPML/account creation.

These are user-executed browser fixtures with mocked services/actions and no
external requests or writes. They are separate from the recorded **597/597 Node**
result and do not establish live-service, OAuth or normal-account behavior.


## Google, DuckDuckGo and OASIS — small follow-up

The providers now use the existing captured Find boundary and a shared row-control
view. Fresh automated results: **37 focused Node tests passed**, then
`node --test tests/*.test.cjs` — **604 passed, 0 failed, 0 skipped**. Script paths
and JavaScript syntax checked for the app and new fixture. This does not establish
browser or live-service behavior. Editor marker: `test 2026-11-20.2`.

User browser check remains **pending**:
[Search providers](https://localhost:51888/tests/search-providers.browser.html).
Expect final **PASS**. It exercises real Find/provider transport/normalization,
shared rendering, reader menu view and bound row controls. HTTP, accounts, reader
invalidation, listing widgets and external actions are mocked. No external requests
or writes. Coverage includes Google query/credentials, API paging and Web/Images,
stale menus/responses/rows/session, nested DDG topics, actual OASIS HTML parsing,
encoded proxy inputs, metadata and visible empty/error feedback.

In the normal app, separately check Google Web/Images after changing the input
draft, paging, DDG disambiguation groups and OASIS results. Live service/OAuth
checks have not been performed. OpenAlex/Commons inline controls and annotation
presentation cleanup are outside this small stage.

Run focused checks with:

```powershell
node --test tests/find.test.cjs tests/reader-controller.test.cjs tests/reader-row-context.test.cjs
```

The Find Node fixture runs actual provider registrations/controllers and requests.
Request-only tests supply transport dependencies without a DOM. Node substitutes
HTML parsing where needed; the browser page exercises actual DOMParser for DDG
and OASIS. The prior legacy-registration case now asserts the captured context
contract, while the existing third-party no-argument compatibility test remains.


User browser follow-up: the search-provider fixture failed selecting OASIS because
its button text includes the Material Icon name (`school`) before the label. The
fixture now selects the label span and reports missing providers explicitly. A
regression runs that exact selector against real Find controls. **23 Find Node
tests pass** after this fixture-only fix. Browser rerun is pending; the recorded
604-test full-suite result predates this additional regression. Application search
code is unchanged by this fix.

The user reran `search-providers.browser.html` after the label-selector fix and
reported **PASS (17 checks)**: captured Google query/credentials, Web/Images,
paging/earlier-page controls, nested DDG topics, OASIS HTML parsing/proxy headers,
empty/error feedback and stale request/menu/row/session guards. Services/actions
were mocked; no external requests or writes. This supersedes the pending browser
rerun above and completes this small stage's browser validation.


## OpenAlex and Commons row controls — small follow-up

Both providers now use `bindSearchProviderRow` instead of inline HTML action
handlers. Existing request construction, normalization and pagination are retained.
Controls capture the original URL/row ID, survive paging and Find panel closure,
and reject detached/replaced rows and changed sessions. No new component or
transport was introduced. Editor marker: `test 2026-11-20.3`.

Fresh checks: **27 focused Node tests passed** with
`node --test tests/find.test.cjs tests/reader-row-context.test.cjs`, then the full
`node --test tests/*.test.cjs` suite passed **606/606**, with no failures or skips.
App/fixture script paths and JavaScript syntax were checked separately.

User browser rerun **pending**:
[Find boundary](https://localhost:51888/tests/find.browser.html). Expect final
**PASS**. This existing fixture now binds real provider row controls while keeping
listing widgets, HTTP, external actions, feedback and reader invalidation mocked.
It checks callback markup, OpenAlex expansion, earlier-page OpenAlex/Commons browser
actions, replaced rows and session-stale actions alongside existing query/paging
checks. It makes no external requests or writes and does not establish live API
or complete reader integration behavior.


User reran `find.browser.html` and reported **PASS (28 checks)**, including real
OpenAlex/Commons request construction/normalization, captured pagination, callback
row controls and earlier-page/stale-row guards. APIs, listing widgets, feedback,
external actions and reader invalidation were mocked; no external requests or
storage writes. This completes browser validation for this small follow-up and
supersedes its pending rerun above. It does not establish live-service or full
reader integration behavior.


## Annotation presentation cleanup — small follow-up

`annotate_reader.js` now supplies captured Follow/Flow row commands through
`annotationRowOptions`; `annotate_view.js` renders and invokes those callbacks.
Flow retains its captured annotation session and existing publishing workflow.
Stale rows cannot dispatch commands, and follow errors route back to view feedback.
The last feed-author label, follow/unfollow notice and partial-batch warning
presentation now live in the view. Existing discovery, persistence, account/session
ownership, duplicate guards and exact-node thread restoration are retained.

Fresh checks: **31 focused Node tests passed** with
`node --test tests/annotation-reader.test.cjs tests/annotation-publishing.test.cjs`,
then `node --test tests/*.test.cjs` passed **607/607**, no failures or skips.
App and annotation fixture script paths/JavaScript syntax were checked separately.
Editor marker: `test 2026-11-20.4`.

User browser rerun **pending**:
[Annotation reader](https://localhost:51888/tests/annotation-reader.browser.html).
Expect final **PASS**. Existing checks are extended with empty-feed presentation,
real follow feedback using mocked persistence, captured Flow commands, detached
follow/Flow controls and view-owned feed-author text. HTTP, encryption, storage,
reader surfaces, sharing and Flow publication are mocked; no external requests
or actual file/storage writes. Browser preparation does not establish execution,
live-service or ordinary-account behavior.


User reran `annotation-reader.browser.html` and reported **PASS (20 checks)**,
including view-owned empty/follow feedback, captured row Flow commands, stale
controls, exact-node thread restoration and session isolation. HTTP, encryption,
storage, reader surfaces, sharing and Flow publication were mocked; no external
requests or writes. This supersedes the pending annotation rerun above and
completes browser validation for this small stage. It is separate from the
recorded **607/607 Node** result and does not establish live-service behavior.


## Me → Following — first small identity slice

Following now uses `following-workflow.js` for explicit list/decrypt/delete
operations, `following.js` for captured session/panel/request/row ownership, and
`following-view.js` for controls and feedback. `playFollowing` and
`kvstoreFollowingPanel` remain compatibility entry points. The annotation refresh
hook and follow-cache invalidation are retained. Login, DID publication/proofs,
migration and administrative settings are outside this slice.

Delete the exact stored key, even when the decrypted DID differs. Partial
unreadable records retain their key-derived identity and a visible warning.
Unfollow locks persist across list refreshes; old rows and changed login/server/
storage-mode/panel callbacks expire. Failures keep the row and offer explicit
retry through Unfollow; no automatic delete retries. Accepted writes remain
separate from later list refresh errors. Storage uses the existing facade, which
captures its destination/authentication synchronously when the operation starts.
Credentials stay outside `CList.state.following`; it holds only panel/request IDs,
phase, error and pending count. Profile links/labels use safe text and standard
buttons. Unknown DID formats display as text.

Fresh checks: **15 focused Node tests passed** with
`node --test tests/following.test.cjs tests/annotation-reader.test.cjs`, then
`node --test tests/*.test.cjs` passed **613/613**, no failures or skips. Workflow
checks run without DOM; controller/view checks use simulated elements. App and
fixture script paths/JavaScript syntax were checked separately.

User browser check **pending**:
[Following panel](https://localhost:51888/tests/following.browser.html). Expect
final **PASS**. It runs real workflow/controller/view with mocked session, storage,
keys and decryption: safe labels/links, unreadable-entry warnings, exact delete
keys, duplicate/refresh locks, uncertain failures and explicit retry, stale
sessions/panels, empty/login/error feedback and credential-free state. No external
requests or real storage writes. This does not verify deployed authentication,
DID services or the full Me navigation. Editor marker: `test 2026-11-20.5`.


User ran `following.browser.html` and reported **PASS (17 checks)**, covering exact
stored keys, safe labels/links, unreadable-entry warnings, duplicate/refresh locks,
uncertain failure and explicit retry, stale session/panel guards, empty/login/error
feedback and credential-free presentation state. Storage, encryption and session
APIs were mocked; no external requests or real storage writes. This supersedes
the pending Following browser check above and completes validation for this small
slice, separately from the recorded **613/613 Node** result. Live authentication,
DID services and full Me navigation remain unverified by these fixtures.


## DID identity display and public account listing — read-only slice

`did-identity-workflow.js` owns explicit hosted/local identity reads and account
list/decryption/projection. `did-identity.js` captures panel/session/storage mode
and independent identity/account request lanes. `did-identity-view.js` owns safe
status/account rendering, retry controls and section visibility. The existing
`kvstoreDidPanel` builds its unchanged management shell and delegates read startup,
post-write account reloads and visibility rendering. It retains existing identity
write handlers; publishing, proof, removal and migration lifecycles are not migrated
or claimed stale-safe by this slice.

Hosted 404 distinguishes missing identity from an imported unpublished key. Other
HTTP/storage/key failures remain visible and permit explicit read retry rather than
being reported as no identity. Local mode derives public display data only and
skips hosted identity/account reads. Optional aliases and malformed account records
are handled safely; unreadable accounts are skipped with visible partial warnings.
New reads, changed sessions/server/mode, closed/replaced panels and expired retry
callbacks reject stale effects. Both request lanes keep separate ownership.

The public checkbox `checked`/`data-key` contract is retained for legacy Update DID.
Account labels/keys use DOM text/property assignment; the view receives only key,
title, type and public flag, not credentials. This is read/display separation,
not migration of publication selection/state or other write workflows.
`CList.state.identityDisplay` contains only panel/request IDs, phases and errors.
The new read path uses `CList.keys.DID_IDENTITY_KEY` for the existing stored key;
record formats and cryptographic primitives are unchanged.

Fresh checks: **13 focused Node tests passed** with
`node --test tests/did-identity.test.cjs tests/following.test.cjs`, then
`node --test tests/*.test.cjs` passed **620/620**, no failures or skips. Checks
include explicit workflow dependencies without DOM, hosted/local/missing/imported
identity, safe metadata, partial account failures, current failure/retry, independent
request supersession and stale session/server/mode/panel guards. One Node check
mounts the actual existing DID panel builder with extracted reads and checks legacy
checkbox/write-button compatibility without invoking a write. App/fixture script
paths and JavaScript syntax were checked separately.

User browser check **pending**:
[DID identity display](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. It loads the real existing panel and extracted read modules,
with session/HTTP/storage/key derivation mocked and write attempts blocked. General
application bootstrap is isolated; no external requests or writes are performed.
It does not validate real authentication, cryptography, DID publication, proof,
removal or migration. Editor marker: `test 2026-11-20.6`.


User ran `did-identity.browser.html` and reported **PASS (18 checks)**: real existing
DID panel plus read workflow/controller/view, hosted/local/missing/unpublished
identity, safe metadata/account labels, legacy checkbox compatibility, partial
warnings, HTTP failure/retry, stale panel/session/request guards and private-data
exclusion. HTTP, storage, sessions and key derivation were mocked; no external
requests or writes. This supersedes the pending DID display check above and
completes browser validation for the read-only slice, separately from the recorded
**620/620 Node** result. Publishing, proof, removal, migration and live authentication
remain outside this evidence.


## Prove Same Identity — small identity slice

`did-proof-workflow.js` takes an explicit target and read/crypto dependencies;
`did-proof.js` captures the current DID panel, session/mode and request lifetime;
`did-proof-view.js` owns input capture, controls and progress/result/error rendering.
The existing DID panel binds this controller. No identity/storage publication,
removal or migration writes were added or invoked. Existing crypto helpers remain
unchanged. Verification uses the fetched public JWK and the exact locally signed
challenge/signature; a did:key alias is display metadata, not the proof decision.

Targets require HTTP(S) URLs without embedded credentials/query/fragment and an
encoded normalized username. Own credentials are not sent to the other account.
Duplicate clicks are suppressed. Input edits expire/abort old work and permit a
new request; stale completions cannot reset newer feedback/controls. Session,
server, local/hosted mode, closed/replaced panel and request changes reject pending
key preparation, signing/verification continuation and UI effects. An already
started crypto operation is not cancelled, but its stale continuation is rejected.
Key mismatch is a completed verification outcome, distinct from visible transport,
key/decryption and crypto failures. Explicit retry is available via the normal
proof button; no automatic retries. All result metadata uses text rendering.
`CListIdentityProofState` stores only panel/request IDs, phase and error; decrypted
keys, signatures, challenges and tokens remain transient.

Fresh checks: **13 focused Node tests passed** with
`node --test tests/did-proof.test.cjs tests/did-identity.test.cjs`, then
`node --test tests/*.test.cjs` passed **626/626**, no failures or skips. The focused
cases cover explicit workflows without DOM, exact signing/verification inputs,
validation, missing login/keys, mismatch/error separation, duplicate clicks, input
supersession and stale token/server/mode/panel guards. Crypto and external APIs
are mocked; these results do not validate cryptographic primitives or real servers.
App/fixture script paths and JavaScript syntax were checked separately.

User browser rerun **pending**:
[DID identity and proof](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. The existing real-panel fixture retains the display checks
and adds captured proof, safe metadata, duplicate/input/session guards and mismatch
feedback. HTTP/storage writes are blocked; session, key operations and signing/
verification are mocked. No external requests or writes. Publication, removal and
migration are not exercised. Editor marker: `test 2026-11-20.7`.


User reran `did-identity.browser.html` and reported **PASS (27 checks)**, retaining
the real-panel identity display/account-list coverage and adding captured identity
proof, duplicate/input/session guards, key mismatch and private-data exclusion.
HTTP, storage, sessions, key derivation and proof cryptography were mocked; no
external requests or writes. This supersedes the pending proof browser rerun above
and completes browser validation for this small stage, separately from the
recorded **626/626 Node** result. Publishing, removal, migration and live services
remain outside this evidence.


## Publish Existing Key — small DID publication slice

`did-publication-workflow.js` derives public material from the existing encrypted
identity key and performs explicit DID checks/publication. It never generates,
replaces or saves a private key. `did-publication.js` captures panel/session/mode,
owns pending locks, accepted receipts and reconciliation. `did-publication-view.js`
owns controls and feedback. The existing Publish Existing Key entry point delegates
to this controller. Generation/regeneration, Update DID selection/publication,
removal and migration remain separate legacy lifecycles.

Before PUT, recheck the captured stored key and current owner. Public DID preflight
uses a fresh GET: an existing matching Ed25519 public key and did:key is reconciled
without replacing its document; a different identity is rejected. A new registration
retains the existing publicKeyJwk/didKey/empty service and aliases request contract.
These are cooperative client checks, not an atomic server-side precondition.
The controller cancels superseded identity display reads before publishing so
old read results/retries cannot replace publication feedback.

HTTP acceptance retains a receipt before reading optional response JSON. Body or
later account/collaboration refresh failures remain distinct from accepted DID
publication and never cause another PUT. Collaboration refresh now returns failed
destinations for visible post-publication feedback while retaining captured auth.
An uncertain transport outcome offers **Check publication**, a read-only check.
Matching publication reconciles it without replay; a confirmed missing document
offers a separate explicit **Retry publication** action. Pending locks span rebuilt
panels in the same captured session. Changed sessions/server/panels and changed
stored keys reject stale preparation/reconciliation; late accepted results do not
change newer panels or launch follow-up requests under another session.

`CList.state.identityPublication` holds only panel ID, phase and error. Tokens,
encrypted key snapshots, derived public material and receipts stay transient;
private key material never enters publication payloads or UI. Follow-up receipts
are in-memory; a new panel recovers accepted publication through public preflight.
No automatic publication retries were introduced.

Fresh checks: **22 focused Node tests passed** with
`node --test tests/did-publication.test.cjs tests/did-identity.test.cjs tests/did-proof.test.cjs`,
then `node --test tests/*.test.cjs` passed **635/635**, no failures or skips. Cases
cover explicit workflow dependencies without DOM, public-only payloads, matching/
conflicting documents, stale keys/session/panels, duplicate/rebuilt-panel locks,
uncertain accepted/missing reconciliation, unreadable accepted response bodies and
collaboration failure reporting with captured authorization. App and fixture
script paths/JavaScript syntax were checked separately.

User browser rerun **pending**:
[DID identity, proof and existing-key publication](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. Existing real-panel display/proof cases now include mocked
publication, duplicate clicks, public-only payloads, post-publication warnings,
receipt retention, lost-response reconciliation, conflicting identity rejection and
stale session preparation. Only explicitly mocked publication PUTs are permitted;
other writes are blocked. No external requests or real writes occur. Real crypto,
live publication, generation/regeneration, removal and migration are not tested.
Editor marker: `test 2026-11-20.8`.


User reran `did-identity.browser.html` and reported **PASS (37 checks)**, retaining
identity display/proof coverage and adding captured existing-key publication,
receipts/uncertainty, stale publication/conflict guards and private-data exclusion.
HTTP including publication, storage, sessions and key derivation were mocked; no
external requests or real writes. This supersedes the pending publication browser
rerun above and completes validation for Publish Existing Key, separately from the
recorded **635/635 Node** result. Real crypto/live services, generation/regeneration,
Update DID, removal and migration remain outside this evidence.


## Shared password confirmation — small authentication slice

`password-confirmation-workflow.js` verifies a captured session-key snapshot using
explicit derivation/export/encoding dependencies. `password-confirmation.js`
owns dialog/session/source lifetime, pending state, one-time callback dispatch and
compatibility `verifyPassword` / `confirmWithPassword` entry points.
`password-confirmation-view.js` owns controls, modal lifecycle and feedback. The
same crypto helpers and local password-check algorithm remain in use; there is no
server authentication or identity write in this slice.

Default verification captures the original account/session/key. Custom import
verifiers remain supported independently of the current account password. Preserve
trusted message HTML (callers escape untrusted values), custom confirm labels/classes
and callback(password) behavior. Submit captures the password once before awaiting;
it never rereads a changed input after verification. Enter and click share a pending
lock; a completed callback is never dispatched again, even after rejection.

Cancel, replaced/externally closed modals, changed login/server/storage/key and
optional source guards expire pending callbacks. External modal closure clears
password inputs through a view-owned observer. Session/source expiry leaves Cancel
usable. Verification failures permit explicit retry; confirmed action failure is
reported separately without rerunning that action or closing another modal.
DID regenerate/remove and account export/import callers now supply their source
panel guard. These guards govern confirmation dispatch, not the caller's internal
async operations after dispatch: generation/removal and legacy transfer flows are
not thereby migrated or claimed safe against later session changes.

`CList.state.passwordConfirmation` holds only ID, phase and generic error. Passwords
and verification-key snapshots remain transient, are never logged or stored in
summaries, and are cleared from closed dialog controls. The shared status helper
reports callback failures without replacing a newer modal. Standard button classes
are used while preserving callers' existing confirm-class option.

Fresh checks: **7 focused Node tests passed** with
`node --test tests/password-confirmation.test.cjs`, then
`node --test tests/*.test.cjs` passed **642/642**, no failures or skips. Cases cover
explicit workflow dependencies, current-session verification, false/error retries,
custom import verifier and labels, captured passwords, Enter/click duplicates,
Cancel/replaced/external dialogs, session/server/storage/key/source expiry and
single action dispatch including async failures. App and fixture script paths/
JavaScript syntax were checked separately.

User browser check **pending**:
[Password confirmation](https://localhost:51888/tests/password-confirmation.browser.html).
Expect final **PASS**. Real workflow/controller/view; session storage, derivation,
custom verification, action callbacks and modal shell are mocked. Only synthetic
keys/passwords are used; there are no external requests, actual storage writes or
destructive identity actions. This does not establish real password derivation,
production login, export/import or destructive-operation behavior.
Editor marker: `test 2026-11-20.9`.


User ran `password-confirmation.browser.html` and reported **PASS (21 checks)**:
real workflow/controller/view, default/custom verifier contracts, captured passwords,
Enter/click duplicate guards, Cancel/replaced/external modal rejection, session/
source/key expiry, visible failures/explicit retry, single callback dispatch and
secret-free state. Session storage, derivation, custom verification, actions and
modal shell were mocked; no external requests, real storage writes or destructive
identity actions. This supersedes the pending confirmation browser check above and
completes validation for this small slice, separately from **642/642 Node** results.
Real login, key generation/removal and caller-owned async operations remain outside
this fixture evidence.


## First-time Generate Identity Key — small identity slice

`did-generation-workflow.js` owns explicit first-time key inspection/generation/
encryption and add-if-absent storage. `did-generation.js` captures panel/session/
mode, cross-panel pending locks, accepted storage receipts and read-only recovery.
`did-generation-view.js` owns generation/storage feedback. The Generate Identity
Key button delegates here; confirmed Regenerate Key continues through its separate
legacy function. Key removal, migration and Update DID remain separate.

The first-time path never overwrites an existing stored identity. Existing or
concurrently created keys are inspected/derived and preserved. New keys use the
existing storage facade's `add`, not `put`; AlreadyExists never falls back to an
update. Existing crypto primitives and encrypted record format are unchanged.
Guards are checked after key preparation/generation/encryption and before storage;
accepted adds retain their receipt even if the panel/session later changes.
Client guards cooperate with the storage adapter's add-if-absent contract.

Local mode stores the key without hosted requests. Hosted mode hands the stored
key to the existing publication controller, bound to its exact derived did:key;
a subsequently changed identity cannot be published by that captured generation.
Storage completion and publication completion remain separate. Publication recovery
reuses the same stored key and existing publication receipts/checks; it never
regenerates. Unknown add outcomes offer **Check stored identity**, which only reads
and derives a stored key. Missing storage then offers a separate explicit **Retry
generation**. No automatic key generation/storage retries or identity replacement.
Retained Generate callbacks cannot regenerate after an accepted storage receipt.

`CList.state.identityGeneration` holds only panel ID, phase and error. Private keys
and encryption material remain in transient crypto operations; receipts expose only
didKey/existing. Post-storage failure offers read-only identity refresh while
retaining the stored-key outcome. These guards do not migrate Regenerate Key's
legacy internal lifecycle.

Fresh checks: **24 focused Node tests passed** with
`node --test tests/did-generation.test.cjs tests/did-publication.test.cjs tests/did-identity.test.cjs`,
then `node --test tests/*.test.cjs` passed **650/650**, no failures or skips. Cases
cover local/hosted first-time creation, existing/concurrent key preservation,
encrypted add-only payloads, uncertain storage checks, duplicate/rebuilt panels,
stale session/server/mode/closed panels, post-store failure recovery, explicit
workflow dependencies without DOM and publication of the exact stored identity.
App/fixture script paths and JavaScript syntax were checked separately.

User browser rerun **pending**:
[DID identity and first-time generation](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. Existing cases gain add-only creation, hosted publication
reuse, local-only behavior, storage/publication uncertainty recovery, retained
Generate rejection and stale-session preparation. HTTP/key/storage operations are
mocked; only explicitly mocked add/publication writes are permitted. No external
requests or real writes. Regeneration, removal, migration and real cryptography
are not exercised. Editor marker: `test 2026-11-20.10`.


User reran `did-identity.browser.html` and reported **PASS (48 checks)**, retaining
identity display/proof/publication coverage and adding add-only first-time
generation, storage/publication recovery and private-data exclusion. HTTP including
publication, storage, sessions, key derivation and generation were mocked; no
external requests or real writes. This supersedes the pending generation browser
rerun above and completes validation for this small slice, separately from the
recorded **650/650 Node** result. Regeneration, removal, migration, live services
and real cryptography remain outside this fixture evidence.


## Regenerate Key / confirmed rotation

`did-rotation-workflow.js`, `did-rotation.js` and `did-rotation-view.js` replace
the legacy rotation body. Preparation captures the original encrypted key and
public identity before the shared password prompt; Cancel causes no key change.
The confirmed target, login/server/mode/panel and public key are rechecked before
generation and storage. Linked services (including extension fields) and non-key
aliases come from the latest accepted public document; old did:key aliases and
server-owned KVStore service entries are excluded as before. Metadata read failures
stop rather than silently publishing empty metadata. Local rotation has no hosted
requests. Existing crypto and encrypted key formats remain unchanged.

Replacement storage and publication have separate outcomes. Session-scoped,
in-memory plans retain encrypted replacement snapshots and receipts across panel
rebuilds; no new persistent receipt format is introduced. Unknown storage offers a
read-only check; an accepted replacement offers separate Continue publication.
Unknown publication is checked without replay; continuing publication reuses the
stored replacement, never another generated key. A conflict offers explicit
identity refresh. Successful rotation expires the old action; a subsequent rotation
requires fresh preparation/password confirmation. Shared publication transport
retains HTTP acceptance before response parsing; account/collaboration refresh
failures cannot repeat rotation/publication. No automatic retries or key rollback.
Client checks are cooperative: the storage update API is not compare-and-swap.

Rotation invalidates pending identity reads/proofs. Proof also rechecks its stored
key after verification, rejecting a key changed by another panel. Password
confirmation now returns an owned isOpen/cancel handle and supports a one-time
onCancel notification; existing callers remain compatible. Confirmation guards
govern dispatch; operation guards still govern each asynchronous write boundary.
Private keys stay in crypto operations; ciphertext/plans remain transient and do
not enter `CList.state.identityRotation`, which holds only panel ID/phase/error.

Fresh checks: **40 focused Node tests passed** with
`node --test tests/did-rotation.test.cjs tests/password-confirmation.test.cjs tests/did-publication.test.cjs tests/did-identity.test.cjs tests/did-proof.test.cjs`,
then `node --test tests/*.test.cjs` passed **660/660**, no failures or skips. Coverage
includes confirmation/Cancel, changed targets, metadata preservation, local mode,
partial/uncertain writes, explicit continuation, rebuilt-panel receipts, duplicate/
stale actions, source/session changes and old-key proof rejection. App/fixture
script paths and JavaScript syntax were checked separately.

User browser rerun **pending**:
[DID identity and rotation](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. The existing real-panel fixture now also runs the real
password dialog with a mocked verifier/modal shell and mocked rotation key/storage/
publication operations. It checks cancellation, confirmed targets, metadata,
local mode, storage/publication recovery, retained actions and stale-session writes.
No external requests or real writes; removal/migration and real crypto/authentication
are not exercised. Editor marker: `test 2026-11-20.11`.


User reran `did-identity.browser.html` and reported **PASS (62 checks)**, retaining
identity display/proof/publication/generation coverage and adding confirmed key
rotation, preserved metadata, partial-rotation recovery and private-data exclusion.
HTTP including publication, storage, sessions, key derivation, regeneration and
password verification were mocked; no external requests or real writes. This
supersedes the pending rotation browser rerun above and completes validation for
this small slice, separately from **660/660 Node** results. Removal, migration,
live authentication/services and real cryptography remain outside this evidence.


## Remove DID — confirmed two-part removal

`did-removal-workflow.js`, `did-removal.js` and `did-removal-view.js` replace the
legacy removal body. Preparation captures the original encrypted-key value and
public identity before password confirmation; Cancel performs no delete. Changed
key/public identity/session/panel targets expire the action. Local mode removes
only the stored key and makes no hosted request.

Stored-key and public-document removal have separate, monotonic accepted/absence
receipts. A failed key deletion may still allow the captured public document to be
removed, preserving the former behavior, but completion is never reported until
both steps are acknowledged/confirmed absent. Partial/unknown outcomes offer
**Check removal** (read-only), then a separate **Retry remaining removal** for
unfinished steps. Accepted steps are not replayed. DELETE 404 needs a fresh public
read confirming absence; a missing delete endpoint alone is not success. KV read
errors are not interpreted as an absent private key. Target conflicts offer explicit
identity refresh and fresh confirmation rather than deleting another identity.

Transient session-owned plans survive panel rebuilds. Accepted old completions do
not drive the new panel; explicit checks reconcile receipts. Completion clears
obsolete rotation recovery plans and rebuilds fresh DID controls, enabling future
first-time generation without old receipts. A controls-refresh failure remains an
accepted-removal outcome and offers read-only recovery, never another delete.
No automatic retries, key restoration or actual tool-driven removal was performed.

Migrated generation/publication/rotation/removal coordinate mutation lifetimes;
first-time generation may delegate its expected key to publication. Legacy Update
DID and migration Run dispatch are guarded while another mutation is active and
hold a compatibility guard until their awaited action settles. Their internals
remain legacy and are not claimed fully captured/stale-safe by this wrapper.
Deletion invalidates pending proof/read feedback. The checks are cooperative client
guards, not cross-client/server atomic transactions.

`CList.state.identityRemoval` holds panel ID/phase/error only. Encrypted target
snapshots, public fingerprints and step receipts stay transient. Existing key/DID
record formats are unchanged. No plaintext private keys are needed for removal.

Fresh checks: **40 focused Node tests passed** with
`node --test tests/did-removal.test.cjs tests/did-generation.test.cjs tests/did-publication.test.cjs tests/did-rotation.test.cjs tests/did-identity.test.cjs`,
then `node --test tests/*.test.cjs` passed **669/669**, no failures or skips. Coverage
includes confirmation/Cancel, local/hosted removal, target changes, partial key
failure, uncertain/public DELETE outcomes, fresh-read validation of 404, exact
remaining-step retry, rebuilt panels, mutation coordination and accepted removal
with a failed UI refresh. App/fixture script paths and syntax were checked separately.

User browser rerun **pending**:
[DID identity and removal](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. The existing real-panel/dialog fixture now includes mocked
removal, Cancel, partial/unknown recovery without replay, fresh controls after
completion, local mode and changed targets. All key/HTTP deletions are mocked;
no external requests or real writes. Migration, live authentication/storage and
real cryptography are not exercised. Editor marker: `test 2026-11-20.12`.


User reran `did-identity.browser.html` and reported **PASS (75 checks)**, retaining
identity display/proof/publication/generation/rotation coverage and adding confirmed
and partial removal with private-data exclusion. HTTP including publication and
removal, storage, sessions, key derivation, regeneration and password verification
were mocked; no external requests or real writes. This supersedes the pending
removal browser rerun above and completes validation for this slice, separately
from **669/669 Node** results. Migration, live authentication/storage/services and
real cryptography remain outside this fixture evidence.


## Update DID and public-account selection

`did-update-workflow.js`, `did-update.js` and `did-update-view.js` replace the legacy
Update DID body. Public choices live in controller-owned selection with a safe
`CList.state.identitySelection` projection; checkbox changes use captured keys and
expire when rows rebuild. Checked/data-key DOM tampering cannot choose targets.
Selections survive account-list refresh; source ciphertext versions remain transient.

Captured choices preserve account credentials/extensions while changing only public
flags. Account versions, identity key, page catalog and public DID are rechecked
before writes. Managed service extensions, unmapped public links, non-managed aliases
and catalog endpoints are preserved; unchecked managed Bluesky aliases are removed.
The UI explains that other public links are retained. Malformed/unreadable source
metadata fails visibly before publication. These are client checks, not server CAS.

Per-account visibility receipts and DID publication acceptance are independent.
Partial flag saves remain visible even after publication succeeds. Check update is
read-only; explicit Retry remaining update skips accepted steps. Changed drafts or
reopened panels cannot write the old choices without refreshing/start of a fresh
update. Unknown publication is reconciled without replaying flags/PUT. Newer public
metadata cannot be overwritten by retrying an unaccepted old plan. Accepted/newer
metadata is preserved, with a visible notice when applicable. Fresh unchanged choices
cause no writes. Migrated mutation coordination now includes Update DID; only
migration Run remains behind the compatibility dispatch wrapper.

Fresh checks: **15 focused Node tests passed** with
`node --test tests/did-update.test.cjs tests/did-identity.test.cjs`, then
`node --test tests/*.test.cjs` passed **677/677**, no failures or skips. Cases cover
state-owned/tampered selection, metadata/credential/catalog preservation, stale row
callbacks, partial and lost-response recovery, source/draft/session/panel changes,
duplicate dispatch and explicit workflow dependencies. App/fixture script paths and
JavaScript syntax passed separately.

User browser rerun **pending**:
[DID identity and Update DID](https://localhost:51888/tests/did-identity.browser.html).
Expect final **PASS**. The extended real-panel fixture adds state-owned choices,
credential/service/catalog preservation, managed aliases, partial visibility saves,
remaining-step retry and uncertain publication reconciliation. HTTP, storage,
sessions and crypto remain mocked; no external requests or real writes. Migration
is not exercised. Editor marker: `test 2026-11-20.13`.


User reran `did-identity.browser.html` and reported **PASS (85 checks)**, retaining
prior identity coverage and adding state-owned public choices, captured Update DID,
partial-update recovery and private-data exclusion. HTTP including publication,
storage, sessions, key derivation and identity operations were mocked; no external
requests or real writes. This supersedes the pending Update DID browser rerun above
and completes validation for this slice, separately from **677/677 Node** results.
Migration, live authentication/storage/services and real cryptography remain
outside this fixture evidence.


### Migration preparation and preview

`node --test tests/migration-preparation.test.cjs tests/did-identity.test.cjs`
checks real preparation workflow/controller/view plus existing DID-panel mounting.
Eight preparation tests cover detached local/hosted snapshots, conflict/DID counts,
secret-free state, invalid targets/records, captured inputs, duplicate/cancel/panel
lifetimes, accepted/uncertain registration receipts, explicit retry, state-owned
overwrite consent and one-use snapshot-revalidated handoff. Auth/register/storage,
crypto and execution are mocked; no external requests or actual writes.
`migration-preparation.browser.html` is the dedicated user handoff using real DOM
and extracted modules, with fixture shell/execution. `did-identity.browser.html`
loads the new scripts through its existing panel. User reported PASS for both
fixtures (25 preparation checks, 85 DID checks), with a migration-page display
issue subsequently clarified as plain text. The preparation fixture layout/status
presentation adjustment was visually confirmed by the user. Neither fixture exercises copy/link execution/recovery, live
credentials or real cryptography. A registration checkbox intentionally creates
a destination account during normal-app Preview; the UI explicitly says so.

### Migration execution and recovery

`node --test tests/migration-execution.test.cjs tests/migration-preparation.test.cjs tests/did-identity.test.cjs`
passes 26 tests (11 execution cases). `tests/helpers/migration-execution-fixture.js`
is shared by the execution Node test and `migration-execution.browser.html`.
It runs real execution workflow/controller/view, public identity capture/linking,
shared identity coordination and one-shot publication transport. The hosted success
case also uses real preparation/controller/view; other cases mock the approved
handoff, and the panel shell is a fixture. Accounts, HTTP including writes, KV data
and crypto are mocked; no real external requests or writes.

Coverage includes direct update of approved existing records, no add-409 overwrite
fallback, source and unrelated destination retention, metadata merging, per-step
receipts, partial/lost-reply copies and publications, read-only reconciliation,
explicit remaining-step retries, reusing generated ciphertext, stale source/session
and panel ownership, duplicate/expired callbacks and late accepted writes across
panel rebuilds. The user reported browser PASS: 35 checks, with all external
effects mocked. This is not proof of live
migration, real encryption, atomic concurrency or durable recovery across tab reload,
new source login or expired destination authorization. Existing DID mounting still
runs in the focused integration Node fixture; its prior browser result was 85 checks.


### Login/register panel and account-server selection

`node --test tests/auth-panel.test.cjs` has 9 tests. Seven shared cases in
`tests/helpers/auth-panel-fixture.js` also drive `auth-panel.browser.html` using
real state/controller/view and the application modal shell. Cases cover validation,
state-owned mode/draft server, private captured input, safe labels, password reset,
Local selection, Cancel, same-server behavior, preference persistence failure versus
accepted selection/refresh failure, duplicate/pending/rebuilt/expired guards and
post-login feedback. Two Node cases additionally extract real `submitAuthModal`
and mock its credentials/session/account-setup dependencies to check captured
registration order, duplicate suppression and accepted-login setup failure.
No real auth, registration, preference writes or external requests are made.
The user reported browser PASS: 21 checks, with the stated effects mocked.
Existing credential helpers still own
transport, session installation and seeding; their internal effects and registration
recovery are not proved guarded/cancellable by this fixture.

### Credential verification and session installation

`node --test tests/auth-credentials.test.cjs tests/auth-panel.test.cjs` passes 19 tests.
Nine credential cases in `tests/helpers/auth-credentials-fixture.js` drive both Node
and `auth-credentials.browser.html` (user-reported PASS: 27 checks). They use real
credential/session data workflows, compatibility helpers and form controller/view
with the application shell. Hosted/Local auth, derivation/export, cookies and
sessionStorage are mocked; no actual network/storage writes or real cryptography.
Coverage includes captured routing/Local adapter, username/hash-only requests,
matching username/token/future-expiry validation, registration acceptance surviving
login failure/rebuilt panels, uncertain creation/login-check/explicit retry, late
creation acceptance, stale server/session rejection before install, token-last
saving and readback, key/partial/silent-cookie rollback and incomplete restoration,
private presentation state, concurrent direct registration and unchanged helper
contracts. The form bridge tests mock the combined credential entry point and keep
registration/login/setup order assertions. Post-login setup/seeding, remote session
revocation, reload-persistent receipts and real browser storage failure modes are
outside the mocked evidence. Prior form-only browser PASS: 21 checks.

### Post-login account setup and seeding

`node --test tests/post-login.test.cjs tests/auth-panel.test.cjs tests/public-feed-accounts.test.cjs`
passes 22 tests, including nine setup cases shared with `post-login.browser.html`
through `helpers/post-login-fixture.js`. Real setup workflow/controller/view,
Collab/Annotations/CListBin descriptors and public discovery run with accepted
login/session, HTTP, KV/crypto, account loading, reader and modal shell mocked.
No external requests or actual writes. The user reported browser PASS: 22 checks.
Cases cover all seeds before one refresh, registration-only subscriptions, Local
exclusions, existing account data, partial discovery, retained add/registration
receipts, read-only refresh/check, targeted unknown-registration retry, expired
modal/source/panel ownership and preserved reader navigation/default targets.
The former public-subscription test that matched legacy inline source has been
replaced by captured-descriptor behavior; real registration/login gating and
refresh ordering are asserted in the shared setup cases. Normal-app startup,
logout, live service registrations, real encryption and durable reload recovery
remain outside these fixtures.

### Logout and session restoration

`node --test tests/session-lifecycle.test.cjs tests/auth-panel.test.cjs tests/auth-credentials.test.cjs`
passes 28 tests. Nine lifecycle cases in `helpers/session-lifecycle-fixture.js`
also drive `session-lifecycle.browser.html` (user-reported PASS: 24 checks), using real
workflow/controller/view with cookie/tab storage, key import, account loading,
identity widgets, modal shell, timers and reload mocked. No live calls, actual
writes or reload. An additional Node credential case verifies that a logout epoch
rejects pending direct login installation even when source cookies were empty.
The existing DID fixture mocks startup restoration because its scope is the DID
panel; its earlier browser result does not establish lifecycle coverage.

Cases cover hosted/Local read-only restore, invalid/missing/expired inputs,
import versus account-read failure/retry, superseding reads and captured delayed
callbacks, reader navigation, token-first cleanup and duplicate suppression,
preserved unrelated keys/preferences, failed deletion, expired retry, partial
cleanup, one-time notices and reload-only retry. Existing account-loader source
extraction was updated without changing its behavioral assertions (7/7 passed).
Actual browser cookie policy, cross-tab event delivery, full application reload,
remote revocation and real cryptography remain outside the mocked evidence.

Final lifecycle regression evidence: full Node suite 733/733, zero failures/skips.

### Administrative settings

`node --test tests/admin-settings.test.cjs` passes 10 tests. The shared
`helpers/admin-settings-fixture.js` also drives `admin-settings.browser.html`
(user-reported PASS: 25 checks). Real workflow/controller/view/app metadata run with
HTTP, credentials, Local mode and modal/navigation mocked; no external requests
or actual settings writes. Coverage includes captured app/session headers and
LocalRSS-only issuing URL, dynamic KVStore selection, desktop/mobile expired
picker callbacks, safe schema/Help text, hidden secrets, changed-only Save,
blank-sensitive omission, newer text/secret drafts, immediate one-key boolean
saves, duplicate/rebuilt/stale controls, definite rejection, HTTP acceptance with
missing body, uncertain writes and read-only check/explicit reviewed save. Local
authorization and malformed schemas fail closed. Actual server authorization,
server-side races, reload-persistent recovery, live schemas and full application
navigation are outside the mocked evidence. Full Node regression: 743/743.

### Pane persistence and layout commands

`node --test tests/panes.test.cjs` passes 10 tests. Nine cases shared through
`helpers/panes-fixture.js` drive `panes.browser.html` (user-reported PASS: 23 checks).
The real state/controller/view uses DOM nodes while preference storage,
geometry, viewport/event delivery and feature invalidators are mocked. A further
Node case loads the real initial `interface.js` bridge, runs its boot callback,
checks no restore write, verifies public helpers and preserves annotation/collab
aliases. No external requests or actual preference writes.

Coverage includes legacy serialized flex grows, tiny-value round trips, two
profiles, safe defaults/malformed reads, canonical state independent of styles,
editor-node preservation, snap thresholds, clamped drag and one mouseup save,
changed source/profile cancellation, mobile layout commands, transition/disposal
guards and storage failures. Actual browser geometry/transition event delivery,
full application panes, keyboard and swipe interpretation remain unverified by
these mocks. Full Node regression: 753/753, zero failures/skips.

### Keyboard and swipe navigation

`node --test tests/navigation.test.cjs` passes 11 tests. Ten cases shared through
`helpers/navigation-fixture.js` drive `navigation.browser.html` (user-reported
PASS: 41 checks). Real navigation state/controller/view uses DOM rows while events,
selection, scrolling, reader/session/pane state and annotation editor APIs are
mocked. The additional Node case runs real annotation helper code to check captured
selection and superseded editor-switch rejection. No external requests or writes.

Coverage includes J/K/X bounds/repeats/expanded rows; editing, composition, modifier
and modal suppression; earlier-page selection and shared row expiry; double-click
controls; captured Alt+A and duplicate/stale/failure cleanup; one-action horizontal
and vertical gestures, diagonals, desktop restrictions, multitouch/cancel and
source/reader/pane/selection expiry; mobile reader choices and disposed callbacks.
Native gesture/scroll delivery, actual editor mounting and full application
integration are outside these mocks. Full Node regression: 764/764, zero
failures/skips. Editor marker: `2026-11-20.22`.

### Shared reader action menu

`node --test tests/action-menu.test.cjs` passes 6 tests, sharing
`helpers/action-menu-fixture.js` with `action-menu.browser.html` (user-reported
PASS: 22 checks). Real shared controller/view and reader-menu bridge use literal labels,
captured command definitions and callbacks. Tests cover selected/disabled/missing
commands, arrow/Home/End movement and modified-key exclusion, busy and pending
duplicates, synchronous/asynchronous errors and explicit retry, detached/disposed
callbacks and late errors, definition snapshots, Translate and reader reset/empty
menus. Callbacks, reader state, translation, events and focus recording are mocked;
no external requests or writes. Full reader/service integration, native keyboard
delivery and pop-out/Back/Close/focus-restoration shells are not exercised.

Existing reader-boundary, reader-row-context, LocalRSS and search-provider browser
pages now load the shared menu dependencies before reader-view.js; their earlier
reported PASS results are historical, not fresh checks of this integration.
The full Node suite passed 770/770, zero failures/skips. Script paths/order,
JavaScript syntax and LF/diff checks passed. The user reported browser PASS:
22 checks, with the stated dependencies mocked and no external requests or writes.

### Reader menu pop-out shell

`menu-shell.test.cjs` has 7 cases shared through `helpers/menu-shell-fixture.js`
with `menu-shell.browser.html` (user-reported PASS: 26 checks). Run it with
`node --test tests/menu-shell.test.cjs tests/action-menu.test.cjs`.
Real shell controller/view, action menu, reader bridge and app stacked-modal code
exercise same-node/input preservation, exact original placement, Back/Close/Escape,
Tab boundaries/focus return, old presentation callbacks, replaced/external dialogs,
disposal without focus theft, existing-dialog failure/retry, pending command locks
across surfaces, reader rebuild and reset. Service commands, reader state,
translation, keyboard delivery and mutation notifications are mocked; browser
fixture focus/DOM movement use real browser APIs. No external requests or writes.
Full app layout, native input delivery and live services remain unverified.

Reader browser fixtures and the shared action-menu page now load menu-shell-view.js
and menu-shell.js before reader-view.js. Their previous user-reported passes
remain historical; the new pop-out page provides the focused browser handoff.
Focused shell/shared-menu run passed 13/13; full Node suite passed 777/777,
zero failures/skips. Syntax, inline scripts, local script paths/order and LF/diff
checks passed. The user reported browser PASS: 26 checks, with the stated
dependencies mocked and no external requests or writes.

### LocalRSS Options shared pop-out

`localrss-options-shell.test.cjs` has 7 cases shared through
`helpers/localrss-options-shell-fixture.js` with
`localrss-options-shell.browser.html` (user-reported PASS: 21 checks). The real Options
controller/view, shared shell and app modal retain the same root/input fields,
statistics and pending Mark all lock across surfaces. Cases cover captured
database/headers, Back/focus return, close/replaced/session guards, database
switching and existing-dialog error/retry. Browser checks use real DOM/focus and
the app overlay CSS; Node uses `helpers/menu-shell-dom.cjs`. Transport,
reader/account/session APIs, confirmation, feed/import sections, mutation
notifications and error presentation are mocked; no external requests or writes.
Live services, full app layout and native input delivery are not verified.

Focused command: `node --test tests/localrss-options-shell.test.cjs tests/menu-shell.test.cjs tests/localrss-reader.test.cjs tests/action-menu.test.cjs`.
Passed 89/89. Existing Options test mocks now describe connected roots and load the
shared-shell dependencies; original behavioral assertions remain intact. Shared
shell browser pages load the updated view; earlier PASS results are historical.
Full Node suite passed 784/784, zero failures/skips. Syntax, inline scripts,
script/stylesheet paths and script order, LF and diff checks passed; browser
validation: user-reported PASS, 21 checks, with the stated dependencies mocked
and no external requests or writes.

### P2P chat session lifecycle

`node --test tests/p2p-session.test.cjs` passes 10 cases, shared through
`helpers/p2p-session-fixture.js` with `p2p-session.browser.html` (user-reported PASS: 27 checks).
Real session controller/view and compatibility bridge run; selected cases also run
the real guarded DID installation, signed-send, incoming packet verification and
heartbeat helpers. PeerJS emitters/channels, HTTP, crypto, session values, timers,
message rendering and discussion effects are mocked; no external requests/writes.
Node uses the existing small DOM helper; browser controls use real DOM/synthetic
events. Cases cover one initialization/retry, hidden panel retention, captured
Send/Enter/Shift/composition controls, duplicate pending/open/reconnect callbacks,
same-ID inbound replacement, close/disposal/resource cleanup, source/view expiry,
credential-free summaries and stale asynchronous completions/heartbeat timers.
Live WebRTC, real crypto/key storage, native input, full app, discussion advertise/
end/directory, popup/share and collaboration-card workflows remain unverified.
Full Node suite passed 794/794, zero failures/skips; syntax, inline scripts,
local script paths/order and LF/diff checks passed. The user reported browser
PASS: 27 checks, with the stated dependencies mocked and no external requests or writes.

### Discussion directory and Join controls

`p2p-discussions.test.cjs` shares 8 cases through
`helpers/p2p-discussions-fixture.js` with `p2p-discussions.browser.html` (user-reported
PASS: 30 checks). Run `node --test tests/p2p-discussions.test.cjs tests/p2p-session.test.cjs`
(18/18 passed). Real captured GET/normalization, controller/view, compatibility
wrapper and current-session bridge run. HTTP, session values, Peer dispatch and
the shared error helper are mocked; no external requests or writes. Browser rows
use real DOM with captured callback invocation; Node uses the existing DOM helper.
Cases cover safe detached labels/targets, captured credentials/endpoint, abort and
out-of-order results, service/source/list expiry, login/empty/error/retry, malformed
JSON/records, duplicate pending/accepted peers, visible Join failure/explicit retry,
stale callbacks/completions, unavailable sessions and existing-channel reuse.
Live directory/WebRTC, native input, full app and Create/Leave are not exercised.
Full Node suite passed 802/802, zero failures/skips. Syntax, inline scripts,
local script paths/order and LF/diff checks passed. The user reported browser
PASS: 30 checks, with the stated dependencies mocked and no external requests or writes.

### Discussion Create/Leave receipts and recovery

`p2p-discussion-actions.test.cjs` shares 11 cases via
`helpers/discussion-actions-fixture.js` with `p2p-discussion-actions.browser.html`
(user-reported PASS: 32 checks). Real workflow/controller/view, compatibility entry points
and effects bridge cover captured POST/DELETE payloads, body-independent HTTP
acceptance, validation, pending/rebuilt/stale controls, newer drafts, safe state,
4xx rejection, lost/5xx uncertainty, read-only check and explicit original retry,
accepted-write/local-only recovery, changed conversations/sources, partial close/
refresh failure, one notice, deterministic layout and uncertain Leave heartbeat
pause. HTTP, Peer sessions/channels, cookies, heartbeat, notices and directory
refresh are mocked; no external requests or writes. Browser controls use real
DOM; Node uses the existing helper. Session checks also cover captured heartbeat
endpoint/token and service expiry. Earlier browser passes remain historical.

`node --test tests/p2p-discussion-actions.test.cjs tests/p2p-discussions.test.cjs tests/p2p-session.test.cjs`
passed 29/29. Full Node: 813/813, zero failures/skips. Live service/WebRTC, real
crypto and full app are not verified; directory review cannot prove mutation or
visibility. The user reported browser PASS: 32 checks, with the stated dependencies
mocked and no external requests or writes.

### Chat popup communication

`p2p-popup.test.cjs` has 9 cases shared via `helpers/p2p-popup-fixture.js` with
`p2p-popup.browser.html` (user-reported PASS: 25 checks). Real main/client controllers,
popup view and legacy entry/relay bridge run. Broadcast delivery, windows, session
ownership, sends/collaboration and timers are mocked. DOM controls use synthetic
events. No external requests or writes. Coverage includes channel isolation,
ready/focus reuse, credential-free state, pending/completed duplicate IDs, draft
preservation, relay/title reset, collaboration dispatch, source expiry, popup
reload client identity, old close packets/timers, blocked/direct popup URLs,
keyboard/IME and visible action/channel failures, plus the real compatibility
forwarder and owner close. Existing card rendering remains in the view; card/
collaboration workflow completion, live WebRTC, actual channel/window policy and
full app integration are not verified. Acknowledgements do not prove delivery.

Run `node --test tests/p2p-popup.test.cjs tests/p2p-session.test.cjs`.
Passed 19/19; full Node suite passed 822/822, zero failures/skips. Syntax, inline
scripts, local script paths/order and LF/diff checks passed. The user reported
browser PASS: 25 checks, with channels, windows, sessions, actions and timers
mocked; no external requests or writes.

### Main share/invite card controls

`p2p-cards.test.cjs` shares 8 cases via `helpers/p2p-cards-fixture.js` with
`p2p-cards.browser.html` (user-reported PASS: 24 checks). Real card controller/view
and compatibility wrappers cover literal detached fields, exact URL/reference
metadata, HTML escaping, safe link schemes/popup projections, collection/invite
extensions and anchors, per-card duplicate locks, detached/source/editor guards,
visible error/explicit retry, relay failure and bound editor API dispatch.
Session ownership, editor/reference, import, collaboration, navigation, popup
relay and the shared error helper are mocked; no external requests or writes.
Node uses the existing DOM helper; browser rows invoke captured callbacks.
Legacy API internals/mounting, same-editor newer-draft protection, full app/live
services and outgoing share preparation/broadcast are not exercised.

`node --test tests/p2p-cards.test.cjs` passed 8/8. The user reported browser PASS:
24 checks, with the stated dependencies mocked and no external requests or writes.

Full Node suite passed 830/830, zero failures/skips; syntax, inline scripts,
local script paths/order and LF/diff checks passed.

### Outgoing Share preparation and broadcast

`p2p-share.test.cjs` shares 8 cases via `helpers/p2p-share-fixture.js` with
`p2p-share.browser.html` (user-reported PASS: 28 checks). Real preparation/transport workflow,
outgoing controller/view, legacy wrappers and Create controller run. Peer sends,
sessions, Create transport/presentation and card previews are mocked; no external
requests or writes. DOM sources are real in the browser, simulated in Node.
Coverage includes exact captured metadata/title/excerpt limits, one waiting
selection, duplicate/readiness/source/session/row/discussion guards, Create
receipt gating/explicit recovery, preserved form drafts, direct collection/
annotation extensions and protected protocol fields, same-ID channel replacement,
partial/uncertain send feedback without retry, preview-failure separation, and
the strict synchronous collaboration boolean. Local acceptance is not delivery.

`node --test tests/p2p-share.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-session.test.cjs`
passed 29/29. Live PeerJS/delivery, full Create/editor integration and real
cryptography are not exercised. The user reported browser PASS: 28 checks,
with Peer channels, sessions, Create transport/presentation and previews mocked;
no external requests or writes.

Full Node suite passed 838/838, zero failures/skips. Syntax, inline scripts,
local script paths/order and LF/diff checks passed.

### Ordinary chat message processing/view

`p2p-messages.test.cjs` shares 8 cases via `helpers/p2p-messages-fixture.js` with
`p2p-messages.browser.html` (user-reported PASS: 21 checks). Real preparation/controller/view,
shared one-pass broadcast and legacy message wrappers run. Sessions/resources,
transport, crypto, decoration, popup relay and the error helper are mocked; no
external requests or writes. Node mocks HTML sanitization; browser uses the real
DOMParser sanitizer with real DOM rendering. Cases cover detached IDs/extensions/
sender data, concurrent dedup before verification, legacy generated IDs, true/
false/unknown verification, captured recipients and stale origin/session/DOM
rejection, literal/escaped labels, browser unsafe HTML/URL removal and preserved
allowed formatting, partial sends, relay failure and compatibility dispatch.
Real crypto/key storage, peer-control packets, WebRTC and full app are unverified.

Run `node --test tests/p2p-messages.test.cjs tests/p2p-session.test.cjs` (18/18).
The existing session fixture now supplies a transcript node and loads the message
modules while retaining its source/connection/signing/verification assertions.
Full Node suite passed 846/846, zero failures/skips; syntax, inline scripts,
local script paths/order and LF/diff checks passed. Cancelled signed sends reject
to preserve popup drafts. The user reported browser PASS: 21 checks, including
real sanitizer validation, with the stated dependencies mocked and no external requests or writes.

### Peer discovery and identity-control packets

`p2p-control.test.cjs` shares 8 cases via `helpers/p2p-control-fixture.js` with
`p2p-control.browser.html` (user-reported PASS: 29 checks). Real normalization/controller/view,
dispatcher and legacy wrappers run. Sessions/channels, connect, identity sources,
Follow persistence, popup relay and error helper are mocked; no external requests
or writes. DOM join controls are real in browser and simulated in Node. Coverage:
deduplicated discovery/self/existing/origin guards, malformed packets, detached
identity keys and literal/escaped joins, claim clearing and duplicate identity
rows, captured Follow arguments/fourth guard, pending/replacement/session expiry,
safe exact service URLs, explicit absence, inbound/outbound handshakes, public-only
identity replies, visible errors/explicit Follow retry and stale store getters.
The real session registry additionally tests an inherited-object-key peer ID.
Live discovery, verified DID/crypto, persistent Follow and WebRTC are unverified.

Run `node --test tests/p2p-control.test.cjs tests/p2p-session.test.cjs` (18/18).
Full Node suite passed 854/854, zero failures/skips; syntax, inline scripts,
local script paths/order and LF/diff checks passed. The user reported browser
PASS: 29 checks, with the stated dependencies mocked and no external requests or writes.
Syntax, inline scripts, local script paths/order and LF/diff checks passed.

### Chat identity loading and signatures — user-reported browser PASS

Open `https://localhost:51888/tests/p2p-identity.browser.html` and report PASS/FAIL.
Marker: `test 2026-11-21.11`. Real identity read/codec workflows, controller/view
and compatibility wrappers run with HTTP, encrypted storage and crypto helpers
mocked; no external requests or writes. Checks cover captured hosted/Local reads,
key-version/source guards, coalesced loads, visible errors/retry, private-data
exclusion, URL-safe signature compatibility, stale signing/peer-key rejection and
unsigned/unknown fallbacks. The user reported browser PASS: 25 checks, with the
stated dependencies mocked and no external requests or writes. Normal-app/live
crypto checks remain unverified.

`node --test tests/p2p-identity.test.cjs tests/p2p-session.test.cjs` passed 19/19
(9 identity and 10 session cases). The ninth identity case uses the actual shared
Ed25519 helpers with mocked WebCrypto to verify byte/codec contracts; it does not
verify real cryptography. Full Node suite passed 863/863, zero failures/skips.
The session fixture now settles identity reads before measuring heartbeat traffic.

Node: `tests/p2p-identity.test.cjs`; shared fixture: `tests/helpers/p2p-identity-fixture.js`.

### Discussion heartbeat — user-reported browser PASS

Node: `tests/p2p-heartbeat.test.cjs`; shared cases:
`tests/helpers/p2p-heartbeat-fixture.js`; browser: `p2p-heartbeat.browser.html`.
Open `https://localhost:51888/tests/p2p-heartbeat.browser.html` (marker
`test 2026-11-21.12`) and report PASS/FAIL. Real transport/controller/view and
legacy wrappers use mocked HTTP, timers, session/peer values and feedback helpers;
no external requests, actual timers or writes. Covers captured URL/auth/payload,
one-minute deferred scheduling, overlap prevention, late replacement/stop/source
guards, changed discussion/service/peer, 401 notice/stop, visible HTTP/network
failures and periodic recovery. State excludes credentials and target details.
Live services and complete app integration are unverified.

`node --test tests/p2p-heartbeat.test.cjs tests/p2p-session.test.cjs tests/p2p-discussion-actions.test.cjs`
passed 28/28 (7 heartbeat, 10 session, 11 Create/Leave). Full Node suite passed
870/870, zero failures/skips. The user reported browser PASS: 25 checks,
with the stated dependencies mocked and no external requests or writes.

### Start document from chat — user-reported browser PASS

`p2p-collaboration.test.cjs` uses six shared cases from
`helpers/p2p-collaboration-fixture.js`; `p2p-collaboration.browser.html` adds two
actual browser DOM assertions. Open
`https://localhost:51888/tests/p2p-collaboration.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.13`). Preparation/controller/view and legacy wrapper are
real; collaboration API, sessions and feedback are mocked. Transcript structures
are mocked in shared cases. No external requests or writes. Covers last-15 row
ordering, card/blank exclusion, preserved HTML, captured API/discussion/contents,
duplicate pending commands, empty context, stale source/view/discussion/disposal,
visible failures/explicit retry and state privacy. The browser separately tests
real row capture and removal. Existing collaboration creation, delayed insertion,
editor mounting and invitations remain unverified.

`node --test tests/p2p-collaboration.test.cjs tests/p2p-popup.test.cjs tests/p2p-session.test.cjs`
passed 25/25 (6 new, 9 popup, 10 session). Full Node passed 876/876, zero
failures/skips. The user reported browser PASS: 22 checks, with
collaboration/session/feedback APIs mocked and no external requests or writes.
Collaboration editor internals were not exercised.

### Chat Etherpad link formatting — user-reported browser PASS

`p2p-decoration.test.cjs` shares four cases through
`helpers/p2p-decoration-fixture.js` with `p2p-decoration.browser.html`.
Open `https://localhost:51888/tests/p2p-decoration.browser.html` and report
PASS/FAIL (marker `test 2026-11-21.14`). Node covers detached literal metadata,
legacy case-sensitive first quoted/bracketed HTTPS URL/substring rules, unchanged
nonmatching input and wrapper dispatch with rendering stubbed. The browser adds
actual HTML view/message renderer/sanitizer checks: exact query URL, safe link
attributes, literal sender, existing emphasis and escaped/sanitized popup relay.
Session, transport and feedback/relay helpers are mocked; no external requests
or writes and no links opened. Node does not verify actual DOM rendering.

`node --test tests/p2p-decoration.test.cjs tests/p2p-messages.test.cjs tests/p2p-session.test.cjs`
passed 22/22 (4 new, 8 messages, 10 session). Full Node passed 880/880,
zero failures/skips. The user reported browser PASS: 18 checks, with the stated
dependencies mocked, no external requests or writes, and links not opened.
Live Etherpad is not exercised.

### Summarize — user-reported browser PASS

`summarize.test.cjs` shares seven cases via `helpers/summarize-fixture.js` with
`summarize.browser.html`. Open `https://localhost:51888/tests/summarize.browser.html`
and report PASS/FAIL (marker `test 2026-11-21.15`). Real request/controller and
compatibility APIs use mocked view/account/HTTP/reader/editor dependencies.
Cases cover preserved model/prompts/token calculation, captured endpoint/key,
empty/malformed/HTTP/network responses, duplicate and superseded requests, source/
view/disposal/account guards, stale Load controls, explicit retry and state privacy.
The browser adds actual DOM capture/rendering, nested-output exclusion, literal
generated text, output-specific Load IDs and detached button rejection. The
existing shared-row test now uses the real extracted summary view, replacing its
obsolete function-source slice. No external requests or writes; live AI and editor
mounting are not exercised.

`node --test tests/summarize.test.cjs tests/reader-row-context.test.cjs` passed
10/10 (7 new, 3 shared-row). Full Node passed 887/887, zero failures/skips.
The user reported browser PASS: 32 checks, with HTTP/accounts/reader/editor
effects mocked and no external requests or writes. Live AI and editor mounting
were not exercised.

### Translate — user-reported browser PASS

`translate.test.cjs` shares eight cases through `helpers/translate-fixture.js`
with `translate.browser.html`. Open
`https://localhost:51888/tests/translate.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.16`). Real workflow/controller/view and wrappers use
mocked HTTP, preference storage, accounts, reader/session values and deadlines.
Browser form/toggle DOM runs directly; Node uses the existing small DOM helper.
No external requests, real storage writes or real timers. Cases cover captured
encoded keys and detect/HTML payloads, independent rows, read-without-write
restoration, failed preference saves, disabled/missing-key/en/und fallbacks,
source/key/toggle/deadline guards, expired follow-up detection, HTTP/malformed/
network errors, explicit later recovery, form duplicates and newer-input/account/
preference isolation, literal output and public-state privacy.

`node --test tests/translate.test.cjs tests/action-menu.test.cjs tests/mastodon-reader.test.cjs tests/bluesky-reader.test.cjs`
passed 32/32 across Translate, menus, Mastodon and Bluesky. Full Node passed
895/895, zero failures/skips. The user reported browser PASS: 31 checks, with
HTTP/storage/accounts/reader/deadlines mocked and no external requests or real
writes. Live translation and full reader rendering were not exercised.
Adjacent reader tests mock translation.

### ChatGPT template requests — user-reported browser PASS

`chatgpt-requests.test.cjs` shares seven cases from
`helpers/chatgpt-requests-fixture.js` with `chatgpt-requests.browser.html`.
Open `https://localhost:51888/tests/chatgpt-requests.browser.html` and report
PASS/FAIL (marker `test 2026-11-21.17`). Transport/continuation workflow, captured
request controller and wrapper are real. HTTP, account loading/selection and
sessions are mocked; no external requests or writes. Cases cover the preserved
model/prompt/limits, original endpoint/key, exact chunk history and concatenation,
fail-closed loading, session/key/JSON expiry, HTTP/malformed/unexpected-reason/
nonprogressing responses, explicit later recovery, independent histories,
existing schema/loader/fence helper and credential-free pending state. No form,
editor transfer/mounting or live AI coverage is implied.

`node --test tests/chatgpt-requests.test.cjs tests/summarize.test.cjs` passed
14/14 (7 new, 7 summary). Full Node passed 902/902, zero failures/skips.
The user reported browser PASS: 34 checks, with HTTP/accounts/sessions mocked
and no external requests or writes. Generation form, editor loading and live AI
were not exercised; generation form is the next separate slice.

### Template generation form — user-reported browser PASS

`template-form.test.cjs` shares seven cases through
`helpers/template-form-fixture.js` with `template-form.browser.html`. Open
`https://localhost:51888/tests/template-form.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.18`). Real form/controller/view, request workflow and
loader wrapper use mocked HTTP/account/session/editor/navigation dependencies.
Node uses the existing small DOM helper; browser controls/progress are real.
Shared cases explicitly deliver removal notifications; the browser adds actual
MutationObserver cleanup. Cases cover trimmed custom override/format/fence and
MIME record, duplicates, edited choices and expired continuations, Back/null
settlement, explicit retry/draft retention, source/editor/panel expiry, saved
callbacks, shared-loader noninterference and state privacy. No external requests
or writes; live AI and downstream editor transfer/mounting are not exercised.

`node --test tests/template-form.test.cjs tests/chatgpt-requests.test.cjs`
passed 14/14 (7 new, 7 request cases). Full Node passed 909/909, zero
failures/skips. The user reported browser PASS: 21 checks, with
HTTP/accounts/sessions/editor/navigation effects mocked and no external requests
or writes. Live AI and editor mounting were not exercised.

### Collab document browsing — user-reported browser PASS

`collab-documents.test.cjs` shares seven cases through
`helpers/collab-documents-fixture.js` with `collab-documents.browser.html`.
Open `https://localhost:51888/tests/collab-documents.browser.html` and report
PASS/FAIL (marker `test 2026-11-21.19`). Real list requests/controller/view and
browser bridge use mocked HTTP/accounts/sessions/shared account/URL helpers and
opening hook. Browser DOM rows run directly; Node uses the small existing DOM
helper. No external requests or writes. Covers endpoint/header/server capture,
lazy/default accounts, fail-closed account errors, empty/HTTP/malformed/login
feedback and explicit Retry, literal titles/local-name fallback, superseded and
expired requests, duplicate pending opens, saved rows, captured open arguments,
visible open failures/explicit retry and private state. Actual editor initialization,
connection and WebSocket lifecycle are outside this fixture.

`node --test tests/collab-documents.test.cjs tests/editor-controls.test.cjs tests/editor-references.test.cjs`
passed 25/25. Full Node passed 916/916, zero failures/skips. The user reported
browser PASS: 22 checks, with HTTP/accounts/sessions/shared helpers/opening hook
mocked and no external requests or writes. Editor initialization, connection and
live WebSocket lifecycle were not exercised.

### Collab connection preparation — user-reported browser PASS

`collab-preparation.test.cjs` shares seven cases through
`helpers/collab-preparation-fixture.js` with `collab-preparation.browser.html`.
Open `https://localhost:51888/tests/collab-preparation.browser.html` and report
PASS/FAIL (marker `test 2026-11-21.20`). Real preparation uses mocked server lookup,
dependency loading, source/editor identity and state delivery; no external
requests or writes. Cases cover captured credentials/configuration, local and
explicit-server routing, anonymous defaults, failures/recovery, stale lookup/
load targets, local/remote supersession, commit guards and pending-count draining.
The browser fixture does not exercise the full adapter or actual resource classes.

An eighth Node case loads the real `collab.js` initializer closures with narrow
dependency substitutions and fake Editor/Y.Doc/provider/timer APIs. It
verifies stale dependencies cannot destroy existing resources, read-mode/server/
token/store/element constructor values, and local-start supersession of remote
preparation. It does not verify real TipTap, authentication, provider events,
reference/awareness callbacks, teardown correctness or WebSockets.

`node --test tests/collab-preparation.test.cjs tests/collab-documents.test.cjs tests/editor-references.test.cjs`
passed 21/21. Full Node passed 924/924, zero failures/skips. The user reported
browser PASS: 20 checks, with server/dependency/session/editor-target APIs mocked
and no external requests or writes. Full adapter, provider callbacks, teardown
and live WebSockets were not exercised by the browser fixture.

### Collab provider lifecycle — user-reported browser PASS

`collab-lifecycle.test.cjs` shares eight cases through
`helpers/collab-lifecycle-fixture.js` with `collab-lifecycle.browser.html`.
Open `https://localhost:51888/tests/collab-lifecycle.browser.html` and report
PASS/FAIL (marker `test 2026-11-21.21`). Controller/view are real; resource classes,
map/awareness APIs, timers, session values, reference/feedback APIs are mocked.
Browser status/presence DOM is real; Node uses the small DOM helper. Cases cover
captured provider/editor options, synchronous constructor status, expired old
status/auth/ref/presence/timer callbacks, owned observer/timer disposal and single
destruction, hidden-document preservation and visible-only structural reference
merges, session/DOM expiry, local replacement of remote resources, partial editor
construction failure, cleanup continuation after destroy errors, idempotence,
literal presence/color validation, explicit chrome rebinding and corrupt-ref
feedback. No external requests or writes; live TipTap/Yjs/authentication/provider
reconnect behavior and WebSockets are not exercised.

`node --test tests/collab-lifecycle.test.cjs tests/collab-preparation.test.cjs tests/editor-references.test.cjs`
passed 22/22. Full Node passed 932/932, zero failures/skips. The preparation Node
integration test still runs real Collab initializers with dependency and
resource fakes; it now uses lifecycle-created resources rather than seeded old
aliases and asserts local startup clears the old document identity. The user
reported browser PASS: 22 checks, with Editor/provider/Yjs/timers/session/
reference/feedback APIs mocked and no external requests or writes. Live
collaboration was not exercised.

### Collab formatting toolbar — user-reported browser PASS

`collab-format.test.cjs` shares seven cases through
`helpers/collab-format-fixture.js` with `collab-format.browser.html`. Open
`https://localhost:51888/tests/collab-format.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.22`). Real definitions/controller/view use mocked TipTap
chains/events, ownership and feedback APIs. Browser buttons and active/pressed/
disabled presentation are real; Node uses the small DOM helper. Cases cover all
eight exact chains, captured editor routing, read-only callback guards, expired
owners, rebuilt controls, listener removal/counts, synchronous reentrant dispatch,
command/query failure recovery, failed-detach callback isolation and state privacy.
No external requests or writes; real TipTap and live collaboration are untested.

`node --test tests/collab-format.test.cjs tests/collab-lifecycle.test.cjs tests/collab-preparation.test.cjs`
passed 23/23 (7 new, 8 lifecycle, 8 preparation). Full Node passed 939/939,
zero failures/skips. The preparation integration case uses real formatting
controller/view and fake editor methods, with read-only disabled-state assertions.
The user reported browser PASS: 18 checks, with TipTap/session/editor/feedback
APIs mocked and no external requests or writes. Actual TipTap formatting and
live collaboration were not exercised.

### Collab duplicate-title controls — user-reported browser PASS

`collab-title.test.cjs` shares eight cases through
`helpers/collab-title-fixture.js` with `collab-title.browser.html`. Open
`https://localhost:51888/tests/collab-title.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.23`). Real requests/controller/view use mocked identity
expansion, HTTP/server resolution, session/editor identity, timers and opening/
Enter/paste hooks. Browser warning/title DOM is real; Node uses the small DOM
helper. Covers 500ms debounce, captured server/auth/path, blank/current/404 and
permission-error paths, explicit Retry, old expansion/candidate/timer rejection,
source/editor/panel guards, duplicate opening, newer input and guarded commit,
state-owned Enter, existing connect fallback, queued stale paste, title mirroring,
listener cleanup and public-state privacy. No external requests or writes; real
services, downstream editor connections and body-draft recovery are not covered.

`node --test tests/collab-title.test.cjs tests/collab-preparation.test.cjs tests/collab-format.test.cjs`
passed 23/23 (8 new, 8 preparation, 7 formatting). Full Node passed 947/947,
zero failures/skips. The preparation integration test additionally exercises the
real default title adapter and captured-auth check/open/normalize path with
identity/HTTP/editor fakes; its shared cases now verify optional caller expiry.
The user reported browser PASS: 26 checks, with identity/HTTP/server/session/
editor/timer/opening APIs mocked and no external requests or writes. Live
services and editor connections were not exercised.

### Collab Share panel — user-reported browser PASS

`collab-share.test.cjs` shares eight cases through
`helpers/collab-share-fixture.js` with `collab-share.browser.html`. Open
`https://localhost:51888/tests/collab-share.browser.html` and report PASS/FAIL
(marker `test 2026-11-21.24`). Real transport/controller/view use mocked HTTP,
sessions/documents/chat, clipboard, composer and modal shell. Browser DOM controls
are real; Node uses the small DOM helper. Covers captured metadata/PATCH headers,
literal title/link DOM, known/unknown settings, changed-only/duplicate writes,
accepted/no-body/rejected/uncertain outcomes, explicit GET recovery, rebuilt-panel
locks, stale reads/writes/actions, captured public invite/Post handoff and state
privacy. No external requests, actual clipboard operations or real settings writes.
Composer internals, live authorization and editor/provider operations are excluded.

A ninth Node case runs the actual shared clipboard helper with mocked clipboard
promises, checking stale success/failure suppression and unchanged default feedback.
The preparation file's real Collab adapter case also exercises captured-auth PATCH
and Copy/Chat actions with HTTP/clipboard/chat effects mocked; it does not run the
composer. It also verifies direct share helpers reject an expired connection before
capturing new credentials. The free-variable token fix is checked through actual wiring.

`node --test tests/collab-share.test.cjs tests/collab-preparation.test.cjs tests/collab-title.test.cjs`
passed 25/25 (9 sharing/helper, 8 preparation, 8 title). Full Node passed 956/956,
zero failures/skips. The user reported browser PASS: 27 checks, with
HTTP/session/document/chat/clipboard/composer/modal APIs mocked and no external
requests or real writes. Composer, live authorization and editor/provider
operations were not exercised.


### Collab Post composer

Open `https://localhost:51888/tests/collab-composer.browser.html` (marker
`2026-11-21.25`) and report PASS/FAIL. The real composer/controller/view and
temporary handler exercise safe fallback/rich seeds, delayed initialization,
owned cleanup, retry/draft preservation, duplicate/stale publication completion
and Cancel/newer-editor restoration. TinyMCE, sessions, publishing, timers and
feedback are mocked; no external requests or writes. Real TinyMCE, live
publication and collaboration are not exercised.

`node --test tests/collab-composer.test.cjs tests/publishing-controller.test.cjs tests/collab-preparation.test.cjs`
passed 26/26 (8 composer, 10 publishing controller, 8 preparation). Full Node
passed 966/966 with zero failures/skips. The real Collab adapter preparation case
also exercises composer opening, temporary handler content and Cancel restoration.
User reported browser PASS: 21 checks, with the mocks and limitations above.


### Collab links and invites

Open `https://localhost:51888/tests/collab-opening.browser.html` (marker
`2026-11-21.26`) and report PASS/FAIL. Real opening normalization/controller/view
exercise captured public input, namespace/mode/server validation, literal title
metadata, duplicate/superseded requests, session/editor/surface/disposal guards,
Cancel and visible failure/explicit retry. Selection, connection, sessions and
error modal are mocked; title fields use actual browser DOM. No external requests
or writes. Full editor switching, provider lifecycle, authorization and live
collaboration are not exercised by this fixture. Current helper/controller version
is 2026-12-10.26 with caller-lifetime coverage; earlier results below are historical.

`node --test tests/collab-opening.test.cjs tests/collab-preparation.test.cjs`
passed 17/17 (9 opening and 8 preparation). The preparation test also exercises
real link/invite adapters and captured provider routing with vendor dependencies
mocked. Full Node passed 975/975, zero failures/skips. User reported browser
PASS: 27 checks, with the mocks and limitations above.
Collection/chat document creation and delayed seeding are outside this slice.


### Collab collection/chat creation

Open `https://localhost:51888/tests/collab-creation.browser.html` (marker
`2026-11-21.27`) and report PASS/FAIL. Real workflow/controller/view exercise
captured collection/chat seeds and invites, duplicate locks, namespace/connection
intent guards, literal titles, owned timer/listener cleanup, newer content and
empty-after-edit protection, stale source/editor/resource/disposal rejection,
Cancel and visible failures/explicit retry. Sessions, selection, connection,
helpers, editor APIs, sanitizer, timers, invitations and error modal are mocked.
Title fields use actual browser DOM; no external requests or writes. Provider
synchronization, actual editor/sanitizer behavior and live collaboration are not
exercised. The retained 800 ms delay is not a synchronization guarantee.

`node --test tests/collab-creation.test.cjs tests/collab-opening.test.cjs tests/collab-preparation.test.cjs`
passed 27/27 (10 creation, 9 opening, 8 preparation). Preparation also exercises
the real collection/chat bridge with mocked provider dependencies, captured
invitation routing and stale seed rejection after link opening. Full Node passed
985/985, zero failures/skips. User reported browser PASS: 27 checks, with the
mocks and limitations above.


### Collab header Share/Annotate

Open `https://localhost:51888/tests/collab-header.browser.html` (marker
`2026-11-21.28`) and report PASS/FAIL. Real header controller/view and reference
preparation exercise structural slots/standard controls, captured Share/create
handoff, duplicate locks, exact annotation references, staged load/reveal,
visible failure/explicit retry and stale source/document/menu/disposal guards.
Session, creation/sharing, reference/editor, pane and modal effects are mocked;
header controls use actual browser DOM. No external requests or writes. Full
initialization, editor loading, provider lifecycle and live collaboration are
not exercised by the fixture.

`node --test tests/collab-header.test.cjs tests/collab-preparation.test.cjs`
passed 17/17 (9 header and 8 preparation). Preparation additionally checks the
real Collab header adapter with mocked service/vendor dependencies, exact read
references and session-expired local Share creation. Full Node passed 994/994,
zero failures/skips. User reported browser PASS: 20 checks, with the mocks and
limitations above. Main editor mounting
and content/reference insertion remain separate follow-up work.


### Collab content/reference insertion

Open `https://localhost:51888/tests/collab-content.browser.html` (marker
`2026-11-22.1`) and report PASS/FAIL. Real controller/workflow/view and shared
reference deduplication exercise literal plaintext/HTML and link/via output,
captured structural references/live identity, shared-map mirroring/resync,
corrupt-entry warnings, read-only/stale resource/source guards, reentrant locks
and partial-failure feedback without automatic reinsertion. Editor/source/session/
resource, reference panel and modal/status effects are mocked; maps/JSON are
real. No external requests or writes. Full mounting, TipTap HTML parsing and
live Yjs/provider synchronization are not exercised by this fixture.

`node --test tests/collab-content.test.cjs tests/editor-references.test.cjs tests/collab-preparation.test.cjs`
passed 23/23 (9 content, 6 editor/reference, 8 preparation). Preparation additionally
exercises actual Collab handler routing with mocked vendor dependencies, literal
plaintext, captured reference identity and read-only rejection. Full Node passed
1003/1003, zero failures/skips. User reported browser PASS: 25 checks, with the
mocks and limitations above. Main editor
mounting remains separate follow-up work.


### Collab mounting/reactivation

Open `https://localhost:51888/tests/collab-mount.browser.html` (marker
`2026-11-22.2`) and report PASS/FAIL. Real mount controller/view exercise fresh,
local and remote reactivation, preserved resource/DOM/title identity, duplicate
locks, owned drop bindings, stale source/surface/local/disposal guards, newer
connection/title protection, visible failure/explicit retry and pending-content
failure propagation. Library/local initialization, resource/session/selection,
controls, pending-content loader and modal are mocked. Surface/drop binding uses
browser DOM. No external requests or writes. Full editor switching, actual
TipTap/Yjs/provider lifecycle and live collaboration are not exercised.

`node --test tests/collab-mount.test.cjs tests/collab-preparation.test.cjs`
passed 18/18 (10 mounting and 8 preparation). Preparation also calls the actual
Collab initializer with mocked vendor/service dependencies, checks reuse of local
and remote resources, captured drop binding and pending-content routing. Full
Node passed 1013/1013, zero failures/skips. User reported browser PASS: 28 checks,
with the mocks and limitations above.
The controller guards dispatch/completion, not internals of an already-started
shared content loader. Audit remaining UI/state boundaries after browser testing.


### Native local-page Save

Open `https://localhost:51888/tests/page-store-save.browser.html` (marker
`2026-11-22.3`) and report PASS/FAIL. Real controller/workflow/view, saver registry,
shared Save owner helper and PageStore API exercise captured editor/title/identity/
references, duplicate and stale source/page/session/document guards, accepted-write
isolation, native revision conflicts/metadata retention, newer draft preservation
and metadata-only recovery. IndexedDB transactions, editor/session APIs,
loaded-page setter and feedback helpers are mocked; no external requests or actual
storage writes. Real IndexedDB durability, full Save panel and editor mounting
are not exercised. Native listing/opening and bundle import/export remain separate.

`node --test tests/page-store-save.test.cjs tests/save-panel.test.cjs` passed
23/23 (10 native save and 13 shared Save panel). Full Node passed 1023/1023,
zero failures/skips. User reported browser PASS: 29 checks, with the mocks and
limitations above.


### Native local-page listing/opening

Open `https://localhost:51888/tests/page-store-browser.browser.html` (marker
`2026-11-22.4`) and report PASS/FAIL. Real controller/workflow/view, loader registry,
shared Save owner helper and PageStore list/get APIs exercise literal titles/empty
states, captured reads/native revision/references/latest publication, duplicate/
stale row/source/session/panel/document guards, shared-loader handoff, Cancel,
explicit retry and preserved tool dispatch. IndexedDB reads, editor/session,
shared saved-content loader and import/export effects are mocked; no external
requests or actual storage writes. Real IndexedDB, full editor choice/mounting
and import/export internals are not exercised by this fixture.

`node --test tests/page-store-browser.test.cjs tests/page-store-save.test.cjs tests/editor-load-state.test.cjs`
passed 23/23 (10 native browsing, 10 native Save, 3 shared loader state). Full
Node passed 1033/1033, zero failures/skips. User reported browser PASS: 34 checks,
with the mocks and limitations above.
Bundle import/export internals are the next separate local-page slice.


### Native local-page bundle import/export

Open `https://localhost:51888/tests/page-store-bundle.browser.html` (marker
`2026-11-22.5`) and report PASS/FAIL. Real controller/workflow/view, shared owner
helper and PageStore export/import API exercise full JSON export/handoff,
captured file/policy, whole-bundle validation, skip/replace/duplicate conflicts,
two-pass member-reference remapping, partial/dangling results, accepted/uncertain
receipts, explicit read-only result review and stale source/panel guards.
IndexedDB transactions, file reads, download handoff, editor/session and listing
refresh are mocked. No external requests, downloads or actual storage writes.
Real system file picker, browser download and IndexedDB durability are not tested.
Started imports can finish their original operations after navigation; the guards
prevent stale UI updates, not rollback. Receipts are transient and per File object/
policy/auth session, not durable or content-hash deduplication.

`node --test tests/page-store-bundle.test.cjs tests/page-store-browser.test.cjs tests/page-store-save.test.cjs`
passed 32/32 (12 bundle, 10 browsing, 10 native Save). Full Node passed 1045/1045,
zero failures/skips. User reported browser PASS: 31 checks, with the mocks and
limitations above. This is the final
local-saved-pages slice before item 2, the annotation editor.


### Annotation draft/reference fields

Open `https://localhost:51888/tests/annotation-draft.browser.html` (marker
`2026-11-22.6`) and report PASS/FAIL. Real state/controller/view, editor/native-file
bridges and shared reference deduplication exercise standalone/live target identity,
structural fields/extensions, manual URL registration, convergent references,
unfinished input/conflict protection, stale target/editor/account/session/load
guards, Clear/native round-trip and visible failure/explicit retry. Editor/session/
reference-panel, TinyMCE/body, sanitizer and feedback APIs are mocked. Fields use
browser DOM; no external requests or writes. Actual TinyMCE lifecycle, Send/
publishing and sanitizer behavior are not exercised by this fixture.

Also rerun `https://localhost:51888/tests/file-recognition.browser.html` because
the annotation handler now loads the extracted draft modules. This is a separate
saved-file recognition regression, not live TinyMCE/publication validation.

`node --test tests/annotation-draft.test.cjs tests/annotation-file.test.cjs tests/annotation-publishing.test.cjs tests/file-recognition.test.cjs tests/editor-references.test.cjs`
passed 81/81, including 10 new field/controller cases and the existing native file,
publishing, content recognition and editor/reference regressions. Full Node passed
1055/1055, zero failures/skips. User reported annotation fields browser PASS:
28 checks, plus saved-file recognition PASS with the scope above. TinyMCE
lifecycle and Send controls remain separate slices.


### Annotation description lifecycle

Open `https://localhost:51888/tests/annotation-body.browser.html` (marker
`2026-11-22.7`) and report PASS/FAIL. Real body controller/view and annotation
handler exercise captured unique TinyMCE targets, pending/fallback/native edits,
input/change/undo/redo mirrors, duplicate/stale/session/replacement guards,
fallback/explicit retry, hidden/reactivated resource retention, append rules,
API error propagation and idempotent/best-effort cleanup. TinyMCE/session/editor/
pending-content/reference/feedback APIs are mocked; target/fallback/retry DOM is
real. No external requests or writes. Actual TinyMCE rendering, Send/publication
and full editor switching are not verified by this isolated fixture.

Also rerun `https://localhost:51888/tests/annotation-draft.browser.html` and
`https://localhost:51888/tests/file-recognition.browser.html`: their annotation
body mocks now initialize through the real captured lifecycle. Body/fields fixture
scripts use `2026-11-22.7`; saved-file recognition loads the same body dependencies.

`node --test tests/annotation-body.test.cjs tests/annotation-draft.test.cjs tests/annotation-file.test.cjs tests/annotation-publishing.test.cjs tests/file-recognition.test.cjs tests/editor-references.test.cjs`
passed 91/91, including 10 new lifecycle cases. Existing real editor-switch checks
cover delayed rich startup and native-file delivery to fallback after failed
startup, followed by explicit rich retry without repeated file insertion. Full
Node passed 1065/1065, zero failures/skips. User reported browser PASS:
24 description lifecycle checks, 28 annotation field checks, and saved-file
recognition with the scope above. Send controls were left for the following slice below.


### Annotation Send controls — user-reported browser PASS

Open `https://localhost:51888/tests/annotation-send.browser.html` (marker
`2026-11-22.9`) and report PASS/FAIL. Real Send controller/view, annotation editor
bridge, request/workflow and annotation-server transport exercise private captured
account/target/tags/body/session, state-owned account/privacy choices, retained
private visibility across rebuild/reactivation, duplicate/rebuilt pending locks,
stale account/source/panel guards, visible account-load/retry, accepted/rejected/
uncertain results and newer-draft/safe-return protection. HTTP, accounts/session,
body API, shared picker/feedback helpers and editor switching are mocked; controls
use browser DOM. No external requests or writes. Actual services, TinyMCE and full
editor switching are not exercised. No uncertain write is automatically retried.

Also rerun `https://localhost:51888/tests/file-recognition.browser.html`, which
loads the new Send dependencies with the annotation handler. Body/field fixture
imports and both References fixture script versions are also updated; their
relevant controller/state regressions are included in the Node suite.

`node --test tests/annotation-send.test.cjs tests/annotation-publishing.test.cjs tests/annotation-file.test.cjs tests/annotation-body.test.cjs tests/annotation-draft.test.cjs tests/references-panel.test.cjs`
passed 76/76, including 12 new Send cases. Full Node passed 1077/1077, zero
failures/skips. User reported saved-file recognition PASS. Send initially stalled
because the fixture's browser-event helper awaited the older pending request for
a blocked rebuilt-panel click. This was reproduced with native-style dispatch,
then fixed in the fixture only; 12/12 Send Node cases pass through that dispatch
path. Per-case progress/timeouts now expose hangs. Application code is unchanged;
User reported Send browser PASS, 33 checks, for fixture `2026-11-22.9`.
This completes item 2 within the stated mocked scope.


### Collection draft editor — user-reported browser PASS

Open `https://localhost:51888/tests/collection-draft.browser.html` (marker
`2026-11-22.10`) and report PASS/FAIL. Real `collection-draft-state.js`,
`collection-draft.js`, `collection-draft-view.js` and the collection editor bridge
exercise literal fields/labels, raw member extensions, live draft Save/export API,
reorder/remove/expansion, blank/nested entries, owned-resource/website actions,
retired/detached controls, newer metadata, pending/rebuilt action locks, failures
and explicit retry, session/source/disposal rejection, metadata-only Save identity
reconciliation and superseded mounting. Opening, publishing, file/existing imports,
accounts/session and feedback helpers are mocked; browser controls use real DOM.
No external requests or writes. Full editor switching, file parsing, native storage
and live publishing are not exercised by this fixture.

`node --test tests/collection-draft.test.cjs tests/public-feed-editor.test.cjs tests/collection-entry.test.cjs tests/collection-entry-publishing.test.cjs tests/collection-publishing.test.cjs`
passed 79/79; full Node passed 1088/1088, zero failures/skips. The existing
public-feed editor fixture still exercises actual feed editing, Save/reopen,
ownership routing and captured publication compatibility with transport/storage
mocked. User reported the new browser fixture PASS, 34 checks. Node DOM simulations
remain separate from browser evidence. A normal-app local edit/reorder/return check is also
separate from this fixture, and live saves are not implied by these results.


### Etherpad connection panel — user-reported browser PASS

Open `https://localhost:51888/tests/etherpad-connection.browser.html` (marker
`2026-11-22.11`) and report PASS/FAIL. Real `etherpad_requests.js`,
`etherpad_connection.js`, `etherpad_connection_view.js` and the handler bridge
exercise selected-account URL/key/auth capture, literal names, empty/HTTP/proxy/API/
malformed results, explicit retry and retired callbacks, superseded reads, validated
guest navigation, guest/account precedence, same-iframe hidden/resume, account
replacement, owned teardown and session/detached control rejection. Public state
contains only phase/mode/count. The fixture intercepts iframe `src` assignments;
it does not navigate to test servers. HTTP, accounts/session and legacy Create/
select/Share command internals are mocked. No external requests or writes.

`node --test tests/etherpad-connection.test.cjs tests/editor-references.test.cjs`
passed 16/16; full Node passed 1098/1098, zero failures/skips. User reported browser PASS, 27 checks, at `2026-11-22.11`. The updated dependency
fixture at `2026-11-22.12` is pending a regression rerun. The six existing Node references cases retain guest/API content-reference
checks; they do not establish live Etherpad behavior. Create/author/content-sync/export/Share coverage is in the separate document
fixture below. The connection fixture mocks those commands; its PASS does not
establish their internal behavior. Real iframe loading/editing and full app switching are not exercised.


### Etherpad document operations — user-reported browser PASS

Open `https://localhost:51888/tests/etherpad-document.browser.html` (marker
`2026-11-22.12`) and report PASS/FAIL. Real document transport/workflows/controller/
view, connection modules and editor bridge exercise captured account/key/auth/pad/
author/body, DOM Create/Share controls, duplicate pending locks, exact queued-content
handoff, newer name-input preservation, existing/nonempty-pad welcome-seed exclusion,
partial/uncertain Create recovery, guarded read-then-write append, guest relay bytes,
accepted-only references, visible failures, empty exports and literal Share cards.
HTTP, session, iframe navigation, reference/queued-content/chat/modal effects and
text conversion helpers are mocked. Iframe URLs are recorded without navigating;
no external requests or writes occur. Live Etherpad/proxy behavior, actual iframe
editing, full editor switching, remote concurrency and durable recovery are not
exercised. Plaintext insertion is escaped before HTML append.

Also rerun `https://localhost:51888/tests/etherpad-connection.browser.html`, updated
to marker `2026-11-22.12`. This still mocks document commands and checks connection
behavior; it is distinct from the new document fixture. The earlier `2026-11-22.11`
connection PASS remains recorded (27 checks).

`node --test tests/etherpad-document.test.cjs tests/etherpad-connection.test.cjs tests/editor-references.test.cjs`
passed 28/28. Full Node passed 1110/1110 with zero failures/skips. The real References
Node case now uses the extracted document controller/workflow and actual reference
module with transport/view fakes, retaining guest/account exact-reference coverage.
User reported document browser PASS, 32 checks, and updated connection browser
PASS, 27 checks, at `2026-11-22.12`. No live service test is implied.


### LaTeX connection preparation — user-reported browser PASS

Open `https://localhost:51888/tests/latex-preparation.browser.html` (marker
`2026-11-22.13`) and report PASS/FAIL. Real LaTeX preparation wrapper, shared Collab
preparation and DOM/source capture exercise selected configuration, anonymous/read
contracts, namespace supersession, session/account/title/input/editor/load/switch
expiry, failure propagation and secret-free phase/pending state. Server/library/
namespace/session/commit effects are mocked; no external requests or writes. The
browser fixture does not load the full LaTeX handler or construct CodeMirror/Yjs/
provider resources, exercise callbacks/teardown or verify live collaboration.

`node --test tests/latex-preparation.test.cjs tests/collab-preparation.test.cjs tests/editor-references.test.cjs`
passed 23/23; full Node passed 1119/1119 with zero failures/skips. One additional
Node integration case runs the real `latex.js` connection function with vendor
import/constructors and account/session/DOM APIs mocked, checking expiry before
replacement and captured provider credentials/editor parent. Existing References
checks retain real LaTeX reference routing with injected editor/map APIs. Neither
scope establishes real CodeMirror rendering, live sockets or full editor switching.


### LaTeX resource lifecycle — user-reported browser PASS

The user reported the preparation browser fixture PASS, 20 checks, at
`2026-11-22.13`, with its stated mocked scope.

Open `https://localhost:51888/tests/latex-resource.browser.html` (marker
`2026-11-22.15`) and report PASS/FAIL. Real lifecycle/view and resource-target
ownership exercise captured provider/editor configuration, read-only settings,
retired status/auth/reference/awareness/timer callbacks, hidden document isolation,
literal presence and rebuilt chrome, visible corrupt-reference/auth errors,
partial construction, source expiry during construction, full best-effort cleanup,
idempotent disposal and session/DOM expiry. CodeMirror/Yjs/provider constructors,
timers/session/reference effects are mocked; controls/presentation use browser DOM.
No external requests or writes. The full handler, actual CodeMirror/vendor cleanup,
real sockets and live collaboration are not exercised by this browser fixture.

`node --test tests/latex-resource.test.cjs tests/latex-preparation.test.cjs tests/editor-references.test.cjs`
passed 24/24. Full Node passed 1128/1128 with zero failures/skips. Preparation's
Node integration case now runs the real LaTeX connection function through the new
resource lifecycle, with mocked vendor constructors and dependencies. This does
not establish full application integration or actual provider behavior. Browser
results for the resource fixture remain pending. Compilation/Share/content controls
remain on their existing paths for the following slice.


The user reported the original resource browser fixture failing its presence-color
assertion. The browser serializes `#888` as `rgb(136, 136, 136)`; the Node DOM
originally preserved the raw hex string. Reproduced the failure with CSS color
normalization in the Node fixture, then changed the shared assertion to compare
normalized declarations. No application code changed. Resource Node cases pass
9/9 with normalization; the earlier full Node result above remains the baseline.
User reported updated browser fixture `2026-11-22.15` PASS, 19 checks.


### LaTeX compilation, Share and content controls — user-reported browser PASS

Open `https://localhost:51888/tests/latex-controls.browser.html` (marker
`2026-11-22.16`) and report PASS/FAIL. Real compile transport, controls/controller/
view, source serializers and content/reference commands exercise captured source/
auth, duplicate and rebuilt pending locks, stale results/errors, PDF URL cleanup,
login/service errors and explicit retry, literal Share metadata and guarded Copy,
CodeMirror selection getters, exact live references/extensions, read-only/reentrant
commands, bibliography refresh, partial-failure feedback and reference-map reads.
HTTP, session/resource ownership, CodeMirror, shared maps, clipboard/modal helpers,
text conversion and PDF URLs are mocked. The DOM controls are real in the browser;
no external requests, clipboard changes, downloads or writes occur. Full handler,
actual CodeMirror/Yjs behavior, live compilation and full switching are not tested.

`node --test tests/latex-controls.test.cjs tests/latex-resource.test.cjs tests/latex-preparation.test.cjs tests/editor-references.test.cjs`
passed 34/34. Full Node passed 1138/1138 with zero failures/skips. The existing
References Node case runs the real LaTeX handler/content adapter with editor/map/
session fakes and actual reference collection code. The preparation integration
case retains real connection/resource code with vendor constructors mocked. These
are distinct from a complete app or live-service check. The user reported the controls browser fixture PASS, 28 checks,
at `2026-11-22.16`, with the stated mocked scope.


### Slides saved-layout dialogs — user-reported browser PASS

Open `https://localhost:51888/tests/slides-layout.browser.html` (marker
`2026-11-23.1`) and report PASS/FAIL. Real layout workflow/controller/view, shared
`buildDialogModal` and PageStore APIs exercise captured Save/Rename/Delete,
conditional revisions, layout/record extensions and publication/reference metadata,
Cancel, duplicate locks, accepted/uncertain receipts, read-only review, editor-only
retry, source/modal expiry and newer name preservation. IndexedDB, embedded editor/
session, modal container and mutation delivery are mocked; controls use browser
DOM. No external requests or actual storage writes. The embedded layout decoder/
rendering, real IndexedDB durability and full Slides/Save integration are not tested.

`node --test tests/slides-layout.test.cjs tests/slides-recovery-startup.test.cjs tests/page-store-save.test.cjs`
passed 21/21. Full Node passed 1147/1147 with zero failures/skips. Existing recovery
startup ordering and native Save checks remain separate from the new layout fixture.
No embedded source changed, so no bundle rebuild was needed. Saved-layout initial
refresh and slide import/export orchestration remain on their current paths for
the next stage. User reported layout browser PASS, 23 checks, at `2026-11-23.1`.


### Slides import/export orchestration — user-reported browser PASS

Open `https://localhost:51888/tests/slides-io.browser.html` (marker `2026-11-23.2`)
and report PASS/FAIL. Real IO workflow/controller/view, PageStore and shared dialog
builder exercise captured picker/file bytes/editor dispatch, validation/Cancel,
duplicate/incompatible import locks, HTML/PowerPoint/PDF method binding, stale
completion/error suppression, accepted-import/local-feedback separation, literal
warning reports, partial read-only layout refresh, refresh invalidation and guarded
snapshot-reference callbacks. Picker/file/editor/source/session, IndexedDB, deferred
callbacks and modal container are mocked. No external requests, native pickers,
clipboard changes, downloads or actual storage writes occur. Embedded conversion/
rendering, real filesystem/IndexedDB durability and full mounting/Save/Load are not
exercised. User reported browser PASS, 26 checks, at `2026-11-23.2`; the native fallback
file-input path is not exercised by this fixture.

`node --test tests/slides-io.test.cjs tests/slides-layout.test.cjs tests/slides-recovery-startup.test.cjs`
passed 23/23. Full Node passed 1159/1159 with zero failures/skips. An additional IO
Node case runs the real Slides registry/handler with an injected embedded editor,
checking saver binding, returned PowerPoint completion and old-load UI isolation.
It does not mount the real editor. No embedded source changed or bundle rebuild
was needed. Existing embedded conversion/worker tests remain distinct from these
application-boundary mocks.


### Dropbox initial authorization form — user-reported browser PASS

Open `https://localhost:51888/tests/dropbox-setup.browser.html` (marker
`2026-11-23.3`) and report PASS/FAIL. Real setup factory/controller/view, existing
Dropbox start helper and extracted shared OAuth start workflow exercise captured
fields/private flow data, PKCE wire parameters/offline scopes, duplicate pending
locks, validation/explicit retry, Back/input/session/panel expiry, own-state cleanup,
dynamic-registration/force-login compatibility and secret-free presentation state.
PKCE/registration/storage/navigation/session are mocked. Callback handlers are
explicitly disabled in the fixture. No external requests, redirects, account writes
or real browser-storage writes occur. The fixture does not verify real cryptography,
provider authorization, callback token exchange/persistence or full Accounts panel.

`node --test tests/dropbox-setup.test.cjs tests/account-flows.test.cjs tests/account-panel.test.cjs`
passed 30/30. Full Node passed 1168/1168 with zero failures/skips. One new Node case
runs the real OAuthClient.login bridge with mocked PKCE/session storage/window
navigation and the real runtime strategy selector. The older seven-flow fixture
mocks Dropbox's new view while retaining scoped controller/helper delegation; the
new browser fixture uses its real view and DOM. User reported browser PASS, 19 checks, at `2026-11-23.3`. Callback persistence
and the other initial service setup flows remain separate slices.


### OAuth callback account saving — user-reported browser PASS

Open `https://localhost:51888/tests/oauth-account.browser.html` (marker
`2026-11-23.4`) and report PASS/FAIL. Real callback-save controller/view/workflow,
shared account validator/encryption dispatch/loader, OAuthClient.saveAccount bridge
and shared dialog builder exercise detached payloads, cookie-session capture,
duplicate/accepted receipts, pre-write expiry, accepted-vs-refresh failure,
uncertain-write read-only confirmation, explicit account-only retry, replaced
storage contexts, newer reader/modal protection and secret-free state. Encryption/
keys, KV storage, cookies/session, provider/navigation hooks and modal container are
mocked. No external requests, account writes or actual storage writes occur.

`node --test tests/oauth-account.test.cjs tests/account-state.test.cjs tests/account-panel.test.cjs`
passed 29/29. Full Node passed 1177/1177 with zero failures/skips. The user reported
browser PASS: 21 checks, fixture `2026-11-23.4`. The fixture does not run callback pickup or token exchange, bind a return
to its original authorization issuer, verify real cryptography or exercise live
OAuth/KV services. It captures the session at save invocation. Shared callback
pickup and original-flow issuer binding have their own fixtures below; do not treat
this save-boundary check as coverage for them.


### OAuth callback pickup and original-session binding — user-reported browser PASS

Open [OAuth callback checks](https://localhost:51888/tests/oauth-callback.browser.html)
(marker `2026-11-23.5`) and report final PASS/FAIL. User-reported PASS: 39 checks.
The real pickup controller/view, exchange workflow and original-session save guard
cover single-use receipts, duplicate pickup, malformed/unbound/expired/wrong-session
results, newer-result preservation, captured transport and no automatic exchange
retry, encryption-time expiry and visible handler failures. Storage, fingerprint,
session, exchange HTTP, account encryption and UI effects are mocked. No external
requests or real storage writes. WordPress binding, real cryptography, live OAuth
and full startup/navigation are not exercised by this browser fixture.

`node --test tests/oauth-callback.test.cjs tests/dropbox-setup.test.cjs tests/oauth-account.test.cjs`
passed 28/28; includes real client registration/exchange bridges and cookie capture
with a mocked digest. Full `node --test tests/*.test.cjs` passed 1187/1187, zero
failures/skips. User-reported browser PASS: 39 checks (`2026-11-23.5`). Existing authorizations started
before this change must be restarted: standard callbacks without a binding fail closed.


### WordPress authorization binding — user-reported browser PASS

Open [WordPress authorization binding](https://localhost:51888/tests/wordpress-auth.browser.html)
(marker `2026-11-23.6`) and report final PASS/FAIL. Expected: PASS, 34 checks.
Real authorization controller/view/workflow, existing WordPress form/handler,
callback/relay helpers, shared pickup and account saving are exercised. Tests cover
bound success/denial URLs, subsite matching, single-use receipts, wrong/expired
sessions, duplicate starts, Back/changed input, encryption-time expiry, replay and
substituted result sites, local HTTP relay bytes and scoped failure/explicit retry.
Storage, sessions/fingerprint/random generation, encryption, redirects and UI
effects are mocked. No external requests, redirects or real writes. Live WordPress,
actual cryptography, deployed relay and full startup/navigation are not exercised.
Old in-progress WordPress authorizations without `wp_state` must be restarted.

`node --test tests/wordpress-auth.test.cjs tests/oauth-callback.test.cjs tests/account-flows.test.cjs tests/oauth-account.test.cjs`
passed 36/36. Node additionally executes the actual callback-page shell with mocked
success/denial/legacy/relay effects. Full `node --test tests/*.test.cjs` passed
1196/1196, zero failures/skips. User-reported browser PASS: 34 checks (`2026-11-23.6`).


### Mastodon account setup — user-reported browser PASS

Open [Mastodon account setup](https://localhost:51888/tests/mastodon-setup.browser.html)
(marker `2026-11-23.7`) and report final PASS/FAIL. Expected: PASS, 28 checks.
Real setup controller/view/factory and OAuth helper, shared account-save controller,
workflow, validator and loader. Covers literal titles/exact manual account fields,
validation, guarded OAuth, mutual duplicate locks, Back/input/session expiry,
rebuilt forms and recovery locks, accepted-write refresh-only recovery, uncertain
write checks/explicit retry, newer drafts/readers, detached controls and safe state.
OAuth login, key/encryption/session/KV, reader/post-options and panel navigation are
mocked; no external requests, redirects or real writes. Live Mastodon, actual crypto,
OAuth transport and full account-panel integration are not exercised.

`node --test tests/mastodon-setup.test.cjs tests/account-flows.test.cjs tests/oauth-account.test.cjs tests/account-state.test.cjs tests/account-panel.test.cjs`
passed 47/47 with zero failures/skips. User-reported browser PASS: 28 checks
(`2026-11-23.7`). Per the user's
2026-11-23 direction, only immediately relevant Node tests were run; the full sweep
is deferred and no current full-suite pass is claimed.


### Blogger account setup — user-reported browser PASS

Open [Blogger setup](https://localhost:51888/tests/blogger-setup.browser.html)
(marker `2026-11-23.8`) and report final PASS/FAIL. Expected: PASS, 25 checks.
Real Blogger setup controller/view/factory, shared form lifetime and recovery,
account-save workflow/validator/loader. Covers exact configuration/title fallback,
validation, safe help links/current origin, duplicate/remount locks, Back/session/
input expiry, accepted-write refresh-only recovery, uncertain-write checking and
explicit retry, detached controls and newer draft/reader protection. Session,
key/encryption/KV, post options and panel navigation are mocked; no external
requests, authorization, redirects or real writes. Google authorization still
happens only when publishing. Live services, real cryptography and full account-panel
integration are not exercised.

`node --test tests/blogger-setup.test.cjs tests/mastodon-setup.test.cjs tests/account-flows.test.cjs tests/blogger-publishing.test.cjs tests/oauth-account.test.cjs`
passed 44/44 with zero failures/skips. This includes Mastodon's 28 assertions after
extracting the common lifecycle/feedback into `account-setup.js` and
`account-setup-view.js`; its current fixture now carries marker `2026-11-23.8`.
The earlier Mastodon browser PASS above was on `.7`; the shared extraction has Node
regression coverage; the shared lifecycle is now also covered by the user-reported
Blogger browser PASS: 25 checks (`2026-11-23.8`). The full sweep remains deferred.


### WordPress setup form — user-reported browser PASS

Open [WordPress setup form](https://localhost:51888/tests/wordpress-setup.browser.html)
(marker `2026-11-23.9`) and report final PASS/FAIL. Expected: PASS, 17 checks.
Real setup controller/view/factory and existing bound authorization workflow cover
blank/unsafe site validation and normalization, duplicate/remount pending locks,
detached controls, Back/raw-input/hidden/session expiry, inline owned errors,
explicit retry, redirect controls and secret-free presentation state. Cookie
sessions, fingerprint/random generation, redirects and storage are mocked; no
external requests, redirects or real writes. Live WordPress, actual cryptography,
deployed relay and full account-panel integration are not exercised.

`node --test tests/wordpress-setup.test.cjs tests/wordpress-auth.test.cjs tests/account-flows.test.cjs`
passed 21/21 with zero failures/skips. Existing bound authorization fixture's 34
assertions still pass in Node; its current browser marker is also `.9`, with the
historical user PASS on `.6` recorded above. User-reported setup browser PASS:
17 checks (`2026-11-23.9`). The full sweep is deferred.


### Collab account setup — user-reported browser PASS

Open [Collab setup](https://localhost:51888/tests/collab-setup.browser.html)
(marker `2026-11-23.10`) and report final PASS/FAIL. Expected: PASS, 26 checks.
Real workflow/controller/view/factory and registration transport with shared account
save/loader/recovery. Covers captured registration endpoint/auth/DID, unchanged
Collab account fields, URL validation, preflight expiry, duplicate/remount locks,
accepted/uncertain registration receipts, explicit service retry, malformed accepted
response continuation, account-only retry, read-only account checks/refresh and
newer draft/reader/detached-control guards. HTTP, cookie sessions, key/encryption/KV
and panel effects mocked; no external requests or real writes. Live registration,
actual crypto, WebSocket/editor connection and full account-panel integration are
not exercised. An uncertain registration requires checking the server externally
before the explicit retry; no registration-status read API is assumed.

`node --test tests/collab-setup.test.cjs tests/account-flows.test.cjs tests/oauth-account.test.cjs tests/post-login.test.cjs`
passed 34/34 with zero failures/skips. User-reported browser PASS: 26 checks
(`2026-11-23.10`). Full sweep deferred.


### Annotate account setup — user-reported browser PASS

Open [Annotate setup](https://localhost:51888/tests/annotate-setup.browser.html)
(marker `2026-11-23.11`) and report final PASS/FAIL. Expected: PASS, 29 checks.
Real workflow/controller/view/factory, shared registration lifecycle and account
save/loader/recovery. Covers credential-free health reads, captured registration
auth without a request body, 204 success, exact fields/default permissions, literal
default labels and custom selection, stale startup-probe rejection, validation,
health retry, duplicate/remount locks, source/input/Back expiry, retained accepted
registration, explicit uncertain-service retry and read-only account confirmation.
HTTP, sessions, key/encryption/KV and panel effects are mocked; no external requests
or real writes. Live registration, real crypto, annotation editor and full account
panel integration are not exercised. Uncertain service retry requires external
review; no registration-status read endpoint is assumed.

`node --test tests/annotate-setup.test.cjs tests/collab-setup.test.cjs tests/account-flows.test.cjs tests/oauth-account.test.cjs tests/post-login.test.cjs`
passed 42/42 with zero failures/skips. Collab's 26 fixture assertions pass after
extracting shared ownership/receipts into `account-registration-setup.js`. Its
current browser marker is `.11`; the user-reported Collab browser PASS above was
on `.10`. User-reported Annotate browser PASS: 29 checks (`2026-11-23.11`).
The full sweep is deferred.


### Discord account setup and channel management — user-reported browser PASS

Open [Discord setup/channels](https://localhost:51888/tests/discord-setup.browser.html)
(marker `2026-11-23.12`) and report final PASS/FAIL. Expected: PASS, 35 checks.
Real subscription/admin controllers, requests, views, factory/edit decorator and
shared account save/loader APIs. Covers captured directory auth, literal names,
add-only subscriptions, exact captured removal keys, pre-delete metadata checks,
duplicate/stale row/session/token/surface rejection, accepted-write refresh-only
recovery, uncertain subscription confirmation, admin payload/encoded targets,
partial guild-list failure, read-only review/explicit decisions and newer admin
draft preservation. Relay HTTP, cookies/session, KV/encryption and account/reader
effects mocked; no external requests or real writes. Live Discord/relay, actual
encryption and full account-form/reader integration are not exercised.

`node --test tests/discord-setup.test.cjs tests/account-flows.test.cjs tests/discord-publishing.test.cjs`
passed 27/27 with zero failures/skips. User-reported browser PASS: 35 checks
(`2026-11-23.12`). Full sweep deferred. Uncertain admin commands require a successful read-only review before
an explicit keep/retry decision; review does not prove backend exactly-once behavior.


### Personal Options — user-reported browser PASS

Open [Personal Options](https://localhost:51888/tests/personal-options.browser.html)
(marker `2026-11-23.13`) and report final PASS/FAIL. Expected: PASS, 26 checks.
Real preferences/controller/workflow/view, WebMention preference helper, theme
application, account transfer handoff and file parser. Covers no-write initialization,
literal host, persisted preference formats, TinyMCE content style add/remove,
storage/display failures, display-only retry, duplicate/replaced/hidden controls,
export/import confirmation and picker contracts, escaped source metadata, stale
file/password callbacks and accepted-import refresh-only retry. Storage, TinyMCE
documents, sessions/passwords, transfer APIs, account refresh, picker and history
mocked; no external requests, real writes, downloads or navigation. Actual TinyMCE,
transfer data encryption/storage/download internals and full app startup are not
exercised.

`node --test tests/personal-options.test.cjs tests/password-confirmation.test.cjs`
passed 18/18 with zero failures/skips. Node additionally executes the real early
theme bootstrap with mocked storage, including read denial. User-reported browser
PASS: 26 checks (`2026-11-23.13`). Full sweep deferred.


### Captured account export/import — user-reported browser PASS

Open [Account transfer](https://localhost:51888/tests/account-transfer.browser.html)
(marker `2026-11-23.14`) and report final PASS/FAIL. Expected: PASS, 30 checks.
Real export/import workflows, compatibility APIs, private import receipt controller
and Options recovery. Covers native v1/empty legacy input, detached ciphertext and
cookie identity, source expiry before download, destination/password/duplicate-key
validation, preserved existing/concurrent keys under add-only storage, partial
accepted receipts, read-only uncertain-write checks, explicit remaining-step retries,
session/key-version/caller expiry, no retargeting after an accepted in-flight write,
duplicate confirmation rejection and fail-closed storage reads. Storage, cookie
sessions/key versions, crypto, confirmation and download handoff are mocked; no
external requests, real writes or downloads. Actual crypto, Local/hosted adapter
durability and full Options/application integration are not exercised.

`node --test tests/account-transfer.test.cjs tests/personal-options.test.cjs tests/password-confirmation.test.cjs`
passed 29/29 with zero failures/skips. Personal Options' 26 mocked assertions still
pass; its current browser marker is `.14`, while the prior reported PASS was `.13`.
User-reported account-transfer browser PASS: 30 checks (`2026-11-23.14`).
The full sweep remains deferred.


### Existing-account reauthorization — user browser PASS

Open [Existing-account reauthorization](https://localhost:51888/tests/account-reauthorization.browser.html)
(marker `2026-11-23.15`) and report final PASS/FAIL. Expected: PASS, 23 checks.
Real schema form, reauthorization controller, Mastodon/Dropbox hooks and helpers,
OAuth client/start bridge. Covers full detached request metadata, hook parameter
compatibility, duplicate/rebuilt locks, session/hidden/closed/raw-input/manual-token/
public-checkbox guards, edit-and-revert and replacement-node expiry, inline errors,
explicit retry and owned OAuth state cleanup before an expired redirect. Cookie
session, fingerprint, registration, PKCE, session state and navigation are mocked;
no external requests, real writes or redirects. Callback exchange/account saving,
actual cryptography, live OAuth and full panel integration are not exercised.

`node --test tests/account-reauthorization.test.cjs tests/account-panel.test.cjs tests/dropbox-setup.test.cjs tests/mastodon-setup.test.cjs`
passed 40/40 with zero failures/skips. The existing Discord account-panel test now
loads its extracted decorator view dependency and keeps its original assertions.
User-reported browser PASS: 23 checks. The full sweep remains deferred.


### OAuth reauthorization round trip — user-reported browser PASS

Open [OAuth reauthorization round trip](https://localhost:51888/tests/oauth-reauthorization.browser.html)
(marker `2026-11-23.16`). Expected: PASS, 28 checks.
Real schema form, authorization start, callback exchange/pickup, Mastodon/Dropbox
handlers, account-save workflow/controller/view and account validator/writer.
Covers initial creation versus existing updates, latest extension preservation,
captured form choices, rotated/omitted Dropbox refresh tokens and app-key ownership,
removed/corrupt/replaced-type accounts, read failures/explicit retry, metadata
changes during encryption, original-session expiry and uncertain-write read-only
confirmation. The fixture calls the real exchange workflow with a mocked transport;
it does not navigate through callback.html or execute startup/popup routing.
Session, fingerprint, registration, PKCE, HTTP/token transport, KV, encryption,
navigation and reader effects are mocked. No external requests, redirects or real
storage/account writes. Real crypto, live OAuth and full account-panel integration
remain unverified. A pre-write comparison is not atomic cross-client concurrency control.

`node --test tests/oauth-reauthorization.test.cjs tests/oauth-account.test.cjs tests/oauth-callback.test.cjs tests/account-reauthorization.test.cjs tests/dropbox-setup.test.cjs tests/mastodon-setup.test.cjs`
passed 55/55, zero failures/skips. The new fixture has 28 assertions across nine
Node cases; user-reported browser PASS: 28 checks at `.16`. Full sweep remains deferred.


### Overlapping account-save refreshes — user-reported browser PASS

Open [OAuth callback account saving](https://localhost:51888/tests/oauth-account.browser.html)
(marker `2026-11-23.17`). Expected: PASS, 28 checks. The earlier `.4` result was
21 checks; the extended fixture adds overlapping refresh success/failure and
provider-hook completion cases. Real shared saver/controller/view, account
writer/loader and OAuthClient save bridge; KV, crypto, session, navigation,
provider effects and modal container mocked. No external requests or real writes.
Callback pickup/exchange, original-flow binding, actual crypto, live OAuth and
full application integration are not exercised by this save-only fixture.

Older list responses and failures must not replace newer lists, status, dialogs
or navigation. Accepted older writes remain accepted and support explicit
refresh-only recovery. Started provider hooks cannot be cancelled by these guards.
The refresh sequence belongs to one shared saver instance; it does not coordinate
all application callers that independently install account lists.

`node --test tests/oauth-account.test.cjs tests/oauth-reauthorization.test.cjs tests/oauth-callback.test.cjs tests/account-reauthorization.test.cjs tests/mastodon-setup.test.cjs tests/dropbox-setup.test.cjs tests/blogger-setup.test.cjs tests/collab-setup.test.cjs tests/annotate-setup.test.cjs`
passed 82/82, zero failures/skips. User-reported browser PASS: 28 checks at `.17`. The later full-sweep result is recorded below.


## Refactor closing validation — 2026-11-23

The user reported PASS for both integration follow-ups: OAuth reauthorization
round trip (`.16`, 28 checks) and overlapping callback account-save refreshes
(`.17`, 28 checks). Their external effects are mocked; these are not live OAuth,
real cryptography or complete startup/application evidence.

The subsequently authorized full command `node --test tests/*.test.cjs` passed
**1288 tests**, with **0 failures, 0 skips and 0 cancellations**. This runs the
top-level Node suite; it does not run browser fixtures, Python backend tests or
external services. No Python/backend/bundle changes were made in this follow-up.
Do not rerun this unchanged passing suite without a new reason.

A static inventory of index.html, callback.html and 107 browser fixtures found
1149 local script references, no missing targets and no duplicate script paths
within a page. Selected dependency groups are ordered correctly. interface.js
remains the final external script tag; its existing non-deferred startup behavior
was preserved. This inventory is not execution of the pages or every load-order
permutation. Read-only localhost HTTPS checks returned 200, correct HTML/JavaScript
content types and exact current disk bytes for the main page, oauth_account.js
and both integration fixtures. No browser was operated by the agent.

Focused review covered the native page Save/open handoff, collection live-draft
bridge, annotation body/Send integration, Etherpad/LaTeX editor bridges, Slides IO,
account callback/save recovery and Options transfer. No additional blocker was
identified within those reviewed handoffs. The saver-local refresh ordering does
not coordinate every independent account-list caller; provider hooks already
started cannot be cancelled. This is not a claim that all application integration
or live services are verified.

### Final normal-application checks — user pending

Use [the normal CList application](https://localhost:51888/) with editor marker
`2026-11-23.17`. These checks are distinct from the mocked fixtures:

1. Load saved annotation/collection files, including misleading extensions. Check
   editor choices, citation fields and Cancel/overwrite behavior with an existing draft.
2. With disposable local content, Save to My Pages and reopen it. Check title/body/
   references and revision behavior; confirm import/export Cancel preserves the draft.
3. Switch among the editors you normally use, retaining drafts and references.
   In annotation/collection editors, edit fields, reorder items and open the Send/
   publishing choices without submitting. Check Slides IO and layouts if used.
4. Navigate Accounts and Options: open existing/add-account forms, edit and cancel,
   close/reopen controls and check visible validation. Do not treat this as a real
   OAuth test; authorization/token exchange and live writes remain separate checks.
5. Exercise pane resizing/mobile layout, keyboard navigation, menus and Back/Close.
   Report any console error with the triggering steps, and distinguish skipped
   editor/service checks from those actually completed.

Real IndexedDB durability, vendor editor behavior, native file pickers/downloads,
live OAuth/crypto and provider synchronization remain outside the automated mocks.
Do not authorize real publication or destructive service actions as part of this
smoke check. Commit/push still require the user's instruction.


## Post-merge verification — 2026-11-23

At upstream commit `d7e165d`, `node --test tests/*.test.cjs` passed **1396 tests**,
zero failures/skips/cancellations. This supersedes earlier totals as the latest
Node result, without changing their historical evidence. No browser, live-service
or Python backend tests were run in this sweep. Normal-application checks remain
pending. New upstream features are not covered by the earlier refactor-completion
claim: calendar browsing/subscriptions/ICS, Event and gRSShopper Post editors,
and reusable inline editor panes must be assessed on their own current code/tests.

Additional Node modules: `calendar.test.cjs`, `calendar-ics.test.cjs`,
`calendar-browser.test.cjs`, `calendar-browser-view.test.cjs`,
`calendar-subscription.test.cjs`, `calendar-subscriptions.test.cjs`,
`event-editor.test.cjs`, and `grsshopper-editor.test.cjs` under `tests/`.
Their simulated DOM, service and storage evidence is not proof of live calendar
publication, real TinyMCE rendering or remote gRSShopper writes.


## Calendar session-boundary regressions — 2026-11-23

`node --test tests/calendar-session.test.cjs tests/calendar.test.cjs tests/calendar-browser.test.cjs tests/event-editor.test.cjs`
passed 75/75, zero failures/skips. The 11 new cases use the real collection-session
validation, calendar save/publication modules and storage facade. Encryption,
record reads, storage adapter writes and HTTP are mocked; no external requests
or real writes. They cover server/username/token/caller expiry during encryption
and event reads, already-expired publication, and unchanged successful payloads.

Calendar saves assert their original session again after encryption, before put.
Calendar publication captures the session server/token/username before reading
events and revalidates before dispatch. Existing view/controller error handling
remains responsible for feedback. Already-dispatched requests cannot be cancelled
by these checks. Browser/live-service checks and a new full sweep were not run;
1396 remains the earlier full-suite count, not the new targeted count.


## gRSShopper publication completion guards — 2026-11-23

`node --test tests/grsshopper-editor.test.cjs` passed 26/26, zero failures/skips.
Eight new delayed-result cases cover Clear, body/description/title edits, account/
session changes, editor switching and Publish-panel rebuilding. The real editor
handler and pane switcher use simulated DOM/TinyMCE and mocked publication/upload
APIs; no external requests or real writes. Existing successful publication and
queued-upload cases remain passing. Browser/vendor/live-service checks were not run.

Publication captures the post object/metadata, body/description, account, session,
editor and view generation. A shared pending lock prevents rebuilt controls from
starting another request. Accepted results are retained in a private, transient
receipt even when the draft expires; stale completion does not adopt the post ID
or trigger queued uploads. Automatic upload also requires the originally captured
queued selection. The receipt is not durable or a user-facing recovery screen.
Started service requests are not cancelled. Cache query: grsshopper-editor.js `.19`.


## Calendar caches/ranges and queued upload regressions — 2026-11-23

`node --test tests/calendar-subscriptions.test.cjs tests/calendar-browser.test.cjs tests/grsshopper-editor.test.cjs tests/calendar-ics.test.cjs`
passed 81/81, zero failures/skips. Nine new cases cover feed/session/server cache
identity, superseded/cleared/expired reads, overnight/multi-day/all-day overlap
with exclusive ends, and older uploads completing after a new selection, Clear,
account change or session expiry. HTTP, storage, uploads and vendor editor effects
are mocked; no live requests or writes. Browser/live-service checks were not run.

Subscription cache identity includes the captured OAuth issuer session, account
key, feed URL and proxy. Request tickets reject superseded completions and clearing
expires pending tickets. Cache data/credentials remain module-private and unpersisted.
Calendar display uses interval overlap; a missing all-day end means one local day,
a missing timed end means a point event. Date-only all-day bounds use local dates.
Queued upload completion clears only its original still-owned selection. A per-
selection pending lock prevents duplicate dispatch; old failures cannot replace
current feedback. Started uploads are not cancelled or automatically retried.
Changed application scripts use cache marker `2026-11-23.20`.


## Slide editor views — browser pending (2026-11-23.21)

Open [Slide editor views](https://localhost:51888/tests/slides-views.browser.html).
Expected: PASS, 15 checks. Then inspect all four layouts using the View selector;
drag slides in the sorter, use Ctrl/Cmd/Shift selection and move controls, and
verify that switching back preserves the selected slide, its content and notes.
Double-click or press Enter on a sorter thumbnail to return to Slide only.
Outline is a selectable text overview, not a second text editor.

The fixture uses the real rebuilt embedded editor, locally served vendor modules,
local Yjs data and browser DOM. It does not connect a provider or write storage.
Browser layout, actual vendor integration and drag events remain user-pending.
No browser was operated by the agent. Ordinary CList Slides uses the same bundle.

`npm --prefix slides/clist-slides-poc run build:embed` completed successfully.
`node --test tests/slides-views.test.cjs tests/slides-find-replace.test.cjs tests/slides-layout.test.cjs tests/slides-io.test.cjs tests/slides-recovery.test.cjs tests/slides-recovery-worker.test.cjs tests/slides-recovery-startup.test.cjs`
passed 42/42, zero failures/skips. Four new Node cases cover view selection/guards,
outline updates/literal text, stale cleanup and sorter-grid hit testing using a
simulated DOM. Existing slides recovery, IO, layout and find/replace tests remain
passing; the startup fixture accepts the new cache-query format without weakening
its recovery assertions. This is a focused run, not a new full-suite result.


### Slides canvas cleanup — browser pending, 2026-11-23.22

The slide label, interaction hint, dimensions and object count now live in the
editor information footer outside canvas-space. The slide viewport and the notes
area (in Slide + notes) remain in canvas-space. Text buttons, including generated
dialog/thumbnail controls, include btn-small. Icon-only toolbar behavior is retained.
The embedded bundle was rebuilt successfully. Six focused view/startup Node tests
passed. Open tests/slides-views.browser.html at marker `.22`: expected PASS, 18
checks, then inspect footer/canvas spacing manually. Browser evidence pending.


### Slides rail simplification — browser pending, 2026-11-23.23

Add slide/Duplicate now use the standard compact btn-small sizing without the
full-width btn overrides. Thumbnail frames have one square-cornered outline,
coloured for selection, with the slide number at the upper left outside the frame.
The up/down buttons and canvas-bottom (including dimensions/object counts) are
removed from markup and rendering. Reordering remains available through dragging
and Alt+Up/Down; the existing thumbnail/multiple-selection browser fixtures now
use that keyboard path instead of removed buttons. No browser results claimed.
The embedded build and six focused view/startup Node tests pass. Run
slides-views.browser.html at marker `.23` (18 checks), then inspect compact
buttons/frame spacing and sorter dragging. Earlier `.21`/`.22` descriptions are
historical and superseded by this layout update.


Slides views fixture correction `.24`: the `.23` text-button assertion incorrectly
counted the Material Icons ligature `search` as a text label. The check now excludes
icon markup while still requiring btn-small on text buttons and reports offending
labels. PASS/FAIL is above the editor, failures include message plus stack, and
module loading is caught visibly. Application bundle is unchanged at `.23`.
Expected remains 18 checks; browser rerun pending. Inline script syntax checked.


Slides rail/footer `.25` supersedes prior button sizing requests: Add slide and
Duplicate use class=btn, Delete uses btn btn-secondary, with no rail-specific
button sizing overrides. The SLIDES heading is removed. Remaining footer metadata
stays mounted for existing control references but is hidden with display:none.
The rebuilt bundle and six focused Node checks pass. Browser fixture `.25` expects
21 checks (browser pending); `.24` previously passed 18 user-reported checks.


## Shared compact-button styling — browser pending, 2026-11-23.26

Compact actions use `.btn-small` as a complete style, sharing the `.btn` base
appearance/padding/radius/margins and hover/disabled/active behavior, with 0.8rem
text. Transfer rows, Slides controls and legacy compact account/navigation,
collection, chat and modal actions opt into the class. Container-specific action
font-size/padding overrides were removed. Layout, icon artwork/thumbnail frames
and vendor-owned widgets retain separate geometry. No data contracts changed.

Embedded Slides build succeeded. The full `node --test tests/*.test.cjs` run
passed 1428/1428, zero failures/skips. The web-page view test now expects btn-small;
its behavior assertions remain unchanged. This is Node evidence, not visual proof.
Open slides-views.browser.html at `.26`: expected PASS, 21 checks. In the normal
application, also inspect editor transfer choices, Accounts/Options, collection
choices and chat cards for uniform compact actions. No browser/live-service
checks were run by the agent. Prior layout/class instructions are superseded.


## Slides two-level menus — browser pending, 2026-11-23.27

Slides defaults to Slide only. The top menu starts with View and New Slide;
both menu rows use the same slide-menu-bar/tools classes. The default lower
row contains Add Slide, Duplicate and Template. Template reveals the existing
next-slide layout chooser, including registered layouts; it does not create a
parallel template system. Existing toolbar nodes/handlers are moved into groups.
Text selection activates Text, other/multiple objects activate Arrange, and clear
selection restores New Slide. A manually chosen top-level group persists until
the object selection changes. Insert/Present expose their existing actions.

The host write-title-row is hidden on Slides initialization without deleting its
metadata; normal editor switching restores other editors' chrome. Slide numbers
have explicit dark foreground on the existing light rail. Slides select controls
use the compact button's font, padding and height. Both rows scroll horizontally
on narrow screens. View/menu choices remain local and do not change deck data.

Embedded build succeeded. `node --test tests/slides-menu.test.cjs tests/slides-views.test.cjs tests/slides-find-replace.test.cjs tests/slides-layout.test.cjs tests/slides-io.test.cjs tests/slides-recovery.test.cjs tests/slides-recovery-worker.test.cjs tests/slides-recovery-startup.test.cjs`
passed 44/44, zero failures/skips. Node uses simulated controls; it is not browser
layout evidence. Open slides-views.browser.html at marker `.27`: expected PASS,
29 checks. Inspect menus/number contrast in the fixture and verify the title row
is absent in normal CList Slides and returns when switching to another editor.
No browser or live-service tests were run by the agent; user results pending.


Slides menu stacking `.28`: removed the legacy two-column toolbar rule and made
each slide-menu-bar span the full grid width. The browser fixture adds an actual
bounding-box stacking check: expected PASS, 30 checks. Build succeeded; two focused
menu Node cases pass. Browser layout remains user-pending; no full sweep repeated.


Slides correction `.29` supersedes the unrequested category/context changes in
`.27`/`.28`: only New Slide is added alongside View; Insert/Text/Arrange/Present
category buttons and automatic category switching are removed. All original icon
controls remain visible in their original order in the upper bar. The lower bar
retains the requested Add Slide/Duplicate/Template actions. The original wrapping
icon layout is retained; zoom controls are a non-shrinking horizontal group, so
Fit cannot stack vertically. Other previously requested view/title/rail/button
changes remain. Build and eight focused menu/view/startup Node tests pass.
Browser fixture `.29` expects 32 checks, including original-icon presence and
one-line zoom controls. Browser pending. Nothing committed/pushed.


Slides dropdown/template adjustment `.30`: the visible View label is removed;
the first option reads View slide only. Select appearance (including a thin border)
is centralized in the shared Slides select rule; contextual rules retain layout
widths only. Choosing a visible template dispatches the existing Add Slide handler
once with the selected layout, then hides the chooser. Reopening clears its active
selection so the same template can be chosen again. Hidden/stale changes cannot
insert a slide. The existing catalog/saved-layout insertion paths are reused.
Seven focused menu/view Node cases pass; embedded build succeeded. Browser fixture
`.30` expects 36 checks, including blank-template insertion; browser pending.


Slides requested Insert menu `.31`: Insert immediately follows New Slide. Its
lower row contains Shape, Image and Text; Shape toggles the existing shape-icon
palette, while Image/Text reuse their original controls and handlers with the
requested text labels. Other toolbar icons/order remain unchanged. Switching
back to New Slide restores its three actions. No automatic category switching
or additional menu categories were added. Build and eight menu/view Node cases
pass; browser `.31` expects 40 checks, pending user report.


## Slides wide insertion pickers — browser pending, 2026-11-23.32

Shape opens a wide modal with simple outline SVG previews and labeled selection
buttons from the existing validated shape catalog. Image opens a wide modal with
local file selection, preview, editable frame width/height, Fit/Fill crop mode,
horizontal/vertical crop controls and alt text. Image libraries is a disabled
future-source option, not a functioning connector. No new menu categories added.
The host reuses showModal(...,{wide:true,hideDefaultClose:true}); picker Cancel
closes only its own shell. The source shape catalog and right-column crop data
are reused rather than replaced. Modal-source file decoding and destination guards
reject closed/replaced/session/slide targets and superseded reads before insertion.
Dialogs do not modify the deck until a shape is chosen or Insert image is pressed.

Build: `npm --prefix slides/clist-slides-poc run build:embed` succeeded.
`node --test tests/slides-insert-picker.test.cjs tests/slides-menu.test.cjs tests/slides-views.test.cjs tests/slides-find-replace.test.cjs tests/slides-layout.test.cjs tests/slides-io.test.cjs tests/slides-recovery.test.cjs tests/slides-recovery-worker.test.cjs tests/slides-recovery-startup.test.cjs`
passed 50/50, zero failures/skips. New picker Node cases mock file decoding,
insert effects and the modal shell; real browser image decoding is not inferred.

Open slides-views.browser.html at `.32`: expected PASS, 47 checks. Its real local
embedded editor/Yjs/DOM tests use a fixture modal shell with shared wide-modal CSS
and a locally generated PNG; no providers, real file/storage writes or external
service requests. In normal CList also inspect actual wide-modal sizing, keyboard
interaction, shape appearance, file chooser/preview, frame/crop controls and Cancel.
Browser results remain pending until reported; no browser operated by the agent.


## Clickable shapes and rectangle cropping — browser pending, 2026-11-23.33

Shape previews themselves are clickable/focusable choices with accessible names;
visible shape-name buttons are removed. Image selection uses a movable/resizable
rectangle over the original source. Corner handles resize; dragging moves; arrows
move and Shift+arrows resize. Done previews the selected region, then Insert image
adds it. Adjust crop returns to the source. Image-library options remain unavailable.

Existing images use Crop image in the right-hand controls or a double-click.
The rectangle appears directly on the slide; Done/Cancel crop actions appear in
the lower menu row. Done commits one undoable crop; Cancel changes no document
fields. Source image data is retained, so cropping is nondestructive. It updates
existing frame/cropImageWidth/cropImageHeight/cropX/cropY/imageFit/aspectRatio fields,
not a new bitmap/schema. Previous slider controls are removed. Ownership checks
reject replaced/locked/changed image, slide/document/session and disposal targets.

Embedded build succeeded. `node --test tests/slides-crop.test.cjs tests/slides-insert-picker.test.cjs tests/slides-menu.test.cjs tests/slides-views.test.cjs tests/slides-find-replace.test.cjs tests/slides-layout.test.cjs tests/slides-io.test.cjs tests/slides-recovery.test.cjs tests/slides-recovery-worker.test.cjs tests/slides-recovery-startup.test.cjs`
passed 53/53, zero failures/skips. New Node cases cover normalized crop geometry,
corner clamps, field round trips, pointer staging/keyboard movement and stale Done;
file decoding/deck insertions/modal shell are mocked in picker unit cases.

Open slides-views.browser.html at `.33`: expected PASS, 52 checks. It uses real
local vendor/Yjs/DOM with a fixture modal shell and locally generated PNG. Browser
checks include modal rectangle Done, source retention and direct-slide Cancel/Done.
Manual: drag/move/resize with pointer/touch in both places, check the crop against
the rendered result, and test cancellation and undo in normal Slides. Browser and
live-service outcomes remain user-pending; no browser operated by the agent.


Crop keyboard routing fix `.34`: user `.33` browser failed when crop Cancel
vanished after arrow resizing. The editor's capture-phase keyboard handler ran
object movement before the crop handler, invalidating the captured image. Crop
stage keys now bypass that handler. A new Node regression failed before the fix
and passes after; normal object routing remains checked. Eight focused crop/picker
Node cases and the embedded build pass. Browser `.34` expects 53 checks, adding
explicit verification that resizing the rectangle leaves image data/control
ownership intact until Done. Browser pending; `.33` is a reported failure.


User-reported Slides browser PASS: 53 checks at `2026-11-23.34`, including
rectangle cropping, direct-slide Done/Cancel, wide pickers and document preservation.
This supersedes the pending status for `.34`; live collaboration/storage remain
outside that fixture.


## Shape background and crop-grip routing — browser pending, 2026-11-24.1

Shape choices now explicitly use a transparent background in normal/hover/active
states, with a visible keyboard focus outline. Crop-stage pointer presses bypass
the canvas capture-phase background handler, so pressing a grip does not deselect
the image and expire crop mode. The new routing regression failed before the fix
and passes after; ordinary background deselection is still exercised.

Embedded build succeeded; `node --test tests/slides-crop.test.cjs tests/slides-insert-picker.test.cjs`
passed 9/9, zero failures/skips. Browser fixture at `.1` expects 55 checks, adding
transparent shape background and synthetic grip-press routing. Synthetic capture
is stubbed in that check because trusted pointer capture requires actual input.
Manually press/hold/drag the corners and move the crop rectangle on the slide as
well as in the modal; fixture success alone is not a real-pointer test. Browser
and manual results remain user-pending. No files staged, committed or pushed.


## Slide body dragging and native text selection — browser pending, 2026-11-24.2

Removed separate Move handles. Images and shapes delegate body presses to the
existing movement controller; text contents preserve native pointer defaults for
caret placement and drag selection (including Shift). Text-box borders can move
the box, while resize and crop controls retain their separate behavior.

Embedded build succeeded. Focused Node command:
`node --test tests/slides-object-pointer.test.cjs tests/slides-crop.test.cjs tests/slides-insert-picker.test.cjs tests/slides-menu.test.cjs tests/slides-views.test.cjs`
passed 21/21. The browser fixture now expects 58 checks, including synthetic image
body movement and unprevented text presses. Real mouse-held dragging, cursor
placement and text-range selection require user checks; synthetic events cannot
establish native text selection. No external services or storage writes tested.
The user reported the previous `.1` fixture passed 55 checks.


Browser fixture correction (2026-11-24.3): the text-pointer check now uses the
text box inserted on the active second slide. The original outline text belongs
to the first slide and has no mounted node while the second is active. Expected
count remains 58; browser rerun pending. Production code unchanged.


## Text-box hold to move — browser pending, 2026-11-24.4

Holding still over text for 450 ms starts the existing whole-object drag.
Quick release keeps caret placement; immediate movement beyond five pixels keeps
native text selection. Release/cancel, a new press, visibility/window changes,
view disposal and expired ownership cancel pending holds. Images/shapes still
move immediately. The prior `.3` browser fixture passed 58 checks per user.

Focused pointer/crop Node checks passed 11/11. Browser fixture `.4` expects 59
checks including synthetic held-text movement. Trusted mouse caret/selection and
hold gestures remain user-pending; capture is stubbed for synthetic pointer input.


## Shape rotation handle — browser pending, 2026-11-24.5

Removed the Objects section from the right inspector. Selected unlocked shapes
have a short stem and circular rotation handle; horizontal screen movement rotates
clockwise to the right and counterclockwise to the left, with continuous angle
wrapping. Existing rotation data, undo transactions and pointer cleanup are reused.
The handle also supports Left/Right keyboard adjustments, and is hidden for
multiple selections and presentation mode.

Embedded build succeeded. Focused rotation/pointer/crop Node checks passed 12/12:
`node --test tests/slides-rotation.test.cjs tests/slides-object-pointer.test.cjs tests/slides-crop.test.cjs`.
Browser fixture `.5` expects 63 checks. Synthetic rotation routing stubs capture;
manual held-pointer rotation remains pending. The user reported `.4` passed 59
checks. No external services or storage writes exercised.


Browser fixture correction (2026-11-24.6): menu-selection check now focuses the
actual text editor instead of clicking the removed Objects panel row. Expected
count remains 63; browser rerun pending. Production code unchanged.


## Shared image/text rotation handles — browser pending, 2026-11-24.7

The existing shape rotation handle is now shared by images and text boxes, with
object-specific accessible labels. Double-clicking an image rotation handle does
not trigger image cropping. Existing lock/multiple-selection/presentation rules
and data/undo behavior remain shared. The user confirmed real shape dragging
works and reported the prior fixture passed 63 checks.

Embedded build succeeded; focused rotation/pointer/crop Node checks passed 12/12.
Browser fixture `.7` expects 69 checks, adding visible handle and both rotation
directions for images/text without changing their position or size. Manual image
and text rotation remains pending. No external requests or storage writes tested.


## Border resizing — browser pending, 2026-11-24.8

Shapes, images and text boxes have full-length four-edge resize hit areas, with
horizontal/vertical double-arrow cursors. Left/right change width independently;
top/bottom change height independently. The opposite edge stays fixed, including
rotated objects. Existing lower-right resize, movement, crop and rotation controls
remain. Edge resizing uses existing captured pointer/undo and lock guards.

Embedded build succeeded. Focused edge-resize/rotation/pointer/crop Node checks
passed 15/15. Browser fixture `.8` expects 84 checks including each object's four
edges and cursor styles. Synthetic capture is stubbed; manually check real edge
drags, rotated objects, text selection and cropped images. Prior `.7` passed 69
checks per user. No external requests or real storage writes exercised.


Browser fixture correction (2026-11-24.9): repeated fixed-pixel shrinking could
reach the cropped image minimum before the last edge test. A Node reproduction
confirmed that limit. Each fixture drag now uses 20% of its remaining slide-unit
size above the minimum, converted to screen pixels. Expected count remains 84;
browser rerun pending. Production code unchanged.


## Image Resize/Crop handle mode — browser pending, 2026-11-24.10

Selected images show Resize/Crop buttons in the lower menu, defaulting to Resize.
Resize scales source dimensions with the frame, preserving an existing crop;
corners preserve the current frame ratio and edges stretch one axis. Crop keeps
source dimensions fixed while changing the frame, with crosshair cursors. The
existing Crop image rectangle/Done/Cancel workflow remains separate. Mode is local
UI state, captured at pointer start; changing it stops the active gesture.

Embedded build succeeded. Focused image-mode/edge/pointer/crop/menu Node checks
passed 21/21. Browser fixture `.10` expects 88 checks, including default selection,
resize crop-fraction preservation, fixed-source cropping and text-selection hiding.
Manual corners/edges and visual behavior remain user-pending. The user reported
`.9` passed 84 checks and confirmed border resizing works. No external requests
or real storage writes exercised.


## Centered image mode and simplified inspector — browser pending, 2026-11-24.11

Resize/Crop is centered in the lower menu using equal outer grid columns, keeping
existing menu options on the left. Removed Position and size and its numeric-field
listeners; pointer movement, edge/corner sizing and rotation handles remain.
Embedded build succeeded; focused image-mode/menu/edge/rotation Node checks passed
11/11. Browser fixture `.11` expects 90 checks, adding toggle alignment and absent
geometry section. The user reported `.10` passed 88 checks. Browser layout rerun
pending; no live services or storage writes exercised.


## Toolbar alignment and Themes dialog — browser pending, 2026-11-24.12

Upper controls after the last divider (presentation and zoom) reuse their existing
nodes in a right-aligned group. The lower bar has a right-aligned Themes button
and the original theme select; the Resize/Crop group retains its centered column.
The original Themes inspector section is replaced by these controls.

`src/theme-picker.js` owns the wide dialog, theme selection, four live colour
swatches/pickers, named custom palette draft, Close and the existing Save design
as layout handoff. editor.js validates saved themes through the shared catalog
validator. Custom palettes are stored as `saved-theme:<id>` entries in the existing
Yjs slide-design map and selected via its existing theme entry. They survive native
presentation save/load; this is not a separate cross-presentation theme library.
Captured document/session/modal ownership and newer-theme checks reject stale saves.

Embedded build succeeded. Focused theme-picker/menu/image-handle Node checks
passed 11/11:
`node --test tests/slides-theme-picker.test.cjs tests/slides-menu.test.cjs tests/slides-image-handle-mode.test.cjs`.
Browser fixture `.12` expects 100 checks, adding alignment, the wide dialog,
selection/swatch preview, custom theme storage/native Yjs round-trip/reselection
and mocked layout handoff. Actual layout storage, modal application integration,
live collaboration and normal-app interaction remain user-pending. No external
requests or real storage writes exercised. The user reported `.11` passed 90 checks.


Upper toolbar correction (2026-11-24.13): Find is mounted after the menu builder;
it previously appended beside the right group, occupying the bar's right edge.
Find now uses that group when present, retaining the standalone toolbar fallback.
Embedded build succeeded; Find/menu/theme Node checks passed 12/12. Fixture `.13`
still expects 100 checks and now asserts Find is inside the group. Browser rerun
pending after `.12` failed the right-alignment assertion.


Theme dropdown containment (2026-11-24.14): the lower-bar theme group is bounded
to its grid column; its select now shrinks instead of inheriting nonshrinking
full-width form-field sizing, and the group can wrap when needed. Removed its
trailing select margin. Embedded build succeeded; no JavaScript behavior changed.
Fixture `.14` expects 102 checks, adding dropdown containment at normal and 460px
editor widths. Browser checks remain pending. The user reported `.13` passed 100
checks and confirmed the wide Themes dialog works, but found normal-app overflow.


## Separate colour themes and slide designs — browser pending, 2026-11-24.15

Themes now has distinct Colour Themes and Slide designs columns (stacked on small
screens). The colour selection/palette draft/save action stays on the left. The
right lists catalog and registered saved designs by literal name, explains that
designs are selected when creating slides, and uses the existing save-layout
handoff under Save current slide as a new design. Modal ownership now also
captures the original slide. Lower-menu labels are Blank Slide and Slide Design;
existing insertion paths are preserved.

Embedded build succeeded. Focused theme/menu/image-mode Node checks passed 11/11.
Fixture `.15` expects 105 checks for column/action separation, named design list,
creation guidance and labels. Browser rerun pending; actual layout persistence
remains outside this mocked layout handoff. The user reported `.14` passed 102
checks and confirmed the Themes modal works. No external requests or real writes.


## Object clipboard pointer placement — browser pending, 2026-11-24.16

Reused native copy/cut/paste event handlers and existing Yjs object/text/reference
cloning. Object paste now places the selection's bounding box at the last mouse
position on the active slide, clamped to its edges, instead of using only the
source offset. Pointer ownership includes the document and resets on replacement.
Text-editing clipboard behavior remains native; select a whole text box (hold or
Escape from text editing) to copy/cut the object. Existing offset fallback is
retained when no pointer position exists for the active slide.

Embedded build succeeded. Focused clipboard/pointer Node checks passed 9/9:
`node --test tests/slides-clipboard.test.cjs tests/slides-object-pointer.test.cjs`.
Run `https://localhost:51888/tests/slides-clipboard.browser.html`, marker `.16`,
expecting 14 checks. It uses the real editor/Yjs/clipboard event handlers but only
synthetic DataTransfer objects; no OS clipboard changes, requests or storage writes.
Manual Ctrl/Cmd+C/X/V for all three object types, native text selection and grouped
placement remain user-pending. The broader views fixture retains 105 checks and is
not required for this focused clipboard step. User reported `.15` passed 105 checks.


Clipboard fixture correction (2026-11-24.17): inject controlled clipboardData into
dispatched events rather than depending on browser-created synthetic ClipboardEvent
payload permissions. Added selection/status diagnostics. Production code unchanged;
the `.16` copy assertion failed and `.17` rerun remains pending, expecting 14 checks.
Real OS clipboard/keyboard behavior still requires manual testing.


## Native object clipboard focus routing — browser pending, 2026-11-24.18

The user reported actual Ctrl+C/V pasted old text despite `.17`'s 14 synthetic
checks. Copy previously listened only on the editor root; native page-targeted
copy events could bypass it. Copy now uses a document capture listener scoped to
the focused editor, shared with cut ownership checks. Focused native text fields
and other editors retain their clipboard behavior. Whole-object focus clears old
DOM text selections; page-routed paste also accepts focused slide objects.

Embedded build succeeded; clipboard/pointer Node checks passed 10/10. The focused
clipboard browser fixture `.18` expects 16 checks, now routing copy/cut/paste via
body and checking old text selection cleanup and outside-focus exclusion. This
reproduces the old root-listener gap but still uses controlled clipboard payloads.
Actual Ctrl+C/X/V after selecting shapes/images/text boxes remains user-pending.
No OS clipboard, external services or real storage writes touched by checks.


## Lower-menu search — browser pending, 2026-11-24.19

Find/replace controls now mount in the lower menu instead of the right inspector.
While open, CSS temporarily replaces the normal lower menu contents; Done or
Escape from a search field restores their current state, including Themes.
Presentation mode also closes search. Query/replacement fields have placeholders
and aria-labels rather than visible labels/title tooltips. Slides text/search
inputs share the existing menu select font/padding/height sizing. Search matching,
replace/undo, locked-text guards and result navigation retain their existing paths.

Embedded build succeeded. Focused Find data/view/menu Node checks passed 11/11:
`node --test tests/slides-find-view.test.cjs tests/slides-find-replace.test.cjs tests/slides-menu.test.cjs`.
Run `https://localhost:51888/tests/slides-find-replace.browser.html`, marker `.19`,
expecting 30 checks. It exercises the real embedded editor/Yjs/search UI and adds
lower-menu placement, Themes replacement/restoration, placeholder/aria labeling
and field/button height checks. No collaboration, external services or storage
writes. Browser layout/normal-app checks remain user-pending. The user reported
the `.18` synthetic clipboard fixture passed 16; real Ctrl+C/V remains unconfirmed.


Slide design editing part 1 checkpoint (2026-11-24): user reported the lower-menu
search fixture `.19` passed all 30 checks. Earlier user-reported browser passes
include the 105-check views fixture `.15` and 16-check controlled clipboard fixture
`.18`. These are separate fixture results, not live collaboration or OS clipboard
validation; the reported actual Ctrl+C/V fix still awaits explicit manual confirmation.
The latest embedded build and focused 11-check Find data/view/menu Node run passed.
Further slide editor design editing is planned after this first checkpoint.


## Selected-text formatting — browser pending, 2026-11-25.1

Selecting a nonempty range in a single text box shows a contextual lower-menu
formatting group. Existing font/size/text-colour inputs move there; size arrows
and a highlighting colour input are added. Changes apply a slideTextStyle mark to
the selected range, preserving other text and existing marks. Controls remain
available while focus moves to them; shape/image selection or a collapsed range
restores the normal menu. Search temporarily takes precedence over this group.

`src/text-format.js` validates fonts, sizes (8–200 px) and hex colours, builds its
mark from the host's existing TipTap Mark runtime, and owns contextual controls.
Presenter/standalone HTML and PowerPoint run capture retain supported inline
formatting. Native Yjs snapshots retain marks. This does not establish live
collaboration compatibility with older clients that lack the new mark schema.

Embedded build succeeded. Focused formatting/search Node checks passed 9/9:
`node --test tests/slides-text-format.test.cjs tests/slides-find-replace.test.cjs tests/slides-find-view.test.cjs`.
These include the actual shared vendor Mark factory, safe attributes, presenter
rendering and PowerPoint run mapping, with a minimal DOM fixture for export reads.
Run `https://localhost:51888/tests/slides-text-format.browser.html`, marker `.1`,
expecting 18 checks. Browser selection, toolbar focus, rendering/zoom, undo/redo,
locked guards, native save/load and standalone HTML remain pending. Manual mouse
selection/colour pickers and actual PowerPoint export are separate checks. No
external requests, downloads or real storage writes performed.


Formatting fixture correction (2026-11-25.2): the fixture clicked Next before the
150 ms search debounce enabled it. It now uses Enter for immediate search and real
text-range selection. The focused Find view test covers Enter while Next remains
disabled. Expected browser count remains 18; production code unchanged, rerun pending.


Formatting fixture measurement update (2026-11-25.3): after `.2` failed the inline
zoom assertion, let rendering/ResizeObserver settle and check explicit 50%/100%
zoom instead of measuring initial fit during synchronous formatting changes. The
assertion reports actual/expected sizes and span styles on failure. Production
code unchanged; count remains 18 and browser rerun is pending.


Inline scale correction (2026-11-25.4): `.3` measured 18px rather than 20px at
50%, and 36px rather than 40px at 100%. Live inline text now uses the explicit
pixel scale from zoom.js instead of container-query font resolution. The existing
ResizeObserver also observes the slide and updates that scale for independently
sized/fullscreen slides. Exported HTML retains a container-query fallback where
no live editor scale exists. No compensating browser-specific multiplier is used.
Embedded build succeeded; focused zoom/format/search Node checks passed 11/11.
Browser fixture `.4` still expects 18 checks; measured font scaling rerun pending.


Font comparison refinement (2026-11-25.5): `.4` still returned 18/36px for nominal
20/40px. Compare formatted text against a fixed-pixel reference span in the same
DOM context and independently require doubling from 50% to 100%. Report reference
font sizes and the live scale variable to distinguish browser text zoom from
application scaling; no production change is inferred yet. Browser rerun pending,
18 checks. This preserves the scaling assertion rather than imposing an arbitrary
compensation for a possible browser font zoom.


## Contextual rich-text icons — browser pending, 2026-11-25.6

Moved the original Bold, Italic, Add link, Unlink, Numbered list and Bulleted list
buttons to the right of the font/size/colour/highlight controls in the contextual
lower toolbar. The same nodes and handlers are reused; they no longer occupy the
upper menu. Toolbar enablement includes the moved controls, including locked text.

Embedded build succeeded. Formatting/Find data/view Node checks passed 10/10,
including existing-node placement/handler preservation. Formatting browser fixture
`.6` expects 19 checks, adding exact icon placement/order. Browser rerun pending;
normal-browser icon actions remain user checks. The user reported `.5` passed all
18 checks; both formatted and fixed-size reference fonts measured 18/36px against
nominal 20/40px, confirming matching browser text scaling and correct doubling.
No external requests or real storage writes performed. No commit/push requested.


## Small link modal and retained formatting selection — browser pending, 2026-11-25.7

Add link now uses `src/link-picker.js` in the existing modal shell at normal width,
with URL, literal display text, optional title, new-tab choice, Apply link and
Cancel. The host modal adapter accepts `{wide:false}` while existing callers remain
wide by default. Removed the old inline URL strip. Submit captures and validates
the original editor/document/slide/session and text document; stale text cannot
be overwritten. Cancel restores the original unchanged selection. Link title is
an optional Link-mark attribute, retained by native snapshots and presenter HTML.

Bold/italic/list commands and inline font/colour changes now use mapped editor
selection after the transaction and synchronously restore editor focus/range,
allowing consecutive commands without selecting the text again. Link insertion,
changed literal display text and unlink also retain the resulting selected range.
Existing formatting marks survive unchanged-text links and are retained from the
first selected text run when replacing link display text.

Embedded build succeeded. Focused link/format/Find-view Node checks passed 9/9:
`node --test tests/slides-link-picker.test.cjs tests/slides-text-format.test.cjs tests/slides-find-view.test.cjs`.
Formatting browser fixture `.7` expects 29 checks, adding sequential formatting,
list mapping, small modal fields, validation, title/target, literal replacement,
Cancel and stale-text protection. Browser/manual behavior remains pending. The
user reported `.6` passed 19. No external requests or real storage writes tested.


Link alt text (2026-11-25.8): the small link modal has an optional Link alt text
field, stored as Link-mark ariaLabel and emitted as the anchor's aria-label (HTML
alt is for images). Native snapshots and presenter/standalone HTML retain it.
Build and seven focused link/format Node tests passed. Formatting fixture `.8`
expects 30 checks, adding live/native/export accessible-label coverage; browser
rerun pending. The user reported `.7` passed 29 checks. Nothing committed.


## Whole-box formatting and grow/shrink Fit — browser pending, 2026-11-25.9

A selected text box now shows lower-menu formatting even with an empty text
selection. Empty-range commands temporarily select all text and restore a caret;
nonempty ranges retain range-only formatting. Whole-box font/size/colour changes
also update existing box defaults and override inline styles across all text.
Whole-box link editing captures the full text and restores the caret on return.

Fit moves into the lower toolbar. It binary-searches the largest fitting base
size across 8–200 px, growing or shrinking as needed. Measurement temporarily
previews base and inline font sizes and restores DOM styles; one owned document
transaction commits the base size and proportional inline size changes. Existing
font styles/colours and text are preserved; explicit inline font sizes clamp to
the supported range. Empty text and locked boxes are skipped. Layouts/Text are
removed from the inspector; the Themes modal still saves designs via the host
callback and existing layout storage/import APIs remain.

Embedded build succeeded; focused Fit/format/link Node checks passed 9/9:
`node --test tests/slides-fit.test.cjs tests/slides-text-format.test.cjs tests/slides-link-picker.test.cjs`.
Formatting fixture `.9` expects 36 checks, adding whole-box scope, Fit placement,
removed inspector sections, growing/shrinking real DOM text and range scope after
whole-box edits. Browser and manual measurements remain pending; no external
requests or real storage writes tested. The preceding alt-text `.8` check has not
been reported separately, and remains included in this fixture.


## Clear highlighting, half-size Fit and persistent object menus — pending, 2026-11-25.10

No highlight clears the highlightColour mark attribute for the selected range or
whole box while preserving other marks. Fit searches in 0.5-size units and rounds
scaled inline sizes to the nearest half within existing limits; displayed size
values also round to half steps to avoid floating-point tails.

`src/object-format.js` moves existing Fill/border and Arrange controls into the
lower menu, reusing handlers and enablement. Text-box formatting stays alongside
object controls; shapes show fill/border and Arrange; images retain Resize/Crop
plus Arrange. Selection state controls visibility until deselection, with Search
still temporarily taking priority. No Arrange operation semantics changed.

Embedded build succeeded; six focused Fit/format Node checks passed. Formatting
fixture `.10` expects 43 checks including clearing range/whole highlighting,
half-size values, persistent shape colour/Arrange, image Arrange and deselection.
Browser rerun pending. The user reported `.9` passed all 36 checks. No external
requests or real storage writes tested; nothing committed or pushed.


## Explicit Arrange mode — browser pending, 2026-11-25.11

Arrange commands are hidden by default. A top-menu Arrange button appears for
selected text boxes/shapes/images; clicking it replaces lower-menu contents with
Arrange controls. The mode retains its captured object owner through formatting,
locking and selection expansion while that object remains selected. Deselecting
that object, switching to a different one or replacing its document resets the
mode. Search can temporarily supersede Arrange and restore it on Done.

Embedded build succeeded; focused object-menu/format/Fit Node checks passed 8/8.
Formatting fixture `.11` expects 46 checks, adding explicit opening, command
persistence, image mode replacement and deselection reset. Browser rerun pending.
The user reported `.10` passed 43 checks but found the always-expanded Arrange UI
broke the normal display; this replaces that design. No external requests/writes.


Lower property label layout (2026-11-25.12): Fill/Fill colour/Border/Border colour/
Border width labels and their controls use nonshrinking, nonwrapping inline groups.
A horizontal divider separates the text-format row from shape properties when
both are present, without adding a divider to standalone shape or Arrange views.
CSS-only behavior change; embedded build succeeded. Formatting fixture `.12`
expects 48 checks, adding label nonwrapping and the divider. Browser rerun pending.
The user reported `.11` passed 46 checks. Nothing committed.


Single-line lower menu (2026-11-25.13): remove full-width group bases and wrapping
from lower menu controls, including object colours and Arrange. Colour controls
size to their contents instead of a narrow shrinking wrapper. The lower bar uses
horizontal scrolling when needed; labels/controls do not stack. The separator is
now vertical between text and object properties. Search fields/actions/results
also remain on the strip; results have a bounded horizontal scroller.
CSS-only behavior change; embedded build succeeded. Formatting fixture `.13`
expects 50 checks, adding one-line alignment and narrow-editor horizontal overflow.
Browser rerun pending; user reported `.12` passed 48 but normal UI still stacked.
Nothing committed or pushed.


Lower-menu row correction (2026-11-25.14): `.13` failed line alignment because the
old .text-format-controls sidebar rule still supplied flex-direction:column.
Explicit row direction now overrides it for moved colour controls and Arrange
groups. Fixture also checks row direction; expected count remains 50. Build passed;
browser rerun pending. Nothing committed.


## Divider order, contextual images and Format Slide — pending, 2026-11-25.15

Place the text-format group immediately before object properties, so the vertical
divider is between the groups rather than at the strip's beginning. The Image
inspector section moves intact into contextual lower-menu image properties, with
single-row description input and existing crop/replace/aspect/mode handlers.

`src/slide-format.js` shows Format Slide in the top bar only without object
selection. It opens the existing background-colour control in the lower bar, plus
Use theme colour to delete the current slide's background override. The button
toggles the view; New Slide/Insert leave it, and selecting an object closes it.
No new persisted slide properties or geometry changes are introduced.

Embedded build succeeded; focused slide/object/format Node checks passed 8/8.
Formatting fixture `.15` expects 55 checks, strengthening divider position and
adding Format Slide visibility/open/colour/reset/selection closure. Browser rerun
pending. The user reported `.14` passed 50 checks but the divider was visibly at
the beginning, which the previous border-only assertion did not detect. No
external requests or real storage writes; nothing committed or pushed.


Upper icon cleanup (2026-11-25.16): retire the old direct upper-menu object-action
icons and their empty separators. Keep their bound command nodes for existing
keyboard/internal dispatch. Contextual Arrange/Format Slide and right-group
presentation/zoom/search remain. CSS-only change; embedded build succeeded.
Formatting fixture `.16` expects 57 checks, adding hidden old icons and retained
right-group controls. Browser rerun pending; user reported `.15` passed 55 checks.
Nothing committed or pushed.


## Shared collaborative editor access — browser pending, 2026-11-25.17

The right-main-command Share button reads the active handler's optional getSharing
capability. It is hidden for ordinary/local/unready resources. Collab, LaTeX,
Slides and Etherpad expose captured resource descriptors. Editor switching and
connection chrome updates refresh visibility; clicks revalidate ownership.

`editor-sharing.js` reuses the real collab_share controller/view/requests, shared
clipboard and existing publication composer. Modal headings are Share this <editor
name>, followed by literal document title and supported links. Realtime editors
reuse anonymous-read settings and read-only checking. Etherpad supplies its existing
pad link with accessSettings:false, avoiding an unsupported Collab settings API.
Original Collab/LaTeX/Etherpad Share entry points delegate to the shared flow when
available. Post captures editor type and restores the original editor through the
existing composer; source/session/account/switch/resource checks reject stale work.

Embedded Slides build succeeded. Focused shared Share/composer/Etherpad/LaTeX Node
checks passed 40/40:
`node --test tests/editor-sharing.test.cjs tests/collab-share.test.cjs tests/collab-composer.test.cjs tests/etherpad-document.test.cjs tests/latex-controls.test.cjs`.
Run `https://localhost:51888/tests/editor-sharing.browser.html`, marker `.17`,
expecting 17 checks. Real shared header/controller/view/request code is used, but
editor resources, sessions, HTTP, URL helper, clipboard and Post handoff are mocked.
No external requests, access changes, OS clipboard writes, posts or storage writes.
Normal app editor mounting, header visibility, live services and composer integration
remain user-pending. Latest slide formatting `.16` user report passed 57 checks.


The user reported PASS for the sharing fixture `.17`, but its mock modal covered
the result text. Fixture `.18` removes the modal in finally after completion, so
results are selectable on both success and failure. Expected count remains 17;
production sharing behavior unchanged.


Sharing visibility correction (2026-11-25.19): user reports Share visible only on
LaTeX, including attempts with shared/connected resources. HTTPS reads confirmed
localhost serves the current Collab/LaTeX/Etherpad/Slides/header source files.
Resource installation/document state now explicitly schedules a header refresh;
DOM observation is only a fallback. Collab and LaTeX installation, Etherpad
connection/document updates and Slides status notify after committed changes.
Slides sharing now requires a live captured remote resource/session, not completion
of first sync; explicit disconnect/local mode still removes the capability.

Embedded build succeeded. Thirteen focused header/adapter/shared-access Node tests
passed, including actual extracted Collab/Etherpad/Slides getters with mocked
resource ownership and an asynchronous no-DOM refresh check. Browser fixture `.19`
expects 18 checks. Normal-app visibility remains user-pending; startup differs:
LaTeX initializes connected while Collab/Slides may initialize locally. No automatic
connection, document creation, remote settings writes or live service tests run.


## Core-first startup and recovery

See [Startup sequence](../docs/startup.md) for the core/feature boundary and manifest rules.
Run the focused checks:

```powershell
node --test tests/app-startup.test.cjs tests/app-startup-core.test.cjs tests/startup-assets.test.cjs tests/startup-recovery.test.cjs tests/session-lifecycle.test.cjs tests/editor-switch.test.cjs tests/panes.test.cjs tests/navigation.test.cjs tests/oauth-callback.test.cjs tests/oauth-account.test.cjs tests/oauth-reauthorization.test.cjs tests/tags.test.cjs
node --test tests/external-libraries.test.cjs tests/p2p-session.test.cjs tests/p2p-share.test.cjs tests/p2p-popup.test.cjs tests/p2p-discussions.test.cjs tests/p2p-discussion-actions.test.cjs
python tests/launcher_startup_test.py
```

Node fixtures mock storage, crypto, script delivery, accounts and services. They
cover early identity before schemas/accounts, paint before background requests,
ordered registration, gated controls, safe retries, stale sessions and explicit
initializers. The Python loopback fixture verifies concurrency and persistent
connections using the real launcher classes; it does not exercise live proxies,
TLS or LocalRSS. On-demand libraries retain failure/retry handling and PeerJS SRI.

User-reported normal-browser evidence (2026-11-27): the core-first startup feels
responsive; Loading tools and temporarily disabled feature buttons behave as
intended. The supplied profile has core scripts loaded around 55ms, DOM ready at
59ms, background loading starting around 81ms, registry completion around 1309ms,
and account response completion around 1376ms. These are observations from one
recording, not guaranteed timings or proof of every feature's behavior.

Temporary console-report scripts, script-event probes and the polling timer were
removed after profiling. Lightweight `clist:shellReady`/`clist:featuresReady`
performance marks and safe session-stage timings remain. Material Icons is
served locally with its Apache license. Runtime recovery appears after five
seconds or a failure; Reset clears sign-in while preserving local content and
drafts. No storage migration or destructive environment reset was added.

Broader normal-app checks remain user-pending: saved hosted/Local and guest
sessions, public feed choices, Read/Find/Accounts, editor picker and text/HTML
switching, tags, OAuth callback pickup and live Chat signaling. Prior fixture
PASS reports and mocked checks do not replace these integration checks. Recheck
startup after instrumentation cleanup, including any retained pending slide/share
checks documented above. No launcher restart is needed for frontend changes.


### HTML editor asynchronous initialization

Run `node --test tests/tinymce-initialization.test.cjs tests/editor-switch.test.cjs tests/external-libraries.test.cjs tests/annotation-body.test.cjs tests/collab-composer.test.cjs`.
The real HTML handler/config is executed with TinyMCE, DOM, drafts and session
APIs mocked. Checks cover waiting for init, delayed content delivery, partial
instance cleanup, empty results, retry and expired sessions. No external scripts,
storage or real TinyMCE iframe is exercised. The main HTML editor now awaits
`tinymce.init()` before becoming initialized; content/draft delivery follows
readiness instead of running in the instance callback. Failures propagate through
the shared mount controller for visible feedback and source rollback.
User browser check pending: reload, choose HTML, confirm toolbar and editable body,
then switch away/back and test a saved HTML load. The user's blank-area report
motivates this fix; passing mocked checks does not establish its live root cause.

TinyMCE asset-path follow-up: user console showed theme/model/plugin/icon
requests incorrectly resolving under localhost `/js/`. The shared TinyMCE loader
now calls the library's supported `overrideDefaults` API with the remote
`base_url` and `.min` suffix before any consumer initializes. Existing defaults
are preserved, including when the API is already loaded. The focused external
library and HTML initialization tests pass with APIs mocked; real browser
rendering remains user-pending. The readiness fix alone did not resolve the
reported blank editor; the console evidence established this additional cause.### Reproduce S10h3b Node validation

```powershell
$testFiles = Get-ChildItem tests -Filter '*.test.cjs' | Where-Object { $_.Name -match '^(chat-share-entry|chat-entry|p2p-.+|discussions-.+|service-catalog|find|search-metadata|google-demand|openalex-demand|commons-demand|duckduckgo-demand|oasis-demand|feature-groups|app-startup|app-startup-core|startup-recovery|startup-foundation|startup-assets|editor-readiness|reader-controller|reader-readiness|reader-row-context|preference-restoration|demand-loading|slides-demand|latex-demand|annotation-editor-demand|html-editor-demand|bluesky-loading|mastodon-loading|discord-loading|blogger-enablement|wordpress-enablement|dropbox-enablement|localrss-enablement|etherpad-enablement|grsshopper-enablement|hypothesis-enablement|ai-enablement|jsonbin-enablement|gist-enablement|zero-bin-enablement|clistbin-enablement|calendar-enablement|collab-loading|annotate-loading)\.test\.cjs$' } | ForEach-Object { $_.FullName }; node --test @testFiles
```

New chat-share-entry.test.cjs/shared helper/browser fixture use actual common capture,
source/row expiry, both toggle branches and mocked delivery/handler.18 shared checks.
Existing p2p-share fixtures now also exercise captured-source enqueue and deferred
Peer readiness through actual Create/packet workflow, with fake peers/transport.
Reader-row-context fixtures use the common share entry while retaining stale-row
assertions. No application implementation is omitted by this stage.


## SH07 no confirmed peer delivery correction (2026-12-11)

User confirmed PASS:23 browser checks, then normal creation showed an error although
its document and editing grant had already been created. The Chat sender boolean
means no peer send was accepted; it does not prove peers were absent or delivery.
Creation now succeeds independently of that result. Show Document created with
Copy editing link/Close and a local invitation card; do not claim remote delivery
or automatically retry. The next Start document is a new explicit creation, not an
implicit resend. Uncertain document/grant creation still uses retained read recovery.
This supersedes earlier instructions to retry Start document after no-peer delivery.

42 focused Node tests pass (outputs/sh07-no-peers-validation.txt). User browser:
https://localhost:51888/tests/chat-document-creation.browser.html?v=2026-12-11.9
Expected PASS:24 checks. Then create from Chat with no connected peer:document
opens, a local card and Document created notice appear, and Copy editing link works.
No agent browser execution or live document/grant writes.


## Collab editor Share routing correction (2026-12-11)

User confirmed local https://localhost:51888/ and a brand-new document created
in the Collab editor still showed Co-edit link/Read-only link. Root cause was
not document age:mountCollabHeader passed its captured target directly to the
legacy openCollabSharePanel, bypassing the unified invitation-aware dispatcher.
Header now checks the captured original document/server/resource ownership and
calls openEditorSharing with the current owned resource/metadata. No new account,
public write, grant, access-policy conversion or toolbar button is introduced.
New editor-created v1 documents should show Create reading link/Create editing link;
confirmed legacy documents still use their existing panel. Chat creation is not
required. Collab runtime cache bumped to2026-12-11.13.

29 focused Node tests pass (outputs/collab-header-sharing-fix.txt):actual Collab
header glue reaches unified sharing for the same captured resource, rejects stale
auth ownership, plus header/controller/panel/dispatch and directory regressions.
No agent browser/live service writes. User normal gate:reload the local app, open
Share from the Collab editor on the new document, confirm Create reading link and
Create editing link, then Public stream beside the selected created invitation.
Earlier public-stream fixture PASS:14 is user-confirmed; live publication remains
pending this routing correction.

## Large modal menubar — 2026-12-16

`node --test tests/modal-menubar.test.cjs tests/menu-shell.test.cjs tests/localrss-options-shell.test.cjs tests/sharing-settings-diagnostic.test.cjs tests/my-pages.test.cjs tests/admin-settings.test.cjs tests/startup-styles.test.cjs tests/js-organization.test.cjs` covers shared wide-modal chrome, captured closing, stacked preservation, pop-out restoration, sharing and generated styles. Node DOM checks do not establish visual layout.

User browser check: `/tests/menu-shell.browser.html?v=2026-12-16.10`; then open normal Collab Share and My Pages, verify pane-style top bar, title and X inset 5%, scrolling content and working X. Check both themes. Browser confirmation pending.

Modal sections follow-up (2026-12-16): 28 focused Node tests pass across modal-menubar, menu-shell, collab-share, collab-invitation-panel, sharing-settings-diagnostic and startup-styles. Shared section tests cover preserved input and stale navigation. User visual check pending: Collab Share title size, Invitation links/Access settings selection, preserved links and X closing. Design/API: docs/modal-design.md.

## LaTeX production project integration - 2026-12-16

Focused command: `node --test tests/latex-project-integration.test.cjs tests/latex-resource.test.cjs tests/latex-controls.test.cjs tests/latex-shared-reader.test.cjs tests/collab-shared-reader.test.cjs tests/collab-owned-preparation.test.cjs tests/collab-sharing-capabilities.test.cjs tests/latex-project-controller.test.cjs tests/latex-project-contract.test.cjs tests/latex-demand.test.cjs tests/latex-preparation.test.cjs`. Result:82 pass. New tests use real Yjs, mocked CodeMirror/DOM/transport/provider boundaries; no browser or live compile claim. User browser fixture: `/tests/latex-project-integration.browser.html?v=2026-12-16.25`, expected PASS10 checks, then manual file controls/typing. After compatible Collab deployment: normal LaTeX multi-file edit/switch/share; read invitation live literal sources; explicit PDF uses main plus all included files; legacy opens; Refs and unrelated editors work. Native whole-project Save/Load/export remains LP06, not tested or delivered here. Modal styling tests remain deferred as requested.

## Native LaTeX project persistence - 2026-12-17

User confirmed prior integration fixture PASS10 plus file controls and typing.
Run `node --test tests/latex-project-files.test.cjs tests/latex-resource.test.cjs tests/latex-controls.test.cjs tests/latex-project-integration.test.cjs tests/latex-project-contract.test.cjs tests/latex-project-controller.test.cjs tests/latex-shared-reader.test.cjs tests/latex-preparation.test.cjs tests/latex-demand.test.cjs tests/editor-load-state.test.cjs tests/editor-switch.test.cjs tests/file-save.test.cjs tests/file-recognition.test.cjs tests/page-store-save.test.cjs tests/page-store-browser.test.cjs tests/page-store-bundle.test.cjs`.
188 Node tests pass. Real Yjs is used; DOM/CodeMirror/provider/storage/transport
boundaries are mocked where noted. New coverage includes native codec/removals/
conflicts, explicit stale-safe opening, selected-part replacement, whole-project
draft ownership, typed PageStore Save and local mount rollback. No live-server proof.

User browser: `/tests/latex-project-native.browser.html?v=2026-12-17.1` expects PASS12.
This uses real local CodeMirror/Yjs/lifecycle and shared file preparation, no network
provider/compile/PageStore writes. Optional Download test project produces .clatex.
Normal signed-in CList: open that sample through Load/From file/Open project; switch
files, restore removed source, edit; Save to local file and reopen all sources/title/
main/Refs. Save to CList (local) and reopen via local pages. Export selected LaTeX
source (.tex), then load into a chosen file with explicit replace/insert; siblings,
project identity/Refs/tags must remain. Switch editors/back; reload and explicitly
restore draft, ensuring every source remains. Sharing needs deployed server checks
and remains separate; modal styling tests are still deferred. User checks pending.

Native first-open correction (2026-12-17): user reports fixture PASS12 and actual local save; first reopening failed with ExpiredCollabPreparation, retry worked. New production-handler regression reproduced the exact first-use failure with real Yjs and mocked CodeMirror/DOM, then passed after normalizing the uncreated and empty lifecycle to the same null resource capture. Saved bytes were not changed. Focused46-test command covers latex-project-integration, latex-project-files, latex-resource, page-store-save and page-store-browser. User first-open after full reload remains pending; modal styling tests remain deferred.

## LP09 live checkpoint prepared - 2026-12-17

User confirms local saved-project first opening after reload now works. Prior user
PASS10/PASS12 remain recorded separately. Production-handler promotion/recovery
coverage was added to latex-project-integration.test.cjs: real Yjs, mocked HTTP,
provider/CodeMirror/DOM; no server writes. Combined LaTeX/native/shared-loader/
PageStore/owner-preparation/shared-reader/capability checkpoint:210 Node tests pass
(outputs/latex-lp09-node.txt). These include the188-test native suite plus the
first-open/promotion tests and relevant shared transport/reader checks. No browser
agent or live compiler call. Public GET capabilities advertises project version1;
this is discovery evidence, not proof of hosted functionality.

User live instructions: docs/latex-project-checkpoint.md. Load disposable
/docs/examples/latex-end-to-end.clatex; compile while chapter.tex is selected and
expect both PDF pages, then CList/hosted two-way editing, source reading and test-link
policy/revocation checks. Do not repeat already-confirmed local fixtures. Native
exports/draft cases not explicitly reported remain pending. Modal styling tests
remain deferred; this checkpoint does not claim to close them.


## Shared account forms in large modals — 2026-12-17

Identity menu buttons now include shared Material icons. Generic account create/edit
and custom accountFlows setup use createAccountModalView in account-form.js to move
the same account-panel root into the shared large modal, with Account navigation on
the left and the form/service setup on the right. Existing forms already inside an
identity modal stay there. A source placeholder preserves return position and caller
lifetime; Save, Delete, Cancel and type-picker returns restore the existing panel.
Modal X uses the existing busy/draft-close decision rather than discarding the form.
No account schema, encryption, credential storage or eager service loading changes.

46 focused Node tests pass: node --test tests/account-panel.test.cjs
tests/account-state.test.cjs tests/account-reauthorization.test.cjs.
Includes moving/restoring the actual generic panel and existing save/delete failure,
draft, OAuth and source/session checks. The test DOM/modal shell is simulated; this
is not browser rendering or live OAuth/service validation.

User fixture: https://localhost.mooc.ca:51888/tests/orcid-account-setup.browser.html?v=2026-12-17.31
Expected PASS19; fixture modal shell/storage/encryption are mocked. In normal CList,
check Identity icons, edit an existing account, open a generic new-account form and
a custom service setup, Cancel/X with a draft, and ORCID account within its existing
modal. Confirm forms appear on the right, return restores Accounts, and only an
intentional Save writes. Browser/live confirmation remains pending.


Account modal follow-up 2026-12-17: creation titles use New <account type> Account; editing navigation includes New <account type>, opening a stacked creation modal while preserving the parent draft. Shared stacked large-modal navigation starts with ← Back. 47 focused Node tests pass across account-panel, account-state and account-reauthorization, including nested creation/cancel with no writes and preserved parent fields. DOM/modal shell are mocked; actual nested layout, Back/X and custom-service live checks remain user browser work.


## Service-owned account modal help — 2026-12-17

Moved field/action help to accountHelp metadata in all 22 built-in schema producers.
Shared account-form.js renders fields/create/edit strings only, without input-value
reads, service branches or label inference. ORCID-specific modal menus/help remain
in its own view module. Proxyp schema/help moved from kvstore.js to its own
js/services/proxyp/proxyp_account.js, in a type-scoped group excluded from guest and
foundation loading. Other group memberships remain unchanged. Shared typedefs,
modal design and future-service/loading guidance describe ownership.

75 focused Node tests pass:
node --test tests/account-help.test.cjs tests/account-panel.test.cjs tests/account-state.test.cjs tests/account-reauthorization.test.cjs tests/account-readiness.test.cjs tests/service-catalog.test.cjs tests/feature-plan.test.cjs tests/feature-loader.test.cjs tests/js-organization.test.cjs

New checks cover all catalog types' service-owned definitions, literal help rendering
without account-field access and Proxyp registration/loading isolation. Existing
account readiness fixture now explicitly mocks the modal shell; directory baseline
allows the additive Proxyp module/group and the already-present LaTeX imports.
This is Node/mock evidence, not full-suite, browser layout or live-service testing.
No agent browser checks, server requests, account writes, commit or push.


## New-account two-stage Help — 2026-12-17

All 22 built-in service schema modules now define accountHelp.onboarding: remote
account creation/access, then obtaining credentials/endpoints/identifiers and using
the existing CList connection form. Multiple-instance guides include a server text
input with optional service-owned suggestions. Link buttons appear after explicit
valid selection, and disappear immediately on edits. URLs are local preparations,
not network requests; web protocols/credential rejection and same-instance relative
routes are checked. Services without separate signup explain access/operator needs;
unknown universal administration routes are not fabricated. Existing account writes,
OAuth and script-group memberships are unchanged. Shared view renders metadata only.

77 focused Node tests pass:
node --test tests/account-help.test.cjs tests/account-panel.test.cjs tests/account-state.test.cjs tests/account-reauthorization.test.cjs tests/account-readiness.test.cjs tests/service-catalog.test.cjs tests/feature-plan.test.cjs tests/feature-loader.test.cjs tests/js-organization.test.cjs

New coverage checks both stages for every catalog type, optional instance metadata,
link preparation/expiration on changed instance, invalid protocols/embedded credentials,
subdirectory preservation, cross-instance rejection and no registration write.
DOM is simulated; no agent browser checks, registrations or authenticated service calls.
Manual check in normal CList: New Mastodon Account → Help should show no registration
or developer buttons until a server is confirmed; change server and verify buttons
vanish. New ORCID Account → Help should show registration and Developer Tools links
without a server prompt. Use an existing anonymous/operator-managed service guide to
confirm it explains access requirements instead of promising a separate signup.
Browser display/live destination acceptance is pending; no full-suite claim.


Blogger Help consolidation — 2026-12-17: moved the supplied seven dashboard/Google Cloud setup steps and their links into Blogger’s service-owned new-account Help. Authorized JavaScript origins uses the actual current CList origin. Removed the separate setup details dropdown from blogger_setup_view.js. Shared onboarding renderer now supports optional ordered steps; no Blogger-specific dispatch or text in common code. 35 focused Node tests pass across account-help, blogger-setup, blogger-enablement and blogger-publishing. Modal shells and service operations remain mocked where applicable; no browser, Google authorization, remote account creation or publication performed.


## Other account setup instructions consolidated — 2026-12-17

Audited all built-in account schemas, custom setup views and decorations. Moved
Dropbox inline app-console/scopes/callback/wiki instructions to service-owned guide
steps and links; removed the duplicate prose/links/code block from its form. Moved
Mastodon token-generation/scopes prose to its Help steps while retaining the manual
fields/details. Moved WordPress installation/application-password guidance into
Help steps and removed its inline paragraph. ORCID ordinary forms no longer repeat
setup paragraphs/developer link; the dedicated Sign in / edit dialogue keeps these
as previously requested. Its actual sign-in/registration controls remain available.
Other types already used service-owned guides or contained no duplicate setup Help.
Runtime errors/recovery, service actions, credentials and loading groups unchanged.

62 focused Node tests pass:
node --test tests/account-help.test.cjs tests/dropbox-setup.test.cjs tests/mastodon-setup.test.cjs tests/wordpress-setup.test.cjs tests/account-panel.test.cjs

Covers relocated guide steps/links, retained functional advanced sections, requested
ORCID dedicated-dialogue instructions, actual custom setup controllers and existing
account save/authorization ownership. DOM and service boundaries are mocked. Updated
affected browser fixture resource versions. No agent browser tests, live OAuth,
remote registration or publication. Normal CList browser presentation remains pending.


## ORCID, LaTeX and account/modal checkpoint — 2026-12-17

User confirms browser testing is complete for the current phase; the iterative
feedback supplied during implementation came from those browser checks. Record
this as user evidence, separate from automated tests. Each service's onboarding
instructions still needs individual review and testing; that review and further
flow improvements remain future work, not a claim that every remote signup or
developer page has been end-to-end verified.

Final combined automated checkpoint:2534/2534 Node tests passed (zero failures,
skips or cancellations), using node --test --test-reporter=tap "tests/*.test.cjs".
27 launcher Python tests and6 LocalRSS Python tests passed via unittest discovery
with launcher_*test.py and localrss_*test.py. Local logs:outputs/checkpoint-node-final.tap,
outputs/checkpoint-launcher.txt and outputs/checkpoint-localrss.txt (ignored by Git).
The Node sweep includes updated simulated-DOM support and assertions for the new
modal/navigation/toggle contracts, plus the additive Proxyp inventory. No agent
browser tests, remote account creations or publication writes were performed.

Checkpoint includes ORCID identity/profile/DID/creator metadata, desktop hostname/
offline support, multi-file LaTeX/shared collaborative components and sharing,
modal/interior-button styling, account forms and service-owned onboarding Help.
Generated executables, local tooling/specs, independent server checkouts and
historical server reports/handoffs are not release artifacts in this commit.


## Incoming chat consent modal - 2026-12-21

Live user feedback: Accept/Decline appeared below the chat scroll area, despite
the preceding 44-check session browser PASS. Replaced the inline prompt with
the shared modal shell and interior buttons. Only one connection prompt can
be shown at a time; a busy stacked/password dialog or additional request is
refused rather than replacing local work. An existing base dialog is preserved.
Dismissal, replacement and session disposal cannot authorize a connection.

Focused Node: node --test tests/p2p-session.test.cjs (14 tests, 51 checks PASS).
The fixture uses the actual shared modal shell; transport is simulated.
User browser retest: https://localhost:51888/tests/p2p-session.browser.html?v=2026-12-21.1
Expected PASS: 51 checks. Live two-client retest: incoming request appears in a
modal regardless of chat scroll position, local Accept or Decline is required,
both buttons use interior styling. Browser and live verification still pending.


## Fixed chat pane and Advanced modal - 2026-12-21

User reported the fixed 500px message history pushed the Advanced form below
the outer chat scroll. Chat now uses a fixed overlay with flexible, internally
scrolling history and a reserved composer; long discussion lists/status have
their own bounded space. Advanced opens in the shared small modal with the
original connection fields (no duplicate IDs); local ownership and session
disposal remain guarded while the form is mounted away from the pane.
The small Advanced and consent dialogs have viewport-relative sizing.

Focused Node: node --test tests/p2p-session.test.cjs tests/p2p-discussion-actions.test.cjs tests/p2p-discussions.test.cjs tests/chat-demand.test.cjs
44 tests passed, including 58 shared session checks.
User browser fixture: https://localhost:51888/tests/chat-layout.browser.html
Expected PASS: 12 checks (actual layout at 360x650 and 320x460; no network
other than local markup/styles). Session fixture:
https://localhost:51888/tests/p2p-session.browser.html?v=2026-12-21.2
Expected PASS: 58 checks. Real browser and live presentation not yet verified.


### Larger chat composer - 2026-12-21

Removed the visible privacy/name explanation from the fixed chat panel (alias
disclosure remains in the field's accessible label and tooltip). The composer
is now a five-row textarea; existing Enter-to-send and Shift+Enter behavior
remain, and a multiline draft is sent intact in the session fixture.
44 focused Node tests pass, including 59 session assertions.
Updated browser checks: chat-layout.browser.html (14 expected checks);
p2p-session.browser.html?v=2026-12-21.3 (59 expected checks).
Browser presentation is pending user verification.


### Chat alignment and idle status - 2026-12-21

User screenshot showed an empty status box, excess top spacing, mismatched
alias control heights, and bottom-aligned Send. Idle discussion state now
renders no empty status paragraph. The panel uses compact left-aligned
discussion actions, shared interior buttons, aligned edges and a top-aligned
Send. The shared single-line text input height matches the compact buttons;
the generated shell is synchronized. Advanced labels are My PeerID and
Remote PeerID.

61 focused Node tests pass: p2p-session, p2p-discussion-actions,
p2p-discussions, p2p-cards, chat-demand and startup-styles.
Updated layout browser fixture: https://localhost:51888/tests/chat-layout.browser.html
Expected PASS: 34 checks, including viewports 360x650 and 320x460.
Discussion actions fixture: 57 expected checks; browser presentation and
shared input baseline visual regression checks remain pending.


## Voluntary public identity sharing in chat - 2026-12-21

User confirmed live direct connection and two-way chat. Added optional
connection-scoped identity sharing, explicit profile verification and
Follow using the existing storage workflow; no PWS identity disclosure.
Focused Node command:
node --test tests/p2p-session.test.cjs tests/p2p-control.test.cjs tests/p2p-discussions.test.cjs tests/p2p-identity.test.cjs tests/p2p-messages.test.cjs tests/p2p-share.test.cjs tests/p2p-cards.test.cjs tests/chat-demand.test.cjs tests/chat-entry.test.cjs tests/startup-styles.test.cjs tests/feature-groups.test.cjs tests/js-organization.test.cjs
106 focused Node tests passed.
Browser fixtures (user runs):
https://localhost:51888/tests/p2p-session.browser.html?v=2026-12-21.4 (64 expected checks)
https://localhost:51888/tests/p2p-control.browser.html?v=2026-12-21.4 (30 expected checks)
https://localhost:51888/tests/p2p-discussions.browser.html?v=2026-12-21.4 (41 expected checks)
Browser fixtures mock transport/verification/storage; Node includes real
Ed25519 verification and two-controller exchange using mocked profile HTTP.
Live retest: two current CList instances, join anonymously then Share identity
with a particular peer; recipient sees Verify identity, clicks it and then
Follow. Confirm Following contains the correct public did:web; no identity
exchange with unchecked/declined joins or later peers. Actual profile CORS
and live storage are not established by the Node run.

### Chat admission and optional signed-only host (2026-12-21)

Run `node --test tests/p2p-session.test.cjs tests/p2p-control.test.cjs`. Open `tests/p2p-session.browser.html` (76 assertions expected). In two refreshed CList clients, test anonymous Join with the Advanced signed-only option off, reject an unsigned Join with it on, then request with public identity sharing enabled. Host Verify must be explicit and successful before Accept in signed-only mode. Optional host disclosure lets the joiner Verify before Continue. Decline on either end prevents chat admission. Verify must not open a page, send credentials, or automatically Follow. The PWS identity is never involved. Check guest anonymous admission with signed-only off. Live checks remain pending.

### Chat identity action correction (2026-12-21)

User reported PASS: 76 session browser checks and successful live accept/reject; the post-admission Share identity action appeared incorrectly on the joiner side. The action now appears only for an inbound, locally accepted channel, not for outgoing joins or aliases/role claims received from peers. 54 targeted Node tests passed (peer controls, peer sessions, chat demand/entry, feature groups and JS organization). Recheck `https://localhost:51888/tests/p2p-control.browser.html?v=2026-12-21.6` (34 assertions expected) and refresh both clients for a live UI retest. No agent browser execution.


### C03.1 PWS sharing consent pilot (2026-12-22)

Run `node --test tests/p2p-control.test.cjs tests/p2p-session.test.cjs tests/pws-identity.test.cjs tests/pws-setup.test.cjs tests/chat-demand.test.cjs tests/chat-entry.test.cjs tests/feature-groups.test.cjs tests/js-organization.test.cjs tests/p2p-messages.test.cjs tests/p2p-share.test.cjs tests/p2p-discussions.test.cjs tests/chat-passive-consumers.test.cjs`.
Open `https://localhost:51888/tests/p2p-control.browser.html?v=2026-12-22.1` (50 assertions expected) and `https://localhost:51888/tests/p2p-session.browser.html?v=2026-12-22.1` (82 assertions expected).
Refresh both live clients; connect and click Test private sharing next to the
intended peer. Decline first, then send a fresh invitation and Accept on a
client with an existing unlocked PWS identity. Verify that no DID is sent on
decline, only the invitation-specific verified PWS DID is reported on acceptance,
and no document, Space URL, capability, or credentials are exchanged. No remote
PWS operation occurs. No automatic key creation; a missing identity requires
explicit account preparation. Browser/live evidence is pending. The two
upstream Survey script-inventory assertions were updated for the new
survey-formats.js, without altering startup policy; no new runtime script added.

### C03.2 private synthetic storage pilot (2026-12-22)

User-confirmed C03.1: peer control 50 and session 82 browser checks PASS;
live decline and accepted, verified PWS DID PASS. C03.2 automated:
135 targeted Node tests passed: `node --test tests/pws-setup.test.cjs tests/pws-identity.test.cjs tests/js-organization.test.cjs tests/feature-groups.test.cjs tests/web-page-publishing.test.cjs tests/p2p-control.test.cjs tests/p2p-session.test.cjs tests/account-help.test.cjs tests/account-panel.test.cjs`.
Refresh, open Manage Accounts and a connected PWS account, choose Test private
storage, and confirm. Expected PASS status includes the exact test resource URL,
owner read and anonymous denial. The synthetic HTML remains stored; no grant,
publication, editor contents, or account modification. Cancel must do nothing.
Mocked HTTP tests cover inherited/explicit policy, anonymous visibility,
conditional create, owner bytes/media type, lost response, failed verification,
scope change and action-only loading. A single new onDemand script, no change
to guest/common scripts. No agent live service writes; live test pending.


### C03.3 delegated synthetic access (2026-12-22)

User-reported C03.2 live hosted test passed. C03.3 targeted Node: 81 pass,
zero failures (cryptographic proof, tampering, invocation, negative access
checks, scoped revocation, consent state and loader inventory).
Command: `node --test tests/pws-identity.test.cjs tests/pws-setup.test.cjs tests/p2p-control.test.cjs tests/p2p-session.test.cjs tests/js-organization.test.cjs tests/feature-groups.test.cjs`.
Manifest 408 total, foundation 8, common 165, all-account 256, 30 demand-only
groups / 152 scripts. New pws-delegation group is action-only.
User browser gate: `https://localhost:51888/tests/p2p-control.browser.html?v=2026-12-22.4`
(62 checks expected); `https://localhost:51888/tests/p2p-session.browser.html?v=2026-12-22.4`
(82 checks expected). Live gate: refresh both clients, use two different
CList accounts with different existing PWS DIDs. Owner needs a connected
hosted Space; recipient only needs an existing dedicated key. Connect, send
Test private sharing, Accept, then explicitly Grant test read access. Recipient
clicks Check delegated access and confirms; expect PASS with root, neighbor,
collection and conditional PUT denied. Owner clicks Revoke test grant; recipient
rechecks and expects HTTP 404. For expiry, reconnect for another grant and
repeat before and after expiry plus the verifier's clock-skew grace (allow
11 minutes from grant issue). Controls are held only for the live channel,
for up to 20 minutes. No real documents, no automatic network activity on
receipt, no automatic retries. Browser/live results pending.

### Start shared document validation (2026-12-22)

`node --test tests/p2p-collaboration.test.cjs`: 8 passed, including the
initially hidden empty validation message and visible missing-title error.
Manual check: refresh, open Start Document, and verify no red box appears
until submitting a blank title. Cancel without creating a document.
Browser verification pending.


### PWS invitation feedback (2026-12-22)

User reported clicking Test private sharing with no visible result.
The invitation now reports preparation immediately, duplicate/expired or
stale selection, readiness failure and send status; PWS status/action rows
scroll into view. An occupied recipient modal is reported locally without
automatically sending a reply or disclosing identity.
71 targeted Node tests passed: `node --test tests/p2p-control.test.cjs tests/p2p-session.test.cjs tests/p2p-messages.test.cjs tests/p2p-share.test.cjs tests/chat-demand.test.cjs tests/js-organization.test.cjs tests/feature-groups.test.cjs`.
Browser fixture: `https://localhost:51888/tests/p2p-control.browser.html?v=2026-12-22.5`
(69 checks expected). Live retest: refresh both clients, reconnect and click
Test private sharing; report sender status and whether recipient gets prompt.
Exact live cause not established.


C03.3 user-reported hosted live verification (2026-12-22): distinct downes
and louielouie identities. Recipient read passed; root, neighbor, collection
and write access denied. Owner explicitly revoked the grant (PASS), then
recipient rechecked and received HTTP 404. Live revocation PASS. Expiration
without revocation remains untested; browser fixtures not reported.

C03.3 user-reported natural-expiration check (2026-12-22): fresh grant with
expiry 15:38 UTC, no revocation; delegated read denied after waiting. PASS.
Exact recheck time was not reported. All planned hosted C03.3 live checks
now passed; this does not establish the exact server clock-skew boundary.


### C03.4 explicit private document Open (2026-12-22)

Test-only: exact synthetic bytes, bounded response, one delegated GET and
offline grant proof; local expiry refusal, no HTML parsing or rendering,
literal text in the CList reader, no automatic access on incoming grant,
no diagnostic writes on Open, and stale reader/account/session rejection.
104 targeted Node tests passed:
`node --test tests/pws-identity.test.cjs tests/pws-setup.test.cjs tests/p2p-control.test.cjs tests/p2p-session.test.cjs tests/reader-controller.test.cjs tests/feature-groups.test.cjs tests/js-organization.test.cjs`.
Browser gates (user-run): `https://localhost:51888/tests/p2p-control.browser.html?v=2026-12-22.6`
(71 checks expected); `https://localhost:51888/tests/reader-boundary.browser.html?v=2026-12-22.6`
(PASS including private-reader literal-text and stale-render checks).
Live: refresh two distinct accounts, connect, invite/accept, issue a new
synthetic grant. Recipient clicks Open test document and confirms. Reader
must display the heading CList private storage test and paragraph Synthetic
test content. No personal data. Revoke, then Open again: reader shows
denial, no content. Browser/live results pending; actual document selection
and encryption remain future work, not part of this pilot.

C03.4 user-reported hosted live result (2026-12-22): Open displayed the
exact synthetic heading and paragraph in the Read pane. After the requested
revocation/reopen test, the Read pane displayed "Private document" and
"Delegated read denied or grant expired." PASS for read and denial rendering;
this message does not distinguish revocation from expiry. Browser fixture
results not reported.


### C03.5 persistent owner grant management (2026-12-22)

168 targeted Node tests passed:
`node --test tests/pws-identity.test.cjs tests/pws-setup.test.cjs tests/p2p-control.test.cjs tests/p2p-session.test.cjs tests/reader-controller.test.cjs tests/feature-groups.test.cjs tests/js-organization.test.cjs tests/account-transfer.test.cjs tests/account-panel.test.cjs tests/account-help.test.cjs tests/p2p-collaboration.test.cjs tests/chat-demand.test.cjs`.

Coverage: actual proof signing and encrypted owner records with mocked KV/PWS;
explicit lazy-loaded account controls; no PWS request when listing; selected
grant revocation; concurrent attempt protection; lost write or revoke response
fails closed; reserved keys cannot be edited/deleted as accounts. Prior chat
and reader tests also run. This is not live server validation.

One hosted end-to-end test (user-reported PASS, 2026-12-22): reload both clients with distinct
accounts. Use Test private sharing, Accept, Grant test read access and Open
test document. While the original chat remains open, in a separate tab signed
in as the owner open Manage Accounts > connected PWS account > Manage sharing
grants. Revoke the new grant there; recipient Open should show denial before
its five-minute expiry. Refresh the owner tab and reopen the list; the grant
should say Revocation confirmed. Browser fixtures for peer controls, sessions
and reader are `/tests/p2p-control.browser.html`, `/tests/p2p-session.browser.html`
and `/tests/reader-boundary.browser.html`; run when validating those boundaries.
No browser execution by the coding agent.

C03.5 live result: recipient denial persisted after owner refresh, and the
reopened owner grant list still showed Revocation confirmed. The reported
misencoded display separators were corrected using JavaScript Unicode escapes.


### C03.6 encrypted one-to-one UTF-8 document pilot (2026-12-22)

192 targeted Node tests passed:
`node --test tests/pws-identity.test.cjs tests/pws-setup.test.cjs tests/p2p-control.test.cjs tests/p2p-session.test.cjs tests/reader-controller.test.cjs tests/feature-groups.test.cjs tests/js-organization.test.cjs tests/startup-foundation.test.cjs tests/account-panel.test.cjs tests/account-help.test.cjs tests/account-transfer.test.cjs tests/p2p-collaboration.test.cjs tests/chat-demand.test.cjs`.

Real WebCrypto and mocked KV/PWS verify a fresh encrypted resource, no plaintext
in the upload or receipt, encrypted owner key saved before PUT, wrong key and
tampered signature/digest rejection, signed delegated GET and literal text,
denial, durable revocation, and no PUT on uncertain key persistence. Peer
controller tests require acceptance and separate local selection, bound
exchange proof, no auto-open, closed-channel rejection, and explicit file
confirmation before reading it. The manifest
adds only an action-demand group. No actual browser or hosted-service check
was run by the agent. Live gate: refresh both clients, connect distinct
accounts, choose Share document, recipient Accept, sender choose hosted Space
and a harmless UTF-8 .txt file, Share encrypted document, recipient Open
document. Then revoke and re-open; expect denial, and confirm saved grant
status in Manage Accounts. Browser regression fixture URLs:
`/tests/p2p-control.browser.html`, `/tests/p2p-session.browser.html`,
`/tests/reader-boundary.browser.html`. Do not use sensitive content for
this initial live test.

User-reported hosted live test PASS (2026-12-22): all five requested steps
completed successfully, including encrypted text sharing, recipient Open,
and denial after revocation. Separate browser-fixture results and owner
grant-list verification were not reported for this stage.

### C03.7 persistent shared document library (2026-12-22)

204 targeted Node tests passed:
`node --test tests/pws-identity.test.cjs tests/pws-setup.test.cjs tests/p2p-control.test.cjs tests/p2p-session.test.cjs tests/reader-controller.test.cjs tests/feature-groups.test.cjs tests/js-organization.test.cjs tests/startup-foundation.test.cjs tests/account-panel.test.cjs tests/account-help.test.cjs tests/account-transfer.test.cjs tests/p2p-collaboration.test.cjs tests/chat-demand.test.cjs tests/account-state.test.cjs`.

Tests cover explicit recipient save with real WebCrypto, encrypted account
persistence, independent random recipient record ID, repeated save, no PWS
fetch on save/list, expired and wrong-key rejection, recipient reopening and
forgetting, owner reopen and revocation, local consent and demand loading.
Hosted live and separate browser fixture checks remain pending. Live gate:
share harmless text between distinct accounts, recipient Open then Save access,
refresh both clients, open Manage Accounts > Shared documents in both, open
the saved recipient and owner copies, revoke the grant from the owner library,
then confirm recipient denial (before the five-minute expiry if possible).
Recipient Forget is optional. Fixture: /tests/p2p-control.browser.html.

### C03.8 independent recipient grants for existing encrypted documents (2026-12-22)

207 targeted Node tests passed:
`node --test tests/pws-identity.test.cjs tests/pws-setup.test.cjs tests/p2p-control.test.cjs tests/p2p-session.test.cjs tests/reader-controller.test.cjs tests/feature-groups.test.cjs tests/js-organization.test.cjs tests/startup-foundation.test.cjs tests/account-panel.test.cjs tests/account-help.test.cjs tests/account-transfer.test.cjs tests/p2p-collaboration.test.cjs tests/chat-demand.test.cjs tests/account-state.test.cjs`.

Real WebCrypto, mocked KV/PWS: one immutable ciphertext, separate grants
and wrapped keys for distinct recipients, five-minute/one-hour/24-hour
validation, local-only source list and deduplication, wrong recipient/key,
wrong owner, invalid duration, digest/public-policy rejection, lost grant
persistence, and independent durable revocation. Controller and view
tests cover no automatic listing, explicit local source selection,
confirmation binding, and no file reading for an existing resource.
Live gate: refresh both clients, use Share document and recipient Accept,
select the owned Space, Choose saved document, choose one-hour access,
Share encrypted document and recipient Open/Save access. Confirm the
owner library lists separate grants with identical resource URLs; revoke
the old grant, confirm the new one still opens, then revoke the new grant
and confirm denial. Prefer two distinct recipient identities when available;
two successive grants for the same recipient also exercise individual
grant IDs. A 24-hour grant is tested in Node, not yet on the hosted service.
No agent browser test performed; fixture /tests/p2p-control.browser.html.

### C03.9 private PWS Save destination (2026-12-22)

280 targeted Node tests passed:
`node --test tests/pws-identity.test.cjs tests/pws-setup.test.cjs tests/p2p-control.test.cjs tests/p2p-session.test.cjs tests/reader-controller.test.cjs tests/feature-groups.test.cjs tests/js-organization.test.cjs tests/startup-foundation.test.cjs tests/account-panel.test.cjs tests/account-help.test.cjs tests/account-transfer.test.cjs tests/p2p-collaboration.test.cjs tests/chat-demand.test.cjs tests/account-state.test.cjs tests/save-panel.test.cjs tests/save-menu-loading.test.cjs tests/file-save.test.cjs tests/page-store-save.test.cjs tests/dropbox-save.test.cjs`.

Coverage: real WebCrypto and mocked PWS/KV for owner-only encrypted
document with no grant, signed descriptor tampering, durable key before
PUT, uncertain persistence/PUT and unconfirmed library state, owner open,
later independent grant to same resource, revocation without owner loss,
Save chooser confirmation/cancellation and stale modal/session, text-only
visibility and demand loading, existing Save destination regressions.
Manifest: 414 scripts, 165 common, 8 foundation, 257 all-account selected,
32 demand-only groups / 157 demand scripts. No agent browser test or
hosted-service check. Live gate: refresh, use Text editor > Save >
Save to PWS (private), choose title/Space and confirm, then Manage
Accounts > PWS documents (formerly Shared documents) > Open; verify no
grant on the owner-only record. Connect a recipient, Share document >
Accept > Choose saved document; select the private record and share,
recipient Open, confirm owner grant URL matches the private record
and revoke independently. Fixtures: /tests/p2p-control.browser.html,
 /tests/reader-boundary.browser.html. Use harmless text.

### Source-launch LocalRSS dependency recovery (2026-12-28)

Windows source launcher using C:\Python313\python.exe had missing aiohttp,
Flask and both shared CList backend packages. `python launcher.py --setup-localrss`
explicitly installs all requirements in a dedicated per-user venv outside the
served tree, verifies the complete bundle, and marks it ready for later launches.
Normal launch and existing shortcuts reuse it without installing packages.
Failed setup and requirement changes invalidate readiness. Frozen builds retain
their packaged dependency checks. Python tests (no package installs/network):
`python -m unittest discover -s tests -p 'localrss_*test.py' -v` (11 passed)
and `python -m unittest discover -s tests -p 'launcher_*test.py' -v` (27 passed).
Live gate: run setup once using the shortcut's Python, restart the launcher,
confirm successful LocalRSS startup or a pre-existing listener on port 8787.
Actual user-profile installation and package downloads not performed by agent.

### C03.10 standard PWS Save, Read and Chat (2026-12-28)

Supersedes the C03.9 live workflow above. 344 targeted Node checks passed
(PWS setup/identity, peer controls/sessions/Collab, Read controller,
Save panel/loading, account/help/transfer/state, file/page/Dropbox Save,
feature groups, JS inventory, startup, service catalog/preferences,
management and publication regressions). Includes multiple named Save
destinations, missing-title-only prompt, connected legacy account Read,
deduplicated scoped document listing, literal expand, per-grant revoke,
Shared with me demand loading, saved-source modal before invitation,
consent/proof and captured-destination guards, no document upload/fetch
on invitation, automatic verified saved access only after acceptance,
decline/replay/stale checks and independent successive invitations.
Manifest counts unchanged (414 scripts, 165 common, 8 foundation,
257 selected with all accounts, 32 demand groups / 157 demand scripts).
User browser/live gate (both clients refreshed): Text editor with
title > Save > named PWS account; Read > that account > Expand;
in a direct chat to a different PWS identity Share document > named
account and saved document > Send invitation; recipient Accept > Open
document, or Read > Shared with me > Expand after refresh. Owner Read >
account > sharing permissions > Revoke, then recipient Expand (denial).
Use harmless text. User browser fixtures /tests/p2p-control.browser.html
and /tests/reader-boundary.browser.html. No agent browser or hosted test.
2026-12-29 user report: all live workflow steps worked. Follow-up observations:
use standard reader actions, support editor loading, preserve references, clarify
copy versus delegated access, and verify through a named discussion. Individual
fixture counts were not reported.

### C03.11 storage-independent document copy (2026-12-29)

Focused Node checks: `node --test tests/document-copy.test.cjs tests/pws-setup.test.cjs tests/p2p-control.test.cjs tests/p2p-session.test.cjs tests/reader-boundary.test.cjs tests/feature-groups.test.cjs tests/js-organization.test.cjs tests/dropbox-save.test.cjs tests/file-save.test.cjs tests/file-recognition.test.cjs`. 181 passed, zero failures/skips. Covers bounded detached copy and references, exact-channel consent, normal admitted peer Share document controller with no PWS identity path, decline/replay/stale/unsolicited packets, local source selection, mocked Dropbox provider, PWS owner/recipient encrypted reference round trip, standard reader expansion and editor handoff, existing PWS access grants, native recognition and loading policy. No real browser, Dropbox, PWS, named discussion or WebRTC request by agent. Manifest: 415 scripts, 165 common, 8 foundation, 257 all-account selected, 33 demand groups / 158 demand scripts.

User browser: `/tests/document-copy.browser.html` (expected PASS), then `/tests/p2p-control.browser.html`. Live: use two clients in an ordinary named Create / Join discussion. Save harmless Text content with a reference in a local CList page or PWS. Share document > select source and item > Send a copy (default). Recipient Accept > Open (literal text/citation) > Save copy to CList. Refresh and load the independent saved page; no PWS identity or grant required for copy. Also try local UTF-8 file and Dropbox if configured, and verify PWS Read uses Expand/Collapse and Load into editor. Share access remains available for PWS; verify prior read grant and revoke workflow separately. Live evidence pending.

### C03.11 chooser layout follow-up (2026-12-29)

User reported PASS: 12 checks in the original copy browser fixture, followed by a live chooser layout failure: local file displayed inapplicable document, method, and expiry fields. The original fixture omitted production CSS. Revised fixture loads interface and reader CSS, checks actual visibility, 25-document scrolling and long-title wrapping, last-row selection, and method/expiry reset on location changes. Focused Node command above repeated: 181 passed, zero failures/skips. User-reported revised browser fixture: PASS: 24 checks (2026-12-29). Live transfer remains pending.

### Named chat join recovery (2026-12-29)

User live report: joining expired test returned unavailable; joining test2 afterward failed WebRTC negotiation. The session had no target cleanup for PeerJS's peer-unavailable event and list rows stayed locked after asynchronous failure. The matching unopened admission is now cancelled without cancelling unrelated connections; failed/closed/timed-out admission unlocks the owned list row. Named discussion activation occurs only on admission. No automatic retry or identity disclosure. The actual cause of the second live WebRTC negotiation failure is not established.

Node: `node --test tests/p2p-*.test.cjs tests/document-copy.test.cjs tests/js-organization.test.cjs tests/feature-groups.test.cjs` — 163 passed, zero failures/skips. Shared session fixture 92 assertions; directory fixture 47 assertions. User browser checks: /tests/p2p-session.browser.html and /tests/p2p-discussions.browser.html (expected 92 and 47); live retest with expired then current named discussion pending.

### Document chooser presentation (2026-12-29)

User requested standard account-button document rows and concise Send copy action; Share access remains the alternate action. Removed sender explanatory paragraph, retained status/errors and recipient consent. Node: 46 focused tests passed (p2p-control, document-copy, feature-groups, js-organization). Revised document-copy browser fixture expects 27 checks: account styling, selection highlight and action labels added; User-reported revised browser fixture: PASS: 27 checks (2026-12-29); live confirmation pending.

### PWS cold document listing and chat identity labels (2026-12-29)

User live report: PWS chooser failed with pwsListOwnedShareSources is not defined; shared public identities still displayed Anonymous. Fixed evaluation order: explicitly await demand-group readiness before resolving the library function. New regression reproduces exact ReferenceError before fix and exercises real encrypted saved-document listing and reading after mocked asynchronous group loading, including references and expired selection. No eager loading or new writes. Display uses disclosed DID on exact admitted channel, explicitly unverified until successful local verification; chat messages indicate verified peer, not message signature. No account alias/DID automatically broadcast or installed as authorization. Node: 204 passed, zero failures/skips, using pws-setup, document-copy, p2p-*.test.cjs, feature-groups and js-organization. User-reported browser fixtures (2026-12-29): peer controls PASS: 77 checks; chat messages PASS: 15 checks. Live PWS listing and recipient labels pending.


### 2026-12-29 — Streamlined chat sharing
One Share document toolbar action per chat, available after admission; choose a recipient if multiple are connected. The chooser also offers New shared editor (invite discussion) with locally available supported formats. This is an explicit discussion-wide invitation, not an implicit copy or PWS grant. Keep private copy/access consent and verification unchanged. Transcript contains chat messages and concise events; identity and document controls are in Chat items outside history. Received copies and collaboration invitations use small action dialogs when no unrelated dialog is open. No automatic open/download/identity disclosure. Browser fixtures: document-copy.browser.html (41 checks expected) and chat-layout.browser.html (36 checks expected). Focused Node suite passed 166 tests; live two-account confirmation pending.


### 2026-12-29 — Discussion directory presentation and heartbeat lifecycle
The discussion name is the Join button; an unchecked 'share identity' checkbox sits alongside it. Before admission the transcript and composer are hidden and the scrollable directory uses the available pane. Creating or admitting a discussion shows chat; leaving restores the directory. Client filters expired records (the current service uses a 300-second TTL) and suppresses exact peer IDs confirmed unavailable for the captured directory/session. A guest leaves locally, stopping its own heartbeat without DELETEing the room. Remaining clients continue their existing heartbeats. The deployed server still keeps a single original joinInfo.peerId per name: a participant heartbeat can renew an unavailable host's target. True host-independent availability needs a separate server protocol change (per-admitted-participant leases, peer-bound registration and only eligible join targets); no automatic WebRTC connection probes or implicit identity disclosure. No server deployment was performed. Focused Node: 168 tests passed. Browser fixtures: p2p-discussions.browser.html (52 checks), chat-layout.browser.html (44 checks).

### 2026-12-29 - Participant-leased Discussions server candidate
Run: python -m unittest discover -s deploy/discussions -v
Result: 10 SQLite tests passed, including creator departure, independent
heartbeat expiry, last departure, unauthorized operations, one-use admission
tickets, public projection and concurrent worker transactions.
The server patch also passed git apply --check against the fetched upstream
source. The candidate is not deployed; Flask HTTP integration, CList client
integration and live multi-client verification are pending.

### 2026-12-29 - Participant-leased directory client integration
Focused Node: 234 passed (including 8 new participant lease tests).
Command: node --test tests/p2p-*.test.cjs tests/discussions-*.test.cjs tests/document-copy.test.cjs tests/js-organization.test.cjs tests/feature-groups.test.cjs
New coverage: versioned listing and TTL, captured directory transport, unique
lease secret, authenticated heartbeat and leave, local admission before ticket
issuance, wrong room/expired context rejection, guest redemption, stale join
cleanup, and peer-supplied URL ignored. No browser or live service test was
run. The 10 SQLite server tests passed in the previous stage. The client
deployment switch defaults to false until the server update is deployed.

### 2026-12-29 - Hosted Discussions lease protocol enabled for live test

Stephen reports Claude deployed the new API at https://discussions.mooc.ca:
19 container tests passed (10 original, 1 per-kvstore limit, 8 HTTP route
tests). Live health, legacy public directory, versioned public discovery
(30s/90s, no-store), unauthenticated 401, allowed-origin CORS and disallowed
origin rejection all passed. SQLite created in persistent data; legacy files
preserved. No live test rooms were created. Server-side evidence is reported
by the user, not independently rerun here. External kvstore issuers now
have a shared limit of 20 rooms per issuer. CList handles a 429 create rejection
with the documented fixed limit message, without automatically retrying or
activating the discussion. The local defaults flag is now true.
Focused Node regression: 235 passed, including the new limit test, no failures.
Command: node --test tests/p2p-*.test.cjs tests/discussions-*.test.cjs tests/document-copy.test.cjs tests/js-organization.test.cjs tests/feature-groups.test.cjs
Live three-client test pending: A creates, B joins, A leaves, C joins B,
B leaves, C leaves. Verify remaining target after each departure and removal
after final departure on the refreshed directory. Repeat with abrupt final
disconnect (90-second lease plus up to 15 seconds for listing refresh).

### 2026-12-29 - Live three-client Discussions test (agent-run, user authorized)

PASS: three independently signed-in CList clients (downes, louielouie,
louielouie2) in the in-app browser, all using the deployed participant-leased
directory. A created a private disposable room, B joined with A's explicit
acceptance, A left, C joined the same room via B with B's explicit acceptance,
B left, and C left. The surviving room remained listed after each intermediate
departure; after the final departure all three directories showed no rooms.
No public identity disclosure or document sharing was selected. No test room
remains. Initial Create before PeerID assignment showed the expected validation
message; after signaling was ready the same Create succeeded. Abrupt final
disconnect/90-second lease expiry was not separately live-tested in this run
(covered by the isolated server tests).

### 2026-12-29 - Abrupt final disconnect (live, agent-run)

PASS: a signed-in client created a private disposable discussion. A second
client confirmed the listing, then the creator's only tab was closed without
clicking Leave Discussion. The room remained listed at 0, 23, 42, 61 and 80
seconds after close. At approximately 100 seconds the observing client's
directory automatically showed no discussions (within the 90-second lease
plus 15-second refresh window). A separate signed-in client's fresh directory
also confirmed the room was absent. No identity or content shared; no test
room remains. Both explicit final departure and abrupt final disconnect have
now passed live verification.

### 2026-12-29 - Live PWS document copy through named chat (agent-run, user authorized)

PASS for hosted save/read and direct copy transfer: downes saved a synthetic
Text document with one structured public-feed reference to My Web Space.
Read > My Web Space listed it; standard Expand displayed the exact synthetic
text and complete reference, and Load into editor was present. Two signed-in
clients (downes and louielouie) joined a named private discussion through
Create/Join and explicit admission, without sharing public identity. The
single Share document chooser listed the PWS document, defaulted to Send a
copy and did not show expiry. The recipient explicitly accepted, opened the
copy and saw the same body and full reference. Chat items > Save copy to CList
reported Copy saved. Both participants left the discussion. No PWS grant,
recipient PWS identity exchange or publishing was selected. Synthetic source
and saved copy remain.

Incomplete: reopening the saved copy after leaving chat was blocked by
"Encryption key not found. Please log in again" in the recipient's in-app
browser session (two accounts in separate tabs of the same origin). Cause
not established. The UI save acknowledgement was observed, but independent
reopening after refresh and editor loading were not verified live. The sender
also saw an off-screen Read navigation after using the editor at the narrow
viewport; refresh restored Read. Other storage sources and independent
browser profiles were not tested in this run.

### 2026-12-29 - Tab-isolated authentication

The live two-account copy test exposed a shared-auth/tab-key mismatch. The new
Node regression uses the actual session-source, credential installation and
logout/snapshot code with two simulated tabs sharing cookies/localStorage but
separate sessionStorage. Before the fix all five initial cases failed: remote,
Local and file same-server account switching, legacy shared session fallback,
and same-host different-port collision. Now each tab owns its token, username,
expiry and encryption key; refreshing keeps its selected server; shared login
signals no longer restore another tab. Independent fresh tabs require Login,
and existing sessions require a fresh login after upgrading. Legacy query
redirects cannot establish the required complete session and are rejected without
credential writes; ORCID redirect remains intact. This prevents accidental tab
session replacement, not malicious same-origin script access or inherited
sessionStorage in a duplicated/opener-created tab.

Focused Node: 121 passed, zero failures/skips. Command:
`node --test tests/session-tab-isolation.test.cjs tests/early-auth.test.cjs tests/auth-credentials.test.cjs tests/session-lifecycle.test.cjs tests/startup-foundation.test.cjs tests/feature-groups.test.cjs tests/js-organization.test.cjs tests/document-copy.test.cjs tests/pws-setup.test.cjs tests/orcid-redirect.test.cjs`.
Full Node sweep: 2,704 passed, 38 failed (2,742 total tests). The identical 38
failed in the pre-change source overlay on the existing working tree (manifest
inventory/group expectations and one Chat demand fixture). No new failure names;
not a full-suite pass. No live login or browser fixture run by agent this turn.

Live gate: refresh both CList tabs, sign in as different users, refresh the first
again and confirm it still has its own identity and account list, then log out of
one tab and confirm the other remains signed in. Reopen the previously saved
synthetic received copy and load it into an editor; verify its reference. Do not
clear site data or delete any documents to perform the test.

2026-12-29 user live follow-up: after fresh sign-ins, refreshing the downes tab
retained its identity. Read > Shared with me showed an older expired access
grant (not the saved copy). In louielouie, Load > CList (local) successfully
loaded the previously saved independent copy into the editor. The user subsequently
confirmed that the Creative Commons reference also appeared in the editor.
Cross-tab logout behavior has not yet been reported live.

2026-12-29 user live follow-up: louielouie sent a document from CList local storage
to downes. The received document opened in Read with its references under a
separate References heading. User confirmed that presentation was intentional;
reference-aware reader interactions are deferred future work (reader-workflow.md).
Independent recipient save/reload was not separately reported for this local-source
transfer.

2026-12-29 user live local-file test: the recipient chose Open and confirmed the
received content was intact. Save copy was offered in the receipt dialog but no
Save action was visible in Read after opening. User requested a future standard
reader save-copy action (docs/reader-workflow.md). Recipient persistence was not
tested in this transfer.

2026-12-29 user-reported Dropbox document copy live test: worked perfectly.
User requested that the future reader recognize and render HTML as HTML rather
than display source text (docs/reader-workflow.md). No separate save/reload
or specific file format detail was reported.

2026-12-29 user-reported live unified Share document > New shared editor:
Collab creation, recipient invitation acceptance and bidirectional editing
worked perfectly. User subsequently confirmed live Slides and LaTeX checks
also passed through the same unified Share document workflow.

### 2026-12-29 - Regression fixture reconciliation after document sharing

The 38 failures were reconciled without changing application code, lowering
assertion coverage, removing profile combinations or changing loading policy.
The independent historical inventory/order check in feature-groups.test.cjs
confirms the extra script is js/files/document-copy.js. The demand group is
explicitly checked to have one script, no dependencies, and no automatic
foundation, guest or all-account selection. Current exact inventory: 415
scripts, 8 foundation, 165 common, 257 all-account selected, 33 demand groups
with 158 scripts. The shared Chat demand fixture now checks that the ready
PeerID updates My PeerID in Advanced and is absent from the chat transcript;
all previous cold loading, share, ownership and cleanup checks remain.

Browser fixture URLs below use refreshed helper and manifest cache versions.
These expected counts are from the matching shared Node fixtures, not a
browser run. Browser verification is pending (the user performs it). Start
with Chat demand, which has a behavior assertion beyond inventory counts.

| Browser fixture | Expected result |
| --- | --- |
| [calendar-demand](https://localhost:51888/tests/calendar-demand.browser.html?v=2026-12-29.12) | PASS: 23 checks |
| [chat-demand](https://localhost:51888/tests/chat-demand.browser.html?v=2026-12-29.12) | PASS: 30 checks |
| [collab-core-demand](https://localhost:51888/tests/collab-core-demand.browser.html?v=2026-12-29.12) | PASS: 22 checks |
| [collab-setup-boundary](https://localhost:51888/tests/collab-setup-boundary.browser.html?v=2026-12-29.12) | PASS: 21 checks |
| [editor-sharing-demand](https://localhost:51888/tests/editor-sharing-demand.browser.html?v=2026-12-29.12) | PASS: 14 checks |
| [management-demand](https://localhost:51888/tests/management-demand.browser.html?v=2026-12-29.12) | PASS: 45 checks |
| [public-feed-boundary](https://localhost:51888/tests/public-feed-boundary.browser.html?v=2026-12-29.12) | PASS: 18 checks |
| [public-feed-demand](https://localhost:51888/tests/public-feed-demand.browser.html?v=2026-12-29.12) | PASS: 15 checks |
| [public-feed-reading-demand](https://localhost:51888/tests/public-feed-reading-demand.browser.html?v=2026-12-29.12) | PASS: 18 checks |
| [summary-boundary](https://localhost:51888/tests/summary-boundary.browser.html?v=2026-12-29.12) | PASS: 12 checks |
| [summary-demand](https://localhost:51888/tests/summary-demand.browser.html?v=2026-12-29.12) | PASS: 14 checks |
| [translation-boundary](https://localhost:51888/tests/translation-boundary.browser.html?v=2026-12-29.12) | PASS: 14 checks |
| [translation-demand](https://localhost:51888/tests/translation-demand.browser.html?v=2026-12-29.12) | PASS: 15 checks |

Final full Node rerun: **2,742 passed, 0 failed, 0 cancelled, 0 skipped**
(88.22 seconds; all 315 top-level tests/*.test.cjs files, including exhaustive
1,048,576- and 524,288-profile matrices). The first rerun found one additional
stale demand-group count in management-demand; the focused test passed after
correction, then the entire suite was rerun successfully. Command in PowerShell:
`$tests = @(Get-ChildItem tests -Filter '*.test.cjs' | ForEach-Object {$_.FullName}); node --test $tests`.
No browser or live remote checks performed in this test-only reconciliation.
No commit or push; obtain user approval before either operation.


### HTTPS and external chat links (2026-12-29)

PWS-A02 transport mitigation: Discussions account saves and request capture
reject non-HTTPS URLs, userinfo, query and fragment; invalid explicit URLs
are not silently upgraded or replaced. The service-specific dispatch helper
revalidates all legacy and participant-lease GET/POST/DELETE requests and
sets redirect:error, credentials:omit, referrerPolicy:no-referrer and
cache:no-store. HTTPS base-path deployments remain supported. The default
host is unchanged. Account Help warns that the directory operator receives
the existing account token; audience-restricted credentials remain a separate
server/client architecture task.

PWS-A04: chat card openings in the main window request isolation through the
existing browser helper (preserving reference capture); popup collection
links open with noopener/noreferrer and validate web schemes independently.
Safe chat text links also open in a separate isolated window. Ordinary Reader
navigation is unchanged. The owned CList chat popup itself is not an external
link and retains its existing communication mechanism.

Focused Node verification: **286 passed, zero failures, skips or
cancellations**. Selected all tests with prefixes p2p-, discussions-,
chat-demand, chat-passive, js-organization, feature-groups,
reader-row-context, account-state and account-panel. Synthetic invalid URLs
produce no fetch; valid legacy and lease operations retain captured bearer
and enforce the new options. Main and popup link tests exercise isolated
navigation arguments and preserved reference capture. No live requests,
actual external windows or browser tests by agent; full suite not rerun for
this small change (previous full baseline 2,742 pass).

User browser checks (mocked services; expect PASS):
- https://localhost:51888/tests/discussions-account.browser.html?v=2026-12-29.13
- https://localhost:51888/tests/p2p-cards.browser.html?v=2026-12-29.13
- https://localhost:51888/tests/p2p-popup.browser.html?v=2026-12-29.13
- https://localhost:51888/tests/p2p-messages.browser.html?v=2026-12-29.13

### Upstream reconciliation (2026-12-30)

Merged upstream CList `bb1c84e` with the pending PWS, chat and security work.
Resolved 63 conflicted files, retained the configured service catalog and
PWS provider pinning, and reconciled the OASIS transport and service fixtures.
User-run Node tests: initial full run 2,747 passed / 11 failed; targeted
corrections 64/64 passed; final `node --test tests/*.test.cjs` **2,758 passed,
0 failed, 0 cancelled, 0 skipped** (84.9 seconds). No new browser or live-service
verification was performed for this merge.

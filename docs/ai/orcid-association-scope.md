# ORCID integration — current progress map

## Phase closed — 2026-12-16

User confirmed fixture PASS17 and the live saved ORCID creator preference: stored
in the ORCID account, absent from Post, applied correctly to HTML publication.
Earlier user confirmations cover sign-in, account save/profile, DID alias and
additive HTML attribution with DID priority and existing credits preserved.
Closing regression:209 Node tests,27 launcher Python tests and6 LocalRSS Python
tests passed. Native platform installer dialogs and disconnected browser behavior
are not established by these automated checks; Windows offline opening was
separately user-confirmed. Broader OpenID, hosted admin UI configuration and other
publishing formats remain future roadmap work. No additional feature expansion. Both final Windows executables
rebuilt; frozen hostname/dependency checks and targeted archive inspection passed.
Windows CI uses canonical build-windows.ps1 (including defaults.js); CI not run here.
No commit/push/public release upload; macOS/Linux binaries not rebuilt locally.

Latest user decision: restore direct identity-only OpenID sign-in from the static
app guide. Supersedes the temporary no-OpenID direction. Preserve manual iD entry,
public profile/editing and exports; no API access tokens, secrets or intermediary.

- OI01 complete: generic ORCID account form offers optional public clientId, manual
  iD, Sign in and Register/connect. Permit configuration before the user has an iD.
- OI02 complete: separate on-demand orcid-openid module; RS256/WebCrypto verification
  against fixed ORCID JWKS. Require issuer/audience/azp/nonce/time/checksum; signed
  tokens do not enter persistent state or accounts. No generic provider abstraction yet.
- OI03 complete: shared redirect.html conditionally forwards fragment to exact-origin
  popup opener. Opener checks source/state and consumes once. No token browser storage.
- OI04 complete: original form/session/client/iD ownership guards, cancel/timeout/
  blocked-popup feedback; fill iD only, normal explicit Save does encrypted persistence.
  Generic form decorator isCurrent exposes existing lifetime, no parallel account saver.
- OI05 user-confirmed: live ORCID authorization returned the iD, account saved, and
  public profile loaded correctly. Prior static fixtures PASS11/PASS12 recorded.
- OI06 implemented: explicit ORCID Public Accounts choice through existing Update
  DID. Shared workflow saves public flag and manages the canonical ORCID AKA URL;
  thin service-owned didAlias hook validates it. 76 focused Node tests pass;
  user confirmed fixture PASS16 and ORCID URL visible in public alsoKnownAs.
- OS01–OS04 retained: account CRUD, public profile, ORCID-site editing, exports.
- OI07 user confirmed fixture PASS15 and additive attribution behavior. Per user
  correction, creator choice now lives in the ORCID account as includeCreator:boolean
  (default false), not Post. New HTML publications use it automatically; DID and
  existing credits remain primary/preserved. User confirmed the changed preference
  fixture PASS17 and normal HTML publishing behavior. Broader OpenID
  and hosted admin client-ID setting remain roadmap work.

Loading: one new onDemand group depends only on existing orcid-account schema;
callback adapter loads only on callback fragment. No foundation/common/account
startup payload increase from OpenID. Production392 scripts;8 foundation;165 guest/
common;253 all-account;25 demand groups/139 scripts. No new libraries/server work.

See [user setup](../orcid.md). Public client registration must allow actual callback
origin/port; this is not established by mocked tests. Browser tests run by user.

## Public client autofill

Implemented standard APP-NUH7R6B99S9SWU27 for clist.mooc.ca/localhost.mooc.ca/
localhost/127.0.0.1 through existing defaults.js. Unknown hosts get no automatic
ID; explicit config.orcidClientId wins, including empty. Preserve saved account
client IDs. No extra startup scripts/requests. An admin-screen control needs real
CList instance-setting persistence/public discovery; existing external-service
App Settings is not that backend. Track this remaining UI integration in roadmap.

Firefox live test exposed Window timer receiver requirements missing from mocks.
Account and public-profile browser adapters now wrap timers/clear/fetch explicitly;
59 focused Node tests pass including strict receiver regression. User retry uses
localhost.mooc.ca to match registered callback. User subsequently confirmed successful sign-in, account save and public profile.

Registered callback correction: user's ORCID app allows redirect.html. ORCID now
uses that page, which routes signed fragments through the existing verifier adapter;
kvstore query login and other services' callback.html behavior remain unchanged.
62 focused Node tests pass including redirect routing and existing kvstore writes.

## OI06 DID link boundaries

Reuse accountHooks.didAlias(data) for service-specific canonical alias validation;
common identity workflows receive captured aliasHandlers and never decode ORCID
tokens or contact ORCID. Prepare only orcid-account, only when read account records
contain ORCID, through existing partial readiness. Do not require OpenID/dashboard
or add startup groups. Both standard schema public checkbox and Public Accounts
use the existing optional public flag; default is false. Update DID is explicit.
Selected ORCID alias is added to alsoKnownAs, not a social publishing service.
Unchecking removes the alias represented by that saved account. Other aliases,
including other ORCID URLs, are retained. Deleting/changing an account does not
provide automatic cleanup of its previously published URL: uncheck/update first
or use a later dedicated identity-link management feature. Local-only mode still
has no hosted DID document. No live/public writes performed by agent.

OI06 user fixture PASS16. Live DID update blocked by desktop HTTP501: reproduced
missing PUT dispatch, fixed via shared proxy method route.27 Python and13 focused
Node tests pass; source server restarted. Live DID retry remains user-pending.

## OI07 attribution contract

User explicitly requires additive ORCID: never replace DID or existing credit.
ORCID account checkbox starts off and is persisted through shared account Save.
There is no Post checkbox or identity argument. Controller captures original enabled
account JSON, session/user/epoch before awaits; prepares
only thin orcid-account and reuses didAlias canonical validation. No OpenID/dashboard
or extra scripts/groups. Non-HTML output skips the saved preference. Social posts, native
exports and collection attribution paths receive no new ORCID behavior.

Supplemental schema.org CreativeWork JSON-LD uses creator Person @id = creatorDid,
sameAs = creatorOrcid. Without a DID, ORCID is the Person identifier. Existing
content, author tags, prior JSON-LD, citations and authorDid tracking remain intact.
Escape < in serialized JSON to prevent script termination. Do not rewrite source
editor content or interpret an ORCID iD as portable proof. creatorDid is stored
with creatorOrcid so republish does not link another publisher's DID to the old
creator's ORCID. Retain the original pair on overwrite/Republish; enabling a saved
ORCID preference for a new page uses current captured DID. Disabling does not strip pre-existing
credit embedded in source documents. Native local-page tracking is not extended
with a new creator preference in this slice. Accepted-write metadata failures keep
receipts and never retry automatically. Public publication only by user action.

Preference refinement: checkbox is inside Accounts → ORCID add/edit, using generic
schema boolean support and encrypted account storage. includeCreator must be true
and contain valid iD to save. Multiple enabled accounts fail visibly instead of
choosing silently. Account/session changes after capture reject writes; never retry
writes automatically. Existing republish credit is retained, not retroactively
removed by disabling the future-publication preference. No extra loading scripts.

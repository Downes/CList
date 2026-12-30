# CList chat: peer privacy and consent audit

**2026-12-21 — baseline HEAD `41a293a`, including the local working tree.**

## Scope and security boundary

Consider Stephen's client malicious: he can modify his JavaScript, fabricate
packets, run an external service, and ignore CList's interface. Alice runs an
unmodified client. Her client must independently decide what to disclose or do;
neither a remote client's UI nor its assertions are an authorization boundary.
No centralized PWS identity directory is proposed. This is an audit, not a
protocol change or a live penetration test.

## Findings

| Priority | Finding | Evidence and consequence |
| --- | --- | --- |
| Critical, conditional on opening | Legacy collaboration invitations can select an untrusted server for account authentication. | `js/chat/dynamicp2p_cards.js:96` → `js/services/collab/collab-entry.js:44–64` → `collab_opening_workflow.js:4–24` accepts arbitrary WS(S) server or legacy /doc/ origin. `collab.js:50–60,187–195,385` captures the reader session and passes the server into preparation. `collab_connection_preparation.js` selects the account token when there is no invitation authorization; `collab_connection.js:53–55` hands that token and store URL to the provider targeting that server. Owner-document preparation can also make authenticated REST requests to that target. Opening a legacy invitation is not consent to disclose an account credential to its origin. A malicious server could obtain the session token; exact downstream privileges depend on the token. The newer /share/ resolution path uses a distinct invitation credential, not the account token. |
| High, automatic | Peer-controlled annotation service receives reader URLs. | `js/chat/dynamicp2p_control.js:68–69,96` accepts and exposes a peer announcement; `dynamicp2p_control_workflow.js:18–24` checks HTTP(S), not trust or approval. `js/annotations/annotation-context.js:44–66` merges the endpoint into annotation lookup sources. `js/services/annotate/annotate_reader.js:153–184` sends visible items' URLs/GUIDs to every native annotation endpoint in a batch request. A peer that supplies a reachable, CORS-permitting endpoint can receive these identifiers without separate recipient consent when annotation checks run. No bearer token is attached to this batch. Explicit annotation reads can also send their source identifier to that endpoint. |
| High, automatic | Unapproved connections and identity discovery. | `js/chat/dynamicp2p_session.js:31–65,90` binds incoming channels without a recipient decision. `dynamicp2p_session_bridge.js:35` starts the handshake. `dynamicp2p_control.js:46–69,82–96` accepts peer lists, initiates connections to advertised IDs, propagates peer IDs, announces the identity and annotation service, and responds to username requests. The public identity projection in `dynamicp2p_control_workflow.js:29–31` includes username, main DID:key/DID:web and public JWK when available. A peer who knows a reachable session ID, or introduces peers to the mesh, can obtain these fields. A private listing flag alone is not a channel admission control. No PWS-specific DID is currently in this packet. |
| High | Identity claims are insufficient authentication. | `dynamicp2p_control_workflow.js:10–17` and `dynamicp2p_control.js:55–67` accept replacement name/DID/JWK claims without proving possession of the claimed DID's key or binding the key to a particular person. `dynamicp2p_messages.js:21–30` verifies the message text against the immediate connection's advertised key, not the complete sender/recipient/session envelope, and shows/relays unsigned or invalid messages. The verification indicator is not sufficient assurance that a private grant is addressed to Alice. |
| High for private sharing | Existing chat sharing is group broadcast. | `dynamicp2p.js:50–56` relays share packets to every other open connection and accepts peer-supplied username. `dynamicp2p_messages.js` relays ordinary messages; `dynamicp2p_share.js:15,45,72` broadcasts sharing packets. Do not reuse the existing group broadcast/relay paths for one-to-one PWS offers, acceptances, identity responses or grants. Keep existing intentional group functions distinct. |
| Medium, conditional on opening | Guest-chat document frame is not isolated. | `chat.html:99,137–141,160` embeds an arbitrary invitation link on click in an unsandboxed iframe and appends the guest name in a fragment. Assess same-origin risks and allowed schemes, isolate untrusted content and avoid automatic identity in links. No browser exploit attempted. |
| Medium, needs browser validation | Pre-sanitization resource loading. | `js/chat/dynamicp2p_message_view.js:56` parses remote HTML with DOMParser before filtering; browser parsing can load subresources in an otherwise inert document (MDN). Test synthetic image/iframe references in supported browsers. Existing structured cards generally use literal text and click-to-open links. |
| Medium | Network metadata and resource exhaustion. | `dynamicp2p_session_bridge.js:20` uses default PeerJS, and direct WebRTC may disclose network addresses even before an app-level consent decision. A recipient cannot undo already disclosed transport metadata. Current packet/list sizes and message replay caches are not comprehensively bounded; a malicious peer can also attempt resource exhaustion. These are design risks, not measured live exploits. |

## Verification

108 existing focused Node tests passed: p2p-control, p2p-session,
p2p-messages, p2p-share, p2p-cards, p2p-identity, annotation-context,
annotation-reader, collab-opening, collab-preparation,
collab-invitation-entry and collab-invitation-connections
(`node --test tests/<name>.test.cjs ...`). Passing tests of existing behavior
are not evidence that it respects a consent boundary.

Two additional isolated, in-memory probes passed:

- Actual annotation account discovery and batch-reader functions, with a
  mocked peer-store list, synthetic reader URL and mocked fetch, generated
  an unsolicited POST containing that URL to the peer endpoint. There was no
  Authorization header. Existing p2p-control tests separately verify that
  unsolicited HTTP(S) announcements enter the peer-store list.
- Actual legacy invitation normalization and connection preparation, with
  a synthetic session token and unconfigured `wss://peer.invalid` target,
  produced account authentication and the synthetic token for that target.
  The provider's token use was confirmed in source, not by opening a socket.

No real credentials, reader history, remote endpoints or live browser
connections were used. No operational files or server settings were changed.
No direct chat packet path to export a PWS private key or the entire local
account store was identified; this is not proof that every such path is absent.
The remote-server internals and all browser-specific behavior remain outside
this audit.

## Remediation order and proposed PWS gate

1. Stop account credentials being sent to an unconfigured peer-selected
   collaboration origin. Use invitation-scoped authorization for external
   collaboration and keep account authentication limited to explicitly
   configured trusted origins; fail closed, including legacy links.
   Stop automatic annotation requests to peer-announced services. Service
   discovery is informational until the local user authorizes that disclosure.
2. Separate connection admission from authorization to disclose personal
   information. Make automatic peer expansion and identity announcement
   explicit, user-controlled choices. Clearly distinguish public group chat
   from private direct sessions; never equate knowledge of PeerJS ID with
   authority. Decide whether the private mode needs relay-only transport and
   consent before transport establishment to reduce network metadata exposure.
3. Authenticate a direct exchange using a challenge and proof of possession;
   bind the signed envelope to protocol, sender, recipient, session, offer,
   resource and expiry. A DID proves key control, not the human identity
   behind an unverified screen name. Give the recipient an explicit decision
   for each offer; do not equate acceptance of chat with permission to reveal
   a PWS DID. Reject unsolicited, expired, replayed, relayed, mismatched or
   malformed private-share messages. Only following consent may the recipient
   send a proof and the dedicated PWS public DID, solely to the intended peer.
4. The sender creates a narrow, expiring, recipient-bound PWS read capability
   and sends it directly; the recipient opens using their local key. No
   private key material, login token, unrelated account fields, other peer
   identities or reader history enters this exchange. A capability does not
   stop an authorized recipient from retaining content already read.

Before shipping private sharing, exercise negative tests with modified-peer
fixtures: no acceptance means no PWS identity or credentials sent; third
peers receive nothing; substituted DID/JWK, wrong recipient, stale session,
duplicate and unsolicited requests fail closed; no outbound annotation
lookup to an unapproved service; unconfigured legacy collaboration receives
no account token. Add browser tests of subresource loading, document framing
and the relevant transport boundary. Preserve the local-first service layout
and demand loading when implementing changes.

External technical references:

- MDN, [DOMParser.parseFromString](https://developer.mozilla.org/en-US/docs/Web/API/DOMParser/parseFromString).
- IETF, [RFC 8826: Security Considerations for WebRTC](https://www.rfc-editor.org/rfc/rfc8826).
- IETF, [RFC 8828: WebRTC IP Address Privacy](https://www.rfc-editor.org/rfc/rfc8828).


## Remediation and repeat audit (2026-12-21)

The local-consent rule is now mandatory in AGENTS.md, CLAUDE.md, the essential
AI first principles and model principles. The human-authored principles essay
was not edited. The following implementation changes were made:

| Original issue | Repeat audit outcome |
| --- | --- |
| Legacy credential disclosure | Blocked at shared connection preparation before dependency loading or owner REST requests. Explicit legacy target must match the locally configured socket endpoint, including its path. Unconfigured servers require invitation-scoped sharing. Tests cover synthetic token and rejected untrusted target, configured/local paths, and invitation authorization. |
| Peer annotation tracking | Blocked at both the control-plane announcement and the reader-source aggregation boundary. New test executes the actual aggregation and batch reader with a synthetic URL, asserted zero requests to a peer-announced endpoint. |
| Unsolicited channels and peer expansion | Incoming channels are pending, not installed or allowed to process messages, until a local Accept button is pressed. Decline, disconnection, expiry, session replacement and duplicate/replacement channels fail closed. No automatic peer-list expansion or service announcement. |
| Identity disclosure/spoofing | Primary account identity is not loaded, broadcast or used to sign chat text. Default chat alias is Anonymous; a separate local action sets a session alias. Remote DID/JWK assertions do not install trusted identity or enable Follow. Message labels use the channel's unverified alias, not packet-supplied sender claims. This does not authenticate a human; authenticated sharing is still a separate protocol requirement. |
| Broadcast/relay | Incoming messages and shares are no longer automatically forwarded. Explicit group sends go only to direct connections; queued shares use the recipients captured at the local action. This is a deliberate compatibility change: automatic mesh discussions and transitive group delivery are suspended. Private PWS sharing remains unimplemented. |
| Guest iframe and pre-parse requests | Guest opens only HTTPS links in a separate no-opener/no-referrer window; no automatic name fragment, and the old frame is sandboxed and unused. Main chat sanitizer parses in inert template content rather than a standalone document. Browser verification pending. |
| Resource limits | At most 8 pending incoming channels with a two-minute expiry, 32 active channels, bounded peer IDs/aliases/messages/serialized packets and bounded incoming message deduplication. Not a complete transport-level flood defense. |
| Transport metadata | Still open: PeerJS/WebRTC can establish transport before app-level acceptance. Configurable relay-only TURN or invitation-before-signaling requires separate design/deployment and live testing. |

### Repeat validation

183 focused automated tests pass, including all p2p suites, chat demand and
passive consumers, annotation context/reader/enablement, collaboration
opening/preparation/invitation entry and connections, and LaTeX preparation.
All hostile inputs and credentials are synthetic; no remote service contacted.
Full Node sweep: 2,570 passed, 45 failed, 2,615 total. Remaining failures include
manifest/profile counts, editor and CSS assertions; these were not diagnosed
as part of this chat audit and have not been proven pre-existing. Do not claim
the full suite passes.

Browser fixture checks (user-operated): tests/p2p-session.browser.html,
tests/p2p-control.browser.html, tests/p2p-messages.browser.html,
tests/p2p-share.browser.html, tests/annotation-context.browser.html and
tests/collab-preparation.browser.html. Expected PASS. In two clients, check
Accept/Decline, no identity sent before permission, optional alias, direct-only
message flow and no automatic discovery. Check actual browser sanitizer
subresource behavior with a synthetic test endpoint before asserting a browser
guarantee. Do not use real reading history or production credentials for
adversarial tests.

The repeat audit is therefore a focused source/Node check, not a complete
security certification. No PWS private content or identity disclosure may
be added until an authenticated, consent-scoped direct protocol and its
negative tests are implemented. No centralized identity directory.


### Follow-up: reconcile the 45 full-suite failures

The original 45 failures were traced to 39 stale loading inventory/catalogue
assertions, five annotation fixture failures (missing the real upstream
`slugify` utility; two failures cascaded from the first incomplete fixture
cleanup), and one stale generated shell stylesheet. Verified the production
manifest against HEAD and the existing historical-order test: 405 total
scripts (+6 Survey and +6 PWS relative to the older 393 snapshot), 165 common,
8 foundation, 256 all-account selected, and 149 demand-only in 28 groups.
Only the two PWS account modules add to the all-account selection; Survey,
PWS setup, and PWS publication stay demand-only. The exact order checks,
per-type checks, and account-aware isolation checks are retained. The large
annotation/Collab profile matrices now cover 1,048,576 and 524,288 profiles
respectively, still with the separate Proxyp audit.

The catalogue test scans the actual Survey/PWS schema sources; annotation
Node and browser fixtures load the real utilities and retain synthetic
sanitizer/reference/editor effects (filename asserted). Regenerated
`css/shell.css` with the existing tool and bumped its URL version: three
selector changes bring the password confirmation modal rules into sync.
No chat protocol, consent enforcement, or loading policy changes in this
follow-up.


Final complete rerun: `node --test --test-reporter=tap "tests/*.test.cjs"`
— **2,615/2,615 passed, 0 failed, 0 cancelled, 0 skipped**, in 80.97 seconds.
This supersedes the earlier partial/full-sweep result of 2,570 pass/45 fail.
No browser checks, live WebRTC, production credentials or remote requests were
performed; the remaining security design/validation limits above still apply.

### User browser verification

User-reported browser fixture verification (2026-12-21): 7/7 pages passed,
179 checks total: peer sessions 44, peer controls 15, chat messages 13,
content sharing 37, annotation context 21, Collab connection preparation
21, annotation draft 28. These are user-run browser fixtures, not a live
peer conversation or transport-metadata test. Live two-client consent and
direct-delivery verification remains pending.


## Approved public CList identity exchange — 2026-12-21

User confirmed live direct chat and two-way messaging, then approved optional
public identity sharing and Follow. This is separate from the still-unimplemented
private PWS grant protocol. Anonymous joins and alias messages still disclose no
DID by default; legacy identity claims still install no key or Follow authority.
An unchecked per-connection checkbox or local Share identity action creates
a bounded offer, and only the exact admitted channel can return the challenge.
The signed proof is domain-separated and includes both peer IDs, fresh offer and
challenge and the public did:web; local session/channel ownership is checked
before and after asynchronous key reads/signing. Only this proof is sent.
Recipient must locally click Verify identity before CList makes a credential-free,
no-referrer, no-redirect request to the precise public profile. The DID document
and its authentication-authorized Ed25519 key must match the proof. Follow
requires a further local click, and uses existing private storage. No automatic
profile reads, remote-follow requests, identity relay, PWS identity or ordinary
message signing. Public profile fetching still exposes network metadata to its
host; disclosed identities cannot be recalled.

Negative controller checks include unsolicited/wrong-target/replayed challenges,
forged/stale proofs, failed verification, no automatic profile read/Follow,
no other-recipient disclosure. Real Ed25519 tests verify a mocked authoritative
profile and two-controller offer/challenge/proof/Follow exchange. Live CList
profile/CORS, storage and browser verification are pending.

### Chat admission proofs (2026-12-21)

Transport connection is not admission. Before normal chat packets, the host issues a fresh challenge and the joiner optionally signs a distinct admission-domain proof binding both peer IDs and fresh nonces to the public CList DID. Host Accept is local, and host disclosure is a separate unchecked choice. The joiner can verify a disclosed host proof before Continue. Verification is a deliberate credential-free DID document GET (no redirect or referrer), never automatic. The Advanced signed-only option is off by default, session-scoped, closes unsigned or structurally invalid requests without a lookup or prompt, and requires successful explicit verification before accepting a signed request. The receiving peer must not auto-follow or expose PWS identity. Updated clients use a new admission handshake; older clients cannot bypass it and must refresh. Anonymous standalone guest chat supports this handshake. Pending requests expire after two minutes.

User confirmed 76 browser session checks and successful live acceptance/rejection. The redundant post-admission Share identity action on the joiner side was removed; only the host of that locally accepted inbound channel sees it. Consent and verification behavior are unchanged.


## PWS and peer-sharing security audit (2026-12-29)

**Disposition: core consent protocol passes focused review; release sign-off
withheld pending decisions/remediation below.** This is a scoped review of the
current working tree, not a penetration test or a certification of CList or the
PWS specification. No application code, account data, server configuration,
Git index or commits were changed by this audit.

### Controls reviewed

- PWS identity: independent Ed25519 identity, encrypted account record,
  non-extractable imported private key, session/record checks before signing.
  Hosted provisioning alone sends the administrator credential to the pinned
  hosted endpoint; normal PWS operations use native signatures. No PWS
  identity directory or private-key transfer identified.
- Private storage: fresh AES-GCM content keys and IVs, authenticated resource
  context, encrypted key records, conditional immutable writes, bounded
  envelope reads, exact hosted GET grant scope, recipient-bound signed receipts
  and ECDH/HKDF key wrapping. The client checks expiry and the server denies
  revoked grants in previously reported live tests. Revocation cannot recall
  material already read or copied.
- Direct chat: explicit admission and identity disclosure, no automatic public
  profile verification, exact-channel ownership, session invalidation, and
  bounded invitation/challenge lifetimes. The copy protocol sends no document
  metadata before recipient acceptance and transfers only the selected data to
  the intended channel; PWS identity is not needed for a copy. Unsolicited,
  stale, wrong-channel and replayed responses are covered by focused tests.
- Reader: private PWS and incoming copy previews use literal text and
  descriptive references rather than normal feed rendering. The initial
  preview does not execute document HTML or load reference images. This is
  source/fixture evidence, not a browser guarantee for subsequent editor
  rendering or future HTML previews.
- Discussion leases: source-bound requests, random membership secrets,
  admission tickets and explicit local host acceptance. Server enforcement
  is based on the earlier server-owner report, not re-audited live.

### Findings requiring review

| ID / priority | Finding and evidence | Recommendation |
| --- | --- | --- |
| PWS-A01 / High for multi-account use | **Local copy storage is not isolated by CList account.** `js/chat/dynamicp2p_control.js:275` saves received plaintext to PageStore. `js/files/page-store-idb.js:22,31` opens a single origin-level `clist_pages` database; `js/files/page-store.js:137,146` retrieves/lists without an account scope. `js/files/document-copy.js:53` exposes the same library to the share chooser. The existing storage architecture deliberately made PageStore local and deferred encryption. This is not a PWS ciphertext leak or a remote-peer bypass; it is an account-boundary gap newly relevant to private copies and simultaneous logins. A second account in the same browser profile/origin can list and read the saved copy using normal local functionality. | Decide account-scoped private storage versus a deliberately device-wide library. Prefer account-scoped, encrypted private copies and a clearly separate shared/local option. Do not silently migrate, encrypt, delete or assign existing unowned local pages. Until resolved, use separate browser profiles for distinct users sharing private documents; do not describe local saves as account-private or encrypted. |
| PWS-A02 / High for untrusted custom directories | **Discussions uses the full KVStore bearer at a configurable directory URL, without enforcing HTTPS.** `js/services/discussions/discussions-account.js:88-94` captures the token and concatenates the configured directory; `js/chat/dynamicp2p_discussions_requests.js:4-6,47-49` supplies it to directory reads/lease writes. The default is HTTPS and locally configured, not remotely selected by a peer. A custom directory can receive the bearer, with transport exposure if HTTP requests are permitted by the browser. | Require canonical HTTPS, no embedded credentials/query/fragment and no redirects for authenticated calls; explicitly distinguish trusted directory operators from other services. Work toward issuer-issued short-lived, audience-restricted directory credentials rather than the general account token. The latter requires coordination with the Discussions/KVStore server owners. |
| PWS-A03 / Medium | **Legacy shared credentials survive the tab-auth migration.** `js/core/session-source.js:44-54` now reads/writes/deletes only sessionStorage. Older versions stored the token in a persistent origin cookie or localStorage; the new logout does not remove these old values. Tests confirm they cannot resurrect login in the new client, but do not establish removal. A still-valid old bearer may remain exposed to old pages/scripts. | Add targeted one-time removal of legacy auth cookies/localStorage keys without deleting unrelated preferences or other active tab sessions. Test the upgrade and logout separately. Do not assume browser removal invalidates an already issued server token. |
| PWS-A04 / Medium | **Some chat-card external windows retain an opener.** `js/chat/dynamicp2p_popup_view.js:64` and main-card `deps.open` in `js/chat/dynamicp2p_cards.js` via `js/core/ui.js:112` use window.open without noopener/noreferrer. Other chat links already use both. A user-selected untrusted site may navigate the opener; no automatic opening or direct credential read was demonstrated. | Isolate untrusted chat links with noopener/noreferrer. Check the existing general reader drag/drop provenance behavior before changing the shared opener helper. Test popup and main-pane paths. |

### Verification and limits

- Focused Node suite: 387 passed, zero failures/skips/cancellations. Selected
  tests by filename prefixes pws, p2p, document-copy, chat-, session-,
  discussions-, account-transfer, account-state, collab-chat, auth-,
  annotation-context and collab-preparation.
- Full main Node sweep: `node --test --test-reporter=tap "tests/*.test.cjs"`
  **2,742 passed, 0 failed, 0 cancelled, 0 skipped** (85.82 seconds).
- PWS experiments and admin unit tests: `node --test deploy/pws/admin.test.mjs
  "experiments/pws/*.test.mjs"` **27 passed**, no failures/skips/cancellations.
  This excludes the Docker integration suite and the upstream production
  server, neither re-run in this audit.
- Three additional synthetic Node probes against current functions: (1) two
  isolated VM account contexts using the real PageStore facade and a shared
  mocked storage backend demonstrated cross-account listing/read; (2) setting
  and deleting a new session token left a seeded legacy cookie unchanged;
  (3) real directory request capture and fetch helper sent a synthetic token
  to a configured HTTP .invalid URL via mocked fetch. No account data, actual
  browser IndexedDB, real credentials or live network used. The third probe
  does not demonstrate a real browser bypassing mixed-content protections.
- Previous user live checks of receipt, independent copy, references, grant
  revocation/expiry and chat/Collab are valuable functional evidence, not new
  adversarial browser checks. Open: actual browser subresource behavior after
  native-file/editor loads, WebRTC signaling/network metadata before admission,
  transport-level denial of service, and independent PWS implementation/server
  security and deployment review (including response sandboxing and logging).
  The bounded application packet logic cannot eliminate transport flood risks.

Recommendation: address A01 and A02 before treating the current code as ready
for general private sharing or deployment; address A03 and A04 before release.
Re-run hostile-input tests and user-operated browser checks after remediation.
No commit/push until explicitly approved.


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

Disposition: A04 implementation corrected, browser checks pending. A02
HTTPS/redirect mitigation implemented, scoped service credentials still open.
A01 account-scoped private PageStore is deferred for architectural design.
Stephen confirmed CList has not been publicly used; A03 legacy cleanup is
therefore downgraded to housekeeping on the test machine. No legacy storage
was changed. No commits or pushes.


### Approved architectural direction (2026-12-30)

- Service-scoped authentication (A02): decentralization is the core objective.
  Preserve the user's choice of kvstore/identity provider and independently
  operated services. Authentication should work seamlessly through a reusable
  application framework so additional services can adopt it easily, rather
  than introducing separate manual logins or bespoke authentication flows.
  Use audience-restricted, minimally scoped, time-limited credentials; retain
  explicit local authorization and fail closed. The user's chosen issuer must
  be verified by each receiving service. Design the common contract first,
  using Discussions as the proposed initial adopter. No centralized mandatory
  issuer or service directory. Implementation and server changes are pending.
- Local documents (A01): preserve user autonomy and access to their own data.
  Account-specific organization, unencrypted storage by default, native-format
  export, optional encryption, and eventual user-selected filesystem storage
  are the approved direction. Account namespaces alone are not a security
  boundary between users of the same browser profile; keep this limitation
  visible. Separate browser/OS profiles remain appropriate where actual user
  isolation is required. Do not silently migrate or encrypt existing data.
  Implementation and migration decisions remain pending.

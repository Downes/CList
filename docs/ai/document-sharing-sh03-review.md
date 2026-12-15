# SH03 deployment report review and client discovery

2026-12-11. User reported Claude deployed the new collab image, left collab2
untouched, passed62 regressions and performed health/capability reads only.
This agent independently read public /api/capabilities and obtained exactly:

```json
{"contractVersion":1,"formats":["richtext","slides","latex"],"invitation":{"supported":true,"roles":["read","edit"]},"groupGrants":false,"hostedEditingPolicy":true,"revocationExpiry":true,"hostedReaders":["richtext"],"hostedEditors":["richtext"]}
```

## Contract assessment

| Requirement | Evidence and status |
|---|---|
| Versioned capability discovery | Live public GET confirms contractVersion1 |
| Three document formats | Advertised metadata/storage support; not proof of three hosted tools |
| Read/edit invitations | Advertised support; exact creation/resolve/auth wire shapes and enforcement evidence needed |
| Future DID groups | groupGrants:false matches current scope |
| Hosted editor policy | Advertised; per-document request/response field/behavior must be confirmed |
| Active revocation/expiry | Advertised; new/active session test matrix not supplied in this deployment summary |
| Hosted formats | richtext only; consistent with SH03 scope, Slides/LaTeX hosted readers/editors remain later work |
| Existing documents | Maintainer reports legacy behavior retained; few owner documents make simple explicit migration adequate |

Capabilities are descriptive, not authority. Deployment/health and62 reported
regressions do not by themselves establish every role/expiry/revocation case.
No production document/grant was created for this review. Public repository latest
commit remains ec0a2692ae5598c6fa13c267fead9e5c41a93102, so it cannot supply SH03's
uncommitted wire implementation. User asked asynchronously for the exact final API.

Required handoff:document/invitation create/resolve examples and statuses, operation-ID
read lookup, HTTP invitation credential envelope, WS invitation token format,
hosted link resolution/policy handling and the scoped new invitation test results.
Do not assume the proposed spellings were implemented unchanged.

## Client work completed without guessing the protocol

collab_share_requests.js now includes normalizeCollabSharingCapabilities and
readCollabSharingCapabilities. Explicit public GET, no Authorization even if
credentials are present in injected dependencies, cache:no-store, redirect:error,
optional signal and caller guards before/after asynchronous boundaries.

Validates known version/schema, unique bounded format/role lists, boolean support
flags and hosted-format subsets; returns detached descriptive fields only. An
explicit404 returns contractVersion0 with unsupported features. Non404 errors,
malformed/newer contracts and JSON/network failures propagate; never downgrade an
invitation-v1 document or forward invitation material to legacy account auth.
No capability caching, automatic invitation issuance, permission change or new Share
UI activated before the transport contract is known. A reported group capability
does not enable unimplemented CList group access.

31 focused Node tests pass, zero failures/skips, covering capability validation36
assertions plus existing shared preparation/Share/composer/entry/demand/settings
diagnostics/directory checks. outputs/collab-sharing-capabilities-validation.txt.
Not full-suite, user-browser, live-grant or protocol-enforcement evidence.

User fixture (prepared, not agent-run):
https://localhost:51888/tests/collab-sharing-capabilities.browser.html?v=2026-12-11.5
Expected PASS:36 checks. Real parser/transport function; HTTP/session boundaries
are synthetic. No live services, credentials, access writes or invitations.

SH03 deployed support is recorded; complete client/server acceptance and role-sensitive
SH04/SH05 integration remain pending exact API handoff. Existing sharing stays intact.

## API handoff received

User supplied https://collab.mooc.ca/api/index.md after browser PASS36. Exact owner,
invitation HTTP/WS, resolve, list-operation recovery and policy shapes are now implemented;
see document-sharing-integration.md. Earlier pending-handoff statements above are historical.
The incoming-message check has a confirmed passive-reader gap; maintainer timer fix pending.

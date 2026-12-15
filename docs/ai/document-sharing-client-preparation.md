# Client preparation while SH03 is implemented

2026-12-11. User authorized independent CList-side progress while Claude implements
the server. Helpers are prepared; unconfirmed server HTTP/WS integration, invitation
issuance, link interception and new access UI are not activated.

## Implemented

- Collab/Slides/LaTeX getSharing descriptors supply format:richtext/slides/latex.
- captureSharedDocumentDescriptor in collab_opening_workflow.js captures detached
  id/server/format/title plus original private current guard. Links/Chat handles/
  credentials stay outside descriptive metadata. Unknown formats remain explicit.
- parseSharedInvitationLink splits /share/<id>#key=<secret>, requiring HTTPS except
  loopback HTTP. Reject ambiguous/credential-bearing inputs with non-echoing errors.
  Syntax only; server must still resolve and authorize. Not wired to interception.
- prepareSharedInvitationProof takes explicit Web Crypto, generates32 random bytes
  and operation UUID, hashes raw bytes with SHA256 using existing base64url helpers.
  Private/frozen result is retained for uncertain-operation recovery, not regenerated.
  No storage/network/UI or invitation issuance.
- Shared typedefs/data-contract docs updated. Future group subject reserved only.
- Reuse existing source files:389 feature scripts/15 foundation/174 common/87
  account-based/261 all-account automatic/128 demand scripts in20 groups unchanged.
- Directory policy test now compares paths/order/flags independently of normal
  cache-version updates; historical cache tags do not prohibit later code changes.

## Evidence

42 focused Node tests passed, zero failures/skips:shared-document-preparation,
collab-opening, collab-entry, editor-sharing, editor-sharing-entry,
editor-sharing-demand, collab-preparation, latex-preparation,
slides-recovery-startup, sharing-settings-diagnostic and js-organization.
Evidence:outputs/shared-document-preparation-validation.txt. Pure/mock/source checks,
not server invitations or live collaboration evidence.

User browser URL:
https://localhost:51888/tests/shared-document-preparation.browser.html?v=2026-12-11.4
Expected PASS:21 checks. Real browser Web Crypto and pure description/link tests;
no server invitation, storage, publication or document changes. User confirmed PASS:21 checks (2026-12-11).

## Integration gate and legacy clarification

Wait for SH03's exact capabilities/schema/auth/errors before wiring requests.
Parser shape/encoding follows the adopted proposal and may require an adapter to
the returned server contract. Never guess a fallback that forwards invitation
proof to account verification. Reader/editor dispatch remains future work.

User clarified only a few legacy documents exist and all are theirs. A small
explicit owner migration/reissue can replace a general compatibility/migration UI.
Preserve content/identity, report changed links/access and coordinate current-client
cutover. Do not create a permissive legacy bypass for invitation-v1 or silently
make documents public. This is not a deletion instruction or server-write action.

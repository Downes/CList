# Invitation sharing integration checkpoint

2026-12-11. Implements the published [Collab API](https://collab.mooc.ca/api/index.md).
The user confirmed the preceding capability fixture: PASS36 browser checks.

## Implemented

- New authenticated document connections prepare v1 metadata before WebSocket connection;
  existing legacy documents remain unchanged. Creation receipts prevent uncertain replay.
- One owner Share panel for Collab, Slides and LaTeX: explicit edit/read grant creation,
  nonsecret grant listing, revocation, hosted-editor setting, Copy/Chat/Post. Read-link
  creation is unavailable for formats with no implemented reader.
- Retained private proof plus operation-ID GET can recover a lost invitation response.
  PATCH/revoke acceptance and refresh failure remain separate; no automatic write retry.
- Invitation HTTP/WS authentication never inherits owner credentials or kvstore parameters.
  Resolved format selects the editor. Existing destination content gets Open/Save/Cancel;
  ownership and content are checked again before replacement. Richtext read links open
  an actual read-only Reader without replacing Write content.
- Sharing an invitation-opened resource currently does not expose owner controls.
  Existing legacy sharing remains explicitly labelled anonymous read AND edit.
- Announcement composer works over all three editor surfaces; publishing remains explicit.

## Remaining scope and server acceptance

Slides/LaTeX CList readers and hosted tools are not complete. Unsupported read paths fail
visibly; no editable fallback. SH04 remains partial. Owner document browser format routing,
forward-only invitation sharing, Chat creation/card refinements, follower stream and final
live integration matrix remain later steps. Old documents are not silently converted.
Private link proofs survive panel rebuild only within this app instance, not browser reload.

Server API documentation confirms incoming-message revalidation. User/Claude identified
that passive readers could continue receiving outgoing updates. Claude is implementing
periodic invitation revalidation and forced disconnect. Record the actual interval and
passive-reader revoke/expiry tests when returned; guarantee is within that interval,
not immediate. Until then active-session server acceptance is pending. No client change
can establish this server guarantee.

## Evidence and next gate

Full Node suite:2148/2148 pass, zero failures/skips, recorded in
outputs/document-sharing-integration-validation.txt. Production Slides embed rebuilt.
Node uses mocked service/provider/storage boundaries; no live document/grant writes or
agent-run browser tests. After the unsupported-reader UI guard,24 focused Node tests also pass
(outputs/document-sharing-final-focused.txt).

User combined fixture:
https://localhost:51888/tests/document-sharing-integration.browser.html?v=2026-12-11.6
Expected PASS:5 fixtures. Real client helpers/controllers/views; synthetic HTTP, providers,
accounts, crypto in the panel fixture and announcement destinations. No live writes.

Normal app:reload local CList; create a disposable new Collab document and open Share.
Check current settings must leave the composer closed. Explicitly create a reading and
editing link; Copy should copy the selected link. Open them inside CList:read stays in
Reader, edit offers draft review and opens Write. Confirm hosted-editor setting and
revocation refresh correctly. Slides/LaTeX editing links should choose their editor and
show reader limitations. Opening Share on older documents retains legacy controls.
Normal manual actions create actual documents/grants only when the user chooses them.
Do not claim rights enforcement from these mocked checks; server protocol tests separate.


## User confirmation and toolbar correction (2026-12-11)

User confirmed PASS:5 combined browser fixtures. In normal CList, reading and editing
links work and Check current settings does not open the composer. This is user-run
client/live opening evidence, not full server revocation/expiry enforcement evidence.
Removed the unrequested Share button from the top-right command menu in index.html.
Document editor Share controls and their common sharing implementation remain.


## Passive-reader update and SH06 (2026-12-11)

User reports Claude completed repair; updated API independently read now specifies
proactive revalidation every5 seconds, closing silent revoked/expired holders within
one interval. No protocol test report supplied; earlier pending-fix notes are historical.
See document-sharing-plan.md for implemented Chat-card checkpoint and pending user gate.

# Claude request: hosted read-only Slides and LaTeX source viewers

Please implement, test and deploy standalone reading for Slides and LaTeX on the
Collab server (`/srv/apps/collab`). Opening a valid portable reading invitation
outside CList currently reports that no hosted viewer is available. The goal is
for recipients to read there without installing CList or creating an account.

This is separate from the document-list format metadata request already supplied.
Coordinate with that work before touching overlapping files or rebuilding the same
service. Inspect actual current source, dirty diffs, API and running container;
preserve all prior/uncommitted work, metadata fixes and backups. Use the established
backup/deployment procedure, graceful document flushing and isolated test databases.
No reset/stash, unrelated dependency upgrade, commit or push. Do not touch collab2.

## Reading behavior

1. Rich text: preserve the existing hosted reader and editor behavior.
2. Slides: show the live deck as a read-only presentation with Previous/Next,
   position/count, theme/text/image/shape rendering and live updates. Preserve the
   selected slide where possible when updates arrive; select a remaining slide if
   it disappears. No editor toolbar, seed content, Yjs mutations or editable surface.
   Reuse the supplied CList reader/presentation renderer rather than implementing
   another rendering algorithm. Source, current built ESM/CSS and a shared test
   fixture are included in this handoff. Serve assets from Collab's own origin;
   do not depend on localhost or the user's deployed CList. Keep attribution.
3. LaTeX: the shared reading document is the LIVE SOURCE, shown as literal,
   noneditable text with preserved whitespace and updates. Do not substitute PDF,
   hide source behind compilation or execute source as HTML. PDF is strictly an
   optional export. You may leave anonymous PDF export unavailable in this pass;
   do not automatically compile, add a new compiler requirement for reading, or
   send invitation proofs/account credentials to a compiler as a workaround.
4. Keep titles/formats visible and provide useful loading, disconnected, denied,
   expired/revoked and unsupported-format feedback. Release observers, renderers,
   provider and Y.Doc on navigation/failed authorization. No recurring errors or
   hidden reconnect loop after access is refused. Do not imply that revocation
   recalls content a recipient already copied.

## Authorization and capability boundaries

Use the existing /share/{invitationId}#key=... landing/resolution/provider path.
HTTP must not require proof in ordinary path/query/access logs. The initial shell
must not disclose protected document metadata/content before successful resolution.
Use invitation-only HTTP/WS envelopes; no fallback to owner login, kvstore token,
legacy anonymous policy or ambient credentials. Keep document IDs opaque; route by
validated stored format, not their spelling. Never put owner settings, grant
creation/revocation or document deletion in a holder view.

Read mode must be enforced by the actual server connection/protocol, not hidden UI.
A read invitation cannot gain editing by changing mode, URL or page code. An edit
invitation may explicitly request a reduced read view; it must not silently activate
editing in this viewer. Preserve hostedEditingEnabled policy and existing richtext
editor enforcement: disabling the hosted EDITOR must not disable authorized reading.
Preserve invitation/document expiry and revocation, including proactive rejection of
passive viewers within the configured revalidation interval. No existing document,
invitation, access policy, expiry or anonymous setting may be changed to make this work.

Only when the routes actually work, advertise richtext/slides/latex in hostedReaders.
Do not add Slides/LaTeX to hostedEditors:standalone editing is not part of this task.
Keep groupGrants false unless unrelated pre-existing approved work says otherwise.
Update /api/index.md with actual viewer routes, supported formats, read reduction,
expiry/revocation behavior and the source-versus-PDF distinction.

## Required tests and return report

Run existing server regressions and add isolated cases for all hosted reading
formats, valid anonymous invitation access, denied/malformed/expired/revoked proofs,
read-to-edit escalation attempts, hosted editor disabled with reading still allowed,
and no owner-administration exposure. Verify real server/Yjs state and persistence
remain unchanged after mounting, navigating and malicious read-write attempts.

For silent revocation/expiry, use a passive reader plus an independent active writer:
prove the passive connection closes and receives no further updates after the
configured bound (state timing tolerance), not merely rejection of its next message.
Distinguish real protocol/storage tests from mocked identity boundaries.

Browser tests should cover real hosted Slides rendering/navigation/live changes,
LaTeX source visibility/literal text/live changes, small screens, failed/disposed
connection cleanup and unchanged richtext reading/editing. Node-only or HTTP-only
checks are not browser evidence. Use disposable test documents, not production user
content. Reuse the supplied Slides fixture, but do not treat its simulated provider
as the server authorization matrix.

After checks pass, deploy through the normal graceful procedure. Verify health,
capabilities, assets and landing-shell routes without creating/editing/deleting user
production documents or grants. Report reconnect effects; no unrelated cutover.
Return exact changed files, reused renderer integration, test commands/results with
mock/live boundaries, authorization/passive invalidation results, deployment status,
current capabilities and API docs, preservation of dirty work/data, and any gaps.
Do not claim hosted viewer completion from capability flags or HTTP200 alone.

The package contains no account credentials, invitation proofs or user documents.
CList's latest client checkpoint was2239 Node tests plus user22 browser fixtures/
481 assertions and normal-app confirmation. Those are client evidence only; this
request needs the separate server/hosted-browser evidence described above.

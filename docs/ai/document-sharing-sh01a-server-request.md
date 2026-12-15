# Claude request:SH01a read-only enforcement repair

Please implement and test the narrow read-only enforcement repair on the Collab
server. SH01a is authorized. Preserve existing behavior and all current uncommitted
changes; the broader sharing redesign is not part of this task.

## Starting state and preservation

- Server checkout:/srv/apps/collab; running container:collab.
- Your SH01 inspection found HEAD ec0a269... plus uncommitted api.js, auth.js,
  server.js, CLAUDE.md and README.md changes matching the running container.
  These include verifyIdentity() returning {ok,identity,message} and API boolean
  coercion. Recheck current status/diffs before editing; additional work may exist.
- Make a recoverable backup of the exact current working state using your normal
  server procedure. Do not reset, checkout over, stash away, replace from GitHub,
  discard or overwrite existing changes. Preserve the deployed authentication
  refactor and its failure messages. No commit, push, dependency upgrade or
  unrelated service/configuration change is requested.

## Narrow repair

In server.js onAuthenticate, mode=read currently assigns connection.isReadOnly.
Your installed Hocuspocus source inspection showed the enforced property is
connection.readOnly. Correct that assignment using the actual installed API.
Preserve both anonymous and authenticated authentication paths, namespace/owner
behavior and ordinary edit connections. Do not change allow_anonymous settings
on any user document.

## Required regression evidence

Use an isolated test server/process and disposable database/documents with the
same installed Hocuspocus version as production. Do not attempt writes against
real user documents. Reuse an existing server test framework where suitable;
otherwise add a small reproducible regression harness.

The test must exercise actual Hocuspocus/Yjs protocol updates and authoritative
server document state, not just assert a property value or disable a client UI.
Demonstrate that the regression fails against the original assignment and passes
with the correction; keep the before/after runs in the isolated environment.

Cover at least:

1. Anonymous reader of an anonymous-enabled test document can sync existing content.
   A deliberate client-side edit/update is rejected by the server. An independent
   authorized observer/server-state check shows authoritative content unchanged.
2. Authenticated reader (mode=read) has the same enforced restriction. Use a safe
   test identity or an isolated auth fixture at the application authentication
   boundary; clearly distinguish mocked identity verification from real protocol
   enforcement. Never print or commit credentials.
3. Anonymous edit connection on an anonymous-enabled test document still edits
   successfully. An independent observer/server check sees the accepted change.
4. Authenticated edit connection retains its existing accepted-edit behavior.
5. Anonymous access to an anonymous-disabled test document is still rejected.

For write-rejection cases, do not mistake the reader's own locally-mutated Y.Doc
for server state. Check server/independent observer state and persistence after
normal store/flush or isolated restart where supported. State explicitly which
in-memory and durable assertions were performed. Account for normal asynchronous
sync/store timing with bounded waits and clear failures.

Clean up only resources created by this test, or discard the isolated test database.
Do not add a production delete endpoint merely for testing.

## Deployment and existing connections

After passing isolated tests, apply the repair using the normal safe deployment
procedure, preserving all pre-existing working-tree changes. Use graceful shutdown/
flush behavior to protect active documents and report the connection interruption.
Existing connections may retain their old permissions until reconnected; do not
claim the fix protects existing sessions without a verified reconnect/revalidation.
Verify the running container contains the corrected property and the preserved
authentication/error-handling changes. Perform a read-only health check afterward.
No live user-document edit or permission update is required for deployment checks.

## Explicit exclusions

This repair does not prevent a read-link holder reconnecting without mode=read
under the current coarse sharing policy. Do not describe it as role-bound invitation
security. Do not implement invitation tokens, new ownership rules, expiry/revocation,
hosted-editor settings, document formats/renderers, access logging or client changes
in this task. These remain separate steps in the CList sharing plan.

## Return report

Please provide:

- Files changed by SH01a, separated from the pre-existing dirty changes, and the
  exact small enforcement diff.
- Installed Hocuspocus version and enforcement location verified.
- Test/harness command, before-fix failure and after-fix results for each case;
  distinguish actual protocol/storage checks from mocked authentication and any
  coverage not performed.
- Backup location, deployment/restart status, running-container verification and
  reconnect requirement; report any deployment blocker instead of implying success.
- Confirmation that no user documents/access settings were changed and no existing
  uncommitted work was lost. No credentials or invitation secrets in the report.

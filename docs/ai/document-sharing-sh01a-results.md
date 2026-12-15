# SH01a completion:server read-only enforcement

2026-12-11. Maintainer return report supplied by the user. Evidence below is
maintainer-reported isolated testing/deployment, not agent-run server validation.
SH01a acceptance criteria met; no additional local code/test change required.

## Applied scope

Exactly one server.js line changed in onAuthenticate:

```diff
- connection.isReadOnly = true
+ connection.readOnly = true
```

Existing uncommitted api.js/auth.js/server.js/CLAUDE.md/README.md changes and two
untracked backup files preserved. No reset/stash/checkout, commit or push reported.
Authentication {ok,message,identity} refactor remains in the running container.

## Enforcement and isolated tests

Installed @hocuspocus/server and provider2.15.3, Yjs13.6.18. Library constructor
uses hookPayload.connection.readOnly; messageYjsSyncStep2/messageYjsUpdate enforce
connection.readOnly. isReadOnly is unused.

Harness:temporary scratchpad collab-sh01a-test/run-tests.mjs, command
`node run-tests.mjs`. Before/after copies run actual application server processes
with separate disposable SQLite databases and real Hocuspocus/Yjs messages.
Only opaque-token kvstore verification transport is stubbed to a fixed identity;
actual JWT verification/federated login is not established by this test.

| Case | Before | After |
|---|---|---|
| Anonymous reader attempts update | Failure:server accepts/persists edit | Pass:server state and durable content unchanged |
| Authenticated reader attempts update | Failure:server accepts/persists edit | Pass:server state and durable content unchanged |
| Anonymous editing | Pass:edit accepted/persisted | Pass:unchanged behavior |
| Authenticated editing | Pass | Pass:unchanged behavior |
| Anonymous access when anonymous disabled | Pass:rejected | Pass:rejected |

Independent second connection observes server state; writer-local Y.Doc is not
the authority. SIGTERM graceful shutdown flushes SQLite; persisted Yjs state is
read/decoded afterward. Both evidence layers agree. No user documents/settings
used for test writes. Harness is temporary and uncommitted; retaining a sanitized
regression in the server repository is a recommended follow-up, not a completion
blocker or authorization to modify that repository from CList.

## Backup and deployment

Backup:/srv/shared/backups/collab_sh01a_2026-12-11/:pre-fix working-tree tarball,
database safety copy and uncommitted-diff.patch. Existing work preserved.
After authorization, maintainer ran `docker compose up -d --build` from
/srv/apps/collab. Hocuspocus graceful shutdown closes connections and flushes data.
Sessions must reconnect to receive corrected connection permissions; do not claim
retroactive enforcement on pre-restart connections.

Running container inspected for corrected readOnly and preserved auth refactor.
Internal and public GET /health returned ok:true. No production document read/edit
was needed for those checks. No user document content/anonymous flag changed.

## Remaining boundary and next step

This repairs read-mode enforcement only. Under current coarse admission policy,
read-link recipients can reconnect without mode=read. No role-bound invitations,
revocation, enforced expiry, format metadata or hosted-editor control added.
Proceed to discussion/design of SH02's shared client/server contract; do not
implement SH02 or broaden server authorization merely from this return report.

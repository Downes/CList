# CList PWS administration pilot

Keep the upstream checkout and image unchanged. This composition uses its Fastify
plugin from the pinned runtime image `clist-pws:bdf48c8`, then adds CList's
existing GET/PUT `/admin/settings` schema/values contract. The Node 24 builtin
SQLite database is separate from PWS data. No new API token or private key is
stored in Compose, settings, or client configuration. The `ADMIN_USERNAMES`
and `KVSTORE_URL` values follow Collab's deployment pattern. The verifier calls
only the configured HTTPS KVStore `/auth/verify`, rejects redirects, times out,
and compares the returned username to the configured admin allowlist.

The `PROVISIONING_ENABLED` setting defaults **false** and is durable. Only an
administrator authenticated by the configured KVStore can enable it. For a new
Space, callers supply the extra `X-CList-Authorization: Bearer <admin token>`
header alongside the native signed PWS request. The upstream provisioning
callback returns `verify` (never `grant`), so DID proof is still required. All
existing Space operations retain native zCap authorization, even when the gate
is switched off. KMS and ephemeral exchange routes are not available in this
pilot; the teaching server's unauthenticated CORS proxy is not installed.
No direct backend/account migration or new CList account factory is included.

The wrapper does not accept arbitrary KVStore issuers or grant provisioning to
all registered users. Native clients require this additional header for new
Spaces on this hosted pilot; existing Space operations use the normal protocol.
The CList App Settings entry is only usable with a session from
`https://kvstore.mooc.ca`. Neither access tokens nor provisioning headers should
be logged. Do not publish or cache sensitive values on the content-serving
origin; the initial instance is for controlled synthetic data, not open hosting.

## Validation and deployment order

Local: `node --test deploy/pws/admin.test.mjs tests/admin-settings.test.cjs`
(13 passing 2026-12-19, policy/settings plus existing admin UI contract).
Node's built-in SQLite may emit an experimental warning on Node 22.
No Docker access from the agent terminal. Copy this directory to the VPS as
`/srv/apps/pws/clist` (not into upstream `src/`). On the VPS, run:

```bash
cd /srv/apps/pws
docker build -t clist-pws-admin:bdf48c8 ./clist
docker run --rm --network none clist-pws-admin:bdf48c8 node --test /app/clist/integration.test.mjs
```

The integration test creates scratch directories, substitutes only KVStore
verification, runs the pinned Fastify/PWS plugin, verifies CORS, admin denial,
default closed provisioning, DID-only denial, admin-only denial, the signed
creation happy path, gate disable and existing Space read. Do not expose the
service if it fails. User confirmed 1/1 passed on the VPS on 2026-12-19 with
network disabled (1.53s total). The old VPS `compose.clist.yml`
must be backed up and replaced with this directory's version **after** the
test succeeds. This removes the onboarding-token requirement and uses
`./data:/data` with `/data/pws` and `/data/admin` as separate subdirectories.
The wrapper is bound only to the `web` Docker network, no host port. Start and
verify internally before backing up and editing the Caddy configuration.
Final gates: HTTPS, actual KVStore admin authentication and non-admin denial,
signed provisioning from a browser with the extra admin header, native Space
read without the extra token, default-off/restart persistence, and no raw token
in logs. The client admin menu is implemented locally; no CList client changes
have been pushed or deployed to the public CList site.

### VPS checkpoint (2026-12-19)

User installed the upstream checkout in `/srv/apps/pws`, copied this overlay
to `/srv/apps/pws/clist`, built the image, backed up and replaced
`compose.clist.yml`, and started container `pws` on the existing `web` network.
`docker exec proxy-caddy-1 wget -qO- http://pws:3002/service` succeeded. After
backing up `/srv/proxy/Caddyfile`, the user added a `pws.mooc.ca` reverse proxy
to `pws:3002`, JSON log filtering (`request>headers delete`), CSP `sandbox`,
nosniff and no-referrer headers. Upstream handles CORS. The host vs mounted file
checksums differed because the bind mount was stale; the user approved
recreating only Caddy (`/srv/proxy/compose.yml`, external data volumes retained)
after validating a copy of the host file. The user confirmed HTTPS `/service`
returns PWS v0.5, server v0.48.0 and origin ID `6HGDYsW3gKMa5AUb8TEJz1`.
The user then loaded the local CList App Settings panel as `downes` on
`kvstore.mooc.ca`, observed the initially disabled Space creation setting,
enabled it, and reported it enabled after Check current settings. This is
live authenticated cross-origin admin GET/PUT evidence. Signed hosted Space
creation later passed in hosted publishing experiment (PASS7 on 2026-12-19):
signed native provisioning without admin session 403; admin plus DID signature
201; native DID-only content writes, private 404, published HTML 200. Only
synthetic public content created; live non-admin session denial, explicit restart
persistence, log redaction and cleanup checks remain pending.

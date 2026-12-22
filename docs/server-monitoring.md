# Server monitoring for CList services

This guide explains how to add server monitoring to your own CList service host. It
sets up the same arrangement used for the mooc.ca services. When you finish, a CList
administrator opens **Admin → Server** and sees the host's CPU, memory, disk, load and
network use, with small charts for the last hour or day and a table of running
containers. Alerts (disk nearly full, memory high, agent down) arrive in a Discord
channel.

It assumes one Linux host that already runs CList's services with Docker Compose,
behind the Caddy reverse proxy, and a kvstore instance that CList users sign in with.

## How the pieces fit

| Part | What it does | Reachable from |
|---|---|---|
| Beszel hub | Stores monitoring history and sends alerts ([beszel.dev](https://beszel.dev)) | The host only (`127.0.0.1:8090`), plus an SSH tunnel for you |
| Beszel agent | Collects host and container statistics and sends them to the hub | Makes outgoing connections only |
| server_status | A small admin-only API that reads the hub and returns a summary for CList | The internet, through Caddy (for example `status.example.org`) |
| CList Admin | Shows the summary as tiles, charts and a container table | Your browser |

The Beszel dashboard is never published on the internet. CList never talks to Beszel
directly. It talks to server_status, which checks that the caller is a CList
administrator, then reads Beszel with a read-only Beszel account over a private Docker
network.

## Configuration without `.env` files

These services keep configuration in three places, never in `.env` files:

- **Values that aren't secret and are needed to start the service** (kvstore address,
  admin usernames) go in plain `environment:` entries in `docker-compose.yml`.
- **Per-install values that aren't secret but shouldn't be published** go in a
  `docker-compose.override.yml` file. Docker Compose merges it automatically. Add it to
  `.gitignore`, set it to mode 600, and add a comment explaining why each value is low
  risk. Secret scanners on GitHub flag token-like strings even when they're harmless.
- **Secrets** (passwords) are admin settings. They're stored in the service's own
  database and entered from **CList Admin**, never written in a file.

## 1. Install the Beszel hub and agent

Make a folder for Beszel (for example `apps/beszel/`) with this `docker-compose.yml`.
Pin the version: server_status reads Beszel's internal record format, which can change
between releases.

```yaml
# Beszel server monitoring: internal only (no Caddy route, no DNS).
services:
  beszel:
    image: henrygd/beszel:0.21.2
    container_name: beszel
    restart: unless-stopped
    environment:
      APP_URL: http://localhost:8090
      # The hub never connects out to agents; agents connect in.
      DISABLE_SSH: "true"
    ports:
      # Host-only: reachable by the agent and an SSH tunnel, not the internet
      - "127.0.0.1:8090:8090"
    volumes:
      - ./beszel_data:/beszel_data
    networks:
      - beszel_internal

  beszel-agent:
    image: henrygd/beszel-agent:0.21.2
    container_name: beszel-agent
    restart: unless-stopped
    # Host networking so the agent sees the real host's network and disk statistics
    network_mode: host
    environment:
      HUB_URL: http://127.0.0.1:8090
      # KEY and TOKEN come from docker-compose.override.yml (see below)
      DISABLE_SSH: "true"
    volumes:
      - ./beszel_agent_data:/var/lib/beszel-agent
      # Container statistics. This socket gives root-level control of Docker even
      # read-only, so only run an agent image you trust.
      - /var/run/docker.sock:/var/run/docker.sock:ro

networks:
  beszel_internal:
    name: beszel_internal
```

Add a `.gitignore`:

```
docker-compose.override.yml
beszel_data/
beszel_agent_data/
```

Start only the hub for now: `docker compose up -d beszel`.

### Open the hub dashboard

The hub listens only on the host itself. From your own computer, open an SSH tunnel to
the host and leave it running:

```
ssh -L 8090:127.0.0.1:8090 you@your-host
```

Then browse to `http://localhost:8090` and create the hub's admin account.

### Connect the agent

The agent needs two values from the hub: its public key and a registration token.

1. **Public key.** Click **Add System** only to read the public key (`ssh-ed25519 …`),
   copy it, then **cancel the dialog**. Don't finish adding a system: the agent
   registers itself. A system added by hand gets its own token and will likely show up
   twice.
2. **Token.** Go to **Settings → Tokens** and turn on the **universal token**. Turning
   it on creates a new token, so copy the token *after* switching it on. A token copied
   before gives the agent "401" errors.

Put both in `docker-compose.override.yml` and run `chmod 600` on it:

```yaml
# Per-install values, kept out of git. Low risk but token-shaped:
#   KEY   - the hub's SSH public key; public by design.
#   TOKEN - lets an agent register with this hub, which is reachable only from this
#           host. It is not a login.
services:
  beszel-agent:
    environment:
      KEY: "ssh-ed25519 AAAA..."
      TOKEN: "..."
```

Start the agent: `docker compose up -d beszel-agent`. Within a minute the host appears
in the hub dashboard. If you change KEY or TOKEN later, recreate the agent with the
same command; `docker compose restart` doesn't pick up new values.

### Alerts (optional)

In the hub dashboard, add a notification URL under **Settings → Notifications**. For
Discord, create a webhook in the channel's settings and enter it as
`discord://<token>@<id>`. Then set alerts on the system, for example disk above 85%,
memory above 90%, and status (agent stopped reporting).

## 2. Create a read-only Beszel user

server_status signs in to Beszel as a separate user that can only read. Open the
PocketBase admin screen at `http://localhost:8090/_/` (through the tunnel) and create a
user in the **users** collection with an email address and a strong password. Then do
two more steps. Without them the account doesn't work:

1. **Mark it Verified.** Collections → users → the user's record → switch on
   **Verified** → **Save changes**. Beszel only lets verified users sign in. An
   unverified account gets "403 The request doesn't satisfy the collection requirements
   to authenticate" (a wrong password gives 400 instead). No email is sent; the admin
   sets it directly.
2. **Give it the system.** Collections → systems → your system's record → **users**
   field → tick the read-only user (keep your admin ticked) → **Set selection** →
   **Save changes**. Beszel only shows a system to the users listed on it. Without this
   step, sign-in works but no systems come back. (Starting the hub with
   `SHARE_ALL_SYSTEMS=true` also works, but shares every system with every user.)

Keep the password for step 4. Don't write it in any file.

## 3. Deploy server_status

Get the source from [github.com/Downes/server_status](https://github.com/Downes/server_status)
(MIT licence). server_status is a Python/Flask service (gunicorn, port 8087). It depends on
[clist-server-admin](https://github.com/Downes/clist-server-admin) for its admin
settings and on [clist-kvstore-auth](https://github.com/Downes/clist-kvstore-auth) to
check CList sign-in tokens. Its `docker-compose.yml`:

```yaml
services:
  server_status:
    build: .
    container_name: server_status
    restart: unless-stopped
    environment:
      # Your kvstore's public https address: tokens name it as their issuer.
      KVSTORE_URL: https://kvstore.example.org
      # Who may use this app at all (it is admin-only). Kept out of the settings,
      # because it controls who can change the settings.
      ADMIN_USERNAMES: yourname
      DATA_DIR: /data
    volumes:
      - server_status_data:/data
    networks:
      - web               # Caddy -> server_status:8087
      - beszel_internal   # server_status -> beszel:8090

volumes:
  server_status_data:

networks:
  web:
    external: true
  beszel_internal:
    external: true
```

Beszel must already be running, because its compose file creates the
`beszel_internal` network. Start server_status with `docker compose up -d --build`.

It answers these requests:

| Request | Who | Returns |
|---|---|---|
| `GET /health` | anyone | `{"ok": true}` and nothing else |
| `GET /admin/server` | admins | current host and container summary |
| `GET /admin/server/history?range=1h` or `24h` | admins | chart points (1-minute records for 1h, 20-minute records for 24h) |
| `GET`/`PUT /admin/settings` | admins | its settings, with the password masked |

### Caddy

Point a DNS name at the host and add a site block. server_status uses a token in the
`Authorization` header, not cookies, so it allows any origin. CList can also run from
a local file or a desktop launcher.

```
status.example.org {
  @options method OPTIONS
  handle @options {
    header Access-Control-Allow-Origin "*"
    header Access-Control-Allow-Methods "GET, PUT, OPTIONS"
    header Access-Control-Allow-Headers "Content-Type, Authorization"
    respond 204
  }
  handle {
    header Access-Control-Allow-Origin "*"
    header Access-Control-Allow-Methods "GET, PUT, OPTIONS"
    header Access-Control-Allow-Headers "Content-Type, Authorization"
    reverse_proxy server_status:8087
  }
}
```

Reload Caddy, then check: `curl https://status.example.org/health` should return
`{"ok":true}`, and `/admin/server` without a token should return 401.

## 4. Connect it to CList

CList's Admin lists each service that has admin settings. The service with
`serverStatus: true` also supplies the **Server** view. That entry, "Server Status",
is in `js/administration/admin-settings-apps.js`. Its address comes from
`window.CList.defaults.SERVER_STATUS` in `defaults.js`, which your kvstore writes.
There is no address in the code to edit.

Signed in to CList as an admin:

1. Open **Admin**, choose **KVStore**, set **Default Server Status** to your
   server_status address (for example `https://status.example.org`), and save.
   kvstore rewrites `defaults.js` at once; reload CList to pick it up. (If your
   kvstore isn't set up to write `defaults.js`, add `SERVER_STATUS: '<address>'`
   to that file by hand.)
2. Choose **Server Status** and enter:
   - `BESZEL_URL`: `http://beszel:8090` (the hub's address on the private network)
   - `BESZEL_USER`: the read-only user's email
   - `BESZEL_PASSWORD`: its password. It's stored as a secret and never shown again.
   - `ALLOWED_KVSTORE_URLS`: your kvstore's public https address
3. Save, then choose **Server**. Tiles and the container table should appear at once.
   The charts fill in as Beszel collects history (an hour for the 1h view, a day for
   the 24h view).

On a phone, **Server** is the first entry in App Settings and loads when you tap it.

## Troubleshooting

| What you see | Likely cause |
|---|---|
| Server: "not configured" with a link to settings | The Beszel settings in step 4 are empty |
| Server: Beszel unavailable, "HTTP 403 … auth-with-password" | The read-only user isn't marked Verified (step 2.1) |
| Server: Beszel unavailable, "HTTP 400" | Wrong Beszel email or password |
| No systems, with a warning | The read-only user isn't on the system's users list (step 2.2) |
| "Charts unavailable" but numbers show | The history request failed. Check the server_status logs |
| Agent logs show 401 | Its TOKEN was copied before the universal token was switched on |
| The host appears twice in the hub | A system was added with **Add System** as well as by the agent; delete the manual one |
| A service's Admin settings give 403 for a real admin | Its kvstore address setting isn't your kvstore's public https address. Tokens name the public address as issuer, so an internal Docker address such as `http://kvstore:5000` never matches |

## Backups

- **Beszel:** back up `beszel_data/`. It holds the history database and the hub's key;
  losing the key means reconnecting the agent. Copy it with
  `docker cp beszel:/beszel_data <destination>` so the files are consistent.
  `beszel_agent_data/` doesn't need a backup: the agent registers again.
- **server_status:** its volume holds only its settings. Losing it means entering the
  Beszel credentials again; no monitoring history is stored there.

## Upgrading Beszel

server_status reads Beszel's records field by field, and a missing field shows as
blank rather than an error. After changing the Beszel image version, check the Server
view and fix any field names that changed.

# CList

JavaScript files are grouped by service and feature; see the [directory guide](docs/js-organization.md).

[First Principles for a Learning Environment](docs/first-principles-for-learning.md)

AI coding tools: read [CList first principles for AI](docs/ai/first-principles.md)
at the start of every coding session.

Developers and AI agents: shared JavaScript shapes are documented in
[js/core/clist-types.js](js/core/clist-types.js). See
[data contract maintenance](docs/data-contracts.md) before changing those shapes.

Publishing documentation:
[How CList publishes your work](docs/publish_structure.md), including the service
API reference, and [instructions for AI coding tools](docs/ai/publishing.md).

A personal learning and communications application — a browser-based tool for reading feeds,
annotating and composing responses, publishing to social platforms, and collaborating or chatting
with peers. The browser application is static HTML/CSS/JS, served by a web host or
through the Python desktop launcher. Optional desktop LocalRSS bundles also run a
local backend; the repository is not limited to static files. A live instance runs at
[clist.mooc.ca](https://clist.mooc.ca); anyone can host their own copy or run it from disk.

Features include calendar browsing and ICS subscriptions, an Event editor, a dedicated
gRSShopper Post editor, feed reading, in-place annotation, multi-platform publishing (Mastodon, Bluesky,
WordPress, Blogger, and more), local and cloud-backed save/load (including Dropbox), AI-assisted
writing, real-time collaborative editing (rich text and native LaTeX, with PDF compilation and a
shared bibliography), peer-to-peer chat, and a portable `did:web` identity tied to a user's own
kvstore instance. See [docs/architecture.md](docs/architecture.md) for how these fit together.

## Download

Pre-built desktop binaries for Windows, macOS, and Linux are available on the
[Releases page](https://github.com/Downes/CList/releases). A new release is built and published
by a workflow triggered on pushes to `main` (see [`.github/workflows/build.yml`](.github/workflows/build.yml)).
A release depends on successful builds; check its commit/tag rather than assuming
it contains every change currently on `main`.

| Platform | File |
|----------|------|
| Windows (installer) | `CList-Setup.exe` |
| Windows (portable) | `CList.exe` |
| macOS    | `CList-macos` |
| Linux    | `CList-linux` |

Windows installers also have a LocalRSS variant (`CList-LocalRSS-Setup.exe`).
They install for the current Windows user under Local AppData Programs and
provide Start Menu and optional Desktop shortcuts (selected by default),
plus standard uninstall support. Browser account data, TLS certificates
and LocalRSS database are not part of the installed files. Portable EXEs
remain available for use without installation. The macOS and Linux downloads
remain portable for now.

If working from a Windows source checkout, run
`.\create-desktop-shortcuts.ps1` in the repository
to create **CList (source)** shortcuts on the Desktop and in the Start Menu.
Use `-WhatIf` to preview. These launch the checked-out `launcher.py` using
the local Python installation, so neither a packaged application nor an
installation is needed. They use the default local hostname/port.

To build the Windows installers locally, build both portable EXEs with
`build-windows.ps1` and `build-windows.ps1 -WithLocalRSS`, then run
`build-windows-installer.ps1` with Inno Setup 6 installed. GitHub Actions
does this automatically and verifies installation and uninstall on a runner.

## Architecture

The CList browser application uses client-side HTML/JS. Its pages are static files
served by a web server (Caddy, nginx, etc.) or the desktop launcher. Opening files
directly has feature restrictions, including OAuth. Optional LocalRSS desktop
bundles include a local backend. Optional back-end services provide the pieces a static
page can't do on its own:

| Service | Purpose | Repository |
|---|---|---|
| **kvstore** (self-hosted Flask API) | Encrypted credential storage and `did:web` identity | [github.com/Downes/kvstore](https://github.com/Downes/kvstore) |
| **proxyp** (self-hosted Perl/PSGI) | Cross-domain proxy for APIs that don't support CORS | [github.com/Downes/proxyp](https://github.com/Downes/proxyp) |
| **discussions** (self-hosted Flask API) | Peer discovery/signaling for P2P chat | [github.com/Downes/Discussions](https://github.com/Downes/Discussions) |
| **collab** (self-hosted Node/Hocuspocus) | Real-time collaborative editing (rich text and LaTeX) | [github.com/Downes/collab](https://github.com/Downes/collab) |
| **latex_compile** (self-hosted Flask API) | LaTeX source → PDF compilation (tectonic), for the native LaTeX editor | [github.com/Downes/latex_compile](https://github.com/Downes/latex_compile) |
| **localrss_reader** (self-hosted Flask API) | Public and personal RSS feed collections; local-first reader resolution and shared collection editing — see [docs/deployment-configurations.md](docs/deployment-configurations.md) | [github.com/Downes/localrss_reader](https://github.com/Downes/localrss_reader) |
| **annotations** (self-hosted Python/FastAPI) | Shared web annotations for the Annotate editor and reader counts | [github.com/Downes/Annotations](https://github.com/Downes/Annotations) |
| **pastebin** (self-hosted Flask API) | Shareable text pastes for saving and sending documents | [github.com/Downes/pastebin](https://github.com/Downes/pastebin) |
| **survey** (self-hosted Flask API) | Survey builder; anyone with the link can respond | [github.com/Downes/survey](https://github.com/Downes/survey) |
| **discord_bridge** (self-hosted Flask + discord.py) | Reading and posting to Discord channels through a bot | [github.com/Downes/discord_bridge](https://github.com/Downes/discord_bridge) |
| **server_status** (self-hosted Flask API) | Admin-only server health for Admin → Server (reads Beszel) | [github.com/Downes/server_status](https://github.com/Downes/server_status) |
| **pws** (Portable Web Spaces server) | Personal web storage spaces; upstream project, run here with a CList wrapper not yet published | [github.com/interop-alliance/web-spaces-server](https://github.com/interop-alliance/web-spaces-server) |
| Social platform APIs (Mastodon, Bluesky, WordPress, Blogger, Dropbox, etc.) | Read/write/save | — |

None of these are required to use the core reading, writing, and publishing features — each is
swappable, and a user can point CList at their own instance of any of them, or at none at all.

To run your own CList with its own account server and these services on a VPS, see
[github.com/Downes/clist_services](https://github.com/Downes/clist_services), which installs
CList, kvstore and every service above except server_status and pws.

## Deployment Configurations

CList's files (hosted web, local desktop app, or `file://`) and its data (local browser storage,
or a remote/local service) are independent choices — combining them gives six configurations.
See [docs/deployment-configurations.md](docs/deployment-configurations.md) for the full matrix,
the current LocalRSS integration, authentication limits, and deployment constraints.

**Full documentation lives in [`docs/`](docs)** — start with
[`docs/architecture.md`](docs/architecture.md) for the complete feature-by-feature breakdown, the
`window.CList` namespace, the registry pattern used to add new services, and module load order.
Notable entries:

| Doc | Covers |
|---|---|
| [architecture.md](docs/architecture.md) | Full application and back-end-services overview |
| [deployment-configurations.md](docs/deployment-configurations.md) | The six files×data configurations, what works today, and what's planned |
| [adding-a-service.md](docs/adding-a-service.md) | How to register a new reader/publisher/saver/loader |
| [storage-model.md](docs/storage-model.md) | KVStore facade, PageStore, and the save/load capability-flag contract |
| [accounts-structure.md](docs/accounts-structure.md) | Account credential storage format |
| [identity-did.md](docs/identity-did.md) | The `did:web` identity layer |
| [testing.md](docs/testing.md) | Human guide to automated, browser, manual and live-service checks |
| [publish_structure.md](docs/publish_structure.md) | Platform publisher requests, results, progress, and compatibility |
| [collection-publishing.md](docs/collection-publishing.md) | Collection editing, feed save capabilities, bin publication, and state boundaries |
| [p2p-chat.md](docs/p2p-chat.md) | WebRTC chat topology and DID-signed messages |
| [error-handling.md](docs/error-handling.md) | Error/status display conventions |

## kvstore — Credential Storage Backend

Credentials (API tokens, passwords, etc.) are stored encrypted in a companion Flask app called
**kvstore**. The crypto is entirely client-side:

- `encKey = PBKDF2(password, username+"_enc", 100k iters)` — stays in the browser, never sent
- `authHash = PBKDF2(password, username+"_auth", 100k iters)` — sent to server on login
- Values are AES-GCM encrypted with `encKey` before transmission; server stores opaque ciphertext

The server never sees the raw password or the encryption key. kvstore also assembles a `did:web`
identity document per user — see [docs/identity-did.md](docs/identity-did.md) for the full model.

### Configuring the kvstore URL

In `index.html`, set `flaskSiteUrl` to your kvstore instance:

```html
<script>
    let flaskSiteUrl = 'https://kvstore.yourdomain.com';
</script>
```

### Deploying kvstore

kvstore is a Python/Flask app intended to run as a Docker container behind a reverse proxy such as
Caddy.

**Important — CORS:** Do not use `flask-cors` to handle CORS for this app. It fails to inject
headers into Flask's automatic OPTIONS responses for blueprint routes, causing browser preflight
requests to fail silently with `NetworkError`. Instead, handle CORS entirely in the proxy:

```caddyfile
kvstore.yourdomain.com {
  @options method OPTIONS
  handle @options {
    header Access-Control-Allow-Origin "https://clist.yourdomain.com"
    header Access-Control-Allow-Credentials "true"
    header Access-Control-Allow-Methods "GET, POST, DELETE, OPTIONS"
    header Access-Control-Allow-Headers "Content-Type, Authorization"
    respond 204
  }
  handle {
    header Access-Control-Allow-Origin "https://clist.yourdomain.com"
    header Access-Control-Allow-Credentials "true"
    reverse_proxy kvstore:5000
  }
}
```

This pattern applies to any Flask API app in this stack (proxyp, discussions, collab) that needs
browser CORS support.

## Privacy

See [privacy.html](privacy.html) / [https://clist.mooc.ca/privacy.html](https://clist.mooc.ca/privacy.html)

## License

Copyright Stephen Downes 2025
Licensed under Creative Commons Attribution 4.0 International
https://creativecommons.org/licenses/by/4.0/

## Desktop certificates and ORCID local hostname

Every new Windows/macOS certificate includes `localhost`, `localhost.mooc.ca`,
`127.0.0.1` and `::1`. Existing certificates are checked for both DNS names, expiry
and a matching private key; old certificates are upgraded automatically using the
bundled mkcert. Generation is staged and validated first. Previous files are kept
as `.previous`; failed installation restores them. A usable older localhost pair
is retained with feedback if regeneration is unavailable. Linux manual TLS setup
instructions include the same names; automatic trust installation remains unchanged.

Launch ORCID testing with `python launcher.py --host localhost.mooc.ca` (or the same
option on the packaged executable). The default remains `localhost` to preserve
existing browser storage, sessions and service origin settings. Both addresses
reach the same loopback-only server. Runtime proxy URLs follow the page origin,
so login and local service relays stay same-origin under either hostname. The ORCID callback is
`https://localhost.mooc.ca:51888/redirect.html`; a port override changes it. The
launcher refuses that hostname if the certificate is missing or invalid rather
than silently falling back to HTTP. New hostname means separate browser storage;
log in again as needed. External service CORS allowlists may also need that origin.

These source changes apply to future rebuilt downloads; previously distributed
executables need updating. No new Python runtime package is required for TLS.

### Offline local hostname

Run the updated downloaded executable once with `--setup-local-hostname`:

```powershell
.\CList.exe --setup-local-hostname
# LocalRSS edition: .\CList-LocalRSS.exe --setup-local-hostname
```

For a source install use `python launcher.py --setup-local-hostname`. macOS/Linux
use the same flag on their executable. Windows requests UAC authorization; macOS
requests administrator authorization; Linux uses pkexec (or run this setup command
with sudo). Only the setup worker runs with elevated rights, then exits without
starting CList or its servers. Ordinary startup never edits the hosts file.

Setup installs `127.0.0.1 localhost.mooc.ca`, backing up the original hosts file
beside it before appending. It preserves existing bytes/permissions and skips an
already correct mapping; conflicting addresses are reported without replacement.
A failed append attempts rollback. Windows refreshes the local resolver cache.
Use `--check-local-hostname` for a read-only check (exit0 means mapping present).

Then launch `CList.exe --host localhost.mooc.ca` or open
`https://localhost.mooc.ca:51888/` on the running local server. That name no longer
needs external DNS. The local certificate covers both hostnames; ordinary localhost
remains available. The launcher listens on IPv4, so setup does not add an IPv6 entry.
Do not restore the complete backup during uninstall if newer unrelated entries
have been added; remove only the line marked `# CList offline hostname`.

This fixes name resolution, not network services: ORCID sign-in and remote storage
still need connectivity. Test the local interface and local storage/editors after
disconnecting external networking. The one-time setup and read-only checks have
been exercised on Windows; macOS/Linux administrator dialogs need native validation.
Previously downloaded executables need the rebuilt version for these options.

### LocalRSS desktop bundle checks

The optional `-WithLocalRSS` / `--with-localrss` build scripts install
`requirements-localrss.txt`, verify all backend dependencies (including aiohttp),
collect their package resources, and run the resulting executable with
`--check-localrss`. A missing dependency fails the build. Released bundled
executables do not require users to install Python packages.

For a source checkout, run `python launcher.py --setup-localrss` once while
online. This creates a dedicated, per-user Python virtual environment outside
the served application tree and the LocalRSS database directory, installs the
complete requirements, and checks them. Subsequent `python launcher.py` and
existing source shortcuts automatically reuse that verified environment with
the same launcher arguments. Normal startup does not install packages or
contact a package registry. If the requirements file changes or setup fails,
rerun the setup command; a partial environment is never selected automatically.
You can check the selected runtime with `python launcher.py --check-localrss`.
Frozen applications do not use this source runtime.


Desktop startup serves assets and proxy requests concurrently using a threaded
loopback HTTP server. Restart the launcher after updating `launcher.py`;
reloading the browser alone retains the old server. See the desktop startup
concurrency checks in `docs/testing.md`.


Startup now loads a small core shell first, restores session controls and paints,
then loads the ordered feature manifest. Features become available after their
registrations and account initialization finish; see [Startup sequence](docs/startup.md).

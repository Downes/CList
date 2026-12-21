# Portable Web Spaces experiment

This isolated experiment evaluates [PWS v0.5](https://w3c-ccg.github.io/portable-web-spaces-spec/)
and the [Authorization Profile v0.1](https://w3c-ccg.github.io/portable-web-spaces-spec/authz-profile/)
as of December 8, 2026. It does not register a CList service, change the storage
facade, read CList accounts or use CList's identity. No client-side dependencies,
build process or Node runtime are required by the page.

## Disposable server prerequisite

The [Interop Alliance demo server](https://github.com/interop-alliance/web-spaces-server)
is a candidate; its README requires Node 24 and pnpm and documents filesystem
storage. It also includes a Dockerfile. Use a dedicated scratch data directory,
loopback exposure, and no production accounts or onboarding token. The server's
configured `SERVER_URL` and browser request origin must match exactly, including
host and port (e.g. `http://localhost:3002`). A local checkout can be kept in the
already ignored `srv/apps/web-spaces-server/` directory. On December 18, 2026,
the user cloned commit `bdf48c80e5fc5014c7822a6658c35ef0e3d62825`, built
the Docker image and started the disposable server:

```powershell
docker build -t clist-pws-experiment:local E:\clist\srv\apps\web-spaces-server
docker run -d --rm --name clist-pws-experiment -p 127.0.0.1:3002:3002 -e SERVER_URL=http://localhost:3002 -e WAS_DATA_DIR=/tmp/pws-data clist-pws-experiment:local
```

The user confirmed the service description at `http://localhost:3002/service`.
The agent terminal could not access Docker directly. Stop the disposable server
with `docker stop clist-pws-experiment` when finished; the test data is not durable.

The experiment requires the `0.5` service description at `/service`, listing,
collection management and a Spaces Repository at `/spaces/`. The server must
permit cross-origin requests from the served experiment, including the signing,
digest, content-type and precondition headers and expose ETag. No CORS bypass,
proxy or credentials fallback is used. An older/incompatible server should stop
the experiment before modification. Provisioning gates are out of scope.

## User browser gate

With the local CList launcher serving port 51888 and the independent scratch
server running, open:

`https://localhost:51888/experiments/pws/index.html`

Use the actual launcher origin/port if different. The page must load its ES
modules in a secure context with WebCrypto Ed25519 support. No request is sent
until you select **Run live storage experiment**. The server origin is limited
to loopback. Do not point this at an existing store even if it is local.

Expected: `PASS: 14 live checks`. The log records discovery, generated public DID,
Space and resource identifiers, accepted creation, duplicate rejection, listing,
read/ETag, anonymous and unrelated-DID refusal, conditional update, stale write
refusal, unchanged content after conflict and deletion. No private key, CList
account, cookie or signing header is logged. All values are synthetic. One click
per page is allowed; after a failure investigate the log/server first. No automatic
retries or redirects. The disposable Space and Collection remain for operator
inspection; the test resource is deleted only if the workflow reaches that step.
Temporary keys are not persisted, so do not use this for durable data.

**User-reported result, December 18, 2026:** `PASS: 14 live checks. Test Space
remains in disposable server storage.` This establishes the narrow live browser
workflow against the above implementation, not conformance of all PWS features
or interoperability with another server implementation.

## Offline automated evidence

From the CList root:

```powershell
node --test experiments/pws/pws-client.test.mjs
```

Six checks passed on Node 22.14.0: base58 vectors and key generation, loopback
validation, independent Node crypto verification of the signed request and
digest, bodyless query signing, mocked HTTP workflow, and stop/no replay on a
simulated network failure. Test data and keys are disposable. The separate live
user result is recorded above. No full server conformance suite has been run;
broader server conformance can be evaluated with the
[PWS conformance suite](https://github.com/interop-alliance/pws-conformance-suite).

This narrow test uses root capability invocations only. Delegation, encrypted
collections, archive transfer, replication, pagination beyond the one-record
list and durable identity/recovery remain future experiments.

## Experiment 2: existing CList encrypted KV records

Open `https://localhost:51888/experiments/pws/encrypted-kv.html` with the same
disposable server running. Select **Run encrypted KV experiment**. Expected:
`PASS: 14 encrypted KV live checks. Test Space remains in disposable server storage.`
User reported this exact PASS14 result on December 18, 2026. This creates a separate temporary Space and Collection;
it does not change the first experiment or connect to CList's KVStore.

The page explicitly loads the real `js/core/crypto_utils.js` classic script, not
the application runtime. It derives keys from a disposable synthetic password
and username using `deriveEncKey` and re-derives them for decryption. The account-
and collection-shaped synthetic values use `encryptWithKey` and `decryptWithKey`
unchanged (base64 of 12-byte IV plus AES-GCM ciphertext/tag). Each PWS Resource
body is the existing encrypted KV envelope `{key, value}`; the key is retained
literally while the path ID is `kv-` plus the SHA-256 hex digest of the JSON string
encoding of the key. This deterministic proposal handles arbitrary key strings,
never uses them as paths, and verifies the returned key matches its digest. The
key name remains visible to the server, as with the current KV API; hashing the
path is not an additional confidentiality measure. Ciphertext is kept byte-for-byte
identical, not rewrapped as a PWS Encrypted Collections envelope. No secret keys
or plaintext values are sent or stored by the experiment. No credentials, data
or cookies from a real CList account are accessed. The mock checks exact outgoing
envelopes and that synthetic plaintext markers are absent.

The live workflow checks add-if-absent, duplicate rejection, listing two resources
and reading their envelopes, unchanged ciphertext, original decryption including
Unicode and extensions, wrong-key rejection, direct deterministic lookup,
conditional replacement, anonymous denial and targeted removal; the remaining
synthetic record is left in the scratch store. It expects an unpaginated two-record
listing; this is not a general KV adapter and does not implement put/upsert or
full list pagination. Credential recovery, production identity, migration and
error-semantic mapping remain out of scope. No automatic retries.

Combined offline command:

```powershell
node --test experiments/pws/pws-client.test.mjs experiments/pws/encrypted-kv.test.mjs
```

Eleven tests pass (six original, five new). New tests use the actual CList crypto
script in a Node VM with WebCrypto, synthetic inputs, and a mocked HTTP server.
They check arbitrary key encoding, complete encrypted workflow, wrong-key and
tamper rejection, mismatched key/ID refusal, and no repeat of uncertain writes.
No live HTTP or browser execution by the agent. The user's separate live PASS14
confirms storage fidelity for the two synthetic CList encrypted records against
this implementation; it is not general storage-adapter or PWS conformance proof.

## Experiment 3: persistent identity (2026-12-19)

With the scratch server still running, use Chrome at
`https://localhost:51888/experiments/pws/persistent-identity.html`. Choose a new
test-only passphrase of 12+ characters and Create persistent test. Expect READY.
Close Chrome completely, reopen the same URL in the same non-incognito profile,
enter the same passphrase and choose Recover and read. Expect `PASS: 4 persistent
identity live checks.` The record contains an encrypted private JWK/locator and
ciphertext digest, saved in experiment-only origin-scoped localStorage before
remote writes; the passphrase is not persisted. Recovery re-derives the actual
CList encryption key, reconstructs the DID, performs a signed GET only, and
checks the original ciphertext digest and decrypted content. This is disposable
local-browser recovery, not cross-browser portability or production key custody.
No retry of provisioning after uncertainty; do not stop the scratch server.

`node --test experiments/pws/persistent-identity.test.mjs`: two Node tests pass
using actual WebCrypto and CList helpers, serializing the recovery receipt and
mocking HTTP; wrong-password rejection and local-save failure before remote
writes checked. On 2026-12-19 the user reported successful creation and recovery
after the Chrome restart instructions. The exact PASS4 log was not supplied.
This is user-reported same-profile live recovery, not cross-browser evidence.

## Experiment 4: delegated resource access (2026-12-19)

Open `https://localhost:51888/experiments/pws/delegation.html`, keeping the scratch
server running. Select Run delegation experiment. Expected `PASS: 9 delegation
live checks. Disposable Space remains.` The owner, recipient and unrelated
outsider are newly generated test-only did:key identities. The owner creates two
private synthetic resources, grants the recipient GET access to one for 15
minutes, and checks that access is denied before delegation, for PUT, for the
neighbor, for an outsider copying the capability, and for a modified proof.
The owner confirms the original content is unchanged. No production data or
credentials, persistent grants, encryption-key exchange, revocation, or
cross-client handoff; the experiment passes the grant in memory only.

The experimental signing code uses the narrow generated JSON subset of JCS,
Ed25519 and SHA-256, following [EdDSA Data Integrity](https://www.w3.org/TR/vc-di-eddsa/)
and [Authorization Capabilities](https://w3c-ccg.github.io/zcap-spec/v0.4.0/).
The delegated HTTP header follows the [zCap developer guide](https://github.com/interop-alliance/zcap-developer-guide),
using browser CompressionStream gzip and unpadded base64url. Initial live run
created both resources and denied unauthorized access, but the delegated GET
returned a masked HTTP 404. A user-generated reference grant from the installed
`@interop/ezcap` client revealed explicit proof `@context` and second-precision
timestamps. Its actual signature verifies independently in Node. The experiment
now emits both fields in the reference format; four delegation tests and all 17
combined tests pass (`node --test experiments/pws/*.test.mjs`). On 2026-12-19 the
user confirmed `PASS: 9 delegation live checks. Disposable Space remains.` for
the corrected browser experiment. This confirms scoped, time-limited read-grant
invocation and the tested denial cases against this server; expiry itself was
not tested by waiting for the grant to expire. No claim of full cryptosuite or
zCap conformance.

## Experiment 5: native archive portability (2026-12-19)

Keep both independent disposable servers available at `http://localhost:3002`
and `http://localhost:3003`. Open
`https://localhost:51888/experiments/pws/portability.html` and select Run
portability experiment. Expected `PASS: 11 portability live checks. Both
disposable Spaces remain.` This uses the server's native POST export/import
endpoints, signs the binary tar upload digest, and checks distinct advertised
origin IDs. A new destination Space is provisioned explicitly with the same
UUID and owner DID; the archive does not assign the destination controller.
The original encrypted KV key, ciphertext, and decryption are checked, as well
as restored Space name, denial of ungranted export, expected rejection of the
source-URL-bound delegation at the destination, and reissue to the same
recipient DID. The source is retained. The recipient can read ciphertext,
not decrypt without separate key sharing. Archive bytes and keys stay in memory.
No production data, automatic retries, deletion, replication, or independent
vendor implementation conformance. Two new Node tests pass, including independent
binary signature verification and the mocked cross-origin workflow; 19 combined
offline tests pass. On 2026-12-19 the user confirmed `PASS: 11 portability live
checks. Both disposable Spaces remain.` Native archive transfer, ciphertext
preservation, original-key decryption, and reissue of URL-bound read grants
are therefore demonstrated between two instances of this server implementation.

## Experiment 6: upstream replication tests (2026-12-19)

Native peer transport requires public HTTPS on the default port and refuses
private/loopback addresses. The two existing local HTTP containers cannot
perform native peer replication over their network. No security checks were
disabled. Instead the user built the upstream development image and ran:

```powershell
docker build --target build -t clist-pws-test:local E:\clist\srv\apps\web-spaces-server
docker run --rm clist-pws-test:local pnpm exec vitest run test/replication-api.test.ts
```

User reported **50/50 passed**, 8.69 seconds total. The upstream suite boots
two isolated filesystem-backed Fastify servers, with signed HTTP requests
and an injected peer transport and manually triggered pulls. It exercises
authorized registration, pause/resume, incremental changes and deletes,
preserved bytes/ETags/stamps, one-way pulls and configured two-way convergence
by write stamp, selected Collections, failures and recovery. This is upstream
implementation test evidence, not a live CList or public-network replication
test. The Postgres and mixed-backend tests were not covered; no database URL
was configured. The two existing disposable local containers were untouched.

## Experiment 7: IndexedDB and PWS local-first synchronization (2026-12-19)

With the first disposable server running, open
`https://localhost:51888/experiments/pws/local-sync.html` and run the experiment.
Expected `PASS: 11 local sync live checks. Scratch database and disposable Space
remain.` A uniquely named experiment-only IndexedDB database stores an encrypted
`{key,value}` envelope plus opaque base ETag, dirty state and a conflict copy.
The page creates and edits locally without issuing requests, closes and reopens
the database connection, creates the remote Space on reconnection, pushes using
If-None-Match / If-Match, pulls a remote edit when clean, and simulates a second
client editing the same resource. A stale push must receive 412 and preserve
both encrypted versions locally, including after reopening the database.
No automatic merge or retry; dirty local data is not overwritten by pull.
Uses actual CList crypto helpers, synthetic data and ephemeral keys (not
recoverable after page reload); no actual CList database or runtime changes.
Offline is simulated within the experiment, not browser/network disconnection.
Single-record, serial workflow only; no deletion synchronization, pagination,
multi-tab concurrency, full browser restart, or production conflict resolution.
Two focused tests pass with mocked store/HTTP and actual crypto, 21 combined
offline tests pass. On 2026-12-19 the user confirmed `PASS: 11 local sync live
checks. Scratch database and disposable Space remain.` Real IndexedDB connection
reopening, conditional PWS writes, pull, and retention of both conflicting
encrypted versions are demonstrated in this serial browser workflow.

## Experiment 8: native content publication and sharing (2026-12-19)

Open `https://localhost:51888/experiments/pws/content-sharing.html` with the
disposable loopback server running. Expected `PASS: 13 content-sharing live
checks. Disposable Space remains.` A dedicated Space contains separate
published/restricted Collections. Store native HTML and a generated one-pixel
PNG as exact signed bytes and a synthetic JSON Collection description with
UUID URNs and links. Verify default private access, set `PublicCanRead` on the
published Collection, read all three resources and listing anonymously, and
reject an anonymous write. Grant a second DID GET/PUT on one private draft,
conditionally modify the HTML, verify neighbor denial, then revoke via the
Space-scoped revocation route and verify read/write denial after revocation.
The owner retains the edited draft. Public samples remain on the loopback
server only, not publicly hosted on the Internet. Log prints their URLs.
No rendering of arbitrary HTML in the CList origin, no real user records,
no PWS KV dependency. This tests access and bytes, not browser navigation,
arbitrary media types, CList format interoperability or collaborative editing.
Two new Node tests pass (native byte/digest/media type and mocked sharing flow),
23 combined offline tests pass. On 2026-12-19 the user confirmed `PASS: 13
content-sharing live checks. Disposable Space remains.` Native HTML and PNG
bytes/media types, anonymous read-only access, scoped delegated editing and
revocation were therefore demonstrated against this implementation.

## Experiment 9: hosted PWS publishing (2026-12-19)

After the admin enables Space creation at `pws.mooc.ca`, log into local CList as
`downes` on `kvstore.mooc.ca` in the same browser profile and origin, then open
`https://localhost:51888/experiments/pws/hosted-publishing.html`. Expected
`PASS: 7 hosted publishing live checks. Test Space remains on pws.mooc.ca.`
Separate fixed HTTPS host and UUID path allowlist; the previous loopback signer
remains restricted. The experiment reads the existing issuer-scoped CList
session via its cookie helper only after the user presses Publish. Only the
signed provisioning POST carries it in `X-CList-Authorization`; no session
data is printed or persisted. Provisioning without this header must fail.
The new test owner has a fresh nonextractable Ed25519 key retained in a distinct
one-receipt IndexedDB database before remote writes, allowing explicit deletion
later from the same browser profile. Do not clear that database until cleanup
is confirmed. Public synthetic HTML is served at the new URL; not actual CList
content, user account migration or integrated publishing. No automatic retries
or cleanup; if a receipt exists the experiment refuses a second test. Two new
offline tests pass (25 combined), with mocked HTTP and receipt. Live hosted
run confirmed on 2026-12-19: user reported all 7 checks, including 403 without
administrator session, 201 with session plus DID signature, subsequent native
DID-only writes, 404 before publication and 200 exact HTML/media type afterward.
Public synthetic page: `https://pws.mooc.ca/space/3ba4a9b0-5356-403b-84e0-a89bb683ee4c/published/page.html`.
Cleanup not yet confirmed; the user retains the test owner key in the scratch DB.

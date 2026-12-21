# proxyp: 500 on UTF-8 upstream responses — fixed 2026-12-14

## Symptom
`GET https://proxyp.mooc.ca/?url=<target with UTF-8 Content-Type charset>` →
500, `text/plain`, no `Access-Control-Allow-Origin`. Auth paths unaffected:
no-credentials → 401+CORS, wrong key → 401+CORS, `OPTIONS` → 204+CORS all
correct. Browser reports a CORS/NetworkError; actual cause is unrelated to
CORS policy.

## Root cause
`plackup` starts with no `-E` flag → defaults to Plack's `development` env →
`Plack::Middleware::Lint` auto-wraps the app and enforces that response
bodies be raw bytes, never a Perl wide-character (decoded Unicode) string.

All three relay success paths in `app.psgi` (GET, POST multipart, POST flat)
returned `$res->decoded_content`. `HTTP::Response::decoded_content()`
upgrades the body to a Unicode string whenever the upstream's `Content-Type`
declares `charset=utf-8` — true of most modern responses, independent of
whether the content has any actual non-ASCII bytes. Lint rejects that string
and dies *inside middleware, after* the app had already built and returned
its response (CORS headers included) — so the die bypasses the app's own
`json_error()` convention and Starman emits a bare `StackTrace` 500 with no
CORS headers at all.

Not a new regression: the identical exception previously hit an unrelated
upstream (confirmed in `docker logs proxyp`, 2026-12-10) via the same
`POST` code path.

## Fix
`$res->decoded_content` → `$res->decoded_content(charset => 'none')` at all
three call sites in `/srv/apps/proxyp/app.psgi` (GET success, POST
multipart success, POST flat success). Still undoes `Content-Encoding`
(e.g. gzip); skips charset decoding, so the body stays raw bytes, which
satisfies Plack's contract — and is the correct behavior for a byte-for-byte
proxy regardless (the browser decodes using the `Content-Type`/charset the
proxy already forwards).

No change to auth, URL validation/SSRF checks, CORS header construction, or
the admin-settings/access-key mechanism.

## Verification (all pass post-fix)
- Previously-failing GET → 200, byte-identical to a direct (non-proxied)
  fetch, correct `Content-Type` forwarded, CORS present.
- No credentials → 401 + CORS.
- Wrong access key → 401 + CORS.
- `OPTIONS` preflight → 204 + CORS.
- Upstream 404 → 200 + `{"error": "..."}` (existing convention) + CORS.
- Unreachable/DNS-failure target → 200 + `{"error": "..."}` + CORS.
- Post-fix container logs: no further exceptions for any of the above.

## Deployment
Container rebuilt and restarted with the fix live
(`docker compose up -d --build`) before committing.

Commits, repo `Downes/proxyp`, branch `main`, all pushed:
- `2440f34` — Spoof browser User-Agent on upstream requests (pre-existing
  unrelated uncommitted change, found in the working tree and committed
  separately, unmodified).
- `1d475d3` — Fix 500 on UTF-8 upstream responses by forwarding raw bytes
  (this fix).
- `4f157e7` — Document v0.6 in `CLAUDE.md` changelog.

## File
`/srv/apps/proxyp/app.psgi`

# FS25 production compression request for Claude

CList client change: TinyMCE 7.4.1 is now vendored at
`assets/vendor/tinymce/7.4.1/` under the static CList web root. The shared loader
uses this local version directory; no TinyMCE runtime request should require
www.downes.ca. Deployment of these repository changes remains separate.

Please enable negotiated static-response compression for CList, preserving all
existing uncommitted server work, CORS, proxy routing, TLS, credentials, and cache
policy. Do not change the former TinyMCE host or update TinyMCE. Do not create,
read or modify user documents while testing.

1. Find the active Caddy config and actual CList static handler; inspect existing
   encoding before editing. Back up working config and capture dirty state.
2. Add/use Caddy's standard `encode zstd gzip` in the applicable existing site or
   static handler. Preserve route ordering and avoid duplicate encode handlers.
   Keep proxy/dynamic behavior unchanged; prefer static scope when practical.
   Example snippet is deploy/clist-compression.caddy, not a replacement site file.
3. Validate config with the running Caddy binary/container, then gracefully reload.
4. With deployed vendor files, test real GET (not just HEAD) for main script, theme,
   model, one plugin, oxide/oxide-dark skin and ordinary CList JS/CSS. Request gzip
   explicitly, confirm Content-Encoding:gzip, Vary:Accept-Encoding and smaller
   encoded body. Decompress and compare SHA256 with identity representation.
5. Test identity/no Accept-Encoding, HEAD, conditional requests, MIME types,
   current cache behavior, existing routing/health and unrelated CORS behavior.
   No credentials, invitation secrets or private content in output. Do not change
   security policy to make a compression check pass.
6. Report exact config diff, validation/reload commands and results, live encoded
   sizes, uncommitted-work preservation and any deployment dependency.

Observed old host 2026-12-14: both main454359 bytes and theme440769 bytes were
identity responses despite explicit gzip/br request. Local gzip6 equivalents:
159030 and143886 bytes (66.2% fewer bytes combined). These are estimates for
comparison, not a promise of server encoder size or measured browser timing.
The desktop launcher now negotiates gzip itself; no production Caddy access is
assumed from that local implementation. No production change claimed yet.

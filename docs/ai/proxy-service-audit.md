# Proxy dependency audit and current direction

Updated 2026-12-07. S09f6a cache/capture fixes remain implemented and user-confirmed.
The subsequent experimental Web relay control was withdrawn and removed at the
user's request. Return to ordinary account/service enablement; do not reinstate
that separate capability policy.

## Current paths

| Path | Proxy selection |
|---|---|
| Collection From URL and external Calendar | Captured defaults.PROXYP |
| OASIS and Etherpad relay operations | Fixed proxyp.mooc.ca endpoint |
| Saved Proxyp accounts | Recognition/management metadata; currently do not select transport |
| Desktop launcher kvstore/local service forwarding | Independent local launcher proxy, not Proxyp |
| LocalRSS remote fallback and some public-feed operations | May use the launcher's generic proxy |

Not all CList proxy traffic uses Proxyp. Server administration and direct service
connections are separate paths. This is why a partial control labelled Web relay
or Proxy access did not accurately express the application's overall proxy scope.

## Retained fixes

proxypAccessKeyHeader accepts a captured endpoint; normalized endpoint-scoped
promises coalesce key discovery and prevent cross-endpoint cache contamination.
Calendar and From URL pair captured endpoints with their headers and reject stale
session/endpoint continuations. No automatic retry or alternate-provider fallback.
Existing account/service lifetime guards and accepted-write receipts are retained.

Old disabledCapabilities data is opaque and ignored, without rewriting user records.
The retained proxy-relay fixture tests that an old web-relay disabled flag cannot
block requests or override normal service flags.

## Roadmap

Support additional proxy servers besides Proxyp through an explicitly designed shared
provider/configuration interface. See the [roadmap](../roadmap.md). This is planned,
not implemented. Keep default routing unchanged until that work is authorized.
Next selective-loading item: S09f7 Calendar local/account boundary.

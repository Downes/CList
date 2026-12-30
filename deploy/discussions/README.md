# Participant-leased Discussions directory

Original server patch for Downes/Discussions; deployment confirmed by Stephen
on 2026-12-29. The deployed version adds a per-kvstore limit and HTTP tests. This
local source is the original candidate, not a mirror of the deployed revision. The existing generic /api/discussions endpoints are unchanged.
Apply ../../docs/ai/2026-12-29-1347-discussions.mooc.ca-participant-leases-server.patch to the separate Discussions checkout after checking it with
git apply --check. The patch adds the module, tests, route registration,
Dockerfile COPY, and server documentation. No new dependencies or credentials.
The SQLite database lives in the existing DATA_DIR volume.

## Protocol

GET /api/discussions/p2p requires the existing kvstore authentication.
GET /api/discussions/p2p/public returns only public rooms. Both return
protocol (clist-p2p-leases-v1), heartbeatSeconds (30), leaseSeconds (90), and
rooms. Each room contains roomId, name, application, public, joinInfo.peerId,
timestamp, expiresAt and participants (peerId and expiresAt). Times are Unix
seconds. Responses are not cacheable.

POST /api/discussions/p2p uses the existing Bearer token and a JSON object with
action, roomId (UUID v4), peerId (local transport identifier) and lease
(client-generated 32 random bytes encoded as 64 lowercase hex characters).
Additional fields:

- create: name, public (boolean).
- admit: targetPeerId; returns a one-use ticket (120 seconds), issued only by
  a current participant. The client calls this only after local admission.
- join: ticket; redeem on the admitted direct channel against the captured
  room and directory, using a new locally generated secret for the lease.
- heartbeat: renew the caller's own lease every 30 seconds while participating.
- leave: release the caller's lease; no whole-room deletion by name.

Each participant has an independent lease, and a room is listed only while at
least one lease exists. Explicit final departure removes it immediately.
A crashed client expires within 90 seconds of its last heartbeat. The directory
cannot guarantee a live network connection or prove PeerJS endpoint ownership:
clients must suppress a failed target and allow an explicit retry against another
current target, not automatically probe strangers. Directory admission does not
authorize content, PWS identity disclosure, or public CList identity disclosure.
Only transport identifiers are listed; account identifiers and lease/ticket
secrets are never exposed by listings. Public rooms advertise those transport
identifiers publicly. Client integration must communicate this before joining.

## Verification

From this directory, run python -m unittest discover -v. Tests use temporary
SQLite storage and an injectable clock. HTTP integration and live multi-client
testing remain necessary before enabling this protocol in CList.

## Client staging

CList now contains the client implementation. The
DISCUSSIONS_PARTICIPANT_LEASES flag is on, after Stephen confirmed deployment
and CORS/auth checks. It is set by the "Discussions participant leases" switch
in Admin → KVStore, which kvstore writes into defaults.js (since 2026-12-30;
do not edit defaults.js by hand, kvstore overwrites it). Refresh all test
clients.
Live test: A creates, B joins with consent, A leaves, C joins B, B leaves, C
leaves. Verify the list stays available while a participant remains and
disappears after the final departure (or within 90 seconds of the final
heartbeat for an abrupt disconnect, plus directory refresh).

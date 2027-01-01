# CList Individual Access Specification

**Version:** 1.0 draft (2027-01-01)
**Status:** Proposal, not yet implemented.
**Applies to:** CList, KVStore, and every host whose services accept users
through its KVStore.

> **Note for reviewers.** This document describes target behaviour, offered for
> design review. It builds on the
> [CList Service Authentication Specification](service-authentication.md) (v1.0
> draft), the [Host Agreements proposal](host-agreements.md), and the
> [CList Groups Specification](groups.md). It does not change those documents
> except as listed in section 12. References of the form "service-auth section
> N" are to the service authentication specification; "host agreements §N" to
> the host agreements proposal; "groups.md §N" to the groups specification.
> The decisions this draft records are listed in Appendix A.

The key words MUST, MUST NOT, REQUIRED, SHOULD, SHOULD NOT and MAY are to be
interpreted as described in BCP 14 (RFC 2119, RFC 8174) when, and only when,
they appear in all capitals.

## 1. Purpose

Any person can ask any host to let them use its services, and the host's
administrator can say yes. An approved person becomes a **member** of that
host: the host's KVStore gives them a **member account**, and the host's
services accept them as they accept the host's own users.

Host agreements (host agreements §5.3) let one host's users into another
host's services automatically, and spare administrators from approving people
one at a time. They cannot be the only way in:

- A desktop user (CList with the launcher, service-auth section 9) may have no
  hosted account server at all. Some services only work hosted: Collab needs a
  public address that others can join.
- A user whose account server has no agreement with any other host would
  otherwise be locked into their provider's agreements.

Key users (service-auth section 5) can already use a service with an unlinked
key, but only where the service accepts key users and only within key-user
limits. A member gets the standing of a user vouched for by a trusted issuer.

The host does not need to know who the person is. It needs only to know that
it is talking to the same requester each time. If it approves, it gives that
requester a credential of its own, much as OAuth does.

### 1.1 Relationship to other specifications

- **Service authentication.** Requesters authenticate with credentials that
  specification already defines: signed requests (service-auth section 7) and
  service tokens (service-auth section 6). Members then use the host's
  services through the ordinary token exchange (service-auth section 6.1).
  Services themselves change nothing.
- **Host agreements.** A host publishes its individual access policy in its
  host document (host agreements §5.3.1). An agreement and an individual
  approval are independent: either may exist without the other.
- **Groups, and evidence in general.** A requester may support a request with
  *evidence*, and a host may approve requests carrying evidence it trusts
  automatically (section 10). Membership in a group (groups.md) is one example
  of an evidence-based request, and the first this specification defines
  (section 10.2). It is not the only kind intended: later versions of this
  specification may define other evidence types, and hosts may define and
  accept evidence types of their own (section 10.1). Host membership and group
  authorization stay separate (section 11).
- **Related standards.** The asynchronous request, approval and session flow
  follows the same general pattern as the Grant Negotiation and Authorization
  Protocol (GNAP, RFC 9635), where a client asks, waits while a person
  decides, and then continues to obtain access. Admitting a previously unknown
  party on request is also comparable to OAuth dynamic client registration
  (RFC 7591), although what is admitted here is a user, not a client. Unlike
  either, the requester is identified only by a DID, proved with an
  asymmetric signature on each request (RFC 9421, service-auth section 7) or
  with a service token from their own issuer (section 5), and the host issues
  no credential of its own until it approves.

## 2. Principles

This specification is read subject to the principles in
[service-authentication.md](service-authentication.md) (section 2) and
[CList first principles](ai/first-principles.md), including the non-negotiable
local-consent rule, with these corollaries. The last column names the
principles each one follows from: *FP* for CList first principles, *S* for
the service authentication principles (service-auth section 2), *G* for the
groups principles (groups.md §2).

| # | Principle | Rule | Follows from |
|---|---|---|---|
| IA1 | Enablement, not limit | A host agreement enables a service provider (host) to let another host's users in automatically. It never, of itself, limits who may ask. | FP Permissionless participation; FP Prevent accumulated power; S1 |
| IA2 | Anyone may ask anyone | Any individual may ask any host, and any host's administrator may approve any individual. Approving an individual creates no host agreement and gives nothing to anyone else at the requester's account server. | FP No single point of failure/control; FP Independent services; S4 |
| IA3 | The administrator decides | Approval is an affirmative act of the host's administrator, one request at a time or in advance through a policy they set. An administrator is not obliged to accept any request, or all of them. | FP Independent services; FP Governance by consent |
| IA4 | Silence is not consent | Approval must be explicit. It is never implied by a request or by silence. | Local-consent rule; FP Privacy |
| IA5 | Continuity, not identity | The host needs proof that it is talking to the same requester each time, not who the requester is. The requester chooses which identity to present. By default the requester is unlinkable: they present an identity used with that host alone, and the host's services learn nothing of their own key or account server. Any identity that links them to other hosts or services is presented only by the user's informed choice. | FP Personal identity; FP Privacy; local-consent rule; S10; S11; G3 |
| IA6 | Whole-host approval | In this version, an approval covers all of a host's services, as an agreement does. This does not preclude later versions of this specification, or a host's own policy, from defining access to particular services. | A scope choice matching host agreements; consistent with S4, since each service still receives its own token |
| IA7 | Bounded requests | Hosts may limit requests: for example by pending requests per requester and in total, by request rate, by new requester identities per period, and by message length and request expiry (section 6.1). Limits protect the host's resources; they are not a test of who may ask. | FP Distributed sustainability; FP Permissionless participation |
| IA8 | Same footing | A member account is an ordinary account of the host. Being admitted by individual approval, rather than by registration or a host agreement, is not in itself a reason for a service to treat it differently. | FP Independent services; S2; S5 |
| IA9 | The user asks | Asking a host for access is the user's own act. The user decides whom to ask, and a request is sent only when they choose to ask, never automatically on their behalf. | Local-consent rule; FP Responsiveness; FP Memory; S7 |
| IA10 | Free to leave | A requester may withdraw a request or end a membership at any time, without the host's approval. Leaving costs them only that host's access. | FP Portability; S9; G2 |
| IA11 | Approval lasts only as long as its grounds | An administrator may end a membership at any time. A membership approved on the strength of evidence ends when that evidence is revoked. | FP Governance by consent; local-consent rule (revocable authorization) |
| IA12 | Open-ended evidence | Each host decides which kinds of evidence it accepts. New kinds may be defined by this specification or by hosts themselves, without central approval, and kinds a party does not know are ignored. | FP Diversity/expressivity; FP Permissionless participation; FP Independent services; S5 |

## 3. Terms

- **Host**: a KVStore (its *issuer*, service-auth section 3) together with the
  services that trust it as their home issuer (host agreements §5.3).
- **Host document**: the host's published description of itself and its
  services (host agreements §5.3.1).
- **Home issuer**: the issuer a service trusts for its own users
  (host agreements §5.3.4).
- **Administrator**: whoever has administrator access to the host's KVStore.
- **Requester**: a person asking a host for access.
- **Requester identity**: the DID the requester authenticates as when asking
  and, if approved, when using their access (section 5).
- **Access request**: a requester's stored request to a host (section 6.1).
- **Member**: a requester whose request was approved.
- **Member account**: the account the host's issuer creates for a member
  (section 7).
- **Evidence**: supporting information a requester sends with a request
  (section 10).
- **Attestor**: the party whose signed statement an item of evidence rests on;
  for group membership, the group (section 10.2).

## 4. The host's policy

The host states its policy in its host document entry (host agreements
§5.3.1):

```json
"individualAccess": {
  "requestEndpoint": "https://kvstore.example.org/access/requests",
  "sessionEndpoint": "https://kvstore.example.org/access/session",
  "accepting": true,
  "credentials": ["signed-request", "service-token"],
  "limits": {
    "messageMaxLength": 500,
    "requestExpiryDays": 30,
    "memberInactivityDays": null,
    "maxPendingRequests": 100,
    "manifestGraceDays": 7,
    "manifestEndDays": 30
  },
  "evidence": [
    {
      "type": "group-membership",
      "group": "did:key:z6MkGroup...",
      "name": "Tuesday workshop",
      "autoAccept": true
    }
  ]
}
```

- `requestEndpoint` and `sessionEndpoint` MUST have the issuer's origin.
- `accepting`: `false` means the host is not taking individual requests now.
  CList does not offer to send one.
- `credentials`: which credentials a requester may use (section 5).
- `limits`: the administrator's current settings, published so CList can
  show the user what to expect. All are optional; the defaults are a
  500-character message, requests that expire after 30 days, no
  inactivity expiry (`null`), at most 100 pending requests in total
  (`maxPendingRequests`), and, for memberships approved automatically
  through a group, suspension after 7 days and ending after 30 days without
  a successful check of the group's manifest (`manifestGraceDays`,
  `manifestEndDays`, section 10.2). A host that applies other limits
  (section 6.1) SHOULD make them known to requesters, for example on its own
  web pages, so that no limit is hidden.
- `evidence`: the kinds of supporting information the host accepts with a
  request (section 10). Each entry is an object with a `type`; other members
  depend on the type. An empty or missing list means the host accepts no
  evidence and ignores any sent. An entry with a `type` CList does not know
  is ignored.
- A host without `individualAccess` takes no individual requests.
- The administrator sets all of these in the KVStore's admin settings. None
  is a protocol constant.

## 5. Who the requester is

The requester authenticates to the host's issuer with a credential the service
authentication specification already defines. The requester identity is the
DID that credential gives (service-auth section 4.2):

- **Signed request** (service-auth section 7) with a key of the requester's
  choosing. CList's default is the service key for the host's issuer origin
  (service-auth section 4.3), so the host sees a `did:key` unrelated to any
  other service. A solo desktop user needs nothing else. The host cannot tell
  who they are, only that each request comes from the same key.
- **Service token** (service-auth section 6) from the requester's own issuer,
  with `aud` set to the host's issuer origin. The host sees the requester's
  `did:web` identity, vouched for by that issuer, which an administrator may
  find reason enough to approve. The host validates it as a service would
  (service-auth section 6.4), with issuer trust `open` for these routes only,
  under service-auth section 8's network rules. A linked key (service-auth
  section 7.5) does the same with a signed request.

The requester chooses which identity to present (IA5). Every later request to
the host for this access uses the same identity. A request carrying group
evidence has a further rule (section 10.2).

## 6. Routes

CList takes both endpoints from the host document and never assumes a path.
The recommended paths are used here. Every route is authenticated as in
section 5. Status codes and headers have their meanings in HTTP Semantics
(RFC 9110), HTTP Caching (RFC 9111, for `Cache-Control`) and RFC 6585 (for
`429 Too Many Requests`).

**Errors.** Every error response has a JSON body of this form, the same form
KVStore already uses on its token and host-agreement routes (after RFC 6749
section 5.2):

```
{"error": "invalid_evidence",
 "error_description": "evidence item 2 has no type"}
```

- `error` is REQUIRED and is one of the codes this section names
  (`invalid_request`, `invalid_evidence`, `invalid_credential`,
  `not_accepting`, `not_member`, `suspended`, `rate_limited`). A host MUST
  NOT invent other codes for these routes; CList treats an unknown code as
  `invalid_request`.
- `error_description` is OPTIONAL human-readable text. CList treats it as
  untrusted text and MAY show it, but bases its behaviour on `error` alone.

**Timestamps.** Every timestamp these routes return is an RFC 3339 date-time
in UTC with the `Z` suffix, such as `"2027-01-31T10:00:00Z"`, as in groups.md.

### 6.1 Asking

```
POST /access/requests
Content-Type: application/json

{"message": "I teach at Example College and would like to use Collab.",
 "evidence": [{"type": "group-membership", "group": "did:key:z6MkGroup...",
               "proofBundle": {"...": "..."}}]}
```

- `message` is optional plain text, at most `messageMaxLength` characters
  (500 by default), shown to the administrator as untrusted text.
- `evidence` is an optional array of objects, each with a string `type`
  (section 10.1). At most 5 items, each at most 8 KiB. The host ignores items
  whose `type` it does not accept. It rejects the request with `400`
  (`invalid_evidence`) if the array or an item is malformed: not an object,
  no string `type`, over the limits, or missing a member its type requires.
  Evidence that is well formed but does not verify (a bad signature, a
  revoked or mismatched proof) does not fail the request: the host treats the
  item as absent and MAY show the administrator that it failed.
- The host MAY apply limits (IA7), such as: at most one pending request per
  requester identity; a cap on pending requests in total
  (`maxPendingRequests`, section 4); a rate limit per client address; and a
  limit on new requester identities per period. A new request from a
  requester with one pending replaces its message but keeps its expiry.
  Limits apply to every requester alike: a host MUST NOT use them to screen
  out particular requesters, account servers or kinds of identity (IA7). A
  host that will not consider requests from someone declines them
  (section 8); a host that takes no requests sets `accepting` to false.
- Responses:
  - `202 Accepted`, `{"status": "pending", "expires": "<timestamp>"}`, for
    a stored or replaced request, and for a request the host ignores after
    declining. The cases look the same. The host MAY add a `Retry-After`
    header, in seconds, advising how long CList should wait before checking
    the request (section 6.2);
  - `200 OK`, `{"status": "approved"}`, if the requester is already a member
    or was just accepted automatically (section 10.2);
  - `400` (`invalid_request` or `invalid_evidence`), `401`
    (`invalid_credential`);
  - `403` (`not_accepting`) if `accepting` is false;
  - `429 Too Many Requests` (`rate_limited`) with `Retry-After`.
- A pending request expires after `requestExpiryDays` (30 by default).
  `expires` is when it does.

### 6.2 Checking

`GET /access/requests` returns `{"status": "pending", "expires":
"<timestamp>"}`, `{"status": "approved"}`, `{"status": "suspended"}` or
`{"status": "none"}`. A declined request reads as pending, with its original
expiry, until it expires. `suspended` means a membership approved
automatically through a group is paused because the host cannot currently
check the group's manifest (section 10.2).

CList checks only when the user opens the account or asks, and never more
often than a `Retry-After` the host gave on the last `202` or `429`
response. It does not poll in the background.

### 6.3 Using

`POST /access/session` returns a session token for the requester's member
account in the issuer's login response format, with `Cache-Control:
no-store`; or `403` with the error body `{"error": "not_member"}`, or
`{"error": "suspended"}` while the membership is suspended. From
there, everything is ordinary: CList exchanges the session token for service
tokens (service-auth section 6.1), and the host's services accept them
because they trust their home issuer (host agreements §5.3.4).

### 6.4 Leaving

`DELETE /access/requests` withdraws a pending request or ends membership. A
requester can always do this, and may then ask again with a different
identity.

## 7. Member accounts

- The issuer creates the member account when the request is approved. It is
  bound to the requester identity. The only way in is `sessionEndpoint`, with
  that identity: it has no password.
- Its username is chosen by the issuer, is not derived in any reversible way
  from the requester identity, and is unique at the issuer. So services see
  an ordinary `did:web:<issuer host>:users:<username>` identity (service-auth
  section 4.2) and learn nothing about the requester's own key or account
  server.
- A member account can obtain session and service tokens. It has no credential
  storage, is never an administrator, and does not appear in the issuer's
  `accepts` or `acceptedBy`.
- Approval is of a requester, not of their account server. It adds no issuer
  to `accepts`, and no other user of the requester's account server gains
  anything (IA2).
- Membership does not expire while it is used. If `memberInactivityDays` is
  set, the host MAY end a membership whose `sessionEndpoint` has not been used
  for that many days; days spent suspended (section 10.2) do not count.
  Because a member account has no password or recovery address, this clears
  accounts whose keys were lost with a device. A returning requester simply
  asks again.
- This is access to a host's services, not a CList identity. The requester's
  identity stays their own (service-auth principle 9), and leaving a host
  costs them only that host's access.

## 8. Approving, declining and removing

- An administrator approves, either one request at a time or in advance,
  through an `autoAccept` evidence entry they set (section 10.2). Approval is
  never implied by a request or by silence (IA3, IA4).
- The administrator sees the requester identity, whether it is a `did:key` or
  a `did:web` and which issuer vouches for it, the message, any evidence and
  whether it verified, and when the request expires.
- Declining removes the pending request. The requester is not told (section
  6.1). The host MAY ignore new requests from a declined identity for a
  period it chooses.
- The administrator MAY remove a member at any time. The issuer then refuses
  `sessionEndpoint` for that identity and invalidates the member's session
  tokens. Service tokens already issued expire within 10 minutes.

## 9. CList obligations

### 9.1 When to offer

CList offers to request access when a service the user has added, or is
adding, does not accept them automatically: its description has `issuerTrust`
`allowlist` without the user's issuer, or the user has no issuer and the
service refuses key users.

### 9.2 Before sending

The service's `homeIssuer` (section 12) comes from a remote document, so CList
treats it as untrusted (service-auth principle 7). Before it sends anything
there, CList:

1. fetches that issuer's host document and requires the service's origin in
   its `services`. Otherwise it offers no request;
2. requires `individualAccess` with `accepting` true;
3. shows the user the host's full origin and its `name` (untrusted text),
   that approval would cover all of its services (IA6), and which identity
   will be presented: by default a key for that host alone, which reveals
   nothing else; or, if the user chooses, their identity at their own account
   server; or, to send group evidence, their group identity (section 9.3);
4. sends the request only after the user confirms. The confirmation is the
   local action that brings the host into configuration.

If the host accepts group-membership evidence for a group the user belongs
to, CList may offer to include the membership proof (section 10.2).

**Checking evidence before sending.** The host's response does not say what
it made of the evidence (section 6.1), so CList checks it first and tells the
user before they confirm:

- an item whose `type` the host's `evidence` policy does not list will be
  ignored, and CList says so and offers to leave it out;
- for group membership, CList verifies its own proof bundle as the host would
  (groups.md §6.2), including fetching the group's manifest for revocations.
  If the proof fails, or the manifest cannot be fetched, CList says so; the
  user may still send the request, which the administrator can then decide
  by hand.

The host's responses stay silent about evidence on purpose: listing results
would let a requester tell a declined request, which the host ignores, from a
pending one.

**Identity linkability warning.** When the user applies with a `Group`
account's `memberDid` (`did:key` or `did:web`) rather than a key for that host
alone, the confirmation MUST say explicitly that any host accepting that
identity can correlate their activity under that group identity, and name the
group.

### 9.3 Signing as the group identity

A request carrying group evidence is signed with the member identity's private
key: `memberPrivateKey` from the `Group` account record for a shared
`did:key`, or `_did_identity_key` for a `did:web` (groups.md §5.3). CList:

- uses that key only inside the local client, through the same signer it uses
  for the group itself. The key is never sent anywhere, never shown in a form,
  and never exported into any request body;
- signs with it only for a host the user has just confirmed, and only the
  routes of section 6 (asking, checking, using, leaving);
- signs only RFC 9421 requests (service-auth section 7) with it, whose
  signature base (`tag="clist-v1"`, covered components) cannot be mistaken
  for the RFC 8785 acceptance or manifest signatures groups.md defines
  (groups.md §5.3, "Signature formats for `memberDid`"). A host can therefore
  never turn an access-request signature into a group acceptance, or the
  reverse;
- records, with the pending request or membership, which `Group` record's key
  it used (in that record's `hostMemberships`, groups.md §5.3), so later
  session requests use the same key and leaving the group can find these
  memberships (section 10.2).

### 9.4 Pending and approved requests

- CList records the pending request with the account, so it can check the
  status later and the user can withdraw it. It never sends a request again
  without the user's action.
- CList shows a pending request as "waiting for the host's approval", with
  the date it expires, never as a network error or a retry. It takes that
  date from the host's `expires` timestamp (section 6) and shows it in the
  user's local time. The user can withdraw it and ask again with a different
  identity, for example if they sent an anonymous key when they meant to
  send their account identity.
- Once approved, CList uses `sessionEndpoint` to obtain the member account's
  session, and service tokens from it, for that host's services.
- CList shows a suspended membership as paused because the host cannot
  currently confirm the user's group membership, not as removal or an error.
  It checks again only as section 6.2 allows.
- CList keeps the member account's session token, and the service tokens
  made from it, as it keeps any other session and service token: per tab,
  never shared between tabs, and renewed as service-auth section 10.3
  describes (service-auth principle 6). It never stores them with the
  account's saved settings.

## 10. Evidence

### 10.1 Evidence items

Evidence is supporting information a requester sends with a request. Every
evidence item is a JSON object with a string `type`. Other members depend on
the type. A host that does not accept a type ignores the item. This lets later
versions add types without breaking earlier hosts or clients. Limits and
malformed items are covered in section 6.1.

Each kind of evidence has three parts:

1. **the attestor**, whose signed statement the evidence rests on;
2. **the evidence** the requester provides; and
3. **the requester's signed identity**, which the evidence must name, so a
   copied item is useless to anyone else.

**Host-defined types.** Hosts MAY define and accept evidence types of their
own, beyond those this specification defines. A host-defined type MUST follow
the same three-part pattern. Its `type` MUST be an absolute `https` URL under
an origin the host controls (for example
`"https://kvstore.example.org/evidence/staff-badge"`), so two hosts cannot
choose the same name for different things. Short names without a scheme, such
as `group-membership`, are reserved for types defined by this specification.
The host describes its own types in its `evidence` policy entries (section 4),
and CList ignores any it does not know.

**Related standards.** URL-named evidence types and evidence bound to the
requester's signed identity serve the same purposes as credential types and
holder binding in W3C Verifiable Credentials Data Model 2.0 and Verifiable
Presentations, and as presentation requests in OpenID for Verifiable
Presentations (OID4VP, OpenID Foundation). This specification does not adopt
those formats: they rely on JSON-LD processing and RDF canonicalization
(RDFC-1.0), and on JSONPath (RFC 9535) queries in Presentation Exchange,
which CList would need extra libraries to support in the browser. Evidence
items here are plain JSON, signed with the formats CList already uses.

### 10.2 Group membership

Group membership ([Groups specification](groups.md)) is the first evidence
type, and the pattern for later ones:

1. **The attestor** is the group: its Group DID and the signed group manifest
   (groups.md §4). No attestor server is involved.
2. **The evidence** is the member's **membership proof bundle** (groups.md
   §5.3): the delegation chain from the Group DID to the member, and the
   member's signed acceptance. The requester already holds it in their
   `Group` account record.
3. **The requester's signed identity:** the request is signed as the group
   member identity (`memberDid`), so the host knows the same person is asking
   each time. The bundle counts only if it names that identity.

**The host's policy.** Each `group-membership` entry in `evidence` (section 4)
names one group the host recognises:

- `group`: the Group DID. REQUIRED.
- `name`: a display name, shown to users as untrusted text. Optional.
- `autoAccept`: if `true`, a request with a valid proof for this group is
  approved at once, without the administrator. If `false` or missing, the
  proof is shown to the administrator as support for the request.

The host's list is its whole trust in groups: a host accepts proofs only for
the groups it lists. Listing one is the administrator's decision, like an
agreement, and is the "approve in advance" of section 8.

**In a request** the item is:

```json
{"type": "group-membership",
 "group": "did:key:z6MkGroup...",
 "proofBundle": {"...": "..."}}
```

**The requester identity** for a request carrying group evidence MUST be the
member identity the bundle names: the group's shared `did:key`, or the
requester's `did:web` if they joined the group with it (groups.md §5.3). A key
made for one service (service-auth section 4.3) cannot be used, because
groups.md does not allow it as a member identity. The request is
authenticated as section 5 describes, with that identity, and signed as
section 9.3 describes. The resulting member account (section 7) is bound to
that identity.

This means the host learns the person's group identity, and can recognise
them at any other host where they use it. Showing membership requires this.
CList says so before sending (section 9.2).

**Checking the proof.** The host runs groups.md §6.2 with
`authenticatedMemberDid` set to the identity that authenticated this request,
after confirming that the item's `group` is in its own list. It fetches the
group manifest under groups.md §6.1. For issuer trust (groups.md §6.2 step 2)
the host applies the rules of these routes (section 5), not a service's
allowlist.

A proof that fails any step is treated as absent (section 6.1). If one passes
and its entry has `autoAccept` true, the host approves the request at once
(responding `200`, `{"status": "approved"}`) and records the Group DID and the
acceptance's `acceptanceCid` with the membership.

**Re-checking automatic approvals.** A membership approved automatically
through a group lasts only as long as the group membership behind it. The
host re-fetches the group manifest (groups.md §6.1) at least daily for each
group it has auto-approved members through, and ends any such membership
whose `acceptanceCid`, or a token in its recorded proof chain, appears in the
manifest's `revocations`. Ending it works as removal does (section 8).
Memberships an administrator approved by hand are not re-checked: the
administrator's decision stands until they remove the member.

**When the manifest cannot be checked.** The host keeps trying at least daily.
If the manifest has not been fetched and verified for `manifestGraceDays`
(7 by default), the host **suspends** each membership approved automatically
through that group: `POST /access/session` returns `403` (`suspended`) and
`GET /access/requests` returns `{"status": "suspended"}`, but the membership
is kept. Service tokens already issued expire within 10 minutes. When the
manifest next fetches and verifies, the host restores every suspended
membership not found in its `revocations`, and ends those that are. If
`manifestEndDays` (30 by default) pass without a successful check, the host
ends the suspended memberships as removal does (section 8). Suspension stops
access when the host cannot be sure (failing closed), while an outage alone
does not cost members their membership.

**Leaving the group.** Under groups.md §5.4, leaving a group deletes its
`Group` account record, and with a shared `did:key` that deletes the key. A
host membership bound to that key then can no longer be used. Before deleting
a `Group` record, CList lists the host memberships bound to its identity (the
record's `hostMemberships` field, groups.md §5.3) and offers to leave them
(section 6.4). If the user goes ahead without doing so, the orphaned member
accounts remain until the administrator removes them or inactivity expiry
(section 7) ends them.

## 11. Host membership and group authorization

- **Separate identities, separate scopes.** Host membership
  (`did:web:<host>:users:<id>`, section 7) governs general account access on
  a host. Group resource authorization (groups.md §7) applies strictly to
  requests authenticated as the group's `memberDid`. The two do not combine
  on one request: a service token for the member account does not satisfy a
  group ACL. Group evidence only gets a person a host membership; it does not
  link the member account to `memberDid` at the host's services.
- **Service key-user policy.** A `did:key` `memberDid` is a key user at every
  service, so a service configured to reject key users cannot grant group ACL
  access to members who joined with a dedicated `did:key`, whether or not
  they are host members. A private key-binding extension that would close
  this gap is recorded in groups.md §8 and is not part of this specification.

## 12. Changes to other documents

- **Service description (service-auth section 5.1 and
  `clist-service.schema.json`):** add an optional `homeIssuer`, the canonical
  origin of the service's home issuer (host agreements §3). It lets CList find
  where to ask. This reverses the host agreements proposal's note that the
  home issuer "is not a published field". It is a hint: CList confirms it
  against the host's own `services` (section 9.2). *Pending: the service
  authentication specification and its schema are not edited by this
  draft.*
- **Host agreements §5.3.5, last bullet:** "CList tells the user that this
  service doesn't accept their account" becomes "CList tells the user that
  this service doesn't accept their account automatically, and offers to
  request access (individual-access.md section 9)". *Pending.*
- **Host agreements §5.3.1:** the host document entry gains an optional
  `individualAccess` object (section 4). *Pending.*
- **groups.md §6.2, step 2:** issuer trust is "trusted under the rules of the
  route being used", so a host can check group evidence from a requester
  whose issuer it does not otherwise trust (section 10.2). *Made 2027-01-01.*
- **groups.md §5.4, step 2:** a cross-reference warning that deleting the
  `Group` record orphans host memberships bound to its `memberDid` unless
  CList offers to withdraw first (section 10.2). *Made 2027-01-01.*
- **groups.md §3, §5.3, §7 and §8:** the `memberDid` correlation note, the
  `hostMemberships` field, the `memberDid` signature formats, the separate
  identities and key-user policy (section 11), and the deferred key-binding
  extension. *Made 2027-01-01.*

## 13. Open questions

- Not in this version: whether a membership can follow the requester when
  they migrate to a new identity (service-auth section 7.4). As written, a
  requester who migrates must ask again with the new identity, which costs
  them their access (first principles, Portability). If a later version adds
  this, it should reuse the migration record of service-auth section 7.4,
  which both identities authorize: the old identity's signature shows it
  authorizes the transfer, and the new identity's signature (or service
  token) shows it consents to receive it. The host would move only
  memberships the administrator approved by hand, or automatic memberships
  whose evidence still names and verifies for the new identity
  (section 10.2); anything else needs a new request. A migration record
  tells the host that the two identities belong to the same person, so CList
  would say so before the user confirms (IA5). Until then the cost is small:
  an automatic member asks again and is approved at once, and a member
  approved by hand can ask again with a message naming the old identity.
  Revisit when KVStore implements service-auth section 7.4 migration, since
  the same code would serve both.
- Later, not in this version: invitations, which should reuse the
  `group/join` capability tokens of groups.md §5.1 and §5.2 rather than a new
  format; and automatic decisions on other grounds, for example geography,
  as further evidence types (section 10.1).
- Later, not in this version: per-service access, where an approval (or a
  host's policy) covers only some of a host's services rather than all of
  them (IA6). This would need the request, the host's policy and the member
  account to name the services covered, and CList to say which ones before
  the user confirms (section 9.2).

## Appendix A. Decision record

Decisions taken by the user on 2027-01-01, in the order made.

**Scope.**
- A host agreement is an enablement: it lets another host's users in
  automatically. It is never a limit on who may ask.
- Any individual may ask any host for access, and any host's administrator may
  approve any individual. Approving an individual does not create a host
  agreement.
- The request goes to the host's KVStore as an API route, not to a person. Its
  administrator is whoever has admin access to that KVStore.
- The host need not know who the person is. It needs a credential that shows
  it is talking to the same requester each time. If approved, it gives that
  requester a credential of its own, as OAuth does.
- An approval covers all of the host's services, as an agreement does.
- Requests are limited.
- Later, not in this version: invitations, and automatic decisions on other
  grounds, for example geography.

**Open questions, answered.**
- Declines are silent: a declined request looks pending until it expires.
  CList must make clear that the request is waiting for the host, and let the
  user withdraw it and ask again with a different identity.
- Membership does not expire while it is used. The administrator can always
  remove a member. A host MAY also end memberships that go unused for a
  period it chooses (for example a year).
- The numbers (500 characters, 30 days, 100 pending) are defaults that the
  administrator can change, not protocol constants.
- Group membership is the first kind of evidence, and can be used to accept
  requests automatically. It is the test case for other grounds. It has three
  parts: the attestor (for example a group) that confirms the requester is a
  member; the evidence the requester provides; and the requester's own signed
  identity.
- Evidence items are objects with a `type`, so later types can be added
  without breaking parsers. Unknown types are ignored; malformed items are
  rejected.

**Groups (after reading `groups.md`).**
- Group evidence is the member's proof bundle from `groups.md`; there is no
  attestor server.
- To show membership, the requester presents their group identity and signs
  the request with it, so the host knows it is the same person each time.
  CList warns that this identity can be correlated across hosts.
- Leaving a group must not silently strand host memberships; `groups.md`
  §5.4 cross-references this.
- Automatic approvals are re-checked against the group's revocations;
  approvals made by hand are not.
- Host membership and group authorization use separate identities and
  scopes; services that reject key users cannot serve group resources to
  `did:key` members (key binding deferred, `groups.md` §8). Invitations will
  reuse `groups.md` capability tokens.

**After the principles review.**
- An unreachable group manifest suspends automatic memberships after a grace
  period and ends them after a longer one; both periods are published in
  `limits`.
- The host's responses stay silent about evidence, so a declined request
  stays indistinguishable from a pending one. CList checks evidence before
  sending and tells the user instead.
- Moving a membership to a new identity is left out of this version, to be
  revisited with service-auth section 7.4 migration; invitations and
  per-service access remain later work.

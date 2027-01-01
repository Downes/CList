# Draft: Individual access requests

**Status:** proposal, 2027-01-01. Not part of the
[service authentication specification](service-authentication.md) (v1.0
draft), which is unchanged, nor of the [host agreements draft](host-agreements.md).
If approved, it would be merged into the spec in a later version. Section
numbers below are the ones it would take there; references to other sections
are to the spec or to the host agreements draft (5.3).

Decisions so far (user, 2027-01-01):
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

Decisions on the open questions (user, 2027-01-01):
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

Decisions on groups (user, 2027-01-01, after reading `groups.md`):
- Group evidence is the member's proof bundle from `groups.md`; there is no
  attestor server.
- To show membership, the requester presents their group identity and signs
  the request with it, so the host knows it is the same person each time.
  CList warns that this identity can be correlated across hosts.
- Leaving a group must not silently strand host memberships; `groups.md`
  §5.4 now cross-references this.
- Automatic approvals are re-checked against the group's revocations;
  approvals made by hand are not.
- Host membership and group authorization use separate identities and
  scopes; services that reject key users cannot serve group resources to
  `did:key` members (key binding deferred, `groups.md` §8). Invitations will
  reuse `groups.md` capability tokens.

## Why this is needed

Host agreements spare administrators from approving people one at a time, but
they cannot be the only way in:
- A desktop user (CList with the launcher, section 9) may have no hosted
  account server at all. Some services only work hosted: Collab needs a public
  address that others can join.
- A user whose account server has no agreement with a host would otherwise be
  locked into their provider's agreements.

Key users (section 5) can already use a service with an unlinked key, but only
where the service accepts key users and only within key-user limits. An
approved individual gets the standing of a user vouched for by a trusted
issuer.

## Changes this draft would make elsewhere

- **Service description (section 5.1 and `clist-service.schema.json`):** add an
  optional `homeIssuer`, the canonical origin of the service's home issuer
  (host agreements draft, §3). It lets CList find where to ask. This reverses
  the host agreements draft's note that the home issuer "is not a published
  field". It is a hint: CList confirms it against the host's own `services`
  (section 5.4.4).
- **Host agreements draft, §5.3.5, last bullet:** "CList tells the user that
  this service doesn't accept their account" becomes "CList tells the user that
  this service doesn't accept their account automatically, and offers to
  request access (section 5.4)".
- **Host agreements draft, §5.3.1:** the host document entry gains an optional
  `individualAccess` object (section 5.4.1).
- **Groups specification (`groups.md` §6.2, step 2):** issuer trust should be
  "trusted under the rules of the route being used", so a host can check
  group evidence from a requester whose issuer it does not otherwise trust
  (section 5.4.7). Made 2027-01-01 at the user's request.
- **Groups specification (`groups.md` §5.4, step 2):** a cross-reference
  warning that deleting the `Group` record orphans host memberships bound to
  its `memberDid` unless CList offers to withdraw first (section 5.4.7).
  Added 2027-01-01 at the user's request.

## Open questions

- How often a host re-checks group manifests (section 5.4.7 says at least
  daily), and how long a manifest may be unreachable before automatic
  memberships end.

### 5.4 Individual access

*Draft, 2027-01-01.*

A person can ask a host (section 5.3) to let them use its services. The host's
administrator decides. An approved person is a **member** of that host: the
host's issuer gives them a **member account**, and its services accept them as
they accept the host's own users. Nothing changes at the services themselves.

Approval is of a requester, not of their account server. It adds no issuer to
`accepts`, and no other user of the requester's account server gains anything.

#### 5.4.1 The host's policy

The host states its policy in its host document entry (§5.3.1):

```json
"individualAccess": {
  "requestEndpoint": "https://kvstore.example.org/access/requests",
  "sessionEndpoint": "https://kvstore.example.org/access/session",
  "accepting": true,
  "credentials": ["signed-request", "service-token"],
  "limits": {
    "messageMaxLength": 500,
    "requestExpiryDays": 30,
    "memberInactivityDays": null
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
- `credentials`: which credentials a requester may use (section 5.4.2).
- `limits`: the administrator's current settings, published so CList can
  show the user what to expect. All are optional; the defaults are a
  500-character message, requests that expire after 30 days, and no
  inactivity expiry (`null`). The total cap on pending requests is not
  published.
- `evidence`: the kinds of supporting information the host accepts with a
  request (section 5.4.7). Each entry is an object with a `type`; other
  members depend on the type. An empty or missing list means the host accepts
  no evidence and ignores any sent. An entry with a `type` CList does not know
  is ignored.
- A host without `individualAccess` takes no individual requests.
- The administrator sets all of these in the KVStore's admin settings.

#### 5.4.2 Who the requester is

The requester authenticates to the host's issuer with a credential this
specification already defines. The **requester identity** is the DID that
credential gives (section 4.2):
- **signed request** (section 7) with a key of the requester's choosing.
  CList's default is the service key for the host's issuer origin (section
  4.3), so the host sees a `did:key` unrelated to any other service. A solo
  desktop user needs nothing else. The host cannot tell who they are, only that
  each request comes from the same key;
- **service token** (section 6) from the requester's own issuer, with `aud`
  set to the host's issuer origin. The host sees the requester's `did:web`
  identity, vouched for by that issuer, which an administrator may find
  reason enough to approve. The host validates it as a service would (section
  6.4) with issuer trust `open` for this route only, under section 8's network
  rules. A linked key (section 7.5) does the same with a signed request.

The requester chooses which identity to present (principle 11). Every later
request to the host for this access uses the same identity.

#### 5.4.3 The routes

CList takes both endpoints from the host document and never assumes a path.
The recommended paths are used here.

**Asking.**

```
POST /access/requests
Content-Type: application/json

{"message": "I teach at Example College and would like to use Collab.",
 "evidence": [{"type": "group-membership", "group": "did:key:z6MkGroup...",
               "proofBundle": {"...": "..."}}]}
```

- Authenticated as in section 5.4.2.
- `message` is optional plain text, at most `messageMaxLength` characters
  (500 by default), shown to the administrator as untrusted text.
- `evidence` is an optional array of objects, each with a string `type`
  (section 5.4.7). At most 5 items, each at most 8 KiB. The host ignores
  items whose `type` it does not accept. It rejects the request with `400`
  (`invalid_evidence`) if the array or an item is malformed: not an object,
  no string `type`, over the limits, or missing a member its type requires.
  Evidence that is well formed but does not verify (a bad signature, an
  revoked or mismatched proof) does not fail the request: the host
  treats the item as absent and MAY show the administrator that it failed.
- The host applies limits: at most one pending request per requester identity;
  a cap on pending requests in total (100 suggested, set by the
  administrator); a rate limit per client
  address; and a limit on new requester identities per period, because anyone
  can make unlimited keys (section 5). A new request from a requester with one
  pending replaces its message but keeps its expiry.
- Responses:
  - `202 Accepted`, `{"status": "pending"}`, for a stored or replaced request,
    and for a request the host ignores after declining. The cases look the
    same;
  - `200 OK`, `{"status": "approved"}`, if the requester is already a member
    or was just accepted automatically (section 5.4.7);
  - `400` (`invalid_request` or `invalid_evidence`), `401`
    (`invalid_credential`);
  - `403` (`not_accepting`) if `accepting` is false;
  - `429` with `Retry-After`.
- A pending request expires after `requestExpiryDays` (30 by default).

**Checking.** `GET /access/requests` with the same authentication returns
`{"status": "pending"}`, `{"status": "approved"}` or `{"status": "none"}`. A
declined request reads as pending until it expires.

**Using.** `POST /access/session`, authenticated as in section 5.4.2, returns
a session token for the requester's member account in the issuer's login
response format, with `Cache-Control: no-store`, or `403` (`not_member`).
From there, everything is ordinary: CList exchanges the session token for
service tokens (section 6.1), and the host's services accept them because
they trust their home issuer (§5.3.4).

**Leaving.** `DELETE /access/requests` withdraws a pending request or ends
membership. A requester can always do this, and may then ask again with a
different identity.

#### 5.4.4 Member accounts

- The issuer creates the member account when the administrator approves. It
  is bound to the requester identity. The only way in is `sessionEndpoint`,
  with that identity: it has no password.
- Its username is chosen by the issuer, is not derived in any reversible way
  from the requester identity, and is unique at the issuer. So services see
  an ordinary `did:web:<issuer host>:users:<username>` identity (section 4.2)
  and learn nothing about the requester's own key or account server.
- A member account can obtain session and service tokens. It has no credential
  storage, is never an administrator, and does not appear in the issuer's
  `accepts` or `acceptedBy`.
- Membership does not expire while it is used. If `memberInactivityDays` is
  set, the host MAY end a membership whose `sessionEndpoint` has not been used
  for that many days. Because a member account has no password or recovery
  address, this clears accounts whose keys were lost with a device. A
  returning requester simply asks again.
- This is access to a host's services, not a CList identity. The requester's
  identity stays their own (principle 9), and leaving a host costs them only
  that host's access.

#### 5.4.5 Approving, declining and removing

- An administrator approves, either one request at a time or in advance,
  through an `autoAccept` evidence entry they set (section 5.4.7). Approval is
  never implied by a request or by silence.
- The administrator sees the requester identity, whether it is a `did:key` or
  a `did:web` and which issuer vouches for it, the message, any evidence and
  whether it verified, and when the request expires.
- Declining removes the pending request. The requester is not told (section
  5.4.3). The host MAY ignore new requests from a declined identity for a
  period it chooses.
- The administrator MAY remove a member at any time. The issuer then refuses
  `sessionEndpoint` for that identity and invalidates the member's session
  tokens. Service tokens already issued expire within 10 minutes.

#### 5.4.6 What CList does

- CList offers to request access when a service the user has added, or is
  adding, does not accept them automatically: its description has
  `issuerTrust` `allowlist` without the user's issuer, or the user has no
  issuer and the service refuses key users.
- The service's `homeIssuer` comes from a remote document, so CList treats it
  as untrusted (principle 7). Before it sends anything there, CList:
  1. fetches that issuer's host document and requires the service's origin in
     its `services`. Otherwise it offers no request;
  2. requires `individualAccess` with `accepting` true;
  3. shows the user the host's full origin and its `name` (untrusted text),
     that approval would cover all of its services, and which identity will be
     presented: by default a key for that host alone, which reveals nothing
     else; or, if the user chooses, their identity at their own account
     server; or, to send group evidence, their group identity (below);
  4. sends the request only after the user confirms. The confirmation is the
     local action that brings the host into configuration.
- If the host accepts group-membership evidence for a group the user belongs
  to, CList may offer to include the membership proof (section 5.4.7).
- **Identity linkability warning.** When the user applies with a `Group`
  account's `memberDid` (`did:key` or `did:web`) rather than a key for that
  host alone, the confirmation MUST say explicitly that any host accepting
  that identity can correlate their activity under that group identity, and
  name the group.
- **Signing as the group identity.** The request is signed with the member
  identity's private key: `memberPrivateKey` from the `Group` account record
  for a shared `did:key`, or `_did_identity_key` for a `did:web`. CList:
  - uses that key only inside the local client, through the same signer it
    uses for the group itself. The key is never sent anywhere, never shown in
    a form, and never exported into any request body;
  - signs with it only for a host the user has just confirmed, and only the
    access routes of section 5.4.3 (asking, checking, session, leaving);
  - signs only RFC 9421 requests (section 7) with it, whose signature base
    (`tag="clist-v1"`, covered components) cannot be mistaken for the RFC 8785
    acceptance or manifest signatures groups.md defines. A host can therefore
    never turn an access-request signature into a group acceptance, or the
    reverse;
  - records, with the pending request or membership, which `Group` record's
    key it used, so later session requests use the same key and leaving the
    group can find these memberships (section 5.4.7).
- CList records the pending request with the account, so it can check the
  status later and the user can withdraw it. It never sends a request again
  without the user's action.
- CList shows a pending request as "waiting for the host's approval", with
  the date it expires, never as a network error or a retry. The user can
  withdraw it and ask again with a different identity, for example if they
  sent an anonymous key when they meant to send their account identity.
- Once approved, CList uses `sessionEndpoint` to obtain the member account's
  session, and service tokens from it, for that host's services.

#### 5.4.7 Evidence: group membership

Evidence is supporting information a requester sends with a request. Group
membership ([Groups specification](groups.md)) is the first type, and the
pattern for later ones. It has three parts:

1. **The attestor** is the group: its Group DID and the signed group manifest
   (groups.md §4). No attestor server is involved.
2. **The evidence** is the member's **membership proof bundle** (groups.md
   §5.3): the delegation chain from the Group DID to the member, and the
   member's signed acceptance. The requester already holds it in their
   `Group` account record.
3. **The requester's signed identity:** the request is signed as the group
   member identity (`memberDid`), so the host knows the same person is asking
   each time. The bundle counts only if it names that identity, so a copied
   bundle is useless to anyone else.

**Every evidence item** is a JSON object with a string `type`. Other members
depend on the type. A host that does not accept a type ignores the item. This
lets later versions add types without breaking earlier hosts or clients.

**The host's policy.** Each `group-membership` entry in `evidence` (section
5.4.1) names one group the host recognises:

- `group`: the Group DID. REQUIRED.
- `name`: a display name, shown to users as untrusted text. Optional.
- `autoAccept`: if `true`, a request with a valid proof for this group is
  approved at once, without the administrator. If `false` or missing, the
  proof is shown to the administrator as support for the request.

The host's list is its whole trust in groups: a host accepts proofs only for
the groups it lists. Listing one is the administrator's decision, like an
agreement, and is the "approve in advance" of section 5.4.5.

**In a request** the item is:

```json
{"type": "group-membership",
 "group": "did:key:z6MkGroup...",
 "proofBundle": {"...": "..."}}
```

**The requester identity** for a request carrying group evidence MUST be the
member identity the bundle names: the group's shared `did:key`, or the
requester's `did:web` if they joined the group with it (groups.md §5.3). A key
made for one service (section 4.3) cannot be used, because groups.md does not
allow it as a member identity. The request is authenticated as section 5.4.2
describes, with that identity. The resulting member account (section 5.4.4)
is bound to that identity.

This means the host learns the person's group identity, and can recognise
them at any other host where they use it. Showing membership requires this.
CList says so before sending (section 5.4.6).

**Checking the proof.** The host runs groups.md §6.2 with
`authenticatedMemberDid` set to the identity that authenticated this request,
after confirming that the item's `group` is in its own list. It fetches the
group manifest under groups.md §6.1. For issuer trust (groups.md §6.2 step 2)
the host applies the rules of this route (section 5.4.2), not a service's
allowlist.

A proof that fails any step is treated as absent (section 5.4.3). If one passes
and its entry has `autoAccept` true, the host approves the request at once
(responding `200`, `{"status": "approved"}`) and records the Group DID and the
acceptance's `acceptanceCid` with the membership.

**Re-checking automatic approvals.** A membership approved automatically
through a group lasts only as long as the group membership behind it. The
host re-fetches the group manifest (groups.md §6.1) at least daily for each
group it has auto-approved members through, and ends any such membership
whose `acceptanceCid`, or a token in its recorded proof chain, appears in the
manifest's `revocations`. Ending it works as removal does (section 5.4.5).
Memberships an administrator approved by hand are not re-checked: the
administrator's decision stands until they remove the member. If the
manifest cannot be fetched, the host keeps the membership and tries again;
it MAY end it after the manifest has been unreachable for a period it
chooses.

**Invitations, later.** When hosts gain invitations, they should reuse the
`group/join` capability tokens of groups.md §5.1 and §5.2 rather than a new
format.

**Separate identities, separate scopes.** Host membership
(`did:web:<host>:users:<id>`, this section) governs general account access on
a host. Group resource authorization (groups.md §7) applies strictly to
requests authenticated as the group's `memberDid`. The two do not combine on
one request: a service token for the member account does not satisfy a group
ACL. Group evidence only gets a person a host membership; it does not link the
member account to `memberDid` at the host's services.

**Service key-user policy.** A `did:key` `memberDid` is a key user at every
service, so a service configured to reject key users cannot grant group ACL
access to members who joined with a dedicated `did:key`, whether or not they
are host members. A private key-binding extension that would close this gap is
recorded in groups.md §8 and is not part of this draft.

**Leaving the group.** Under groups.md §5.4, leaving a group deletes its
`Group` account record, and with a shared `did:key` that deletes the key.
A host membership bound to that key then can no longer be used. Before
deleting a `Group` record, CList lists the host memberships bound to its
identity (the record's `hostMemberships` field, groups.md §5.3) and offers
to leave them (`DELETE /access/requests`). If the user goes ahead without
doing so, the orphaned member accounts remain until the administrator
removes them or inactivity expiry (section 5.4.4) ends them.

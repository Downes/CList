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
- Later, not in this version: invitations, and automatic decisions, for
  example by group membership or geography.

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

## Open questions

- Should a requester learn that they were declined, or should a declined
  request look pending until it expires, as host requests do (§5.3.2)? This
  draft chooses the latter, for consistency.
- Should an approval expire, for example after a year without use?
- The numbers: 100 pending requests, 30-day expiry, 500-character message.
- How a host states and checks evidence (invitations, group membership,
  geography). This draft reserves a place for it and defines no types.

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
  "evidence": []
}
```

- `requestEndpoint` and `sessionEndpoint` MUST have the issuer's origin.
- `accepting`: `false` means the host is not taking individual requests now.
  CList does not offer to send one.
- `credentials`: which credentials a requester may use (section 5.4.2).
- `evidence`: the kinds of supporting information the host accepts with a
  request. Reserved for later versions (invitations, group membership,
  geography). In this version it is empty, and hosts ignore any evidence sent.
- A host without `individualAccess` takes no individual requests.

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

{"message": "I teach at Example College and would like to use Collab."}
```

- Authenticated as in section 5.4.2.
- `message` is optional plain text, at most 500 characters, shown to the
  administrator as untrusted text. `evidence` is reserved (section 5.4.1).
- The host applies limits: at most one pending request per requester identity;
  a cap on pending requests in total (100 suggested); a rate limit per client
  address; and a limit on new requester identities per period, because anyone
  can make unlimited keys (section 5). A new request from a requester with one
  pending replaces its message but keeps its expiry.
- Responses:
  - `202 Accepted`, `{"status": "pending"}`, for a stored or replaced request,
    and for a request the host ignores after declining. The cases look the
    same;
  - `200 OK`, `{"status": "approved"}`, if the requester is already a member;
  - `400` (`invalid_request`), `401` (`invalid_credential`);
  - `403` (`not_accepting`) if `accepting` is false;
  - `429` with `Retry-After`.
- A pending request expires after 30 days.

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
membership. A requester can always do this.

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
- This is access to a host's services, not a CList identity. The requester's
  identity stays their own (principle 9), and leaving a host costs them only
  that host's access.

#### 5.4.5 Approving, declining and removing

- Only an administrator approves. Nothing is approved automatically in this
  version, and approval is never implied by a request or by silence.
- The administrator sees the requester identity, whether it is a `did:key` or
  a `did:web` and which issuer vouches for it, the message, and when the
  request expires.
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
     else, or, if the user chooses, their identity at their own account server;
  4. sends the request only after the user confirms. The confirmation is the
     local action that brings the host into configuration.
- CList records the pending request with the account, so it can check the
  status later and the user can withdraw it. It never sends a request again
  without the user's action.
- Once approved, CList uses `sessionEndpoint` to obtain the member account's
  session, and service tokens from it, for that host's services.

# Draft: Host agreements

**Status:** proposal, 2026-12-30. Not part of the
[service authentication specification](service-authentication.md) (v1.0
draft), which is unchanged. If approved, this would be merged into the spec in
a later version. Section numbers below are the ones it would take there;
references to other sections are to the spec.

Draft schema for the §5.3.1 entry: [clist-host-agreements.schema.json](clist-host-agreements.schema.json)
(names at most 100 characters, service types at most 50), tested by
`tests/host_agreements_schema_test.py`.

Decisions so far (user, 2026-12-30): an agreement covers all of a host's
services; approval is one-way, with a request in return offered; installers
suggest kvstore.mooc.ca, kvstore.downes.ca and kvstore.fallacies.ca.

## Changes this draft would make elsewhere in the spec

- §3 Terms, add: **Host**: an issuer together with the services that name it
  as their home issuer. Hosts accept each other's users by agreement
  (section 5.3). A service's **home issuer** is a setting in the service's
  own configuration, not a published field. Others check it through the
  service description's `issuers` (section 5.1), which lists the home issuer
  in `allowlist` mode.
- §5, `allowlist` bullet, add: "For a service with a home issuer, the list
  comes from that issuer's host agreements (section 5.3)."

## Open questions

- the vocabulary of `services[].type`: CList account type names, or a
  neutral list;
- whether the 30-day expiry and the 10-minute and 24-hour service refresh
  rules are the right numbers.

Settled 2026-12-31: `services[].type` uses CList account type names; the
pending-request cap is the host's choice, with 50 suggested; `acceptedBy` is
optional.

### 5.3 Host agreements

*Draft, 2026-12-30.*

A **host** is an issuer together with the services that name it as their home
issuer, for example `kvstore.example.org` with `pastebin.example.org` and
`survey.example.org`. Hosts let each other's users in by agreement between
their administrators. There is no central registry: each host publishes whom it
accepts, and agreements are made one pair of hosts at a time.

An agreement is **one-way**. When host A accepts host B, B's users can use
all of A's services with service tokens from B's issuer, and with keys linked
to `did:web` identities on B's issuer (section 5.3.4). B accepting A is a
separate decision, which A can ask for (section 5.3.3).

#### 5.3.1 The host document

The issuer publishes its agreements as a second entry in its own service
description (section 5.1), under `https://w3id.org/clist/host-agreements`
(provisional, like the identifier in section 5.1):

```json
{
  "url": "https://kvstore.example.org/.well-known/clist-service.json",
  "specs": {
    "https://w3id.org/clist/host-agreements": [{
      "version": "1.0",
      "name": "Example CList",
      "requestEndpoint": "https://kvstore.example.org/hosts/requests",
      "services": [
        {"origin": "https://pastebin.example.org", "type": "CListBin"},
        {"origin": "https://survey.example.org", "type": "Survey"}
      ],
      "accepts": ["https://kvstore.other.org"],
      "acceptedBy": [{
        "issuer": "https://kvstore.third.org",
        "name": "Third CList",
        "services": [{"origin": "https://pastebin.third.org", "type": "CListBin"}]
      }]
    }]
  }
}
```

- `name` is a display name chosen by the administrator. It is untrusted text.
- `requestEndpoint` is where other hosts send requests (section 5.3.2). It MUST
  have the issuer's origin.
- `services` lists this host's own services by canonical origin. `type` is the
  CList account type that uses the service. It is a hint for suggestions
  (section 5.3.5) and never grants anything.
- `accepts` lists the issuers, by canonical origin, whose users this host's
  services accept. Only the administrator changes it.
- `acceptedBy` is optional: a host MAY leave it out, for example to keep its
  agreements private, and readers MUST treat a missing `acceptedBy` as an
  empty list. When present, it lists hosts that accept this host's users. The
  issuer checks
  only hosts it already knows: those in its own `accepts` and those it has
  sent a request to (section 5.3.2). A host cannot add itself just by listing
  this issuer. The issuer adds an entry only after fetching that host's
  document and finding itself in its `accepts`. It copies that host's `name`,
  and those of its `services` that confirm the agreement: the service's own
  description (section 5.1) has `issuerTrust` `open`, or `allowlist` with
  both that host's issuer and this issuer in `issuers`. Any other listed
  service is left out, because a host can list any origin, including one that
  is not its own. The issuer re-checks each entry at least daily, and removes
  any that no longer list it.
- The rules of section 5.1 apply: the document is unauthenticated, `url`
  matches the origin, and unknown keys are ignored.

#### 5.3.2 Asking another host

An administrator asks host B to accept host A's users by having A's issuer send
a signed request to B's `requestEndpoint`:

```
POST /hosts/requests
Content-Type: application/jwt

<compact JWS>
```

The JWS header is `{"alg": "ES256", "typ": "clist-host-request+jwt", "kid": …}`,
signed with a key from A's `jwks_uri`. Its claims are:

| Claim | Value |
|---|---|
| `iss` | A's issuer origin |
| `aud` | B's issuer origin |
| `iat`, `exp` | issue and expiry time; `exp` at most 600 seconds after `iat` |
| `jti` | a unique identifier |
| `name` | optional; A's display name |
| `message` | optional; plain text from A's administrator, at most 500 characters |

B MUST, in order:
1. check that `aud` is its own origin, that `exp` is after `iat`, at most 600
   seconds after it, and not in the past, and that `iat` is not in the future,
   allowing 60 seconds of clock skew; and that `jti` has not been seen before
   it expires;
2. fetch A's OAuth metadata and JWKS under section 8's network rules, require
   the metadata's `issuer` to equal `iss`, and verify the signature;
3. apply limits: at most one pending request per issuer, a cap on pending
   requests in total and a rate limit per client address. The host chooses
   the cap and the rate limit; 50 pending requests is a suggested cap, not a
   requirement;
4. store the request as pending. A new request from an issuer that already
   has one pending replaces its `name` and `message` but keeps its expiry, so
   resending cannot keep a request pending indefinitely.

Responses:
- `202 Accepted`, `{"status": "pending"}`, for a stored or replaced request,
  and for a request B ignores after declining (section 5.3.3). The three MUST
  look the same, or the difference would tell a declined host it was declined;
- `200 OK`, `{"status": "accepted"}`, if A is already in B's `accepts`;
- `400` (`invalid_request`) for a malformed request;
- `401` (`invalid_signature`) if the signature or its issuer fails;
- `429` with `Retry-After` when the pending cap or a rate limit is reached.

B never calls A back. A learns the outcome by reading B's `accepts`. A pending
request expires after 30 days. B MAY ignore new requests from an issuer whose
request it declined, for a period it chooses.

#### 5.3.3 Approving, declining and removing

- Only an administrator approves a request. Nothing is accepted automatically,
  and approving is never implied by a request, by discovery or by silence.
- The administrator sees the requester's issuer origin, its `name` and
  `message` (shown as untrusted text), its `services` as published at the time,
  and whether its metadata currently validates.
- Approving adds the issuer to `accepts`. The approval screen MUST then offer to
  send a request in return (section 5.3.2). It does not send one by itself.
- Declining removes the pending request. The requester is not told.
- An administrator MAY add an issuer to `accepts` directly, without a request,
  after its metadata validates. They MAY remove an issuer at any time.

#### 5.3.4 Services

A service in `allowlist` mode (section 5) that has a home issuer trusts the
home issuer plus every issuer in the home issuer's `accepts`. It MAY add issuers
of its own and MAY exclude issuers in local configuration; local configuration
wins. Its discovery entry's `issuers` and its `authorization_servers`
(section 5.2) list the resulting set.

- The service fetches its home issuer's document under section 8's rules, at
  most every 10 minutes.
- If a fetch fails, it keeps the last good list for up to 24 hours, then trusts
  only its home issuer and its local additions until a fetch succeeds.
- So a removed host loses access within the refresh interval plus the service
  token lifetime, about 20 minutes. Tokens already issued are not revoked.
- The resulting set is the service's issuer trust in every place section 5
  applies it, so it also governs `did:web` identities on signed requests
  (section 7.2, step 5): accepting host B lets B's users in with service
  tokens and with keys linked to their `did:web` identities on B's issuer
  (section 7.5) alike.
- An agreement grants no administrative rights. Those still come only from the
  service's admin list (section 5). A `did:web` entry on that list is honoured
  only while its issuer is trusted, so removing a host's agreement also
  suspends any admin entry on that host.

#### 5.3.5 What CList shows the user

- CList reads the host document of the user's own issuer only, because that
  issuer is in its local configuration (principle 7). It does not fetch the
  documents of the hosts listed there.
- It MAY show "Services you can use with this account": the issuer's own
  `services` and those of each `acceptedBy` host (if the issuer publishes
  `acceptedBy`), labelled with the host's
  `name`. These are suggestions. Each one MUST show the service's full origin
  as well as the host's `name`, which is untrusted text. CList MUST NOT fetch,
  contact or authenticate to a suggested origin until the user adds it as an
  account. Adding it is the local action that brings it into configuration,
  after which the usual discovery and validation apply (sections 5.1, 5.2 and
  10.1).
- Once a service is added, if its description has `issuerTrust` `allowlist`
  and its `issuers` don't include the user's issuer, CList tells the user that
  this service doesn't accept their account, rather than letting a token
  request fail later.

#### 5.3.6 Getting started

- An installer MAY suggest hosts that a new administrator could ask. It MUST
  NOT send a request without the administrator's action.
- Installers SHOULD suggest several hosts, not one, so that no host becomes
  central in practice.
- Administrators can find other hosts by following the `accepts` and
  `acceptedBy` lists of hosts they know.
- Accepting hosts that an accepted host accepts ("transitive trust") is not
  part of this version.

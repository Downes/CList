# CList Service Authentication Specification

**Version:** 1.0 draft (2026-12-30)
**Status:** Proposal, not yet implemented.
**Applies to:** CList, KVStore, the desktop launcher, and every service CList
signs in to, hosted or running on the user's own machine.

> **Note for reviewers.** This document describes target behaviour, offered for
> design review. Do not test it against the live servers: most of it is not
> built yet. What exists today:
>
> - KVStore accounts and logins, with KVStore's own session tokens (not the
>   service tokens of section 6).
> - Each user's Ed25519 identity key, held by CList, and their `did:web`
>   document published by KVStore. KVStore publishes the key in the Multikey
>   form of section 7.5 (since 2026-12-30). CList also still reads the older
>   `JsonWebKey2020` form.
>
> Not yet built: service keys, service tokens and the token exchange, issuer and
> protected-resource metadata, token revocation, linked keys, signed requests,
> the WebSocket sign-in, and the CList entry in service descriptions. The test
> values in Appendices A and B are produced by
> `tests/service_key_vectors_test.py`, which checks them against this text.

The key words MUST, MUST NOT, REQUIRED, SHOULD, SHOULD NOT and MAY are to be
interpreted as described in BCP 14 (RFC 2119, RFC 8174) when, and only when,
they appear in all capitals.

## 1. Purpose

A CList user can prove who they are to any service:

- with a **service token** from the KVStore they chose; the token is short-lived
  and valid at one service only; or
- with a **signed request** from their own key, needing no server account at all.

Desktop CList works out of the box. A user with no KVStore account can use the
services bundled with the desktop build, and hosted services, with their keys
alone.

This is a means for people to authenticate themselves, not a means for services
to identify and track people. CList authenticates only where a function the
user chose requires it, and by default presents a different, unrelated identity
to each service.

Authentication establishes which identity made a request, nothing more. Neither
a DID nor a valid token proves who a person is in civil life, and neither gives
access to anything by itself: each service decides separately what an
authenticated identity may do.

### 1.1 Relationship to existing standards

This specification is an application profile of existing web standards. It
selects and constrains them, and defines only what they leave open: how CList
derives service keys, the CList entry in a service description, and the
WebSocket handshake.

- **OAuth 2.0:** token exchange (RFC 8693) with resource indicators (RFC 8707);
  authorization server metadata (RFC 8414); protected resource metadata
  (RFC 9728); token revocation (RFC 7009); JWT best current practices
  (RFC 8725); the OAuth security best current practice (RFC 9700). The token
  format is modelled on RFC 9068 but uses ES256 only, so it does not comply
  with RFC 9068 (section 6.3).
- **Signed requests:** HTTP Message Signatures (RFC 9421) and Digest Fields
  (RFC 9530).
- **Identifiers and keys:** the W3C Recommendations Decentralized Identifiers
  (DID Core) v1.0 and Controlled Identifiers v1.0, which define verification
  methods and the Multikey key format. CList uses two DID methods, `did:key`
  and `did:web`. Each is specified by a W3C Credentials Community Group draft,
  not a W3C Recommendation.
- **Related work (not normative):** *Agent Identity and HTTP Authentication*
  and *DID Method Binding Profiles*, drafts of the W3C AI Agent Protocol
  Community Group that state no status. CList's signed requests take the same
  approach: `keyid` is a complete DID URL naming a verification method, with
  RFC 9421, RFC 9530, replay protection, and authorization kept separate from
  authentication. Those drafts require `did:wba`, `did:web` and `did:webvh`;
  CList supports only `did:key` and `did:web`, and does not claim conformance
  to them.

## 2. Principles

| # | Principle | Rule |
|---|---|---|
| 1 | Decentralized identity | Users authenticate through the KVStore they choose, or with their own key. |
| 2 | Independent services | A service accepts only credentials made for its own instance. |
| 3 | Seamless operation | CList obtains, renews and applies credentials without user action. |
| 4 | Least privilege | A credential made for one service cannot be used at KVStore or any other service. |
| 5 | Extensibility | New services implement this same contract; nothing service-specific in KVStore. |
| 6 | Session isolation | Credentials are kept per browser tab, never shared between tabs. |
| 7 | Local consent | CList makes credentials only for services the local user configured, never for addresses supplied by peers, documents or other remote input. |
| 8 | Works out of the box | Desktop CList needs no server account to use bundled or hosted services. |
| 9 | Identity autonomy | No user shall be required to register with a remote service to establish, retain, back up or recover their CList identity. |
| 10 | Minimal disclosure | Authentication is used only where required for a locally authorized function. Public access remains anonymous by default. |
| 11 | Identity independence | Users control which identities they present to services and whether those identities are associated with one another. Authentication must not impose a universal personal identifier. |

This specification incorporates by reference the non-negotiable local-consent
rule in [CList first principles](ai/first-principles.md): *a remote client cannot
authorize disclosure of information from a local client; that authority rests
exclusively with the local user.* Every rule here is read subject to it.

PWS keeps its native DID-based authorization (signed requests, delegated
capabilities) for storage and sharing. Its administrative gate follows this
specification (section 11).

## 3. Terms

- **Issuer**: a KVStore, identified by its canonical origin (section 4.1).
- **Session token**: the token a user gets by logging in to their issuer. It is
  used only between CList and that issuer. It expires 24 hours after its last
  use and at most 7 days after login, whichever comes first, and logout
  invalidates it at the issuer (section 10.4).
- **Service**: a server CList calls on the user's behalf, identified by its
  canonical origin, for example `https://survey.example.org` or
  `http://127.0.0.1:8787`.
- **Local service**: a service running on the user's own machine, normally
  started by the desktop launcher.
- **Service token**: a token issued by an issuer for exactly one service.
- **Account secret**: a random secret held by CList for one user account, from
  which all of that account's keys are derived (section 4.3).
- **Service key**: the Ed25519 key pair CList uses with one particular service,
  identified by its `did:key`.
- **Shared identity**: a key the user has chosen to present at more than one
  service (section 4.3).
- **Signed request**: an HTTP request signed with a service key or a shared
  identity's key (section 7).
- **Identity**: the DID a service knows the user by (section 4.2).

## 4. Identity

### 4.1 Canonical origins

Issuer and hosted-service identifiers MUST be in canonical origin form:
- `https://` scheme;
- lowercase host;
- default port omitted, any other port kept;
- no path, query, fragment, user info or trailing slash.

Local services are the one exception: `http://127.0.0.1:<port>` or
`http://localhost:<port>` is allowed for them (section 9).

Values are compared as exact strings after this normalization.

### 4.2 Who the user is

Every identity is a DID, and services key ownership, quotas and permissions on
that DID string:

| Credential | Identity |
|---|---|
| Service token | `did:web:<issuer host>:users:<username>`. A non-default port is included as `%3A<port>`, per did:web. This is the same at every service the user reaches with it. |
| Signed request, unlinked key | The key's `did:key` (Ed25519, `did:key:z6Mk…`). With a service key this is different at each service. |
| Signed request, linked key (section 7.5) | The `did:web` identity whose document lists the key, when `keyid` names that document's verification method. |

`downes` at two different issuers gives two different identities. A bare
username MUST NOT be used as an identity.

### 4.3 Account secret and service keys

- CList generates one **account secret** (32 random bytes) per user account and
  keeps it in that account's store, encrypted. It MUST NOT leave CList, except
  inside an encrypted backup (section 4.4).
- By default each service gets its own **service key**. Its Ed25519 seed is
  `HKDF-SHA256(ikm = account secret, salt = "clist-service-key-v1",
  info = <service canonical origin> "#" <generation>)` (RFC 5869), where
  generation starts at 0 and increases only when the key is replaced (section
  7.4). Keys for
  different services are unrelated, so services cannot match their records to
  find that two identities belong to the same person.
- The user MAY create a **shared identity** and choose to present it at several
  services, where other people need to recognise them across services (for
  example, people sharing PWS storage with them). Its seed uses
  `info = "shared:" <random identifier> "#" <generation>`, where the identifier
  is 16 random bytes as unpadded base64url. Creating a shared identity, or
  assigning one to a service, is an explicit local choice. When it is made,
  CList tells the user that those services can recognise them as the same
  person.
- **Encoding.** `salt` and `info` are UTF-8 bytes. The generation is written in
  decimal with no leading zeros. The HKDF output is 32 bytes, used as the
  Ed25519 private key seed (RFC 8032). The `did:key` is `did:key:z` followed by
  the base58btc encoding of the bytes `0xed 0x01` and the 32-byte public key.
  When the key is presented as itself, `keyid` is that DID, `#`, and the same
  `z…` value; a linked key presented as a `did:web` identity is named by that
  document's verification method instead (section 7.5). Appendix A gives test
  values.
- The keys exist whether the account store is Local or a KVStore.
- A `did:key` is verified from the DID itself, with no network request.

### 4.4 Backup and recovery

CList MUST provide encrypted export and restoration of the account's identities:
- **Export** writes a file that contains the account secret and the identity
  record (section 10.2: which service uses which generation or shared identity,
  and which keys are linked). It is encrypted under a key derived from a
  passphrase the user chooses, using a memory-hard key derivation function and
  authenticated encryption, with parameters recorded in the file.
- Because every key is derived from the account secret, one backup covers every
  service, including services added after the backup was made. Restoring the
  secret without the identity record still recovers each service's first key.
- **Restore** imports that file into any CList installation, desktop or hosted,
  with no server involved.
- CList offers the export when it creates the account secret, and keeps
  reminding the user until a backup exists.
- CList MUST offer a new export whenever the identity record changes: a key
  moves to a new generation, a shared identity is created or assigned, or a key
  is linked. An older backup still holds the account secret, but its outdated
  record cannot tell CList which later generations to use, and a shared
  identity's identifier is random, so that identity cannot be recovered at all
  without a record that lists it.

**Recovering a key is not the same as recovering an identity.**
- *Key recovery* restores the original private key. Only a backup can do this.
  An issuer MAY offer to store the encrypted export, but that is just another
  place to keep the backup, and MUST NOT be required (principle 9).
- *Identity recovery* applies only to a `did:web` identity. A user who lost
  their key makes a new one, and their issuer links it (section 7.5) in place of
  the old one. Linking never stores or recovers a private key.

A `did:key` identity whose key was lost without a backup cannot be recovered at
any service, even if that key was linked. Data held under it can be reached
again only if the service holds it under a linked `did:web` identity. CList says
this when it offers the backup.

## 5. Trust

Each service administrator sets two things independently:

- **Issuer trust**, for service tokens:
  - `allowlist`: only listed issuers. Tokens from others are rejected without
    any network request.
  - `open`: any issuer that passes section 6.4.
- **Key users**, for signed requests from unlinked keys:
  - `accepted` (default);
  - `refused`.

Key users are accepted by default, so that desktop CList works out of the box.
Anyone can make unlimited keys, so per-identity limits alone cannot protect a
service. Services MUST apply all three of:
- **per-identity limits** (storage, items, requests), set lower for key users
  than for users vouched for by a trusted issuer;
- **aggregate limits** on the total resources all key users together may
  consume, and on how many new key-user identities are accepted per period;
- **request rate limits** per client address and per identity.

When an aggregate limit is reached, the service refuses new key-user work with
a clear error and keeps serving existing data. A request refused by a rate
limit gets `429 Too Many Requests` (RFC 6585), with `Retry-After` when the
service can say when to try again.

Each service sets its own numbers and MUST publish its per-identity limits in
its discovery document (`limits`, section 5.1), so that CList can show them and
explain a refusal. These starting values for key users are suggestions only, to
be adjusted once real use shows what is needed:

| Limit | Suggested start |
|---|---|
| Requests per identity | 60 a minute |
| Requests per client address | 120 a minute |
| New key-user identities per service | 100 an hour |
| Storage per identity (for example PWS) | 50 MB |
| Storage for all key users together | 10% of the service's disk |
| Items per identity | for example 20 surveys, 50 feeds, 10 chat rooms |

Many people can share one address, for example on university or conference
networks. So services SHOULD NOT hard-block an address or address range, and
SHOULD rely mainly on per-identity and aggregate limits. As an aggregate limit
nears, a service MAY add friction for new key-user identities, such as a small
proof-of-work challenge or an invite code. Proof of work only slows down
attackers with plenty of computing power, so it supplements the limits above
and never replaces them. Services that store data SHOULD
default issuer trust to `allowlist`.

**Administrative rights** come from an admin list of DIDs (for example
`did:web:kvstore.example.org:users:alice`, or a `did:key`). A `did:web` admin
entry is honoured only if its issuer is on the service's allowlist.

### 5.1 Discovery

Each service publishes a **service description** in the format Portable Web
Spaces (PWS) uses for its own `/service` document. The specifications the
service implements are keys in `specs`, each holding a list of supported
versions with their parameters. This specification is identified as
`https://w3id.org/clist/service-auth`. The identifier is provisional: it is not
yet registered with w3id.org (like PWS's own `https://w3id.org/pws`
identifiers), and registration is left for later.

```json
{
  "url": "https://survey.example.org/.well-known/clist-service.json",
  "specs": {
    "https://w3id.org/clist/service-auth": [{
      "version": "1.0",
      "credentials": ["service-token", "signed-request"],
      "issuerTrust": "allowlist",
      "issuers": ["https://kvstore.example.org"],
      "keyUsers": "accepted",
      "limits": {
        "keyUsers": {"requestsPerMinute": 60, "storageBytes": 52428800,
                     "items": {"surveys": 20}},
        "issuerUsers": {"requestsPerMinute": 300, "storageBytes": 524288000,
                        "items": {"surveys": 200}}
      }
    }]
  },
  "instance": {
    "name": "survey",
    "version": "1.4.0",
    "source": "https://github.com/example/survey"
  }
}
```

Rules:
- The document is served without authentication at
  `/.well-known/clist-service.json` (a well-known URI, RFC 8615). This is the
  one place CList looks.
- `url` is the document's own address. Its origin MUST equal the service's
  configured origin.
- A service MAY list other specifications in `specs` alongside this one. Keys
  CList doesn't recognize are ignored.
- Clients MUST NOT make decisions based on `instance`. It is descriptive only,
  as in PWS.
- `limits` gives the per-identity limits for key users (`keyUsers`) and for
  users vouched for by a trusted issuer (`issuerUsers`). Each holds any of
  `requestsPerMinute`, `storageBytes` and `items`, whose keys are the service's
  own item names. A limit that is absent is not published, not unlimited. It
  is informational: the service enforces its limits whatever it publishes.
- An **issuer** MAY include `tokenEndpoint` in its own entry. It is a copy of
  the `token_endpoint` in the issuer's OAuth metadata (section 5.2), generated
  from the same setting, and MUST equal it. CList takes the endpoint from the
  OAuth metadata; if `tokenEndpoint` is present and differs, CList treats the
  issuer as misconfigured (section 5.2).
- A PWS server serves one document at both `/service` and
  `/.well-known/clist-service.json`: PWS's own entries plus this one. The CList
  PWS wrapper adds this specification's entry; upstream PWS is not changed.
- The JSON Schema in `clist-service.schema.json`, published beside this
  document, describes this entry. Where the schema and this text differ, this
  text governs.
- A service MAY also link to the document from its responses with
  `Link: <…>; rel="service"`, as PWS does.

CList fetches the document only from origins in its local configuration
(principle 7), and uses it to choose a credential (section 10.2).

### 5.2 OAuth metadata

The service description above stays the general discovery document. For the
OAuth parts of this specification, issuers and services also publish the
standard OAuth metadata, generated from the same configuration as their service
description. Neither document grants any authority or registers anything.

**Issuers** publish authorization server metadata (RFC 8414) at
`/.well-known/oauth-authorization-server`:

```json
{
  "issuer": "https://kvstore.example.org",
  "token_endpoint": "https://kvstore.example.org/auth/token",
  "jwks_uri": "https://kvstore.example.org/.well-known/jwks.json",
  "revocation_endpoint": "https://kvstore.example.org/auth/revoke",
  "grant_types_supported": ["urn:ietf:params:oauth:grant-type:token-exchange"],
  "token_endpoint_auth_methods_supported": ["none"],
  "revocation_endpoint_auth_methods_supported": ["none"]
}
```

- `issuer` is the issuer's canonical origin (section 4.1).
- `token_endpoint`, `jwks_uri` and `revocation_endpoint` are REQUIRED, and each
  MUST have the issuer's origin. The recommended paths are those shown.
- `none` as the authentication method says that CList is a public client with
  no embedded secret.

**Services that accept service tokens** publish protected resource metadata
(RFC 9728) at `/.well-known/oauth-protected-resource`:

```json
{
  "resource": "https://survey.example.org",
  "authorization_servers": ["https://kvstore.example.org"],
  "bearer_methods_supported": ["header"]
}
```

- `resource` is the service's configured canonical origin.
- In `allowlist` mode, `authorization_servers` lists exactly the service
  description's `issuers`. In `open` mode, where issuers cannot be listed, it is
  omitted.
- Bearer tokens are accepted only in the `Authorization` header.
- A service that accepts only signed requests need not publish this document.

**Validation.** CList fetches OAuth metadata only for origins already in its
local configuration: the user's own issuer, and services the user has
configured. It MUST:
- use HTTPS, except for local services (section 4.1);
- send no credential with the request;
- apply section 8's network rules: no redirects, 5-second timeout, 64 KiB cap;
- require `issuer` or `resource` to equal, exactly, the origin it fetched from;
- require every endpoint to have the issuer's origin. General OAuth allows
  endpoints elsewhere; this profile does not.

Metadata that is missing a required field, inconsistent with the service
description, or unsupported makes the operation fail with a visible error.
CList never guesses an endpoint path, falls back to a credential the metadata
does not offer, or switches the user to another issuer or identity. Neither
discovery document, nor an issuer being listed in one, is consent to
authenticate there (section 10.1).

## 6. Service tokens

### 6.1 Request

The exchange follows OAuth 2.0 Token Exchange (RFC 8693), with the service named
as a resource indicator (RFC 8707). CList takes the endpoint from the
`token_endpoint` in the issuer's OAuth metadata (section 5.2) and never assumes
a path. The recommended path, used in this example, is `/auth/token`.

```
POST /auth/token
Content-Type: application/x-www-form-urlencoded

grant_type=urn:ietf:params:oauth:grant-type:token-exchange
&client_id=clist
&subject_token=<session token>
&subject_token_type=urn:ietf:params:oauth:token-type:access_token
&resource=https://survey.example.org
&requested_token_type=urn:ietf:params:oauth:token-type:access_token
```

CList is a public client: it holds no client secret, and `client_id` is
neither verified identity nor permission (section 6.3).

Exactly one `resource`: one token names one service, so each token has a single
audience and a failure affects only that service. Requests naming several
services are not supported. The issuer MUST reject the request if:
- the session token is invalid, expired or revoked;
- `resource` is not a canonical origin;
- `resource` is the issuer's own origin;
- the subject token is itself a service token (no chaining).

The issuer MUST rate-limit this endpoint per user.

### 6.2 Response

```json
{
  "access_token": "<service token>",
  "issued_token_type": "urn:ietf:params:oauth:token-type:access_token",
  "token_type": "Bearer",
  "expires_in": 600
}
```

Every response that carries a credential, from token exchange and from login,
MUST include `Cache-Control: no-store`.

### 6.3 Token format

A JWT (RFC 7519) modelled on RFC 9068, signed **ES256** with a key from the
issuer's `jwks_uri` (section 5.2). Every part below is REQUIRED, with the type
shown: `iss`, `sub`, `aud`, `jti` and `client_id` are strings, and `iat` and `exp`
are integer NumericDate values.

| Part | Value |
|---|---|
| header `typ` | `at+jwt` |
| header `alg` | `ES256` |
| header `kid` | issuer key id |
| `iss` | issuer canonical origin |
| `sub` | username |
| `aud` | the one service's canonical origin (a single string) |
| `iat` | issue time |
| `exp` | `iat` + 600 seconds |
| `jti` | unique id |
| `client_id` | the requesting client, for example `clist` |

`scope` is reserved for later per-service permissions and is not used in v1.0.

Other clients use this same contract with their own `client_id`. Any client can
claim any `client_id`, because public clients have no secret to prove it. So
`client_id` is for the issuer's own records only: services MUST NOT grant or
refuse access because of it.

RFC 9068 requires RS256 support. This profile uses ES256 only, so it is
*modelled on* RFC 9068 and is not compliant with it.

### 6.4 Validation, in order

1. Parse the header without trusting it. Require `typ` `at+jwt` and `alg`
   `ES256`. Reject every other algorithm, including `none`, whatever key is
   available (RFC 8725). The explicit `typ` keeps service tokens and session
   tokens from being accepted in each other's place.
2. Read `iss` (unverified) and require a canonical origin.
3. Apply issuer trust (section 5). In allowlist mode, stop here if it's unlisted.
4. Fetch the issuer's OAuth metadata, then its `jwks_uri`, under section 8's
   rules. The metadata's `issuer` MUST equal `iss`, and `jwks_uri` MUST have
   the issuer's origin. Key-location header parameters such as `jku`, `x5u`
   and `jwk` are ignored: an unverified token never chooses where keys come
   from.
5. Verify the signature with the key named by `kid`.
6. Require every claim in section 6.3, with its type. Require `aud` to be a
   single string equal to **this service's configured origin**. That value is
   set by the administrator, never taken from the request's `Host` header.
7. Require `exp` in the future and `iat` not in the future, allowing at most 60
   seconds of clock skew. Reject a token whose `exp − iat` exceeds 600 seconds.
8. The identity is the `did:web` form of (`iss`, `sub`) (section 4.2).

### 6.5 Issuer routes

Issuers MUST reject service tokens (`typ` `at+jwt`, or any token with `aud`) on
their own account, credential-storage and admin routes. Only session tokens
are accepted there. A session token that is a JWT MUST NOT carry `typ`
`at+jwt` or an `aud` claim, so no service can mistake it for a service token.

### 6.6 Bearer tokens and later sender constraint

Service tokens are bearer tokens (RFC 6750), sent only in the `Authorization`
header, never in a URL or form body. Restricting each token to one audience
limits where a stolen token works; it does not stop the token being replayed at
its own service until it expires, at most 10 minutes later.

OAuth 2.0 Demonstrating Proof of Possession (DPoP, RFC 9449) is the preferred
later extension to bind tokens to a key the client holds, following the OAuth
security best current practice (RFC 9700). It is not part of v1.0, and nothing
here claims support for it. A later DPoP profile MUST use suitably scoped keys,
verify the standard binding between token and proof, and define how it applies
to WebSocket connections, because a DPoP proof on the HTTP upgrade request does
not cover later frames. Once a client and service have agreed a
sender-constrained credential, neither falls back to a bearer token.

## 7. Signed requests

### 7.1 Format

HTTP Message Signatures (RFC 9421), with label `clist`:

```
Signature-Input: clist=("@method" "@target-uri" "content-digest");\
  created=1767100000;expires=1767100060;nonce="<base64url, 128 bits>";\
  keyid="did:key:z6Mk…#z6Mk…";alg="ed25519";tag="clist-v1"
Signature: clist=:<base64 signature>:
Content-Digest: sha-256=:<base64 digest of the body>:
```

- `keyid` is the complete DID URL of the verification method that made the
  signature, and its DID is the identity the request claims:
  - a key presented as itself uses its `did:key` form,
    `did:key:z6Mk…#z6Mk…` (section 4.3);
  - a linked key presented as a `did:web` identity uses the `id` of its
    verification method in that identity's DID document, for example
    `did:web:kvstore.example.org:users:alice#key-1` (section 7.5). The fragment
    is whatever that document uses; no particular fragment may be assumed.
- The parameters `created`, `expires`, `nonce`, `keyid`, `alg` and `tag` are all
  REQUIRED, each exactly once.
- Covered components MUST include:
  - `@method`;
  - `@target-uri`, which includes the query;
  - when there is a body, `content-digest` (RFC 9530) and `content-type`;
  - any other header the service uses for authorization or to select the data
    acted on. Each service lists these in its documentation.
- A service MUST reject a request in which an unsigned header would affect
  authorization or which data is acted on. It does not ignore such a header.
- `expires − created` MUST NOT exceed 60 seconds. The service enforces this
  itself, whatever the client sends.
- `@target-uri` is the real service address. When a request passes through
  the launcher's relay, the signature covers the destination, not the relay,
  and the relay forwards the covered components unchanged.
- The receiving service reconstructs `@target-uri` from **its configured
  canonical origin** plus the path and query exactly as received. It never uses
  the incoming `Host` header, `X-Forwarded-*` headers or scheme. So reverse
  proxies and relays can change `Host` and scheme freely, but MUST NOT rewrite
  the path or query.

### 7.2 Validation, in order

1. Require every parameter listed in section 7.1, exactly once, with
   `tag="clist-v1"` and `alg="ed25519"`, and the required covered components.
2. Build `@target-uri` from this service's configured origin (section 7.1). A
   request signed for any other origin then fails verification in step 5.
3. Require `created` not in the future, `expires` not in the past, and
   `expires − created` at most 60 seconds, allowing 60 seconds of clock skew.
4. Check `Content-Digest` against the body received.
5. Find the public key from `keyid`. The DID method is taken from the DID in
   `keyid`, and only two are accepted:
   - **`did:key`:** the fragment MUST equal the DID's own `z…` value. The key
     is decoded from the DID itself, with no network request.
   - **`did:web`:** apply issuer trust (section 5) to the DID's host before
     any fetch, then resolve the document under section 8's rules and validate
     it as in section 7.5.
   - Any other method is refused. A service never resolves a verification
     method referenced from another document, and never tries another method
     after a failure.

   Then verify the signature. The key MUST be an Ed25519 key, matching `alg`;
   a key of any other type is refused rather than tried with another
   algorithm.
6. Record the (`keyid`, nonce) pair, and reject the request if it was already
   recorded. The check and the record are one atomic operation in a store
   shared by every worker process of the service, for example a table with a
   unique constraint. Pairs are kept until `expires` plus the skew allowance.
   A service that cannot reach its nonce store refuses the request.
7. The identity is the DID in `keyid` (the part before `#`). A `did:key`
   identity is subject to the key-users setting (section 5).

Authentication ends here. Whether that identity may do what the request asks
is a separate permission check by the service.

### 7.3 Browser requirements

Signed requests from a browser are cross-origin requests with custom headers.
Services MUST allow the `Signature`, `Signature-Input` and `Content-Digest`
request headers in CORS preflight responses. They MUST expose the
`WWW-Authenticate`, `Accept-Signature` and `Retry-After` response headers in
CORS responses.

Credentials under this specification are always explicit request headers, never
cookies or other credentials the browser attaches automatically. Services MUST
NOT set or accept authentication cookies, and MUST NOT send
`Access-Control-Allow-Credentials: true`. So a hosted service MAY allow any
origin, including `Origin: null`: a page from another origin cannot make a
valid request without the user's keys or tokens. (CList itself never sends
credentials from `file://`; section 10.5.) Local services and the launcher are
stricter (section 9.1).

### 7.4 Identity migration

Moving a user's data at a service from one identity to another is a
**migration**. It is always a separate operation: nothing else, including
linking (section 7.5), migrates data implicitly.

- The user starts a migration locally in CList, for one service at a time, after
  CList shows them which service and which two identities are involved.
- CList builds one migration record naming the old identity, the new identity,
  the service origin, a random migration ID and an expiry at most 10 minutes
  ahead. Both identities authorize **that same record**: the old one by
  signing it, the new one by signing it or by presenting a service token on the
  request that carries it. A signature over anything else is not valid
  authorization.
- The service refuses an expired record or a migration ID it has already seen.
- The service moves the data the old identity owns, and its quotas, to the new
  identity. From then on it refuses the old identity.
- Nothing else moves:
  - Administrative rights come only from the service's admin list (section 5),
    and never transfer with ownership.
  - Access that other users granted to the old identity does not move. Those
    users grant it again to the new identity if they choose.

Replacing a compromised or retired key is a migration to a new `did:key`: the
next generation of that service key or shared identity. If the account secret
itself is compromised, every identity derived from it is compromised, and each
service needs a migration to keys from a new account secret.

### 7.5 Linked keys

A user with a KVStore account can link a service key or shared identity to their
`did:web` identity. Linking associates that key, and every service using it,
with the `did:web` identity and with every other key linked to it. It is always
voluntary and done one key at a time. CList never links keys automatically. When
the user asks to link a key, CList tells them which services will be able to
recognise them as the same person.

To link a key, the issuer adds a verification method to the user's `did:web`
document, in the Multikey format of Controlled Identifiers v1.0, and lists it
under the **`authentication`** verification relationship:

```json
{
  "@context": ["https://www.w3.org/ns/did/v1", "https://www.w3.org/ns/cid/v1"],
  "id": "did:web:kvstore.example.org:users:alice",
  "verificationMethod": [{
    "id": "did:web:kvstore.example.org:users:alice#key-1",
    "type": "Multikey",
    "controller": "did:web:kvstore.example.org:users:alice",
    "publicKeyMultibase": "z6Mk…"
  }],
  "authentication": ["did:web:kvstore.example.org:users:alice#key-1"]
}
```

- The method's `id` is in the user's own document, with a fragment the issuer
  chooses that is unique in that document. Its `controller` is the user's
  `did:web`.
- `publicKeyMultibase` MUST be the public key the local user chose to link: the
  same `z…` value as that key's `did:key`. CList checks this by resolving the
  document after linking, and reports a mismatch.
- A method listed only under another relationship, or only under
  `verificationMethod`, is not linked.

To present the `did:web` identity, CList puts the linked method's `id` in
`keyid` (section 7.1). The service validates it as follows:
1. it applies issuer trust to the DID's host, then resolves the document under
   section 8's rules;
2. the document's `id` MUST equal the DID in `keyid`;
3. a verification method with exactly that `id` MUST be in the document and
   listed under `authentication`. A reference to a method defined in another
   document is not followed;
4. the method's `controller` MUST be the document's DID, its `type` MUST be
   `Multikey`, and its key MUST be Ed25519;
5. a document marked as deactivated, where the method supports that, is
   refused;
6. the request comes from that `did:web` identity.

A request whose `keyid` is a `did:key` comes from that `did:key`, even if the
key is linked elsewhere. The service makes no lookup and learns nothing about
any link. So the identity CList chose for a service stays the same after
linking, and is never revealed by it.

**Caching and removal.** A service may cache a resolved DID document for at most
5 minutes. A key removed from `authentication` therefore stops being accepted
within 5 minutes. A failed resolution is not served from an expired cache entry.

**Linking does not change identity at existing services.** For every service
where the user already has an identity, CList keeps presenting that identity
after linking. It switches only through a migration (section 7.4). Linking
gives the user one identity for services they use from then on, and a way to
recover their key through their issuer (section 4.4).

## 8. Fetching keys and DID documents safely

Issuer addresses come from unverified input, so any fetch of an issuer's
metadata or keys, or of a `did:web` document, is a request to an address an
attacker may choose. Implementations MUST:
- fetch only the OAuth metadata paths of section 5.2, a `jwks_uri` on the
  issuer's own origin, or the `did:web` document path, over HTTPS;
- refuse loopback, private, link-local, unique-local and other non-public
  addresses, checked against the address actually connected to;
- not follow redirects;
- use a timeout of 5 s or less and cap the response at 64 KiB;
- keep a bounded cache (size limit and eviction), and cache failures briefly.

Shared reference implementations (one for Python services and one for Node)
provide this so that services do not each reimplement it.

## 9. Local services

A local service is one that runs on the user's machine and listens on loopback:
either one the desktop launcher starts, such as a bundled feed reader, or one the
user runs separately, for example in a container. Other websites open in the same
browser, and other programs on the machine, can send requests to it, so it MUST
authenticate every personal request. It MUST NOT trust a request because it came
from the same machine or through the launcher.

The launcher controls which pages can reach local services. There are two
paths:
- **Pages the launcher serves** use its same-origin relays (section 9.1) or the
  service's configured loopback address.
- **A hosted origin the user has explicitly added in the launcher** calls the
  service's configured loopback address directly, under the service's origin
  list (section 9.1) and with signed requests. It cannot use the launcher's
  relays, which serve only the launcher's own pages.

Browsers may require the user's permission before a public website reaches
loopback or the local network (for example Chrome's local network access
prompt). Implementations verify how this behaves in each supported browser.
CList opened as `file://` files does not use local services (section 10.5).
Services reachable on the user's machine under a real HTTPS name (for example,
behind a local reverse proxy) are hosted services under this specification.

### 9.1 Network rules

The launcher and every local service MUST:
- listen on loopback only;
- reject any request whose `Host` is not their own loopback name or address and
  port. This defends against DNS rebinding, where a website points its own name
  at 127.0.0.1 so that the browser treats the launcher as part of that site.
  The check applies to the launcher's pages and relays as well as to local
  services, because the launcher's pages carry the pairing code (section 9.2).

A local service MUST allow CORS only from:
- the launcher's origin; and
- origins the local user has explicitly added in the launcher, for example
  `https://clist.example.org`, so that a hosted CList can use a service on the
  user's own machine. The list is empty by default. It can be changed only by a
  local action in the launcher, never by a web page or a remote request.

The CORS response names the matching origin; it never echoes an arbitrary
`Origin`. CORS headers only control what a page may read, so a local service
MUST also check `Origin` itself on every route that needs a credential or
changes anything, and refuse a request from an origin not on its list. As for
hosted services (section 7.3), local services never use cookies or send
`Access-Control-Allow-Credentials: true`. So a listed origin still needs a
valid credential, and the list chiefly protects routes that need no login.
Pairing stays with the launcher: only its own pages receive the code
(section 9.2).

The launcher and local services MUST NOT accept requests with `Origin: null`.
Every local HTML file sends that origin, and so does every sandboxed frame on
any website, so allowing it would in effect admit every site.

The launcher is the gate to local services, so its relays (such as a kvstore
relay or a generic `/proxy` relay) MUST serve only the launcher's own pages:
- refuse a request whose `Origin` is present and is not the launcher's origin;
- refuse a request whose `Sec-Fetch-Site` is present and is neither
  `same-origin` nor `none` (this also stops form posts from other sites, which
  CORS does not block);
- send no CORS headers on relay responses;
- apply the `Host` check above.

A relay that forwards to a local service does not vouch for the caller: the
local service still requires a signed request or service token, as for any
other request.

A local service MUST NOT offer a login-free route that fetches a URL the caller
chooses. Any fetch made for an authenticated caller follows section 8, which
forbids loopback and private addresses, so a page cannot use the service to
reach the user's local network.

### 9.2 Pairing

1. When a local service has no owner, the launcher creates a single-use pairing
   code (128 bits, random), valid for at most 10 minutes. It gives the code to
   the service at start-up and injects it into the pages the launcher serves. It
   never writes the code into a URL or a log.
2. CList sends a signed request, `POST <local service>/auth/pair`, with the code.
3. In one atomic operation the service checks that the code is current and
   unused, records the signing key's identity as owner, and consumes the code.
   A second attempt with the same code fails, even if it arrives at the same
   moment.
4. From then on the service accepts signed requests from the owner, plus any
   identities the owner adds. Service tokens are accepted only if the
   administrator configured issuer trust.

An expired code is replaced by a new one the next time the launcher starts, or
on request in the launcher.

**Services the launcher did not start.** A service the user runs separately
creates the code itself when it starts without an owner, under the same rules
(128 bits, single use, at most 10 minutes, consumed atomically). It shows the
code only on its own console or in its local log, and MUST NOT expose it
through any route. The user enters the code in the launcher, which then
injects it into the pages it serves, as in step 1. Copying the code by hand is
the local action that authorizes the pairing.

Only pages served by the launcher receive the code, so no other website can
claim the service.

**Resetting ownership** while keeping the service's data is an explicit
administrative action taken on the user's machine, either a launcher command or
a menu item that names the service and warns that the current owner will lose
access. It MUST NOT be triggerable from a web page. It issues a new pairing code.

### 9.3 Offline operation

Local services MUST work without internet access. A `did:key` is verified from
the DID itself, and pairing involves only the launcher and the service.

So CList MUST use the account's service key (a `did:key` identity) with local
services, even when the user is signed in to an issuer, and even if the user
would otherwise choose their `did:web` identity there (section 10.2).
Service tokens and linked keys need their issuer to be reachable, so v1.0
does not use them with local services.

Local services use signed requests (section 7) like hosted ones. In this case
`@target-uri` is the loopback address.

## 10. CList obligations

### 10.1 Consent and custody

1. CList makes credentials only for service origins from local configuration:
   the administrator's defaults, the launcher's local services, or accounts the
   user created. An origin from a chat peer, shared document, link or other
   remote input is never a valid target.
2. The session token goes only to the user's own issuer.
3. The account secret and every key derived from it never leave CList, except
   inside an encrypted backup. CList signs only requests that it builds itself.
4. **Minimal disclosure.** CList authenticates only when the function requires
   it. Public resources are fetched anonymously. CList attaches no credential to
   a request that works without one, and sends no credential when fetching
   discovery documents or OAuth metadata.
5. **Configuration is not consent.** A service appearing in the administrator's
   defaults, among the launcher's local services or in a discovery document does
   not authorize CList to authenticate there. CList authenticates at a service
   only after the user turns on or uses a feature there that needs it. Within
   that authorization, authentication is seamless and needs no repeated prompts.
   Turning the feature off ends it.
6. **Content portability.** Encrypting credentials does not imply encrypting the
   user's documents. Users can export their content in usable formats whatever
   authentication method they use, and without needing CList to read it.

### 10.2 Choosing a credential

From the service's discovery document (section 5.1):
- By default, use a signed request with that service's own service key, even
  when the user is signed in to an issuer.
- Use a service token or a linked key only when the service accepts only users
  vouched for by an issuer it trusts (`keyUsers` is `refused`), or when the user
  has chosen to present their `did:web` identity there. In the first case CList
  asks the user before first use at that service, naming the service and the
  `did:web` identity it would see. The service's refusal of independent keys is
  not consent to present that identity.
- Local services always use the service key (section 9.3).

Each option discloses something different, and CList explains this when the user
chooses:
- **Service key:** the service learns only an identity it alone sees. The issuer
  learns nothing.
- **Service token:** each token exchange tells the issuer which service the user
  is about to use.
- **Linked key:** the issuer sees the service fetch the user's DID document from
  the service's own address.
- **`did:web` identity, by either route:** it is the same at every service where
  it is presented, so those services can recognise the user as the same person.
  Separate service keys do not change this. v1.0 has no per-service `did:web`
  name, so a user who must use service tokens (where `keyUsers` is `refused`)
  is recognisable across those services. Pairwise subject identifiers
  (OpenID Connect Core 1.0, section 8) are prior work for a later version.
  Even with them, the issuer itself could still connect the user's uses of
  different services.

These rules apply to a service the user has not used before. Once a CList user
account has an identity at a service, CList MUST keep presenting that same
identity there, so the user never ends up with two identities at one service.
This is one identity per CList user account per service. Different accounts in
the same installation have different account secrets (section 4.3), and so
different identities. The identity at a service changes only through an explicit
migration (section 7.4).

CList records which identity each account uses at each service. That record is
part of the account, so it is backed up and restored with the account.

### 10.3 Storage and renewal

- Service tokens are kept only in memory, keyed by [CList account, issuer,
  service origin], and tied to the session that obtained them. They are never
  written to sessionStorage, localStorage, IndexedDB or cookies. Browsers copy
  sessionStorage into duplicated tabs, which would break session isolation.
- Switching account, signing out or reloading the page discards them. CList
  obtains a new token when it next needs one.
- Renew when 80% of the lifetime has passed, or once after a 401. Requests to
  the same service wait for one renewal, not one each.
- Signed requests need no renewal. Each request gets a fresh nonce and
  timestamps.

### 10.4 Failure and logout

- If a credential cannot be obtained, show the error at the UI/controller
  boundary using the standard helpers. Never fall back to sending the session
  token to a service.
- On logout, CList MUST revoke the session token at the issuer using OAuth 2.0
  Token Revocation (RFC 7009): a `POST` to the `revocation_endpoint` from the
  issuer's validated metadata (section 5.2), form-encoded, with `token` set to
  the session token and `token_type_hint=access_token`. It then discards the
  session token and every service token obtained with it. Clearing them
  locally is not enough.
- The issuer MUST invalidate the session on the server. From then on it refuses
  every use of that session token, including token exchange (section 6.1).
- If the issuer can't be reached, CList still clears everything locally and
  tells the user that the session may remain valid at the issuer until it
  expires, because the invalidation was not confirmed. CList does not keep a
  usable session token just to retry later. A later retry needs either a
  mechanism that can only revoke, or the user's next explicit authenticated
  logout.
- A token response that arrives after logout or an account switch is
  discarded unused.
- Service tokens already issued stay valid until they expire (at most
  10 minutes) unless the service supports earlier invalidation.

The desktop launcher and hosted setups follow the same rules. Requests reach
their destination through whatever path that setup uses, such as the launcher's
relays.

### 10.5 Files opened directly (`file://`)

Browsers differ in how they isolate local files. In Chrome (tested with version
148), any HTML file the user opens from disk can read and change what another
stored in localStorage or IndexedDB, so storage there is shared with every
downloaded file. Other browsers may isolate files more strictly, but CList
cannot rely on that, so the rules below apply in every browser.

CList opened as `file://` files MUST NOT:
- log in to any account store, Local or remote, or hold, derive or import the
  account secret or any key;
- send signed requests or service tokens, or obtain tokens;
- use local services (section 9);
- trust any stored value that would send a credential somewhere, such as a
  saved server address.

It MAY read public data that needs no credential (for example, public feeds and
collections) and open and save files the user picks. To log in, or to use local
services, users run CList from the desktop launcher or a hosted origin.

## 11. Responses, long-lived connections and PWS

### 11.1 Responses

- **401**: missing, invalid or expired credential. Include `WWW-Authenticate:
  Bearer error="invalid_token"` for token services, and `Accept-Signature` (RFC
  9421) for services accepting signed requests. CList renews or re-signs once,
  then reports the failure.
- **403**: a valid credential without permission. This is final.
- **429**: a rate limit was reached (RFC 6585; section 5), with `Retry-After`
  where the service can say when to retry.

Credentials MUST NOT appear in URLs and MUST NOT be logged. Logs redact
`Authorization`, `Signature` and pairing codes.

### 11.2 Long-lived connections

Browsers cannot set headers on WebSocket connections (RFC 6455), so these
authenticate in their first messages after the socket opens. The `clist.auth.*`
messages below are a CList application-level protocol carried over WebSocket.
Each message is a JSON text frame. Authentication messages have a `type`
beginning `clist.auth.`, so they cannot collide with a service's own messages.

- Hosted services MUST use secure WebSockets (`wss:`). Local services use
  `ws:` on loopback.
- The server checks the handshake's `Origin` header against the origins it
  allows, as for HTTP requests (sections 7.3 and 9.1).
- Until the server has sent `clist.auth.ok`, it MUST NOT process any other
  message, and the client MUST NOT send one. Each connection gets one
  authentication attempt, and the identity it establishes stays bound to that
  connection.
- Authentication is not permission. The server still checks what the identity
  may do with each message.

**Step 1: challenge.** As soon as it accepts the connection, the server sends:

```json
{"type": "clist.auth.challenge",
 "challenge": "8J2xQk7mR1pZ0aVt3cYw5g",
 "expires": 1767100060}
```

- `challenge` is at least 16 random bytes, as unpadded base64url. It is valid
  for one reply on this connection only and MUST NOT be accepted on any other.
- `expires` is the Unix time, in seconds, 60 seconds after the challenge was
  made. If no valid reply has arrived by then, the server closes with 4401.

**Step 2: reply.** The client sends one of two messages.

*With a service token:*

```json
{"type": "clist.auth.token",
 "token": "<service token>"}
```

The server validates the token as in section 6.4.

*With a signature,* made with the service key or a shared identity:

```json
{"type": "clist.auth.signature",
 "keyid": "did:key:z6Mk…#z6Mk…",
 "created": 1767100005,
 "signature": "<unpadded base64url Ed25519 signature>"}
```

- `keyid` is a complete DID URL, exactly as for signed requests (section 7.1):
  a `did:key` form, or a linked key's verification method in a `did:web`
  document (section 7.5). The identity comes from `keyid`; there is no
  separate identity field.
- The signature is made over the UTF-8 bytes of five lines, joined by a single
  line feed (`\n`, byte 0x0a), with no line feed after the last:

  ```text
  clist-ws-auth-v1
  <service canonical origin>
  <challenge>
  <created>
  <keyid>
  ```

  For example:

  ```text
  clist-ws-auth-v1
  https://survey.example.org
  8J2xQk7mR1pZ0aVt3cYw5g
  1767100005
  did:key:z6Mk…#z6Mk…
  ```

  Appendix B gives the exact bytes and signature for this example.
- The server rebuilds this text itself: the origin is its configured canonical
  origin (as for `@target-uri`, section 7.1) and the challenge is the one it
  issued on this connection. Only `created` and `keyid` come from the reply.
  The server MUST reject a reply in which either contains a line feed or
  carriage return, or in which `created` is not a decimal integer.
- The first line separates this text from every other signed structure. An HTTP
  signature base (section 7) begins with a quoted component name, so the two
  cannot collide.
- The server finds and checks the key from `keyid` exactly as in section 7.2,
  step 5, requires `created` to be within 60 seconds of its clock, and takes
  the identity as in section 7.2, step 7. The challenge is single-use, so no
  client nonce is needed.

**Step 3: result.** On success the server sends:

```json
{"type": "clist.auth.ok",
 "identity": "<the resolved DID>",
 "expires": 1767100600}
```

`identity` is the DID the server established (for a signature, the DID part of
`keyid`); CList checks that it is the identity it meant to present. `expires`
is present only for token connections, and is the token's `exp`.

On failure, the server closes the connection with a code that tells CList what
to do. Both codes are in the range RFC 6455 reserves for private use
(4000–4999):
- **4401**: missing, invalid or expired credential, a reused or expired
  challenge, or no reply in time. CList renews the token or re-signs once and
  reconnects, then reports the failure (as for 401, section 11.1).
- **4403**: a valid credential without permission, or an identity that has been
  refused, removed or migrated away. This is final: CList reports it and does
  not retry.

**Step 4: staying authorized.** Authorization is re-checked while the
connection is open:
- **Token connections** renew when 80% of the token's lifetime has passed
  (section 10.3), by sending another `clist.auth.token` message on the open
  connection. The new token MUST resolve to the same identity as the
  connection; if it does not, the server closes with 4403. If it is invalid,
  the server closes with 4401. If it is valid, the server replies with a new
  `clist.auth.ok`. If no renewal has arrived by `expires`, the server closes
  with 4401.
- **Connections signed with a `did:web` `keyid`** (a linked key): the server,
  not the client, resolves the DID document again at least every 5 minutes
  (section 7.5's cache limit). It closes with 4403 if the method is no longer
  under `authentication` or the document is deactivated, and with 4401 if the
  document can't be resolved.
- **Any connection** is closed with 4403 when its identity is refused, removed
  from the service, or migrated away (section 7.4).

Peer-to-peer chat does not depend on continuous issuer authorization. Its
directory calls are ordinary requests under this specification.

### 11.3 PWS

PWS's administrative gate accepts either a PWS service token or a signed
request from an admin-listed identity. Only that gate uses this profile. Native
PWS request signing and delegated capabilities (zCaps) for storage and sharing
are unchanged: PWS currently signs with the older HTTP Signatures construction
(`Authorization: Signature keyId=…`), with RFC 9421 a future direction for PWS
itself. When a PWS server adopts this specification, existing ownership,
signing keys and grant records are kept.

People share PWS storage with a DID, so they must know which one to use. CList
uses the PWS service key by default. A user who wants others to share with them
across several services assigns a shared identity to PWS instead (section 4.3).

## 12. Adoption

Services adopt this specification one at a time:

1. The issuer supports token exchange (section 6) and refuses service tokens on
   its own routes (section 6.5).
2. The service publishes its discovery document and accepts the credential
   types it lists.
3. CList uses this specification for that service.
4. The service stops accepting any credential this specification does not
   define. There is no silent fallback in CList.

Each service confirms, before setting issuer trust `open` or accepting key
users, that every ownership and permission check uses the identity of section
4.2.

Before adopting, an implementation's tests show that each of the following is
refused, not merely that valid requests succeed:
- a signed request or WebSocket reply whose `keyid` was altered after signing;
- a `did:key` `keyid` whose fragment differs from its `z…` value;
- a `did:web` `keyid` naming a method that is absent, listed only under another
  relationship than `authentication`, or defined in another document;
- a DID document whose `id` differs from the DID in `keyid`;
- a linked key that was removed from the document, or a deactivated document;
- a reused nonce (HTTP) or challenge (WebSocket), and a `created` outside the
  window;
- a WebSocket reply that uses a challenge issued on another connection, a
  second reply on one connection, or a `created` or `keyid` containing a
  line feed or carriage return, or a `created` that is not a decimal integer;
- `alg` other than `ed25519`, a non-Ed25519 key, and a token with `alg` other
  than ES256, including `none`;
- a token or signature for another origin or target URI, a token with the
  wrong `aud`, `typ` or `iss`, and an expired token;
- OAuth metadata whose `issuer` or `resource` does not match, or whose
  endpoints are on another origin.

## 13. Open questions

None at present.

Settled for v1.0 (2026-12-30):
- one service per token exchange (section 6.1);
- session-token lifetime (section 3);
- other clients use the same contract with their own `client_id`, which
  services never use for access decisions (section 6.3);
- no per-service `did:web` names, a limitation stated in section 10.2 and left
  for a later version;
- the issuer publishes RFC 8414 metadata and services publish RFC 9728
  metadata (section 5.2); `token_endpoint` is authoritative, `/auth/token` is
  recommended, and the discovery entry's `tokenEndpoint` is only an optional
  copy that must match;
- logout uses RFC 7009 revocation (section 10.4);
- tokens are bearer tokens in v1.0; DPoP (RFC 9449) is the preferred later
  sender constraint (section 6.6);
- services publish their limits (`limits`, section 5.1); section 5 gives
  suggested starting values;
- `keyid` is always a complete DID URL, and the identity is its DID part; a
  linked key is a Multikey verification method under `authentication` in the
  user's `did:web` document (sections 7.1 and 7.5). There is no separate
  identity header or field;
- the WebSocket signed text is five lines and keeps the label
  `clist-ws-auth-v1`, since v1.0 is still a draft (section 11.2);
- the discovery entry has a JSON Schema (section 5.1);
- the `https://w3id.org/clist` identifier stays provisional; registration is
  left for later;
- the CList PWS wrapper, not upstream PWS, adds this specification's entry to
  PWS's `/service` document (section 5.1);
- service-key derivation and the WebSocket signature have test values
  (Appendices A and B).

## Appendix A. Service-key test values

Derived as in section 4.3 from the account secret
`000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f`
(the bytes 0x00 to 0x1f). Checked with two independent implementations (Python
`cryptography` and Node.js `crypto`). Seeds and public keys are hex. The
test `tests/service_key_vectors_test.py` derives every value below and checks
that this appendix still publishes them.

**`https://survey.example.org`, generation 0** (`info` =
`https://survey.example.org#0`)
- seed `990d26fbf164c6225172337f7ead73f3df1340e7540ff9fd12845bab6f5d1e13`
- public key `aaa30eb268cc12e50938895e691d952d343d3f27992afff571f0278eefee167a`
- DID `did:key:z6MkqwMZbqxJE3sYKR6B6UUVJzL6JiUQ2c3pvxu7si3JCAc1`

**`https://survey.example.org`, generation 1** (`info` =
`https://survey.example.org#1`)
- seed `4135d23e11875f7828307daa0e0e8ffdf62ba14339c11d4dec30d2b62a0f9623`
- public key `830f87f4e607b90af5fbbf79a6a8d2661ea57d772491da1c5410ab0abb778248`
- DID `did:key:z6MkoGsBxFAF61CVPBrYwpgxgtXoFXcqKfKK7Uv8W3sgm6go`

**`http://127.0.0.1:8787`, generation 0** (a local service; `info` =
`http://127.0.0.1:8787#0`)
- seed `be976bb0ee6266dad07ae253aead611f749cd8efe103fe608980fc8595a32ef2`
- public key `6ae9e22dd3324adfa8292f7ea4ccb2ee3a044000c54509529b46db43dfd64bab`
- DID `did:key:z6Mkmec7HcykbNbvpcD5gCXBtmK2GXtTeuW9srRvwpE39nAE`

**Shared identity `AAECAwQFBgcICQoLDA0ODw` (the bytes 0x00 to 0x0f),
generation 0** (`info` = `shared:AAECAwQFBgcICQoLDA0ODw#0`)
- seed `912b35e806d587a34fa8d3138ec659d122a5e20c390631e246aad506d3d46240`
- public key `3b87ae84b6eabb0e966b7d596f21223c73446e47717b41a23224b48bc1e8f7d5`
- DID `did:key:z6MkiTe6bNhbaksnhJQPdAd3HcQJz1Ds7dD7uEVj5mnreKFi`

In each case `keyid` is the DID, `#`, and the `z…` value, for example
`did:key:z6MkqwMZbqxJE3sYKR6B6UUVJzL6JiUQ2c3pvxu7si3JCAc1#z6MkqwMZbqxJE3sYKR6B6UUVJzL6JiUQ2c3pvxu7si3JCAc1`.

## Appendix B. WebSocket signature test value

The example of section 11.2, signed with the first key of Appendix A
(`https://survey.example.org`, generation 0). Ed25519 signatures are
deterministic, so every correct implementation produces the same value. The
test `tests/service_key_vectors_test.py` checks it.

Signed text (183 bytes of UTF-8; lines joined by 0x0a, no final line feed):

```text
clist-ws-auth-v1
https://survey.example.org
8J2xQk7mR1pZ0aVt3cYw5g
1767100005
did:key:z6MkqwMZbqxJE3sYKR6B6UUVJzL6JiUQ2c3pvxu7si3JCAc1#z6MkqwMZbqxJE3sYKR6B6UUVJzL6JiUQ2c3pvxu7si3JCAc1
```

Signature (unpadded base64url):
`6a3b1R5IK6V1GENEes8Z0ES3JncQ-EqRwjrwDp7XeZoSWyulPYmac89NWcJTX76j_HtUvP2T0nCEiCYd31yqAw`

## References

Normative:
- RFC 2119 and RFC 8174: Key words for requirement levels (BCP 14)
- RFC 5869: HKDF (service-key derivation, section 4.3)
- RFC 6455: The WebSocket Protocol
- RFC 6585: Additional HTTP Status Codes (429)
- RFC 6750: Bearer token usage
- RFC 7009: OAuth 2.0 Token Revocation
- RFC 7519: JSON Web Token
- RFC 8032: Edwards-Curve Digital Signature Algorithm (Ed25519)
- RFC 8414: OAuth 2.0 Authorization Server Metadata
- RFC 8615: Well-Known URIs
- RFC 8693: OAuth 2.0 Token Exchange
- RFC 8707: Resource Indicators for OAuth 2.0
- RFC 8725: JSON Web Token Best Current Practices
- RFC 9421: HTTP Message Signatures
- RFC 9530: Digest Fields (`Content-Digest`)
- RFC 9728: OAuth 2.0 Protected Resource Metadata
- W3C Decentralized Identifiers (DIDs) v1.0 (Recommendation)
- W3C Controlled Identifiers v1.0 (Recommendation; Multikey verification
  methods)
- The did:key and did:web methods (W3C Credentials Community Group drafts)

Informative:
- RFC 9068: JWT Profile for OAuth 2.0 Access Tokens (modelled on, not compliant
  with; see section 6.3)
- RFC 9449: OAuth 2.0 Demonstrating Proof of Possession (DPoP), the preferred
  later sender constraint (section 6.6)
- RFC 9700: Best Current Practice for OAuth 2.0 Security
- OpenID Connect Core 1.0, section 8 (pairwise subject identifiers; section
  10.2)
- Portable Web Spaces specification, Service Description
  (https://w3c-ccg.github.io/portable-web-spaces-spec/), and its Portable
  Wallet Profile
- W3C AI Agent Protocol Community Group: Agent Identity and DID Method Binding
  Profiles (drafts; related work only, section 1.1)

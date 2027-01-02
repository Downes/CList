# CList Groups Specification

**Version:** 2.0 draft (2027-01-01)
**Status:** Proposal, not yet implemented.
**Applies to:** CList, KVStore, Portable Web Spaces (PWS), collaborative
editors (`collab`), peer-to-peer chat (`discussions`), and services that
accept group-based authorization.

> **Note for reviewers.** This document describes target behaviour, offered for
> design review. It builds on the
> [CList Service Authentication Specification](service-authentication.md) (v1.0
> draft), the [DID Identity System](identity-did.md), the
> [CList Account Schema System](accounts-structure.md), and the
> [Host Agreements proposal](host-agreements.md). Authentication remains
> strictly separate from authorization: services first establish which
> identity made a request under `service-authentication.md`, and then apply
> this specification to verify whether that identity belongs to an authorized
> group.
>
> Version 2.0 replaces the 1.0 draft's group DIDs, signed manifests and
> capability-token chains with a single signed, append-only group document.
> Section 11 lists what changed and why.

The key words MUST, MUST NOT, REQUIRED, SHOULD, SHOULD NOT and MAY are to be
interpreted as described in BCP 14 (RFC 2119, RFC 8174) when, and only when,
they appear in all capitals.

## 1. Purpose

A CList **group** is a set of identities (DIDs) without a central group server
or global registry. Conceptually it is a kind of list or collection, with
separate identities for the list, for each member, and for the relationship
between them. (Lists and collections are not yet formally defined, and nothing
here depends on such a definition.)

**The group is its document.** A group exists as an append-only document of
signed entries, the **roster**, which its founder starts and its members add
to. Who may read it, who may write what to it, and who is a member are all
decided by the content of the document itself. A host stores the document
and appends to it, but gains no authority over the group by doing so.

- **No unilateral addition.** Nobody can be added to a group by another
  person. Every member joins by signing their own acceptance; in a closed
  group, an existing member must also confirm it.
- **Unilateral departure.** Any member can leave a group at any time by
  signing their own revocation, without anyone's permission.
- **Stewards are optional.** A group may have stewards, who set policy and
  may expel members, or none, in which case its members run it together
  under the policy it already has.
- **No group key.** Every signature in a group is a person's. Nobody signs
  "as the group".
- **Zero-dependency client execution.** Every signature and check in this
  specification can be made in pure browser JavaScript using the Web Crypto
  API (`Ed25519` and `SHA-256`) and canonical JSON (RFC 8785).

## 2. Principles

This specification is read subject to the principles in
[service-authentication.md](service-authentication.md) (section 2) and
[CList first principles](ai/first-principles.md), with eight group-specific
corollaries:

| # | Principle | Rule |
|---|---|---|
| G1 | Active consent to join | An invitation is not membership. A user becomes a member only by signing an acceptance, which in a closed group an existing member must also confirm. |
| G2 | Unilateral opt-out | Leaving a group rests exclusively with the member. A member's own signed revocation ends their membership wherever it is seen, whether or not the roster's source ever records it. |
| G3 | Identity independence | Joining a group MUST NOT force a user to expose a universal personal identifier across unrelated services. By default, CList signs a membership with a key dedicated to that group (`did:key`); a private group requires one (section 4.6). |
| G4 | Separation of auth and authz | Services authenticate the caller's `memberDid` first (via RFC 9421 or `clist.auth.*`), and verify group membership second. Group membership never replaces request authentication. |
| G5 | Honest disclosure | The roster shows each member's key, who confirmed them and in what order. Members are not anonymous to each other or to anyone who can read the roster; what a dedicated key hides is the link to the person's other identities. Using a membership anywhere tells the recipient that this key belongs to this specific group. |
| G6 | Consent for each destination | Joining a group does not authorize using its membership anywhere. The user authorizes each destination, the information sent and its purpose; CList never presents a membership to a newly discovered service or peer on its own. |
| G7 | The document is the authority | Authority comes only from signed entries, judged in the roster's order. Where the document is stored, and who stores it, confers none. |
| G8 | Independent authority | The group decides who its members are. Each host and service decides what, if anything, membership lets a person do there, and for how long. Neither can require anything of the other: a group cannot oblige a host to admit or remove anyone, and a host's decisions do not change the roster. |

## 3. Terms

- **Group**: a set of members defined by a roster (section 4).
- **Roster**: the group's permanent, append-only document of signed entries,
  linked into a single hash chain (section 4.2).
- **Entry**: a signed RFC 8785 JSON object, made by one person with their
  own key (section 4.3).
- **Link**: the wrapper that places an entry in the roster, holding its
  position (`seq`) and the hash of the previous link (`prev`).
- **Founder**: the person who signs the founding entry. The founder is the
  group's first member and, unless they resign, its first steward.
- **Group identifier (`groupId`)**: the content identifier of the founding
  entry, or, for a fork, of the fork entry (section 4.8). It replaces any
  need for a group key or group DID.
- **Location hint (`at`)**: a URL where the roster can be fetched. It
  accompanies a `groupId` wherever a group is referenced. A reader checks the
  roster it fetches against the `groupId`, so a hint can fail to deliver but
  cannot substitute another group.
- **Source**: the storage location named in the founding entry, where the
  roster is kept. The roster at the source is the group's source of truth.
  Who may write there is set by the storage, not by the roster.
- **Appender**: a client or server with write access to the source, which
  adds entries to the roster (section 4.7). A group may have several.
  Appending decides an entry's position, never its effect.
- **Submission service**: an optional service, named in the policy's
  `submit`, that receives signed entries and passes them to appenders
  (section 4.7). It need not check entries.
- **Mirror**: a read-only copy of the roster at another location.
- **Reader**: any client, service, host or peer that fetches a roster and
  checks it to work out the group's state (section 6.3).
- **Steward**: a member who may change policy, appoint other stewards and
  expel members (section 4.4). A group may have none.
- **Open / closed group**: in an open group, signing an acceptance is enough
  to join. In a closed group, a person needs an invitation and a
  confirmation by an existing member.
- **Invitation**: a signed catalyst that lets someone apply to a closed
  group (section 5.1). It is not membership, and it plays no part once a
  member is confirmed.
- **Applications list**: a temporary, rotatable list of people waiting for
  confirmation (section 5.2). It is not part of the permanent record.
- **Member identity (`memberDid`)**: the DID under which a user takes part in
  the group—either a dedicated **shared identity** (`did:key`,
  `service-authentication.md` section 4.3, whose private key is stored inside
  the `type: 'Group'` KVStore record) or, in a public group only, the user's
  **`did:web` identity** (`identity-did.md`, e.g.
  `did:web:kvstore.mooc.ca:users:alice`, backed by the encrypted Ed25519 key
  stored at `_did_identity_key`). A per-service `did:key` MUST NOT be used as
  a `memberDid`, because other services cannot observe that key. A
  `memberDid` may also be presented to hosts as group-membership evidence
  (`individual-access.md` §10.2); any host that accepts it can correlate the
  user's activity under that group identity.
- **Group account record (`type: 'Group'`)**: a registered CList account entry
  in the user's encrypted KVStore (`accounts-structure.md`, recognized via
  `serviceCatalog` and `window.CList.schemas['Group']` under key
  `group:<groupId>`), described in section 5.4.
- **Content identifier (`cid`)**: a deterministic hash string formatted as
  `sha256:<unpadded base64url digest>`, computed over the RFC 8785 canonical
  JSON serialization of an object, `signature` included.

> Note the difference: a signature is computed over the entry **without** its
> `signature` member, while the entry's `cid` is computed over the complete
> signed object, `signature` **included**.

## 4. The Group Document

### 4.1 What the group consists of

A group's data lives in three documents:

| Document | Kept | Holds |
|---|---|---|
| Roster | Permanently, append-only, hash-chained | Founding, policy, steward, acceptance, confirmation and revocation entries |
| Invitations | Append-only | Invitations and their revocations (section 5.1) |
| Applications | Temporary, rotatable | Pending applications, one per applicant (section 5.2) |

Only the roster decides membership. Invitations and applications help people
get into the roster; nobody checking membership reads them.

The roster is kept at the source. Invitations and applications are kept
wherever entries are received (section 4.7): at a group-aware source, at a
submission service, or, where there is neither, by the members handling
them.

The founder chooses the source when founding the group and names it in the
founding entry. It is a base URL, and the roster is at fixed paths under it
(section 4.2). It may be ordinary document storage, such as a PWS space or
any web host the founder can write to, or a server that understands groups
(section 4.7). How a founder obtains a place to host it is up to whoever
provides it.

### 4.2 The roster and its hash chain

The roster is a sequence of links. Each link places one entry:

```json
{
  "seq": 14,
  "prev": "sha256:2c26b46b68ffc68ff99b453c1d304134…",
  "entry": { "...": "..." }
}
```

- `seq` is the link's position: 0 for the founding entry, and one more for
  each later link.
- `prev` is the `cid` of the previous link, or `null` for link 0.
- `entry` is a signed entry (section 4.3), exactly as its signer made it.

Appenders (section 4.7) add entries to the roster in the order they choose.
The appender writes the link; it does not sign it, and does not need to.
Changing or removing any link changes the `cid` of every later one, so a
reader holding any part of the roster detects a rewrite of it.

**Order is the clock.** Each entry carries a `signedAt` time, but it is
informational only. Whether an entry has effect depends only on what comes
before it in the roster: a confirmation counts only if its signer was a
member, entitled to confirm, at the confirmation's position. A person whose
membership or stewardship has ended cannot sign an entry that counts, however
they date it.

**Invalid entries.** An appender SHOULD NOT append an entry that would have
no effect (section 6.3), but nothing depends on it. An invalid entry that is
appended stays in the chain, since removing it would break the chain, and has
no effect. Readers check every entry themselves.

**Duplicates.** An entry whose `cid` already appears earlier in the roster is
a duplicate, not a new action, and has no effect. Resubmitting the same
signed entry never repeats what it did: a member who leaves again, or
rejoins, signs a new entry. An appender SHOULD NOT append a duplicate; a
group-aware source or submission service refuses one with `409` and
`{"error": "duplicate_entry"}`.

**Roster files.** The roster is stored as JSON Lines (one link per line, in
`seq` order, UTF-8) in numbered **segments**, `<source>/roster/0.jsonl`,
`<source>/roster/1.jsonl`, and so on, so that any web host can serve it as
plain files:

- Each segment holds whole, consecutive links, and is at most 64 KiB, the
  response limit of section 6.1. Segments are bounded by size, not by number
  of links, since entries vary in size. An appender starts a new segment
  when the next link would take the current one past 64 KiB. No single link
  may exceed 16 KiB.
- Only the last segment grows. Once a later segment exists, an earlier one
  never changes.
- A small roster is a single segment, `roster/0.jsonl`, which is then the
  complete roster.
- **Finding the end.** A reader fetches the segment holding the last link it
  has verified (segment 0 the first time), then the following segments in
  turn, until one is not found (`404`). The last segment found is the end of
  the roster. Any other error means the roster could not be fetched, not that
  it has ended.
- Readers do not depend on the `Content-Type` a host gives a segment;
  `application/x-ndjson` or `application/jsonl` is preferred. The source
  MUST allow cross-origin `GET` (`Access-Control-Allow-Origin`), so that
  browser readers can fetch it, and SHOULD NOT let the last segment be
  cached for more than 5 minutes (section 6.1).

A group-aware source serves the roster the same way, as segment files.

### 4.3 Entries

Every entry is an RFC 8785 JSON object with these members:

| Member | Value |
|---|---|
| `type` | One of the entry types below |
| `group` | The `groupId`. Absent in the founding entry, whose `cid` is the `groupId`. |
| `signer` | The DID that signed the entry (`did:key` or `did:web`) |
| `signedAt` | RFC 3339 UTC time. Informational only (section 4.2). |
| `signerKey` | REQUIRED when `signer` is a `did:web`, absent for a `did:key`: the `Multikey` public key (`publicKeyMultibase`) the entry was signed with |
| `signature` | Unpadded base64url Ed25519 signature by `signer` over the entry's RFC 8785 canonical JSON, `signature` omitted |

Roster entry types:

| `type` | Signed by | Further members | Effect |
|---|---|---|---|
| `clist-group-founding` | The founder | `version`, `nonce`, `source`, `policy` | Starts the group. Its `cid` is the `groupId`; it is also the founder's acceptance, and makes the founder a steward. |
| `clist-group-policy` | A steward | `policy` (the fields that change) | Replaces the named policy fields. |
| `clist-group-steward` | A steward | `appointee` (a member's DID) | Makes that member a steward. |
| `clist-group-resignation` | A steward | — | The signer stops being a steward. |
| `clist-group-acceptance` | The person joining | — | In an open group, makes the signer a member. In a closed group, awaits confirmation. |
| `clist-group-confirmation` | A member entitled to confirm | `acceptance` (its `cid`) | Makes the acceptance's signer a member. |
| `clist-group-revocation` | The member, or a steward | `acceptance` (its `cid`), optional `reason` | Ends that membership. |

A `reason`, and any other free text in an entry, is untrusted display text of
at most 500 characters.

An example confirmation:

```json
{
  "type": "clist-group-confirmation",
  "group": "sha256:Qm5hZ3VvZnRoZWdyb3VwZm91bmRpbmdlbnRyeQ…",
  "signer": "did:key:z6MkSteward…",
  "signedAt": "2027-01-20T14:30:00Z",
  "acceptance": "sha256:4b227777d4dd1fc61c6f884f48641d02…",
  "signature": "<unpadded base64url Ed25519 signature>"
}
```

**Signed objects.** Every RFC 8785 object this specification defines carries
a REQUIRED `type`, covered by its signature, so that one kind of signed
object can never be taken for another (RFC 8725 section 3.11): the roster
entry types above, `clist-group-fork` (section 4.8),
`clist-group-invitation` and `clist-group-invitation-revocation` (section
5.1). A reader checks `type` before anything else, and rejects an object
whose `type` is missing or is not one expected where it is used.

**`did:web` signers.** A `did:web` identity can change its keys; a
`did:key` cannot. So that rotating a key never turns earlier, valid entries
invalid, an entry signed under a `did:web` names the key it was signed with
in `signerKey`, and readers verify the signature against that key, not
against the DID document as it stands when they read the roster. The
appender checks, before it appends the entry, that `signerKey` is listed
under the DID document's `authentication`, and MUST NOT append it otherwise;
readers do not resolve the DID document again. A membership belongs to the
DID, not the key: after the member rotates their key, they sign later
entries (such as their own revocation) with the new key, and their
membership carries on. The cost is that readers rely on the appender's check
at the time of appending (section 9).

**Signature formats for `memberDid`.** The `memberDid` key signs only two
kinds of thing: RFC 8785 canonical JSON objects defined by this
specification, and RFC 9421 HTTP request signatures
(`service-authentication.md` section 7, including `individual-access.md`
access requests). These formats cannot be mistaken for one another.
Implementations MUST NOT use the `memberDid` key to sign anything in any
other format.

### 4.4 Stewards

- The founder is the first steward.
- A steward may appoint any current member as a steward
  (`clist-group-steward`).
- A steward may resign at any time (`clist-group-resignation`). A steward
  whose membership ends, by leaving or by expulsion, stops being a steward.
- A group whose last steward resigns or leaves is **stewardless**, and stays
  so: nobody is left who can appoint one. Its policy can no longer change,
  and nobody can expel a member. It carries on under the policy it has,
  with every member entitled to invite and to confirm (section 5). How a
  stewardless group might choose new stewards is left to future work
  (section 10).

A steward signs as themself, not as the group. Stewards have no key beyond
their own member key.

### 4.5 Joining, confirming and leaving in the roster

- **Open group.** A person joins by having their acceptance appended. No
  invitation or confirmation is needed.
- **Closed group.** A person joins when an existing member, entitled to
  confirm, confirms their acceptance. Who is entitled:
  - in a group with stewards, a steward, or any member if the policy's
    `confirmBy` is `"members"`;
  - in a stewardless group, any member. None is required to.

  A member cannot confirm their own acceptance. The acceptance and its
  confirmation are appended together, the confirmation in the link right
  after the acceptance (section 5.3). An acceptance in a closed group that is
  not confirmed in the next link has no effect, so the roster never holds a
  person waiting to be confirmed; people waiting are in the applications list
  (section 5.2).
- **Leaving.** A member leaves by signing a revocation of their own
  acceptance (section 5.5). It cannot be imposed by anyone but a steward.
- **Expulsion.** In a group with stewards, a steward may sign a revocation of
  another member's acceptance. This is the only way a member can be removed.
  A stewardless group cannot expel anyone.
- **One membership per identity.** A DID has at most one current acceptance
  at any time. A further acceptance by the same DID while one is current has
  no effect.
- **Rejoining.** A former member may join again with a new acceptance, on the
  same terms as anyone else. An acceptance that already appears earlier in the
  roster is a duplicate and has no effect a second time (section 4.2).

Once a member is confirmed, how they came to be invited no longer matters:
revoking their invitation, or the inviter leaving, changes nothing about
their membership (section 5.1).

### 4.6 Public and private groups

The policy's `visibility` is one of:

- `public`: members may join under any eligible identity, including a
  personal `did:web`.
- `private`: every acceptance MUST be signed by a `did:key`, which CList
  makes for that group alone (section 5.3). Readers treat an acceptance by
  any other kind of DID as having no effect. A private group MAY leave
  `name` and `description` out of its policy, and pass them on with its
  invitations instead.

In both cases the roster itself is readable by anyone who knows where it is.
With dedicated keys, it shows who holds which key in the group, but not who
those people are elsewhere. It does show how many members there are, when
each joined, who confirmed whom, and the group's policy (section 9).

Using a membership—signing in to a service with a group's member key, or
presenting it to a host as evidence—tells the recipient that this key is a
member of this specific group, in a private group as in a public one (G5).

### 4.7 Storage, appenders, mirrors and freshness

A group can exist without any server that understands what a group is. The
roster format and the rules for reading it (section 6.3) are the same
however the roster is stored and written; what differs is how entries reach
it. There are three arrangements:

- **Direct.** The source is ordinary storage, such as a PWS space or any web
  host that serves files. Appenders write segments with the storage's own
  interface (for example WebDAV or the PWS API). A member without write
  access hands their signed entry to an appender by any means: chat, email
  or a shared inbox. There are no group endpoints, and invitations and
  applications travel the same way.
- **Mediated.** The source is ordinary storage, and the policy's `submit`
  names a **submission service** that receives signed entries, invitations
  and applications. It queues them and limits submissions per identity. It
  need not check entries; it reads the roster only to see who may list
  invitations and applications. Appenders collect entries from it and write
  them to the source. Members need no account with the storage.
- **Group-aware.** The source is a server that implements the endpoints
  below. It checks entries as it receives them and appends them itself, as
  the group's appender.

A group can move from one arrangement to another, by a policy entry changing
`submit`, without changing its identity, as long as its source stays the
same. Moving to a new source is a fork (section 4.8).

- **Appenders.** Who may write to the source is set by the storage, not by
  the roster: being a steward does not give write access, and write access
  does not make anyone a steward or a member. An appender has no authority
  over the group. It decides only the order of entries, and every reader
  checks each entry's effect for itself (section 6.3).
- **Several appenders.** A group may have several appenders. They MUST
  write with conditional requests (`If-Match` on the last segment's `ETag`,
  or the storage's equivalent) and retry on conflict, or agree that one of
  them writes at a time, so that no link is lost or duplicated. An appender
  MUST check, before writing, that the `seq` and `prev` of its link follow
  the roster as it now stands.
- **A lost appender.** If an appender stops working, whoever controls the
  storage grants write access to another. The group needs to fork only if
  the storage itself is lost or nobody willing to append can be given
  access.
- **Source of truth.** The roster at the source named in the founding entry
  is authoritative.
- **Mirrors.** The policy's `mirrors` lists other locations that serve
  read-only copies, refreshed from the source. Mirrors are never written to
  directly, and never append entries of their own.
- **Prefix rule.** A reader accepts a copy from anywhere only if its link 0
  entry has the expected `groupId` as its `cid` (or, for a fork, its chain
  contains the expected fork entry; section 4.8), every `prev` links up, and
  it is consistent with the source: when the source can be reached, a copy
  MUST be a prefix of the source's roster.
- **No rollback.** A reader keeps, for each group it follows, the highest
  `seq` it has verified and that link's `cid`, and rejects any copy that is
  shorter or that does not contain that link at that position. This record is
  kept, not cached: the 5-minute limit of section 6.1 does not apply to it. A
  copy that conflicts with it is reported to the reader's administrator or
  user, and the reader treats membership as unverifiable until they resolve
  it.
- **Where entries go.** The policy's `submit` says where members send
  entries, invitations and applications:
  - `"source"` (the default): the source is group-aware, and the routes
    below are under its base URL;
  - a URL: a submission service, with the same routes under that URL,
    except that it does not serve the roster;
  - `"none"`: direct; appenders write with the storage's own interface, and
    members hand entries to them by other means.
- **`submit` is not consent.** Naming a destination in the policy does not
  authorize CList to send anything there. CList sends an entry, invitation,
  application or any request that identifies the user only when the user
  acts, shows the destination when it is not the source, and never sends
  anything because `submit` has changed (G6). A policy entry changing
  `submit` takes effect for the group's record, not as permission from the
  user.
- **Endpoints.** Under the base URL `submit` gives, written `<submit>` in
  this specification. A group-aware source serves all of them; a submission
  service serves all but the roster files, and MAY leave the checks described
  in section 5 to confirmers and readers. Either is called the **receiver**
  below. In a direct group there is no receiver: wherever this specification
  sends something to one of these routes, the member hands it instead to a
  member or appender who deals with it, by chat or inbox, and that person
  makes the checks a receiver would.

| Path | Method | Who | Section |
|---|---|---|---|
| `/roster/<k>.jsonl` | `GET` | Anyone (group-aware source only) | 4.2 |
| `/roster` | `POST` | Anyone, RFC 9421-signed | 4.7 |
| `/invitations` | `POST` | Members entitled to invite | 5.1 |
| `/invitations` | `GET` | Members | 5.1 |
| `/invitations/<cid>` | `GET` | Anyone holding the `cid` | 5.1 |
| `/applications/<memberDid>` | `PUT`, `GET`, `DELETE` | That applicant | 5.2 |
| `/applications/` | `GET` | Members entitled to confirm | 5.2 |

A `POST` to `/roster` carries one entry, or an array of entries to be
appended consecutively (such as an acceptance followed by its confirmation),
and MUST be RFC 9421-signed by the signer of one of them, so that the
receiver can limit submissions per identity. A group-aware source responds
with the new links' `seq` and `cid`; a submission service responds `202`
with `{"status": "queued"}`, and the entries appear in the roster when an
appender writes them. Requests marked "Members" or "entitled" are RFC
9421-signed, and the receiver checks the signer against the roster. Errors
use
`{"error": "<code>", "error_description": "<text>"}`. These routes MUST NOT
accept `service-token` bearer authentication in place of RFC 9421
(`service-authentication.md` section 6), because entries and requests must
be signed with the member's own key.

### 4.8 Forking

If the source becomes unavailable, or part of a group wants to go its own
way, a current member may **fork** the group. A fork continues the roster
from a chosen link at a new source. It does not replace the original, which
carries on if it can.

The member appends a fork entry to their own copy of the roster, right after
the link it continues from:

```json
{
  "type": "clist-group-fork",
  "group": "sha256:<groupId of the group being forked>",
  "signer": "did:key:z6MkMember…",
  "signedAt": "2027-06-01T09:00:00Z",
  "continues": "sha256:<cid of the last link continued from>",
  "kind": "recovery",
  "source": "https://spaces.example.net/groups/wg-open",
  "reason": "The original source has been unreachable since May.",
  "signature": "<unpadded base64url Ed25519 signature>"
}
```

- `kind` is `"recovery"` (the source is unavailable) or `"split"`. `reason`
  is untrusted display text.
- The fork's roster is the original roster up to and including the link
  `continues` names, followed by the fork entry, served from the new
  `source`. Its `groupId` is the fork entry's `cid`. Entries after it carry
  that new `groupId` in `group`.
- The fork entry is valid only if its signer is a current member at the link
  it continues from, and, where the policy's `forks` is `"recovery"`, its
  `kind` is `"recovery"`.
- **History, not membership.** A fork inherits the original's policy in
  force at the fork point, and its entries up to that point as history. It
  does not inherit its members or stewards. Each person's acceptance was
  consent to join the group it names, by `groupId`, and nobody is a member of
  a fork they did not sign up to. Being listed in the history a fork carries
  does not make anyone a member of it.
- **The forker founds the fork.** The fork entry's signer becomes the fork's
  first member and its first steward, exactly as a founder does (section
  4.4). The original's stewards have no role in the fork unless the forker
  appoints them after they join.
- **Joining a fork.** Anyone else becomes a member only with a new
  acceptance naming the fork's `groupId`. A person who was a current member
  at the fork point becomes a member by that acceptance alone, without an
  invitation or confirmation, even in a closed group, if they sign it with
  the same DID they held in the original. Anyone else joins on the fork's
  own terms.
- **Expelled members can fork from earlier.** Nothing stops a former member,
  including one who was expelled, from forking from a link before their
  membership ended. The result is a new group with its forker as steward; it
  takes nobody with it, since every member must join it themselves.
- **Discoverability.** Because nobody is carried into a fork, a fork starts
  with one member, and the people it hopes to gather must learn of it and
  join. This cost is accepted, so that no one is ever enrolled in a group
  without their knowledge or consent.
- **Choosing a lineage.** Each reader, member and host decides which lineage
  it follows, by which `groupId` it is configured with. Nothing switches a
  reader automatically. A host keeps the original until its administrator
  chooses otherwise, and CList asks its user before following a fork. Under a
  `"recovery"`-only policy, a reader SHOULD follow a fork only once it has
  itself been unable to reach the original source. Several forks of one group
  may exist; each is a separate group from the point of the fork.

### 4.9 Referring to a group

Wherever a group is referenced—a service's ACL, a host's evidence entry
(`individual-access.md` §4), an invitation, a CList account record—the
reference carries the `groupId` with a location hint:

```json
{
  "group": "sha256:Qm5hZ3VvZnRoZWdyb3VwZm91bmRpbmdlbnRyeQ…",
  "at": "https://pws.example.org/groups/wg-open"
}
```

A reader fetches the roster from `at`, or from the source and mirrors it
names, and checks it against `group` (section 4.7). A reader MUST NOT take
a group's location from anything a member sends when checking that member.

## 5. Invitations, Applications and Consent

### 5.1 Invitations

In a closed group, an invitation lets a person apply. It is a catalyst only:

```json
{
  "type": "clist-group-invitation",
  "group": "sha256:Qm5hZ3VvZnRoZWdyb3VwZm91bmRpbmdlbnRyeQ…",
  "signer": "did:key:z6MkInviter…",
  "signedAt": "2027-01-18T12:00:00Z",
  "nonce": "b3V0b2ZibHVlYnV0dGVy",
  "invitee": null,
  "maxUses": 1,
  "signature": "<unpadded base64url Ed25519 signature>"
}
```

- `invitee` is the DID of the person invited, or `null` for an open-ended
  invitation, which anyone holding it may use.
- `maxUses` (open-ended invitations only) limits how many different people
  may apply with it. An invitation for one person whose DID is not yet known
  is an open-ended invitation with `maxUses: 1`. If absent, the policy's
  `applications.defaultMaxUses` applies. How uses are counted is described
  in section 5.2.
- Who may invite: stewards, or any member where the policy's `inviteBy` is
  `"members"`; in a stewardless group, any member.
- Invitations carry no expiry. An invitation ends when its issuer revokes it
  (a `clist-group-invitation-revocation` entry naming its `cid` in
  `invitation`, signed by the issuer), or when the issuer stops being entitled
  to invite, for example by leaving the group.
- An invitation ending only stops new applications. It never changes the
  status of anyone already confirmed.

The inviter's client submits the invitation to `<submit>/invitations`
(section 4.7), where the receiver checks the signer's entitlement against
the roster, and then delivers it to the invitee:

1. **Direct.** When the invitee's `memberDid` is known, by chat or a PWS
   inbox.
2. **Invite link.** Otherwise, as a link to the user's configured CList
   origin, with `{group, at, invitation}` encoded as unpadded base64url in
   the **URL fragment** (`#invite=…`)—never in the URL path or query string,
   and never logged (`service-authentication.md` section 11.1). Anyone who
   sees the link can use it, so a link meant for one person uses
   `maxUses: 1`.

When the invitee opens an invite link in CList:
- If CList is opened from `file://`, it MUST refuse to redeem the invite
  (`service-authentication.md` section 10.5).
- If the user is not yet logged in or registered, they initialize a CList
  account first (`kvstore.js`, either hosted or `"Local - nothing leaves your
  computer"` mode via `kvstore-local.js`). Local-mode users can store `Group`
  account records in IndexedDB for offline inspection or export, though
  fetching the roster and applying require network connectivity.
- CList MUST NOT fetch the roster or contact any remote host until the user
  explicitly chooses to inspect or accept the invitation (Principle 7).

`GET <submit>/invitations/<cid>` returns the invitation and whether it is
still usable, so an invitee can check before applying. Only members may list
the whole invitations document, since it names invitees and inviters.

### 5.2 The applications list

To keep the permanent roster free of unconfirmed requests, a closed group
takes applications in a separate list, kept by its receiver (section 4.7).
The list is not part of the group's record: the receiver may rotate or
discard it, and expired or confirmed applications leave it.

An applicant files one application with an RFC 9421-signed
`PUT <submit>/applications/<memberDid>` (the DID percent-encoded), signed by
that `memberDid`:

```json
{
  "acceptance": { "type": "clist-group-acceptance", "...": "..." },
  "invitation": { "type": "clist-group-invitation", "...": "..." }
}
```

The receiver accepts it only if:
- the acceptance is validly signed by the DID in the path, names this group,
  and that DID is not already a member;
- the invitation is validly signed, names this group, has not ended (section
  5.1), and is addressed to the applicant or open-ended with uses left
  (below);
- the list holds fewer than `applications.maxPending` applications, and the
  requesting address is within the receiver's own per-address rate limit.

Because the list is keyed by identity, a second `PUT` by the same applicant
replaces the first; it never adds another. An application expires after
`applications.expiryDays`. The applicant may check it with `GET` or withdraw
it with `DELETE` on the same path.

**Counting uses.** The purpose of `maxUses` is to limit how many different
people an open-ended invitation can bring to the point of confirmation. So
when an application cites an open-ended invitation, the receiver counts the
different applicants that invitation has already been used by, and refuses
the application if that would exceed `maxUses`. An applicant replacing
their own application with a second `PUT` is the same use, not a new one.
This specification does not prescribe how the count is kept, or whether an
application that expires or is withdrawn gives its use back;
implementations may differ. Whatever is done, the count must outlast
rotation of the list, so that discarding old applications does not renew
an invitation's uses.

Counting uses is part of managing applications, not a condition of
membership. It needs coordination wherever applications are received: at
the receiver, or, in a direct group, among the members who deal with
applications. Readers do not count uses, and a confirmation appended after
an invitation's uses ran out still has effect: as with the invitation
itself (section 5.3), the confirmation is the confirmer's word.

If the application's invitation ends while it is waiting, the receiver stops
offering it for confirmation, and a `GET` by the applicant returns
`{"error": "invitation_ended"}` with a description saying the invitation is
no longer valid.

Open groups do not use the list: acceptances go straight to the roster,
limited by the policy's `joinRateLimit`.

### 5.3 Joining with active consent

To join, the user chooses which identity (`memberDid`) to present:

- **Default (recommended), and REQUIRED for a private group:** CList
  generates a fresh **shared identity** (`did:key`,
  `service-authentication.md` section 4.3) dedicated to this group and stores
  its private key inside the new `type: 'Group'` account record, so the
  user's membership cannot be linked to their other identities.
- **Optional, public groups only:** The user selects their personal
  `did:web` identity (`identity-did.md`), signing with the encrypted Ed25519
  key already stored in their KVStore under `_did_identity_key`.

The user's client then:

1. Fetches the roster (section 6.1) and shows the user the group's name,
   description and policy, including whether it is private, whether it has
   stewards, and that the roster shows members' keys and who confirmed whom
   (G5).
2. On the user's agreement, signs an acceptance:

```json
{
  "type": "clist-group-acceptance",
  "group": "sha256:Qm5hZ3VvZnRoZWdyb3VwZm91bmRpbmdlbnRyeQ…",
  "signer": "did:key:z6MkMember…",
  "signedAt": "2027-01-20T14:00:00Z",
  "signature": "<unpadded base64url Ed25519 signature by memberDid>"
}
```

3. Saves the `type: 'Group'` account record (section 5.4).
4. For an open group, submits the acceptance to `<submit>/roster`; once it
   is appended, the user is a member. For a closed group, files an application
   (section 5.2), and CList shows the membership as waiting for
   confirmation.
5. **Confirmation (closed groups).** A member entitled to confirm (section
   4.5) fetches the applications list, and for each application they choose
   to confirm:
   - checks the acceptance and the invitation as a receiver would (section
     5.2), and checks whether the applicant is a former member a steward
     expelled, in case they do not mean to readmit them;
   - signs a confirmation naming the acceptance's `cid`;
   - submits the acceptance and the confirmation together to
     `<submit>/roster`, to be appended consecutively (section 4.5).

   A confirmer MUST NOT confirm an acceptance that is not backed by a valid
   invitation. Nobody checking membership re-checks this: the confirmation
   is the confirmer's word that it was. Declining is simply not confirming;
   the application expires.

CList learns of the confirmation by fetching the roster, and then shows the
user as a member.

### 5.4 The Group account record

A membership is saved as a standard encrypted `type: 'Group'` KVStore account
record (`accounts-structure.md`) under key `group:<groupId>`:

```json
{
  "type": "Group",
  "instance": "sha256:Qm5hZ3VvZnRoZWdyb3VwZm91bmRpbmdlbnRyeQ…",
  "title": "Working Group on Open Learning",
  "permissions": "ed",
  "id": "did:key:z6MkMember…",
  "memberPrivateKey": "<encrypted/JWK Ed25519 key; omitted for did:web>",
  "at": "https://pws.example.org/groups/wg-open",
  "acceptance": { "...": "..." },
  "status": "member",
  "rosterHead": { "seq": 41, "cid": "sha256:…" },
  "hostMemberships": [
    { "host": "https://kvstore.example.org", "since": "2027-01-25T10:00:00Z" }
  ],
  "presentedTo": ["https://pws.example.org"]
}
```

- `instance` equals `groupId` (`instanceFromKey: true`), `title` defaults to
  the policy's `name` (user-editable in `account-form.js`), `permissions`
  carries the CList capability flags unlocked by the group (such as `e` for
  Collab, `d` for Discussions, `w` for PWS publishing), and `id` holds
  `memberDid`.
- `status` is `"applied"` while the application waits in the applications
  list (section 5.2), and `"member"` once the acceptance takes effect in the
  roster.
- `rosterHead` is the no-rollback record of section 4.7 for this client.
- Cryptographic and bookkeeping fields (`memberPrivateKey`, `at`,
  `acceptance`, `status`, `rosterHead`) are declared with `inputType:
  'hidden'` in `window.CList.schemas['Group']` so they round-trip untouched
  across account edits (`accounts-structure.md`).
- `hostMemberships` (optional, also `inputType: 'hidden'`) lists the hosts
  where this `memberDid` was used to request host membership
  (`individual-access.md` §10.2), with the time each began, so leaving the
  group (section 5.5) can offer to withdraw from them first.
- `presentedTo` (optional, also `inputType: 'hidden'`) lists the service
  origins and peer DIDs where this membership has been used (section 7), so
  that leaving the group can tell them (section 5.5).

A founder's or steward's record is the same: stewardship is a fact in the
roster, not something the record holds, and stewards sign with their member
key.

> **Design note on W3C Verifiable Credentials.** A confirmed acceptance in the
> roster plays a role like a W3C Verifiable Credential: it shows consent by
> the holder and attestation by a member. CList uses RFC 8785 canonical JSON
> rather than JSON-LD VCs to avoid `@context` resolution and RDF graph
> canonicalization (`URDNA2015`/`RDFC-1.0`), preserving zero-dependency
> browser execution.

### 5.5 Leaving a group, and expulsion

- **Leaving (unilateral opt-out).** A user leaves by deleting the
  `type: 'Group'` account record (`group:<groupId>`) in CList's Accounts
  panel (`account-panel.js`):
  1. **Revocation.** CList signs a revocation of the user's own acceptance
     with the `memberDid` key:

     ```json
     {
       "type": "clist-group-revocation",
       "group": "sha256:Qm5hZ3VvZnRoZWdyb3VwZm91bmRpbmdlbnRyeQ…",
       "signer": "did:key:z6MkMember…",
       "signedAt": "2027-03-01T09:00:00Z",
       "acceptance": "sha256:<cid of the member's acceptance>",
       "signature": "<unpadded base64url Ed25519 signature>"
     }
     ```

     CList submits it to `<submit>/roster`, and, by RFC 9421-signed `POST`
     authenticated as `memberDid`, offers to send it to the hosts in
     `hostMemberships` (after offering to withdraw from them), the
     destinations in `presentedTo`, and any active `collab` or `discussions`
     sessions. The user's choice to leave authorizes these sends; each
     recipient already knows of this membership, so it learns nothing new.
     Sending is fire-and-forget: leaving does not wait for any recipient,
     the receiver or appender included.
  2. CList deletes `group:<groupId>` from the user's encrypted KVStore. When
     `memberDid` is a dedicated `did:key`, this removes this client's copy of
     `memberPrivateKey`. Copies may survive elsewhere, for example in an
     earlier account export or backup, so deletion alone is not a proof of
     departure; the revocation is.
     When `memberDid` is the user's personal `did:web`, deleting the `Group`
     account record removes the group membership while leaving
     `_did_identity_key` (`identity-did.md`) intact for other services.
     Rotating `_did_identity_key` does not end the membership: it belongs to
     the DID, not the key (section 4.3). Only the revocation ends it.
     Deleting the record (and with it `memberPrivateKey`) orphans any host
     membership bound to that `memberDid`
     ([individual-access.md](individual-access.md) §10.2) unless CList first
     offers to withdraw from those hosts.
- **Honouring a revocation.** A revocation signed by the member it concerns
  is self-authenticating. A service or peer holding a valid one, however it
  arrived, MUST stop treating that membership as current (G2), whether or not
  the roster yet contains it. For a `did:web` member, a revocation not yet
  in the roster has had no check by an appender, so the recipient checks
  itself that its `signerKey` is under the DID document's `authentication`,
  or was the key of an entry by that member already in the roster. A host
  where the member holds a host membership
  through the group MAY end it (`individual-access.md` §10.2), but is not
  required to.
- **If nobody appends it.** A departure takes effect without the roster. A
  reader that holds a self-signed revocation not yet in the roster SHOULD
  submit it to the group (section 4.7).
- **Expulsion.** A steward removes a member by signing a revocation of that
  member's acceptance and submitting it to the roster. Only roster-appended
  steward revocations count: unlike a member's own, a steward's revocation
  has effect only at its position in the roster, where the steward's
  entitlement can be checked.

## 6. Verification Rules

Every service and peer client verifies group membership using the same
deterministic rules (implemented in pure browser/service JavaScript without
external cryptographic dependencies).

### 6.1 Safe network fetching

Location hints and `source` and `mirrors` locations come from unverified
client or remote input. Every HTTP fetch of a roster, an invitation or a
`did:web` document MUST obey `service-authentication.md` section 8:

- HTTPS only (except local loopback services during local testing);
- refuse loopback, private, link-local, unique-local, and non-public IP
  addresses;
- do not follow redirects;
- timeout of 5 seconds or less and response body cap of 64 KiB per response
  (a roster longer than that is kept in several segments, fetched one at a
  time; section 4.2);
- bounded cache with short TTL (at most 5 minutes, matching
  `service-authentication.md` section 7.5). The no-rollback record of
  section 4.7 is kept, not cached.

### 6.2 Verifying membership, in order

Given `(groupId, at, authenticatedMemberDid)`, where `groupId` and `at` come
from the checker's own configuration:

1. **Authenticate the caller first.** `authenticatedMemberDid` MUST already be
   established by `service-authentication.md` (via an RFC 9421 signed request
   or a `clist.auth.*` WebSocket handshake). Never trust an unauthenticated
   DID.
2. **Apply issuer trust and host agreements.** If `authenticatedMemberDid` is
   a `did:web` identity, the service MUST verify that its issuer is trusted
   under the rules of the route being used before resolving the DID document.
   For an ordinary service route, that is the service's local `allowlist`
   (including any active host agreements; `host-agreements.md` section 5.3.4).
   For an individual access request, it is that route's own rule, which
   accepts any issuer (`individual-access.md` §5 and §10.2).
3. **Fetch and check the roster.** Fetch the roster's segments, or those
   added or grown since the checker's last fetch, under sections 4.2 and 6.1.
   Check the chain and apply the prefix and no-rollback rules of section 4.7.
4. **Work out the group's state** by reading the roster from link 0 under
   section 6.3. A checker MAY keep the state it worked out and continue from
   where it left off.
5. **Check membership.** `authenticatedMemberDid` is a member if it is the
   `signer` of an acceptance that is current at the last link.
6. **Check revocations held outside the roster.** Reject if the checker holds
   a valid self-signed revocation (section 5.5) of that acceptance.

If any step fails, the service refuses group access (`403 Forbidden` over HTTP,
or close code `4403` over WebSocket).

### 6.3 Reading the roster

A reader works through the roster in order, keeping:
- the **policy** in force;
- the set of **stewards**;
- each **acceptance** that has taken effect, by `cid`, with its signer and
  whether it is **current** or **ended**.

A DID is a **current member** at a position if it signed an acceptance that
is current just before that position.

**Link 0** MUST be a `clist-group-founding` entry with `version` `"2.0"`,
validly signed, whose `cid` is the `groupId` (for a fork, see section 4.8).
Its `policy` is completed with the defaults of section 8. Its signer becomes
a current member, with the founding entry's `cid` as their acceptance, and a
steward.

For each later link, the reader checks that `prev` is the previous link's
`cid`, that `type` is a roster entry type, that `group` is this group's
`groupId` (or, for links before a fork entry, the `groupId` they were made
under), that its `cid` has not appeared earlier (section 4.2), and that the
signature verifies: against the key in `signer` for a `did:key`, or against
`signerKey` for a `did:web` (section 4.3). Reading the roster never
resolves a DID document. An entry that fails any check has no effect.
Otherwise, by `type`:

| `type` | Has effect only if | Effect |
|---|---|---|
| `clist-group-policy` | the signer is a steward | the fields given replace those in force |
| `clist-group-steward` | the signer is a steward, and `appointee` is a current member | `appointee` becomes a steward |
| `clist-group-resignation` | the signer is a steward | the signer stops being a steward |
| `clist-group-acceptance` | the signer has no current acceptance, and, in a `private` group, the signer is a `did:key` | open group, or in a fork a signer eligible under section 4.8: current; closed group: current only if the next link is a confirmation of it that has effect, otherwise none |
| `clist-group-confirmation` | `acceptance` names the acceptance in the previous link, that acceptance meets its own conditions and has a different signer, and the signer is a current member entitled to confirm (section 4.5) | that acceptance becomes current |
| `clist-group-revocation` | `acceptance` names a current acceptance, and the signer is that acceptance's signer or a steward | the acceptance is ended; if its signer was a steward, they stop being one |
| `clist-group-fork` | it is the fork point of the fork being read (section 4.8), and its signer is a current member | see below; none otherwise |

**At the fork point.** When reading a fork's roster, the reader, on reaching
the fork entry, first records as **eligible** every DID that is a current
member just before it, and then resets its state: the policy in force is
kept, every acceptance is ended, and the fork entry's signer becomes the
only current member, with the fork entry's `cid` as their acceptance, and
the only steward. From there on, entries must name the fork's `groupId`. An
acceptance by an eligible DID becomes current at once; any other follows the
fork's policy. Entries before the fork point are read as history, exactly as
they were in the original.

Each entry is judged under the policy in force at its position. A change of
policy does not reach back: switching a closed group to open does not make
earlier unconfirmed acceptances current, and switching it to closed does not
end any membership.

### 6.4 Offline and peer-to-peer checks

A peer that cannot reach the source or a mirror may accept, from the member
themself, a copy of the roster ending at or after their membership took
effect, checked under sections 4.7 and 6.3. This shows that the member was
admitted. It cannot show that they have not since left or been expelled. A
peer relying on it SHOULD say so to its user, and SHOULD check the roster
again once it can.

## 7. Service Integration

Because a `type: 'Group'` KVStore record holds (or references via
`_did_identity_key`) a standard local Ed25519 signing key, clients authenticate
to every service using their standard `service-authentication.md` account
signer for `memberDid`—requiring zero changes to service authentication
layers. The service then checks the roster itself (section 6.2); the client
sends nothing beyond its authenticated request.

- **Separate identities, separate scopes:** Host membership
  (`did:web:<host>:users:<id>`, `individual-access.md` §7) governs general
  account access on a host, whereas group resource authorization (this
  section) applies strictly to requests authenticated as the group's
  `memberDid` (`did:key` or `did:web`). A service token issued to a host
  member account does not satisfy a group ACL, and host membership is not
  required to present `memberDid` to a service.
- **Service key-user policy:** A `memberDid` that is a `did:key` is a key user
  at every service (`service-authentication.md` section 5), so that service's
  key-user policy and limits apply. Consequently, a service configured to
  reject `did:key` callers cannot grant group ACL access to members who joined
  with a dedicated `did:key` (unless a future private key-binding extension is
  used; see section 10).
- **Consent for each destination (G6):** Joining a group does not authorize
  using its membership anywhere. CList signs in to a service or peer with a
  group's `memberDid` only where the user has authorized it, for a stated
  purpose (CList first principle: local consent), and never merely because a
  service or peer was discovered, asked, or is reachable. Each destination is
  recorded in the record's `presentedTo` field (section 5.4).
- **Signed requests cover the action:** A signed request MUST cover every
  component that determines the action being authorized: the components
  `service-authentication.md` section 7.1 requires, plus any header that
  names a group. A service MUST reject a request in which such a component is
  present but not covered. Over a WebSocket, a group is named only on a
  connection already authenticated as `memberDid`, and applies to that
  connection alone.
- **Re-checking.** A service holding a connection or session open on the
  strength of a membership re-reads the roster at least every 5 minutes, and
  ends access when the membership ends there or when it receives the member's
  own revocation.

### 7.1 Portable Web Spaces (PWS)

- A space owner adds a group reference (`{group, at}`, section 4.9) to the
  space's access control list (ACL) with the granted capabilities (e.g.,
  `space/read`, `space/write`).
- The client authenticates its HTTP request using RFC 9421
  (`service-authentication.md` section 7.1) under `memberDid`.
- PWS runs section 6.2 for each group in the ACL that grants the capability
  requested, and grants access if `memberDid` is a current member of one.

### 7.2 Collaborative editors (`collab`)

- A document creator grants `doc/edit` or `doc/view` to a group reference in
  the document's root metadata.
- The client authenticates the WebSocket connection using `clist.auth.signature`
  (`service-authentication.md` section 11.2) under `memberDid`.
- Immediately after receiving `clist.auth.ok`, the client names the group
  under which it claims access:

```json
{
  "type": "clist.group.present",
  "group": "sha256:Qm5hZ3VvZnRoZWdyb3VwZm91bmRpbmdlbnRyeQ…"
}
```

- The `collab` server accepts it only if the document's metadata names that
  group, runs section 6.2 using the location in its own metadata, and binds
  the connection to the document session. It closes the socket with `4403`
  when a roster re-check shows the membership ended, or when it receives the
  member's own revocation (section 5.5).

### 7.3 Peer-to-peer chat (`discussions`)

- Peers use `sha256:<base64url(sha256(groupId))>` as the rendezvous topic for
  signaling and peer discovery, so the signaling server does not learn the
  `groupId` itself.
- Group rooms integrate directly with CList's two-step peer chat admission
  handshake (`identity-did.md`, *"Chat admission proofs"*): transport
  connection is not admission. Once a WebRTC data channel opens, the host
  issues a fresh challenge and the joiner signs the admission-domain proof
  (`clist-ws-auth-v1`) under `memberDid`.
- Consistent with CList's voluntary identity-sharing policy (`identity-did.md`),
  joining a group room under a dedicated `did:key` `memberDid` does NOT
  disclose the user's public `did:web` profile unless the user explicitly
  triggers **Share identity**.
- Each peer runs section 6.2 locally in the browser, or section 6.4 when it
  cannot reach the roster, before admitting the peer or displaying its
  messages, and drops the data channel if the remote peer's membership ends
  or it receives that peer's own revocation.

## 8. Group Template

CList's "New group" form (planned) builds the founding entry from this
template. Every policy field has a default; a founding entry that omits a
field takes the default.

| Field | Default | Meaning |
|---|---|---|
| `name` | `""` | Display name, untrusted, at most 100 characters. A private group may leave it empty (section 4.6). |
| `description` | `""` | Untrusted display text, at most 500 characters. |
| `membership` | `"closed"` | `"open"`: an acceptance is enough. `"closed"`: invitation and confirmation (section 4.5). |
| `visibility` | `"private"` | `"private"`: dedicated `did:key` identities only. `"public"`: any eligible identity (section 4.6). |
| `inviteBy` | `"stewards"` | `"stewards"` or `"members"`. In a stewardless group, members. |
| `confirmBy` | `"stewards"` | `"stewards"` or `"members"`. In a stewardless group, members. |
| `mirrors` | `[]` | Locations of read-only copies (section 4.7). |
| `submit` | `"source"` | Where members send entries, invitations and applications: `"source"` (a group-aware source), a submission service URL, or `"none"` (direct) (section 4.7). |
| `applications.maxPending` | `100` | Most applications waiting at once. |
| `applications.expiryDays` | `30` | Days before an unconfirmed application leaves the list. |
| `applications.defaultMaxUses` | `10` | Uses for an open-ended invitation that does not say. |
| `joinRateLimit.perHour` | `20` | Open groups: most acceptances appended per hour. |
| `forks` | `"any"` | `"any"`: recovery and split forks. `"recovery"`: recovery forks only (section 4.8). |

`source` is not a policy field: it is fixed in the founding entry, and moves
only by forking. Nested objects (`applications`, `joinRateLimit`) are
replaced whole by a policy entry that names them.

A complete founding link:

```json
{
  "seq": 0,
  "prev": null,
  "entry": {
    "type": "clist-group-founding",
    "version": "2.0",
    "signer": "did:key:z6MkFounder…",
    "signedAt": "2027-01-15T10:00:00Z",
    "nonce": "c2hvcnRicmVhZGFuZGJ1dHRlcg",
    "source": "https://pws.example.org/groups/wg-open",
    "policy": {
      "name": "Working Group on Open Learning",
      "description": "Shared reading and drafting group.",
      "membership": "closed",
      "visibility": "private",
      "inviteBy": "members",
      "confirmBy": "stewards",
      "mirrors": ["https://mirror.example.net/groups/wg-open"],
      "submit": "source",
      "applications": {
        "maxPending": 50,
        "expiryDays": 14,
        "defaultMaxUses": 5
      },
      "joinRateLimit": { "perHour": 20 },
      "forks": "any"
    },
    "signature": "<unpadded base64url Ed25519 signature>"
  }
}
```

- `version` MUST be `"2.0"`.
- `nonce` is at least 16 random bytes, unpadded base64url, so that two
  groups founded alike have different `groupId`s.
- The founder signs with the member key they will use in the group: in a
  private group, a dedicated `did:key`.

## 9. Known Limitations

- **Appenders and receivers can withhold.** An appender, a submission
  service or a group-aware source can refuse or delay entries—acceptances,
  confirmations, revocations—and readers cannot tell an entry withheld from
  one never sent. In a direct or mediated group, entries also wait until an
  appender next runs. A member's own revocation does not depend on any of
  them (section 5.5); everything else does. The remedy is another appender
  (section 4.7), or, if the storage is lost or nobody willing can write to
  it, a fork (section 4.8).
- **Appenders decide order.** Entries that arrive close together are
  appended in the order the appender chooses. Once readers have seen a link,
  nobody with write access can change what came before it without being
  detected (section 4.7), but a reader that first sees the roster after a
  rewrite cannot tell.
- **Staleness.** A copy, or a checker's cached state, can miss recent
  revocations. Checks are at most 5 minutes stale where the roster can be
  reached, and offline checks cannot show that a member has not left
  (section 6.4).
- **What the roster shows.** Anyone who can read the roster sees how many
  members there are, when each joined, who confirmed whom, which members are
  stewards, and the policy. Dedicated keys hide who members are elsewhere,
  not their place in the group (G5).
- **Using a membership discloses the group.** A service or host that checks
  a membership knows the group it checked (section 4.6).
- **A stolen member key is a stolen membership.** Whoever holds a member
  key can act as that member, including leaving. A `did:key` cannot be
  rotated: a member whose dedicated key is lost leaves (if they still can)
  and joins again with a new one. A `did:web` member can rotate their key
  and keep their membership (section 4.3).
- **Readers rely on appenders for `did:web` keys.** Readers verify a
  `did:web` entry against the `signerKey` it names, and only the appender
  checked, at appending, that the key belonged to the DID (section 4.3). A
  hostile appender could append entries signed with a key the member has
  since rotated away, for example after it leaked. Members who need to rule
  this out use a dedicated `did:key`, which is the default.
- **Forks start empty.** A fork carries the original's history but none of
  its members (section 4.8), so people must learn of a fork and join it.

## 10. Open Questions

- **Group decision mechanisms.** How a group might decide things
  collectively—choose stewards for a stewardless group, change its policy,
  expel someone—is left for future work. Any such mechanism would add entry
  types; readers that do not understand them treat them as having no effect.
- **Confirmation by members in groups with stewards.** The template's
  `confirmBy` lets a group choose, defaulting to stewards only. Whether that
  default is right is undecided.
- **Consent to stewardship.** An appointment takes effect without the
  appointee's signature, though they may resign at once. Whether it should
  need their countersignature is undecided.
- **Stewards expelling stewards.** A steward can expel any member, another
  steward included. Whether to limit this is undecided.
- **Nested groups.** Whether a group can be a member of another, and what
  that would mean for confirmation and expulsion.
- **Group content encryption (deferred).** An earlier draft let private
  groups encrypt content with a shared group key wrapped separately for each
  member. If this is revived, wrapped keys must not reveal more than the
  roster already does, and the acceptance would need to carry an encryption
  key.
- Whether high-churn `discussions` rooms should optionally support IETF MLS
  (RFC 9420) as an alternative encryption profile when per-message forward
  secrecy and post-compromise security are required alongside external WASM/JS
  dependencies.
- Whether to add a private key-binding extension, so that a host's kvstore
  can confirm to its own services (without publishing the link) that a
  `did:key` `memberDid` belongs to one of its member accounts, letting
  services that reject key users still honour group ACLs for those members
  (`individual-access.md` §11). Deferred: it needs a new kvstore route,
  service changes, and discloses the link to the host's services.

## 11. Changes from the 1.0 Draft

The 1.0 draft (2026-12-31) gave each group a key and DID, published a signed
manifest of policy and revocations, and proved membership with a chain of
capability tokens from the group key through stewards to the member. Review
found that:

- invitation expiry could end memberships, or could be evaded by backdating;
- a group without stewards could not keep its manifest current, so its
  memberships eventually stopped verifying;
- only a steward could publish a departure or revocation, so a group
  without stewards could not record either;
- the group key had to be held by someone, and an "ownerless" group rested
  on its creator's word that they had deleted it.

Version 2.0 makes the group a single append-only document in which every
entry is a person's signature, judged by its position. Group DIDs, group
keys, manifests, `roster.json`, capability tokens (`group/*` abilities,
`clist-group+jwt`), membership tokens, steward chains, proof bundles, the
`CList-Group-Proof` header, departure declarations and ephemeral invite keys
are all removed. Their jobs are done by the roster's entries (sections 4.3
and 6.3), the group identifier (section 4.9), the invitations document and
applications list (sections 5.1 and 5.2), and forking (section 4.8).

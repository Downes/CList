# CList architecture.md — proposed outline (revised, expanded)

Scaffold for the human-authored replacement of docs/architecture.md.
Grounded in docs/first-principles-for-learning.md, docs/ai/first-principles.md,
the current architecture.md, and the CList CLAUDE.md conventions.

## 0. Note on this document
- One-liner: describes *how* CList is built; first-principles-for-learning.md is *why*.
  - This document should never restate a principle without pointing at the piece of
    the system that embodies it — a principle with no corresponding architecture is
    either not yet built or belongs in ROADMAP-style notes, not here.
- Name the pedagogical lineage explicitly: connectivism (Downes/Siemens) — knowledge as
  distributed across a network of connections; learning as the capacity to form and
  traverse those connections, not to acquire or transmit a fixed body of content.
  - State it as a lineage, not a citation: this document's author co-originated the
    theory, so the relationship is "this is the idea CList was built to embody,"
    not "CList draws on an external framework."
- Note that this theory is assumed but not named in first-principles-for-learning.md's
  "Learning Networks" section — this is the doc where it's worth stating outright, since
  §2 and the federation/registry logic in §3-4 are its direct application.
  - Point specifically at §2a "Personal Learning" (networks that learn, not just
    environments for learning) and §2f "Diversity" (no single ontology, expressivity
    as the engine of change) as the two places connectivist assumptions are thickest
    without the word appearing.
- Relationship to docs/ai/first-principles.md (condensed AI-context version):
  - That doc exists to be read every session before code changes; this doc exists to
    be read occasionally, to understand why the code is shaped the way it is.
  - Both must stay aligned when principles change — note which doc is authoritative
    (first-principles-for-learning.md) versus derived (the AI-context condensation,
    and this architecture doc).
- Scope boundary: architecture, not tutorial or full API reference.
  - Explicitly out of scope: step-by-step setup instructions (README's job), full
    function signatures (the *_structure.md docs' job), and a change log (git history's
    job). This doc answers "why is it shaped this way," not "how do I call it."

## 1. What CList is, structurally
- One-paragraph definition: client-side-only, static HTML/CSS/JS, no canonical server.
  - Carry forward the explicit non-dependencies from first-principles 1a: no React, no
    Node, no proprietary platform required to run it — a browser is the only hard
    dependency, and even that was a considered trade-off (Electron/native app
    considered and rejected as impractical, not as undesirable in principle).
- Personal-application framing vs. platform framing (reader/notepad analogy, principle 1a)
  — "thousands of instances," not "thousands of people on one instance."
  - Distinguish sharing an instance (possible, each person keeps their own account)
    from sharing a platform (not supported, and deliberately so) — the difference is
    where the boundary of "data belongs to the owner of the instance" falls.
  - Note the connectivity spectrum explicitly: fully offline/local (no services, no
    connectivity) → locally hosted with optional external services → fully hosted — all
    three are the same codebase, not three product tiers.
- clist.mooc.ca named as one deployment among arbitrarily many.
  - No privileged "original" instance; this is the same claim principle 2g makes about
    ownership (no canonical copy) applied to this specific deployment.
- One-sentence connectivist tie-in: "network, not platform" isn't just a deployment
  choice — a platform centralizes the nodes; independent instances are the
  knowledge-distribution model itself. (Full weight goes in §2.)
  - A platform can only grow by adding users to one shared graph it owns; a network of
    independent instances grows by adding nodes that connect on their own terms — this
    is the architectural reason "instance" was chosen as the unit, not "account."
- Closing line: every feature needing a backend delegates to a purpose-built service
  — sets up §3.
  - Flag the corollary up front: because delegation is total, there is no "CList
    server" to point to for any backend behavior — every backend question is really a
    question about one specific named service in §3.

## 2. The learning workflow — connectivism as the basis
- Lead with the theory: knowledge is created through connections, not transmitted or
  stockpiled; learning is the ability to build and move through a network of connections
  between resources, people, and ideas.
  - State the contrast directly: a curriculum-and-acquisition model treats learning as
    filling a container; a connectivist model treats learning as growing and
    traversing a graph — CList's data model (entities, collections, references) is
    built for the second, not the first.
- AARF (aggregate → remix → repurpose → feed forward) as the practical cycle
  instantiating that theory — the lead framing for this section, not a footnote. Each
  step described as a connection-forming act.
  - Aggregate: pulling diverse sources into one personally-controlled environment is
    itself a connecting act, not mere collection — it asserts "these belong in view
    together."
  - Remix/repurpose: combining and reshaping sourced material is where new connections
    get made explicit; principle 3a's point that value comes from combining rather than
    filtering or abstracting belongs here verbatim.
  - Feed forward: publishing out is completing the connection outward — closing the
    loop from "I found this" to "here is what I made of it, now part of the network."
- Map the cycle onto the two-pane UI: #read-pane/#left-pane (aggregate), #write-pane
  (remix/repurpose), publish controls (feed forward), #identityDiv (transient feedback).
  - Note this mapping is deliberately not 1:1 with discrete UI "steps" — a user can
    aggregate and remix in the same glance because both panes are visible
    simultaneously; the architecture's job is to keep the seam between them thin, not
    to enforce a sequence.
- Annotation repositioned: one mechanism among several for marking a connection in
  place — on equal footing with loading an item into the editor, adding a reference, or
  "flowing" (re-annotating with attribution). Not the foundational act; no
  "read-write seam" language.
  - List the sibling mechanisms explicitly so annotation doesn't silently regain top
    billing in the prose: loading an item into the editor (`state.references`),
    attaching a reference without composing a response, and flowing (re-annotating
    with attribution) are all equally valid ways to assert "this connects to that."
  - The reason to demote it: AARF and connectivism describe the *why* of the whole
    workflow; annotation is one *implementation* of the remix/repurpose step, no more
    foundational than the editor itself.
- Multi-publish vs. convergence: convergence *is* the connectivist move (combining
  nodes into something new); multi-publish is distribution mechanics with no
  theoretical weight.
  - Convergence worth a sentence of its own: it's AARF's remix/repurpose step made
    concrete — multiple source nodes combined into one new node. Multi-publish is just
    delivering that one node to several addresses; keep these conceptually distinct
    even though one publish action can trigger both.
- Pointers: ui_components.md, convergence.md.

## 3. Independent, swappable back-end services
- Framing line: no required bottlenecks — reading, writing, and publishing all work
  with zero optional services running.
  - State the test directly: could a user with no kvstore account, no collab
    connection, and no discussions registration still read a feed, write a post, and
    publish it somewhere? Yes — that's the property this section is describing.
- Per-service one-liners, each stated as *why it's swappable*:
  - kvstore — credentials/identity; URL is a user setting
    (`config.flaskSiteUrl`, overridable via localStorage or the launcher's
    `runtime-config.js`), not a constant; any instance forkable/self-hostable; issues
    its own ES256 JWT verified locally via JWKS, so swapping instances doesn't require
    coordinating with any other service.
  - proxyp — CORS proxy; stateless, replaceable by any equivalent relay; restricted to
    `http(s)` with a real hostname (no bare IPs/localhost) as its one hard rule.
  - discussions — peer discovery only; no chat content passes through; entries expire
    after 5 minutes without a heartbeat (client re-POSTs every 60s), so there's nothing
    durable to migrate when switching instances.
  - collab — Hocuspocus/Yjs; shared by Collab and LaTeX editors (distinguished by CRDT
    shape and a `latex/{slug}` sub-namespace); flag here (and again in §8) that there's
    currently one de facto instance, unlike kvstore's real multi-instance story.
  - latex_compile — stateless LaTeX→PDF via tectonic; no accounts, no ownership model,
    no `\write18`/shell-escape surface; any logged-in kvstore account may compile.
  - opml2json — feed aggregation/OPML parsing, feeding the reader's OPML import path.
  - localrss_reader — public + personal feed collections; bundled (desktop launcher,
    loopback CORS) or hosted (reverse-proxy CORS); personal APIs require a
    server-verifiable identity, which is the one place "fully local" runs up against a
    real limit (carried forward to §8).
- Explicit tie: this is "Independent Services" (1b) and "No Single Point of Failure"
  (2c) made concrete, not just an infra table.
  - Pull the specific 1b claim forward: "nobody can control the whole application or
    the network as a whole" — each service row above is one place that claim has to
    hold up or the principle is just words.
  - Pull the specific 2c claim forward: redundancy, replacement, and replication apply
    to identity, authentication, and indices specifically — note which of the services
    above currently satisfy each of those three (kvstore: replaceable + replicable;
    collab: replicable in principle, not yet in practice — see §8).
  - Note the periphery rule from 2c: proprietary/silo services (the social platforms
    CList publishes to) are allowed to interoperate at the edge via APIs, but can never
    be the *only* path between two core activities (e.g., feed → editor).

## 4. The registry pattern as the extensibility mechanism
- The five registries: schemas, readers, publishers, savers, loaders — table carried
  from current doc, with their actual shapes:
  - `schemas` and `readers`/`publishers` are keyed objects (one entry per service
    type); `savers`/`loaders` are ordered arrays of `{ label, icon, save/load }` —
    note why the shape differs (lookup-by-type vs. a user-facing ordered list).
- Mechanics: window.CList declared before any deferred script (inline `<script>` in
  `<head>`); one file per service; registration order doesn't matter; no defensive
  init needed because the namespace already exists when every service file runs.
  - Load-order constraints that *do* exist are narrow and worth naming precisely:
    `utilities.js` first (everything calls its helpers), `crypto_utils.js` before
    `kvstore.js`, `kvstore.js` before any service file, `interface.js` last (it reads
    every registry once to build the UI).
- Core claim: switchReaderAccount() and friends have no knowledge of individual
  service types — dispatch is purely through the registry, e.g.
  `window.CList.readers[accountData.type].initialize(accountData)` with no branching
  on what `type` actually is.
- Tie to principle: this is "nobody can control the whole application" (1b) and
  "permissionless participation" (2e) in code — adding a service is writing a file and
  registering into a shared namespace, not requesting access.
  - Make the 2e parallel explicit: just as there's no central agency that approves a
    new RSS feed or a new CList instance, there's no central approval step for a new
    service file — the registry pattern *is* permissionless participation, implemented
    as a coding convention rather than a social one.
- Cross-reference the CLAUDE.md rule ("extend the registry, don't write a parallel
  path") as the principle enforced as a coding convention.
  - Spell out the failure mode the rule prevents: a parallel path (an `if (type ===
    'MyService')` branch inside shared dispatch code) reintroduces exactly the kind of
    centralized control point principle 1b forbids — one piece of shared code now has
    to know about every service, and whoever edits that file controls what's possible.
- Pointer: adding-a-service.md.

## 5. Identity, privacy, and data ownership
- kvstore encryption model: PBKDF2 + AES-GCM, server holds ciphertext only,
  password/key never leave the browser; the server literally cannot decrypt a user's
  data even if compelled to.
- Auth mechanics: ES256 JWT, 30-day expiry, JWKS verification (no per-request
  round-trip to kvstore) — note why this matters architecturally: services built on
  kvstore auth (discussions, collab, latex_compile) don't create a dependency on
  kvstore's uptime for every request, only for login.
- DID: client-generated Ed25519 key, encrypted and stored as a KV entry
  (`_did_identity_key`), did:web assembled by kvstore at
  `/users/{username}/did.json`, did:key alias, alsoKnownAs links to other services.
  - Tie to the four DID properties quoted in first-principles 1e directly:
    decentralized (no issuing agency — kvstore only *assembles* the document from a
    key the user generated), persistent (survives kvstore's own operation if exported),
    cryptographically verifiable (the Ed25519 key signs; the server never holds the
    private half), resolvable (the did:web document is fetchable).
  - Note the honest gap flagged in ai/first-principles.md's own caution: "inspect
    actual method/key/host guarantees; do not equate a key with a proven person" — a
    DID proves control of a key, not identity of a person, and this doc should not
    overclaim the difference.
- Portability: account migration + data export, removing your own presence without
  third-party approval (principle 1d).
  - Explicit boundary from 1d: portability covers *your* data; it does not grant any
    mechanism to alter or delete copies other people made of content you shared with
    them — that remains a request to them (or a legal requirement on them), not a
    CList feature.
- Privacy framing: no followers-by-default concept; attention/reading isn't a product
  by default (1c).
  - Name the specific inversion from 1c: most social platforms let you see who follows
    you and broadcast to followers-only; CList has no such concept by default — reading
    and following are private until an explicit sharing action discloses them.
- Personal analytics note: external services only learn what's explicitly shared
  through them, not what CList itself observes (1f).
  - Extend 1f's forward-looking claim: this protection is meant to extend to AI/
    analytical engines themselves eventually, not just human-operated platforms — note
    this as a direction the architecture should keep open, even where not yet built.
- Pointers: identity-did.md, accounts-structure.md.

## 6. Where CList runs, independently of where data lives
- Two independent axes: (a) where the static app is served from, (b) where data/
  services live — stress these are genuinely independent, not a single deployment
  dial, because that independence is what makes the six-configuration matrix non-trivial.
- Axis (a): hosted web host, local file://, desktop launcher bundle.
  - Each option trades off differently: hosted is zero-setup but depends on someone
    running a server; file:// is maximally independent but loses some browser
    affordances (storage, CORS) that the launcher restores without needing a public host.
- Axis (b): remote kvstore/LocalRSS vs. bundled/local.
  - Note the asymmetry: kvstore has no "bundled" option (it's inherently a small
    server), while LocalRSS does (SQLite + Flask can run as a loopback process the
    launcher starts itself) — so axis (b) isn't symmetric across services, and the
    doc shouldn't imply it is.
- The six resulting configurations — reference deployment-configurations.md, don't
  re-derive the matrix.
- Desktop launcher mechanics: stdlib-only Python server, built-in CORS proxy,
  optional bundled LocalRSS variant.
  - Flag the stdlib-only constraint as itself a principle-driven choice (1a: open,
    non-proprietary software, no heavyweight dependency chain for something whose job
    is just to serve static files and relay CORS).
- Explicit tie: the architectural answer to "runs with no connectivity at all" (1a)
  — the launcher exists *because* of that principle.
  - Make explicit which specific sentence of 1a this answers: "it can be run locally,
    using non-proprietary software, with no connectivity at all" — the launcher plus
    file:// mode plus bundled LocalRSS is the concrete demonstration of that sentence,
    not an unrelated convenience feature.

## 7. Layering: services, controllers, views
- Three-layer model (project CLAUDE.md): services/domain helpers (data in, data out,
  no DOM) → controllers (coordinate, invoke registered ops, direct rendering) → views
  (own DOM/input, pass explicit args to controllers).
  - Give one concrete worked example from the current code to anchor the abstraction:
    `persistCollectionSave` as the DOM-free storage boundary, `runCollectionSave` as
    the controller owning operation status/duplicate protection/reconciliation, and
    the Collection editor's panel as the view that calls it with explicit args.
- State ownership: window.CList.state as the one shared-state owner; no copying
  credentials/DOM nodes/editor instances into global state.
  - Name the two fields actually on `state` today (`username`, `references`) as the
    concrete instance of "shared state," and the rule each exists under: `references`
    is cleared on new composition, not carried over silently — an instance of the
    Memory principle's "don't substitute current state for the user's intended state"
    (4e/first-principles) applied to a specific array.
- Error-boundary rule: lower layers throw, the UI/controller boundary displays once
  via the two `ui.js` helpers (`showServiceError` for persistent failures,
  `showStatusMessage` for transient feedback in `#identityDiv`) — `alert`/`confirm`/
  `prompt` never used, `innerHTML` never set from peer- or server-supplied data.
- Caveat to carry over: migration in progress, not a uniformly achieved state —
  name the concrete current exceptions rather than leaving it abstract: some older
  publish integrations still present their own feedback and return null instead of
  throwing; the Collection editor still carries legacy selection UI; File/Dropbox
  saves and collection publication aren't yet on the controller described above.
- Why this belongs in architecture: it's what keeps §4's registries swappable — if a
  service could reach into the DOM, replacing it would mean replacing UI too.
  - State the dependency direction explicitly: §4's claim that "adding a service
    requires no central approval" only holds if a service's code genuinely can't
    break or bypass the UI layer — the layering in this section is what makes that
    isolation real rather than aspirational.
- Pointer: ui-logic-separation-plan.md.

## 8. Where implementation falls short of the principles
- Framing: honest current-state gaps, format as *principle → current behavior → what
  full compliance would look like*. This section exists because ai/first-principles.md
  explicitly warns against treating intent as proof of implemented capability — this
  is where that distinction gets made concrete instead of left implicit.
- Note on method: every candidate below was checked directly against the current
  `js/` source (schema registrations, throw/return patterns, grep for service URLs)
  before being listed — not carried forward from the older architecture.md without
  verification. Two candidates that doc implied (publish error-handling layering;
  File/Dropbox/collection save coverage) were checked and ruled out: current publish
  files throw to their controllers almost without exception, the handful of
  `return null`s are post-`view.fail()` sentinels rather than swallowed errors, and
  file-save/dropbox-save/collection-editor code is already split into
  service/controller/view files. They're omitted below as no longer accurate.
- Candidates, each in the three-part format:
  - **Discussions has no configurable instance** — principle: independent, swappable
    services (1b); no single point of failure (2c). Current: unlike kvstore, Collab,
    and Proxyp — each of which has a `window.CList.schemas[...]` entry with
    `instanceFromKey: true`, letting a user point at any instance via a kvstore
    account — Discussions has no schema entry at all. Every call site
    (`dynamicp2p_discussions.js`, `dynamicp2p_heartbeat.js`, etc.) reads
    `window.CList.defaults.DISCUSSIONS` directly. Full compliance: a `Discussions`
    account schema matching the Collab/Proxyp pattern, so P2P peer-discovery can be
    pointed at a self-hosted instance the same way the other federated services can.
  - **Collab — configurable in principle, unexercised in practice.** Narrower than
    it first looks: `collab.js` already declares a real account schema
    (`instanceFromKey: true`, "lets users configure a custom collab server via
    kvstore") on par with kvstore's own pattern — so this is *not* an architectural
    gap against 1b/2c the way Discussions is. The residual gap is operational: no
    second Hocuspocus/Yjs instance is actually running anywhere for a user to point
    at, so the multi-instance claim is unexercised rather than unsupported. Worth
    naming as a deployment/ecosystem gap, not a code gap.
  - **AI provider swappability — narrower than "no registry."** `chatgpt.js`
    registers a real `window.CList.schemas['AI']` account type (instance URL + API
    key fields), and `summarize.js`/`translate.js` both resolve an AI account through
    it (permission-gated, e.g. `requireAccountWithPermission('z', ...)`) — so an
    account-level abstraction already exists, unlike the original wording implied.
    The actual gap: that one schema assumes a single OpenAI-compatible request/auth
    shape, and there's no per-vendor *handler* registry the way `readers`/
    `publishers` dispatch by `type` — pointing the account at a vendor with a
    different auth header or endpoint convention requires editing `chatgpt.js`
    itself, not registering a new handler. Full compliance: a `window.CList.ai`-style
    registry, keyed by vendor, mirroring the reader/publisher pattern from §4.
  - **LocalRSS personal APIs** — principle: runs with no connectivity at all (1a).
    Current: personal feed editing requires a server-verifiable CList identity; a
    local-only (file://, no kvstore account) identity cannot authenticate to it. Full
    compliance: either a local-identity-compatible auth path, or an explicit
    documented carve-out naming this as the one feature offline mode can't reach.
- Closing line echoing ai/first-principles.md: distinguish principle from proven
  guarantee — and distinguish both from *outdated* claims of non-guarantee. A gap
  that's since been closed in code is just as misleading in this document as a gap
  that was never real; this section needs the same periodic re-verification against
  source that caught the two corrections above, not a one-time write.

## 9. Map to detailed docs
- Topic → doc table:
  - Feed reader DOM conventions → feed-structure.md
  - Publish handler contract → publish_structure.md
  - Account storage format → accounts-structure.md
  - Editor contract → editors_structure.md
  - Error handling rules → error-handling.md
  - UI component tree/CSS → ui_components.md
  - DID document structure → identity-did.md
  - P2P chat lifecycle → p2p-chat.md
  - Adding a new service → adding-a-service.md
  - Deployment configurations → deployment-configurations.md
  - Application-logic/presentation migration → ui-logic-separation-plan.md
  - Collections/feed subscriptions → collection-publishing.md
  - Convergence vs. multi-publish → convergence.md
- Secondary pointers worth adding to the table (present in the current implementation
  but without a clean single home yet — flag as a doc-map gap, not invent new docs
  here):
  - Collaborative editing (collab server API, Yjs document namespacing, per-document
    reference resync via the `clist_refs` Y.Map) → currently split between
    editors_structure.md and the collab app's own CLAUDE.md; worth a decision on
    which is canonical.
  - Calendar and the grsshopper post editor integration (calendar.js/ics.js/
    calendar-browser*.js, grsshopper-editor.js, editor-panes*.js) → currently
    described only in architecture.md's own implementation-detail section, which this
    outline recommends dropping from the architecture doc itself; needs a destination
    doc before that section is cut.
- Maintenance note: keep this table current as docs are added/renamed — treat a doc
  that exists but isn't linked from here as a sign the table is stale, not a sign the
  doc is optional.

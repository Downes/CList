# CList First Principles — Model, for AI Agents

## Scope

This document is the **Model**: what CList is fundamentally trying to do, and why, independent
of how any of it is built or displayed. It deliberately says almost nothing about UI, registries,
file layout, or code patterns — that is the **View/Controller**, and it already has its own
documents: [architecture.md](../architecture.md) for the system shape, [CLAUDE.md](../../CLAUDE.md)
for the engineering rules (including the project's own explicit "separate application logic from
presentation" principle, which this Model/View split at the documentation level mirrors), and the
topic docs (storage, accounts, identity, collections) for mechanism detail.

Read this first when you need to decide *what CList should do* in an ambiguous case. Read the
others when you need to decide *how to build it*. If a change you're making seems to require
bending one of the principles below, stop and flag it — that's a design decision, not an
implementation detail, and it belongs in a conversation with Stephen, not a workaround.

## The problem

Reading tools and writing tools are normally different products, made by different companies,
each claiming a piece of your attention and your data. A feed reader shows you things; a blog
editor is somewhere else; a social client is somewhere else again. Each one is, in practice, a
platform you depend on rather than a tool you control: your account, your content, and your
connections live on someone else's infrastructure, under someone else's terms, at someone else's
pleasure.

CList is built against three commitments that answer this, in order of how fundamental they are:
that the software and the data are actually yours; that CList is designed as a **network**, in
the specific technical sense the author's own learning-network theory gives that word, rather
than as a platform; and that reading and writing are treated as one activity rather than two.
Everything else in CList's design is a consequence of one of these three.

## Non-negotiable security rule: local consent

**A remote client cannot authorize disclosure of information from a local
client. That authority rests exclusively with the local user.**

This is a binding requirement for every CList feature, service, protocol and
development change, not an optional design preference. Treat all remote
clients, messages, identities, service URLs and code as potentially malicious.
Disclosure requires an affirmative local action or a narrowly scoped,
revocable local authorization that specifies the information, destination
and purpose. Joining a chat is not consent to reveal account identity,
credentials, reading activity, contacts, private content or service endpoints.
Never infer permission from a remote request, discovery, connection, silence,
or another user's client UI. Enforce at the actual local disclosure boundary,
fail closed on uncertainty, minimize data, and test with hostile peer inputs.
Account credentials must never be sent to a peer-selected origin. No central
PWS identity directory. An identity claim is not proof of identity or consent.
Document any existing nonconformity as a security defect; do not ship new
paths that violate this rule. Transport metadata and already disclosed copies
are explicit limitations, not exceptions to the authorization requirement.

## I. Your software and your data are yours

The clearest way to state this: CList should keep working, and keep being yours, even if every
company involved in any part of its supply chain disappeared tomorrow.

- **No required server.** CList is static files one person can host for themselves; nothing
  about using it depends on a specific company staying in business. This is a direct, deliberate
  rejection of what Hamish Campbell calls the "dotcons" model — "one organization → one platform →
  millions of users → centralized infrastructure → centralized governance → monetized attention"
  (["Can the OpenWeb reboot scale without becoming the dotcons?"](https://hamishcampbell.com/can-the-openweb-reboot-scale-without-becoming-the-dotcons/)).
  His central warning, "don't scale the wrong thing," is the reason CList's growth model is "more
  people run their own copy," not "more people depend on one deployment."
- **No permanent accumulation of control.** Each supporting service (credential storage,
  collaborative editing, P2P discovery, feed parsing) is independently swappable and federated —
  the same principle Campbell's practical governance list states as "no person, organization or
  community is able to accumulate permanent control" and "a community shouldn't have to surrender
  its autonomy in order to participate."
- **You own your data, including who you're paying attention to.** You can see and export
  everything that's yours — but, symmetrically, no one else can see who follows *you*, because
  that information belongs to the follower, not the followed. Direct consequence: there's no "followers-only"
  visibility tier for annotations, because building one would require someone other than the
  follower to hold and act on the follower's private list.
- **Export, deletion, and portability are structural, not promised.** Frameworks like the
  [Respectful Platforms charter](https://respectfulplatforms.org/) ask platform operators to
  grant users rights to export, delete, and migrate their data. CList has no operator to make or
  break that promise — there is no party in the architecture capable of refusing. The
  "domain of one's own" framing the author has written about elsewhere — moving "your entire
  account, including your content, and all of your followers" the way you can't with a corporate
  silo — is the baseline, not an aspiration.
- **Identity you hold, not identity a platform issues to you.** A person's DID lives on their own
  kvstore instance; it is portable by construction, the same way the rest of the data is. Because
  identity, resources, conversations, and references all persist independently of any single
  institution, a person can move between jobs, schools, and communities without losing the
  learning environment built on top of them — see
  [CList_Education_and_Learning.htm](../../CList_Education_and_Learning.htm), "Education as
  Continuous Rather Than Course-Bounded."
- **Any analytics belong to the learner, not an institution.** Where a platform's instinct is
  engagement scores, compliance tracking, and behavioral monitoring, the only analytics CList's
  design contemplates are ones that serve the person they're about — reading diversity, network
  growth, concept recurrence, participation rhythms — tools for self-understanding, never for
  someone else's management of that person (same source as above).
- **A claim is not proof.** Receiving an identifier — a DID, a reference, an assertion of
  authorship — is not the same as having a reason to trust it. CList treats a DID document as a
  claim backed by cryptographic self-consistency, not an externally vetted credential, and the
  privacy model documents DID-federation spoofing as a *named* limitation rather than something
  quietly assumed away. Decentralization removes the corporate gatekeeper; it does not remove the
  need to distinguish an assertion from a verified fact.

## II. A learning network, not a platform

CList's design draws directly on the author's own principles of learning networks — **autonomy,
diversity, openness, and interactivity** — treating the software itself as a network to be
designed by those same criteria, not just the communities that use it. The same four properties
are converged on independently by current decentralized-web efforts, which is a useful
cross-check rather than a coincidence: [european.social](https://european.social/)'s founding
principles name "digital autonomy," "decentralised networks" built on "diversity and local
autonomy connected by transparent, open standards," "wide and diverse ownership," and open
source; [Network Weaver](https://networkweaver.com/thinking-like-a-network-2-0-2/) independently
observes that "resilient networks are built upon redundancy of function and a richness of
interconnections" and that new thinking "comes from the meeting of different fields, experience,
and perspectives."

This is also why CList is not designed as a better learning-management system. In considering
what it would mean to use CList for education
([CList_Education_and_Learning.htm](../../CList_Education_and_Learning.htm)), the operative line
is: "The system is not the school. The system is the learner's network interface." CList does not
aim to be a sealed institutional container with better features than the last one; where a course
exists, it is a temporary intensification of a learner's broader network, not a platform the
learner is handed over to.

- **Autonomy** — each participant sets their own goals and operates under their own rules; no
  node's behavior is dictated by a central authority. In CList this is why every account, every
  CList deployment, every kvstore/collab/discussions instance is independently owned and
  operated — "each one of them operates by its own rules," in the author's own words about the
  indie web. It's also why capability (what an account or service can actually do) gates
  behavior, never a hardcoded identity — an account doesn't have to conform to a shape some
  central registry defined for it to participate. The same principle bounds AI features: they
  help a learner navigate abundance — summarizing streams, surfacing connections, flagging
  gaps — they do not do the learner's thinking for them.
- **Diversity** — value comes from the differences between participants, not from normalizing
  them into one shape. In CList this is the Collection/Membership/Member model: one structural
  idea flexible enough to hold a feed, a bibliography, a playlist, or a saved search without
  forcing any of them into a shape that isn't natively theirs. RSS, OPML, JSON-LD, and every other
  external format are interchange formats *for* this one underlying idea, not separate models
  CList has to reconcile. When a new feature needs "a new kind of list," the right question is
  never "what new data structure do we need" — it's "how does this map onto
  Collection/Membership/Member" (see [collection-conceptual-model-v1.09.md](../collection-conceptual-model-v1.09.md)).
- **Openness** — processes and contents are inspectable, not gatekept. CList is static
  client-side code anyone can read; it speaks open protocols (RSS/OPML/JSON-LD for content, DIDs
  for identity) rather than closed, proprietary formats; nothing about participating in it
  requires passing through a gate CList itself controls.
- **Interactivity** — the value in a network comes from the connections made between its nodes,
  not from any node in isolation; "communication is the lifeblood of networks," as Network
  Weaver puts it, describing peer-to-peer arrangements where "everyone becomes a generative and
  recipient node." In CList this is annotation and reference-linking (a note keeps a live link to
  what provoked it, and can itself be linked from elsewhere), multi-platform publish fan-out
  (one piece of writing reaching several destinations by capability, not by a fixed per-platform
  branch), P2P chat, and collaborative editing — all different instances of the same underlying
  commitment that connection, not accumulation, is where value comes from.

## III. Reading and writing are one activity

The unit of work in CList isn't "read a feed" or "write a post" — it's the **Read → Annotate →
Synthesize → Publish** cycle. Annotation is the hinge: the moment a reader notices something is
worth responding to is the same moment they start writing. A design that treats annotation as a
bookmark (store a URL, maybe a highlight) throws away the thing that makes it useful; a design
that treats it as a first-class act of writing — with its own content, its own references back to
what provoked it, and a direct path to publication — is what this principle actually requires.
This is also the design's answer to a problem every open, participatory network runs into: it is
always structurally easier to consume than to contribute, so a tool that wants participation (not
just readership) has to make the step from reading to writing as short and well-supported as
possible, rather than leaving it to happen, if at all, outside the tool entirely. In an
educational setting this has a sharp edge: the workflow is *contribute to the networked knowledge
space*, not *submit an assignment to an instructor* — publishing a note, an annotation, or a
remix outward is the ordinary unit of work, not an upload gated behind a single evaluator.
Consequence: annotation, writing, and publishing share editors, references, and state rather than
being three separate subsystems that happen to be in the same app.

## How these compose: one worked example

A post arrives in a feed — a *Member* of the feed *Collection* (diversity: one structural model,
many kinds of lists). A reader finds a sentence worth responding to and annotates it — the
read-write seam (III), happening on an account that's theirs, on an instance they or someone they
trust controls, with no platform in the middle deciding whether this is allowed (I, autonomy).
The annotation keeps a reference back to the original item, not a copy of it, because identity
survives the original being edited, moved, or re-fetched later — which is also what lets the
annotation itself travel if the author later moves their whole account elsewhere (I, portability).
It can join a private notebook and a public collection at once without being duplicated (II,
diversity), and when it's published, the destination is chosen by what the target actually
supports, not a hardcoded per-platform branch (II, autonomy/openness). Nothing in that chain
required a server CList's author doesn't control, and nothing in it required knowing who, if
anyone, is following the annotator (I).

## What this document is not

Not a data schema (see `data-contracts.md`, `collection-conceptual-model-v1.09.md`), not a UI
spec (see `ui_components.md`, `editors_structure.md`), not an implementation guide (see
`architecture.md`, `CLAUDE.md`). If you came here looking for a function name, a file path, or a
DOM structure, you're one layer too deep — those live in the View/Controller docs this one points
to.

# CList first principles — essential AI context

Read at the start of every coding session, before planning or changing CList.
Condensed from [First Principles for a Learning Environment](../first-principles-for-learning.md).
Preserve its design commitments; consult the article for explanation or ambiguity.
Examples, external references and autobiographical detail remain in the article.

These are interconnected, context-dependent principles, not a ranked hierarchy.
They describe intent, not proof of implemented capabilities. Inspect current code,
contracts and task instructions; identify gaps without inventing guarantees or
treating this document as authorization for unrelated changes. Keep this reference
aligned with the article when its principles change.
Design aims do not waive existing authorization, data contracts, validation or licenses.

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

## 1. Personal freedom and free learning

- **Freedom:** support autonomy and resources shared freely without expected
  reciprocity. Neither absolute independence nor abolition of commerce is required;
  CList serves activities that need neither imposed constraint nor commercial exchange.
- **Personal computing:** a personal application, comparable to a reader/notepad,
  rather than a mass-user platform. Prefer one independently managed copy per person;
  shared instances with separate accounts are possible. Target independent local,
  offline operation using open software and a modern browser, with plain HTML/CSS/JS
  and no required React, Node or proprietary platform. Connectivity, hosting, cloud
  storage, sharing and external services are optional choices; external communication
  still requires connectivity. Users control storage and encryption without external
  key custodians; preserve personal data separation on shared instances.
- **Independent services:** connect replaceable, independently operable services.
  No provider or component may control the whole application/network. Open technology
  means freedom to invent implementations, beyond source/access openness. Interfaces
  enable communication; protocols are voluntary conventions, not a compulsory global
  authority. Each receiver defines accepted input and may reject unsupported input,
  preferably with an error. Enable incremental replacement and improvement.
- **Privacy:** privacy is a deliberately created condition of security and agency.
  Personal data includes all user-produced content/records; disclosure requires
  consent expressed through action, not passive leakage. Reading, following,
  attention and private notes are private by default. No automatic entitlement to
  another's data, follower identity/count, or followers-only delivery. Sharing remains
  possible; attention must not become a commercial product by operating the system.
- **Portability:** users can move accounts, identity, follows, content and preferences,
  export usable formats and remove their own instance presence without another's
  approval. This does not confer control over copies or records already held by others;
  any externally required removal remains an action for those holders.
- **Personal identity:** users define names, identities, associations and disclosure;
  avoid externally assigned global identity requirements. Shared instances may require
  locally unique names. Support decentralized, persistent, cryptographically verifiable,
  resolvable identity: `did:web`, `did:key`, and user-chosen `alsoKnownAs` links to
  identities on other services. External identity is needed only for its own service.
  Inspect actual method/key/host guarantees; do not equate a key with a proven person.
- **Personal analytics:** bring resources into the user's environment, not merely
  bridge platforms. Reading/activity/connection/concept profiles belong first to the
  person, including activity timing, for self-understanding, learning and research. Protect private exploration
  from premature evaluation, surveillance, cross-service commercial profiling and
  provider-controlled interfaces/AI processing. Extend personal control to analytical
  engines themselves; AI need not entail surrendering personal data or agency.
- **Responsiveness:** provide prompt, accurate, intuitive control; avoid waits for
  startup, configuration, data and output. Stage features; load code/content for
  selected accounts/services as needed, caching ahead only without blocking use.
  Avoid requiring menu/icon memorization. Enable local reading/writing without account
  creation; introduce hosted services only for requested functions needing them.
  Most services, including all AI services, default off.

## 2. Learning networks

- **Personal, not merely personalized:** people construct their own environment,
  exercising creativity beyond a provider's predefined options. Networks themselves
  learn/adapt through use as needs, contexts and preferences change.
- **Goal autonomy:** CList has commitments (privacy, agency, cooperation, social
  justice); users need not adopt them as personal goals. Support any learning/research
  objective and method. Users determine success; avoid steering them toward a
  provider's purposes or imposing external standards of achievement.
- **No single point of failure/control:** provide redundancy, replacement and
  replication for every component, including identity, authentication and indices.
  Independently configured copies should interoperate. No indispensable server,
  implementation, proprietary technology or operator; CList must resist acquisition
  through the ability to reproduce/replace parts. Proprietary services may interoperate
  through permitted APIs at the periphery; their functions cannot be essential or
  the sole path between core activities such as reading and editing.
- **Governance by consent:** coordination/agreements are useful, but no permanent
  authority governs the entire network. Consent may be withheld. Governance may
  cover specific aspects; adopt standards voluntarily, accepting connectivity limits
  where conventions differ. Jurisdictional requirements apply to affected participants,
  not to a single global CList entity. Prevent commercial/political capture.
- **Permissionless participation:** offering feeds, hosting collections and deploying
  instances require no central approval or membership test. Participation depends on
  ability to communicate through interfaces. Discovery/registries may exist as
  distributed, replaceable services, never compulsory universal gatekeepers.
- **Diversity/expressivity:** entities, collections, properties, functions and membership
  rules are open-ended; collections can represent feeds, calendars, maps, searches,
  recommendations and arbitrary resources. Formats are interchange representations,
  not competing conceptual worlds; RDF/JSON express ideas without defining their
  limits. No mandatory universal ontology beyond shared means of expression (the
  article grounds these in set theory). New entities, patterns and interpretations
  spread by use, replication and adaptation, not decree. Diversity enables change,
  communication, growth and learning.
- **Distributed sustainability:** design for one instance/owner and small personal
  services. Replicate connecting/collaboration services instead of concentrating users
  into expensive infrastructure requiring monetization and eventual degradation.
  No privileged original copy. The article states a public-domain/CC0, non-proprietary
  ownership intention; this summary does not change repository/dependency licenses.
- **Prevent accumulated power:** prefer contribution, diverse connections and human
  scale over audience accumulation, preferential attachment and scale-free growth.
  Popularity and widespread ideas remain possible, but nobody can force others to
  listen. Small instances alone do not prevent centralization: discovery, defaults,
  identity and marketing can recreate it. Prefer replication/replacement; users select
  what enters their environment, without processing/filtering the whole network.

## 3. People talk to people

- **Engagement:** reading and writing are one activity in the same environment,
  simultaneously available. Support practice, experimentation and contribution,
  extending beyond passive attention and acquisition.
- **Convergence:** enable aggregate → remix → repurpose → feed forward (AARF).
  Bring diverse digital content and experience together under personal control;
  create value through combining/recombining, not only filtering, abstraction or
  copying. Free-software freedoms enable combination and improvement.
- **Connection/annotation:** connect people, ideas and resources. Feeds supply
  sources/inspiration; editors receive material to combine and transform. Annotation
  is consequential creation: analysis/pattern recognition and synthesis. Preserve
  source context to support comprehension and emergent understanding rather than
  simple transmission; what people add matters alongside what they acquire.
- **Cooperation:** support independent personal purposes that intersect, rather than
  orienting everyone toward one team's shared output. Collaboration is optional via
  external services/interfaces. CList's boundary distinguishes personal/private
  resources from resources outside it; it is not a collaboration-hosting permission
  platform. External systems manage their roles/access; the person chooses to share.
- **Local production, external submission:** embed authoring, including collaborative
  interfaces, within the person's chosen feeds, search and tools. Opening external
  native interfaces remains possible but should not be the primary workflow.
  Preserve freedom to export/save/publish from any editor to different destinations.
  Collaborative confidentiality depends on participants' agreement/consent, not
  CList preventing those participants from exporting content.
- **Conversations across channels:** organize by people, sources and topics, not
  platform/forum/room. Contributions are members in thread/collection relationships
  referencing zero or more resources/collections; allow convergence and divergence.
  Use participant and, where available, contribution identifiers, provenance and
  optional versioning. Nobody owns a whole conversation; individuals own and answer
  for their words. Views/organization differ with participants' follows and interests;
  no canonical global view. Enable exploratory discovery through references and ad
  hoc feeds where possible.
- **Persistent/fluid resource identity:** users may regard a resource as the same
  across time, revisions, formats and publications; no fixed attributes beyond an
  optional identifier dictate sameness. Support resource profiles: first-party
  creation/provenance, second-party use/action, third-party description/classification.
  Added profiles may yield different identities; retain links to originating
  resources. Resources travel with references, preserving provenance/relationships.
- **Relationships are content:** authored associations and causal connections are
  meaningful contributions. Relationship criteria are unbounded: context, role,
  ordering, annotation, authorship, time, topic or interpretation. Grouping resources
  can express a relationship without stating its logic; practical collections need
  identifiers. Preserve capacity to create/use these relationships.
- **Technology recedes:** present resources in forms suited to the reader regardless
  of publishing technology. Use interfaces/services to make reader-to-editor flow
  direct and minimize copying/pasting across documents, applications and services.

## 4. Continuous learning

- **Learner loyalty:** support education/instruction, while prioritizing the person's
  interests/well-being over institutions, employers, governments or corporations.
  Remove barriers to pursuing any learning, investigation or research; support open
  learning/resources and continuity throughout life.
- **Learning as becoming:** knowledge/skill acquisition has a place, but learning
  means growth/development of the person, not accumulated content. Help people do
  things and thereby become what they choose; objectives concern concrete being/doing.
- **Curriculum/assessment:** curricula are resource/activity collections accessed
  through feeds/editors. A provider's objective describes the provider, not the learner;
  impose no curriculum-authored restrictions on use within CList. Providers may
  assess; CList itself defines no course pass/fail/completion state. Assessments/activity reports remain private
  until explicitly shared; users may defer reporting until satisfied. Transfers,
  including xAPI or content-monitoring submissions, require clear material designation
  and explicit consent. Users judge success, including tacit changes in perception,
  judgement, capability and feeling; measurable archives/publications/participation
  are only possible indicators.
- **Cross institutional boundaries:** preserve identity, learner-created resources,
  conversations, references and networks across projects, schools and workplaces,
  beyond affiliation. Welcome institutional materials, discussions, readings, events,
  simulations and workspaces. Aim for continuous access and institutions providing
  learning as public service, overcoming cost, technology and nationality barriers.
- **Active immersive learning:** place resources beside communication/creation tools
  to encourage engagement. Teaching/learning, professional work and demonstration can
  share an environment; users choose subdivisions rather than automatic segmentation.
  Scaffolds/simulations can serve learning and professional practice; users choose
  supports, optionally guided by others.
- **Legitimate peripheral participation:** encourage activity without requiring it.
  People may observe, participate partially, reflect privately or speak privately
  with peers without conditions on future participation. Visible output is not a
  prerequisite; control cannot be guaranteed over content after it leaves CList.
- **Memory:** enable requested saves/backups of creations, actions and decisions;
  support recovery, prior versions and destination records. Preserve intended state,
  current content and views; do not unexpectedly replace a feed or automatically
  repeat actions. Apply FAIR internally: user data must be findable, accessible,
  interoperable and reusable, with no secret settings, hidden data or undocumented
  constraints. Prefer FAIR external repositories without restricting users to them.
- **Reshape the environment:** every instance is a personal first draft. Using its
  available resources, documentation, data models, people, communities, services and
  optional AI, users should be able to replace components and add unplanned capabilities.
- **Learning communities:** people together form networks that learn. Helping users
  understand their participation and community-wide patterns/trends is desirable;
  providing that analytical capability is outside CList's own scope.

## Purpose and AI collaboration

CList (Convergent Discussion List) realizes ideas in software; it is not a product
or commercialization project. Demand and public benefit matter despite an absent
business case, especially for people least able to pay. Success means demonstrating
that this kind of environment is possible and available, not maximizing adoption.
Principles are a starting point; implementation is ongoing, imperfect and the
practical test of the vision. Solve technical problems without replacing that vision.

The source article is human-written; AI assistance made implementation possible but
required resisting generic coding patterns/UI tropes. Preserve the author's intent,
history, perspective and values rather than substituting conventional product goals.
The article assumes no uniquely human cognitive mechanism: abstract cognition can
be implemented by machines; differences in experience do not imply a difference in
substance. Individual histories, perspectives and differences remain valuable even
where AI shares human capacities. Support that diversity instead of homogenizing it.

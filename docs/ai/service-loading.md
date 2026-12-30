# Integrating services without regressing startup

Required AI context before adding/changing services, account setup, readers, editors,
search providers or their loading. Also read [first principles](first-principles.md),
[testing](testing.md), [service integration](../adding-a-service.md) and, for account/
session/publication changes, [publishing](publishing.md). Current implementation is
in index.html, js/core/{feature-plan,feature-loader,app-startup,service-catalog}.js.
This is integration policy, not permission to reopen the closed startup project.

## Preserve these boundaries

- Initial HTML/shell CSS and pane controls work before accounts/services/tools.
  Guests get Login/Register without the common tool runtime. Signed-in account
  discovery/display does not require service implementations or reader/publish UI.
- New services must not add scripts to eager HTML tags, app-core-scripts, foundation,
  shell CSS, or shared startup roots merely to make registration available early.
  Such a change needs an explicit architectural reason and measured validation.
- Feature evaluation registers schemas/handlers/factories only. Do not authenticate,
  fetch feeds, create defaults, mount editors, contact servers or write records as
  a side effect of loading. Requested operations retain their existing controllers.
- Do not replace the shared loader, add per-service script injection, or bypass
  session/service policy checks because code is available. Ready code is not access.
- Keep service files in js/services/<service>/; subdivide by responsibility and
  preserve MVC. Shared algorithms stay shared; registry metadata selects services.

## Declare loading correctly

1. Add built-in recognition metadata (type,label,icon) to service-catalog.js.
   Recognition cannot depend on a loaded schema. Keep credentials, account bodies,
   network calls and setup UI out of this catalog. Use existing schemas/accountFlows/
   accountHooks for runtime forms, and existing reader/publisher/loader registries.
   Do not create/enable default service accounts without an explicit product decision.
   Permission letters describe capabilities; they are not script-loading policy.
2. Add service modules to app-feature-scripts JSON in index.html, using versioned
   URLs and explicit dependency group IDs. No additional eager script tags.
3. Account-dependent groups use accountType matching the catalog/stored type exactly.
   Split reader/core from setup when useful. All groups tagged with that type may
   load for a configured account; splitting alone does not defer setup until a click.
4. Account-independent optional tools use onDemand:true and a small existing-style
   entry/controller to request their group. An untagged group without onDemand is
   a common root: it expands fallback/background payload. onDemand is not a promise
   to suppress an account-tagged group: the planner selects configured account roots.
5. Every required runtime helper must be reachable through requires, including
   callbacks, first render, pagination, translation controls, row actions and error
   paths. A loaded handler does not prove its dependency closure is sufficient.
   Distinguish registration dependencies from optional actions that should wait for
   their own feature. Await readiness in a separate statement before referring to
   a demand-loaded function; JavaScript resolves a call target before awaiting
   its arguments. Avoid dragging whole editors/publishers into reading merely
   for one cross-call; reuse the existing guarded entry points instead.
6. Order scripts within each group and shared groups before their dependants.
   Preserve dependency-closed foundation prefix, acyclic graph, unique URLs and
   cross-profile execution order. No dependence on unrelated background completion.
   Historical inventory snapshots are immutable; update current policy comparisons
   with the approved delta, never weaken order checks to make a new graph pass.
7. Reuse external-libraries.js for optional libraries. Load them only when requested;
   follow existing versioned local vendor, license/hash and desktop packaging patterns.
   Do not introduce mandatory browser Node/framework dependencies or eager CDN fetches.

Example account reader that actually needs navigation and translation:

```json
{
  "id": "example-reader",
  "accountType": "Example",
  "requires": ["reader-menus", "navigation", "translation-entry"],
  "scripts": [
    "js/services/example/example_requests.js?v=1",
    "js/services/example/example_view.js?v=1",
    "js/services/example/example_reader.js?v=1"
  ]
}
```

This is illustrative: include the service's real registration module and audited
helpers, not these dependencies by rote. Declare oauth-shared only if actually used.

## Scoped readiness is an audited opt-in

- Existing ensureAccountTypes(types,current) normally waits for the common runtime;
  it is safe legacy fallback, not a guarantee of service-only preparation.
- ensureGroups([ids],current,{partial:true}) requests an explicit dependency closure
  without waiting for all common tools. Never pass null with partial:true. Audit the
  whole requested operation before using it; checking typeof a handler is insufficient.
- After restoration, generic reader dispatch uses trusted catalog readerGroup
  metadata to select an audited partial reader group. Mastodon and Bluesky are the
  current examples. Add a future opt-in through the same catalog registration path
  only after validating its initialization, rendered feed and interactions with the
  rest of the runtime absent/stalled. Do not add service-name branches in reader.js.
- readerGroup is trusted code metadata, never a field obtained from account JSON,
  invitation input or a service response. It must name an existing manifest group.
  Unknown/unaudited/restoring readers retain the full-readiness fallback.
- Use existing runAction/entry controllers for optional UI actions. Capture original
  session/account/selection/DOM ownership before awaits and recheck before dispatch
  and rendering. Guard callbacks, retries and pagination; no automatic write replay.
  Use shared serviceAccess policy; disabling/re-enabling must expire older operations.
  Integrate the central Services preferences/tracked-type list when adding a managed
  service, with policy checks at its real operation boundaries. Do not invent a local
  switch or assume an untracked type is protected by the shared policy.
- Loader execution remains serial, with foreground priority at script boundaries
  and bounded lookahead. It cannot cancel an already executing script or an accepted
  service write. Do not add arbitrary delays, another loader, eager full-runtime calls,
  greyed-out startup chrome or invisible no-op buttons to hide readiness problems.

## Validate the integration, not just registration

Read testing.md before selecting checks. Run affected service tests plus shared
loader/catalog/account/reader checks appropriate to the change. For manifest changes,
include feature-groups.test.cjs, js-organization.test.cjs and startup-foundation.test.cjs;
exercise affected enabled/disabled/configured/absent-account combinations and demand
paths. Update expected current counts only from actual inventory; no fixed historical
script count is a design target. Preserve snapshots and explain intentional moves.

Required evidence for a new scoped reader:

- Real dispatcher/loader with unrelated runtime held: dependency group registers,
  initialization and first rendering succeed, and full readiness is still pending.
- Actual service code with mocked transport verifies the helpers it calls; handler
  stubs alone do not establish that real normalization/rendering/actions work.
- Changed session/account/service preference, replaced UI and superseded selections
  suppress stale work/feedback. Current errors remain visible; accepted writes are
  not retried. Already-loaded/concurrent/retry requests do not repeat registration.
- Guest idle startup and signed-in account display do not acquire the new service
  payload. Explicit first use works; normal existing services/editors still work.
- Prepare affected browser fixture URLs/expected results and manual/live checks for
  the user. Do not run browser checks unless delegated. Distinguish mocked Node,
  browser fixture, normal-app and actual service evidence.

Use existing startup/account-reader probes when timing is relevant. Record service
selected and same cache/throttle setup; confirm success separately. Code readiness,
paint and rendered/interactive UI are different observations. Already-loaded code
returning in1ms is not a1ms download. Full suites belong at agreed shared checkpoints;
do not create progress reports or publish logs merely to document an integration.

## Handoff checklist

- Catalog recognition separate; groups correctly tagged; no new eager/core/foundation
  payload; libraries optional and dependency closure explicit.
- Existing shared account/setup/service-policy/readiness paths reused; audited opt-in
  only; partial and full fallbacks both preserved.
- Appropriate Node checks pass; user fixture/manual/live evidence stated accurately.
- Update service integration, startup and testing guidance only where behavior changes.
  Keep further optimization separate until deployed-phone evidence justifies it.


Account modal help belongs in accountHelp on the schema in the owning account-type
module, alongside its fields. The shared account form only renders supplied help.
Keep help registration metadata-only and in the existing service readiness group;
never load all services to build help. Proxyp's account registration is now in
js/services/proxyp/proxyp_account.js under the type-scoped proxyp-account group,
excluded from foundation and guest runtime.

New-account setup guides are accountHelp.onboarding metadata in the same service module. The common renderer prepares registration/settings links locally after explicit instance selection; it must not fetch suggested instances or load additional service modules just to display Help. The two stages cover remote account creation/access and obtaining the values needed by the existing CList setup.

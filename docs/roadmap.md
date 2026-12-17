# CList roadmap

## Hosted CList instance settings: public ORCID client ID

Add a domain administrator control for the instance's public ORCID application
client ID, feeding the existing config.orcidClientId override. Standard domains
already autofill APP-NUH7R6B99S9SWU27 via defaults.js; unknown hosted domains use
administrator-supplied IDs. Preserve saved per-account overrides. Existing App
Settings only writes external service /admin/settings endpoints: design real
instance-scoped persistence and public reads before claiming this control saves
for all visitors. Keep admin authorization and public nonsecret discovery separate;
no server-held ORCID secret or intermediary sign-in. Domain/callback registration
remains the administrator's responsibility. Current deployment-file configuration
works; admin UI/persistence integration pending.


## Priority: easy startup for downloaded desktop installs

Offline hostname setup implemented: --setup-local-hostname installs
127.0.0.1 localhost.mooc.ca with explicit OS administrator authorization. It
preserves original bytes/permissions, backs up before append, skips existing correct
entries and rejects conflicts. Only the setup worker elevates; ordinary startup
never edits hosts. --check-local-hostname performs a read-only check. Windows
mapping installed and verified with a no-wire/cache-only lookup on 2026-12-16.
Include this existing setup action in the forthcoming easy-startup/shortcut UI.
macOS/Linux authorization wrappers require native verification; full disconnected
browser/local editor testing and uninstall integration remain pending. Public
release downloads must be updated separately from local executable rebuilds.

Certificate prerequisite implemented in source: provision/upgrade both localhost
and localhost.mooc.ca SANs with staged validation, backups and rollback. Launcher
supports --host localhost.mooc.ca; default localhost remains for browser-storage
compatibility. Include hostname choice in the future easy-startup/shortcut work;
rebuilt executable validation remains pending.

Provide a desktop icon/shortcut as a priority in the downloaded CList installation
workflow. One action starts the bundled local server with existing trusted
certificates and opens CList in the browser. If CList is already running, reuse it
and open the browser instead of starting a duplicate. Keep the fixed local origin
so saved login/preferences persist. Include clear startup failure and shutdown
instructions; users should not need a terminal or a Python command. Coordinate
Windows packaging first, then equivalent supported-platform launchers.

Resolve the recurring LocalRSS startup dependency failure as part of this same
priority, not as a separate optional cleanup. The current source launch reports
`No module named 'aiohttp'` and skips the local RSS backend. Audit source-launch
requirements and frozen bundle dependency/resource collection; preserve the existing
`--check-localrss` checks. Verify the downloaded package on a clean installation
without requiring users to run pip or install Python dependencies. Startup feedback
must clearly distinguish CList being available from its LocalRSS backend failing.
Run the required LocalRSS bundle/backend tests and validate the finished package;
a working main page alone does not establish that LocalRSS started successfully.

Requested as priority on 2026-12-16; implementation and packaged-install validation
pending.

## Broader OpenID Connect support (2026-12-15)

User requests future exploration of full OpenID support. Track modern OpenID Connect
(OIDC); legacy OpenID2 and any CList-as-provider role need separate scope decisions.
Current ORCID browser authentication is a first relying-party integration,not full
OpenID support. Keep personal/direct operation and portable configuration as defaults;
no compulsory intermediary,server-held application secret or external login provider.

Explore configurable providers,validated discovery/public signing keys,key rotation,
provider-supported browser flows,claims/consent and association/disconnection. Prefer
code+PKCE where supported;ORCID's ID-token-only flow is provider-specific,not the
universal default. Assess optional CList sign-in separately from linking an external
identity; authentication must not silently merge identities or grant permissions.

Reuse proven ORCID verification/state/nonce/session/callback-lifetime work. A future
common OIDC layer should accept explicit trusted provider configuration and return
verified claims;service adapters retain ORCID checksum/URI mapping and domain actions.
Identify external identities by the pair (issuer,subject),not name/email alone.
Keep public configuration portable and provider-specific callback restrictions visible.
No new identity category letter has been assigned.

For current ORCID,keep fixed trusted issuer/key URL,RS256,nonce/audience/time checks,
private review/storage and on-demand loading. Do not generalize configurable discovery,
all algorithms or all flows before a second concrete provider supplies requirements.
No runtime refactor required merely to reserve this path. When implemented,extract
shared modules rather than copy verification/controllers;load them only for requested
identity features. Validate real providers separately from local cryptography fixtures.
See [ORCID plan](ai/orcid-association-scope.md).


## Collab hosted editors reported deployed (2026-12-15)

Claude reports standalone Slides and LaTeX source editing implemented and deployed;
public capabilities independently advertise both. See [report review](ai/document-sharing-hosted-editors-report-review-2026-12-15.md).
User confirms the hosted Share editing-link workflow;targeted policy/enforcement
checks remain separately evidenced. Server changes reported committed/pushed. contentRevision
metadata/export freshness and future DID-group grants remain separate follow-ups.
Older hosted-tool entries below are historical,not current implementation status.


## Startup efficiency phase closed locally (2026-12-15)

Implementation and local validation through FS46/closing FS47 are complete.
[Closing report](ai/startup-phase-close-2026-12-15.md):2435 Node tests and3 Python
launcher tests pass;user browser/normal checks confirmed. Mount the updated site and
verify production compression separately,then collect actual phone/5G results.
Use those results to choose further optimizations;no further rollout in this phase.
Deferred Load blank fresh-document behavior remains a separate functional follow-up.


## Future OpenChart support (2026-12-15)

Requested future support for [OpenChart](https://openchart.steamfield.io/), for
charts, tables and maps defined by JSON specifications. Scope and integration
approach remain to be planned; no implementation or new dependency added now.


## Optional Markdown save after HTML editing (2026-12-14)

Requested for later:when a document started as `.md` and was converted to HTML for
editing (including an applicable Collab workflow),offer conversion back to Markdown
on Save. Keep HTML saving available;make conversion explicit and preserve the source
file unless an overwrite is explicitly chosen. Plan fidelity/unsupported formatting,
original source provenance and editor/export routing before implementation. Separate
from collaborative plain-text Markdown editing. Not implemented in current startup work.


## Collaborative Markdown source editing (2026-12-14)

Requested for later:collaboratively edit Markdown `.md` as plain-text source,
preserving Markdown syntax rather than converting it to rich-text HTML. Reuse
shared-document identity/invitations and service-owned lifecycle;review editor and
server format support before implementation. Separate from the current explicit
Markdown-to-HTML conversion into HTML/Collab. Not implemented in this slice.


## Priority: fast guest-first startup (2026-12-13)

Approved [AI plan and FS01–FS09 progress map](ai/fast-startup-plan.md), tracked
independently of Collab SH work. FS01 source audit and user observational probe are
ready;47 existing startup/pane/inventory Node checks pass. Cold/mobile timing is
pending and no application startup behavior has changed. Prioritize HTML/shell CSS,
working pane buttons, cheap session check, default Read, guest login or signed-in
accounts, then foreground-priority background loading. Follow incremental gates.

## Collab hosted tools — reader deployment reported; editing underway (2026-12-13)

User requested future instructions for Claude to finish standalone server reading:
Slides as a read-only presentation, LaTeX as live read-only source. PDF is strictly
optional export. Reuse invitation contract/enforcement, including passive revoke/
expiry checks; preserve server uncommitted work. CList reading for richtext, Slides
and LaTeX and reading-link copying are already user-confirmed. Prepare the server
implementation/test request at a later agreed step; nothing sent or deployed yet.

## Shared-document follow-ups (2026-12-11)

Invitation owner controls, rich-text reading, editing connections, Chat creation,
account announcement composition and explicit public-stream publication are
implemented. User confirmed public reading-link publication/inspection. Current
workflow:[Sharing collaborative documents](document-sharing.md). Progress/evidence:
[AI sharing map](ai/document-sharing-plan.md). The earlier deferred-sharing entry
below is historical; its original symptoms are not current acceptance criteria.

Remaining:Slides/LaTeX hosted tools; editing/Chat/Post invitation-holder forwarding;
format-aware owner document opening; local-draft promotion/body/reference preservation
and provider-sync coverage; public announcement retraction and wider DID/pagination
support. Server invitation enforcement and remaining live workflow evidence are
tracked separately from client mocks. Public links can be revoked for document
access, but distributed announcement copies cannot be withdrawn.


## Collab document identification and empty records (2026-12-10)

User wants recognizable saved titles and a way to tell what server documents
contain; many entries have short random IDs and appear empty. Investigate the
Collab server list/detail contract and persistence before implementing metadata
writes. CList currently retains only returned id/title; extra server fields are
unknown. Source is not present in this checkout; server work has been managed by
Claude. Current scrolling/count/untitled-label change does not rename records.

Recommended direction: preserve stable resource IDs, store human title separately,
prefer user title then first heading/nonempty line, and expose an authorized short
preview, last-modified time and reliable empty/content status in list metadata.
Confirm what is already supported before proposing endpoints. Avoid connecting to
every document merely to render a list. Review when remote blank resources are
created: client creation connects before its optional seed check; local editor
activation itself uses a local Y.Doc. Actual sources of existing empty entries
remain unconfirmed. Present empty records clearly; any cleanup needs separate user
selection/authorization rather than inferred deletion.

## Review collaborative document sharing — deferred (2026-12-10)

User chose to set the whole document-sharing behavior aside until after the current
selective-loading exercise. Revisit its action flow and presentation together.

- The document Share button (`collab-invite-btn`) initially showed "Could not read
  sharing settings (HTTP 404)." A later credential-free read of that document's
  settings returned HTTP 200; the original failure's cause remains unconfirmed.
- User then reports that **Check current settings** opened an additional text
  editor containing a co-edit link and offering publication through account Post.
  This action should check access settings; investigate why it opened the posting
  flow. Do not assume the user clicked Post.
- Review the distinctions between access settings, Copy, Chat and Post. Checking
  settings should not open a composer, change access or publish anything. Keep
  original document/session captures, accepted/uncertain write receipts and explicit
  publication choices intact.
- Reproduce the actual button/event sequence in the browser, check request URLs
  and responses, and add focused regression coverage once the cause is established.
  Neither symptom has been reproduced by the agent; no sharing or publication
  changes were made during this investigation.

This is separate from feed-item **Share to chat** and the current Chat loading work.

## Create discussions across live chat services — planned (2026-12-10)

Extend **Create new discussion** to let the user choose any supported live chat
service, including future integrations with Jitsi, BigBlueButton and Zoom.

- Keep one shared creation flow for the name and service selection, extending it
  with service-specific options where needed. Reuse existing components and service
  adapters rather than adding independent creation interfaces for each provider.
- Keep the meeting/chat provider separate from the Room directory used to list or
  discover rooms. Preserve the application-neutral directory contract; each adapter
  supplies its own creation and join information.
- Respect configured accounts, service availability and each provider's access
  requirements. Capture the selected provider/account/options before asynchronous
  work, retain accepted or uncertain creation results, and never automatically
  repeat an uncertain creation request.

This records future intent, not current support for these providers or authorization
to implement them now. Individual service scopes/categories will be confirmed through
the planned-services process.

## Google Search access and API transition — deferred (2026-12-10)

User chose to defer live Google access troubleshooting and proceed with selective
loading. The Google fixture passed 57 checks; the live API returned "Permission
denied on the service." A successful live Google query remains unverified.

- Check the API key's Cloud project, API enablement/restrictions and existing-customer
  eligibility. Do not assume a search engine identifier identifies the Cloud project.
- Google's [Custom Search JSON API overview](https://developers.google.com/custom-search/v1/overview)
  states that new customers are no longer accepted and existing customers must
  transition by January 1, 2027. Plan a replacement separately, preserving user
  choice, captured credentials/query ownership and supported search modes.
- Retain the existing adapter and visible error feedback pending a decision. No
  replacement provider, account migration or access-policy change follows from
  deferring this issue. Resume with separate fixture and live-service evidence.

## Additional proxy servers — planned

Support additional proxy servers besides Proxyp. This is future work; current
routing and provider selection remain unchanged.

- Define a shared provider interface and explicit configuration/selection, reusing
  existing request and service components rather than adding per-feature routing.
- Account for the different requests used by URL loading, Calendar, OASIS and
  Etherpad, including their authentication and file/method forwarding needs.
- Distinguish external proxy providers from the desktop launcher's local proxies
  for kvstore and remote services; do not assume they are interchangeable.
- Keep endpoints, credentials and operation ownership captured together. Preserve
  guest use, accepted/uncertain write receipts and the prohibition on automatic
  write replay. Do not silently switch providers or forward data to another server.
- Any future access control must have a clearly defined scope. The experimental
  “Web relay” switch was removed at the user's request; it is not a current feature.


Collab server handoff addition (2026-12-12):include explicit recorded format in
authorized document-list rows so CList can show matching icons without per-row
requests. Client preserves it now; absent/unknown legacy formats remain neutral.
Do not infer or silently assign formats from IDs. Rich titles/previews/empty status
remain part of the separate list-metadata follow-up.


Collab format-list metadata request prepared for immediate Claude work (2026-12-12):
[implementation/test/deployment handoff](ai/document-sharing-list-metadata-server-request.md).
Owner list formats and safe legacy classification are scoped together. Hosted viewers
remain a separate pending request. Deployment/user icon confirmation not yet received.


Hosted viewer request/package prepared (2026-12-12):
[Claude implementation and test request](ai/document-sharing-hosted-readers-server-request.md).
Local handoff ZIP:outputs/collab-hosted-reader-handoff-2026-12-12.zip. Includes tested
Slides renderer assets/source. Coordinate with active list-metadata server work;
no deployment or hosted-viewer completion reported yet.


2026-12-13 update:Claude reports hosted Slides/LaTeX source readers and list-format
metadata deployed; agent confirmed public health/capabilities, not user documents.
User has asked Claude directly to scope/implement hosted editing. See
[report review](ai/document-sharing-hosted-readers-report-review-2026-12-13.md).
User external-reader/icon checks and editing report remain outstanding; historical
"handoff pending" notes below predate this update.

2026-12-13 user confirmation:live document format icons display correctly and a
standalone reading link works. Unknown icon changed to question mark; Slides to
presentation board. Hosted editing report remains pending from Claude.


## Following list pagination

Requested 2026-12-17: paginate following lists rather than placing them in a scrolling list. Keep a Help button at the bottom of each page, with the shared account-button presentation and standard ← Back navigation. Pagination is future work; current list actions remain unchanged.


## Account editing presentation

2026-12-17: standardize all Accounts editing forms in the shared large modal, with editing controls on the right. Implemented shared generic create/edit and custom accountFlows setup modal entry on 2026-12-17, including existing ORCID embedding. Current-phase browser presentation is user-confirmed (2026-12-17); full Node checkpoint passes. Service-by-service onboarding review remains future work.


## Review account onboarding instructions

2026-12-17: current ORCID/LaTeX/formatting and account-modal browser work is user-
confirmed for this checkpoint. Review and test each service's New Account Help
separately, including registration links, chosen-instance routes, developer/credential
steps and connection success. Improve onboarding incrementally based on that review.
Do not equate the current UI confirmation with every service's remote setup tested.

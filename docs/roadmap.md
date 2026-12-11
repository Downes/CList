# CList roadmap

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

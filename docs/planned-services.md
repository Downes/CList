# Planned services support list

Services requested for future CList support. This is a planning list, not a list of
implemented or enabled integrations. Category choices require user confirmation;
recording a service does not authorize its implementation.

Establishing this list is part of [S01 of the loading plan](ai/selective-loading-plan.md#s01-checklist).
Its setup and existing-category audit are complete; ongoing requests are maintained
here after S01. Audit qualifications are recorded below; no category meanings were changed.

## Live chat

Confirmed category name for synchronous text, voice and video services, including
future Jitsi-style integrations. The existing configurable listing-server account
is displayed as **Room directory**; its internal type remains `Discussions`. This
name does not implement Jitsi or assign a new permission letter.

## Service categories

Use the existing account-permission vocabulary as the starting classification.
A service can have multiple categories, such as `rw`. These labels do not change
runtime permissions, authorization or selective-loading policy.

| Letter | Category | Meaning |
|---|---|---|
| `r` | Read | Retrieve/display feeds, posts or other service content. |
| `w` | Write | Publish/post content to a service. |
| `p` | Credential store | Account/credential-store service role. |
| `e` | Editor | Author/edit content using a service-backed editor. |
| `t` | Translation | Translate content. |
| `g` | AI assistant | Interactive AI assistance. |
| `z` | Summarization | Generate summaries. |
| `b` | Bin/page publication | Store/publish pages or structured content through a bin destination. |
| `s` | Legacy relay/subscription | Historical flag; not the current feed-collection mechanism. Do not assign to new requests without explicit confirmation. |

References: [account permissions](accounts-structure.md#permissions-flags) and
[service integration](adding-a-service.md#permissions-field).
Not every feature has a letter: annotation integrations may be selected by type;
collections and some accountless tools use other capabilities. If a request does
not fit, explain the gap and propose a classification or vocabulary extension for
confirmation. Do not silently invent letters or force a misleading category.

### S01 category audit notes

- `p` has historical overlap: account documentation describes credential storage,
  but the current Proxyp schema defaults to `p`, and Post visibility also accepts it.
  Keep existing semantics; confirm the intended category before assigning it to a
  new service. S01 does not resolve or rename it.
- `b` is broader in current use than bin/page publication: Dropbox uses it for saving
  files and separately supports loading. The service-integration guide also omits
  `b` from its permissions table. Treat these as documented gaps, not new letters.
- Letters are roles, not guaranteed interfaces or loading boundaries. Calendar and
  search do not map cleanly onto ordinary account-reader dispatch; `AI` alone does
  not enable `g`, `t` and `z`. See the [S01 audit](selective-loading.md#service-category-audit).

## Category proposals

- **Identity providers:** candidate separate category; no letter assigned or confirmed.
  The user identified identity provision as ORCID's primary purpose. ORCID remains
  classified `rw` for now; revisit its classification if this category is adopted.

## Requests

| Service / link | Requested support | Proposed categories | Confirmed categories | Status | Notes |
|---|---|---|---|---|---|
| [Substack](https://substack.com/) | Read publications and publish from CList. | `rw` | `rw` | Planned | Requested and categories confirmed 2026-12-05. [Publication RSS is documented](https://support.substack.com/hc/en-us/articles/360038239391-Is-there-an-RSS-feed-for-my-publication). Publishing integration feasibility is unverified; do not assume a supported posting API. |
| [ORCID](https://orcid.org/) | Read researcher profiles/work metadata and add/update record items; identity provision is its primary purpose. | `r`; optional `w` | `rw` (provisional classification) | Planned | Requested and `rw` confirmed 2026-12-05, for now. User proposed considering a separate identity-provider category; no letter assigned. [Production record writes require Member API access and user permission](https://info.orcid.org/what-is-orcid/services/). |

## Addition and update workflow

1. The user requests a service. Identify the intended service and requested support;
   clarify an ambiguous name or function before choosing categories.
2. Suggest letters with a brief rationale. Verify uncertain capabilities from
   suitable service documentation; distinguish intended support from demonstrated
   API availability. A request need not become a feasibility investigation.
3. Record the request and proposal as **awaiting category confirmation**, leaving
   confirmed categories empty. Ask the user to confirm or adjust the proposal.
4. On confirmation, record the agreed letters and mark **planned**. Preserve any
   limits, priorities or qualifications the user supplied; do not infer priority
   from list position or silently broaden scope.
5. Later implementation follows the [incremental loading plan](ai/selective-loading-plan.md),
   existing MVC architecture and testing protocols. Use **in progress** only when
   work starts. Move to **supported** only with links to implementation/docs and
   clearly scoped validation; distinguish partial support and pending checks.
6. Preserve entries as history when supported, deferred or withdrawn. Propose any
   changed category/scope for confirmation before changing the agreed designation.

Keep this document current when the user requests additions or confirms proposals.
Use user-supplied priority; otherwise preserve request order. Do not prepopulate
services from suggestions, inferred interests or already-supported integrations.

## ORCID association scope (2026-12-15)

Current requested first use:connect/register ORCID, optionally publish its canonical
URI in DID alsoKnownAs and author metadata. [Initial scope](ai/orcid-association-scope.md).
Design only; existing provisional rw classification remains, with no new category
letter or ORCID record-write implementation.

ORCID first private-association client slice started2026-12-15. No ORCID record
reader/write integration or category change. Direct browser identity authentication implemented; public client registration/live validation pending.

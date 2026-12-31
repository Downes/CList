# JavaScript directory organization

`js/editors/shared/` contains small reusable collaborative-editor ES modules.
The first,collaborative-part-selection.js,is imported into Slides' build;it is not a
classic startup script. Folder package.json declares ES module format without runtime
dependencies. Existing410 moved filenames remain;owned JS inventory is now426.


CList JavaScript is grouped by service or application feature. All 410 formerly
flat owned files retain their filenames. Model/data operations, controllers and
views stay together within their feature; their responsibilities and execution
order do not change. External/generated bundles remain in `js/vendor/`.

## Main directories

| Directory | Contents |
|---|---|
| `js/core/` | Startup, loading, shared utilities/UI, panes, cryptography and common data types |
| `js/accounts/` | Login/session, account forms, storage, authorization, personal options and service preferences |
| `js/identity/` | Identity management and Following |
| `js/migration/` | Account-server migration |
| `js/administration/` | Admin: App Settings, Server and Host agreements (draft) |
| `js/reader/` | Shared reader/menu/navigation, public feeds and OPML |
| `js/search/` | Find interface and shared provider support; provider implementations have subdirectories |
| `js/editors/` | Shared editor framework; HTML, annotation, LaTeX, Slides and Survey implementations have subdirectories |
| `js/references/` | References/citations and tags |
| `js/collections/` | Collection data, browsing, imports, opening and editor |
| `js/files/` | Local pages, file loading/saving, My Pages and storage-independent document copy contracts |
| `js/publishing/` | Shared publication/Save; collection publication has a subdirectory |
| `js/annotations/` | Shared annotation context, quotations and publishing support |
| `js/calendar/` | Local calendar, Event editor, ICS and subscription integration |
| `js/ai/` | Assistant, summary and translation features |
| `js/chat/` | Chat entry, session, directory interaction, messages, identity, heartbeat, document-copy consent and popup |
| `js/services/<service>/` | Mastodon, Bluesky, Discord, WordPress, Blogger, LocalRSS, Collab, Etherpad, Dropbox and other integrations |
| `js/vendor/` | Third-party/generated bundles; not moved or edited |

Native Annotate service modules are in `js/services/annotate/`; the local annotation
editor is in `js/editors/annotation/`. Shared annotation functions remain in
`js/annotations/`. Room directory account metadata is in `js/services/discussions/`.
The Survey editor (form panel, editor handler) is in `js/editors/survey/`; the Survey
account schema, instance I/O, read-pane reader, "Publish as form" builder and file-format
converters (`survey-formats.js`) are in `js/services/survey/`. All seven files stay in the one
onDemand `survey` group (2026-12-21).
Collab account/core/entry files share a directory but keep independent load groups.
Directory membership does not determine loading or enabled-service policy.

## Loading and paths

The explicit group manifest in `index.html` remains authoritative. Its file order,
group dependencies, account selection and on-demand flags are unchanged. Counts
remain389 feature scripts,15 foundation (included in common),174 common,87
account-dependent and128 demand scripts in20 groups. All-account automatic
selection remains261. Shell/standalone scripts and external libraries are separate.
No new bundler, runtime path resolver, compatibility copies or server requirement.

Root HTML entry pages (main application, authorization callback, Chat popup and
redirect) reference the new paths. Source-relative Collab/LaTeX library imports,
Slides imports and JSDoc references are rebased. Document-relative URLs for icons,
About, Chat popup and service calls retain their existing meaning. Desktop builds
already package `js/` recursively.

The [complete move inventory](ai/js-file-moves.json) records old and new paths for
review. It is documentation, not a runtime routing table. Existing Node tests that
load source by basename use `tests/helpers/script-paths.cjs`, which discovers the
actual owned tree and rejects missing/ambiguous filenames. Production script URLs
and browser fixtures use explicit new paths. No fallback silently reads old URLs.

## Exact owned file counts

These count the410 moved files, including standalone/type files outside the389
feature manifest. Vendor files are excluded.

| Directory | Files |
|---|---:|
| `js/accounts/` | 48 |
| `js/administration/` | 4 |
| `js/ai/` | 13 |
| `js/annotations/` | 5 |
| `js/calendar/` | 8 |
| `js/chat/` | 35 |
| `js/collections/` | 21 |
| `js/core/` | 14 |
| `js/editors/` | 16 |
| `js/editors/annotation/` | 8 |
| `js/editors/html/` | 1 |
| `js/editors/latex/` | 8 |
| `js/editors/slides/` | 8 |
| `js/files/` | 20 |
| `js/identity/` | 24 |
| `js/migration/` | 7 |
| `js/publishing/` | 11 |
| `js/publishing/collections/` | 4 |
| `js/reader/` | 17 |
| `js/references/` | 7 |
| `js/search/` | 5 |
| `js/search/providers/commons/` | 1 |
| `js/search/providers/duckduckgo/` | 1 |
| `js/search/providers/google/` | 1 |
| `js/search/providers/oasis/` | 1 |
| `js/search/providers/openalex/` | 1 |
| `js/services/0x0/` | 1 |
| `js/services/annotate/` | 9 |
| `js/services/blogger/` | 3 |
| `js/services/bluesky/` | 5 |
| `js/services/clistbin/` | 1 |
| `js/services/collab/` | 35 |
| `js/services/discord/` | 9 |
| `js/services/discussions/` | 1 |
| `js/services/dropbox/` | 10 |
| `js/services/etherpad/` | 9 |
| `js/services/gist/` | 1 |
| `js/services/grsshopper/` | 2 |
| `js/services/hypothesis/` | 2 |
| `js/services/jsonbin/` | 1 |
| `js/services/localrss/` | 14 |
| `js/services/mastodon/` | 9 |
| `js/services/peertube/` | 1 |
| `js/services/reddit/` | 1 |
| `js/services/wordpress/` | 6 |
| `js/services/youtube/` | 1 |
| **Total moved files** | **410** |

## Validation status

Full Node suite:2109 tests passed, zero failures/skips (2026-12-11). Includes
filename/mapping coverage, exact pre-move loading policy/order/version equivalence,
standalone script references, relative imports/JSDoc and inline fixture syntax.
User confirmed PASS:18 combined browser fixtures and all normal CList checks (2026-12-11). Directory reorganization is complete. This is separate from automated Node evidence and does not assert untested live writes. Static asset checks alone do not establish browser execution or live-service functionality.

ORCID has a thin account-aware schema and four on-demand dashboard modules under
services/orcid: public transport, profile parsing/exports, view and controller.
Identity-only OpenID adds one separately on-demand module and one callback-only
adapter, both in services/orcid. The shared callback page serves ORCID and existing
services; core/account startup closures are unchanged.

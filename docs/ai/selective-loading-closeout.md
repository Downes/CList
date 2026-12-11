# Selective loading closing audit

2026-12-10. User authorized finishing the remaining work before one combined
validation checkpoint, superseding per-slice browser gates for this closeout.
No server changes, deployment, commit or push included. Deferred Collab Share,
server document titles/previews/empty records and Google access remain roadmap work.

## Final selection

389 total feature scripts;15 foundation;206 automatic common;293 all configured.
17 demand groups defer96 scripts. Counts are selection evidence, not measured
latency. Account-conditioned groups remain independently enabled through shared
service policy; no per-service enable/disable algorithm added.

Translation workflow1 and Event editor1 are the final omissions. Calendar
subscriptions2 remain account-conditioned; disabling subscriptions must not disable
local calendar/Event functionality. Event metadata/guest ICS saving remain
available, with actual handler/savers registered only when requested.

## Common roots and reasons

These form the retained generic application baseline. Keeping a module common
is not a claim that further optimization is impossible. Shared auth, storage,
collections, publishing, file and session flows were not declared optional merely
because they have UI. Changes to those lifecycles require a separate scoped effort.

| Group | Files | Retained reason |
|---|---:|---|
| catalog | 1 | Shared shell, catalogue, reader/navigation or capability infrastructure. |
| external-libraries | 1 | Shared shell, catalogue, reader/navigation or capability infrastructure. |
| account-transfer | 3 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| references | 3 | Shared local document/editor/data/publication paths, not a service-account implementation root. |
| storage-account-data | 7 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| account-management | 3 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| personal-options | 6 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| auth-onboarding | 9 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| admin-settings | 4 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| password-confirmation | 3 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| identity | 21 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| migration | 7 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| following | 3 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| editor-framework | 14 | Shared local document/editor/data/publication paths, not a service-account implementation root. |
| reader-menus | 7 | Shared shell, catalogue, reader/navigation or capability infrastructure. |
| find-framework | 4 | Shared shell, catalogue, reader/navigation or capability infrastructure. |
| oauth-shared | 10 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| account-setup-shared | 2 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| opml | 1 | Shared shell, catalogue, reader/navigation or capability infrastructure. |
| localrss-shared | 1 | Shared feed authentication also used by public personal collections. |
| public-feed-catalog | 1 | Guest collection discovery, account schema/form hook, post-login seeding and guarded reading/editing APIs. |
| public-feed-presentation | 1 | Guest collection choices and shared normalized row bindings. |
| video-sources | 2 | Two synchronous URL parsers (3261 bytes); no transport or player initialization in the helpers. |
| search-providers | 1 | Shared shell, catalogue, reader/navigation or capability infrastructure. |
| local-pages-files | 16 | Shared local document/editor/data/publication paths, not a service-account implementation root. |
| etherpad-entry | 1 | Editor/account capability discovery and active invite bridge. |
| collab-entry | 3 | Common document URL/invite/creation and Load discovery before optional core. |
| account-registration-shared | 1 | Generic account/session/security/configuration or setup baseline; retain existing startup, recovery and synchronous UI contracts. |
| tags | 4 | Shared local document/editor/data/publication paths, not a service-account implementation root. |
| annotation-shared | 3 | Shared local document/editor/data/publication paths, not a service-account implementation root. |
| annotation-context | 5 | Shared local document/editor/data/publication paths, not a service-account implementation root. |
| collections | 21 | Shared local document/editor/data/publication paths, not a service-account implementation root. |
| calendar-events | 4 | Shared calendar data and ICS APIs are consumed by collection membership and exports; browser/view helpers are also required by Event forms. |
| calendar-publishing | 1 | Retained calendar browser publishing actions use these helpers; preserve captured publishing/session contracts. |
| collection-publication | 4 | Shared local document/editor/data/publication paths, not a service-account implementation root. |
| ai-entry | 1 | Shared shell, catalogue, reader/navigation or capability infrastructure. |
| summary-entry | 2 | Feed-button API and capture/view needed before optional summary requests. |
| translation-entry | 3 | Synchronous stored preference/toggle/controller and guarded API needed before optional transport. |
| discussions-account | 1 | Room directory account schema/discovery independent of live Chat. |
| chat-entry | 2 | Menu, toggle and captured feed-share entry before optional Chat implementation. |
| publishing-save | 14 | Shared local document/editor/data/publication paths, not a service-account implementation root. |
| webmention | 1 | Shared local document/editor/data/publication paths, not a service-account implementation root. |
| navigation | 3 | Shared shell, catalogue, reader/navigation or capability infrastructure. |
| editor-sharing-entry | 1 | Capability visibility and captured first-use API before optional panel dispatch. |

## Evidence and remaining confirmation

Full Node suite PASS:2103/2103, zero failures/skips; see outputs/selective-loading-final-validation.txt. The initial run exposed one outdated account-panel test loading the former Public Feed hook module. Corrected the fixture to load the common entry and reran the entire suite successfully. User reported PASS:14 fixtures and all normal CList checks passed (2026-12-10). This completes the selective-loading plan; deferred roadmap work remains separate.

Prior fixtures and normal flows are recorded in testing.md; no inference of live
service coverage from mocks. Closing validation uses one full Node test selection
and tests/selective-loading-final.browser.html (14 isolated fixtures run sequentially
in one visible iframe). Individual services are mocked; layout cases measure real
fixture geometry. Normal-app checks remain separate and user-run.

Final normal checks: reload, verify translation preference/toggle/first translation;
Calendar view and first Event selection/Add/Edit including an existing collection
event; confirm local Event/ICS choices remain available without a Calendar account.
Also spot-check Read/Find, public feeds, editors/Collab, summary, Chat and Save.
No publishing, deletion, new account/import or paid API call is performed by the
combined fixture. User chooses normal service checks in the configured app.

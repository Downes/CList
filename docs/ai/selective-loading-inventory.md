# S01 script inventory snapshot

Captured 2026-12-05 against code HEAD `147d345`; documentation working-tree edits are separate.

This is a complete assignment of current manifest entries to **candidate audit buckets**,
not an executable catalogue, a proven minimal dependency graph or a change in loading.
Keep each listed URL/version and relative order until its replacement is verified.

## Baseline

- Feature entries: **374**; unique file paths: **374**; missing files: **0**.
- Feature source bytes on disk: **1,818,688**.
- Active external script tags in HTML: **15**, **175,853** source bytes.
- Those tags comprise runtime config/defaults/recovery plus the coordinator and eleven shell modules.
- Bytes are on-disk source, not compressed response bodies, actual transferred bytes or total feature cost.
- Inline scripts, CSS/fonts, dynamic vendor/editor bundles, service requests and caches are excluded.
- Expected first-load feature script resources: 374; actual browser request counts/timings are unmeasured.
- SHA-256 of the exact ordered feature URL list joined by LF (no trailing LF): `3ecddcee398c5c83e974bc4978dd0963f68b8fd5b02a38f97f63105357150c9d`.

## Candidate group totals

| Candidate bucket | Files | Source bytes |
|---|---:|---:|
| `external-libraries` | 1 | 2,530 |
| `account-transfer` | 3 | 11,347 |
| `references` | 3 | 16,844 |
| `storage-account-data` | 5 | 28,817 |
| `account-management` | 3 | 28,604 |
| `personal-options` | 4 | 15,102 |
| `auth-onboarding` | 9 | 33,620 |
| `admin-settings` | 4 | 18,635 |
| `password-confirmation` | 3 | 6,921 |
| `identity` | 21 | 70,415 |
| `migration` | 7 | 33,827 |
| `following` | 3 | 8,247 |
| `editor-framework` | 13 | 80,332 |
| `reader-menus` | 7 | 30,897 |
| `find-framework` | 3 | 10,662 |
| `oauth-shared` | 10 | 32,855 |
| `mastodon` | 9 | 35,988 |
| `account-setup-shared` | 3 | 11,528 |
| `bluesky` | 5 | 32,884 |
| `discord` | 9 | 30,965 |
| `opml` | 1 | 2,397 |
| `localrss` | 13 | 82,103 |
| `public-feeds` | 5 | 26,865 |
| `video-sources` | 2 | 3,261 |
| `search-providers` | 6 | 26,061 |
| `local-pages-files` | 16 | 88,158 |
| `wordpress` | 6 | 20,322 |
| `blogger` | 3 | 10,332 |
| `html-editor` | 1 | 10,051 |
| `etherpad` | 8 | 37,745 |
| `collab` | 34 | 116,224 |
| `latex` | 8 | 42,529 |
| `slides` | 7 | 33,864 |
| `tags` | 4 | 17,123 |
| `annotation-shared` | 3 | 10,752 |
| `annotate` | 9 | 63,567 |
| `annotation-editor` | 8 | 43,484 |
| `collections` | 21 | 170,653 |
| `calendar-events` | 8 | 102,943 |
| `collection-publication` | 4 | 30,927 |
| `bins` | 4 | 11,215 |
| `dropbox` | 10 | 40,933 |
| `hypothesis` | 2 | 16,342 |
| `grsshopper` | 2 | 40,738 |
| `ai-assistant` | 5 | 13,480 |
| `summarization` | 4 | 7,712 |
| `translation` | 4 | 7,748 |
| `chat` | 32 | 109,019 |
| `publishing-save` | 14 | 71,264 |
| `webmention` | 1 | 3,818 |
| `navigation` | 3 | 12,103 |
| `editor-sharing` | 1 | 3,935 |

## Active external script tags

| Order | URL | Source bytes | Deferred |
|---:|---|---:|---|
| 1 | `runtime-config.js` | 74 | no |
| 2 | `defaults.js` | 360 | no |
| 3 | `js/startup-recovery.js?v=2026-11-27.11` | 2,752 | no |
| 4 | `js/app-startup.js?v=2026-11-27.14` | 7,512 | yes |
| 5 | `js/local-kvstore.js` | 15,151 | yes |
| 6 | `js/utilities.js?v=1` | 31,937 | yes |
| 7 | `js/ui.js?v=2026-11-27.3` | 52,005 | yes |
| 8 | `js/kvstore.js?v=2026-11-27.11` | 36,142 | yes |
| 9 | `js/session-lifecycle-workflow.js?v=2026-11-27.11` | 3,744 | yes |
| 10 | `js/session-lifecycle-view.js?v=2026-11-27.11` | 928 | yes |
| 11 | `js/session-lifecycle.js?v=2026-11-27.11` | 5,850 | yes |
| 12 | `js/pane-state.js?v=2026-11-20.21` | 2,168 | yes |
| 13 | `js/pane-view.js?v=2026-11-20.21` | 2,132 | yes |
| 14 | `js/panes.js?v=2026-11-20.21` | 6,738 | yes |
| 15 | `js/interface.js?v=2026-11-27.11` | 8,360 | yes |

## Full feature manifest

| Order | URL | Source bytes | Candidate bucket |
|---:|---|---:|---|
| 1 | `js/external-libraries.js?v=2026-11-27.13` | 2,530 | `external-libraries` |
| 2 | `js/account-transfer-workflow.js?v=2026-11-23.14` | 4,375 | `account-transfer` |
| 3 | `js/account-transfer-controller.js?v=2026-11-23.14` | 2,818 | `account-transfer` |
| 4 | `js/account-transfer.js?v=2026-11-23.14` | 4,154 | `account-transfer` |
| 5 | `js/references-state.js?v=2026-11-20.1` | 1,062 | `references` |
| 6 | `js/references-view.js?v=2026-11-24.1` | 6,598 | `references` |
| 7 | `js/references.js?v=2026-11-22.8` | 9,184 | `references` |
| 8 | `js/crypto_utils.js` | 11,587 | `storage-account-data` |
| 9 | `js/storage.js` | 4,756 | `storage-account-data` |
| 10 | `js/kvstore-remote.js` | 3,629 | `storage-account-data` |
| 11 | `js/kvstore-local.js` | 5,358 | `storage-account-data` |
| 12 | `js/account-state.js?v=2026-11-23.4` | 3,487 | `storage-account-data` |
| 13 | `js/account-reauthorization.js?v=2026-11-23.15` | 1,881 | `account-management` |
| 14 | `js/account-form.js?v=2026-11-23.15` | 8,331 | `account-management` |
| 15 | `js/account-panel.js?v=2026-11-24.1` | 18,392 | `account-management` |
| 16 | `js/personal-options-workflow.js?v=2026-11-23.13` | 425 | `personal-options` |
| 17 | `js/personal-options.js?v=2026-11-23.13` | 4,241 | `personal-options` |
| 18 | `js/personal-options-view.js?v=2026-11-23.13` | 4,977 | `personal-options` |
| 19 | `js/personal-options-transfer.js?v=2026-11-23.14` | 5,459 | `personal-options` |
| 20 | `js/auth-panel-state.js?v=2026-11-20.20` | 1,637 | `auth-onboarding` |
| 21 | `js/auth-panel-view.js?v=2026-11-20.20` | 3,168 | `auth-onboarding` |
| 22 | `js/auth-panel.js?v=2026-11-20.20` | 6,562 | `auth-onboarding` |
| 23 | `js/auth-credentials-workflow.js?v=2026-11-20.20` | 3,271 | `auth-onboarding` |
| 24 | `js/auth-session-workflow.js?v=2026-11-20.20` | 2,683 | `auth-onboarding` |
| 25 | `js/auth-credentials.js?v=2026-11-20.20` | 5,053 | `auth-onboarding` |
| 26 | `js/post-login-workflow.js?v=2026-11-20.20` | 4,277 | `auth-onboarding` |
| 27 | `js/post-login-view.js?v=2026-11-20.20` | 1,914 | `auth-onboarding` |
| 28 | `js/post-login.js?v=2026-11-20.20` | 5,055 | `auth-onboarding` |
| 29 | `js/admin-settings-apps.js?v=2026-11-20.20` | 2,495 | `admin-settings` |
| 30 | `js/admin-settings-workflow.js?v=2026-11-20.20` | 3,888 | `admin-settings` |
| 31 | `js/admin-settings-view.js?v=2026-11-20.20` | 4,784 | `admin-settings` |
| 32 | `js/admin-settings.js?v=2026-11-20.20` | 7,468 | `admin-settings` |
| 33 | `js/password-confirmation-workflow.js?v=2026-11-20.9` | 434 | `password-confirmation` |
| 34 | `js/password-confirmation-view.js?v=2026-11-24.1` | 2,340 | `password-confirmation` |
| 35 | `js/password-confirmation.js?v=2026-11-20.11` | 4,147 | `password-confirmation` |
| 36 | `js/did-identity-workflow.js?v=2026-11-20.13` | 2,474 | `identity` |
| 37 | `js/did-identity-view.js?v=2026-11-20.13` | 3,576 | `identity` |
| 38 | `js/did-identity.js?v=2026-11-20.13` | 5,990 | `identity` |
| 39 | `js/did-proof-workflow.js?v=2026-11-20.11` | 2,213 | `identity` |
| 40 | `js/did-proof-view.js?v=2026-11-20.7` | 1,783 | `identity` |
| 41 | `js/did-proof.js?v=2026-11-20.11` | 2,257 | `identity` |
| 42 | `js/did-publication-workflow.js?v=2026-11-20.11` | 3,558 | `identity` |
| 43 | `js/did-publication-view.js?v=2026-11-20.8` | 1,217 | `identity` |
| 44 | `js/did-publication.js?v=2026-11-20.12` | 4,447 | `identity` |
| 45 | `js/did-generation-workflow.js?v=2026-11-20.10` | 2,303 | `identity` |
| 46 | `js/did-generation-view.js?v=2026-11-20.10` | 1,377 | `identity` |
| 47 | `js/did-generation.js?v=2026-11-20.12` | 3,309 | `identity` |
| 48 | `js/did-rotation-workflow.js?v=2026-11-20.11` | 4,892 | `identity` |
| 49 | `js/did-rotation-view.js?v=2026-11-20.11` | 1,495 | `identity` |
| 50 | `js/did-rotation.js?v=2026-11-20.12` | 7,268 | `identity` |
| 51 | `js/did-removal-workflow.js?v=2026-11-20.12` | 3,307 | `identity` |
| 52 | `js/did-removal-view.js?v=2026-11-20.12` | 1,381 | `identity` |
| 53 | `js/did-removal.js?v=2026-11-20.12` | 4,654 | `identity` |
| 54 | `js/did-update-workflow.js?v=2026-11-20.13` | 7,839 | `identity` |
| 55 | `js/did-update-view.js?v=2026-11-20.13` | 1,213 | `identity` |
| 56 | `js/did-update.js?v=2026-11-20.13` | 3,862 | `identity` |
| 57 | `js/migration-preparation-workflow.js?v=2026-11-20.15` | 5,818 | `migration` |
| 58 | `js/migration-preparation-view.js?v=2026-11-20.15` | 4,079 | `migration` |
| 59 | `js/migration-preparation.js?v=2026-11-20.15` | 6,964 | `migration` |
| 60 | `js/migration-identity-workflow.js?v=2026-11-20.15` | 5,628 | `migration` |
| 61 | `js/migration-execution-workflow.js?v=2026-11-20.15` | 4,721 | `migration` |
| 62 | `js/migration-execution-view.js?v=2026-11-20.15` | 1,731 | `migration` |
| 63 | `js/migration-execution.js?v=2026-11-20.15` | 4,886 | `migration` |
| 64 | `js/following-workflow.js?v=2026-11-20.5` | 1,415 | `following` |
| 65 | `js/following-view.js?v=2026-11-20.5` | 2,485 | `following` |
| 66 | `js/following.js?v=2026-11-20.5` | 4,347 | `following` |
| 67 | `js/editors.js?v=2026-11-27.11` | 14,871 | `editor-framework` |
| 68 | `js/editor-state.js?v=2026-11-20.1` | 1,610 | `editor-framework` |
| 69 | `js/editor-switch-view.js?v=2026-11-24.1` | 5,661 | `editor-framework` |
| 70 | `js/editor-switch.js?v=2026-11-27.6` | 15,887 | `editor-framework` |
| 71 | `js/editor-controls-state.js?v=2026-11-20.1` | 1,347 | `editor-framework` |
| 72 | `js/editor-controls-view.js?v=2026-11-24.1` | 5,374 | `editor-framework` |
| 73 | `js/editor-controls.js?v=2026-11-20.1` | 11,067 | `editor-framework` |
| 74 | `js/editor-panes-state.js?v=2026-11-20.1` | 1,263 | `editor-framework` |
| 75 | `js/editor-panes-view.js?v=2026-11-20.1` | 3,642 | `editor-framework` |
| 76 | `js/editor-panes.js?v=2026-11-20.1` | 3,356 | `editor-framework` |
| 77 | `js/editor-load-state.js?v=2026-11-20.1` | 2,043 | `editor-framework` |
| 78 | `js/editor-load-view.js?v=2026-11-24.1` | 3,657 | `editor-framework` |
| 79 | `js/editor-load.js?v=2026-11-20.1` | 10,554 | `editor-framework` |
| 80 | `js/reader-state.js` | 1,016 | `reader-menus` |
| 81 | `js/action-menu-view.js?v=2026-11-20.23` | 1,687 | `reader-menus` |
| 82 | `js/action-menu.js?v=2026-11-20.23` | 2,606 | `reader-menus` |
| 83 | `js/menu-shell-view.js?v=2026-11-21.2` | 5,359 | `reader-menus` |
| 84 | `js/menu-shell.js?v=2026-11-21.1` | 1,033 | `reader-menus` |
| 85 | `js/reader-view.js?v=2026-11-24.1` | 6,737 | `reader-menus` |
| 86 | `js/reader.js?v=2026-11-20.1` | 12,459 | `reader-menus` |
| 87 | `js/find-state.js?v=2026-11-20.1` | 599 | `find-framework` |
| 88 | `js/find-view.js?v=2026-11-24.1` | 4,173 | `find-framework` |
| 89 | `js/find.js?v=2026-11-20.1` | 5,890 | `find-framework` |
| 90 | `js/oauth-config.js?v=2026-11-23.5` | 2,147 | `oauth-shared` |
| 91 | `js/oauth-strategies.js` | 3,529 | `oauth-shared` |
| 92 | `js/oauth_start_workflow.js?v=2026-11-23.5` | 2,148 | `oauth-shared` |
| 93 | `js/oauth_account_workflow.js?v=2026-11-23.16` | 1,817 | `oauth-shared` |
| 94 | `js/oauth_account.js?v=2026-11-23.17` | 8,202 | `oauth-shared` |
| 95 | `js/oauth_account_view.js?v=2026-11-23.4` | 2,044 | `oauth-shared` |
| 96 | `js/oauth_callback_workflow.js?v=2026-11-23.5` | 2,003 | `oauth-shared` |
| 97 | `js/oauth_callback.js?v=2026-11-23.6` | 4,276 | `oauth-shared` |
| 98 | `js/oauth_callback_view.js?v=2026-11-23.5` | 179 | `oauth-shared` |
| 99 | `js/oauth-client.js?v=2026-11-27.11` | 6,510 | `oauth-shared` |
| 100 | `js/mastodon.js?v=2026-11-23.16` | 6,936 | `mastodon` |
| 101 | `js/mastodon_publish.js?v=2026-11-20.1` | 3,550 | `mastodon` |
| 102 | `js/mastodon_requests.js?v=2026-11-20.1` | 4,502 | `mastodon` |
| 103 | `js/mastodon_view.js?v=2026-11-20.1` | 4,574 | `mastodon` |
| 104 | `js/mastodon_actions.js?v=2026-11-20.1` | 5,324 | `mastodon` |
| 105 | `js/mastodon_reader.js?v=2026-11-20.1` | 5,804 | `mastodon` |
| 106 | `js/account-setup.js?v=2026-11-23.8` | 5,355 | `account-setup-shared` |
| 107 | `js/account-setup-view.js?v=2026-11-23.8` | 1,700 | `account-setup-shared` |
| 108 | `js/mastodon_setup.js?v=2026-11-23.8` | 1,416 | `mastodon` |
| 109 | `js/mastodon_setup_view.js?v=2026-11-23.8` | 2,972 | `mastodon` |
| 110 | `js/mastodon_account.js?v=2026-11-23.16` | 910 | `mastodon` |
| 111 | `js/bluesky.js?v=2026-11-20.1` | 7,423 | `bluesky` |
| 112 | `js/bluesky_publish.js` | 5,002 | `bluesky` |
| 113 | `js/bluesky_requests.js?v=2026-11-20.1` | 5,389 | `bluesky` |
| 114 | `js/bluesky_view.js?v=2026-11-20.1` | 4,854 | `bluesky` |
| 115 | `js/bluesky_reader.js?v=2026-11-20.1` | 10,216 | `bluesky` |
| 116 | `js/discord.js?v=2026-11-20.1` | 2,328 | `discord` |
| 117 | `js/discord_view.js?v=2026-11-20.1` | 363 | `discord` |
| 118 | `js/discord_reader.js?v=2026-11-20.1` | 1,666 | `discord` |
| 119 | `js/discord_setup_requests.js?v=2026-11-23.12` | 3,310 | `discord` |
| 120 | `js/discord_setup.js?v=2026-11-23.12` | 5,723 | `discord` |
| 121 | `js/discord_setup_view.js?v=2026-11-24.1` | 4,815 | `discord` |
| 122 | `js/discord_admin.js?v=2026-11-23.12` | 5,970 | `discord` |
| 123 | `js/discord_admin_view.js?v=2026-11-23.12` | 3,737 | `discord` |
| 124 | `js/discord_account.js?v=2026-11-23.12` | 3,053 | `discord` |
| 125 | `js/opml.js` | 2,397 | `opml` |
| 126 | `js/localrss.js?v=2026-11-20.1` | 9,745 | `localrss` |
| 127 | `js/localrss_requests.js` | 6,542 | `localrss` |
| 128 | `js/localrss_view.js?v=2026-11-20.1` | 6,418 | `localrss` |
| 129 | `js/localrss_row_view.js?v=2026-11-20.1` | 2,841 | `localrss` |
| 130 | `js/localrss_reader.js` | 8,130 | `localrss` |
| 131 | `js/localrss_actions.js?v=2026-11-20.1` | 1,742 | `localrss` |
| 132 | `js/localrss_options_view.js?v=2026-11-21.2` | 9,304 | `localrss` |
| 133 | `js/localrss_options.js?v=2026-11-21.2` | 3,932 | `localrss` |
| 134 | `js/localrss_feeds_view.js` | 8,036 | `localrss` |
| 135 | `js/localrss_feeds.js` | 7,322 | `localrss` |
| 136 | `js/localrss_opml_requests.js` | 2,331 | `localrss` |
| 137 | `js/localrss_opml_view.js` | 7,615 | `localrss` |
| 138 | `js/localrss_opml.js` | 8,145 | `localrss` |
| 139 | `js/public-feeds.js?v=2026-11-20.20` | 7,145 | `public-feeds` |
| 140 | `js/public-feed-requests.js?v=2026-11-20.1` | 2,420 | `public-feeds` |
| 141 | `js/public-feed-view.js?v=2026-11-24.1` | 2,392 | `public-feeds` |
| 142 | `js/public-feed-reader.js?v=2026-11-20.1` | 3,328 | `public-feeds` |
| 143 | `js/public-feed-editor.js?v=2` | 11,580 | `public-feeds` |
| 144 | `js/youtube.js` | 1,809 | `video-sources` |
| 145 | `js/peertube.js` | 1,452 | `video-sources` |
| 146 | `js/search-provider-view.js?v=2026-11-20.2` | 1,424 | `search-providers` |
| 147 | `js/googlesearch.js?v=2026-11-20.2` | 6,211 | `search-providers` |
| 148 | `js/duckduckgo.js?v=2026-11-20.2` | 2,742 | `search-providers` |
| 149 | `js/commons.js?v=2026-11-20.3` | 5,923 | `search-providers` |
| 150 | `js/oasis.js?v=2026-11-20.2` | 4,038 | `search-providers` |
| 151 | `js/openalex.js?v=2026-11-20.3` | 5,723 | `search-providers` |
| 152 | `js/page-store-idb.js` | 4,895 | `local-pages-files` |
| 153 | `js/page-store.js?v=2026-11-23.1` | 14,790 | `local-pages-files` |
| 154 | `js/page-store-save-workflow.js?v=2026-11-22.3` | 596 | `local-pages-files` |
| 155 | `js/page-store-save-view.js?v=2026-11-22.3` | 1,230 | `local-pages-files` |
| 156 | `js/page-store-save.js?v=2026-11-22.3` | 6,036 | `local-pages-files` |
| 157 | `js/page-store-browser-workflow.js?v=2026-11-22.4` | 1,209 | `local-pages-files` |
| 158 | `js/page-store-browser-view.js?v=2026-11-24.1` | 2,659 | `local-pages-files` |
| 159 | `js/page-store-bundle-workflow.js?v=2026-11-22.5` | 835 | `local-pages-files` |
| 160 | `js/page-store-bundle-view.js?v=2026-11-22.5` | 3,753 | `local-pages-files` |
| 161 | `js/page-store-bundle.js?v=2026-11-22.5` | 7,580 | `local-pages-files` |
| 162 | `js/page-store-browser.js?v=2026-11-22.5` | 4,902 | `local-pages-files` |
| 163 | `js/file-recognition.js?v=2026-11-20.1` | 17,619 | `local-pages-files` |
| 164 | `js/files.js?v=2026-11-22.1` | 8,618 | `local-pages-files` |
| 165 | `js/file-save-workflow.js?v=2026-11-20.1` | 4,807 | `local-pages-files` |
| 166 | `js/file-save-view.js?v=2026-11-20.1` | 2,822 | `local-pages-files` |
| 167 | `js/file-save.js?v=2026-11-20.1` | 5,807 | `local-pages-files` |
| 168 | `js/wordpress_auth_workflow.js?v=2026-11-23.6` | 4,213 | `wordpress` |
| 169 | `js/wordpress_auth.js?v=2026-11-23.9` | 2,028 | `wordpress` |
| 170 | `js/wordpress_auth_view.js?v=2026-11-23.6` | 108 | `wordpress` |
| 171 | `js/wordpress_setup.js?v=2026-11-23.9` | 2,119 | `wordpress` |
| 172 | `js/wordpress_setup_view.js?v=2026-11-23.9` | 2,078 | `wordpress` |
| 173 | `js/wordpress.js?v=2026-11-23.9` | 9,776 | `wordpress` |
| 174 | `js/blogger_setup.js?v=2026-11-23.8` | 646 | `blogger` |
| 175 | `js/blogger_setup_view.js?v=2026-11-23.8` | 3,830 | `blogger` |
| 176 | `js/blogger.js?v=2026-11-27.6` | 5,856 | `blogger` |
| 177 | `js/tinymce.js?v=2026-11-27.12` | 10,051 | `html-editor` |
| 178 | `js/etherpad_requests.js?v=2026-11-22.11` | 1,525 | `etherpad` |
| 179 | `js/etherpad_document_requests.js?v=2026-11-22.12` | 3,319 | `etherpad` |
| 180 | `js/etherpad_document_workflow.js?v=2026-11-22.12` | 2,840 | `etherpad` |
| 181 | `js/etherpad_document.js?v=2026-11-25.19` | 10,283 | `etherpad` |
| 182 | `js/etherpad_document_view.js?v=2026-11-25.17` | 3,201 | `etherpad` |
| 183 | `js/etherpad_connection.js?v=2026-11-25.19` | 5,337 | `etherpad` |
| 184 | `js/etherpad_connection_view.js?v=2026-11-22.12` | 5,071 | `etherpad` |
| 185 | `js/etherpad.js?v=2026-11-25.17` | 6,169 | `etherpad` |
| 186 | `js/collab_documents_requests.js?v=2026-11-21.19` | 1,265 | `collab` |
| 187 | `js/collab_documents_view.js?v=2026-11-24.1` | 2,616 | `collab` |
| 188 | `js/collab_documents.js?v=2026-11-21.19` | 2,988 | `collab` |
| 189 | `js/collab_connection_preparation.js?v=2026-11-21.23` | 1,767 | `collab` |
| 190 | `js/collab_connection_view.js?v=2026-11-21.21` | 1,455 | `collab` |
| 191 | `js/collab_connection.js?v=2026-11-21.21` | 6,238 | `collab` |
| 192 | `js/collab_format_view.js?v=2026-11-21.22` | 1,229 | `collab` |
| 193 | `js/collab_format.js?v=2026-11-21.22` | 2,536 | `collab` |
| 194 | `js/collab_title_requests.js?v=2026-11-21.23` | 764 | `collab` |
| 195 | `js/collab_title_view.js?v=2026-11-21.23` | 2,979 | `collab` |
| 196 | `js/collab_title.js?v=2026-11-21.23` | 3,890 | `collab` |
| 197 | `js/collab_share_requests.js?v=2026-11-21.24` | 1,936 | `collab` |
| 198 | `js/collab_share_view.js?v=2026-11-25.17` | 3,314 | `collab` |
| 199 | `js/collab_share.js?v=2026-11-25.17` | 5,429 | `collab` |
| 200 | `js/collab_composer_view.js?v=2026-11-21.25` | 3,468 | `collab` |
| 201 | `js/collab_composer.js?v=2026-11-27.6` | 7,069 | `collab` |
| 202 | `js/collab_opening_workflow.js?v=2026-11-21.26` | 1,655 | `collab` |
| 203 | `js/collab_opening_view.js?v=2026-11-21.26` | 364 | `collab` |
| 204 | `js/collab_opening.js?v=2026-11-21.26` | 2,038 | `collab` |
| 205 | `js/collab_creation_workflow.js?v=2026-11-21.27` | 1,146 | `collab` |
| 206 | `js/collab_creation_view.js?v=2026-11-21.27` | 855 | `collab` |
| 207 | `js/collab_creation.js?v=2026-11-21.27` | 4,613 | `collab` |
| 208 | `js/collab_header_view.js?v=2026-11-21.28` | 2,104 | `collab` |
| 209 | `js/collab_header.js?v=2026-11-21.28` | 2,586 | `collab` |
| 210 | `js/collab_content_workflow.js?v=2026-11-22.1` | 945 | `collab` |
| 211 | `js/collab_content_view.js?v=2026-11-22.1` | 1,406 | `collab` |
| 212 | `js/collab_content.js?v=2026-11-22.1` | 2,893 | `collab` |
| 213 | `js/collab_mount_view.js?v=2026-11-24.1` | 4,836 | `collab` |
| 214 | `js/collab_mount.js?v=2026-11-22.2` | 4,073 | `collab` |
| 215 | `js/collab.js?v=2026-11-27.6` | 31,013 | `collab` |
| 216 | `js/collab_setup_workflow.js?v=2026-11-23.10` | 1,654 | `collab` |
| 217 | `js/account-registration-setup.js?v=2026-11-23.11` | 4,473 | `account-setup-shared` |
| 218 | `js/collab_setup.js?v=2026-11-23.11` | 707 | `collab` |
| 219 | `js/collab_setup_view.js?v=2026-11-23.10` | 2,367 | `collab` |
| 220 | `js/collab_account.js?v=2026-11-23.10` | 2,026 | `collab` |
| 221 | `js/latex_connection_preparation.js?v=2026-11-22.13` | 3,269 | `latex` |
| 222 | `js/latex_resource.js?v=2026-11-22.14` | 6,329 | `latex` |
| 223 | `js/latex_resource_view.js?v=2026-11-22.14` | 1,592 | `latex` |
| 224 | `js/latex_controls_workflow.js?v=2026-11-22.16` | 2,266 | `latex` |
| 225 | `js/latex_content.js?v=2026-11-22.16` | 3,306 | `latex` |
| 226 | `js/latex_controls.js?v=2026-11-22.16` | 2,769 | `latex` |
| 227 | `js/latex_controls_view.js?v=2026-11-22.16` | 4,515 | `latex` |
| 228 | `js/latex.js?v=2026-11-25.19` | 18,483 | `latex` |
| 229 | `js/slides_layout_workflow.js?v=2026-11-23.1` | 2,157 | `slides` |
| 230 | `js/slides_layout.js?v=2026-11-23.1` | 5,476 | `slides` |
| 231 | `js/slides_layout_view.js?v=2026-11-23.1` | 2,330 | `slides` |
| 232 | `js/slides_io_workflow.js?v=2026-11-23.2` | 1,208 | `slides` |
| 233 | `js/slides_io.js?v=2026-11-23.2` | 6,319 | `slides` |
| 234 | `js/slides_io_view.js?v=2026-11-23.2` | 2,839 | `slides` |
| 235 | `js/slides.js?v=2026-11-25.19` | 13,535 | `slides` |
| 236 | `js/tags-state.js?v=2026-11-20.1` | 1,028 | `tags` |
| 237 | `js/tags-workflow.js?v=2026-11-20.1` | 952 | `tags` |
| 238 | `js/tags-view.js?v=2026-11-20.1` | 5,535 | `tags` |
| 239 | `js/tags.js?v=2026-11-27.11` | 9,608 | `tags` |
| 240 | `js/annotation-workflow.js` | 2,791 | `annotation-shared` |
| 241 | `js/annotation-view.js` | 2,125 | `annotation-shared` |
| 242 | `js/annotation-publishing.js` | 5,836 | `annotation-shared` |
| 243 | `js/annotate_publish.js` | 1,893 | `annotate` |
| 244 | `js/annotate.js?v=2026-11-20.23` | 14,027 | `annotate` |
| 245 | `js/annotate_requests.js?v=2026-11-20.1` | 5,952 | `annotate` |
| 246 | `js/annotate_view.js?v=2026-11-24.1` | 16,419 | `annotate` |
| 247 | `js/annotate_reader.js?v=2026-11-20.4` | 15,683 | `annotate` |
| 248 | `js/annotate_setup_workflow.js?v=2026-11-23.11` | 1,689 | `annotate` |
| 249 | `js/annotate_setup.js?v=2026-11-23.11` | 1,790 | `annotate` |
| 250 | `js/annotate_setup_view.js?v=2026-11-23.11` | 4,035 | `annotate` |
| 251 | `js/annotate_account.js?v=2026-11-23.11` | 2,079 | `annotate` |
| 252 | `js/annotate_draft_state.js?v=2026-11-22.6` | 1,848 | `annotation-editor` |
| 253 | `js/annotate_draft_view.js?v=2026-11-22.6` | 1,430 | `annotation-editor` |
| 254 | `js/annotate_draft.js?v=2026-11-22.6` | 3,449 | `annotation-editor` |
| 255 | `js/annotate_body_view.js?v=2026-11-22.7` | 2,442 | `annotation-editor` |
| 256 | `js/annotate_body.js?v=2026-11-22.7` | 4,897 | `annotation-editor` |
| 257 | `js/annotate_send_view.js?v=2026-11-22.8` | 2,907 | `annotation-editor` |
| 258 | `js/annotate_send.js?v=2026-11-22.8` | 9,043 | `annotation-editor` |
| 259 | `js/annotate-editor.js?v=2026-11-27.6` | 17,468 | `annotation-editor` |
| 260 | `js/collection-formats.js?v=2026-11-24.1` | 18,619 | `collections` |
| 261 | `js/collections.js?v=2026-11-24.1` | 35,154 | `collections` |
| 262 | `js/collection-session.js?v=2026-11-20.1` | 2,218 | `collections` |
| 263 | `js/collection-workflow.js?v=2026-11-20.1` | 6,752 | `collections` |
| 264 | `js/collection-members-view.js?v=2026-11-20.1` | 7,327 | `collections` |
| 265 | `js/collection-members.js?v=2026-11-20.1` | 9,251 | `collections` |
| 266 | `js/collection-browser-view.js?v=2026-11-20.1` | 7,278 | `collections` |
| 267 | `js/collection-browser.js?v=2026-11-20.1` | 12,090 | `collections` |
| 268 | `js/collection-import-workflow.js?v=2026-11-20.1` | 3,693 | `collections` |
| 269 | `js/collection-import-view.js?v=2026-11-24.1` | 4,836 | `collections` |
| 270 | `js/collection-import.js?v=2026-11-20.1` | 9,458 | `collections` |
| 271 | `js/collection-opening-workflow.js?v=2026-11-20.1` | 2,233 | `collections` |
| 272 | `js/collection-opening-view.js?v=2026-11-20.1` | 2,598 | `collections` |
| 273 | `js/collection-opening.js?v=2026-11-20.1` | 8,670 | `collections` |
| 274 | `js/collection-entry-workflow.js?v=2026-11-20.1` | 2,476 | `collections` |
| 275 | `js/collection-entry-view.js?v=2026-11-20.1` | 2,114 | `collections` |
| 276 | `js/collection-entry.js?v=2026-11-20.1` | 5,906 | `collections` |
| 277 | `js/collection-draft-state.js?v=2026-11-22.10` | 1,426 | `collections` |
| 278 | `js/collection-draft.js?v=2026-11-22.10` | 4,491 | `collections` |
| 279 | `js/collection-draft-view.js?v=2026-11-22.10` | 11,481 | `collections` |
| 280 | `js/collection-editor.js?v=2026-11-22.10` | 12,582 | `collections` |
| 281 | `js/calendar.js?v=2026-11-24.1` | 11,343 | `calendar-events` |
| 282 | `js/calendar-browser-view.js?v=2026-11-23.1` | 24,679 | `calendar-events` |
| 283 | `js/calendar-browser.js?v=2026-11-24.1` | 24,724 | `calendar-events` |
| 284 | `js/ics.js?v=2026-11-21.1` | 7,477 | `calendar-events` |
| 285 | `js/calendar-subscription.js?v=2026-11-21.1` | 2,715 | `calendar-events` |
| 286 | `js/calendar-subscriptions.js?v=2026-11-24.1` | 3,684 | `calendar-events` |
| 287 | `js/calendar-publish.js?v=2026-11-24.1` | 2,590 | `calendar-events` |
| 288 | `js/event-editor.js?v=2026-11-27.6` | 25,731 | `calendar-events` |
| 289 | `js/collection-publishing-workflow.js` | 5,789 | `collection-publication` |
| 290 | `js/collection-publishing-view.js?v=2026-11-24.1` | 7,372 | `collection-publication` |
| 291 | `js/collection-publishing.js` | 12,748 | `collection-publication` |
| 292 | `js/collection-entry-publishing.js` | 5,018 | `collection-publication` |
| 293 | `js/jsonbin.js` | 2,522 | `bins` |
| 294 | `js/gist.js` | 4,197 | `bins` |
| 295 | `js/0x0.js` | 1,603 | `bins` |
| 296 | `js/clistbin.js` | 2,893 | `bins` |
| 297 | `js/dropbox.js?v=2026-11-23.16` | 9,313 | `dropbox` |
| 298 | `js/dropbox_session.js?v=2026-11-20.1` | 3,444 | `dropbox` |
| 299 | `js/dropbox_save_workflow.js?v=2026-11-20.1` | 1,830 | `dropbox` |
| 300 | `js/dropbox_save_view.js?v=2026-11-20.1` | 3,706 | `dropbox` |
| 301 | `js/dropbox_save.js?v=2026-11-20.1` | 4,578 | `dropbox` |
| 302 | `js/dropbox_picker_view.js?v=2026-11-24.1` | 2,542 | `dropbox` |
| 303 | `js/dropbox_picker.js?v=2026-11-20.1` | 7,976 | `dropbox` |
| 304 | `js/dropbox_setup.js?v=2026-11-23.3` | 2,564 | `dropbox` |
| 305 | `js/dropbox_setup_view.js?v=2026-11-23.3` | 3,587 | `dropbox` |
| 306 | `js/dropbox_account.js?v=2026-11-23.16` | 1,393 | `dropbox` |
| 307 | `js/hypothesis.js?v=2` | 15,717 | `hypothesis` |
| 308 | `js/hypothesis_publish.js` | 625 | `hypothesis` |
| 309 | `js/grsshopper_publish.js` | 8,708 | `grsshopper` |
| 310 | `js/grsshopper-editor.js?v=2026-11-27.6` | 32,030 | `grsshopper` |
| 311 | `js/chatgpt_requests.js?v=2026-11-21.17` | 2,238 | `ai-assistant` |
| 312 | `js/chatgpt_template_requests.js?v=2026-11-21.18` | 1,697 | `ai-assistant` |
| 313 | `js/chatgpt_template_view.js?v=2026-11-24.1` | 3,468 | `ai-assistant` |
| 314 | `js/chatgpt_template_form.js?v=2026-11-21.18` | 3,598 | `ai-assistant` |
| 315 | `js/chatgpt.js?v=2026-11-21.18` | 2,479 | `ai-assistant` |
| 316 | `js/summarize-workflow.js?v=2026-11-21.15` | 1,576 | `summarization` |
| 317 | `js/summarize-view.js?v=2026-11-21.15` | 2,108 | `summarization` |
| 318 | `js/summarize-controller.js?v=2026-11-21.15` | 2,998 | `summarization` |
| 319 | `js/summarize.js?v=2026-11-21.15` | 1,030 | `summarization` |
| 320 | `js/translate-workflow.js?v=2026-11-21.16` | 1,246 | `translation` |
| 321 | `js/translate-view.js?v=2026-11-21.16` | 1,041 | `translation` |
| 322 | `js/translate-controller.js?v=2026-11-21.16` | 3,288 | `translation` |
| 323 | `js/translate.js?v=2026-11-21.16` | 2,173 | `translation` |
| 324 | `js/dynamicp2p_session_view.js?v=2026-11-21.3` | 1,742 | `chat` |
| 325 | `js/dynamicp2p_session.js?v=2026-11-27.9` | 7,164 | `chat` |
| 326 | `js/dynamicp2p_session_bridge.js?v=2026-11-27.9` | 4,123 | `chat` |
| 327 | `js/dynamicp2p_discussions_requests.js?v=2026-11-21.4` | 981 | `chat` |
| 328 | `js/dynamicp2p_discussions_view.js?v=2026-11-21.4` | 2,559 | `chat` |
| 329 | `js/dynamicp2p_discussions.js?v=2026-11-21.4` | 4,284 | `chat` |
| 330 | `js/dynamicp2p_discussion_workflow.js?v=2026-11-21.5` | 989 | `chat` |
| 331 | `js/dynamicp2p_discussion_view.js?v=2026-11-21.5` | 2,518 | `chat` |
| 332 | `js/dynamicp2p_discussion_actions.js?v=2026-11-21.8` | 6,163 | `chat` |
| 333 | `js/dynamicp2p_discussion_bridge.js?v=2026-11-27.9` | 3,651 | `chat` |
| 334 | `js/dynamicp2p_popup.js?v=2026-11-27.9` | 6,013 | `chat` |
| 335 | `js/dynamicp2p_cards_view.js?v=2026-11-24.1` | 4,719 | `chat` |
| 336 | `js/dynamicp2p_cards.js?v=2026-11-21.7` | 6,775 | `chat` |
| 337 | `js/dynamicp2p_share_workflow.js?v=2026-11-21.8` | 1,201 | `chat` |
| 338 | `js/dynamicp2p_share_view.js?v=2026-11-21.8` | 914 | `chat` |
| 339 | `js/dynamicp2p_share.js?v=2026-11-27.9` | 7,021 | `chat` |
| 340 | `js/dynamicp2p_message_workflow.js?v=2026-11-21.14` | 1,116 | `chat` |
| 341 | `js/dynamicp2p_message_view.js?v=2026-11-21.14` | 4,155 | `chat` |
| 342 | `js/dynamicp2p_messages.js?v=2026-11-21.9` | 4,445 | `chat` |
| 343 | `js/dynamicp2p_control_workflow.js?v=2026-11-21.10` | 2,236 | `chat` |
| 344 | `js/dynamicp2p_control_view.js?v=2026-11-21.10` | 1,778 | `chat` |
| 345 | `js/dynamicp2p_control.js?v=2026-11-21.10` | 8,220 | `chat` |
| 346 | `js/dynamicp2p_identity_workflow.js?v=2026-11-21.11` | 3,371 | `chat` |
| 347 | `js/dynamicp2p_identity_view.js?v=2026-11-21.11` | 279 | `chat` |
| 348 | `js/dynamicp2p_identity.js?v=2026-11-21.11` | 5,829 | `chat` |
| 349 | `js/dynamicp2p_heartbeat_workflow.js?v=2026-11-21.12` | 550 | `chat` |
| 350 | `js/dynamicp2p_heartbeat_view.js?v=2026-11-21.12` | 532 | `chat` |
| 351 | `js/dynamicp2p_heartbeat.js?v=2026-11-21.12` | 2,675 | `chat` |
| 352 | `js/dynamicp2p_collaboration_workflow.js?v=2026-11-21.13` | 307 | `chat` |
| 353 | `js/dynamicp2p_collaboration_view.js?v=2026-11-21.13` | 614 | `chat` |
| 354 | `js/dynamicp2p_collaboration.js?v=2026-11-21.13` | 2,083 | `chat` |
| 355 | `js/dynamicp2p.js?v=2026-11-21.14` | 10,012 | `chat` |
| 356 | `js/publishing-workflow.js` | 6,639 | `publishing-save` |
| 357 | `js/publishing-view.js?v=2026-11-24.1` | 4,940 | `publishing-save` |
| 358 | `js/web-page-records.js` | 5,400 | `publishing-save` |
| 359 | `js/web-page-workflow.js` | 4,509 | `publishing-save` |
| 360 | `js/my-pages-state.js?v=2026-11-20.1` | 1,346 | `publishing-save` |
| 361 | `js/my-pages-workflow.js?v=2026-11-20.1` | 4,662 | `publishing-save` |
| 362 | `js/my-pages-view.js?v=2026-11-20.1` | 6,660 | `publishing-save` |
| 363 | `js/my-pages.js?v=2026-11-20.1` | 8,822 | `publishing-save` |
| 364 | `js/web-page-view.js?v=2026-11-24.1` | 3,481 | `publishing-save` |
| 365 | `js/web-page-publishing.js` | 5,474 | `publishing-save` |
| 366 | `js/save-state.js?v=2026-11-20.1` | 874 | `publishing-save` |
| 367 | `js/save-view.js?v=2026-11-24.1` | 2,380 | `publishing-save` |
| 368 | `js/save-panel.js?v=2026-11-20.1` | 3,909 | `publishing-save` |
| 369 | `js/publish.js?v=2026-11-21.25` | 12,168 | `publishing-save` |
| 370 | `js/webmention.js?v=2026-11-23.13` | 3,818 | `webmention` |
| 371 | `js/navigation-state.js?v=2026-11-20.23` | 1,341 | `navigation` |
| 372 | `js/navigation-view.js?v=2026-11-20.23` | 4,161 | `navigation` |
| 373 | `js/navigation.js?v=2026-11-20.23` | 6,601 | `navigation` |
| 374 | `js/editor-sharing.js?v=2026-11-25.19` | 3,935 | `editor-sharing` |

## Re-measurement

From the repository root, parse the JSON text of `#app-feature-scripts` in
`index.html`; retain its ordered URL strings, strip query strings only to locate
files, assert unique/existing paths and sum file byte lengths. Parse active script
tags with an HTML parser (comments are not tags). Recompute the fingerprint above.
Do not infer loaded file requests from inline event-handler strings or commented tags.

See [S01 findings and measurement protocol](../selective-loading.md) for entry points,
dependency/side-effect findings, candidate load reasons and browser measurement limits.

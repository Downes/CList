# JavaScript directory reorganization - AI context

2026-12-11. User authorized all moves with filenames/functionality preserved,
then one combined test checkpoint. Preserve earlier management-demand changes.

- R01 complete: map all410 owned top-level files by service/feature.
- R02 complete: move service integrations, keeping original filenames.
- R03 complete: move shared application features and startup/account code.
- R04 complete: update main/standalone entries, relative imports/JSDoc, tests,
  source helpers and documentation; keep vendor bundles untouched.
- R05 full Node suite PASS:2109/2109, zero failures/skips; outputs/js-organization-validation.txt. Initial failures were five obsolete test path/stub assumptions (27 cases); corrected and full suite rerun passed. User confirmed PASS:18 combined browser fixtures and all normal CList checks (2026-12-11). Directory reorganization is complete. This is separate from automated Node evidence and does not assert untested live writes. Combined fixture HTTP read returned200; not a browser-run result.

Human directory guide:../js-organization.md. Exact map:js-file-moves.json.
No production behavior, registry/API, service switches, data contracts, function
names, script group/order/dependency or onDemand policy change intended. Existing
MVC boundaries remain. No commit/push/deployment included.

389 feature scripts/15 foundation/174 common/87 account-dependent/261 all-account
startup selection/128 demand files in20 groups. Foundation is included in common;
410 moved files also include shell/standalone/type modules outside the manifest.

Combined Node:all tests/*.test.cjs. Includes policy/order equivalence against the
pre-move graph, mapping/entry/import integrity, inline browser-script syntax and
existing functionality tests. Filesystem/syntax checks are not browser execution.

User browser URL:
https://localhost:51888/tests/js-organization.browser.html?v=2026-12-11.2
Expected PASS:18 fixtures, with aggregate checks. Sequential isolated frames with
synthetic HTTP/storage/crypto/peers and real layout geometry where stated. No live
publishing, identity mutation, migration, registration, import or settings write.

Normal fresh reload:startup/login, saved accounts/Read/Find, editors/Collab/Slides/
LaTeX/text transfer, Chat/pop out/Following, Identity, migration form, admin picker,
translation/summary and Save choices as configured. Browser callback simulations
and static callback assets do not establish live OAuth-provider authorization.
No new account/write needed. Do not infer live editor synchronization or remote
write success from mocks. LocalRSS backend availability remains separate from
this asset move.

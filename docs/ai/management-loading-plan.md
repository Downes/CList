# Management tools: on-demand loading

2026-12-11. User authorized all three groups, then one combined test checkpoint.

## Implementation

- I01 dependency audit complete: Following and Chat use their own controllers and
  common crypto/storage helpers; neither requires identity-management modules.
- I02 App Settings4 demand-only. Existing Me entry prepares the picker in its
  original mobile pane/desktop modal. No settings request until an app is selected.
- I03 Migration7 demand-only. Identity displays an Open migration tools button;
  opening prepares the form/controllers, initially idle. Preview/registration/run
  remain explicit. Local Identity does not offer hosted migration.
- I04 Identity21 demand-only. Common synchronous panel entry returns a placeholder;
  existing loader prepares the actual view/controller before mounting/reading.
  Following/Chat depend on common storage rather than identity management.
- I05 full Node suite PASS:2104/2104, zero failures/skips. User confirmed PASS:43 browser checks and normal CList:Identity, migration form and App Settings open correctly; Following and Chat still work (2026-12-11). This phase is complete. This confirms opening/reading behavior, not live identity mutations, migration execution or settings writes. Evidence:outputs/management-loading-validation.txt. Initial run found missing methods in the new synthetic DOM fixture; corrected fixture setup and reran the full suite successfully.

No new feature-manifest files:389 total,15 foundation (included in common),174
common,87 account-conditioned,261 all-account automatic,128 demand scripts/20 groups.
The 32 additional deferred scripts are identity21/migration7/admin-settings4.
Existing startup shell script count is unchanged. No latency measurement claimed.

## Ownership and architecture

Shared preparation controller is createManagementEntry in kvstore.js, reusing
startup.ensureGroups. Loading/error/retry presentation is ui.managementLoading.
Actual identity panel view is did-identity-view.js; controller/registration is
in did-identity.js. Migration form view stays in migration-preparation-view.js;
controller registration is in migration-execution.js. Administration retains its
existing workflow/view/controller and registers the picker after loading.

Capture original namespace/session/server/token/auth epoch/storage mode and panel
attachment before waiting. Recheck original caller on handoff, suppress stale
completion, coalesce a waiting panel and do not initialize an already mounted panel
again. Loaded definitions persist for the page lifetime. Retry prepares code only;
no automatic identity/migration/settings write retry. These checks do not cancel
already-dispatched operations.

Identity remains one coordinated management group. Migration depends on it,
retaining operation locks, accepted/uncertain receipts and recovery plans. Crypto
and Chat's own identity/signing routines remain independent. No stored data shape,
cryptographic algorithm, publication protocol or authorization policy changes.
App Settings menu visibility remains cosmetic; servers enforce administration rights.

## Validation

One combined Node selection:all tests/*.test.cjs, including existing identity,
migration, administration, Following, Chat and production profile regressions.
New shared fixture exercises actual graph/loader/module registration and actual
hosted/local Identity, migration form and admin picker with synthetic HTTP/storage/
crypto, plus duplicate/stale/detached/failure/retry cases. No live mutations.

User browser URL:
https://localhost:51888/tests/management-demand.browser.html?v=2026-12-11.1
Expected PASS:43 checks. Browser geometry/live servers are not inferred from Node.

Normal CList after reload:open Identity, confirm usual identity/public-account
status; open migration tools and inspect its form without Preview/Run; if admin,
open App Settings and inspect picker (read-only app selection optional). Verify
Following and Chat identity display still work. No key generation/rotation/removal,
migration, registration or settings save requested.

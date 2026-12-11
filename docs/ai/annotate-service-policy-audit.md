# Native Annotate policy audit

2026-12-07: S09f9d audit complete. The findings below record that pre-implementation state.

2026-12-08: S09f9e implemented the approved boundary; shared Annotate control is now
available. User fixture (31 checks) and normal-app validation are pending. See
[plan and current checkpoint](selective-loading-plan.md). Historical probe results
below describe the state before implementation, not current enforcement.

## Evidence

S09f9c user-confirmed: PASS: 15 readiness checks; annotation reading, Alt+A,
drafts/citations and Write about this work. This does not establish live Send,
registration or publication behavior.

Read-only production-code probe with disabledTypes:['Annotate'] returned:
annotateAudited=false, disabledNativeStillAuthorized=true,
discoveredSourcesStillReturned=2 (one configured and one federated store).
This is expected before adding Annotate to the audited type list, not evidence
that an existing Annotate switch is broken. No such switch currently exists.

75 focused Node tests pass across readiness, shared context, reader, publication,
Send, setup and shared settings. Mocked effects; no browser or live service tests.

## Recommended boundary

One shared **Annotate** service control governs native annotation-server health
checks, account registration, annotation reads/counts and writes, including
configured, followed/federated and peer-discovered native stores. Records lacking
type retain their existing native-store meaning at the dispatch boundary; do not
rewrite stored/discovered records merely to enforce policy.

Keep local editor, citation/quote insertion, drafts, native annotation files,
references, Alt+A and independent Hypothesis/gRSShopper operations available.
Following/DID lookup is shared discovery, not exclusively native Annotate access:
retain it for other providers, but filter native endpoints before requests. Do not
present the control as stopping every identity/discovery network request.

## Consumer map and required changes

| Boundary | Existing reuse | Remaining work |
|---|---|---|
| Options/account choices | servicePreferenceTypes, serviceAccess, availableServiceAccounts | Add Annotate only when all boundaries below are guarded; retain management records. |
| Native/peer/federated discovery | annotation-context.js _allAnnotationAccounts; annotate_requests.js discovery cache | Filter native and typeless stores on every consumption, including cached results; preserve independent providers. |
| Reads/counts | ensureAnnotationReadService; captured reader/thread/batch lifetimes | Capture original native service generation; reject late responses across disable/re-enable and discard stale displayed counts/controls. |
| Send/Flow/publication | runAnnotationOperation, writableAnnotationEditorAccounts, existing locks and receipts | Retain original service guard across readiness and each write; normalize native dispatch for legacy inputs; refresh account choices without losing body, privacy or newer edits. |
| Native transport | annotate_publish.js createStoreAnnotation | Guard compatibility/direct calls too; preserve accepted receipts and uncertain-write classification. Never retry a write automatically. |
| Account setup | accountSetupDependencies supports serviceType; annotate_account.js currently omits it | Pass serviceType Annotate; guard compatibility registration and health/registration boundaries through original setup captures and receipts. |
| Automatic default setup | post-login.js metadata; post-login-workflow.js steps | Audit captured preference availability and registration/write ordering; skip disabled native setup without replaying accepted registration or rewriting preferences. Keep login and other default services working. |
| Active UI refresh | service-preferences.js refreshes shared choices and Calendar | Add an owned annotation availability refresh. Expire old native row/Send/thread controls, remove native contributions, preserve original feed/local drafts and independent provider controls. No automatic reads or writes on re-enable. |

## Next implementation: S09f9e

1. Establish shared native-type resolution/filtering and original service captures
   at discovery, read, direct-transport and setup boundaries. Reuse serviceAccess;
   do not add another preference/controller/storage engine.
2. Integrate captured post-login policy and owned active annotation refresh.
   Accountless local editor remains independent; accepted receipts survive expiry.
3. Add Annotate to shared controls only with the complete enforcement above.
4. Verify configured/federated/peer/typeless stores, cached discovery, delayed
   readiness/HTTP/body reads, disable/re-enable, setup and post-login, direct calls,
   partial/accepted/uncertain writes, active controls, unchanged drafts and other
   providers. Prepare one shared Node/browser fixture and exact URL/count.
5. User confirms fixture and normal CList behavior separately. Until then keep
   S09f9e pending and distinguish mocked writes from live publication evidence.

Manifest remains 383 total /15 foundation /297 common; six optional Annotate files.
Subsequent independent feature-loading work remains S10.

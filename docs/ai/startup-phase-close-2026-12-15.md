# Startup efficiency phase close — 2026-12-15

Status: closed and validated locally through FS46, plus closing regression FS47.
User directed that further optimization wait for phone results after website mounting.
No further service rollout or startup feature work is part of this phase.

## Delivered

- Shell CSS/HTML and pane controls precede session/account/tool preparation.
- Idle guests stop at the basic interface/authentication stage instead of fetching
  the common tool runtime. Existing guest Read/Find/Text/HTML/file workflows load
  their audited dependencies on request.
- Saved signed-in accounts appear independently of service implementations and
  reader/publishing controls. Shared loading supports bounded lookahead, ordered
  execution, foreground task priority and bounded paint opportunities.
- Mastodon and Bluesky readers use audited catalog groups after restoration;
  unaudited readers and remaining legacy workflows retain full readiness fallback.
- TinyMCE is vendored locally; local launcher compression is verified.
- Existing MVC, session/selection/service policy guards and static plain-JS design
  retained. Opening a feature still performs its normal explicitly requested I/O.

## Evidence

Final full Node run:2435/2435 tests across293 files; zero failures/skips/cancellations.
Log:../../outputs/startup-phase-close-node.txt. Includes startup, accounts, readers,
editors, publishing, collections and other repository regression tests; many service
boundaries are mocked and this is not live-service validation.

Initial full run found two stale test fixtures: historical manifest comparison
omitted FS41/44 approved placement changes, and an extracted Read-menu fixture omitted
runReaderMenuTool. Updated only fixtures, preserving historical snapshot and exact
ordering assertions;33 focused rechecks passed, then the final full run passed.
No application runtime changes during closing validation.

Python launcher:3/3 tests pass, separately:concurrent requests, persistent connection
reuse and gzip negotiation/HEAD/static assets/runtime config. Log:
../../outputs/startup-phase-close-python.txt. This is launcher coverage,not the full
Python backend/frozen-build suite.

User browser and normal CList confirmations through FS46 remain accepted; latest
reader fixture PASS:46 plus normal Bluesky/Mastodon/account/editor/Refs checks.
No agent browser runs and no repeat of already-confirmed browser checks required.

Observed Regular3G desktop/iframe checkpoints (not phone benchmarks):
- Idle guest FS35:24 scripts,114871 known transfer bytes;auth315ms,idle1471ms.
- Signed-in FS41:Accounts3152ms,35 scripts;all configured tools eventually265 scripts.
- Mastodon FS45:already-loaded code ready2ms,initialization759ms;finished4677ms
  before full startup. Bluesky FS46:code1ms,initialization/timeline1140ms;finished
  5097ms before full startup. Different service tasks,not a cross-service speed test.
- Missing paint/resource sizes are unavailable,not zero. Single observations do
  not establish statistical speedups or uncached library fetch timings.

## Separate follow-up

1. Mount/deploy the updated static site and verify production asset compression.
   Existing request:tinymce-compression-server-request.md. Local validation does
   not prove production configuration; deployment not performed in this close.
2. After website mounting,test actual phone/5G:guest first load,panes/authentication,
   signed-in accounts and requested reader/editor. Record device/browser/network,
   cold/warm conditions,actual interactions and errors before choosing optimizations.
3. Further service opt-ins,signed-in tool scoping and background payload reduction
   are paused until those observations justify them.
4. Deferred Load blank fresh-document semantics remain a separate functional task;
   not silently marked fixed or a blocker to this phase's close. Markdown reverse-save,
   collaborative Markdown source editing and OpenChart remain roadmap work.

No commit,push,website deployment or production changes were performed for this close.

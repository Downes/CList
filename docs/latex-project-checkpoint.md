# Multi-file LaTeX live checkpoint (LP09)

Use the disposable example project, not a document you want to keep:
https://localhost.mooc.ca:51888/docs/examples/latex-end-to-end.clatex

The local editor/native fixtures are already user-confirmed (PASS10/PASS12), as is
first-attempt reopening from local storage after a full reload. This checkpoint
adds real compiler and hosted collaboration evidence; it is not another fixture run.

1. In normal signed-in CList, choose **Load → From URL**, paste the example URL,
   and confirm **Open project**. It should open a local project with `main.tex`
   and `chapter.tex`, plus recoverable `removed-notes.tex` in the removed-files
   selector. Do not restore the removed notes for this check.
2. Select **chapter.tex**, then **Compile** and download the PDF. It should have
   two pages: “Main source” with text identifying main.tex, then “Included source”
   with text identifying chapter.tex. The section reference should resolve and
   removed notes must be absent. This proves main selection is independent of the
   currently visible file, normal input inclusion works and removed files are excluded.
3. Click **Share → Create Editing Invitation → Create editing link**, then Copy.
   This should promote the entire imported project, not just the selected file.
   In Access settings leave **Allow the hosted standalone editor** checked.
   Open the copied link in another browser tab to use the hosted editor.
4. In the hosted tab select chapter.tex and add a short sentence. In CList, select
   chapter.tex and confirm the sentence arrives. Edit in CList and confirm the
   hosted tab receives it. Selecting main.tex in one tab must not switch the
   other tab's selected file. Both tabs must retain both named files.
5. In CList create a reading invitation and choose **Read in CList**. Select a
   source in the Read pane; it should show live literal LaTeX, not a PDF or editable
   field. Edit that source in the editor/hosted tab and confirm the reader updates.
   Open the reading link in a separate browser tab too: hosted source reading and
   file selection should work without CList. Optional PDF export remains a CList
   sign-in action, not a hosted compile feature.
6. On this test project's Access settings, uncheck standalone editing and try
   reopening its editing invitation on the hosted site: hosted editing should be
   refused; the CList editor should continue working. Re-enable it if desired.
   Revoke the test reading invitation, then edit in CList: its already-open reader
   should stop receiving updates within the server's revalidation interval, and
   reopening the revoked link should fail. Do not revoke links for other documents.

Report the step number and exact error if something fails; no private links, tokens
or document contents are needed. A successful compilation alone is not proof of
shared editing or invitation enforcement. Server deployment/fallback/expiry and
restart checks requested from Claude remain separately tracked until reported.

The example project can be discarded after testing. Do not delete unrelated documents.


## Compiler follow-up — 2026-12-17

User reports successful live browser testing after Claude's deployed font/resource
fix. The earlier compiler crash blocker is resolved. Server-side handler checks
(with identity verification stubbed) separately confirm two-page multi-file output,
cold resolution, queue recovery and TeX-error handling; see the
[compiler report](ai/2026-12-17-1530-latex-compiler-font-resource-fix-report.md).
This does not by itself mark all sharing/enforcement steps above complete.


## Hosted initialization follow-up — 2026-12-17

User confirms successful hosted reading and editing after the deployed initialization
fix. The empty hosted editor/reader blocker is resolved. Claude separately reports
disposable-instance browser coverage of first-open rendering, live sync, file controls,
reconnect, unsupported-schema errors and narrow-screen layout; see the
[hosted fix report](ai/2026-12-17-1830-hosted-latex-initialization-fix-report.md).
This general confirmation does not establish every detailed invitation-enforcement
check above or production browser testing of both server domains.

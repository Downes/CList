# Shared modal design

Large dialogs use `showModal(content, options)` or `showStackedModal(content, options)` with `wide: true`. Both use the shared `createModalShell` implementation in `js/core/interface.js`.

The header reuses `.command` from pane menubars. Its `h2` uses the standard heading size and `--highlight-color`; title and close icon have 5% horizontal insets. Body content uses matching insets. Close callbacks remain view-owned through `onClose`.

For option-driven dialogs, supply `sections: [{label, icon, content}, ...]`. Each content value is an existing section element inside the supplied root. The shell creates the left navigation using `.account-list` and `.btn-small.account-button`, with the same icon/label spans as editor choices; content stays on the right. First section starts selected. Native buttons support keyboard activation. Switching hides sections without rebuilding nodes, discarding drafts or re-running actions. Navigation from a replaced dialog expires. Keep action feedback outside individual sections when it must remain visible while switching.

Views own section content, action callbacks and service operations. The shell owns navigation and geometry only. Do not put service-specific dispatch in the modal helper. Existing single-view dialogs remain compatible; migrate their content into meaningful sections rather than guessing sections from buttons or headings.

Collab invitation Share uses Access settings first (refresh on selection, existing invitations and revocation), then Create Reading invitation and Create Editing Invitation. Each creation section contains its role-specific controls and available private links. Optional section `onSelect` runs a guarded action on explicit selection; opening refresh remains controller-owned. Other dialogs still require individual section mappings; this change does not automatically reorganize their contents.

Sharing-dialog content actions use `class="btn-small btn-interior"`. The reusable
`.btn-interior` modifier supplies neutral light-gray shading, thin black border and
dark text; its theme variables supply dark-mode colors. Size/spacing comes from
`.btn-small`, with border-compensated padding to preserve overall dimensions. Keep
left navigation on existing account-button styling and the X on clist-action-btn.
This style is also available to interior pages and editors; no service-specific
button colors or sizes are needed. Styling validation remains deferred for review.

TinyMCE toolbar .tox-tbtn controls are mapped to the same shared interior-button CSS declarations and theme variables, with a skin adapter for compact icon/dropdown dimensions. Vendored skin files remain unchanged; scoped mini-toolbar sizing remains available.


Account forms use the shared large modal through createAccountModalView (account-form.js). It moves the existing panel, keeping generic/service callbacks and fields together, and restores it at its source placeholder on return. Source removal expires the panel. Existing identity-modal forms stay embedded. Modal close delegates to the existing pending/draft decision. Both generic schema forms and custom accountFlows use this path; browser confirmation is recorded separately from mocked Node checks.

Large modal action buttons use the shared btn-small btn-interior classes, including asynchronously mounted service controls. Delete and Cancel retain their existing presentation; account-button navigation and clist-action-btn chrome remain unchanged. The shared shell applies this convention without per-service styling.

Account creation uses New <account type> Account titles. Account editing adds New <account type> beneath Account. New opens the shared stacked modal, retaining the parent form and draft; stacked large-modal menus begin with ← Back using the same guarded close action as X. Separate account entry is controlled by CListAccountPanelOptions.separateModal.


Account modal content ownership: schema modules own accountHelp.fields/create/edit
arrays of {label,text}; service view modules own their specific menus and dialogues.
The shared helper renders these definitions literally and owns common navigation,
geometry and close/return behaviour. There are no shared field-name heuristics or
ORCID-specific help strings in account-form.js. No account values are read to build
help. Future services must provide their own help on their normal on-demand path.

New-account Help begins with the service-owned remote-account and CList-connection stages. Instance input is confirmed before link buttons appear; changing it expires those destinations. Field reference follows the guide. These controls use the existing interior style. Help nodes are preserved while switching sections, retaining the chosen instance without touching account-field drafts.

Setup-instruction audit 2026-12-17: all 22 account types checked. Dropbox, Mastodon and WordPress duplicate form guidance moved to service-owned New Account Help, including reference links and callback/scopes steps. ORCID ordinary-form instructions no longer duplicate Help; its expressly requested dedicated sign-in dialogue retains them. Functional Mastodon manual-token and Discord channel-administration sections stay in their forms. No additional help-only dropdowns were found in the remaining account forms.

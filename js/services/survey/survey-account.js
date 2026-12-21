// survey-account.js — Survey account type definition (New Account form, help text)
// Part of CList, the next generation of learning and connecting with your community
//
// A Survey account names one survey.mooc.ca-compatible instance (there may be several). It is a
// read-pane source (survey-read.js) and a Post destination for the Survey editor; it never gates
// whether the editor itself opens. Moved unchanged from editors/survey/survey.js (2026-12-20).

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['Survey'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your Survey account",
                "text": "Choose a Survey instance. It accepts your existing CList login, so there is no separate registration step — just confirm the operator allows your account to use it.",
                "links": [
                    {
                        "label": "Open Survey instance",
                        "path": ""
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Copy the instance URL into Account, enter a label, keep the editor permission and save. This adapter has no separate API-key field — it uses your existing CList login token.",
                "links": [
                    {
                        "label": "Open instance access information",
                        "path": ""
                    }
                ]
            },
            "instance": {
                "label": "Instance or server URL",
                "placeholder": "https://your-server.example",
                "suggestions": [
                    {
                        "label": "https://survey.mooc.ca",
                        "value": "https://survey.mooc.ca"
                    }
                ]
            }
        },
        fields: [
            {"label": "Instance URL", "text": "The URL of the Survey instance used to post and manage surveys."},
            {"label": "Label", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new Survey settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this Survey account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your surveys on the instance."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New Survey Account", "text": "Create another Survey account while keeping this form available."},
        ],
    },
    type: 'Survey',
    instanceFromKey: true,
    kvKey: { label: 'Instance URL', placeholder: 'https://survey.mooc.ca' },
    fields: [
        { key: 'title',       label: 'Label',       editable: true, inputType: 'text', placeholder: 'My Survey', default: '' },
        // 'e' (editors.js) only gates account-bound editors (requiresAccount:true); Survey's
        // editor opens standalone, so the permission that actually matters here is 'r'
        // (reader.js), which is what makes this account show up in the Read pane.
        { key: 'permissions', label: 'Permissions', editable: true, inputType: 'text', placeholder: 'r',         default: 'r' },
    ]
};

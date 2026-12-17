/// <reference path="../../core/clist-types.js" />
// Proxyp account registration only; no requests or credentials are read on load.
window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['Proxyp'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your Proxyp account",
                "text": "Choose a proxy service and read its access policy. A saved Proxyp account is a connection setting; it does not create a remote user. The operator may restrict clients or require compatible authentication.",
                "links": [
                    {
                        "label": "Open proxy service",
                        "path": ""
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Obtain the proxy base URL from the operator. In Account enter that URL, a title and the proxy permission, then save. There is no separate API-token field in this adapter. Verify access using the server’s own information.",
                "links": [
                    {
                        "label": "Open proxy service information",
                        "path": ""
                    }
                ]
            },
            "instance": {
                "label": "Instance or server URL",
                "placeholder": "https://your-server.example",
                "suggestions": [
                    {
                        "label": "https://proxyp.mooc.ca",
                        "value": "https://proxyp.mooc.ca"
                    }
                ]
            }
        },
        fields: [
            {"label": "Proxy URL", "text": "The base URL of the proxy service this account connects to."},
            {"label": "Title", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new Proxyp settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this Proxyp account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New Proxyp Account", "text": "Create another Proxyp account while keeping this form available."},
        ],
    },
    type: 'Proxyp',
    instanceFromKey: true,
    kvKey: { label: 'Proxy URL', placeholder: 'https://proxyp.mooc.ca' },
    fields: [
        { key: 'title',       label: 'Title',       editable: true, inputType: 'text', placeholder: 'My Proxy', default: '' },
        { key: 'permissions', label: 'Permissions', editable: true, inputType: 'text', placeholder: 'p',        default: 'p' },
    ]
};

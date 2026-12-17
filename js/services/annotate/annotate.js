console.log('[annotations] annotate.js loading');
//  annotate.js  -  Annotation store account type for CList
//  Part of CList, the next generation of learning and connecting with your community
//
//  Copyright Stephen Downes 2025, downes.ca
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['Annotate'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your Annotate account",
                "text": "Choose an annotation server. Open its site and check how it grants access; private servers may require an operator-created account or an existing compatible login. There is no shared signup page for every deployment.",
                "links": [
                    {
                        "label": "Open annotation server",
                        "path": ""
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Return to Account, choose the same server (or Custom and its URL), enter a title and desired permissions, then Add Account. This adapter has no separate API-key field. Use the server’s information or contact its operator if your CList identity is not accepted.",
                "links": [
                    {
                        "label": "Open server access information",
                        "path": ""
                    }
                ]
            },
            "instance": {
                "label": "Instance or server URL",
                "placeholder": "https://your-server.example",
                "suggestions": [
                    {
                        "label": "https://annotations.mooc.ca",
                        "value": "https://annotations.mooc.ca"
                    }
                ]
            }
        },
        fields: [
            {"label": "Store URL", "text": "The base URL of your annotation store."},
            {"label": "Title", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
            {"label": "Make public", "text": "Include this account as an Also Known As link in your public DID document. This does not publish its credentials."},
        ],
        create: [
            {"label": "Server", "text": "Choose a listed annotation server or enter a custom server URL, then save the account."},
            {"label": "Add Account", "text": "Save the new Annotate settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this Annotate account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New Annotate Account", "text": "Create another Annotate account while keeping this form available."},
        ],
    },
    type: 'Annotate',
    instanceFromKey: true,
    kvKey: { label: 'Store URL', placeholder: 'https://annotations.mooc.ca' },
    fields: [
        { key: 'title',       label: 'Title',       editable: true, inputType: 'text', placeholder: 'My Annotations', default: '' },
        { key: 'permissions', label: 'Permissions', editable: true, inputType: 'text', placeholder: 'rw',              default: 'rw' },
    ]
};

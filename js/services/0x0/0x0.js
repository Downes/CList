// 0x0.js — Publishes content to 0x0.st (anonymous, no update/delete)
// Part of CList, the next generation of learning and connecting with your community

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['0x0'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your 0x0 account",
                "text": "The standard 0x0 upload service does not require a personal account. Choose an endpoint and read its usage and retention rules; other operators may impose their own access conditions.",
                "links": [
                    {
                        "label": "Read 0x0 service information",
                        "url": "https://0x0.st/"
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Return to Account, enter a local label, retain the storage permission and save. No username or API token is required by this CList adapter. The label is a CList setting, not registration with the remote service.",
                "links": [
                    {
                        "label": "0x0 service usage",
                        "url": "https://0x0.st/"
                    }
                ]
            }
        },
        fields: [
            {"label": "Label", "text": "The saved name used to identify this 0x0 upload account."},
            {"label": "Label", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new 0x0 settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this 0x0 account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New 0x0 Account", "text": "Create another 0x0 account while keeping this form available."},
        ],
    },
    type: '0x0',
    instanceFromKey: true,
    kvKey: { label: 'Label', placeholder: 'My 0x0' },
    fields: [
        { key: 'title',       label: 'Label',       editable: false, inputType: 'text', placeholder: 'My 0x0', default: '' },
        { key: 'permissions', label: 'Permissions', editable: true,  inputType: 'text', placeholder: 'b',      default: 'b' },
    ]
};

(function () {
    window.CList.binPublishers = window.CList.binPublishers || {};
    window.CList.binPublishers['0x0'] = {
        acceptedFormats: null, // any format

        async publish(content, mimeType, title, _accountData) {
            window.CList.serviceAccess?.capture('0x0').assert();
            const blob = new Blob([content], { type: mimeType });
            const form = new FormData();
            form.append('file', blob, (title || 'clist-export').replace(/\s+/g, '-'));

            const resp = await fetch('https://0x0.st', { method: 'POST', body: form });
            await assertOk(resp, '0x0.st error');
            const url = (await resp.text()).trim();
            return { url, serviceId: url };
        },

        async update(_serviceId, _content, _mimeType, _accountData) {
            window.CList.serviceAccess?.capture('0x0').assert();
            throw Object.assign(new Error('0x0.st does not support updating existing uploads.'), { definite: true });
        },

        async delete(_serviceId, _accountData) {
            window.CList.serviceAccess?.capture('0x0').assert();
            throw Object.assign(new Error('0x0.st does not support deleting uploads.'), { definite: true });
        },
    };
})();

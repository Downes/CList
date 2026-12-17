// jsonbin.js — Publishes content to JSONBin.io
// Part of CList, the next generation of learning and connecting with your community

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['JSONBin'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your JSONBin account",
                "text": "Create a JSONBin account, or sign in to an existing account.",
                "links": [
                    {
                        "label": "Create a JSONBin account",
                        "url": "https://jsonbin.io/create-account"
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Open API Keys in the JSONBin dashboard and copy the X-Master-Key expected by this adapter. Enter a local label, paste the key in API Key, retain the storage permission and save. Keep the key private.",
                "links": [
                    {
                        "label": "Open JSONBin API Keys",
                        "url": "https://jsonbin.io/app/api-keys"
                    },
                    {
                        "label": "JSONBin API reference",
                        "url": "https://jsonbin.io/api-reference"
                    }
                ]
            }
        },
        fields: [
            {"label": "Label", "text": "The saved name identifying this JSONBin account."},
            {"label": "Label", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
            {"label": "API Key", "text": "Your JSONBin API key, supplied by JSONBin."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new JSONBin settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this JSONBin account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New JSONBin Account", "text": "Create another JSONBin account while keeping this form available."},
        ],
    },
    type: 'JSONBin',
    instanceFromKey: true,
    kvKey: { label: 'Label', placeholder: 'My JSONBin' },
    fields: [
        { key: 'title',       label: 'Label',       editable: false, inputType: 'text',     placeholder: 'My JSONBin',               default: '' },
        { key: 'permissions', label: 'Permissions', editable: true,  inputType: 'text',     placeholder: 'b',                        default: 'b' },
        { key: 'id',          label: 'API Key',     editable: true,  inputType: 'password', placeholder: 'X-Master-Key from JSONBin', default: '' },
    ]
};

(function () {
    const API = 'https://api.jsonbin.io/v3/b';

    window.CList.binPublishers = window.CList.binPublishers || {};
    window.CList.binPublishers['JSONBin'] = {
        acceptedFormats: ['json'],

        async publish(content, mimeType, title, accountData) {
            window.CList.serviceAccess?.capture('JSONBin').assert();
            const resp = await fetch(API, {
                method: 'POST',
                headers: {
                    'Content-Type':  mimeType,
                    'X-Master-Key':  accountData.id,
                    'X-Bin-Name':    title || 'CList export',
                    'X-Bin-Private': 'false',
                },
                body: content,
            });
            await assertOk(resp, 'JSONBin error');
            const data = await resp.json();
            const id = data.metadata?.id;
            if (!id) throw new Error('JSONBin returned no bin ID');
            return { url: `${API}/${id}?meta=false`, serviceId: id };
        },

        async update(serviceId, content, mimeType, accountData) {
            window.CList.serviceAccess?.capture('JSONBin').assert();
            const resp = await fetch(`${API}/${serviceId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': mimeType,
                    'X-Master-Key': accountData.id,
                },
                body: content,
            });
            await assertOk(resp, 'JSONBin update error');
            return { url: `${API}/${serviceId}?meta=false` };
        },

        async delete(serviceId, accountData) {
            window.CList.serviceAccess?.capture('JSONBin').assert();
            const resp = await fetch(`${API}/${serviceId}`, {
                method: 'DELETE',
                headers: { 'X-Master-Key': accountData.id },
            });
            await assertOk(resp, 'JSONBin delete error');
        },
    };
})();

// gist.js — Publishes content to GitHub Gist
// Part of CList, the next generation of learning and connecting with your community

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['Gist'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your Gist account",
                "text": "Create a GitHub account and verify its email, or sign in with your existing account. Gists use that GitHub account.",
                "links": [
                    {
                        "label": "Create a GitHub account",
                        "url": "https://github.com/signup"
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "In GitHub token settings, create a personal access token suitable for Gists (a classic token with gist scope is supported). Copy the token when it is issued. In Account enter a local label and the token; keep the storage permission and save.",
                "links": [
                    {
                        "label": "Open GitHub token settings",
                        "url": "https://github.com/settings/tokens"
                    },
                    {
                        "label": "Gist API permissions",
                        "url": "https://docs.github.com/en/rest/gists/gists"
                    }
                ]
            }
        },
        fields: [
            {"label": "Label", "text": "The saved name identifying this GitHub Gist account."},
            {"label": "Label", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
            {"label": "Personal Access Token", "text": "Your GitHub personal access token with the permissions required for Gists."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new Gist settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this Gist account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New Gist Account", "text": "Create another Gist account while keeping this form available."},
        ],
    },
    type: 'Gist',
    instanceFromKey: true,
    kvKey: { label: 'Label', placeholder: 'My GitHub Gists' },
    fields: [
        { key: 'title',       label: 'Label',                editable: false, inputType: 'text',     placeholder: 'My GitHub Gists',           default: '' },
        { key: 'permissions', label: 'Permissions',          editable: true,  inputType: 'text',     placeholder: 'b',                         default: 'b' },
        { key: 'id',          label: 'Personal Access Token', editable: true, inputType: 'password', placeholder: 'GitHub PAT with gist scope', default: '' },
    ]
};

(function () {
    const API = 'https://api.github.com/gists';

    function mimeToExt(mimeType) {
        if (mimeType.includes('json'))       return 'json';
        if (mimeType.includes('opml'))       return 'opml';
        if (mimeType.includes('html'))       return 'html';
        if (mimeType.includes('xml'))        return 'xml';
        if (mimeType.includes('rss'))        return 'xml';
        return 'txt';
    }

    function makeFilename(title, mimeType) {
        const slug = slugify(title, { maxLength: 50, fallback: 'clist-export' });
        return `${slug}.${mimeToExt(mimeType)}`;
    }

    window.CList.binPublishers = window.CList.binPublishers || {};
    window.CList.binPublishers['Gist'] = {
        acceptedFormats: null, // any format

        async publish(content, mimeType, title, accountData) {
            const serviceUse = window.CList.serviceAccess?.capture('Gist');
            serviceUse?.assert(); accountData = structuredClone(accountData);
            const filename = makeFilename(title, mimeType);
            const resp = await fetch(API, {
                method: 'POST',
                headers: {
                    'Authorization': `token ${accountData.id}`,
                    'Content-Type':  'application/json',
                    'Accept':        'application/vnd.github+json',
                },
                body: JSON.stringify({
                    description: title || 'CList export',
                    public: true,
                    files: { [filename]: { content } },
                }),
            });
            await assertOk(resp, 'Gist error');
            const data = await resp.json();
            // raw URL lets other tools consume the file directly
            const rawUrl = data.files?.[filename]?.raw_url;
            return { url: rawUrl || data.html_url, serviceId: data.id };
        },

        async update(serviceId, content, mimeType, accountData) {
            const serviceUse = window.CList.serviceAccess?.capture('Gist');
            serviceUse?.assert(); accountData = structuredClone(accountData);
            // fetch existing gist to discover the filename
            const getResp = await fetch(`${API}/${serviceId}`, {
                headers: {
                    'Authorization': `token ${accountData.id}`,
                    'Accept':        'application/vnd.github+json',
                },
            });
            if (!getResp.ok) throw new Error(`Gist fetch error ${getResp.status}`);
            const existing = await getResp.json();
            serviceUse?.assert();
            const filename = Object.keys(existing.files)[0];

            const resp = await fetch(`${API}/${serviceId}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `token ${accountData.id}`,
                    'Content-Type':  'application/json',
                    'Accept':        'application/vnd.github+json',
                },
                body: JSON.stringify({ files: { [filename]: { content } } }),
            });
            await assertOk(resp, 'Gist update error');
            const data = await resp.json();
            const rawUrl = data.files?.[filename]?.raw_url;
            return { url: rawUrl || data.html_url };
        },

        async delete(serviceId, accountData) {
            const serviceUse = window.CList.serviceAccess?.capture('Gist');
            serviceUse?.assert(); accountData = structuredClone(accountData);
            const resp = await fetch(`${API}/${serviceId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `token ${accountData.id}`,
                    'Accept':        'application/vnd.github+json',
                },
            });
            await assertOk(resp, 'Gist delete error');
        },
    };
})();

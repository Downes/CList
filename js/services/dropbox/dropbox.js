// Dropbox OAuth setup and explicit HTTP transport. File UI/workflows are separate.
// Part of CList, the next generation of learning and connecting with your community
//
// Setup (one-time per user):
//   1. Create an app at https://www.dropbox.com/developers/apps
//      — Scoped access → App folder (or Full Dropbox)
//      — Under OAuth 2 → Redirect URIs, add:  {your-clist-origin}/callback.html
//   2. Copy the App Key and paste it into the CList Dropbox account form.
//   3. Click "Authorize with Dropbox".

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['Dropbox'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your Dropbox account",
                "text": "Create a Dropbox account, or use your existing account.",
                "links": [
                    {
                        "label": "Create a Dropbox account",
                        "url": "https://www.dropbox.com/register"
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "In the Dropbox App Console, create a Scoped Access app. Enable files.content.read and files.content.write, submit the permissions, and register {appOrigin}/callback.html as a redirect URI. Copy the App Key, return to Account, enter the label and save folder, then Authorize with Dropbox. CList does not ask for an app secret.",
                "links": [
                    {
                        "label": "Open Dropbox App Console",
                        "url": "https://www.dropbox.com/developers/apps"
                    },
                    {
                        "label": "Dropbox authorization guide",
                        "url": "https://docs.dropboxapi.com/dropbox-api/docs/get-started/authorization"
                    },
                    {
                        "label": "Full CList Dropbox setup instructions",
                        "url": "https://github.com/Downes/CList/wiki/B8-%E2%80%90-Add-Dropbox-to-CList"
                    }
                ],
                "steps": [
                    {
                        "text": "Open the Dropbox App Console and create a Scoped Access app. Choose App folder or Full Dropbox access to match where you want to save files.",
                        "links": [
                            {
                                "label": "Open Dropbox app settings",
                                "url": "https://www.dropbox.com/developers/apps"
                            }
                        ]
                    },
                    {
                        "text": "Enable files.content.write and files.content.read in Permissions, then Submit."
                    },
                    {
                        "text": "Under Settings → OAuth 2, add {appOrigin}/callback.html to Redirect URIs."
                    },
                    {
                        "text": "Copy the App Key into Account. Enter a label and save folder, then choose Authorize with Dropbox. Do not enter an app secret."
                    }
                ]
            }
        },
        fields: [
            {"label": "Label", "text": "A local label identifying this Dropbox account."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
            {"label": "App Key", "text": "The public app key from your Dropbox application settings."},
            {"label": "Save folder", "text": "The Dropbox folder used for saved files."},
            {"label": "Access Token", "text": "The stored Dropbox authorization. Re-authorize to reconnect; the app key and save folder remain separate settings."},
        ],
        create: [
            {"label": "Authorize with Dropbox", "text": "Use the app key and registered callback to connect to Dropbox. Choose the save folder for files."},
            {"label": "Add Account", "text": "Save the new Dropbox settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this Dropbox account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New Dropbox Account", "text": "Create another Dropbox account while keeping this form available."},
        ],
    },
    type:  'Dropbox',
    kvKey: { label: 'Label', placeholder: 'My Dropbox' },
    fields: [
        { key: 'permissions', label: 'Permissions',  editable: true,  inputType: 'text',  placeholder: 'b',               default: 'b' },
        { key: 'appKey',      label: 'App Key',      editable: true,  inputType: 'text',  placeholder: 'xxxxxxxxxxxxxxx',  default: '' },
        { key: 'folder',      label: 'Save folder',  editable: true,  inputType: 'text',  placeholder: '/CList',           default: '/CList' },
        { key: 'id',          label: 'Access Token', editable: false, inputType: 'oauth', placeholder: '',                 default: '' },
    ],
};

// ── OAuth start ───────────────────────────────────────────────────────────────

async function dropboxOAuthStart(appKey, title, permissions, folder, options = {}) {
    try {
        if (!appKey) throw new Error('Please enter your Dropbox App Key first.');
        await OAuthClient.login(
            title || 'Dropbox',
            'Dropbox',
            'https://www.dropbox.com',
            {
                clientId: appKey,
                extra:    { appKey, title: title || 'Dropbox', permissions: permissions || 'b', folder: folder || '/CList',
                    ...(options.reauthorization ? { reauthorization: true } : {}) },
                isCurrent: options.isCurrent,
            }
        );
    } catch (e) {
        if (options.feedback === false) throw e;
        console.error('Dropbox authorization could not start:', e);
        if (!options.isCurrent || options.isCurrent()) showErrorModal('Could not start Dropbox authorization: ' + e.message, { title: 'Authorization failed' });
    }
}

// ── OAuth callback ────────────────────────────────────────────────────────────
// callback.html stores the result in localStorage; OAuthClient.onCallback picks it up.

OAuthClient.onCallback('Dropbox', async (data, context) => {
    const ex = data.extra || {};
    await _saveDropboxAccount(
        ex.title       || 'Dropbox',
        ex.appKey      || '',
        ex.folder      || '/CList',
        ex.permissions || 'b',
        data.accessToken,
        data.tokenData?.refresh_token || '',
        { ...context, updateExisting: !!ex.reauthorization }
    );
});

// Initial OAuth account creation. File-operation token refresh uses the captured
// session in dropbox_session.js and the shared account persistence operation.
async function _saveDropboxAccount(title, appKey, folder, permissions, accessToken, refreshToken, options = {}) {
    const accountData = { type: 'Dropbox', appKey, folder, permissions, id: accessToken, refresh: refreshToken };
    await OAuthClient.saveAccount('Dropbox', title, accountData, { ...options,
        mergeExisting: (existing, incoming) => ({ ...existing, ...incoming,
            refresh: incoming.refresh || (existing.appKey === incoming.appKey ? existing.refresh || '' : '') }),
    });
}

// ── Token refresh ─────────────────────────────────────────────────────────────

async function _dropboxRefresh(appKey, refreshToken) {
    window.CList.serviceAccess?.capture('Dropbox').assert();
    const resp = await fetch('https://api.dropboxapi.com/oauth2/token', {
        method:  'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body:    new URLSearchParams({
            grant_type:    'refresh_token',
            refresh_token: refreshToken,
            client_id:     appKey,
        }),
    });
    if (!resp.ok) throw new Error(`Dropbox token refresh failed (${resp.status})`);
    const data = await resp.json();
    if (!data.access_token) throw new Error('No access_token in Dropbox refresh response');
    return data.access_token;
}

// ── File upload ───────────────────────────────────────────────────────────────

async function _dropboxUpload(accessToken, folder, filename, content, mode = 'add') {
    window.CList.serviceAccess?.capture('Dropbox').assert();
    const path = (folder || '/CList').replace(/\/$/, '') + '/' + filename;
    let resp;
    try { resp = await fetch('https://content.dropboxapi.com/2/files/upload', {
        method:  'POST',
        headers: {
            'Authorization':   'Bearer ' + accessToken,
            'Dropbox-API-Arg': JSON.stringify({ path, mode, autorename: false }),
            'Content-Type':    'application/octet-stream',
        },
        body: content,
    }); } catch (cause) {
        const error = new Error('The Dropbox upload could not be confirmed. Check Dropbox before retrying.');
        error.cause = cause; error.uncertain = true; throw error;
    }
    if (!resp.ok) {
        throw await _dropboxResponseError(resp, 'upload');
    }
    try { return await resp.json(); } catch (cause) {
        const error = new Error('Dropbox accepted the upload, but its receipt could not be read. Check Dropbox before retrying.');
        error.cause = cause; error.uncertain = true; throw error;
    }
}

async function _dropboxResponseError(response, operation) {
    const text = await response.text().catch(() => '');
    let data = null;
    try { data = JSON.parse(text); } catch { /* Unstructured service response remains visible below. */ }
    const error = new Error(`Dropbox ${operation} failed (${response.status}): ${text}`);
    error.status = response.status;
    error.missingScope = text.includes('missing_scope');
    error.conflict = response.status === 409 && data?.error?.['.tag'] === 'path'
        && data.error.path?.['.tag'] === 'conflict';
    return error;
}

async function _dropboxFileExists(accessToken, folder, filename) {
    window.CList.serviceAccess?.capture('Dropbox').assert();
    const path = (folder || '/CList').replace(/\/$/, '') + '/' + filename;
    const resp = await fetch('https://api.dropboxapi.com/2/files/get_metadata', {
        method:  'POST',
        headers: { 'Authorization': 'Bearer ' + accessToken, 'Content-Type': 'application/json' },
        body:    JSON.stringify({ path }),
    });
    if (resp.status === 409) {
        // Dropbox uses 409 for several distinct path errors — only a genuine
        // not_found means the file doesn't exist. Anything else (and any other
        // non-ok status, incl. 401) must propagate so the caller's refresh/retry
        // logic sees it, instead of being read as a false "file doesn't exist".
        const data = await resp.json().catch(() => null);
        if (data?.error?.['.tag'] === 'path' && data.error.path?.['.tag'] === 'not_found') return false;
        const error = new Error(`Dropbox metadata check failed (409): ${JSON.stringify(data)}`);
        error.status = 409; throw error;
    }
    if (!resp.ok) {
        throw await _dropboxResponseError(resp, 'metadata check');
    }
    const data = await resp.json();
    return data['.tag'] === 'file';
}

// ── Folder listing and file download ─────────────────────────────────────────

async function _dropboxListFolder(token, folder) {
    window.CList.serviceAccess?.capture('Dropbox').assert();
    const path = (folder || '/CList').replace(/\/$/, '') || '';
    const resp = await fetch('https://api.dropboxapi.com/2/files/list_folder', {
        method:  'POST',
        headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
        body:    JSON.stringify({ path, recursive: false }),
    });
    if (!resp.ok) {
        throw await _dropboxResponseError(resp, 'list');
    }
    return await resp.json(); // { entries: [...], cursor, has_more }
}

async function _dropboxContinueFolder(token, cursor) {
    window.CList.serviceAccess?.capture('Dropbox').assert();
    const response = await fetch('https://api.dropboxapi.com/2/files/list_folder/continue', {
        method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ cursor }),
    });
    if (!response.ok) throw await _dropboxResponseError(response, 'list continuation');
    return response.json();
}

async function _dropboxDownloadFile(token, path, maxUtf8Bytes = null) {
    window.CList.serviceAccess?.capture('Dropbox').assert();
    const resp = await fetch('https://content.dropboxapi.com/2/files/download', {
        method:  'POST',
        headers: {
            'Authorization':   'Bearer ' + token,
            'Dropbox-API-Arg': JSON.stringify({ path }),
        },
    });
    if (!resp.ok) {
        throw await _dropboxResponseError(resp, 'download');
    }
    if(maxUtf8Bytes!==null){
        // Strict bounded byte read for portable copies; never silently decode binary.
        const reader=resp.body.getReader(),chunks=[];let size=0;
        try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;
            if(size>maxUtf8Bytes){await reader.cancel();throw Error('Document exceeds the transfer limit.');}chunks.push(value);}}
        finally{reader.releaseLock();}
        const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
        return new TextDecoder('utf-8',{fatal:true}).decode(bytes);
    }
    return await resp.text();
}

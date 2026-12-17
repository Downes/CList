/// <reference path="../../core/clist-types.js" />
//  wordpress.js  -  Publishes a post to a WordPress site using the REST API
//  Part of CList, the next generation of learning and connecting with your community
//
//  Version version 0.1 created by Stephen Downes on January 27, 2025
//
//  Copyright Stephen Downes 2025
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['WordPress'] = {
    accountHelp: {
        onboarding: {
            "instance": {
                "label": "Instance or server URL",
                "placeholder": "https://your-server.example",
                "suggestions": []
            },
            "create": {
                "label": "1. Create or access your WordPress account",
                "text": "Enter your WordPress site address. Register on that site if it permits registration, or ask its administrator to create a user with publishing access.",
                "links": [
                    {
                        "label": "Open site registration",
                        "path": "wp-login.php?action=register"
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Return to Account, enter the same site URL and choose Authorize. CList opens WordPress’s application-password authorization page; sign in and approve it. For manual credentials, open Users → Profile and create an Application Password; use that credential, your WordPress username and blog title in CList. A general WordPress.com account does not automatically grant access to another site.",
                "links": [
                    {
                        "label": "Open WordPress profile",
                        "path": "wp-admin/profile.php"
                    },
                    {
                        "label": "WordPress application-password help",
                        "url": "https://wordpress.org/documentation/article/users-your-profile-screen/"
                    }
                ],
                "steps": [
                    {
                        "text": "Return to Account and enter your WordPress installation URL, including a subdirectory if WordPress is installed in one."
                    },
                    {
                        "text": "Choose Authorize with WordPress. WordPress will ask you to approve an application password and return you to CList."
                    },
                    {
                        "text": "If entering a credential manually, use Users → Profile on your site to create an Application Password. Copy it into the account credential field along with the matching WordPress username.",
                        "links": [
                            {
                                "label": "Open WordPress profile",
                                "path": "wp-admin/profile.php"
                            }
                        ]
                    }
                ]
            }
        },
        fields: [
            {"label": "Username", "text": "The username identifying your WordPress account."},
            {"label": "Blog Title", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
            {"label": "API Key", "text": "The WordPress API credential used by this integration."},
            {"label": "Make public", "text": "Include this account as an Also Known As link in your public DID document. This does not publish its credentials."},
        ],
        create: [
            {"label": "Site URL / Authorize", "text": "Enter your WordPress site URL and follow the authorization flow for that site."},
            {"label": "Add Account", "text": "Save the new WordPress settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this WordPress account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New WordPress Account", "text": "Create another WordPress account while keeping this form available."},
        ],
    },
    type: 'WordPress',
    instanceFromKey: true,
    kvKey: { label: 'Username', placeholder: 'you@your-wordpress.site' },
    fields: [
        { key: 'title',       label: 'Blog Title',  editable: true, inputType: 'text',     placeholder: 'My Blog', default: '' },
        { key: 'permissions', label: 'Permissions', editable: true, inputType: 'text',     placeholder: 'w',       default: 'w' },
        { key: 'id',          label: 'API Key',     editable: true, inputType: 'password', placeholder: '',        default: '' },
    ]
};

(function () {
    window.CList.publishers = window.CList.publishers || {};
    window.CList.publishers['WordPress'] = {
        acceptedFormats: ['html', 'md', 'text'],
        publish: async (accountData, title, content, references, options = {}) => {
            const plainTitle = derivePlainTitle(title, content);
            return await publishPost(
                extractBaseUrl(accountData.instance),
                extractAccountName(accountData.instance),
                accountData.id,
                plainTitle,
                content,
                options
            );
        }
    };
})();


async function _wordpressThrowApiError(response, context, suffix = '') {
    const raw = await response.text();
    const plain = text => new DOMParser().parseFromString(text,'text/html').body.textContent.replace(/\s+/g,' ').trim().slice(0,1600);
    let detail = plain(raw);
    if (raw.trim().startsWith('{')) {
        try {
            const error = JSON.parse(raw);
            detail = [error.code,error.message].filter(value=>typeof value==='string' && value).map(plain).join(': ') || detail;
        } catch (error) {
            throw new Error(context+' (HTTP '+response.status+'): '+(detail || 'The server returned unreadable error details.')+suffix);
        }
    }
    throw new Error(context+' (HTTP '+response.status+'): '+(detail || 'WordPress returned no error details.')+suffix);
}

function _wordpressMediaFailure(error, urls) {
    if (urls.length && !error.uploadedMedia) {
        error.uploadedMedia = [...urls];
        error.message += ' ' + urls.length + ' image upload(s) were accepted. Check WordPress Posts and Media before retrying.';
    }
    return error;
}
async function _wordpressUploadEmbeddedImages(
    instance, authorization, content, onProgress, assertCurrent = () => {}, uploadedMedia = []
) {
    const serviceUse = window.CList.serviceAccess?.capture('WordPress');
    const assert = () => { serviceUse?.assert(); assertCurrent(); };
    assert();
    const page = new DOMParser().parseFromString(content,'text/html');
    const images = [...page.querySelectorAll('img')].filter(image=>(image.getAttribute('src') || '').startsWith('data:'));
    if (!images.length) return content;
    const uploads = new Map();
    const total = new Set(images.map(image => image.getAttribute('src'))).size;
    // Validate all embedded formats before beginning uploads.
    for (const image of images) {
        if (!/^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(image.getAttribute('src'))) throw new Error('An embedded image is not a supported PNG, JPEG, GIF or WebP image.');
    }
    try {
        for (const image of images) {
            const source = image.getAttribute('src');
            if (!uploads.has(source)) {
                const match = source.match(/^data:(image\/(png|jpeg|gif|webp));base64,([\s\S]+)$/i);
                const binary = atob(match[3]), bytes = new Uint8Array(binary.length);
                for (let index=0;index<binary.length;index++) bytes[index]=binary.charCodeAt(index);
                const form = new FormData();
                const filename = 'clist-image-'+(uploads.size+1)+'.'+(match[2].toLowerCase()==='jpeg'?'jpg':match[2].toLowerCase());
                form.append('file',new Blob([bytes],{type:match[1].toLowerCase()}),filename);
                if (image.alt) form.append('alt_text',image.alt);
                onProgress?.({
                    stage: 'uploading-images',
                    completed: uploads.size,
                    total
                });
                const response = await _wordpressRequest(instance.replace(/\/$/,'')+'/wp-json/wp/v2/media',{method:'POST',headers:{Authorization:authorization},body:form},assert);
                if (!response.ok) await _wordpressThrowApiError(response,'Image upload failed for '+filename,'. The post was not sent.');
                const media = await response.json();
                if (typeof media.source_url !== 'string' || !/^https?:\/\//i.test(media.source_url)) throw new Error('WordPress did not return a valid URL for an uploaded image.');
                uploads.set(source,media.source_url);
                uploadedMedia.push(media.source_url);
            }
            image.setAttribute('src',uploads.get(source));
        }
        assert();
    } catch (error) { throw _wordpressMediaFailure(error,uploadedMedia); }
    return page.body.innerHTML;
}

async function _wordpressRequest(url, options, assertCurrent = () => {}) {
    window.CList.serviceAccess?.capture('WordPress').assert();
    assertCurrent();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 120000);
    try {
        const response = await fetch(url, { ...options, signal: controller.signal });
        // Read the body under the same timeout, including a stalled server response.
        const body = await response.text();
        return { ok: response.ok, status: response.status, text: async () => body, json: async () => JSON.parse(body) };
    } catch (error) {
        if (controller.signal.aborted) throw new Error('WordPress did not finish responding within two minutes. Check WordPress posts and media before retrying; the last request may have been accepted.');
        throw error;
    } finally {
        clearTimeout(timer);
    }
}

async function publishPost(
    instance, username, password, title, content, options = {}
) {
    const serviceUse = window.CList.serviceAccess?.capture('WordPress');
    const assertCurrent = () => { serviceUse?.assert(); options.assertCurrent?.(); };
    assertCurrent();
    //const contentWindow = document.getElementById('content-window').innerHTML; // Get the content of the editable div
   // const title = "New Post from Content Window"; // You can change this dynamically if needed

    const url = instance+'/wp-json/wp/v2/posts'; // WordPress REST API endpoint for posts

    // Create the Basic Auth header
    const headers = new Headers();
    headers.set('Authorization', 'Basic ' + btoa(username + ':' + password));
    headers.set('Content-Type', 'application/json');

    const uploadedMedia = [];
    try {
        const preparedContent = await _wordpressUploadEmbeddedImages(
            instance,
            headers.get('Authorization'),
            content,
            options.onProgress,
            assertCurrent,
            uploadedMedia
        );
        const postData = { title, content:preparedContent, status:'publish' };
        options.onProgress?.({ stage: 'creating-post' });
        const response = await _wordpressRequest(url, {
          method: 'POST',
          headers: headers,
          body: JSON.stringify(postData)
        }, assertCurrent);

        if (response.ok) {
          const post = await response.json();
          const postURL = post.link; // Retrieve the URL of the published post
          if (typeof postURL !== 'string' || !/^https?:\/\//i.test(postURL)) {
            throw new Error('WordPress accepted the post request but returned no valid post link'+(post.id ? ' (post ID '+post.id+')' : '')+'. Check WordPress Posts before retrying.');
          }
          console.log('Post published successfully at URL:', postURL);
          return postURL; // Return the URL
        } else {
          await _wordpressThrowApiError(response,'WordPress post request failed');
        }
    } catch (error) { throw _wordpressMediaFailure(error,uploadedMedia); }
}

// ── WordPress Application Passwords OAuth ─────────────────────────────────────

// Redirect the top-level page to the WordPress authorization screen.
//
// WordPress enforces HTTPS on success_url. When running locally over HTTPS
// (mkcert, Windows/macOS) we can use window.location.origin directly.
// On Linux we fall back to plain HTTP; in that case we bounce through the
// production callback URL so WordPress accepts it; see wordpress_auth_workflow.js.
function wpAuthStart(siteUrl, options = {}) {
    return startWordPressAuth(siteUrl, options);
}

// On page load, check whether we're returning from a WordPress authorization.
// callback.html stores the result in localStorage; OAuthClient.onCallback picks it up and
// saves to kvstore via OAuthClient.saveAccount. (WordPress's own callback flow doesn't go
// through OAuthClient.login() — its result shape is siteUrl/userLogin/password rather than
// accessToken/extra — but it's stored under the same shared key, so onCallback still applies.)
OAuthClient.onCallback('WordPress', async (data, context) => {
    const host = new URL(data.siteUrl).host;
    const accountKey = `${data.userLogin}@${host}`;
    const instanceData = { type: 'WordPress', id: data.password, title: host, permissions: 'w' };
    await OAuthClient.saveAccount('WordPress', accountKey, instanceData, {
        isCurrent: context.isCurrent,
        afterRefresh: () => populatePostOptions(window.CList.accounts),
    });
});

// Service-specific account setup extracted from kvstore.js.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
window.CList.accountFlows = window.CList.accountFlows || {};

/**
 * @param {CListAccountFlowContext} context
 * @returns {CListAccountFlow}
 */
window.CList.accountFlows['WordPress'] = function (context) {
    let controller;
    return { open() {
        if (!controller || !controller.isSourceCurrent()) controller = createWordPressSetupController({
            capture: () => ({issuer:captureOAuthIssuerSource(),serviceUse:window.CList.serviceAccess?.capture('WordPress')}),
            current: source => currentOAuthIssuerSource(source.issuer) && (!source.serviceUse || source.serviceUse.current()), back: context.back,
            state: value => { window.CList.state.wordPressSetup = value; },
            authorize: (site, options) => wpAuthStart(site, options), log: error => console.error('[WordPress setup]', error),
        });
        controller.mount(createWordPressSetupView(context.container));
    } };
};

/// <reference path="../../core/clist-types.js" />
//  mastodon.js  -  helper and utility functions for Mastodon API
//  Part of CList, the next generation of learning and connecting with your community
//
//  Version version 0.1 created by Stephen Downes on January 27, 2025
//
//  Copyright Stephen Downes 2025, downes.ca
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['Mastodon'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your Mastodon account",
                "text": "Choose your Mastodon server first. Open its registration page, create your account and complete any email or approval steps. Some servers require an invitation or do not accept new registrations.",
                "links": [
                    {
                        "label": "Create a Mastodon account",
                        "path": "/auth/sign_up"
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Return to Account and authorize CList using your server and username. For manual setup, create an access token in the server’s Development applications settings, then enter that token, your username, a title and the requested permissions.",
                "links": [
                    {
                        "label": "Open Development applications",
                        "path": "/settings/applications"
                    },
                    {
                        "label": "Mastodon account help",
                        "url": "https://docs.joinmastodon.org/user/signup/"
                    }
                ],
                "steps": [
                    {
                        "text": "Return to Account, enter your Mastodon username and server, then choose Authorize with Mastodon and approve access on that server."
                    },
                    {
                        "text": "For manual setup, open Settings → Development → New Application on your selected instance. Grant read and write scopes, then copy the access token.",
                        "links": [
                            {
                                "label": "Open Development applications",
                                "path": "/settings/applications"
                            }
                        ]
                    },
                    {
                        "text": "Expand Advanced: enter access token manually in Account. Fill in Title, Permissions and Access token, then choose Save Account."
                    }
                ]
            },
            "instance": {
                "label": "Instance or server URL",
                "placeholder": "https://your-server.example",
                "suggestions": [
                    {
                        "label": "https://mastodon.social",
                        "value": "https://mastodon.social"
                    }
                ]
            }
        },
        fields: [
            {"label": "Username", "text": "Your Mastodon username and server, such as you@mastodon.social."},
            {"label": "Title", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
            {"label": "Access Token", "text": "The stored Mastodon authorization. Re-authorize to reconnect, or use manual token entry where offered."},
            {"label": "Maximum Length", "text": "The maximum post length used when preparing content for this service."},
            {"label": "Make public", "text": "Include this account as an Also Known As link in your public DID document. This does not publish its credentials."},
        ],
        create: [
            {"label": "Authorize", "text": "Connect to your Mastodon server and grant access. Manual setup accepts your server, account details and access token."},
            {"label": "Add Account", "text": "Save the new Mastodon settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this Mastodon account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New Mastodon Account", "text": "Create another Mastodon account while keeping this form available."},
        ],
    },
    type: 'Mastodon',
    instanceFromKey: true,
    kvKey: { label: 'Username', placeholder: 'you@mastodon.social' },
    fields: [
        { key: 'title',       label: 'Title',        editable: true,  inputType: 'text',     placeholder: 'My Mastodon', default: '' },
        { key: 'permissions', label: 'Permissions',  editable: true,  inputType: 'text',     placeholder: 'rw',          default: 'rw' },
        { key: 'id',          label: 'Access Token',   editable: false, inputType: 'oauth', placeholder: '',            default: '' },
        { key: 'maxlength',   label: 'Maximum Length', editable: true,  inputType: 'text',  placeholder: '500',         default: '500' },
    ]
};
// 


// Key functions

//    initializeMasto: Verifies the credentials of the selected Mastodon account. Note that the credential provided is the Mastodon access token 

//    loadMastodonFeed: Fetches various types of timelines (home, local, bookmarks, hashtag, user) and paginates the results.

//    handleMastodonAction: Allows users to perform actions like replying, boosting, favoriting, or bookmarking a status.

//    postMastodonStatus: Posts a new status or replies to an existing one.


// Reader, controls and row actions are registered by the mastodon_* modules.

async function normalizeMastodonPost(status, headerHtml = null) {
    const acct    = status.account.acct;
    const display = status.account.display_name || acct;

    let translatedContent, translationFailed = false;
    try {
        translatedContent = await processTranslationWithTimeout(status.content);
    } catch (e) {
        console.error(`Error translating status ${status.id}:`, e);
        translationFailed = true;
        translatedContent = status.content;
    }

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = translatedContent;
    const plainText = (tempDiv.textContent || tempDiv.innerText || '').replace(/\s+/g, ' ').trim();

    const viewUserFeedLink = `<span>${_he(display)}</span>`;
    const authorLink = window.CList.ui.socialPostLine(viewUserFeedLink, acct, 'wrote', plainText, status.url, '@' + acct);
    const titleHtml  = headerHtml
        ? `<div class="reblog-info">${headerHtml}</div>${authorLink}`
        : authorLink;

    return {
        service:      'Mastodon',
        url:          status.url,
        titleHtml,
        title:        plainText.slice(0, 80),
        desc:         plainText,
        noSummaryDesc: true,
        full_content: new SafeHtml(translatedContent),
        feed:         '@' + acct,
        author:       display,
        author_id:    acct,
        date:         status.created_at,
        images:       getMastodonImageAttachments(status),
        guid:         status.url,
        replyToken:   { type: 'Mastodon', statusId: status.id },
        mastodon: {
            translationWarning: translationFailed,
            acct,
            statusId:     status.id,
            isReblogged:  !!status.reblogged,
            isFavourited: !!status.favourited,
            isBookmarked: !!status.bookmarked,
            inThread:     !!(status.in_reply_to_id || status.replies_count > 0),
        },
    };
}

function getMastodonImageAttachments(status) {
    return (status.media_attachments || []).filter(attachment => attachment.type === 'image').map(image => ({
        url: image.url, preview_url: image.preview_url, description: image.description || 'No description available',
    }));
}

    async function postMastodonStatus(accessToken, baseURL, responseDiv, statusText, replyToId) {
        responseDiv.innerHTML = '';
        try {
            const url = await publishMastodonStatus(accessToken, baseURL, statusText, replyToId, {
                onWarning: message => showPostMessage(responseDiv, message),
            });
            if (url) renderPublicationSuccess(responseDiv, 'Mastodon', url);
            else showPostMessage(responseDiv, 'Mastodon returned no post link. Check your posts before retrying.');
            return true;
        } catch (error) {
            showServiceError(responseDiv, 'Mastodon post failed', error.message);
            return false;
        }
    }

// -----------------------------------------------------

async function mastodonOAuthStart(title, username, permissions, options = {}) {
    const parts = username.split('@').filter(Boolean);
    if (parts.length < 2) {
        if (options.feedback === false) throw new Error('Please enter your Mastodon username as user@instance.social');
        showErrorModal('Please enter your Mastodon username as user@instance.social', { title: 'Invalid username' });
        return;
    }
    const instanceUrl = 'https://' + parts[parts.length - 1];

    try {
        await OAuthClient.login(username, 'Mastodon', instanceUrl, {
            forceLogin: true, isCurrent: options.isCurrent,
            extra: { title: title || username, permissions: permissions || 'rw',
                ...(options.reauthorization ? { reauthorization: options.reauthorization } : {}) },
        });
    } catch (e) {
        if (options.feedback === false) throw e;
        console.error('[Mastodon authorization]', e);
        showErrorModal('Could not start Mastodon authorization: ' + e.message, { title: 'Authorization failed' });
    }
}

// On page load, check whether we're returning from a Mastodon OAuth callback.
// callback.html stores the result in localStorage; OAuthClient.onCallback picks it up and
// saves to kvstore via OAuthClient.saveAccount.
OAuthClient.onCallback('Mastodon', async (data, context) => {
    const instanceData = { type: 'Mastodon', id: data.accessToken, title: data.extra.title || data.accountKey, permissions: data.extra.permissions || 'rw' };
    if (data.extra.reauthorization) {
        for (const field of ['maxlength', 'public']) {
            if (Object.hasOwn(data.extra.reauthorization, field)) instanceData[field] = data.extra.reauthorization[field];
        }
    }
    await OAuthClient.saveAccount('Mastodon', data.accountKey, instanceData, {
        updateExisting: !!data.extra.reauthorization, isCurrent: context.isCurrent,
        afterRefresh: async () => {
            await playRead();
            populateReadAccountList(window.CList.accounts);
        },
    });
});

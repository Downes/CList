/// <reference path="../../core/clist-types.js" />
//  discord.js  -  Discord account type for CList (read + publish via discord_bridge)
//  Part of CList, the next generation of learning and connecting with your community
//
//  Copyright Stephen Downes 2026, downes.ca
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.

window.CList.schemas = window.CList.schemas || {};
window.CList.schemas['Discord'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your Discord account",
                "text": "Register on Discord, then join the server and channel you want to use.",
                "links": [
                    {
                        "label": "Create a Discord account",
                        "url": "https://discord.com/register"
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Return to Account and select a channel offered by the configured CList Discord service. Channel administration uses the bot token from the Discord Developer Portal; only enter one when administering that service. Ordinary channel selection does not require creating your own bot. The developer portal Bot page supplies a token for an application you administer.",
                "links": [
                    {
                        "label": "Open Discord",
                        "url": "https://discord.com/app"
                    },
                    {
                        "label": "Discord Developer Portal",
                        "url": "https://discord.com/developers/applications"
                    }
                ]
            }
        },
        fields: [
            {"label": "Account label", "text": "A local label identifying this saved Discord channel account."},
            {"label": "Title", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
            {"label": "Channel", "text": "The Discord channel ID used by this account."},
            {"label": "Bot Token (admin only)", "text": "The Discord credential used for API requests. Keep it private; use the eye control to reveal hidden text."},
        ],
        create: [
            {"label": "Select Channels", "text": "Select the channels you want available in CList."},
            {"label": "Manage channels (admin)", "text": "Use the bot token only when administering channel access."},
            {"label": "Add Account", "text": "Save the new Discord settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this Discord account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New Discord Account", "text": "Create another Discord account while keeping this form available."},
        ],
    },
    type: 'Discord',
    instanceFromKey: false,
    kvKey: { label: 'Account label', placeholder: 'e.g. my-discord' },
    fields: [
        { key: 'title',       label: 'Title',                 editable: true, inputType: 'text',     placeholder: 'Discord', default: '' },
        { key: 'permissions', label: 'Permissions',            editable: true, inputType: 'text',     placeholder: 'rw',      default: 'rw' },
        { key: 'channel',     label: 'Channel',                 editable: true, inputType: 'text',     placeholder: '',        default: '' },
        { key: 'bot_token',   label: 'Bot Token (admin only)',  editable: true, inputType: 'password', placeholder: '',        default: '' },
    ]
};

// This server's Discord bridge (Admin → KVStore, Default Discord Bridge); '' when none is set up.
const DISCORD_BRIDGE_URL = String(window.CList.defaults?.DISCORD_BRIDGE ?? '').trim().replace(/\/+$/, '');
const DISCORD_NO_BRIDGE = 'This server has no Discord bridge set up. Ask its administrator to connect one.';

(function () {
    window.CList.publishers['Discord'] = {
        /** @param {CListAccountData} accountData
         * @param {string} title
         * @param {string} content
         * @param {CListReference[]} [refs]
         * @param {CListPublisherOptions} [options]
         * @returns {Promise<CListPublisherResult>} */
        publish: async (accountData, title, content, refs = [], options = {}) => {
            window.CList.serviceAccess?.capture('Discord').assert();
            options.assertCurrent?.();
            if (!accountData.channel) throw new Error('This Discord account has no channel configured.');
            if (!DISCORD_BRIDGE_URL) throw new Error(DISCORD_NO_BRIDGE);
            const resp = await fetch(`${DISCORD_BRIDGE_URL}/send`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...kvstoreAuthHeader() },
                body: JSON.stringify({ channel: accountData.channel, content: removeHtml(content) }),
            });
            const result = await resp.json().catch(() => ({}));
            if (!resp.ok || !result.ok) throw new Error(result.error || `Discord bridge request failed: HTTP ${resp.status}`);
            return result.url || null;
        },
    };
})();

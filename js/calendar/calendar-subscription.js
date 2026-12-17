//  calendar-subscription.js  -  schema for a subscribed read-only ICS calendar feed
//  Part of CList, the next generation of learning and connecting with your community
//
//  Registers the Calendar account schema only -- deliberately no
//  window.CList.readers['Calendar'] entry, the same shape as
//  Annotate/Hypothesis. These accounts are never clicked-to-navigate through
//  the ordinary reader dispatch; js/calendar/calendar-browser.js reads them directly
//  to build the calendar's "sources" toggle list and fetch their events
//  (js/calendar/calendar-subscriptions.js).
//
//  The storage key has no external meaning for this type (unlike, say, a
//  username), so the form hides it and derives it from the Title field
//  instead of asking for both -- see accountHooks.Calendar.decorateForm.
//
//  Copyright Stephen Downes 2026, downes.ca
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.

(function () {
    window.CList.schemas = window.CList.schemas || {};
    window.CList.schemas.Calendar = {
    accountHelp: {
        onboarding: {
            "instance": {"label": "Instance or server URL", "placeholder": "https://your-server.example", "suggestions": []},
            "create": {
                "label": "1. Create or access your Calendar account",
                "text": "Choose the website hosting your calendar. If a personal account is required, create it on that provider’s site; a public calendar feed may require no account at all. Registration varies by provider.",
                "links": [
                    {
                        "label": "Open calendar provider",
                        "path": ""
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "In your calendar provider’s settings, find its published ICS subscription URL. Copy that complete URL into ICS Feed URL in Account, choose a title and save. A normal calendar webpage URL is not an ICS subscription. Private or secret ICS links should be treated as credentials.",
                "links": [
                    {
                        "label": "Open provider to find calendar sharing settings",
                        "path": ""
                    }
                ]
            }
        },
        fields: [
            {"label": "Account Name", "text": "The saved name of the calendar subscription; derived from its title."},
            {"label": "Title", "text": "The name shown for this account in CList menus."},
            {"label": "ICS Feed URL", "text": "The public ICS feed URL to subscribe to."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
        ],
        create: [
            {"label": "Add Account", "text": "Save the new Calendar settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this Calendar account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New Calendar Account", "text": "Create another Calendar account while keeping this form available."},
        ],
    },
        type: 'Calendar',
        instanceFromKey: true,
        kvKey: { label: 'Account Name', placeholder: 'Calendar subscription' },
        fields: [
            { key: 'title', label: 'Title', editable: true, inputType: 'text', default: '' },
            { key: 'url', label: 'ICS Feed URL', editable: true, inputType: 'url', default: '' },
            { key: 'permissions', label: 'Permissions', editable: false, inputType: 'text', default: 'r' },
        ],
    };

    window.CList.accountHooks = window.CList.accountHooks || {};
    window.CList.accountHooks.Calendar = {
        /** @param {CListAccountFormContext} context */
        decorateForm(context) {
            const keyInput = context.root.querySelector('#_keyInput');
            const titleInput = context.root.querySelector('#titleInput');
            if (!keyInput || !titleInput) return;
            if (keyInput.parentNode) keyInput.parentNode.style.display = 'none';
            if (context.mode !== 'create') return;
            const deriveKey = () => {
                const taken = new Set((window.CList.accounts || []).map(account => account.key));
                const base = slugify(titleInput.value, { fallback: 'calendar' });
                let candidate = base, suffix = 2;
                while (taken.has(candidate)) candidate = `${base}-${suffix++}`;
                keyInput.value = candidate;
            };
            titleInput.addEventListener('input', deriveKey);
            deriveKey();
        },
    };
})();

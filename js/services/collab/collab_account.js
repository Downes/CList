/// <reference path="../../core/clist-types.js" />
// Service-specific account setup extracted from kvstore.js.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
// Account schema — lets users configure a custom collab server via kvstore
window.CList.schemas = window.CList.schemas || {}
window.CList.schemas['Collab'] = {
    accountHelp: {
        onboarding: {
            "create": {
                "label": "1. Create or access your Collab account",
                "text": "Choose the collaboration server’s website address (HTTPS, not the WebSocket URL). Open it to check its access rules. Some servers use an existing CList identity; public invitations do not require a separate signup. Ask the operator if private access must be provisioned.",
                "links": [
                    {
                        "label": "Open collaboration server",
                        "path": ""
                    }
                ]
            },
            "connect": {
                "label": "2. Connect the account to CList",
                "text": "Return to Account and enter the corresponding wss:// WebSocket URL. Connect using the existing setup, choose a server name and save. Obtain the WebSocket endpoint and identity requirements from that server’s documentation or operator; do not assume a separate API token is needed.",
                "links": [
                    {
                        "label": "Open server information",
                        "path": ""
                    }
                ]
            },
            "instance": {
                "label": "Instance or server URL",
                "placeholder": "https://your-server.example",
                "suggestions": [
                    {
                        "label": "https://collab.mooc.ca",
                        "value": "https://collab.mooc.ca"
                    }
                ]
            }
        },
        fields: [
            {"label": "WebSocket URL", "text": "The WebSocket address of the collaboration server, beginning with wss:// for HTTPS installations."},
            {"label": "Server name", "text": "The name shown for this account in CList menus."},
            {"label": "Permissions", "text": "The capabilities available for this account. Keep its service defaults unless you want to change its capabilities."},
        ],
        create: [
            {"label": "Connect", "text": "Check the collaboration server and save its connection settings."},
            {"label": "Add Account", "text": "Save the new Collab settings using CList account storage."},
            {"label": "Cancel / ← Back", "text": "Return without completing setup. Existing draft-close choices apply if you changed the form."},
        ],
        edit: [
            {"label": "Update Account", "text": "Save changes to this Collab account."},
            {"label": "Delete", "text": "Remove this saved account from CList; this does not delete your account at the external service."},
            {"label": "Cancel / ← Back", "text": "Return using the existing draft-close choices."},
            {"label": "New Collab Account", "text": "Create another Collab account while keeping this form available."},
        ],
    },
    type: 'Collab',
    instanceFromKey: true,
    kvKey: { label: 'WebSocket URL', placeholder: 'wss://collab.mooc.ca' },
    fields: [
        { key: 'title',       label: 'Server name', editable: true, inputType: 'text', placeholder: 'My Collab Server', default: '' },
        { key: 'permissions', label: 'Permissions', editable: true, inputType: 'text', placeholder: 'e',                default: 'e' },
    ]
}

window.CList.accountFlows = window.CList.accountFlows || {};

/**
 * @param {CListAccountFlowContext} context
 * @returns {CListAccountFlow}
 */
window.CList.accountFlows['Collab'] = function (context) {
    let controller;
    return { open() {
        if (!controller) {
            const deps = accountSetupDependencies(context, { label: 'Collab', stateKey: 'collabSetup' });
            controller = createCollabSetupController({ ...deps, key: source => getEncKey(source.storeUrl), fetch: (...args) => fetch(...args) });
        }
        controller.mount(createCollabSetupView(context.container));
    } };
};

/** Compatibility data API; the setup controller separately retains registration/write receipts.
 * @param {string} wsUrl
 * @param {string|null} did
 * @param {CListAccountSession} session
 * @returns {Promise<Object>}
 */
async function registerCollabAccount(wsUrl, did, session) {
    const request = collabSetupRequest(wsUrl), captured = { ...session, storeUrl: session.storeUrl || window.CList.config.flaskSiteUrl };
    const assert = () => assertAccountSession(captured);
    const data = await requestCollabRegistration({ url: request.key.replace(/^wss?:\/\//i, 'https://').replace(/\/$/, '') + '/api/register', token: captured.token, did }, {
        assert, fetch: (...args) => fetch(...args), dispatched() {}, accepted() {}, rejected() {},
    });
    await saveAccount(request, captured); return data;
}

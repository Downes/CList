/// <reference path="../../core/clist-types.js" />
// Service-specific account setup extracted from kvstore.js.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
// Account schema — lets users configure a custom collab server via kvstore
window.CList.schemas = window.CList.schemas || {}
window.CList.schemas['Collab'] = {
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

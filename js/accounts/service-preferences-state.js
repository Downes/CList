/// <reference path="../core/clist-types.js" />
// Portable type policy only. No accounts, permissions, DOM or storage effects.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
// Audited runtime toggles. Shared by policy enforcement and settings discovery.
function servicePreferenceTypes() { return ['Mastodon', 'Bluesky', 'Discord', 'Blogger', 'WordPress', 'Dropbox', 'LOCALRSS', 'Etherpad', 'gRSShopper', 'Hypothesis', 'AI', 'JSONBin', 'Gist', '0x0', 'CListBin', 'Calendar', 'Annotate', 'Survey', 'PWS']; }
/** @returns {CListServiceTypePreferences} */
function createServiceTypePreferences() {
    return { clistServiceTypePreferences: 1, disabledTypes: [] };
}
/** @param {*} value @returns {CListServiceTypePreferences} */
function normalizeServiceTypePreferences(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)
        || value.clistServiceTypePreferences !== 1 || !Array.isArray(value.disabledTypes)
        || [...value.disabledTypes].some(type => typeof type !== 'string' || !type.trim())) {
        throw new Error('Service preferences are invalid or use an unsupported version. Review them before changing services.');
    }
    return { ...structuredClone(value), clistServiceTypePreferences: 1, disabledTypes: [...new Set(value.disabledTypes)] };
}
function assertServicePreferenceType(type) {
    if (typeof type !== 'string' || !type.trim()) throw new Error('A service type identifier is required.');
}
/** @param {CListServiceTypePreferences} preferences @param {string} type @returns {boolean} */
function serviceTypeEnabled(preferences, type) {
    assertServicePreferenceType(type);
    return !normalizeServiceTypePreferences(preferences).disabledTypes.includes(type);
}
/** @param {CListServiceTypePreferences} preferences @param {string} type @param {boolean} enabled @returns {CListServiceTypePreferences} */
function setServiceTypeEnabled(preferences, type, enabled) {
    assertServicePreferenceType(type);
    if (typeof enabled !== 'boolean') throw new Error('Service enablement must be true or false.');
    const next = normalizeServiceTypePreferences(preferences), disabled = new Set(next.disabledTypes);
    if (enabled) disabled.delete(type); else disabled.add(type);
    return { ...next, disabledTypes: [...disabled] };
}
/** @param {string[]} configuredTypes @param {CListServiceTypePreferences} preferences @returns {string[]} */
function enabledServiceTypes(configuredTypes, preferences) {
    if (!Array.isArray(configuredTypes)) throw new Error('Configured service types must be a list.');
    for (const type of configuredTypes) assertServicePreferenceType(type);
    const disabled = new Set(normalizeServiceTypePreferences(preferences).disabledTypes);
    return [...new Set(configuredTypes)].filter(type => !disabled.has(type));
}

// Private operation lifetimes, separate from portable preferences and UI state.
// Call refresh on every published policy change, including intermediate disables.
function createServiceAccessController({ policy, captureOwner, types }) {
    const tracked = new Map(types.map(type => [type, { enabled: null, generation: 0 }]));
    function refresh() {
        const snapshot = policy();
        for (const [type, state] of tracked) {
            const enabled = snapshot.phase === 'ready' && serviceTypeEnabled(snapshot.preferences, type);
            if (state.enabled !== enabled) { state.enabled = enabled; state.generation++; }
        }
    }
    function capture(type) {
        assertServicePreferenceType(type);
        refresh();
        const state = tracked.get(type), generation = state?.generation;
        const owner = state ? captureOwner() : () => true;
        const current = () => {
            refresh();
            return owner() && (!state || (state.enabled && state.generation === generation));
        };
        return Object.freeze({ current, assert() {
            if (!current()) {
                const error = new Error(type + ' is disabled, unavailable, or this service operation has expired. Reopen it before continuing.');
                error.code = 'ServiceUseExpired';
                error.definite = true;
                throw error;
            }
        } });
    }
    return Object.freeze({ refresh, capture });
}

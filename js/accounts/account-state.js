/// <reference path="../core/clist-types.js" />
// Account data operations. No form controls, messages, or navigation.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.

// One private read cache, valid only for its captured authenticated store/adapter.
let _servicePreferenceRead = 0, _servicePreferenceCache = null;
let _servicePreferenceMutation = null;
function beginServicePreferenceMutation(current) {
    const owner = _servicePreferenceMutation = { current }; ++_servicePreferenceRead;
    return () => { if (_servicePreferenceMutation === owner) _servicePreferenceMutation = null; };
}
function publishServicePreferencePolicy(preferences, current, error = null) {
    if (!current()) return false;
    const value = preferences && normalizeServiceTypePreferences(preferences);
    ++_servicePreferenceRead;
    _servicePreferenceCache = {current,phase:value ? 'ready' : 'failed',preferences:value,error};
    installServiceAccess().refresh(); return true;
}
function installServiceAccess() {
    const C = window.CList;
    return C.serviceAccess ||= createServiceAccessController({
        policy: serviceTypePreferenceSnapshot,
        captureOwner: () => captureServicePreferenceScope({ storeUrl: C.config.flaskSiteUrl,
            token: getSiteSpecificCookie(C.config.flaskSiteUrl, C.keys.ACCESS_TOKEN) }),
        types: servicePreferenceTypes(),
    });
}
installServiceAccess();
function captureServicePreferenceScope(session) {
    const C = window.CList, adapter = C.storage?.kv, epoch = C.state?.authEpoch || 0;
    const { storeUrl, token } = session, keys = C.keys;
    const tokenKey = keys.ACCESS_TOKEN, userKey = keys.USERNAME, preferenceKey = keys.SERVICE_TYPE_PREFERENCES;
    const username = C.state?.username, local = !!C.isLocalMode?.();
    const cookieUser = userKey ? getSiteSpecificCookie(storeUrl, userKey) : null;
    return () => window.CList === C && C.keys === keys && keys.ACCESS_TOKEN === tokenKey
        && keys.USERNAME === userKey && keys.SERVICE_TYPE_PREFERENCES === preferenceKey
        && C.storage?.kv === adapter && C.config?.flaskSiteUrl === storeUrl
        && getSiteSpecificCookie(storeUrl, tokenKey) === token
        && (!userKey || getSiteSpecificCookie(storeUrl, userKey) === cookieUser)
        && (C.state?.authEpoch || 0) === epoch && C.state?.username === username && !!C.isLocalMode?.() === local;
}
/** @returns {CListServicePreferenceReadState} Private decoded read result, never presentation state. */
function serviceTypePreferenceSnapshot() {
    if (!_servicePreferenceCache?.current()) return { phase: 'unknown', preferences: null, error: null };
    return { phase: _servicePreferenceCache.phase,
        preferences: _servicePreferenceCache.preferences ? structuredClone(_servicePreferenceCache.preferences) : null,
        error: _servicePreferenceCache.error };
}
/** @returns {string[]|null} null means preferences unknown/failed: omit all account-tagged defaults. */
function serviceTypeDisabledTypes() {
    const snapshot = serviceTypePreferenceSnapshot();
    return snapshot.phase === 'ready' ? snapshot.preferences.disabledTypes : null;
}
// Management/export retain all records; action pickers show available services.
function availableServiceAccounts(accounts) {
    return accounts.filter(record => {
        const data = parseAccountValue(record);
        return data && (!window.CList.serviceAccess || window.CList.serviceAccess.capture(data.type).current());
    });
}

/** @param {CListAccountRecord[]} records @returns {string[]|null} null means unreadable/unknown. */
function accountRecordTypes(records) {
    if (!Array.isArray(records)) return null;
    const types = new Set();
    for (const record of records) {
        const data = parseAccountValue(record);
        if (!data || typeof data.type !== 'string' || !data.type || data.type === 'bad') return null;
        types.add(data.type);
    }
    return [...types];
}
/** @type {WeakMap<CListAccountRecord[], function():boolean>} */
const _accountRegistryOwners = new WeakMap();
function accountRegistryCurrent() {
    return Array.isArray(window.CList.accounts) && !!_accountRegistryOwners.get(window.CList.accounts)?.();
}

// Captures remain private; reject intervening installs or in-place registry edits.
/** @param {function():boolean} [isCurrent] @returns {function():boolean} */
function captureAccountReconciliation(isCurrent = () => true) {
    const C = window.CList, registry = C.accounts, value = JSON.stringify(registry);
    const snapshot = () => JSON.stringify([C.config?.flaskSiteUrl, C.state?.authEpoch || 0,
        C.state?.username, !!C.isLocalMode?.(),
        typeof getSiteSpecificCookie === 'function' && C.keys?.ACCESS_TOKEN
            ? getSiteSpecificCookie(C.config?.flaskSiteUrl, C.keys.ACCESS_TOKEN) : null]);
    // Compare the adapter by identity rather than serializing transport methods.
    const adapter = C.storage?.kv, source = snapshot();
    return () => isCurrent() && C.storage?.kv === adapter && source === snapshot()
        && C.accounts === registry && JSON.stringify(C.accounts) === value;
}

/**
 * Read/prepare only; caller supplies synchronous installation and visible feedback.
 * @param {function():Promise<CListAccountRecord[]>} read
 * @param {function(CListAccountRecord[]):void} install
 * @param {function():boolean} [isCurrent]
 * @param {{prepareServices?:boolean}} [options] Presentation-only callers already prepare their view.
 * @returns {Promise<boolean>} false means superseded; writes are never retried.
 */
async function reconcileAccountRecords(read, install, isCurrent = () => true, { prepareServices = true } = {}) {
    const current = captureAccountReconciliation(isCurrent);
    let installing = false;
    try {
        // Account panels are mounted synchronously by their caller after construction.
        await Promise.resolve();
        if (!current()) return false;
        const accounts = structuredClone(await read());
        if (!current()) return false;
        if (!Array.isArray(accounts)) throw new Error('The account list could not be read. Please log in again.');
        if (prepareServices && window.CList.startup?.ensureAccountTypes) {
            if (!await window.CList.startup.ensureAccountTypes(accountRecordTypes(accounts), current, { configured: true })) return false;
        } else if (prepareServices && window.CList.startup?.ensureGroups && !await window.CList.startup.ensureGroups(null, current)) return false;
        if (!current()) return false;
        installing = true; install(accounts);
        if (window.CList.accounts === accounts) _accountRegistryOwners.set(accounts, captureAccountReconciliation());
        return true;
    } catch (error) { if (!installing && !current()) return false; throw error; }
}

/** @param {CListAccountSession} session */
function assertAccountSession(session) {
    if (session.isCurrent && !session.isCurrent()) throw new Error('The account operation is no longer current.');
    if (!session.encKey || !session.token) throw new Error('Please log in again before managing accounts.');
    if (session.storeUrl !== window.CList.config.flaskSiteUrl ||
        session.token !== getSiteSpecificCookie(session.storeUrl, window.CList.keys.ACCESS_TOKEN)) {
        throw new Error('The account session changed. Reopen Manage Accounts before continuing.');
    }
}

function isReservedPwsRecord(key) { return key===window.CList.keys.PWS_IDENTITY_KEY || (typeof key==='string'&&key.startsWith('_pws_grant:')); }

/**
 * Catalogue-based account allowlist and normalization, also used by getAccounts().
 * Unreadable records retain their keys so users can identify/remove them.
 * @param {CListAccountSession} session
 * @returns {Promise<CListAccountRecord[]>}
 */
async function loadAccountRecords(session) {
    const access = installServiceAccess();
    session = { ...session };
    assertAccountSession(session);
    const catalogue = window.CList.serviceCatalog;
    if (typeof catalogue?.getAccountType !== 'function') {
        throw new Error('The service catalogue is unavailable. Reload before loading accounts.');
    }
    const current = captureServicePreferenceScope(session), read = ++_servicePreferenceRead;
    try {
        const preferenceKey = window.CList.keys.SERVICE_TYPE_PREFERENCES;
        if (typeof preferenceKey !== 'string' || !preferenceKey) throw new Error('The service preference key is unavailable. Reload before loading accounts.');
        const records = await window.CList.storage.kv.list(); assertAccountSession(session);
        if (!current()) throw new Error('The account store changed while loading preferences.');
        if (!Array.isArray(records)) throw new Error('The account store returned an invalid record list.');
        const preferenceRows = records.filter(record => record.key === preferenceKey);
        if (preferenceRows.length > 1) throw new Error('The account store contains duplicate service preference records.');
        const snapshot = await readServiceTypePreferences({ recordKey: preferenceKey, encKey: session.encKey,
            assert() { assertAccountSession(session); if (!current()) throw new Error('The preference session expired.'); },
            get: async () => preferenceRows[0] ? structuredClone(preferenceRows[0]) : null, decrypt: decryptWithKey });
        const accounts = await Promise.all(records.filter(record => record.key !== preferenceKey && !isReservedPwsRecord(record.key)).map(async record => {
            try {
                const data = JSON.parse(await decryptWithKey(session.encKey, record.value));
                if (!catalogue.getAccountType(data.type)) return null;
                return accountRecordFromData(record.key, data);
            } catch {
                return accountRecordFromData(record.key, {
                    id: 'bad', permissions: 'bad', type: 'bad', title: 'bad', public: false,
                });
            }
        }));
        assertAccountSession(session);
        if (!current()) throw new Error('The preference session expired.');
        if (read === _servicePreferenceRead && !_servicePreferenceMutation?.current()) _servicePreferenceCache = {
            current, phase: 'ready', preferences: snapshot.preferences, error: null };
        access.refresh();
        return accounts.filter(account => account !== null);
    } catch (error) {
        // A cancelled read must not poison a newer owner; failures never become defaults.
        let owned = current();
        try { assertAccountSession(session); } catch { owned = false; }
        if (owned && read === _servicePreferenceRead && !_servicePreferenceMutation?.current()) _servicePreferenceCache = {
            current, phase: 'failed', preferences: null, error: error.message || String(error) };
        access.refresh();
        throw error;
    }
}

/**
 * @param {string} key
 * @param {CListAccountData} data
 * @returns {CListAccountRecord}
 */
function accountRecordFromData(key, data) {
    return { key, value: JSON.stringify({
        ...data, instance: key, id: data.id || '', permissions: data.permissions || '',
        type: data.type || '', title: data.title || '', public: data.public || false,
    }) };
}

/**
 * Hook preparation, encryption, and persistence receive a detached snapshot.
 * A successful return means the write completed; refresh is a separate action.
 * @param {CListAccountSaveRequest} request
 * @param {CListAccountSession} session
 * @returns {Promise<CListAccountSaveRequest>}
 */
async function saveAccount(request, session) {
    assertAccountSession(session);
    const snapshot = structuredClone(request);
    if (!snapshot.key) throw new Error('Please enter an account key.');
    if (isReservedPwsRecord(snapshot.key)) throw new Error('This is a reserved PWS record, not an editable service account.');
    if (!snapshot.data.type || !snapshot.data.title) throw new Error('Please enter an account type and Title.');
    if (window.CList.startup?.ensureGroups) {
        const current = () => { try { assertAccountSession(session); return true; } catch { return false; } };
        const ready = window.CList.startup.ensureAccountTypes
            ? await window.CList.startup.ensureAccountTypes([snapshot.data.type], current)
            : await window.CList.startup.ensureGroups(null, current);
        assertAccountSession(session);
        if (!ready) throw new Error('Account save preparation expired.');
    }
    const prepare = window.CList.accountHooks?.[snapshot.data.type]?.prepareSave;
    if (prepare) snapshot.data = await prepare(snapshot.data);
    assertAccountSession(session);
    const encrypted = await encryptWithKey(session.encKey, JSON.stringify(snapshot.data));
    assertAccountSession(session);
    if (session.put) await session.put(snapshot.key, encrypted);
    else await window.CList.storage.kv.put(snapshot.key, encrypted);
    return snapshot;
}

/**
 * @param {string} key
 * @param {CListAccountSession} session
 * @returns {Promise<void>}
 */
async function deleteAccount(key, session) {
    assertAccountSession(session);
    if (!key) throw new Error('No key specified for deletion.');
    if (isReservedPwsRecord(key)) throw new Error('This is a reserved PWS record, not a removable service account.');
    await window.CList.storage.kv.remove(key);
}

/// <reference path="../core/clist-types.js" />
// Captured encrypted KV operations. Callers own feedback and uncertainty recovery.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
/** @param {CListServicePreferenceDependencies} dependencies @param {string[]} [operations] @returns {CListServicePreferenceDependencies} */
function captureServicePreferenceDependencies(dependencies, operations = ['get', 'decrypt']) {
    const source = { ...dependencies };
    if (typeof source.recordKey !== 'string' || !source.recordKey || !source.encKey
        || !['assert', ...operations].every(name => typeof source[name] === 'function')) {
        throw new Error('Captured service preference storage and encryption are required.');
    }
    source.assert();
    return Object.freeze(source);
}
function servicePreferenceCiphertext(record, recordKey) {
    if (record == null) return null;
    if (!record || typeof record !== 'object' || record.key !== recordKey
        || typeof record.value !== 'string' || !record.value) throw new Error('The service preference record could not be read safely.');
    return record.value;
}
async function readCapturedServiceTypePreferences(source) {
    source.assert();
    const record = await source.get(source.recordKey); source.assert();
    const ciphertext = servicePreferenceCiphertext(record, source.recordKey);
    if (ciphertext === null) return { preferences: createServiceTypePreferences(), ciphertext: null };
    const text = await source.decrypt(source.encKey, ciphertext); source.assert();
    let value;
    try { value = JSON.parse(text); }
    catch { throw new Error('Stored service preferences are unreadable. Review them before changing services.'); }
    return { preferences: normalizeServiceTypePreferences(value), ciphertext };
}
/** @param {CListServicePreferenceDependencies} dependencies @returns {Promise<CListServicePreferenceSnapshot>} */
async function readServiceTypePreferences(dependencies) {
    return readCapturedServiceTypePreferences(captureServicePreferenceDependencies(dependencies));
}
/**
 * Reads latest metadata and changes one flag. Never automatically repeats writes.
 * @param {string} type @param {boolean} enabled
 * @param {CListServicePreferenceDependencies} dependencies
 * @returns {Promise<CListServicePreferenceReceipt>}
 */
async function writeServiceTypePreference(type, enabled, dependencies) {
    const source = captureServicePreferenceDependencies(dependencies, ['get', 'decrypt', 'encrypt', 'add', 'update']);
    // Validate intent before I/O, not only after reading stored preferences.
    setServiceTypeEnabled(createServiceTypePreferences(), type, enabled);
    const before = await readCapturedServiceTypePreferences(source);
    const preferences = setServiceTypeEnabled(before.preferences, type, enabled);
    if (JSON.stringify(preferences) === JSON.stringify(before.preferences)) {
        return { status: 'unchanged', recordKey: source.recordKey, preferences, ciphertext: before.ciphertext };
    }
    const ciphertext = await source.encrypt(source.encKey, JSON.stringify(preferences)); source.assert();
    if (typeof ciphertext !== 'string' || !ciphertext) throw new Error('Service preferences could not be encrypted.');
    const latest = await source.get(source.recordKey); source.assert();
    if (servicePreferenceCiphertext(latest, source.recordKey) !== before.ciphertext) {
        throw Object.assign(new Error('Service preferences changed while saving. Read them again before retrying.'), { code: 'RevisionConflict' });
    }
    const receipt = { status: 'accepted', recordKey: source.recordKey, preferences, ciphertext };
    try {
        if (before.ciphertext === null) await source.add(source.recordKey, ciphertext);
        else await source.update(source.recordKey, ciphertext);
    } catch (cause) {
        const rejected = ['AlreadyExists', 'NotFound', 'NotAuthenticated', 'NotAuthorized', 'InvalidData', 'RevisionConflict'].includes(cause?.code);
        receipt.status = rejected ? 'rejected' : 'uncertain';
        throw Object.assign(new Error('Service preference write ' + (rejected ? 'was rejected.' : 'could not be confirmed. Check the saved preference before retrying.')),
            { cause, code: cause?.code, receipt });
    }
    // Accepted writes remain accepted even when their original UI/session expires.
    return receipt;
}
/** @param {CListServicePreferenceReceipt} receipt @param {CListServicePreferenceDependencies} dependencies @returns {Promise<{confirmed:boolean}>} */
async function checkServiceTypePreferenceWrite(receipt, dependencies) {
    const source = captureServicePreferenceDependencies(dependencies, ['get']);
    if (!receipt || receipt.recordKey !== source.recordKey || typeof receipt.ciphertext !== 'string' || !receipt.ciphertext) {
        throw new Error('A captured service preference write receipt is required.');
    }
    const record = await source.get(source.recordKey); source.assert();
    return { confirmed: servicePreferenceCiphertext(record, source.recordKey) === receipt.ciphertext };
}

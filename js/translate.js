//  translate.js  -  Translates text using Google Translate API
//  Part of CList, the next generation of learning and connecting with your community
//
//  Version version 0.1 created by Stephen Downes on January 27, 2025
//
//  Copyright Stephen Downes 2025
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.
// 


let translationEnabled = false; // Compatibility alias; controller owns the preference.
function getTranslationAccount() {
    if (window.CList.serviceAccess?.capture('AI').current() === false) return null;
    const found = findAccountByPermission('t'); return found ? found.parsedValue.id : null;
}
function translationSource() {
    return JSON.stringify([readerSession(), readerState().requestId, window.CList.state.authEpoch || 0]);
}
const _translationController = createTranslationController({
    read: () => localStorage.getItem(window.CList.keys.TRANSLATION_ENABLED),
    write: value => localStorage.setItem(window.CList.keys.TRANSLATION_ENABLED, value),
    captureUse: () => window.CList.serviceAccess?.capture('AI'),
    key: getTranslationAccount, source: translationSource,
    run: (text, key, assertCurrent) => runPreparedTranslation(text, key, assertCurrent),
    timeout: (work, ms) => withTimeout(work, ms),
    state: value => { translationEnabled = value.enabled; window.CList.state.translation = value; }
}, createTranslationView());
function toggleTranslation() { return _translationController.toggle(); }
function handleTranslation() { return _translationController.handle(); }
async function prepareTranslationImplementation(C, assertCurrent) {
    const assert = () => {
        if (window.CList !== C) throw Object.assign(Error('Translation source expired.'), {stale:true});
        assertCurrent();
    };
    const current = () => { try { assert(); return true; } catch { return false; } };
    assert();
    if (!C.translationImplementation) {
        if (!C.startup?.ensureGroups) throw Error('Translation could not be prepared. Try again.');
        if (!await C.startup.ensureGroups(['translation'], current)) { assert(); throw Error('Translation could not be prepared. Try again.'); }
    }
    assert();
    if (!C.translationImplementation) throw Error('Translation could not be prepared. Try again.');
    return C.translationImplementation;
}
function runPreparedTranslation(text, key, assertCurrent) {
    const C = window.CList;
    const dispatch = ready => ready.run(text, key, {assertCurrent, fetch:(...args)=>fetch(...args)});
    if (C.translationImplementation) return dispatch(C.translationImplementation);
    return prepareTranslationImplementation(C, assertCurrent).then(ready => { assertCurrent(); return dispatch(ready); });
}
async function preparedTranslationStep(text, language, fallback) {
    const C = window.CList, key = getTranslationAccount();
    if (!key) return fallback;
    const dispatch = (ready, assertCurrent) => ready.step(text, language, key, {assertCurrent, fetch:(...args)=>fetch(...args)});
    if (C.translationImplementation) return dispatch(C.translationImplementation);
    const source = JSON.stringify([readerSession(), C.state.authEpoch || 0]), access = C.serviceAccess?.capture('AI');
    const assert = () => {
        if (window.CList !== C || access?.current() === false || getTranslationAccount() !== key || source !== JSON.stringify([readerSession(), C.state.authEpoch || 0])) {
            throw Object.assign(Error('Translation source expired.'), {stale:true});
        }
    };
    const ready = await prepareTranslationImplementation(C, assert);
    assert();return dispatch(ready, assert);
}
async function detectLanguage(text) { return preparedTranslationStep(text, null, 'en'); }
async function translateToEnglish(text, language) { return preparedTranslationStep(text, language, text); }
function processTranslationWithTimeout(text) { return _translationController.run(text, true); }
function processTranslation(text) { return _translationController.run(text); }

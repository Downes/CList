/// <reference path="../core/clist-types.js" />
// Settings controller. Credentials, promises and receipts stay private.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
function createServicePreferencesController(deps) {
    const types = servicePreferenceTypes();
    let panel = null, generation = 0, pending = null, recovery = null, lastSource = null;
    let phase = 'ready', message = '';
    const visible = () => !!panel?.current();
    const owned = id => visible() && generation === id;
    function render() {
        if (!visible()) return;
        const snapshot = deps.snapshot(), valid = snapshot.phase === 'ready';
        const result = {phase, busy:!!pending, message,
            types:types.map(type=>({type,enabled:valid ? serviceTypeEnabled(snapshot.preferences,type) : null})),
            action:recovery ? (recovery.receipt.status === 'uncertain' ? 'check' : 'refresh') : (!valid || phase === 'failed' ? 'read' : null),
            locked:!!pending || !!recovery || !valid || phase === 'failed'};
        deps.state?.(structuredClone(result)); panel.render(result);
    }
    function clearExpired() {
        if (recovery && !recovery.source.current()) { recovery.release(); recovery = null; phase = 'ready'; message = ''; }
    }
    async function refreshAccepted(record) {
        if (!record.source.current()) return;
        phase = 'refreshing'; render();
        try {
            await deps.refresh(record.source);
            if (!record.source.current()) return;
            recovery = null; phase = 'ready'; message = 'Service preference saved.';
        } catch (error) {
            deps.log(error);
            if (record.source.current()) { recovery = record; phase = 'refresh-failed'; message = 'Preference saved, but choices could not be updated. ' + error.message; }
        }
    }
    function start(kind, type) {
        clearExpired();
        if (pending) return pending;
        if (!visible() || !deps.logged()) return Promise.resolve(false);
        if (kind === 'toggle' && (recovery || phase === 'failed' || !types.includes(type))) return Promise.resolve(false);
        if (recovery && kind !== (recovery.receipt.status === 'uncertain' ? 'check' : 'refresh')) return Promise.resolve(false);
        const snapshot = deps.snapshot();
        if (kind === 'toggle' && snapshot.phase !== 'ready') return Promise.resolve(false);
        const enabled = kind === 'toggle' && !serviceTypeEnabled(snapshot.preferences,type);
        const id = generation;
        let source, release, readAdopted = false, writing = false;
        try { source = recovery?.source || deps.capture(); release = recovery?.release || source.begin(); }
        catch (error) { deps.log(error); phase = 'failed'; message = error.message; render(); return Promise.resolve(false); }
        lastSource = source;
        const assert = () => { if (!owned(id) || !source.current()) throw new Error('This Services panel or account session expired. Reopen Options to continue.'); };
        phase = kind === 'toggle' ? 'saving' : kind === 'check' ? 'checking' : kind === 'refresh' ? 'refreshing' : 'reading';
        message = kind === 'toggle' ? 'Saving service preference...' : 'Reading saved service preferences...';
        pending = Promise.resolve().then(async () => {
            assert();
            if (kind === 'refresh') { await refreshAccepted(recovery); return true; }
            const storage = await source.prepare(assert); assert();
            if (kind === 'check') {
                const record = recovery;
                const result = await checkServiceTypePreferenceWrite(record.receipt,storage); assert();
                if (!result.confirmed) { phase = 'uncertain'; message = 'The saved change is still unconfirmed. No write was repeated. Check again after reviewing the account store.'; return false; }
                record.receipt.status = 'accepted';
                deps.adopt(record.receipt.preferences,source); record.release();
                await refreshAccepted(record); return true;
            }
            if (kind === 'read') {
                const result = await readServiceTypePreferences(storage); assert();
                deps.adopt(result.preferences,source); readAdopted = true; phase = 'ready'; message = 'Saved service preferences read.';
                await deps.refresh(source); return true;
            }
            if (enabled) { await deps.prepareType(type,assert); assert(); }
            writing = true;
            const receipt = await writeServiceTypePreference(type,enabled,storage);
            // The response may arrive after navigation. Apply to its surviving
            // authenticated scope, without repeating an accepted write.
            if (!source.current()) return receipt;
            recovery = {source,receipt,release};
            deps.adopt(receipt.preferences,source); release();
            await refreshAccepted(recovery); return receipt;
        }).catch(error => {
            deps.log(error);
            if (!source.current()) return false;
            if (kind === 'read' && !readAdopted && owned(id)) deps.invalidate(error.message,source);
            if (writing && error.receipt?.status !== 'uncertain' && owned(id)) deps.invalidate(error.message,source);
            if (error.receipt?.status === 'uncertain') {
                recovery = {source,receipt:error.receipt,release};
                deps.invalidate(error.message,source); phase = 'uncertain'; message = error.message;
            } else if (recovery?.receipt.status === 'uncertain') {
                phase = 'uncertain'; message = 'Could not check the saved change. ' + error.message;
            } else if (!owned(id)) { phase = 'ready'; message = ''; }
            else { phase = 'failed'; message = error.message; }
            return false;
        }).finally(() => {
            if (!recovery || recovery.release !== release || recovery.receipt.status !== 'uncertain') release();
            if (!source.current() && (!recovery || !recovery.source.current())) { phase = 'ready'; message = ''; }
            pending = null; clearExpired(); render();
        });
        render(); return pending;
    }
    return {
        attach(view) {
            generation++; panel = view; clearExpired();
            if (!pending && lastSource && !lastSource.current()) { phase = 'ready'; message = ''; }
            const id = generation;
            view.bind({toggle:type=>owned(id) && start('toggle',type),recover:()=>owned(id) && start(
                recovery ? (recovery.receipt.status === 'uncertain' ? 'check' : 'refresh') : 'read')});
            if (!deps.logged()) { phase = 'failed'; message = 'Log in to manage services.'; }
            render();
        },
    };
}

function captureServiceSettingsScope() {
    const C = window.CList, storeUrl = C.config.flaskSiteUrl;
    const scope = captureServicePreferenceScope({storeUrl,token:getSiteSpecificCookie(storeUrl,C.keys.ACCESS_TOKEN)});
    const local = C.kvStoreLocal, remote = C.kvStoreRemote;
    return () => scope() && C.kvStoreLocal === local && C.kvStoreRemote === remote;
}
function captureServiceSettingsSource() {
    const C = window.CList, storeUrl = C.config.flaskSiteUrl;
    const current = captureServiceSettingsScope();
    const kv = C.storage.kv, get = kv.get.bind(kv), add = kv.add.bind(kv), update = kv.update.bind(kv);
    const recordKey = C.keys.SERVICE_TYPE_PREFERENCES, key = getEncKey, encrypt = encryptWithKey, decrypt = decryptWithKey;
    return {current,begin:()=>beginServicePreferenceMutation(current),async prepare(assert) {
        assert(); const encKey = await key(storeUrl); assert();
        return {recordKey,encKey,assert,get,add,update,encrypt,decrypt};
    }};
}

let _servicePreferencesController = null, _servicePreferencesControllerScope = null;
function createServicePreferencesPanel(parentCurrent) {
    const scope = captureServiceSettingsScope();
    const view = createServicePreferencesView(()=>scope() && parentCurrent());
    if (!_servicePreferencesController || !_servicePreferencesControllerScope?.()) {
        _servicePreferencesControllerScope = scope;
        _servicePreferencesController = createServicePreferencesController({
            logged:()=>!!window.CList.state.username && window.CList.state.username !== 'none',
            snapshot:serviceTypePreferenceSnapshot,capture:captureServiceSettingsSource,
            adopt:(preferences,source)=>publishServicePreferencePolicy(preferences,source.current),
            invalidate:(message,source)=>publishServicePreferencePolicy(null,source.current,message),
            async prepareType(type,assert) {
                const configured = (window.CList.accounts || []).some(record=>parseAccountValue(record)?.type===type);
                if (configured && window.CList.startup?.ensureAccountTypes) {
                    const ready = await window.CList.startup.ensureAccountTypes([type],()=>{try {assert();return true;} catch {return false;}});
                    assert(); if (!ready) throw new Error('Service code is not ready. Retry from Options.');
                }
            },
            async refresh(source) {
                if (!source.current()) return;
                if (window.CList.startup?.ensureGroups && !await window.CList.startup.ensureGroups(null,source.current)) return;
                if (!source.current()) return;
                // Existing controllers own choice rendering and selected-reader expiry.
                populateReadAccountList(window.CList.accounts); populatePostOptions(window.CList.accounts);
                if (typeof refreshAnnotationServiceAvailability === 'function') await refreshAnnotationServiceAvailability();
                if (typeof refreshCalendarServiceAvailability === 'function') refreshCalendarServiceAvailability();
                if (window.CList.ui.editorSwitch?.canRefreshChoices?.()) await populateEditorList();
                if (window.CList.ui.saving?.isOpen?.() && window.CList.state.saving?.phase === 'ready' && !window.CList.state.saving.busy) populateSaveOptions();
                if (window.CList.ui.editorControls?.isOpen?.() && window.CList.state.editorControls?.phase === 'sources') populateLoadOptions();
            },
            state:value=>{window.CList.state.servicePreferences=value;},
            log:error=>console.error('[Services]',error),
        });
    }
    const controller = _servicePreferencesController;
    // The Options root is attached by its caller after construction.
    Promise.resolve().then(()=>{if(view.current())controller.attach(view);})
        .catch(error=>{console.error('[Services]',error);if(view.current())view.failure(error);});
    return view.element;
}

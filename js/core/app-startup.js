// Local layout and shell paint precede asynchronous session/account restoration.
function createAppStartup(deps) {
    const callbacks = [];
    let loader = null;
    let phase = 'shell', running = null, started = false, featuresResolved = false;
    let resolveFeatures, resolveIdentity, resolveFoundation, resolveDiscovery, resolveAccountView, resolveReady, resolveLoader, session;
    const features = new Promise(resolve => { resolveFeatures = resolve; });
    const identity = new Promise(resolve => { resolveIdentity = resolve; });
    const foundation = new Promise(resolve => { resolveFoundation = resolve; });
    const discovery = new Promise(resolve => { resolveDiscovery = resolve; });
    const accountView = new Promise(resolve => { resolveAccountView = resolve; });
    const ready = new Promise(resolve => { resolveReady = resolve; });
    const loaderReady = new Promise(resolve => { resolveLoader = resolve; });
    let actionGeneration = 0;
    let discoveredTypes = null, discoveredDisabled = [], discoverySettled = false;
    let deliveryPhase = 'loading-features', lastFailure = null, notifyFailure;
    let backgroundActive = false;
    let earlyGuestPrepared = false, basicMarked = false, guestDeferred = false, runtimeRequested = false;
    const basicReady = () => {
        if (basicMarked) return;
        basicMarked=true;deps.mark('basicReady');deps.backgroundStarting?.();
    };
    let failureSignal = new Promise(resolve => { notifyFailure = resolve; });
    /** @param {CListAppStartupState["phase"]} next */
    const state = (next, error = null) => { phase = next; deps.state({phase, loaded: loader?.loadedCount() || 0, total: loader?.total || 0, error}); };
    const invoke = callback => {
        try { Promise.resolve(callback()).catch(deps.callbackError); }
        catch (error) { deps.callbackError(error); }
    };
    async function loadFeatures() {
        if (phase === 'ready') return true;
        if (running) return running;
        running = (async () => {
            if (lastFailure) failureSignal = new Promise(resolve => { notifyFailure = resolve; });
            lastFailure = null;
            state('loading-features');
            try {
                await deps.stylesReady?.('shell');
                loader ||= createFeatureLoader(deps.groups || deps.scripts, {
                    loadScript: deps.loadScript,
                    preloadScript: deps.preloadScript,
                    backgroundYield: deps.backgroundYield,
                    async onLoaded(url, count) {
                        state(guestDeferred ? 'guest-ready' : phase === 'ready' ? 'ready' : deliveryPhase);
                        if (count % 8 === 0) await deps.yield();
                    }
                });
                resolveLoader();
                const earlyGuestGroups = deps.earlyGuestGroups?.() || [];
                if (!earlyGuestPrepared && earlyGuestGroups.length) {
                    await loader.loadGroups(earlyGuestGroups);
                    earlyGuestPrepared=true;deps.guestReady?.();
                    if (deps.backgroundYield) {
                        backgroundActive=true;deliveryPhase='loading-background';state(deliveryPhase);
                        basicReady();
                        // Shell paint already preceded session work. Only yield again
                        // when there is real background preparation to begin.
                        if (runtimeRequested || !deps.deferGuestRuntime?.()) await deps.paint();
                    }
                }
                // A confirmed idle guest needs no feature payload. Keep real runtime
                // barriers pending; existing tool/credential paths can resume this loader.
                if (!runtimeRequested && deps.deferGuestRuntime?.()) {
                    if (deps.settleSession) await deps.settleSession(); else await session;
                    if (!runtimeRequested && deps.deferGuestRuntime()) {
                        guestDeferred=true;deps.unlock();state('guest-ready');
                        deps.mark('guestIdleReady');deps.complete();return true;
                    }
                }
                if (loader.foundationCount) {
                    deliveryPhase = earlyGuestPrepared ? 'loading-background' : 'loading-foundation'; state(deliveryPhase);
                    await loader.loadFoundation({ background: earlyGuestPrepared && !!deps.backgroundYield });
                    resolveFoundation();
                    state(earlyGuestPrepared ? 'loading-background' : 'discovering-accounts');
                    // Settled means success, guest, failure or cancellation, not an accepted current snapshot.
                    await discovery;
                }
                deliveryPhase = earlyGuestPrepared ? 'loading-background' : 'loading-features';
                state('loading-features');
                // Guest authentication is the foreground task, ahead of unrelated tools.
                const guestGroups = earlyGuestPrepared ? [] : deps.guestGroups?.() || [];
                if (guestGroups.length) {
                    await loader.loadGroups(guestGroups);
                    deps.guestReady?.();
                }
                const signedInGroups = deps.signedInGroups?.() || [];
                if (signedInGroups.length) {
                    await deps.stylesReady?.('accounts');
                    await loader.loadGroups(signedInGroups);
                    // Saved-account presentation does not require service implementations.
                    // Explicit account actions retain ensureAccountTypes; background loading follows.
                    resolveAccountView();
                    // Reconciliation can now use the same loader without waiting for
                    // unrelated tools. Await current restoration before exposing controls.
                    state('loading-accounts');
                    if (deps.settleSession) await deps.settleSession();
                    else await session;
                    deps.accountsReady?.();
                    state('loading-features');
                }
                backgroundActive = !!deps.backgroundYield;
                if (backgroundActive) {
                    deliveryPhase = 'loading-background';state(deliveryPhase);basicReady();
                    await deps.paint();
                }
                await deps.stylesReady?.('tools');
                await loader.loadAccountTypes(discoveredTypes, deps.disabledTypes ? deps.disabledTypes() : discoveredDisabled, { background: backgroundActive });
                resolveAccountView();
                resolveFoundation(); // Legacy/standalone manifests have no early foundation phase.
                if (!featuresResolved) { featuresResolved = true; resolveFeatures(); }
                state('loading-accounts');
                // A superseded request may never return; only the latest restore gates the UI.
                if (deps.settleSession) await deps.settleSession();
                else await session;
                deps.unlock();
                state('ready'); deps.mark('featuresReady');
                for (const callback of callbacks.splice(0)) invoke(callback);
                deps.complete();
                resolveReady();
                return true;
            } catch (error) {
                lastFailure = error; notifyFailure(error);
                state('failed', error.message);
                deps.failure(error, error.reloadRequired ? null : () => loadFeatures());
                return false;
            } finally { running = null; }
        })();
        return running;
    }
    async function promoteRuntime() {
        runtimeRequested=true;
        if (guestDeferred) {
            guestDeferred=false;
            if (running) await running;
            if (!await loadFeatures()) throw lastFailure || new Error('Application tools could not be prepared.');
            return;
        }
        if (!backgroundActive || featuresResolved) return;
        await deps.stylesReady?.('tools');
        // Existing entry points share a full-runtime barrier. Promote that actual
        // prerequisite rather than executing legacy callbacks against partial globals.
        await loader.loadAccountTypes(deps.accountTypes ? deps.accountTypes() : discoveredTypes,
            deps.disabledTypes ? deps.disabledTypes() : discoveredDisabled);
    }
    async function prepareExplicitGroups(ids, isCurrent) {
        if(!Array.isArray(ids))throw new Error('Partial readiness requires explicit feature groups.');
        if(!loader){const error=await Promise.race([loaderReady.then(()=>null),failureSignal]);if(error)throw error;}
        if(!isCurrent())return false;
        await deps.stylesReady?.('tools');if(!isCurrent())return false;
        await loader.loadGroups(ids);return isCurrent();
    }
    const requestedBarrier = barrier => {
        runtimeRequested=true;
        // Do not await full promotion before releasing foundation/account barriers:
        // session restoration itself may be what the full runtime is waiting for.
        if (guestDeferred) promoteRuntime().catch(deps.callbackError);
        return barrier;
    };
    return {
        /** @type {CListEnsureAuthReady} */
        async ensureAuthReady(stage, isCurrent = () => true) {
            if (!['credentials','setup'].includes(stage)) throw new Error('Unknown authentication preparation stage.');
            if (!isCurrent()) return false;
            if (!loader) {
                const error=await Promise.race([loaderReady.then(()=>null),failureSignal]);
                if (error) throw error;
            }
            if (!isCurrent()) return false;
            if (stage === 'setup') {
                if (lastFailure) throw lastFailure;
                await promoteRuntime();
                const error=await Promise.race([ready.then(()=>null),failureSignal]);
                if (error) throw error;
            }
            if (!isCurrent()) return false;
            await loader.loadGroups([stage === 'credentials' ? 'auth-credentials' : 'auth-post-login']);
            return isCurrent();
        },
        cancelPendingAction() { actionGeneration++; },
        // Explicit groups are for audited partial-runtime entry points only.
        // null retains the full-runtime barrier used by legacy tool actions.
        async runAction(action, isCurrent = () => true, { groups = null } = {}) {
            const generation=++actionGeneration;
            const owned=()=>generation===actionGeneration&&isCurrent();
            if (!owned()) return false;
            try {
                if (lastFailure) throw lastFailure;
                if (groups !== null) {
                    if(!await prepareExplicitGroups(groups,owned))return false;
                } else {
                    await promoteRuntime();
                    const error=await Promise.race([ready.then(()=>null),failureSignal]);
                    if(error)throw error;
                }
                if (!owned()) return false;
                await action();return true;
            } catch(error) {
                if (owned()) (deps.actionFailure || deps.callbackError)(error);
                return false;
            }
        },
        // null follows common/configured roots, excluding independent demand-only roots.
        // Explicit IDs use the same loader and include their full dependency closure.
        /** @type {CListEnsureFeatureGroups} */
        async ensureGroups(ids = null, isCurrent = () => true, { partial = false } = {}) {
            if (!isCurrent()) return false;
            if (lastFailure) throw lastFailure;
            if(partial)return prepareExplicitGroups(ids,isCurrent);
            await promoteRuntime();
            if (!isCurrent()) return false;
            const failed = await Promise.race([features.then(() => null), failureSignal]);
            if (!isCurrent()) return false;
            if (failed) throw failed;
            await (ids === null ? loader.loadAccountTypes(deps.accountTypes ? deps.accountTypes() : discoveredTypes, deps.disabledTypes ? deps.disabledTypes() : discoveredDisabled) : loader.loadGroups(ids));
            return isCurrent();
        },
        /** @type {CListEnsureAccountTypes} */
        async ensureAccountTypes(types, isCurrent = () => true, { configured = false } = {}) {
            types = Array.isArray(types) ? [...types] : types;
            if (!isCurrent()) return false;
            if (lastFailure) throw lastFailure;
            if (!configured) await promoteRuntime();
            if (!isCurrent()) return false;
            const failed = await Promise.race([(configured ? Promise.race([features, accountView]) : features).then(() => null), failureSignal]);
            if (!isCurrent()) return false;
            if (failed) throw failed;
            await loader.loadAccountTypes(types, configured ? (deps.disabledTypes ? deps.disabledTypes() : discoveredDisabled) : [], { servicesOnly: configured && !featuresResolved });
            return isCurrent();
        },
        phase: () => phase,
        whenFeaturesReady: () => requestedBarrier(features),
        whenFoundationReady: () => requestedBarrier(foundation),
        whenAccountViewReady: () => requestedBarrier(accountView),
        accountDiscoverySettled(types = null, disabledTypes = []) {
            if (!discoverySettled) { discoverySettled = true; discoveredTypes = types === null ? null : [...types]; discoveredDisabled = disabledTypes === null ? null : [...disabledTypes]; resolveDiscovery(); }
        },
        sessionKnown: () => resolveIdentity(),
        afterFeatures(callback) { if (phase === 'ready') invoke(callback); else callbacks.push(callback); },
        retry: loadFeatures,
        async start() {
            if (started) return false;
            started = true; deps.lock();
            try {
                deps.restoreLayout();
                state('shell-ready'); deps.mark('shellReady');
                // Managed core delivery already offered the unchanged guest shell a
                // paint before downloads. Standalone/signed-in paths keep this wait.
                if (!deps.shellPaintAlreadyOffered?.()) await deps.paint();
                session = Promise.resolve(deps.restoreSession());
                // Identity/key validation runs beside foundation loading, never before
                // shell paint. Account discovery and final readiness still await it.
                session.catch(error => { resolveIdentity(); resolveDiscovery(); deps.callbackError(error); });
                return await loadFeatures();
            } catch (error) { lastFailure = error; notifyFailure(error); state('failed', error.message); deps.failure(error, null); return false; }
        }
    };
}

// Reuse the core paint gate so throttled/off-screen frames cannot hold session work.
function startupPaintOpportunity(deps = {
    requestFrame: typeof requestAnimationFrame === 'function' ? callback=>requestAnimationFrame(callback) : null,
    cancelFrame: typeof cancelAnimationFrame === 'function' ? id=>cancelAnimationFrame(id) : null,
    setTimer: (callback,ms)=>setTimeout(callback,ms), clearTimer:id=>clearTimeout(id)
}) {
    if(typeof waitForCorePaintOpportunity==='function')return waitForCorePaintOpportunity(deps);
    // Standalone legacy hosts without the core gate still yield to the browser.
    return new Promise(resolve=>{
        if(deps.requestFrame)deps.requestFrame(()=>deps.requestFrame(resolve));
        else deps.setTimer(resolve,0);
    });
}

// Explicit script ordering preserves the existing plain-script registries.
let _startupPreloadUnavailable=false;
function preloadStartupScript(url, { priority = 'high' } = {}) {
    if(_startupPreloadUnavailable||window.location?.protocol==='file:')return null;
    let link;
    try{
        link=document.createElement('link');
        if(!link.relList?.supports?.('preload'))return null;
        link.rel='preload';link.as='script';link.href=url;
        // Same classic-script request mode as loadStartupScript; no crossorigin override.
        link.fetchPriority=priority === 'low' ? 'low' : 'high';link.dataset.startupScriptPreload='true';
        document.head.appendChild(link);
        return()=>link.remove();
    }catch(error){
        link?.remove();
        _startupPreloadUnavailable=true;
        console.error('Script lookahead unavailable:',error);
        if(typeof showStatusMessage==='function')showStatusMessage('Script lookahead is unavailable; normal loading will continue.');
        else{const status=document.getElementById('startup-tools-status');if(status)status.textContent='Script lookahead is unavailable; normal loading will continue.';}
        return null;
    }
}

// Successful sheets stay installed; explicit startup Retry repeats only failed downloads.
function createStartupStyleLoader(urls, load) {
    const pending = new Map();
    return (selected = urls) => Promise.all(urls.filter(url => selected.includes(url)).map(url => {
        if (!pending.has(url)) pending.set(url, Promise.resolve().then(() => load(url)).catch(error => {
            pending.delete(url); throw error;
        }));
        return pending.get(url);
    }));
}

function loadStartupStyle(url) {
    return new Promise((resolve, reject) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet'; link.href = url;
        let done = false;
        const finish = error => {
            if (done) return; done = true;
            clearTimeout(timer); link.onload = link.onerror = null;
            if (error) { link.remove(); reject(error); } else resolve();
        };
        const failure = () => finish(new Error('Interface styles could not load. Check your connection and retry.'));
        const timer = setTimeout(failure, 30000);
        link.onload = () => finish(); link.onerror = failure;
        try { document.head.appendChild(link); } catch (error) { finish(error); }
    });
}

function yieldStartupBackground() {
    if (typeof window.scheduler?.postTask === 'function') return window.scheduler.postTask(() => undefined, {priority:'background'});
    return new Promise(resolve => {
        if (typeof requestIdleCallback === 'function') requestIdleCallback(() => resolve(), {timeout:200});
        else setTimeout(resolve,16);
    });
}

function installAppStartup() {
    const manifest = document.getElementById('app-feature-scripts');
    if (!manifest) return; // Standalone test pages retain their own initialization.
    const disabled = new Map();
    const releaseControl=(control,value)=>{
        control.disabled=value;control.removeAttribute?.('data-startup-disabled');disabled.delete(control);
    };
    const status = document.getElementById('startup-tools-status');
    const mark = name => {
        if(name==='guestAuthReady' && window.CList.ui?.authShellGuestReady)return;
        performance.mark?.('clist:' + name);
    };
    let styles, styleUrls, guestUiPrepared=false;
    const startup = createAppStartup({
        stylesReady(stage = 'tools') {
            if (!styles) {
                const source = document.getElementById('app-feature-styles');
                let urls;
                try { urls = source ? JSON.parse(source.textContent) : []; }
                catch { throw featurePlanError('The stylesheet manifest could not be read. Reload to try again.'); }
                if (!Array.isArray(urls) || urls.some(url => typeof url !== 'string' || !/^css\/[\w-]+\.css\?v=[\w.-]+$/.test(url))) {
                    throw featurePlanError('The stylesheet manifest is invalid. Reload to try again.');
                }
                styleUrls = [...new Set(urls)];
                styles = createStartupStyleLoader(styleUrls, loadStartupStyle);
            }
            return styles(stage === 'shell' ? [] : stage === 'accounts'
                ? styleUrls.filter(url => /^css\/(interface|kvlist|material-icons)\.css\?/.test(url)) : styleUrls);
        },
        // Parse after the shell paints, inside the controller's visible failure path.
        get groups() {
            try { return JSON.parse(manifest.textContent); }
            catch { throw featurePlanError('The feature group manifest could not be read. Reload to try again.'); }
        },
        accountTypes: () => typeof accountRecordTypes === 'function' ? accountRecordTypes(window.CList.accounts) : window.CList.accounts.length ? null : [],
        disabledTypes: () => typeof serviceTypeDisabledTypes === 'function' ? serviceTypeDisabledTypes() : null,
        earlyGuestGroups: () => hasValidSession() ? [] : ['auth-form'],
        deferGuestRuntime: () => window.CList.state.sessionLifecycle?.phase === 'guest' && !hasValidSession()
            && !window.location?.search && !window.location?.hash,
        guestReady() {
            if (hasValidSession()) return;
            for (const id of ['loginButton','registerButton']) {
                const control=document.getElementById(id);
                if (!control) continue;
                if (disabled.has(control)) { releaseControl(control,disabled.get(control)); }
            }
            mark('guestAuthReady');
        },
        signedInGroups: () => hasValidSession() ? ['account-management'] : [],
        accountsReady() {
            if (!hasValidSession() || window.CList.state.sessionLifecycle?.phase !== 'ready') return;
            for (const id of ['accountButton']) {
                const control=document.getElementById(id);
                if (control && disabled.has(control)) { releaseControl(control,disabled.get(control)); }
            }
            mark('accountControlsReady');
        },
        backgroundStarting() {
            for (const id of ['openLeftButton','openFindButton','accountButton','meButton','openChatButton','chatButton','load-button','save-button','post-button','editor-indicator']) {
                const control=document.getElementById(id);
                if (control && disabled.has(control)) { releaseControl(control,disabled.get(control)); }
            }
        },
        loadScript: loadStartupScript, preloadScript: preloadStartupScript, mark,
        state(value) {
            window.CList.state.appStartup = value;
            if (!status) return;
            status.style.display = ['ready','guest-ready'].includes(value.phase) ? 'none' : '';
            status.textContent = ['ready','guest-ready'].includes(value.phase) ? '' : value.phase === 'failed' ? 'Tools could not load.' :
                value.phase === 'loading-background' ? 'Preparing other tools…' : ['loading-accounts','discovering-accounts'].includes(value.phase) ? 'Loading accounts…' : 'Loading tools…';
        },
        lock() {
            for (const control of document.querySelectorAll('#main-container button, #main-container input, #main-container select, #main-container textarea')) {
                if ((window.CList.ui?.authShellGuestReady && ['loginButton','registerButton'].includes(control.id)) || control.id === 'logoutButton' || control.id === 'snapLeftBtn' || control.id === 'snapRightBtn' || control.getAttribute('onclick') === 'toggleLeftPane();') continue;
                disabled.set(control, control.hasAttribute?.('data-startup-disabled') ? false : control.disabled);
                control.disabled = true;
            }
        },
        unlock() { for (const [control, value] of disabled) if (control.isConnected) releaseControl(control,value); disabled.clear(); },
        shellPaintAlreadyOffered: () => !!window.CList.ui?.coreBootstrap?.hasPaintOpportunity?.()
            && !hasValidSession() && !window.location?.search && !window.location?.hash,
        restoreSession: () => initializeSessionControls(),
        settleSession: () => sessionLifecycle().whenRestored(),
        restoreLayout: () => paneController().restore(),
        paint: () => startupPaintOpportunity(),
        yield: () => new Promise(resolve => setTimeout(resolve, 0)),
        backgroundYield: yieldStartupBackground,
        callbackError(error) { console.error('Startup initialization failed:', error); showErrorModal(error.message || String(error), {title: 'Initialization failed'}); },
        actionFailure(error) { console.error('Could not open tool:', error); showErrorModal(error.message || String(error), {title:'Could not open tool'}); },
        failure(error, retry) {
            console.error('Application startup failed:', error);
            if (typeof buildDialogModal !== 'function') { if (status) status.textContent = 'Startup failed. Reload to try again.'; return; }
            buildDialogModal('Tools could not load', error.message, [
                ...(retry ? [{label: 'Retry', onClick(close) { close(); void retry(); }}] : []),
                {label: 'Reload', onClick() { window.location.reload(); }}
            ]);
        },
        complete() {
            // Use the latest owned registry; never replay the startup account snapshot.
            if(isRegistered() && typeof accountRegistryCurrent==='function' && accountRegistryCurrent()){
                window.CList.ui.sessionLifecycle.refreshAccountControls(window.CList.accounts);
            }
            // Guest feeds depend on the now-complete reader/collection registries.
            if (!isRegistered() && !guestUiPrepared) {setLoggedOutUI();guestUiPrepared=true;}
        }
    });
    window.CList.startup = startup;
    if (window.CList.ui?.coreBootstrap) return; // The staged core loader starts only after interface.js binds.
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { void startup.start(); }, {once:true});
    else queueMicrotask(() => { void startup.start(); });
}
installAppStartup();

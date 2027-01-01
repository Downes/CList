/// <reference path="../core/clist-types.js" />
// Account panel controller and navigation. Forms and persistence have separate boundaries.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.

// Used by kvstore.js's single popstate listener; never attach one per panel.
let _accountsPanelCtx = null;

/** @param {CListAccountPanelOptions} [options] */
function kvstoreAccountsPanel(options = {}) {
    const div = document.createElement('div');
    div.className = 'kvcontainer';
    div.innerHTML = `
        <div id="kvList"></div>
        <div id="add-flow" style="display:none;"></div>
        <div id="sharedForm" style="display:none">
            <form id="addKvForm">
                <div id="form-fields"></div>
                <div class="kv-action-buttons">
                    <button type="button" id="submitBtn" class="btn-small kv-action-btn kv-save-btn">Save</button>
                    <button type="button" id="deleteBtn" class="btn-small kv-action-btn kv-delete-btn" style="display:none">Delete</button>
                    <button type="button" id="cancelBtn" class="btn-small kv-action-btn kv-cancel-btn">Cancel</button>
                </div>
            </form>
        </div>
        <div id="add-account-header"><button class="btn-small" id="add-account-btn">+ Add New Account</button></div>`;
    if (options.formOnly) { div.querySelector('#kvList').style.display = 'none'; div.querySelector('#add-account-header').style.display = 'none'; }
    let modalView = null;
    const storeUrl = window.CList.config.flaskSiteUrl;
    const token = getSiteSpecificCookie(storeUrl, window.CList.keys.ACCESS_TOKEN);
    const sourceUser = window.CList.state.username, sourceEpoch = window.CList.state.authEpoch || 0;
    const sourceLocal = !!window.CList.isLocalMode?.();
    const panelCurrent = () => (!modalView || modalView.current()) && div.isConnected !== false && storeUrl === window.CList.config.flaskSiteUrl
        && token === getSiteSpecificCookie(storeUrl, window.CList.keys.ACCESS_TOKEN)
        && sourceUser === window.CList.state.username && sourceEpoch === (window.CList.state.authEpoch || 0)
        && sourceLocal === !!window.CList.isLocalMode?.() && (!options.isCurrent || options.isCurrent());
    let accounts = [];
    let busy = false, actionGeneration = 0, pickerShown = 0;
    const accountFlows = Object.create(null);
    const formElement = div.querySelector('#sharedForm');
    modalView = createAccountModalView(div, async () => { if (await tryCloseForm() && options.onCancel) await options.onCancel(); });
    const form = createAccountForm(div, { close: closeForm, getAccountFlow,
        updateAccount: (key, data) => {
            const record = accounts.find(account => account.key === key);
            if (record) record.value = accountRecordFromData(key, data).value;
        },
    });

    async function session() {
        const result = { storeUrl, token, encKey: await getEncKey(storeUrl) };
        assertAccountSession(result);
        return result;
    }

    function captureAction() {
        const generation = ++actionGeneration, epoch = window.CList.state.authEpoch || 0;
        const username = window.CList.state.username;
        const draft = () => formElement.style.display !== 'none' ? JSON.stringify(form.read(false)) : null;
        const capturedDraft = draft();
        return () => generation === actionGeneration && panelCurrent()
            && window.CList.config.flaskSiteUrl === storeUrl
            && getSiteSpecificCookie(storeUrl, window.CList.keys.ACCESS_TOKEN) === token
            && (window.CList.state.authEpoch || 0) === epoch
            && window.CList.state.username === username && draft() === capturedDraft;
    }

    async function prepareAction(current, title, type) {
        try {
            if (window.CList.startup?.ensureAccountTypes) {
                if (!await window.CList.startup.ensureAccountTypes([type], current)) return false;
            } else if (window.CList.startup?.ensureGroups && !await window.CList.startup.ensureGroups(null, current)) return false;
            return current();
        } catch (error) {
            if (current()) { console.error(title, error); showErrorModal(error.message, { title }); }
            return false;
        }
    }

    function getAccountFlow(type) {
        if (accountFlows[type]) return accountFlows[type];
        const factory = window.CList.accountFlows?.[type];
        if (!factory) return null;
        return accountFlows[type] = factory({
            container: div.querySelector('#add-flow'), back: showTypePicker, finish: cancelAdd,
            getAccounts: () => accounts,
            reloadAccounts: async () => {
                let result;
                const accepted = await reconcileAccountRecords(() => session().then(loadAccountRecords),
                    loaded => { accounts = result = loaded; }, panelCurrent, { prepareServices: false });
                if (!accepted) throw new Error('Account refresh was superseded. Reopen the account list to refresh.');
                return result;
            },
            refreshList: refreshList,
        });
    }

    function publishAccounts() {
        window.CList.accounts = accounts;
        if(window.CList.ui?.sessionLifecycle?.refreshAccountControls){
            window.CList.ui.sessionLifecycle.refreshAccountControls(accounts);
        }else{
            populatePostOptions(accounts);populateReadAccountList(accounts);updateUIVisibility();
        }
    }

    function renderAccounts() {
        const list = div.querySelector('#kvList');
        // Keep the reusable form and its draft alive when its account row is rebuilt.
        div.insertBefore(formElement, div.querySelector('#add-account-header'));
        list.innerHTML = '';
        const accountList = document.createElement('div'); accountList.className = 'account-list';
        const tip = document.createElement('div'); tip.className = 'list-tip';
        tip.textContent = 'Select an account to manage'; accountList.appendChild(tip);
        let failed = 0;
        for (const account of accounts) {
            const data = parseAccountValue(account); if (!data) continue;
            const unreadable = data.type === 'bad'; if (unreadable) failed++;
            const item = document.createElement('div'); item.className = 'account-list-item';
            item.dataset.accountKey = account.key;
            const button = document.createElement('button');
            button.className = 'btn-small account-button' + (unreadable ? ' account-button--unreadable' : '');
            button.appendChild(accountIcon(unreadable ? '' : data.type, unreadable ? null : data));
            const name = document.createElement('span'); name.textContent = unreadable ? account.key : (data.title || account.key);
            button.appendChild(name); button.onclick = () => openEdit(account.key, item);
            item.appendChild(button); accountList.appendChild(item);
            if (formElement.dataset.openFor === account.key && formElement.style.display !== 'none') {
                accountList.appendChild(formElement);
            }
        }
        list.appendChild(accountList);
        if (accounts.length && failed === accounts.length) {
            showServiceError(list, 'Accounts unavailable', 'Could not decrypt accounts. Please log out and log back in.');
        }
    }

    async function reloadAndRender() {
        return reconcileAccountRecords(() => session().then(loadAccountRecords), loaded => {
            accounts = loaded; publishAccounts(); renderAccounts();
        }, panelCurrent, { prepareServices: false });
    }

    function showRefreshFailure(error, completedAction = '') {
        if (!panelCurrent()) return;
        console.error('Account list refresh failed:', error);
        const list = div.querySelector('#kvList');
        renderAccounts();
        const message = completedAction
            ? `Account ${completedAction}, but the account list could not be refreshed. ${error.message} Use Retry refresh; do not repeat the ${completedAction === 'saved' ? 'save' : 'deletion'}.`
            : `Could not load accounts. ${error.message} Use Retry refresh or log in again.`;
        showServiceError(list, completedAction ? `Account ${completedAction}; refresh failed` : 'Account refresh failed', message);
        const retry = document.createElement('button');
        retry.className = 'btn btn-small'; retry.textContent = 'Retry refresh';
        retry.onclick = () => refreshList(storeUrl); list.appendChild(retry);
    }

    async function refreshList(requestedUrl = storeUrl) {
        try {
            if (requestedUrl !== storeUrl) throw new Error('Reopen Manage Accounts for the selected server.');
            await reloadAndRender();
        } catch (error) { showRefreshFailure(error); }
    }

    function setBusy(value) {
        busy = value;
        // Preserve pre-existing disabled states, including service-supplied controls.
        div.querySelectorAll('input,button,select,textarea').forEach(control => {
            if (value) { control.dataset.wasDisabled = control.disabled ? 'yes' : 'no'; control.disabled = true; }
            else if (control.dataset.wasDisabled !== undefined) {
                control.disabled = control.dataset.wasDisabled === 'yes'; delete control.dataset.wasDisabled;
            }
        });
    }

    async function saveForm() {
        if (busy || !panelCurrent()) return false;
        let request;
        try { request = form.read(); }
        catch (error) { showErrorModal(error.message, { title: 'Account save failed' }); return false; }
        const creating = formElement.dataset.openFor === '__add__';
        setBusy(true);
        let saved, operationSession, refreshed = false;
        const current = captureAction(), registryCurrent = captureAccountReconciliation(current);
        try {
            operationSession = { ...await session(), isCurrent: current };
            // Adding a service is the user choosing it (host-agreements draft §5.3.5), so CList may
            // now read its description. Refuse to save only when it explicitly turns this account
            // server away; an unknown answer saves, and any problem surfaces on first use.
            const check = window.CList.serviceTokens?.checkIssuerAccepted;
            if (creating && typeof check === 'function' && typeof request.key === 'string' && request.key.startsWith('https://')) {
                const result = await check(request.key);
                if (!current()) { setBusy(false); return false; }
                if (result?.accepted === false) {
                    const message = `${request.key} doesn't accept accounts from ${result.issuer}, so the account was not added.`;
                    console.error('[Account check]', message);
                    showErrorModal(message, { title: "Service doesn't accept this account" });
                    setBusy(false); return false;
                }
            }
            saved = await saveAccount(request, operationSession);
        }
        catch (error) {
            if (current()) { console.error('Account save failed:', error); showErrorModal(error.message, { title: 'Account save failed' }); }
            setBusy(false); return false;
        }
        try {
            // The write succeeded. Never present a refresh failure as a failed write.
            assertAccountSession(operationSession);
            if (registryCurrent() && window.CList.accounts === accounts) {
                const record = accountRecordFromData(saved.key, saved.data);
                const index = accounts.findIndex(account => account.key === saved.key);
                if (index < 0) accounts.push(record); else accounts[index] = record;
                closeForm(); publishAccounts(); renderAccounts();
            } else { accounts = structuredClone(window.CList.accounts); closeForm(); renderAccounts(); }
            try { refreshed = await reloadAndRender(); }
            catch (error) { showRefreshFailure(error, 'saved'); }
            showStatusMessage('Account saved.');
        } catch (error) {
            console.error('Account saved; refresh failed:', error);
            if (panelCurrent()) showErrorModal('Account saved, but the session or view changed. Reopen Manage Accounts to refresh. ' + error.message,
                { title: 'Account saved; refresh failed' });
        } finally { setBusy(false); }
        if (refreshed && panelCurrent() && saved.data.type === options.initialType && options.onSaved) {
            try { await options.onSaved(structuredClone(saved)); }
            catch (error) { console.error('Account saved; continuation failed:', error); if (panelCurrent()) showErrorModal('Account saved, but the next step could not open. '+error.message, {title:'Account saved'}); }
        }
        return true;
    }

    async function deleteForm() {
        if (busy || !panelCurrent()) return;
        let request;
        try { request = form.read(false); }
        catch (error) { showErrorModal(error.message, { title: 'Account delete failed' }); return; }
        if (!request.key) { showErrorModal('No key specified for deletion.', { title: 'Account delete failed' }); return; }
        if (!confirm(`Delete "${request.data.title || request.key}"? This cannot be undone.`)) return;
        setBusy(true);
        let operationSession;
        const current = captureAction(), registryCurrent = captureAccountReconciliation(current);
        try { operationSession = { ...await session(), isCurrent: current }; await deleteAccount(request.key, operationSession); }
        catch (error) { if (current()) { console.error('Account delete failed:', error); showErrorModal(error.message, { title: 'Account delete failed' }); } setBusy(false); return; }
        try {
            assertAccountSession(operationSession);
            if (registryCurrent() && window.CList.accounts === accounts) {
                accounts = accounts.filter(account => account.key !== request.key);
                closeForm(); publishAccounts(); renderAccounts();
            } else { accounts = structuredClone(window.CList.accounts); closeForm(); renderAccounts(); }
            try { await reloadAndRender(); }
            catch (error) { showRefreshFailure(error, 'deleted'); }
            showStatusMessage('Account deleted.');
        } catch (error) {
            console.error('Account deleted; refresh failed:', error);
            if (panelCurrent()) showErrorModal('Account deleted, but the session or view changed. Reopen Manage Accounts to refresh. ' + error.message,
                { title: 'Account deleted; refresh failed' });
        } finally { setBusy(false); }
    }

    async function tryCloseForm() {
        if (busy || !panelCurrent()) return false;
        if (!form.isDirty()) { closeForm(); return true; }
        if (confirm('You have unsaved changes. Save them?')) return saveForm();
        if (confirm('Discard changes and close?')) { closeForm(); return true; }
        return false;
    }

    function closeForm() {
        modalView.restore();
        actionGeneration++;
        formElement.style.display = 'none'; formElement.dataset.openFor = ''; form.setDirty(false);
        const header = div.querySelector('#add-account-header');
        header.parentNode.insertBefore(formElement, header);
        div.querySelector('#add-flow').style.display = 'none';
        div.querySelector('#kvList').style.display = options.formOnly ? 'none' : 'block'; header.style.display = options.formOnly ? 'none' : '';
    }

    async function openEdit(key, item) {
        if (busy || !panelCurrent()) return;
        if (formElement.dataset.openFor === key && formElement.style.display !== 'none') { await tryCloseForm(); return; }
        if (formElement.style.display !== 'none' && form.isDirty() && !await tryCloseForm()) return;
        const account = accounts.find(record => record.key === key);
        const data = account && parseAccountValue(account);
        if (!data || data.type === 'bad') {
            showErrorModal('Could not decrypt this account. Please log out and log back in.', { title: 'Account decryption failed' }); return;
        }
        const current = captureAction(), capturedValue = account.value;
        const owned = () => current() && accounts.some(record => record.key === key && record.value === capturedValue);
        if (window.CList.startup?.ensureGroups && !await prepareAction(owned, 'Account tools unavailable', data.type)) return;
        if (!owned()) return;
        const schema = window.CList.schemas[data.type];
        if (!schema) { showErrorModal('No schema for account type: ' + data.type, { title: 'Unknown account type' }); return; }
        item = Array.from(div.querySelectorAll('.account-list-item')).find(row => row.dataset.accountKey === key);
        if (!item) { showErrorModal('The account list changed. Refresh it before editing.', { title: 'Account unavailable' }); return; }
        form.build(schema, 'edit', { ...data, _key: key });
        item.parentNode.insertBefore(formElement, item.nextSibling);
        formElement.dataset.openFor = key; formElement.style.display = 'block';
        formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        div.querySelector('#submitBtn').textContent = 'Update Account';
        div.querySelector('#deleteBtn').style.display = 'inline';
        div.querySelector('#cancelBtn').onclick = async () => {
            if (await tryCloseForm() && panelCurrent() && options.onCancel) await options.onCancel();
        };
        if (options.formOnly) {
            div.appendChild(formElement);
            div.querySelector('#kvList').style.display = 'none';
            div.querySelector('#add-account-header').style.display = 'none';
        }
        modalView.open(formElement, (data.title || data.type) + ' Account', {type:data.type,force:!!options.separateModal});
    }

    async function openAdd() {
        if (busy || !panelCurrent()) return;
        if (formElement.style.display !== 'none' && form.isDirty() && !await tryCloseForm()) return;
        closeForm(); div.querySelector('#kvList').style.display = 'none';
        div.querySelector('#add-account-header').style.display = 'none'; showTypePicker();
    }

    function showTypePicker(pushHistory = true) {
        modalView.restore();
        if (busy || !panelCurrent()) return;
        if (formElement.style.display !== 'none' && form.isDirty()) {
            tryCloseForm().then(closed => { if (closed) showTypePicker(pushHistory); })
                .catch(error => showErrorModal(error.message, { title: 'Could not close account form' }));
            return;
        }
        if (pushHistory) history.pushState({ view: 'typePicker' }, '');
        closeForm();
        div.querySelector('#kvList').style.display = 'none';
        div.querySelector('#add-account-header').style.display = 'none';
        const flow = div.querySelector('#add-flow'); flow.innerHTML = '';
        const heading = document.createElement('div'); heading.className = 'list-tip';
        heading.textContent = 'Pick an account type to add'; flow.appendChild(heading);
        const list = document.createElement('div'); list.className = 'account-list';
        const local = window.CList.isLocalMode?.();
        const types = ['Mastodon', 'Bluesky', 'WordPress', 'Blogger', 'Etherpad', 'Collab', 'AI', 'Proxyp', 'Annotate', 'Hypothesis', 'ORCID', 'gRSShopper', 'JSONBin', 'Gist', '0x0', 'CListBin', 'PWS', 'Dropbox', 'Discord', 'Discussions', 'LOCALRSS', 'Calendar', 'Survey'];
        const offeredTypes = types.filter(type => (!local || (type !== 'Collab' && type !== 'Annotate'))
            && (!window.CList.serviceAccess || window.CList.serviceAccess.capture(type).current())
            && (!window.CList.serviceCatalog?.offered || window.CList.serviceCatalog.offered(type)));
        for (const type of offeredTypes) {
            const button = document.createElement('button'); button.className = 'btn-small account-button';
            button.onclick = () => selectAccountType(type); button.appendChild(typePickerIcon(type));
            const label = document.createElement('span'); label.textContent = window.CList.serviceCatalog?.getAccountType(type)?.label || type;
            button.appendChild(label); list.appendChild(button);
        }
        flow.appendChild(list);
        const actions = document.createElement('div'); actions.className = 'kv-action-buttons';
        const cancel = document.createElement('button'); cancel.className = 'btn-small kv-action-btn kv-cancel-btn';
        cancel.textContent = 'Cancel'; cancel.onclick = cancelAdd; actions.appendChild(cancel); flow.appendChild(actions);
        flow.style.display = 'block';
        showHostSuggestions(flow, actions, offeredTypes);
    }

    // "Services you can use with this account" (host-agreements draft §5.3.5), from the user's
    // own account server only. Host names are untrusted text and each row shows the full origin.
    // Nothing here contacts a listed origin: Add only opens New Account for the user to save.
    function showHostSuggestions(flow, before, offeredTypes) {
        const tokens = window.CList.serviceTokens;
        if (typeof tokens?.hostSuggestions !== 'function' || window.CList.isLocalMode?.()) return;
        const shown = ++pickerShown, current = () => shown === pickerShown && panelCurrent();
        const section = document.createElement('div'); section.className = 'host-suggestions'; section.hidden = true;
        flow.insertBefore(section, before);
        tokens.hostSuggestions().then(suggestions => {
            if (!current()) return;
            const usable = suggestions.filter(entry => offeredTypes.includes(entry.type));
            if (!usable.length) return;
            const heading = document.createElement('div'); heading.className = 'list-tip';
            heading.textContent = 'Services you can use with this account'; section.appendChild(heading);
            const list = document.createElement('div'); list.className = 'account-list';
            for (const entry of usable) {
                const row = document.createElement('div'); row.className = 'account-list-item';
                const text = document.createElement('span');
                const label = window.CList.serviceCatalog?.getAccountType(entry.type)?.label || entry.type;
                text.textContent = `${label}: ${entry.origin} (listed by ${entry.hostName})`;
                const add = document.createElement('button'); add.type = 'button'; add.className = 'btn-small';
                add.textContent = 'Add'; add.title = 'Add ' + entry.origin + ' as a ' + label + ' account';
                add.onclick = () => selectAccountType(entry.type, { suggestedOrigin: entry.origin });
                row.append(typePickerIcon(entry.type), text, add); list.appendChild(row);
            }
            section.appendChild(list); section.hidden = false;
        }).catch(error => { if (current()) console.error('[Account suggestions]', error); });
    }

    async function selectAccountType(type, { suggestedOrigin } = {}) {
        if (busy || !panelCurrent()) return;
        pickerShown++;
        const serviceUse = window.CList.serviceAccess?.capture(type);
        if (serviceUse && !serviceUse.current()) return;
        const actionCurrent = captureAction();
        const current = () => actionCurrent() && (!serviceUse || serviceUse.current());
        if (window.CList.startup?.ensureGroups && !await prepareAction(current, 'Account tools unavailable', type)) return;
        if (!current()) return;
        history.pushState({ view: 'form', type }, '');
        const flow = getAccountFlow(type);
        if (flow) { flow.open(); modalView.open(div.querySelector('#add-flow'), 'New ' + (window.CList.serviceCatalog?.getAccountType(type)?.label || type) + ' Account', {type,newAccount:true,force:!!options.separateModal}); return; }
        const schema = window.CList.schemas[type];
        if (!schema) { showErrorModal('No schema for account type: ' + type, { title: 'Unknown account type' }); return; }
        // A suggested service fills the address only where the account key is that address.
        div.querySelector('#add-flow').style.display = 'none';
        form.build(schema, 'create', suggestedOrigin && schema.keyIsOrigin ? { _key: suggestedOrigin } : {});
        const header = div.querySelector('#add-account-header');
        header.parentNode.insertBefore(formElement, header.nextSibling);
        formElement.dataset.openFor = '__add__'; formElement.style.display = 'block';
        formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        div.querySelector('#submitBtn').textContent = 'Add Account';
        div.querySelector('#deleteBtn').style.display = 'none';
        div.querySelector('#cancelBtn').onclick = options.initialType === type && options.onCancel ? async () => {
            try { if (!busy && await tryCloseForm() && panelCurrent()) await options.onCancel(); }
            catch (error) { console.error('Could not return from account setup:', error); if (panelCurrent()) showErrorModal(error.message, {title:'Could not close account setup'}); }
        } : () => showTypePicker();
        modalView.open(formElement, 'New ' + (window.CList.serviceCatalog?.getAccountType(type)?.label || type) + ' Account', {type,newAccount:true,force:!!options.separateModal});
    }

    function cancelAdd() {
        if (!panelCurrent()) return;
        modalView.restore();
        actionGeneration++; pickerShown++;
        div.querySelector('#add-flow').style.display = 'none';
        div.querySelector('#kvList').style.display = 'block';
        div.querySelector('#add-account-header').style.display = '';
    }

    // Existing icon renderers.
    function typePickerIcon(type) {
        const icons = {
            Bluesky:   'cloud',
            WordPress: 'article',
            Blogger:   'article',
            Etherpad:  'edit',
            Collab:    'groups',
            AI:        'psychology',
            Proxyp:    'vpn_key',
            ORCID:     'badge',
            Annotate:  'rate_review',
            gRSShopper: 'article',
            JSONBin:   'inventory_2',
            Gist:      'code',
            '0x0':     'upload',
            CListBin:  'storage',
            Dropbox:   'cloud_download',
            Discord:   'forum',
            Discussions: 'forum',
            LOCALRSS:  'rss_feed',
            Calendar:  'event_available',
            Survey:    'poll',
        };
        if (type === 'Mastodon') {
            const span = document.createElement('span');
            span.className = 'account-icon-img';
            span.setAttribute('aria-label', 'Mastodon');
            return span;
        }
        if (type === 'Hypothesis') {
            const span = document.createElement('span');
            span.className = 'account-icon-img account-icon-img--hypothesis';
            span.setAttribute('aria-label', 'Hypothes.is');
            return span;
        }
        const span = document.createElement('span');
        span.className = 'material-icons';
        span.textContent = icons[type] || 'account_circle';
        return span;
    }

    function accountIcon(type, accountData) {
        if (type === 'Mastodon') {
            const span = document.createElement('span');
            span.className = 'account-icon-img';
            span.setAttribute('aria-label', 'Mastodon');
            return span;
        }
        if (type === 'Hypothesis') {
            const span = document.createElement('span');
            span.className = 'account-icon-img account-icon-img--hypothesis';
            span.setAttribute('aria-label', 'Hypothes.is');
            return span;
        }
        if (type === 'LOCALRSS') {
            const span = document.createElement('span');
            span.className = 'material-icons';
            span.textContent = (accountData && accountData.hasAudio) ? 'podcasts' : 'rss_feed';
            return span;
        }
        const materialIcons = {
            'Bluesky':   'cloud',
            'WordPress': 'article',
            'Blogger':   'article',
            'ORCID':     'badge',
            'Annotate':  'rate_review',
            'gRSShopper': 'article',
            'Calendar': 'event_available',
        };
        const span = document.createElement('span');
        span.className = 'material-icons';
        span.textContent = materialIcons[type] || 'account_circle';
        return span;
    }


    div.querySelector('#submitBtn').onclick = () => saveForm();
    div.querySelector('#deleteBtn').onclick = () => deleteForm();
    div.querySelector('#cancelBtn').onclick = () => tryCloseForm();
    div.querySelector('#addKvForm').onsubmit = event => { event.preventDefault(); saveForm(); };
    div.querySelector('#add-account-btn').onclick = () => openAdd();
    _accountsPanelCtx = { div, showTypePicker };
    if (options.initialType || options.initialAccountKey) {
        void (async () => {
            try { if (await reloadAndRender() && panelCurrent()) { if (options.initialAccountKey) await openEdit(options.initialAccountKey); else { await openAdd(); await selectAccountType(options.initialType); } } }
            catch (error) { showRefreshFailure(error); }
        })();
    } else refreshList(storeUrl);
    return div;
}

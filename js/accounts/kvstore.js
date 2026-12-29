/// <reference path="../core/clist-types.js" />
//  kvstore.js  -  helper and utility functions for KVStore accounts management API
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

// DOM references used by login-state functions defined outside DOMContentLoaded.
let identityDiv, loginButton, logoutButton, accountButton;




// Date: 2024-01-04
// Datastore login and token management functions
// Expects the following HTML elements:
//  login-button
//  logout-button
//  username-display
//  accountDropdown  (a select element)
// Expects the following variables:
//  username
//  window.CList.config.flaskSiteUrl
//  accounts
//  accessCode
//  baseURL
// The function checks for these

function initializeSessionControls() {

    if (!window.CList?.config?.flaskSiteUrl) {
        throw new Error('Error: CList namespace not initialized.');
    }

    identityDiv   = document.getElementById("identityDiv");
    loginButton   = document.getElementById("loginButton");
    logoutButton  = document.getElementById("logoutButton");
    accountButton = document.getElementById("accountButton");

    // Your stored accounts (will be replaced with fetched data) and List of required element IDs

    const requiredDivs = ['identityDiv','loginButton','logoutButton','accountButton'];

    // Loop through the array and check if each div exists
    for (let i = 0; i < requiredDivs.length; i++) {
        // Check if the element exists in one statement
        if (!document.getElementById(requiredDivs[i])) {
            console.error(`Error: Element with ID '${requiredDivs[i]}' is not present in the document. Exiting...`);
            return; // Exit the function immediately
        }
    }


    const restoring = sessionLifecycle().restore();
    window.CList.ui.authShell?.runtimeReady();
    return restoring.catch(error=>{console.error('Could not restore session controls:',error);showStatusMessage('Could not restore session controls. Please reopen Login.');});
}

// ── Auth-state helpers ────────────────────────────────────────────────────────

function isRegistered() {
    return !!(window.CList.state.username && window.CList.state.username !== 'none' && window.CList.state.username !== '');
}

function hasReadAccount() {
    return isRegistered() && (window.CList.accounts || []).some(a => {
        const v = parseAccountValue(a);
        return v && v.type && window.CList.readers &&
               window.CList.readers[v.type] &&
               window.CList.readers[v.type].feedFunctions;
    });
}

function hasPostAccount() {
    return isRegistered() && (window.CList.accounts || []).some(a => {
        const v = parseAccountValue(a);
        return v && v.permissions &&
               (v.permissions.includes('w') || v.permissions.includes('p'));
    });
}

function hasAIAccount() {
    if (window.CList.serviceAccess?.capture('AI').current() === false) return false;
    return isRegistered() && (window.CList.accounts || []).some(a => {
        const v = parseAccountValue(a);
        return v && v.type === 'AI';
    });
}

function updateUIVisibility() {
    const reg = isRegistered();
    const _show = (id, on) => {
        const el = document.getElementById(id);
        if (el) el.style.display = on ? '' : 'none';
    };
    const local = window.CList.isLocalMode && window.CList.isLocalMode();
    document.body.classList.toggle('user-registered', reg);
    _show('openLeftButton',   true); // Public feeds when logged out; Collections even without reader accounts when logged in.
    _show('openChatButton',   reg && !local); // P2P chat needs a reachable peer identity
    _show('meButton',         reg);
    _show('post-button',      hasPostAccount());
}

// ── Login state ───────────────────────────────────────────────────────────────

// identityDiv's idle content — the login identity when logged in, blank otherwise.
// Also what showStatusMessage() (ui.js) restores after a transient status message,
// since that message borrows this same space.
function renderIdentityLabel() {
    if (isRegistered()) {
        let dataHost = '';
        try {
            dataHost = new URL(window.CList.config.flaskSiteUrl).hostname;
        } catch {
            dataHost = window.CList.config.flaskSiteUrl || '';
        }
        identityDiv.innerHTML = `<span>Identity: ${window.CList.state.username}</span><span>Data: ${dataHost}</span>`;
    } else {
        identityDiv.textContent = '';
    }
}

// Login is required
function loginRequired(msg) {
    window.CList.state.username = 'none';
    window.CList.state.publishing.selectedAccountKeys = [];
    if (typeof invalidateReader === 'function') invalidateReader();
    openLeftPane();
    loginButton.style.display="inline-block";
    const registerButton = document.getElementById("registerButton");
    if (registerButton) registerButton.style.display="inline-block";
    accountButton.style.display="none";
    logoutButton.style.display="none";
    if (msg) {
        identityDiv.textContent = msg;
    } else {
        renderIdentityLabel();
    }
    updateUIVisibility();
}

// Login not required
function loginNotRequired() {
    accountButton.style.display="block";
    logoutButton.style.display="block";
    loginButton.style.display="none";
    const registerButton = document.getElementById("registerButton");
    if (registerButton) registerButton.style.display="none";
    window.CList.state.username = getSiteSpecificCookie(window.CList.config.flaskSiteUrl, window.CList.keys.USERNAME);
    renderIdentityLabel();
    updateUIVisibility();
}

// Quietly reflect "not logged in" in the UI at page load — no pane-opening, no
// messaging. The nudge (loginRequired()) only fires reactively, when the user picks
// an action that actually needs an account.
function setLoggedOutUI() {
    window.CList.state.username = 'none';
    window.CList.state.publishing.selectedAccountKeys = [];
    if (typeof invalidateReader === 'function') invalidateReader();
    loginButton.style.display="inline-block";
    const registerButton = document.getElementById("registerButton");
    if (registerButton) registerButton.style.display="inline-block";
    accountButton.style.display="none";
    logoutButton.style.display="none";
    updateUIVisibility();

    // Public, no-login RSS collections — listed so logged-out visitors have something to read.
    if (typeof renderPublicFeedsList === 'function') {
        renderPublicFeedsList(document.getElementById('left-content'));
    }
}


// Opens 'Manage Accounts' window in left column interface
function playAccounts(options) {
    openLeftInterface(kvstoreAccountsPanel(options));
}

// Generic account panel: account-panel.js; schema view: account-form.js.

function playMe() {
    // Push a {panel:'me'} entry so that Back from a sub-panel (Following/Identity/Options),
    // which pushes this same state before opening, has somewhere correct to land.
    history.pushState({ panel: 'me' }, '');
    openLeftInterface(kvstoreMePanel());
}

// Returns the Me panel element (DID management and public identity settings)
// Inlined directly (not an iframe) so it works under file:// — file:// iframes get an
// opaque "null" origin and can't share any state (localStorage, cookies, JS calls) with
// their parent, even when served from the exact same directory.
function kvstoreMePanel() {
    const div = document.createElement('div');
    div.className = 'account-list';
    const heading = document.createElement('div');
    heading.className = 'list-tip';
    heading.textContent = 'Personal accounts and options';
    div.appendChild(heading);
    const descriptions = [];
    const entries = [
        ['following', 'Following', 'people', 'People you follow. Their annotations appear alongside your own when you view annotation threads.', () => playFollowing(), 'federation'],
        ['identity', 'Identity', 'fingerprint', 'Manage your decentralized identity (DID), link your social accounts, and control what is publicly visible.', () => playDid()],
        ['annotations', 'Annotations', 'rate_review', 'View all your annotations.', () => window.showAnnotations('my'), 'federation'],
        ['collections', 'My Collections', 'collections_bookmark', 'Manage your saved collections of links and resources.', () => window.showSavedCollections()],
        ['options', 'Options', 'settings', 'Configure application preferences and settings.', () => playOptions()],
        ['app-settings', 'Admin', 'admin_panel_settings', 'View or change admin-editable runtime settings for apps that support it.', () => playAppSettings(), 'admin-only']
    ];
    entries.forEach(([id, label, icon, description, action, visibility]) => {
        const row = document.createElement('div');
        if (visibility) row.setAttribute('data-' + visibility, '1');
        const button = document.createElement('button');
        button.className = 'btn-small account-button';
        button.id = 'me-nav-' + id;
        const symbol = document.createElement('span');
        symbol.className = 'material-icons';
        symbol.setAttribute('aria-hidden', 'true');
        symbol.textContent = icon;
        const text = document.createElement('span');
        text.textContent = label;
        button.append(symbol, text);
        button.onclick = action;
        const help = document.createElement('p');
        help.className = 'list-tip';
        help.id = 'me-help-' + id;
        help.textContent = description;
        help.hidden = true;
        descriptions.push(help);
        row.append(button, help);
        div.appendChild(row);
    });
    const helpButton = document.createElement('button');
    helpButton.className = 'btn-small account-button';
    helpButton.id = 'me-nav-help';
    helpButton.innerHTML = '<span class="material-icons" aria-hidden="true">help_outline</span><span>Help</span>';
    helpButton.setAttribute('aria-expanded', 'false');
    helpButton.setAttribute('aria-controls', descriptions.map(item => item.id).join(' '));
    helpButton.onclick = () => {
        const expanded = helpButton.getAttribute('aria-expanded') !== 'true';
        helpButton.setAttribute('aria-expanded', String(expanded));
        descriptions.forEach(item => { item.hidden = !expanded; });
    };
    div.appendChild(helpButton);

    // Following and Annotations require a real server reachable by other people — nothing a
    // Local-only account (see local-kvstore.js) can provide. Identity is NOT in this list: a
    // did:key is self-certifying and needs no server, so a Local account can still generate and
    // hold one (just without a publishable did:web document) -- see kvstoreDidPanel().
    if (window.CList.isLocalMode && window.CList.isLocalMode()) {
        div.querySelectorAll('[data-federation="1"]').forEach(el => el.style.display = 'none');
    }
    // App Settings is cosmetically hidden for non-admins — the real security boundary is
    // each app's own ADMIN_USERNAMES check server-side (see admin_settings.py).
    // The admin list comes from the paired kvstore (defaults.js); the built-in name is only a fallback.
    if (!clistListedAdmin()) {
        div.querySelectorAll('[data-admin-only="1"]').forEach(el => el.style.display = 'none');
    }
    return div;
}
// Display-only admin check (see the Admin entry above); servers enforce their own lists.
function clistListedAdmin() {
    const listedAdmins = window.CList.defaults?.ADMIN_USERNAMES;
    const admins = Array.isArray(listedAdmins) ? listedAdmins : [window.CList.config.adminUsername];
    return admins.includes(window.CList.state.username);
}
window.clistListedAdmin = clistListedAdmin;

function playFollowing() {
    history.pushState({ panel: 'me' }, '');
    openLeftInterface(kvstoreFollowingPanel());
}

// Following list/controller: following.js; view/workflow are separate modules.

function playDid() {
    history.pushState({ panel: 'me' }, '');
    openLeftInterface(kvstoreDidPanel());
}

// Returns the Identity panel element (DID management and public identity settings)
// Inlined directly (not an iframe) — see kvstoreMePanel() comment for why.
function kvstoreDidPanel() {
    const root = document.createElement('div'); root.className = 'account-list';
    const session = managementSessionSignature();
    const current = () => root.isConnected && session === managementSessionSignature();
    const add = (label, action, icon = 'chevron_right') => {
        const button = document.createElement('button'); button.className = 'btn-small account-button';
        const symbol = document.createElement('span'); symbol.className = 'material-icons'; symbol.textContent = icon; symbol.setAttribute('aria-hidden','true');
        const text = document.createElement('span'); text.textContent = label; button.append(symbol,text);
        button.onclick = () => { if (current()) action(); }; root.appendChild(button); return button;
    };
    add('← Back', () => history.back(), 'arrow_back');
    function open(group, title) {
        const host = document.createElement('div');
        showModal(host, {wide:true,title});
        void openManagementTools(group, host, () => current()).then(ready => {
            if (ready && group === 'identity' && host.isConnected) window.CList.ui.didIdentity.dialog(host.querySelector("#did-status")?.closest(".kvcontainer"));
        }).catch(error => { console.error('[Identity dialog]',error); if(host.isConnected) showServiceError(host,'Could not open identity',error.message); });
    }
    add('ORCID', () => open('orcid', 'ORCID'), 'badge');
    add('DID', () => open('identity', 'DID'), 'fingerprint');
    add('CList Account', () => {
        const host = document.createElement('div');
        const account = document.createElement('div'), migration = document.createElement('div');
        const name = document.createElement('p'); name.textContent = 'Username: ' + window.CList.state.username;
        const server = document.createElement('p'); server.textContent = 'Account server: ' + window.CList.config.flaskSiteUrl;
        account.append(name,server); host.append(account,migration);
        const sections = [{label:'Account',content:account}];
        if (!window.CList.isLocalMode?.()) sections.push({label:'Migrate Account',content:migration,onSelect:()=>openManagementTools('migration',migration,current)});
        showModal(host,{wide:true,title:'CList Account',sections});
    }, 'account_circle');
    const help = document.createElement('p'); help.className = 'list-tip'; help.hidden = true;
    help.textContent = 'ORCID manages your researcher identity and public profile. DID manages your decentralized identity, Also Known As links and identity proofs. CList Account shows your account details and account-server migration tools.';
    const helpButton = add('Help', () => { help.hidden = !help.hidden; helpButton.setAttribute('aria-expanded',String(!help.hidden)); }, 'help_outline');
    helpButton.setAttribute('aria-expanded','false'); root.appendChild(help);
    return root;
}

// Shared first-use preparation. Captures stay private; views own loading feedback.
function createManagementEntry(deps) {
    const pending = new WeakMap(), mounted = new WeakMap();
    return {
        open(group, root, caller = () => true) {
            const previous = pending.get(root);
            if (previous?.group === group && previous.current() && caller()) return previous.promise;
            const captured = deps.capture(root);
            const current = () => captured() && caller() && root.isConnected !== false;
            const owner = { group, current, promise: null };
            const owned = () => pending.get(root) === owner && current();
            const existing = mounted.get(root);
            if (existing?.group === group) return Promise.resolve(existing.current() && caller());
            pending.set(root, owner);
            owner.promise = Promise.resolve().then(async () => {
                if (!owned()) return false;
                deps.feedback(root, 'Preparing tools…');
                const ready = await deps.prepare(group, owned);
                if (!owned()) return false;
                if (!ready) throw Error('The requested tools could not be prepared.');
                deps.feedback(root, '');
                await deps.mount(group, root);
                if (!owned()) return false;
                mounted.set(root, {group, current});
                return true;
            }).catch(error => {
                deps.log(error);
                if (owned()) deps.feedback(root, 'Could not prepare tools. ' + error.message,
                    () => this.open(group, root, caller));
                return false;
            }).finally(() => { if (pending.get(root) === owner) pending.delete(root); });
            return owner.promise;
        }
    };
}
function managementSessionSignature() {
    const C = window.CList, url = C.config.flaskSiteUrl;
    return JSON.stringify([url, C.state.username, C.state.authEpoch || 0, C.storage?.mode, C.isLocalMode?.(),
        getSiteSpecificCookie(url, C.keys.ACCESS_TOKEN), getSiteSpecificCookie(url, C.keys.USERNAME)]);
}
const _managementEntry = createManagementEntry({
    capture(root) {
        const C = window.CList, session = managementSessionSignature();
        return () => window.CList === C && managementSessionSignature() === session;
    },
    async prepare(group, current) {
        if (!window.CList.startup?.ensureGroups) throw Error('Application tools are not ready.');
        if (!await window.CList.startup.ensureGroups([group], current)) {
            if (current()) throw Error('Try again when the application is ready.');
            return false;
        }
        return true;
    },
    mount(group, root) {
        const mount = window.CList.managementTools?.[group];
        if (typeof mount !== 'function') throw Error('The requested tools are unavailable.');
        return mount(root);
    },
    feedback: (root, text, retry) => window.CList.ui.managementLoading(root, text, retry),
    log: error => console.error('[Management tools]', error)
});
function openManagementTools(group, root, current) { return _managementEntry.open(group, root, current); }
function playAppSettings() {
    const root = document.createElement('div');
    root.className = 'kvcontainer';
    // Keep the existing mobile pane and desktop modal destinations.
    root._managementDesktop = window.innerWidth > 768;
    if (root._managementDesktop) showModal(root, {wide: true, title: 'Admin'});
    else { history.pushState({panel: 'me'}, ''); openLeftInterface(root); }
    return openManagementTools('admin-settings', root);
}

function playOptions() {
    history.pushState({ panel: 'me' }, '');
    openLeftInterface(kvstoreOptionsPanel());
}

// Returns the Options panel element
// Inlined directly (not an iframe) — see kvstoreMePanel() comment for why.
function kvstoreOptionsPanel() { return createPersonalOptionsPanel(); }

// Administrative settings: admin-settings-{apps,workflow,view}.js and admin-settings.js.

// Browser back button returns to the Me nav page when inside a sub-panel.
// Opens the panel directly (not via playMe()) so landing here doesn't push another
// history entry on top of the one we just navigated back to.
//
// The 'typePicker' branch serves the Accounts panel's own internal history scheme
// (showTypePicker()/selectAccountType() push {view:'typePicker'}/{view:'form'}). It routes
// back into the currently-mounted panel instance via _accountsPanelCtx rather than adding a
// second listener inside kvstoreAccountsPanel() itself, which would leak a new listener on
// every visit since openLeftInterface() never tears down previously-attached window listeners.
// The isConnected check guards against acting on a stale instance left over from navigating
// away to a different panel (reproducing the safety the old iframe got for free from document
// destruction).
window.addEventListener('popstate', (e) => {
    if (e.state && e.state.panel === 'me') {
        openLeftInterface(kvstoreMePanel());
    } else if (e.state && e.state.view === 'typePicker') {
        if (_accountsPanelCtx && _accountsPanelCtx.div.isConnected) {
            _accountsPanelCtx.showTypePicker(false);
        }
    }
});

        // Function to toggle the account selection section
        function toggleAccountSection(open) {
            const accountSection = document.getElementById('accountSection');
            const isHidden = accountSection.style.display === 'none' || open;

            if (isHidden) { 
                accountSection.style.display = 'block';  // Show the section
            } else {
                accountSection.style.display = 'none';  // Hide the section
            }
        };

        // Event handler for dropdown change
        function handleAccountChange() {
            const accountDropdown = document.getElementById('accountDropdown');
            const selectedKey = accountDropdown.value;
            
            if (selectedKey === "") {
                // Clear inputs if no account is selected
                accessToken = '';
                baseURL = '';
                instanceType = '';
                return;
            }

            // Find the selected account
            const selectedAccount = window.CList.accounts.find(account => account.key === selectedKey);
            if (selectedAccount) {

                // Parse the JSON string in the value field
                const accountData = parseAccountValue(selectedAccount);
                if (!accountData) {
                    showErrorModal('This account\'s data could not be read.', { title: 'Corrupt Account' });
                    return;
                }
                let accountName = accountData.instance;
                baseURL = extractBaseUrl(accountName);
                accessToken = accountData.id;
                instanceType = accountData.type;

                // Store the Account Data
                setCookie('accountBaseUrl',baseURL,1);
                setCookie('accountAccessToken',accountData.id,1);
                setCookie('accountInstanceType',accountData.type,1);
                
                // Get the Account Data
                getAccountData();
             

            }
        };

        function getAccountData() {
            document.getElementById('baseURL').value = getCookie('accountBaseUrl');
            document.getElementById('accessToken').value = getCookie('accountAccessToken');
            document.getElementById('instanceType').value = getCookie('accountInstanceType');  
            // Display the selected account instance URL before the Account button
            if (getCookie('accountAccessToken')) { return 1; } else { return 0; }
        }

        function displayUsername() {
            const usernameDisplay = document.getElementById('username-display');
            if (usernameDisplay) {
                usernameDisplay.textContent = (window.CList.state.username && window.CList.state.username !== 'none') ? `Logged in as ${window.CList.state.username}!` : 'Welcome, guest!';
            }
        }

        async function getAccounts(siteUrl = window.CList.config.flaskSiteUrl, retryCount = 3, retryDelay = 500) {

            const storeUrl = siteUrl, epoch = window.CList.state.authEpoch || 0;
            const local = !!window.CList.isLocalMode?.();
            const targetCurrent = () => storeUrl === window.CList.config.flaskSiteUrl
                && epoch === (window.CList.state.authEpoch || 0) && local === !!window.CList.isLocalMode?.();
            if (!targetCurrent()) throw new Error('The account store changed. Reopen the requested tool.');
            // Set up debugging for this crucial function
            const stack = new Error().stack;
            const callerFunction = stack.split("\n")[2]?.trim(); // Get the caller function name
        
            console.log(`getAccounts() called using ${window.CList.config.flaskSiteUrl}`);
            console.log(`Called by: ${callerFunction}`);

            let username = getSiteSpecificCookie(storeUrl, window.CList.keys.USERNAME);
            let token = getSiteSpecificCookie(storeUrl, window.CList.keys.ACCESS_TOKEN);

                // Retry logic: If username is not set, wait and retry
            let attempt = 0;
            while ((!username || username === "none" || !token) && attempt < retryCount) {
                console.warn(`No username found in cookies. Retrying in ${retryDelay}ms... (${attempt + 1}/${retryCount})`);
                await new Promise(resolve => setTimeout(resolve, retryDelay));
                if (!targetCurrent()) throw new Error('The account store changed. Reopen the requested tool.');
                username = getSiteSpecificCookie(storeUrl, window.CList.keys.USERNAME);
                token = getSiteSpecificCookie(storeUrl, window.CList.keys.ACCESS_TOKEN);
                attempt++;
            }

            if (typeof username === 'undefined' || username === "none" || !username) {
                console.error('No username found in cookies.');
                loginRequired('No username found in cookies.');
                return;
            }

            if (!token) {
                console.error('No access token found in cookies.');
                loginRequired('No access token found in cookies.');
                return;
            }

            const current = () => targetCurrent() && token === getSiteSpecificCookie(storeUrl, window.CList.keys.ACCESS_TOKEN)
                && username === getSiteSpecificCookie(storeUrl, window.CList.keys.USERNAME);
            const encKey = await getEncKey(storeUrl);
            if (!current()) throw new Error('The account session changed. Reopen the requested tool.');
            if (!encKey) {
                loginRequired('Encryption key not found. Please log in again.');
                return;
            }
            const accounts = await loadAccountRecords({
                storeUrl, token, encKey, isCurrent: current,
            });
            const failedCount = accounts.filter(account => parseAccountValue(account)?.type === 'bad').length;
            if (failedCount > 0 && failedCount === accounts.length) {
                showErrorModal('Session key invalid - please log out and log back in to decrypt your accounts.', { title: 'Session key invalid' });
            }
            return accounts;
        }

        // Function to fetch cookies and update the div
        function updateIdentityDiv() {
            window.CList.state.username = getSiteSpecificCookie(window.CList.config.flaskSiteUrl, window.CList.keys.USERNAME);
            if (window.CList.state.username) {
                renderIdentityLabel();
            } else {
                console.warn('No login data found in cookies.');
            }
        }

        // Function to fetch cookies and update the div
        function acceptLogin() {
            window.CList.state.username = getSiteSpecificCookie(window.CList.config.flaskSiteUrl, window.CList.keys.USERNAME);
            const access_token = getSiteSpecificCookie(window.CList.config.flaskSiteUrl, window.CList.keys.ACCESS_TOKEN);
            if (window.CList.state.username && access_token) {
               loginButton.style.display="none";
               const registerButton = document.getElementById("registerButton");
               if (registerButton) registerButton.style.display="none";
               logoutButton.style.display="block";
               accountButton.style.display="block";
               updateUIVisibility();
            }
        }

        // Re-register on all saved Collab servers to push an updated DID.
        // Called from me.html after DID generation via window.parent.refreshCollabRegistrations().
        window.refreshCollabRegistrations = async function() {
            const token = getSiteSpecificCookie(window.CList.config.flaskSiteUrl, window.CList.keys.ACCESS_TOKEN);
            if (!token) return;
            const collabAccounts = (window.CList.accounts || []).filter(a => {
                const v = parseAccountValue(a);
                return v && v.type === 'Collab';
            });
            const results=await Promise.all(collabAccounts.map(async a => {
                const v = parseAccountValue(a);
                const base = v.instance.replace(/^wss?:\/\//, 'https://').replace(/\/$/, '');
                try {
                    const resp = await fetch(`${base}/api/register`, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
                    });
                    if (!resp.ok) { console.warn(`Collab DID refresh failed for ${base}: ${resp.status}`); return base; }
                    return null;
                } catch (e) {
                    console.warn(`Collab DID refresh error for ${base}:`, e);
                    return base;
                }
            }));
            return results.filter(Boolean);
        };


// =============================================================================
//  NEW AUTH FUNCTIONS (v0.2 — PBKDF2 zero-knowledge login)
// =============================================================================

/**
 * Retrieve the session encryption key from sessionStorage.
 * Returns null if the user has not logged in this tab session.
 * @param {string} siteUrl - window.CList.config.flaskSiteUrl, used as namespace
 * @returns {Promise<CryptoKey|null>}
 */
async function getEncKey(siteUrl) {
    const username = getSiteSpecificCookie(siteUrl, window.CList.keys.USERNAME);
    if (!username) return null;
    const b64 = sessionStorage.getItem(`${siteUrl}_${username}_encKey`);
    if (!b64) return null;
    const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    return window.crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

// Shared password confirmation and compatibility verification: password-confirmation*.js.

// Captured credential verification/registration/session installation: auth-credentials*.js and auth-session-workflow.js.

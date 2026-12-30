// Shared tab- and site-scoped authentication storage. No backend, credential processing or UI.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
window.CList = window.CList || {};
window.CList.LOCAL_KVSTORE_URL = 'http://local.clist';
window.CList.isLocalMode = function () {
    return window.CList.config?.flaskSiteUrl === window.CList.LOCAL_KVSTORE_URL;
};

// Set Cookie

function setCookie(name, value, days) {
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "") + expires + "; path=/; Secure; SameSite=None";
}

// Get Cookie
function getCookie(name) {

    // Construct the search pattern
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);

     if (parts.length === 2) {
        // Return the value of the cookie
        const result = parts.pop().split(';').shift();
        return result;
    }

    return null;
}

// The compatibility helper names are retained for all callers. Auth credentials
// must live in the same tab as their encryption key; cookies and localStorage
// are shared by unrelated tabs. Use the exact server URL, not only its hostname.
function authSessionStorageKey(siteUrl, name) {
    return 'clist:auth:' + JSON.stringify([siteUrl, name]);
}

function setSiteSpecificCookie(siteUrl, name, value, days) {
    sessionStorage.setItem(authSessionStorageKey(siteUrl, name), value);
}

function getSiteSpecificCookie(siteUrl, name) {
    return sessionStorage.getItem(authSessionStorageKey(siteUrl, name));
}

function deleteSiteSpecificCookie(siteUrl, name) {
    sessionStorage.removeItem(authSessionStorageKey(siteUrl, name));
}

// Shared site-scoped authentication storage. No backend, credential processing or UI.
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

// Site Specific Cookies

function deriveSiteIdentifier(siteUrl) {
    if (!siteUrl) { console.error("No flask site URL provided."); }
    return new URL(siteUrl).hostname.replace(/\./g, '_');
}

// document.cookie never works under file:// (Chrome gives file:// documents no cookie jar at
// all), and Local mode (IndexedDB-backed) has no real server to send a cookie-scoped token to
// anyway — so both use localStorage for auth storage. Remote/server mode over http(s) keeps using
// real cookies, which is the more secure choice when credentials are actually leaving the device.
function _authStorageIsLocalStorage() {
    return (window.CList && window.CList.isLocalMode && window.CList.isLocalMode())
        || window.location.protocol === 'file:';
}

function setSiteSpecificCookie(siteUrl, name, value, days) {
    const key = `${name}_${deriveSiteIdentifier(siteUrl)}`;
    if (_authStorageIsLocalStorage()) {
        localStorage.setItem(key, value);
        return;
    }
    setCookie(key, value, days);
}

function getSiteSpecificCookie(siteUrl, name) {
    const key = `${name}_${deriveSiteIdentifier(siteUrl)}`;
    if (_authStorageIsLocalStorage()) {
        return localStorage.getItem(key);
    }
    return getCookie(key);
}

function deleteSiteSpecificCookie(siteUrl, name) {
    const key = `${name}_${deriveSiteIdentifier(siteUrl)}`;
    if (_authStorageIsLocalStorage()) {
        localStorage.removeItem(key);
        return;
    }
    setCookie(key, '', -1);
}

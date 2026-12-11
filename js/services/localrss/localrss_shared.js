// Shared feed-service authentication. PublicFeed remains independent of personal LocalRSS.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
function _localrssAuthHeaders() {
    const token = (typeof getSiteSpecificCookie === 'function')
        ? getSiteSpecificCookie(window.CList.config.flaskSiteUrl, window.CList.keys.ACCESS_TOKEN) || ''
        : '';
    const headers = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
        headers['X-Kvstore-Url'] = window.CList.config.flaskSiteUrl;
    }
    return headers;
}

// survey-io.js — Survey service data layer (pure data in/out, no DOM/UI)
// Part of CList, the next generation of learning and connecting with your community
//
// Calls a survey.mooc.ca-compatible instance's REST API using the user's own kvstore access
// token (open-issuer Bearer auth — see /srv/apps/survey/CLAUDE.md). Survey is a first-class
// account type (like Etherpad/CListBin): every function here takes the target instance's base
// URL explicitly, since a user may have accounts on more than one Survey instance. Every
// function throws on failure (with .status set from the HTTP response where available) — the
// controller layer is responsible for catching and displaying errors.
//
// Depends on: utilities.js/session-source.js (getSiteSpecificCookie), window.CList.config.flaskSiteUrl,
// window.CList.keys.ACCESS_TOKEN.

function surveyAuthToken() {
    return getSiteSpecificCookie(window.CList.config.flaskSiteUrl, window.CList.keys.ACCESS_TOKEN);
}

async function _surveyRequest(instance, path, { method = 'GET', body } = {}) {
    const token = surveyAuthToken();
    if (!token) { const error = new Error('Not logged in.'); error.status = 401; throw error; }
    const res = await fetch(instance + path, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
    if (!res.ok) {
        const error = new Error(data.error || `HTTP ${res.status}`);
        error.status = res.status;
        throw error;
    }
    return data;
}

// Returns this user's own surveys on this instance (owner-filtered server-side).
async function listSurveys(instance) {
    return _surveyRequest(instance, '/api/surveys');
}

async function getSurvey(instance, id) {
    return _surveyRequest(instance, `/api/surveys/${encodeURIComponent(id)}`);
}

// questions: [{type: 'single'|'multiple'|'text', prompt, options?, required?, codes?}]
// codes: one per option; null entries (or no codes at all) get automatic codes from the server.
async function createSurvey(instance, { title, description, questions }) {
    return _surveyRequest(instance, '/api/surveys', { method: 'POST', body: { title, description, questions } });
}

// patch: any subset of {title, description, is_open, questions}. The server rejects a
// `questions` change with HTTP 409 once the survey has at least one response — callers
// should catch that status specifically and show a distinct message rather than a generic one.
async function updateSurvey(instance, id, patch) {
    return _surveyRequest(instance, `/api/surveys/${encodeURIComponent(id)}`, { method: 'PUT', body: patch });
}

async function deleteSurvey(instance, id) {
    return _surveyRequest(instance, `/api/surveys/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

async function getSurveyResults(instance, id) {
    return _surveyRequest(instance, `/api/surveys/${encodeURIComponent(id)}/results`);
}

// The public respondent-facing link — survey.url from the API is authoritative; this is
// only a fallback for a freshly-created record that for some reason omitted it.
function surveyShareUrl(instance, survey) {
    return survey?.url || `${instance}/s/${encodeURIComponent(survey?.id || '')}`;
}

// CSV export needs a plain downloadable <a href> (can't set an Authorization header on a
// browser-initiated navigation), so the token travels as a query param — the server
// explicitly supports this (see /srv/apps/survey/CLAUDE.md).
function surveyExportCsvUrl(instance, id) {
    const token = surveyAuthToken();
    return `${instance}/api/surveys/${encodeURIComponent(id)}/export.csv?token=${encodeURIComponent(token || '')}`;
}

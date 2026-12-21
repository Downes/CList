// survey-form.js — "Publish as form": a posted survey as a self-contained HTML form
// Part of CList, the next generation of learning and connecting with your community
//
// The form can be placed on any page (blog post, web page) and submits back to the survey
// instance that owns the survey (POST /s/{id}, field names q{question id}). It works with no
// script at all — the respondent then lands on the instance's own thank-you page. Where the
// instance's /service document lists 'json-submit', a small inline script is added that submits
// in the background and shows the instance's confirmation in place of the form.
//
// Data in, data out: no DOM/UI here (network reads only: /service and /s/{id}.json).
// Depends on: utilities.js (escapeHtml), window.sanitizeHtml (optional), survey-read.js's
// _surveyPlainText (same group, called only at run time).

const SURVEY_SERVICE_SPEC = 'https://survey.mooc.ca/spec/survey';
const _surveyServiceCache = new Map();

// Features an instance advertises in its /service document. An older instance with no /service
// (or an unreachable one) yields [] — callers fall back to what every version supports.
function surveyServiceFeatures(instance) {
    if (!_surveyServiceCache.has(instance)) {
        const request = fetch(`${instance}/service`, { headers: { Accept: 'application/json' } })
            .then(res => (res.ok ? res.json() : null))
            .then(doc => {
                const entries = doc?.specs?.[SURVEY_SERVICE_SPEC];
                const features = Array.isArray(entries) ? entries.flatMap(entry => entry?.features || []) : [];
                return features.filter(feature => typeof feature === 'string');
            })
            .catch(error => {
                console.error('[survey] could not read service description', instance, error);
                _surveyServiceCache.delete(instance); // a transient failure shouldn't stick for the session
                return [];
            });
        _surveyServiceCache.set(instance, request);
    }
    return _surveyServiceCache.get(instance);
}

// The instance's public copy of a survey (GET /s/{id}.json): what a respondent's form must
// match, read without an owner token so it reflects exactly what the instance will accept.
async function getPublicSurvey(instance, id) {
    const res = await fetch(`${instance}/s/${encodeURIComponent(id)}.json`, { headers: { Accept: 'application/json' } });
    if (res.status === 404) throw new Error('This survey was not found on its survey account. It may have been deleted.');
    if (!res.ok) throw new Error(`The survey account returned ${res.status} while reading the survey.`);
    return res.json();
}

function _surveyFormHtmlText(value) {
    return typeof window.sanitizeHtml === 'function' ? String(window.sanitizeHtml(String(value ?? ''))) : escapeHtml(String(value ?? ''));
}

// Compares the editor's fields with the instance's stored survey, ignoring markup the server's
// sanitizer may have normalized. Any difference means the editor holds unposted changes, so a
// form built from the server copy would not be what the user is looking at.
function surveyFormMatchesEditor(serverSurvey, fields) {
    const plain = value => _surveyPlainText(value ?? '');
    const shape = survey => JSON.stringify({
        title: plain(survey.title), description: plain(survey.description),
        questions: (survey.questions || []).map(q => ({
            type: q.type, prompt: plain(q.prompt),
            options: q.type === 'text' ? [] : (q.options || []).map(plain),
        })),
    });
    return shape(serverSurvey) === shape(fields);
}

// The inline enhancement script. Kept ES5 and dependency-free so it runs on any host page;
// on a network failure it falls back to an ordinary form submission.
function _surveyFormScript(formId) {
    return `<script>(function(){var f=document.getElementById(${JSON.stringify(formId)});`
        + `if(!f||!window.fetch||!window.FormData)return;`
        + `f.addEventListener('submit',function(e){e.preventDefault();`
        + `var b=f.querySelector('button[type=submit]');if(b)b.disabled=true;`
        + `fetch(f.action,{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'}})`
        + `.then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d};});})`
        + `.then(function(x){var m=document.createElement('p');`
        + `m.textContent=(x.d&&x.d.message)||(x.ok?'Thank you.':'Your response could not be recorded.');`
        + `if(x.ok){f.parentNode.replaceChild(m,f);}else{f.insertBefore(m,f.firstChild);if(b)b.disabled=false;}})`
        + `.catch(function(){f.submit();});});})();</script>`;
}

// survey: the instance's stored definition (id, title, description, url, questions with ids).
// Returns the complete form HTML; withScript adds the in-page submission script.
function buildSurveyFormHtml(survey, { instance, withScript = false } = {}) {
    const action = `${instance}/s/${encodeURIComponent(survey.id)}`;
    const formId = `clist-survey-${String(survey.id).replace(/[^A-Za-z0-9_-]/g, '')}`;
    const parts = [`<form id="${formId}" class="clist-survey-form" method="post" action="${escapeHtml(action)}">`];
    if (survey.title) parts.push(`<h3>${escapeHtml(survey.title)}</h3>`);
    if (survey.description) parts.push(`<p>${escapeHtml(survey.description)}</p>`);
    // one fieldset per question, with the instance's own q{id} field names
    (survey.questions || []).forEach((q, index) => {
        const name = `q${q.id}`;
        parts.push('<fieldset>', `<legend>${index + 1}. ${_surveyFormHtmlText(q.prompt)}</legend>`);
        if (q.type === 'text') {
            parts.push(`<textarea name="${name}" rows="3" cols="40"></textarea>`);
        } else {
            const inputType = q.type === 'multiple' ? 'checkbox' : 'radio';
            (q.options || []).forEach((option, optionIndex) => {
                parts.push(`<label style="display:block"><input type="${inputType}" name="${name}" value="${optionIndex}"> ${_surveyFormHtmlText(option)}</label>`);
            });
        }
        parts.push('</fieldset>');
    });
    parts.push('<p><button type="submit">Submit</button></p>', '</form>');
    if (withScript) parts.push(_surveyFormScript(formId));
    return parts.join('\n');
}

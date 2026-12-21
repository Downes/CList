// survey-form.js — "Publish as form": a posted survey as a self-contained HTML form
// Part of CList, the next generation of learning and connecting with your community
//
// The form can be placed on any page (blog post, web page) and submits back to the survey
// instance that owns the survey (POST /s/{id}, field names q{question id}). It deliberately has
// no script, because many publishing platforms refuse or strip scripts: the browser submits the
// form itself, and the respondent lands on the instance's own thank-you page.
//
// It also holds the respondent side used by Take survey / Preview in the Read pane: the
// anonymous JSON submit, and the required-answer check the instance itself applies.
//
// Data in, data out: no DOM/UI here (network: /service and /s/{id}.json reads, POST /s/{id}).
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

function forgetSurveyServiceFeatures(instance) { _surveyServiceCache.delete(instance); }

// The instance's public copy of a survey (GET /s/{id}.json): what a respondent's form must
// match, read without an owner token so it reflects exactly what the instance will accept.
async function getPublicSurvey(instance, id) {
    const res = await fetch(`${instance}/s/${encodeURIComponent(id)}.json`, { headers: { Accept: 'application/json' } });
    if (res.status === 404) throw new Error('This survey was not found on its survey account. It may have been deleted.');
    if (!res.ok) throw new Error(`The survey account returned ${res.status} while reading the survey.`);
    return res.json();
}

// Sends one response the way any anonymous respondent's would: no Authorization header and no
// credentials, so the instance learns nothing from CList about who answered. Resolves to the
// instance's confirmation message; throws with the instance's own explanation (unanswered
// required question, closed survey, already answered, invalid answer) otherwise.
// answers: { q{id}: code | index | [codes] | text, q{id}_other: text }.
async function submitSurveyResponse(instance, id, answers) {
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
    const res = await fetch(`${instance}/s/${encodeURIComponent(id)}`, {
        method: 'POST',
        credentials: 'omit',
        headers,
        body: JSON.stringify({ answers }),
    });
    let body = null;
    try { body = await res.json(); } catch { body = null; }
    if (res.ok && body?.ok) return body.message || 'Your response has been recorded.';
    const error = new Error(body?.message || body?.error || `The survey account returned ${res.status} while sending your response.`);
    error.status = res.status;
    throw error;
}

// The required questions a set of answers leaves blank, by the instance's own rule: Other text
// counts as an answer, and an Other choice with no text does too.
function surveyUnansweredRequired(survey, answers) {
    return (survey.questions || []).filter(question => {
        if (!question.required) return false;
        const value = answers[`q${question.id}`];
        if (question.type === 'text') return !String(value ?? '').trim();
        if (Array.isArray(value) ? value.length : (value !== undefined && value !== null && value !== '')) return false;
        return !(question.other && String(answers[`q${question.id}_other`] ?? '').trim());
    });
}

function surveyUnansweredMessage(survey, missing) {
    const questions = survey.questions || [];
    return `Please answer: ${missing.map(question => `${questions.indexOf(question) + 1}. ${_surveyPlainText(question.prompt) || '(no prompt)'}`).join('; ')}`;
}

// An editor draft has no question ids until it is posted; Preview numbers them so the form's
// field names (q{id}) work the same way as on a posted survey.
function surveyPreviewFromFields(fields) {
    return {
        ...fields,
        is_open: true,
        questions: (fields.questions || []).map((question, index) => ({ ...question, id: question.id ?? index + 1 })),
    };
}

function _surveyFormHtmlText(value) {
    return typeof window.sanitizeHtml === 'function' ? String(window.sanitizeHtml(String(value ?? ''))) : escapeHtml(String(value ?? ''));
}

// Compares the editor's fields with the instance's stored survey, ignoring markup the server's
// sanitizer may have normalized. Any difference means the editor holds unposted changes, so a
// form built from the server copy would not be what the user is looking at.
// An older instance returns no required/other/codes, so those are compared only where it does; the
// editor holds null for a code the instance is to make, which matches whatever was made.
function surveyFormMatchesEditor(serverSurvey, fields) {
    const plain = value => _surveyPlainText(value ?? '');
    const shape = survey => JSON.stringify({
        title: plain(survey.title), description: plain(survey.description),
        questions: (survey.questions || []).map(q => ({
            type: q.type, prompt: plain(q.prompt),
            options: q.type === 'text' ? [] : (q.options || []).map(plain),
        })),
    });
    if (shape(serverSurvey) !== shape(fields)) return false;
    return (fields.questions || []).every((question, index) => {
        const stored = serverSurvey.questions[index];
        if (typeof stored.required === 'boolean' && stored.required !== !!question.required) return false;
        if (typeof stored.other === 'boolean' && stored.other !== !!(question.other && question.type !== 'text')) return false;
        if (!stored.codes || !question.codes) return true;
        return question.codes.every((code, at) => !code || code === stored.codes[at]);
    });
}

// survey: the instance's stored definition (id, title, description, url, questions with ids).
// Returns the complete form HTML, with no script in it.
// Choices are submitted as codes, or as positions when an older instance returns no codes.
// "Other" is submitted as the reserved code _other, with its text in q{id}_other.
// Browsers can't enforce "required" on a checkbox group, so there the instance's check applies.
function buildSurveyFormHtml(survey, { instance }) {
    const action = `${instance}/s/${encodeURIComponent(survey.id)}`;
    const formId = `clist-survey-${String(survey.id).replace(/[^A-Za-z0-9_-]/g, '')}`;
    const parts = [`<form id="${formId}" class="clist-survey-form" method="post" action="${escapeHtml(action)}">`];
    if (survey.title) parts.push(`<h3>${escapeHtml(survey.title)}</h3>`);
    if (survey.description) parts.push(`<p>${escapeHtml(survey.description)}</p>`);
    // one fieldset per question, with the instance's own q{id} field names
    (survey.questions || []).forEach((q, index) => {
        const name = `q${q.id}`;
        const required = q.required ? ' required' : '';
        parts.push('<fieldset>', `<legend>${index + 1}. ${_surveyFormHtmlText(q.prompt)}${q.required ? ' (required)' : ''}</legend>`);
        if (q.type === 'text') {
            parts.push(`<textarea name="${name}" rows="3" cols="40"${required}></textarea>`);
        } else {
            const inputType = q.type === 'multiple' ? 'checkbox' : 'radio';
            (q.options || []).forEach((option, optionIndex) => {
                const value = escapeHtml(String(q.codes?.[optionIndex] ?? optionIndex));
                parts.push(`<label style="display:block"><input type="${inputType}" name="${name}" value="${value}"${inputType === 'radio' ? required : ''}> ${_surveyFormHtmlText(option)}</label>`);
            });
            if (q.other) {
                parts.push(`<div><label><input type="${inputType}" name="${name}" value="_other"${inputType === 'radio' ? required : ''}> Other (please specify):</label> `
                    + `<input type="text" name="${name}_other" aria-label="Other, please specify"></div>`);
            }
        }
        parts.push('</fieldset>');
    });
    parts.push('<p><button type="submit">Submit</button></p>', '</form>');
    return parts.join('\n');
}

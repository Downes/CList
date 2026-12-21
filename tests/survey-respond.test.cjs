// Take survey / Preview in the Read pane: link parsing, the anonymous submit, the required-answer
// check, the respondent view's answers, and the controller's preview-sends-nothing guarantee.
const {scriptPath}=require('./helpers/script-paths.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Element } = require('./helpers/account-fixture.cjs');
const source = name => fs.readFileSync(scriptPath(name + '.js'), 'utf8');

// Only the two survey-link helpers from utilities.js (the rest needs a browser).
function linkHelpers() {
    const text = source('utilities');
    const start = text.indexOf('function parseSurveyLink');
    const end = text.indexOf('// ====', start);
    const ctx = vm.createContext({ URL });
    vm.runInContext(text.slice(start, end), ctx);
    return ctx;
}

function fixture({ fetchReply = { ok: true, message: 'Thanks!' }, status = 200 } = {}) {
    const fetches = [], feed = new Element('div');
    const surfaces = [];
    const ctx = vm.createContext({
        window: { CList: { ui: { view: { feedContainer: feed } }, readers: {} } },
        console: { error() {}, log() {} },
        URL,
        document: { createElement: tag => new Element(tag), getElementById: () => null },
        escapeHtml: value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;'),
        SafeHtml: class SafeHtml { constructor(value) { this.value = value; } toString() { return this.value; } },
        showStatusMessage() {}, showErrorModal() {}, showModal() {}, buildDialogModal() {},
        showServiceError: (container, title, message) => { container.textContent = `${title}: ${message}`; },
        surveyShareUrl: (instance, survey) => `${instance}/s/${survey.id}`,
        fetch: async (url, options) => {
            fetches.push({ url, options });
            return { ok: status < 400, status, json: async () => fetchReply };
        },
        captureReaderSurface: mode => {
            const surface = { mode, current: true };
            surfaces.push(surface);
            return { isCurrent: () => surface.current, commit: callback => { if (surface.current) callback(); } };
        },
    });
    for (const name of ['survey-form', 'survey-view', 'survey-read']) vm.runInContext(source(name), ctx);
    ctx.parseSurveyLink = linkHelpers().parseSurveyLink;
    return { ctx, fetches, feed, surfaces };
}

const SURVEY = { id: 'abc1234567', title: 'Pets', description: 'About pets', is_open: true, questions: [
    { id: 11, type: 'single', prompt: 'Cat or dog?', options: ['Cat', 'Dog'], codes: ['cat', 'dog'], required: true, other: true },
    { id: 12, type: 'multiple', prompt: 'Which?', options: ['A', 'B'], codes: null, required: false, other: false },
    { id: 13, type: 'text', prompt: 'Why?', options: null, codes: null, required: true, other: false },
] };

const all = (node, tag) => node.querySelectorAll(tag);

test('survey links are recognized by address, with or without .json, and found inside post text', () => {
    const { parseSurveyLink, findSurveyLink } = linkHelpers();
    assert.deepEqual({ ...parseSurveyLink(' https://survey.mooc.ca/s/0123456789abcdef0123456789abcdef ') },
        { instance: 'https://survey.mooc.ca', id: '0123456789abcdef0123456789abcdef', url: 'https://survey.mooc.ca/s/0123456789abcdef0123456789abcdef' });
    assert.equal(parseSurveyLink('https://survey.mooc.ca/s/abc1234567.json').id, 'abc1234567');
    assert.equal(parseSurveyLink('https://example.com/s/abc'), null); // too short to be an id
    assert.equal(parseSurveyLink('https://www.dropbox.com/s/abc1234567/file.pdf'), null);
    assert.equal(parseSurveyLink('javascript:alert(1)//s/abc1234567'), null);
    assert.equal(parseSurveyLink('not a link'), null);
    assert.equal(findSurveyLink('https://blog.test/post', '<p>Answer <a href="https://survey.mooc.ca/s/abc1234567">here</a>.</p>').id, 'abc1234567');
    assert.equal(findSurveyLink('see https://survey.mooc.ca/s/abc1234567.').id, 'abc1234567');
    assert.equal(findSurveyLink('https://blog.test/post', ''), null);
});

test('a response is sent as JSON with no credentials and no Authorization header', async () => {
    const f = fixture();
    const message = await f.ctx.submitSurveyResponse('https://survey.test', 'abc1234567', { q11: 'cat' });
    assert.equal(message, 'Thanks!');
    const { url, options } = f.fetches[0];
    assert.equal(url, 'https://survey.test/s/abc1234567');
    assert.equal(options.method, 'POST');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.headers.Authorization, undefined);
    assert.deepEqual(JSON.parse(options.body), { answers: { q11: 'cat' } });
});

test('the instance\'s own refusal message is what the respondent sees', async () => {
    const f = fixture({ status: 409, fetchReply: { ok: false, error: 'closed', message: 'This survey is closed.' } });
    await assert.rejects(f.ctx.submitSurveyResponse('https://survey.test', 'x', {}), error => error.message === 'This survey is closed.' && error.status === 409);
});

test('required answers follow the instance\'s rule, including Other text', () => {
    const f = fixture();
    const missing = answers => Array.from(f.ctx.surveyUnansweredRequired(SURVEY, answers), q => q.id);
    assert.deepEqual(missing({}), [11, 13]);
    assert.deepEqual(missing({ q11: 'dog', q13: '  ' }), [13]);
    assert.deepEqual(missing({ q11_other: 'Ferret', q13: 'Because' }), []);
    assert.deepEqual(missing({ q11: '_other', q13: 'Because' }), []);
    assert.equal(f.ctx.surveyUnansweredMessage(SURVEY, f.ctx.surveyUnansweredRequired(SURVEY, {})), 'Please answer: 1. Cat or dog?; 3. Why?');
});

test('a draft gets numbered questions for preview, keeping any ids it already has', () => {
    const f = fixture();
    const preview = f.ctx.surveyPreviewFromFields({ title: 'T', is_open: false, questions: [{ type: 'text' }, { id: 7, type: 'text' }] });
    assert.deepEqual(Array.from(preview.questions, q => q.id), [1, 7]);
    assert.equal(preview.is_open, true);
});

test('Take: the form reads codes (or positions when there are none) and sends after the required check', async () => {
    const f = fixture();
    await f.ctx.surveyOpenRespondForm(async () => SURVEY, 'https://survey.test');
    assert.equal(f.surfaces[0].mode, 'survey-respond');
    const inputs = all(f.feed, 'input'), text = all(f.feed, 'textarea')[0];
    const submit = all(f.feed, 'button').find(button => button.textContent === 'Submit');
    assert.match(f.feed.textContent, /Your answers go to survey\.test\. CList does not send your name or account\./);
    submit.click();
    assert.match(all(f.feed, 'p').find(p => p.className === 'error-message').textContent, /Please answer: 1\. Cat or dog\?; 3\. Why\?/);
    assert.equal(f.fetches.length, 0);
    inputs[0].checked = true;          // Cat
    inputs[5].checked = true;          // B (no codes: position 1); inputs[3] is the Other text box
    text.value = 'Because';
    await submit.click();
    assert.deepEqual(JSON.parse(f.fetches[0].options.body), { answers: { q11: 'cat', q12: [1], q13: 'Because' } });
    assert.equal(all(f.feed, 'fieldset').length, 0); // sent: only the confirmation stays
    assert.match(f.feed.textContent, /Thanks!/);
});

test('Preview checks answers but never sends anything', async () => {
    const f = fixture();
    await f.ctx.surveyOpenRespondForm(async () => SURVEY, '', { preview: true });
    assert.equal(f.surfaces[0].mode, 'survey-preview');
    const inputs = all(f.feed, 'input');
    const check = all(f.feed, 'button').find(button => button.textContent === 'Check answers');
    inputs[2].checked = true;          // Other, no text: allowed
    all(f.feed, 'textarea')[0].value = 'x';
    await check.click();
    assert.equal(f.fetches.length, 0);
    assert.match(f.feed.textContent, /These answers would be accepted\. Nothing was sent\./);
    assert.equal(all(f.feed, 'fieldset').length, 3); // the form stays for more testing
});

test('a closed survey shows its questions with no Submit button', async () => {
    const f = fixture();
    await f.ctx.surveyOpenRespondForm(async () => ({ ...SURVEY, is_open: false }), 'https://survey.test');
    assert.match(f.feed.textContent, /This survey is closed to responses\./);
    assert.equal(all(f.feed, 'button').length, 0);
});

test('a load failure is shown in the pane, and a stale load does not render', async () => {
    const f = fixture();
    await f.ctx.surveyOpenRespondForm(async () => { throw new Error('This survey was not found'); }, 'https://survey.test');
    assert.match(f.feed.textContent, /Could not open survey: This survey was not found/);
    let release;
    const pending = f.ctx.surveyOpenRespondForm(() => new Promise(resolve => { release = resolve; }), 'https://survey.test');
    f.surfaces.at(-1).current = false;
    release(SURVEY);
    await pending;
    assert.equal(all(f.feed, 'fieldset').length, 0);
});

test('prompts and options go through the sanitizer; the title stays plain text', async () => {
    const f = fixture();
    f.ctx.window.sanitizeHtml = value => value.replace(/<script[^>]*>.*?<\/script>/g, '');
    await f.ctx.surveyOpenRespondForm(async () => ({ ...SURVEY, title: '<b>T</b>',
        questions: [{ id: 1, type: 'single', prompt: 'Hi<script>x()</script>', options: ['<i>A</i>'], codes: ['a'] }] }), 'https://survey.test');
    assert.equal(all(f.feed, 'h3')[0].textContent, '<b>T</b>');
    assert.equal(all(f.feed, 'script').length, 0);
    assert.equal(all(f.feed, 'i').length, 1);
});

test('responses never carry the CList sign-in, even when a survey asks for it', async () => {
    const f = fixture();
    f.ctx.surveyAuthToken = () => 'tok123';
    const answer = async survey => {
        f.feed.innerHTML = '';
        await f.ctx.surveyOpenRespondForm(async () => survey, 'https://survey.test');
        all(f.feed, 'textarea')[0].value = 'Because';
        all(f.feed, 'input')[0].checked = true;
        await all(f.feed, 'button').find(button => button.textContent === 'Submit').click();
    };
    await answer(SURVEY);
    // A remote survey can't make CList send a credential by claiming to need one.
    await answer({ ...SURVEY, require_signin: true });
    assert.equal(f.fetches.length, 2);
    for (const { options } of f.fetches) {
        assert.equal(options.headers.Authorization, undefined);
        assert.equal(options.credentials, 'omit');
    }
});

test('"already answered" from the instance reaches the respondent', async () => {
    const f = fixture({ status: 409, fetchReply: { ok: false, error: 'Already answered', message: 'You have already answered this survey.' } });
    await f.ctx.surveyOpenRespondForm(async () => SURVEY, 'https://survey.test');
    all(f.feed, 'textarea')[0].value = 'Because';
    all(f.feed, 'input')[0].checked = true;
    await all(f.feed, 'button').find(button => button.textContent === 'Submit').click();
    assert.match(f.feed.textContent, /You have already answered this survey\./);
    assert.equal(all(f.feed, 'fieldset').length, 3);
});

const {scriptPath}=require('./helpers/script-paths.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Element } = require('./helpers/account-fixture.cjs');
const source = name => fs.readFileSync(scriptPath(name + '.js'), 'utf8');

const INSTANCE = 'https://survey.test';

function fixture() {
    const CList = { ui: { copyToClipboard() {} }, readers: {} };
    const statusMessages = [], errorModals = [], dialogs = [];
    const ctx = vm.createContext({
        window: { CList },
        console: { error() {}, log() {} },
        document: { createElement: tag => new Element(tag), getElementById: () => null },
        escapeHtml: value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;'),
        SafeHtml: class SafeHtml { constructor(value) { this.value = value; } toString() { return this.value; } },
        showStatusMessage: message => statusMessages.push(message),
        showErrorModal: (message, opts) => errorModals.push({ message, opts }),
        showModal: () => {},
        buildDialogModal: (title, body, buttons) => dialogs.push({ title, body, buttons }),
        listSurveys: async () => [],
        deleteSurvey: async () => {},
        getSurveyResults: async () => ({}),
        surveyShareUrl: (instance, survey) => `${instance}/s/${survey.id}`,
        surveyExportCsvUrl: () => 'https://export.test',
        createSurveyEditorView: () => ({ renderResults() {} }),
        surveyLoadSurveyIntoEditor: async () => {},
        surveyAddQuestionToEditor: async () => {},
    });
    vm.runInContext(source('survey-read'), ctx);
    return { ctx, CList, statusMessages, errorModals, dialogs };
}

function renderContext(instance, isCurrent = () => true) {
    const rendered = [];
    return {
        context: {
            account: { instance },
            isCurrent,
            render: async (rawItems, { normalize }) => {
                for (const raw of rawItems) rendered.push(await normalize(raw));
            },
        },
        rendered,
    };
}

test('reading a survey account lists only the surveys, one entry each, with no question entries', async () => {
    const f = fixture();
    const survey1 = { id: '1', title: 'Pets', description: '<p>About <b>pets</b></p>', is_open: true, questions: [
        { type: 'text', prompt: 'Favorite pet?' },
    ] };
    const survey2 = { id: '2', title: 'Empty', is_open: false, questions: [] };
    f.ctx.listSurveys = async () => [survey1, survey2];
    const { context, rendered } = renderContext(INSTANCE);

    await vm.runInContext('_surveyLoadList', f.ctx)(context);

    assert.equal(rendered.length, 2);
    assert.deepEqual(rendered.map(item => item.title), ['Pets', 'Empty']);
    assert.ok(rendered.every(item => item.surveyRow === 'list'));
    // Description is shown as plain text (HTML stripped); no counts/status metadata.
    assert.equal(rendered[0].desc, 'About pets');
    assert.equal(rendered[1].desc, '');
    assert.equal(rendered[0].full_content, undefined);
    // "Write about this" in another editor quotes the survey title, linked via reference.url.
    assert.equal(rendered[0].referenceExtra.summary, 'Pets');
    assert.equal(rendered[0].referenceExtra.surveyRow, 'list');
    assert.equal(rendered[0].referenceExtra.instance, INSTANCE);
});

test('a long description is truncated on the list entry', async () => {
    const f = fixture();
    f.ctx.listSurveys = async () => [{ id: '1', title: 'Long', description: 'x'.repeat(500), questions: [] }];
    const { context, rendered } = renderContext(INSTANCE);

    await vm.runInContext('_surveyLoadList', f.ctx)(context);

    assert.ok(rendered[0].desc.length <= 200);
    assert.ok(rendered[0].desc.endsWith('\u2026'));
});

test('the detail view shows the survey content entry followed by each question as its own entry', async () => {
    const f = fixture();
    const survey = { id: '1', title: 'Pets', description: 'About pets', is_open: true, questions: [
        { type: 'text', prompt: 'Favorite <i>pet</i>?' },
        { type: 'single', prompt: 'Dog or cat?', options: ['Dog', 'Cat'] },
    ] };
    const { context, rendered } = renderContext(INSTANCE);

    await vm.runInContext('_surveyShowDetail', f.ctx)(survey, INSTANCE, context);

    assert.equal(rendered.length, 3);
    assert.equal(rendered[0].surveyRow, 'content');
    assert.equal(rendered[0].title, 'Pets');
    assert.equal(rendered[0].desc, 'About pets');
    assert.equal(rendered[0].referenceExtra.summary, 'Pets: About pets');
    assert.equal(rendered[0].referenceExtra.url, `${INSTANCE}/s/1`);
    assert.equal(rendered[1].surveyRow, 'question');
    assert.equal(rendered[1].desc, 'Favorite pet?');
    assert.equal(rendered[1].expandOnTitleClick, true);
    assert.ok(rendered[1].full_content instanceof f.ctx.SafeHtml);
    assert.doesNotMatch(rendered[1].full_content.toString(), /<ul>/);
    assert.deepEqual(JSON.parse(JSON.stringify(rendered[1].referenceExtra.question)), survey.questions[0]);
    assert.match(rendered[2].full_content.toString(), /<li>Dog<\/li><li>Cat<\/li>/);
    const urls = rendered.map(item => item.url);
    assert.equal(new Set(urls).size, urls.length);
});

test('the survey title and Expand open the detail view through context.navigate', async () => {
    const f = fixture();
    const survey = { id: '1', title: 'Pets', questions: [{ type: 'text', prompt: 'Why?' }] };
    const { context, rendered } = renderContext(INSTANCE);
    context.navigate = load => load(context);
    const row = new Element('div');
    row.appendChild(Object.assign(new Element('span'), { className: 'entry-title-toggle' }));
    row.appendChild(Object.assign(new Element('div'), { className: 'service-status-actions' }));

    vm.runInContext('bindSurveyRow', f.ctx)({ surveyRow: 'list', survey, instance: INSTANCE }, row, context);
    const buttons = row.querySelectorAll('button');
    assert.deepEqual(buttons.map(button => button.title), ['Expand', 'Load into editor', 'Preview (try the form; nothing is sent)', 'View results', 'Copy link', 'Delete']);

    await buttons[0].onclick();
    assert.deepEqual(rendered.map(item => item.surveyRow), ['content', 'question']);

    rendered.length = 0;
    row.querySelector('.entry-title-toggle').onclick();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(rendered.map(item => item.surveyRow), ['content', 'question']);
});

test('the detail content entry offers Back to the survey list', async () => {
    const f = fixture();
    f.ctx.listSurveys = async () => [{ id: '1', title: 'Pets', questions: [] }, { id: '2', title: 'Two', questions: [] }];
    const { context, rendered } = renderContext(INSTANCE);
    context.navigate = load => load(context);
    const row = new Element('div');
    row.appendChild(Object.assign(new Element('div'), { className: 'service-status-actions' }));

    vm.runInContext('bindSurveyRow', f.ctx)({ surveyRow: 'content', survey: { id: '1' }, instance: INSTANCE }, row, context);
    const buttons = row.querySelectorAll('button');
    assert.deepEqual(buttons.map(button => button.title), ['Back to survey list', 'Load into editor', 'Preview (try the form; nothing is sent)']);
    await buttons[0].onclick();
    assert.deepEqual(rendered.map(item => item.title), ['Pets', 'Two']);
});

test('a stale (no-longer-current) read never reaches render', async () => {
    const f = fixture();
    f.ctx.listSurveys = async () => [{ id: '1', title: 'Pets', questions: [{ type: 'text', prompt: 'Why?' }] }];
    const { context, rendered } = renderContext(INSTANCE, () => false);

    await vm.runInContext('_surveyLoadList', f.ctx)(context);

    assert.equal(rendered.length, 0);
});

test('bindRow wires only "Add to editor" for a question entry, reusing surveyAddQuestionToEditor', async () => {
    const f = fixture();
    const added = [];
    f.ctx.surveyAddQuestionToEditor = async question => added.push(question);
    const row = new Element('div');
    row.appendChild(Object.assign(new Element('div'), { className: 'service-status-actions' }));
    const question = { type: 'text', prompt: 'Why?' };
    const item = { surveyRow: 'question', survey: { id: '1' }, instance: INSTANCE, question, questionIndex: 0 };

    vm.runInContext('bindSurveyRow', f.ctx)(item, row, { isCurrent: () => true });

    const buttons = row.querySelectorAll('button');
    assert.equal(buttons.length, 1);
    assert.equal(buttons[0].title, 'Add this question to the open survey editor');
    await buttons[0].onclick();
    assert.deepEqual(added, [question]);
});

test('a question row\'s action does nothing once the row is no longer connected (stale callback guard)', async () => {
    const f = fixture();
    const added = [];
    f.ctx.surveyAddQuestionToEditor = async question => added.push(question);
    const row = new Element('div');
    row.appendChild(Object.assign(new Element('div'), { className: 'service-status-actions' }));
    const item = { surveyRow: 'question', survey: { id: '1' }, instance: INSTANCE, question: { prompt: 'Why?' }, questionIndex: 0 };

    vm.runInContext('bindSurveyRow', f.ctx)(item, row, { isCurrent: () => true });
    row.remove();
    row.isConnected = false;
    const buttons = row.querySelectorAll('button');
    await buttons[0].onclick();

    assert.deepEqual(added, []);
});

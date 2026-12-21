const {scriptPath}=require('./helpers/script-paths.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Element } = require('./helpers/account-fixture.cjs');
const source = name => fs.readFileSync(scriptPath(name + '.js'), 'utf8');

// Like account-fixture.cjs's Element, but querySelector(All) also understands the one
// attribute/pseudo selector survey.js's destination-chooser modal actually uses:
// 'input[name="survey-destination"]:checked'. Everything else falls through to the base
// #id/.class/tagname matching the shared Element class already provides.
function element(tag = 'div') {
    const el = new Element(tag);
    el.classList = {
        add(name) { el.className = [...new Set((el.className || '').split(' ').concat(name))].join(' '); },
        remove(name) { el.className = (el.className || '').split(' ').filter(x => x !== name).join(' '); },
        contains(name) { return (el.className || '').split(' ').includes(name); },
        toggle(name) { this.contains(name) ? this.remove(name) : this.add(name); },
    };
    const baseAll = Element.prototype.querySelectorAll.bind(el);
    el.querySelectorAll = selector => {
        const match = selector.match(/^input\[name="([^"]+)"\](:checked)?$/);
        if (!match) return baseAll(selector);
        const [, name, checkedOnly] = match;
        const found = [];
        (function visit(node) {
            for (const child of node.children) {
                if (child.tagName === 'input' && child.name === name) found.push(child);
                visit(child);
            }
        })(el);
        return checkedOnly ? found.filter(input => input.checked) : found;
    };
    el.querySelector = selector => el.querySelectorAll(selector)[0] || null;
    return el;
}

const INSTANCE = 'https://survey.test';
const OTHER_INSTANCE = 'https://other-survey.test';

// Builds a sandbox with the real survey-io.js/survey-view.js/survey.js executed against a
// fake fetch, DOM and window.CList. Survey is no longer account-gated: the editor opens with
// no account at all, and Survey accounts only matter as Post destinations (via the mocked
// findAccountsByType) — so, unlike the old fixture, nothing here requires an "active account".
function fixture({ token = 'tok-123', responses = [], accounts = [], pendingContent = null } = {}) {
    const root = element();
    const editorMenu = element(); editorMenu.id = 'editor-menu';
    root.appendChild(editorMenu);
    const calls = [];
    const errors = [], statuses = [], dialogs = [], notices = [], redraws = [];
    let fetchQueue = responses.slice();
    let switchCounter = 0;
    const ctx = {
        window: {
            CList: {
                state: { username: 'stephen', authEpoch: 1 },
                config: { flaskSiteUrl: 'https://kvstore.test' },
                keys: { ACCESS_TOKEN: 'access_token' },
                ui: { view: { writePaneContent: root }, publishing: { notice: text => notices.push(text) } },
                readers: {},
            },
        },
        escapeHtml: text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'),
        populatePostOptions: accounts => redraws.push(accounts),
        console,
        document: {
            getElementById: id => root.querySelector('#' + id),
            createElement: element,
            createTextNode: text => { const node = element('#text'); node.textContent = text; return node; },
        },
        getSiteSpecificCookie: (_site, key) => (key === 'access_token' ? token : null),
        fetch: async (url, opts) => {
            calls.push({ url, ...opts });
            const next = fetchQueue.shift();
            if (!next) throw new Error('unexpected fetch: ' + url);
            if (next.reject) throw next.reject;
            return { ok: next.ok !== false, status: next.status ?? 200, json: async () => next.body ?? {} };
        },
        showStatusMessage: text => statuses.push(text),
        showErrorModal: (message, opts) => errors.push({ message, ...opts }),
        buildDialogModal: (title, body, buttons) => dialogs.push({ title, body, buttons }),
        findAccountsByType: type => (type === 'Survey' ? accounts.map(account => ({ account, parsedValue: account })) : []),
        switchToEditor: async type => {
            ctx.window.CList.state.editorSwitching = { id: ++switchCounter };
            if (type === 'survey') await vm.runInContext('editorHandlers.survey.initialize()', ctx);
            return true;
        },
        editorHandlers: {},
        currentEditor: null,
        loadPredefinedContent: async type => {
            if (type === 'survey' && pendingContent) {
                const content = pendingContent;
                pendingContent = null;
                await ctx.editorHandlers.survey.loadContent(content);
            }
        },
    };
    vm.createContext(ctx);
    // same order as the index.html survey group
    vm.runInContext(source('survey-account'), ctx);
    vm.runInContext(source('survey-io'), ctx);
    vm.runInContext(source('survey-form'), ctx);
    vm.runInContext(source('survey-view'), ctx);
    vm.runInContext(source('survey'), ctx);
    vm.runInContext(source('survey-read'), ctx);

    return {
        ctx, root, editorMenu, calls, errors, statuses, dialogs, notices, redraws,
        handlers: vm.runInContext('editorHandlers', ctx),
        savers: vm.runInContext('window.CList.savers', ctx),
        panel: () => root.querySelector('#surveyEditorDiv'),
        currentEditor: () => vm.runInContext('currentEditor', ctx),
        queue: res => fetchQueue.push(res),
    };
}

// ── survey-io.js ──

test('listSurveys sends a Bearer GET to the given instance and returns the parsed body', async () => {
    const f = fixture({ responses: [{ body: [{ id: '1', title: 'A' }] }] });
    const result = await vm.runInContext(`listSurveys('${INSTANCE}')`, f.ctx);
    assert.deepEqual(JSON.parse(JSON.stringify(result)), [{ id: '1', title: 'A' }]);
    assert.equal(f.calls.length, 1);
    assert.equal(f.calls[0].url, 'https://survey.test/api/surveys');
    assert.equal(f.calls[0].method, 'GET');
    assert.equal(f.calls[0].headers.Authorization, 'Bearer tok-123');
});

test('createSurvey POSTs title/description/questions as JSON to the given instance', async () => {
    const f = fixture({ responses: [{ body: { id: '2' }, status: 201 }] });
    await vm.runInContext(
        `createSurvey('${INSTANCE}', {title: 'T', description: 'D', questions: [{type: 'text', prompt: 'Q'}]})`, f.ctx);
    assert.equal(f.calls[0].url, 'https://survey.test/api/surveys');
    assert.equal(f.calls[0].method, 'POST');
    assert.deepEqual(JSON.parse(f.calls[0].body), { title: 'T', description: 'D', questions: [{ type: 'text', prompt: 'Q' }] });
});

test('updateSurvey PUTs to /api/surveys/{id} on the given instance with the given patch', async () => {
    const f = fixture({ responses: [{ body: { id: '5' } }] });
    await vm.runInContext(`updateSurvey('${INSTANCE}', '5', {title: 'New'})`, f.ctx);
    assert.equal(f.calls[0].url, 'https://survey.test/api/surveys/5');
    assert.equal(f.calls[0].method, 'PUT');
    assert.deepEqual(JSON.parse(f.calls[0].body), { title: 'New' });
});

test('deleteSurvey DELETEs and tolerates a 204 empty body', async () => {
    const f = fixture({ responses: [{ status: 204 }] });
    const result = await vm.runInContext(`deleteSurvey('${INSTANCE}', '5')`, f.ctx);
    assert.equal(f.calls[0].method, 'DELETE');
    assert.deepEqual(JSON.parse(JSON.stringify(result)), {});
});

test('a failing request throws with .status and the server error message', async () => {
    const f = fixture({ responses: [{ ok: false, status: 404, body: { error: 'not found' } }] });
    await assert.rejects(vm.runInContext(`getSurvey('${INSTANCE}', 'missing')`, f.ctx), error => {
        assert.equal(error.message, 'not found');
        assert.equal(error.status, 404);
        return true;
    });
});

test('with no access token, every request throws a 401 before fetch is called', async () => {
    const f = fixture({ token: null });
    await assert.rejects(vm.runInContext(`listSurveys('${INSTANCE}')`, f.ctx), error => {
        assert.equal(error.status, 401);
        return true;
    });
    assert.equal(f.calls.length, 0);
});

test('surveyExportCsvUrl carries the access token as a query param, for the given instance', () => {
    const f = fixture({ token: 'abc def' });
    const url = vm.runInContext(`surveyExportCsvUrl('${INSTANCE}', '9')`, f.ctx);
    assert.equal(url, 'https://survey.test/api/surveys/9/export.csv?token=abc%20def');
});

test('surveyShareUrl prefers the server-provided url, falling back to a constructed /s/{id} on the given instance', () => {
    const f = fixture();
    assert.equal(vm.runInContext(`surveyShareUrl('${INSTANCE}', {id: '1', url: 'https://survey.test/s/1'})`, f.ctx), 'https://survey.test/s/1');
    assert.equal(vm.runInContext(`surveyShareUrl('${INSTANCE}', {id: '7'})`, f.ctx), 'https://survey.test/s/7');
});

// ── editorHandlers.survey: standalone, account-free editor ──

test('editorHandlers.survey is not account-gated and carries the Survey schema', () => {
    const f = fixture();
    assert.equal(f.handlers.survey.requiresAccount, undefined);
    const schema = vm.runInContext('window.CList.schemas.Survey', f.ctx);
    assert.equal(schema.type, 'Survey');
    assert.equal(schema.instanceFromKey, true);
    // 'r' (not 'e'): Survey has no requiresAccount gate, so the permission that matters
    // is the one that makes the account show up in the Read pane (reader.js).
    assert.equal(schema.fields.find(field => field.key === 'permissions').default, 'r');
});

test('initialize() opens a New Survey form directly, with no account and no network call', async () => {
    const f = fixture();
    const writeTags = element(); writeTags.id = 'write-tags';
    const writeTitleRow = element(); writeTitleRow.id = 'write-title-row';
    f.root.appendChild(writeTags);
    f.root.appendChild(writeTitleRow);

    await f.handlers.survey.initialize();

    assert.equal(writeTags.style.display, 'none');
    assert.equal(writeTitleRow.style.display, 'none');
    const panel = f.panel();
    assert.ok(panel, 'surveyEditorDiv should be appended to writePaneContent');
    assert.equal(panel.style.display, 'block');
    assert.equal(panel.querySelector('h3').textContent, 'New Survey');
    assert.equal(f.calls.length, 0, 'opening a fresh editor must not touch the network');
    assert.equal(f.currentEditor(), 'survey');
});

test('contentTypes/fileExtension mark Survey as a local-save/load candidate', () => {
    const f = fixture();
    assert.deepEqual(JSON.parse(JSON.stringify(f.handlers.survey.contentTypes)), ['application/vnd.clist.survey+json']);
    // Double extension per the <title>.survey.json convention, so a saved survey is
    // identifiable by extension alone even without opening it.
    assert.equal(f.handlers.survey.fileExtension, 'survey.json');
});

test('getContent throws a clear error before any survey form has been opened', () => {
    const f = fixture();
    assert.throws(() => f.handlers.survey.getContent(), /Open a survey .* to save a local copy/);
});

test('getContent serializes the open New Survey form, tagged with the clist-survey-v1 format', async () => {
    const f = fixture();
    await f.handlers.survey.initialize();
    const panel = f.panel();
    panel.querySelectorAll('input')[0].value = 'Draft title';
    panel.querySelectorAll('button').find(b => b.textContent === 'Add question').onclick();
    const prompt = panel.querySelectorAll('input').find(el => el.placeholder === 'Question prompt');
    prompt.value = 'How are you?'; prompt.oninput();

    const saved = JSON.parse(f.handlers.survey.getContent());
    assert.equal(saved.format, 'clist-survey-v1');
    assert.equal(saved.id, undefined); // never posted to any instance, so no id yet
    assert.equal(saved.title, 'Draft title');
    assert.deepEqual(saved.questions, [{ type: 'single', prompt: 'How are you?', options: [] }]);
});

test('loadContent reopens the form pre-filled from a valid local survey file, as an Edit when it carries an id', async () => {
    const f = fixture();
    await f.handlers.survey.initialize();
    const value = JSON.stringify({ format: 'clist-survey-v1', id: '42', instance: INSTANCE, title: 'Reloaded',
        description: 'From a file', is_open: false, questions: [{ type: 'text', prompt: 'Why?' }] });

    f.handlers.survey.loadContent({ type: 'application/vnd.clist.survey+json', value });

    const panel = f.panel();
    assert.equal(panel.querySelector('h3').textContent, 'Edit Survey');
    assert.equal(panel.querySelectorAll('input')[0].value, 'Reloaded');
    assert.equal(JSON.parse(f.handlers.survey.getContent()).id, '42');
    assert.equal(JSON.parse(f.handlers.survey.getContent()).instance, INSTANCE);
});

test('initialize() delivers content carried via switchToEditor/loadPredefinedContent instead of leaving the form blank', async () => {
    const value = JSON.stringify({ format: 'clist-survey-v1', id: '7', instance: INSTANCE, title: 'Carried In',
        description: 'From a file load', is_open: true, questions: [{ type: 'text', prompt: 'Why?' }] });
    const f = fixture({ pendingContent: { type: 'application/vnd.clist.survey+json', value } });

    await f.handlers.survey.initialize();

    const panel = f.panel();
    assert.equal(panel.querySelector('h3').textContent, 'Edit Survey');
    assert.equal(panel.querySelectorAll('input')[0].value, 'Carried In');
    assert.equal(JSON.parse(f.handlers.survey.getContent()).id, '7');
});

test('loadContent opens a New Survey form (not Edit) for a draft that was never posted to any instance', async () => {
    const f = fixture();
    await f.handlers.survey.initialize();
    const value = JSON.stringify({ format: 'clist-survey-v1', title: 'Untitled draft', description: '', is_open: true, questions: [] });

    f.handlers.survey.loadContent({ type: 'application/vnd.clist.survey+json', value });

    const panel = f.panel();
    assert.equal(panel.querySelector('h3').textContent, 'New Survey');
    assert.equal(JSON.parse(f.handlers.survey.getContent()).id, undefined);
});

test('loadContent rejects malformed/unrecognized content with an error modal instead of throwing or rendering garbage', () => {
    const f = fixture();
    for (const value of ['not json at all', JSON.stringify({ title: 'No questions array' }), JSON.stringify([1, 2, 3])]) {
        f.handlers.survey.loadContent({ type: 'application/vnd.clist.survey+json', value });
    }
    assert.equal(f.errors.length, 3);
    assert.ok(f.errors.every(e => e.title === 'Could not load survey'));
});

// ── Posting: destination resolution ──

test('posting with no Survey accounts configured shows an error modal and never calls fetch', async () => {
    const f = fixture({ accounts: [] });
    await f.handlers.survey.initialize();
    const panel = f.panel();
    panel.querySelectorAll('input')[0].value = 'My survey';
    panel.querySelectorAll('button').find(b => b.textContent === 'Post').onclick();
    await new Promise(resolve => setImmediate(resolve));

    assert.equal(f.calls.length, 0);
    assert.equal(f.errors.length, 1);
    assert.equal(f.errors[0].title, 'Cannot post');
    assert.equal(f.dialogs.length, 0);
});

test('posting with exactly one Survey account configured posts directly, with no destination prompt', async () => {
    const f = fixture({ accounts: [{ instance: INSTANCE, title: 'Only' }], responses: [{ body: { id: '9' }, status: 201 }] });
    await f.handlers.survey.initialize();
    const panel = f.panel();
    panel.querySelectorAll('input')[0].value = 'Created';
    panel.querySelectorAll('button').find(b => b.textContent === 'Post').onclick();
    await new Promise(resolve => setImmediate(resolve));

    assert.equal(f.dialogs.length, 0);
    assert.equal(f.calls[0].method, 'POST');
    assert.equal(f.calls[0].url, 'https://survey.test/api/surveys');
    assert.equal(JSON.parse(f.calls[0].body).title, 'Created');
    assert.ok(f.statuses.includes('Survey posted.'));
    assert.equal(f.panel().querySelector('h3').textContent, 'Edit Survey'); // now carries the returned id
});

test('posting with multiple Survey accounts configured prompts a destination chooser; the chosen instance receives the POST', async () => {
    const f = fixture({
        accounts: [{ instance: INSTANCE, title: 'Mine' }, { instance: OTHER_INSTANCE, title: 'Other' }],
        responses: [{ body: { id: '9' }, status: 201 }],
    });
    await f.handlers.survey.initialize();
    const panel = f.panel();
    panel.querySelectorAll('input')[0].value = 'Created';
    panel.querySelectorAll('button').find(b => b.textContent === 'Post').onclick();

    assert.equal(f.dialogs.length, 1);
    assert.equal(f.dialogs[0].title, 'Choose where to post this survey');
    assert.equal(f.calls.length, 0); // nothing sent until a destination is chosen

    const radios = f.dialogs[0].body.querySelectorAll('input[name="survey-destination"]');
    radios.forEach(radio => { radio.checked = false; });
    radios[1].checked = true; // the "Other" instance
    f.dialogs[0].buttons.find(b => b.label === 'Post').onClick(() => {});
    await new Promise(resolve => setImmediate(resolve));

    assert.equal(f.calls[0].url, OTHER_INSTANCE + '/api/surveys');
});

test('cancelling the destination chooser leaves the survey unposted', async () => {
    const f = fixture({
        accounts: [{ instance: INSTANCE, title: 'Mine' }, { instance: OTHER_INSTANCE, title: 'Other' }],
    });
    await f.handlers.survey.initialize();
    const panel = f.panel();
    panel.querySelectorAll('input')[0].value = 'Created';
    panel.querySelectorAll('button').find(b => b.textContent === 'Post').onclick();

    f.dialogs[0].buttons.find(b => b.label === 'Cancel').onClick(() => {});
    await new Promise(resolve => setImmediate(resolve));

    assert.equal(f.calls.length, 0);
    assert.equal(f.errors.length, 0);
});

test('a survey loaded with its own recorded instance posts straight back there, skipping the chooser even with other accounts configured', async () => {
    const f = fixture({
        accounts: [{ instance: OTHER_INSTANCE, title: 'Other' }, { instance: 'https://third-survey.test', title: 'Third' }],
        responses: [{ body: { id: '42' } }],
    });
    await f.handlers.survey.initialize();
    const value = JSON.stringify({ format: 'clist-survey-v1', id: '42', instance: INSTANCE, title: 'Reloaded',
        description: 'From a file', is_open: false, questions: [{ type: 'text', prompt: 'Why?' }] });
    f.handlers.survey.loadContent({ type: 'application/vnd.clist.survey+json', value });

    f.panel().querySelectorAll('button').find(b => b.textContent === 'Post').onclick();
    await new Promise(resolve => setImmediate(resolve));

    assert.equal(f.dialogs.length, 0);
    assert.equal(f.calls[0].url, INSTANCE + '/api/surveys/42');
    assert.equal(f.calls[0].method, 'PUT');
});

test('a 409 on post shows the distinct "Cannot edit questions" error, not the generic one', async () => {
    const f = fixture({
        accounts: [{ instance: INSTANCE, title: 'Mine' }],
        responses: [{ ok: false, status: 409, body: { error: 'Cannot edit questions after responses have been collected; delete responses or create a new survey' } }],
    });
    await f.handlers.survey.initialize();
    const value = JSON.stringify({ format: 'clist-survey-v1', id: '3', instance: INSTANCE, title: 'Has responses', questions: [] });
    f.handlers.survey.loadContent({ type: 'application/vnd.clist.survey+json', value });
    f.panel().querySelectorAll('button').find(b => b.textContent === 'Post').onclick();
    await new Promise(resolve => setImmediate(resolve));

    assert.equal(f.errors.length, 1);
    assert.equal(f.errors[0].title, 'Cannot edit questions');
    assert.match(f.errors[0].message, /create a new survey instead/);
});

// ── Called back into from survey-read.js ──

test('surveyAddQuestionToEditor appends to the already-open form and reports success', async () => {
    const f = fixture();
    await f.handlers.survey.initialize();
    await vm.runInContext('surveyAddQuestionToEditor({type: "text", prompt: "Q?", options: []})', f.ctx);

    const prompts = f.panel().querySelectorAll('input').filter(el => el.placeholder === 'Question prompt');
    assert.ok(prompts.some(el => el.value === 'Q?'));
    assert.ok(f.statuses.includes('Question added to editor.'));
});

test('surveyAddQuestionToEditor switches into the Survey editor first when a different editor is active', async () => {
    const f = fixture();
    f.ctx.currentEditor = 'text'; // simulate some other editor already open
    await vm.runInContext('surveyAddQuestionToEditor({type: "single", prompt: "Switched?", options: ["Y", "N"]})', f.ctx);

    assert.equal(f.currentEditor(), 'survey');
    const prompts = f.panel().querySelectorAll('input').filter(el => el.placeholder === 'Question prompt');
    assert.ok(prompts.some(el => el.value === 'Switched?'));
});

test('surveyLoadSurveyIntoEditor opens the editor (switching if needed) and replaces the open form, tagged with the given instance', async () => {
    const f = fixture();
    f.ctx.currentEditor = null;
    await vm.runInContext(
        `surveyLoadSurveyIntoEditor({id: '9', title: 'Loaded', description: '', is_open: true, questions: []}, '${INSTANCE}')`, f.ctx);

    const panel = f.panel();
    assert.equal(panel.querySelector('h3').textContent, 'Edit Survey');
    assert.equal(panel.querySelectorAll('input')[0].value, 'Loaded');
    const saved = JSON.parse(f.handlers.survey.getContent());
    assert.equal(saved.id, '9');
    assert.equal(saved.instance, INSTANCE);
});

// ── editorHandlers.survey.insertLink: the universal "Write about this" button ──

test('insertLink adds the referenced question to the already-open survey, same as the dedicated button', async () => {
    const f = fixture();
    await f.handlers.survey.initialize();
    await f.handlers.survey.insertLink({
        reference: { surveyRow: 'question', question: { type: 'text', prompt: 'From read pane', options: [] } },
    });

    const prompts = f.panel().querySelectorAll('input').filter(el => el.placeholder === 'Question prompt');
    assert.ok(prompts.some(el => el.value === 'From read pane'));
    assert.ok(f.statuses.includes('Question added to editor.'));
});

test('insertLink on a non-question reference (e.g. a survey-level row) appends the quoted text to the open survey\'s description', async () => {
    const f = fixture();
    await f.handlers.survey.initialize();
    await f.handlers.survey.insertLink({
        content: { type: 'text/plain', value: 'Someone wrote: "Interesting survey."' },
        entryUrl: 'https://example.com',
        reference: { surveyRow: 'content', url: 'https://example.com', title: 'Some article' },
    });

    const desc = f.panel().querySelectorAll('textarea').find(el => !el.placeholder);
    assert.equal(desc.value, 'Someone wrote: "Interesting survey." [https://example.com]');
    assert.ok(f.statuses.includes('Text added to the survey description.'));
});

test('insertLink on a survey-list row loads the survey straight away when the editor is empty', async () => {
    const f = fixture();
    await f.handlers.survey.initialize();
    await f.handlers.survey.insertLink({
        content: { type: 'text/plain', value: '' },
        reference: { surveyRow: 'list', instance: INSTANCE,
            survey: { id: '9', title: 'From list', description: '', is_open: true, questions: [] } },
    });

    assert.equal(f.dialogs.length, 0);
    assert.equal(f.panel().querySelectorAll('input')[0].value, 'From list');
});

test('insertLink on a survey-list row asks before replacing an editor that has content; Cancel keeps it', async () => {
    const f = fixture();
    await f.handlers.survey.initialize();
    f.panel().querySelectorAll('input')[0].value = 'Work in progress';
    const reference = { surveyRow: 'list', instance: INSTANCE,
        survey: { id: '9', title: 'From list', description: '', is_open: true, questions: [] } };

    await f.handlers.survey.insertLink({ content: { type: 'text/plain', value: '' }, reference });
    assert.equal(f.dialogs.length, 1);
    assert.deepEqual(JSON.parse(JSON.stringify(f.dialogs[0].buttons.map(b => b.label))), ['Load survey', 'Cancel']);
    f.dialogs[0].buttons.find(b => b.label === 'Cancel').onClick(() => {});
    assert.equal(f.panel().querySelectorAll('input')[0].value, 'Work in progress');

    await f.handlers.survey.insertLink({ content: { type: 'text/plain', value: '' }, reference });
    f.dialogs[1].buttons.find(b => b.label === 'Load survey').onClick(() => {});
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(f.panel().querySelectorAll('input')[0].value, 'From list');
});

test('surveyAppendTextToEditor appends to existing description text with a blank-line separator', async () => {
    const f = fixture();
    await f.handlers.survey.initialize();
    const desc = f.panel().querySelectorAll('textarea').find(el => !el.placeholder);
    desc.value = 'Existing text.';

    await vm.runInContext('surveyAppendTextToEditor("More text.")', f.ctx);

    assert.equal(desc.value, 'Existing text.\n\nMore text.');
});

test('surveyAppendTextToEditor switches into the Survey editor first when a different editor is active', async () => {
    const f = fixture();
    f.ctx.currentEditor = 'text'; // simulate some other editor already open
    await vm.runInContext('surveyAppendTextToEditor("Switched text.")', f.ctx);

    assert.equal(f.currentEditor(), 'survey');
    const desc = f.panel().querySelectorAll('textarea').find(el => !el.placeholder);
    assert.equal(desc.value, 'Switched text.');
});

// ── Generic Save panel entry: "Post to Survey account" ──

test('the "Post to Survey account" saver is only visible while the Survey editor is open, a form exists, and at least one Survey account is configured', async () => {
    const f = fixture({ accounts: [] });
    const saver = f.savers.find(s => s.label === 'Post to Survey account');
    assert.ok(saver);
    assert.equal(saver.visible(), false); // no editor open yet

    await f.handlers.survey.initialize();
    assert.equal(saver.visible(), false); // editor open, but no Survey accounts

    f.ctx.findAccountsByType = type => (type === 'Survey' ? [{ account: {}, parsedValue: { instance: INSTANCE } }] : []);
    assert.equal(saver.visible(), true);
});

test('the "Post to Survey account" saver posts the open form and reports saved/cancelled outcomes', async () => {
    const single = fixture({ accounts: [{ instance: INSTANCE, title: 'Mine' }], responses: [{ body: { id: '1' }, status: 201 }] });
    await single.handlers.survey.initialize();
    single.panel().querySelectorAll('input')[0].value = 'Saved via panel';
    const saverSingle = single.savers.find(s => s.label === 'Post to Survey account');
    const result = await saverSingle.save();
    assert.deepEqual(JSON.parse(JSON.stringify(result)), { status: 'saved' });
    assert.equal(single.calls[0].method, 'POST');

    const multi = fixture({ accounts: [{ instance: INSTANCE, title: 'Mine' }, { instance: OTHER_INSTANCE, title: 'Other' }] });
    await multi.handlers.survey.initialize();
    const saverMulti = multi.savers.find(s => s.label === 'Post to Survey account');
    const pending = saverMulti.save();
    multi.dialogs[0].buttons.find(b => b.label === 'Cancel').onClick(() => {});
    assert.deepEqual(JSON.parse(JSON.stringify(await pending)), { status: 'cancelled', keepOpen: true });
    assert.equal(multi.calls.length, 0);
});

// ── survey-form.js + Post panel ("Publish as form") ──

const POSTED = { id: 'abc', instance: INSTANCE, title: 'Lunch <poll>', description: 'Pick one',
    questions: [
        { id: 11, type: 'single', prompt: 'Main?', options: ['Soup', 'Salad & bread'] },
        { id: 12, type: 'multiple', prompt: 'Sides?', options: ['Fries', 'Rice'] },
        { id: 13, type: 'text', prompt: 'Notes?' },
    ] };
const SERVICE_DOC = { specs: { 'https://survey.mooc.ca/spec/survey': [{ version: '1.0', features: ['public-json', 'json-submit'] }] } };

test('buildSurveyFormHtml posts to the instance with q{id} fields, escapes the title, and adds the script only on request', () => {
    const f = fixture();
    f.ctx.posted = POSTED;
    const plain = vm.runInContext(`buildSurveyFormHtml(posted, {instance: '${INSTANCE}'})`, f.ctx);
    assert.match(plain, /<form id="clist-survey-abc" class="clist-survey-form" method="post" action="https:\/\/survey\.test\/s\/abc">/);
    assert.match(plain, /<h3>Lunch &lt;poll&gt;<\/h3>/);
    assert.match(plain, /<input type="radio" name="q11" value="1"> Salad &amp; bread/);
    assert.match(plain, /<input type="checkbox" name="q12" value="0"> Fries/);
    assert.match(plain, /<textarea name="q13"/);
    assert.match(plain, /<button type="submit">Submit<\/button>/);
    assert.doesNotMatch(plain, /<script/);
    const scripted = vm.runInContext(`buildSurveyFormHtml(posted, {instance: '${INSTANCE}', withScript: true})`, f.ctx);
    assert.match(scripted, /<script>[\s\S]*getElementById\("clist-survey-abc"\)[\s\S]*<\/script>$/);
});

test('surveyFormMatchesEditor ignores markup differences but catches changed text or options', () => {
    const f = fixture();
    f.ctx.posted = POSTED;
    assert.equal(vm.runInContext(
        `surveyFormMatchesEditor(posted, {...posted, questions: [{...posted.questions[0], prompt: '<p><b>Main?</b></p>'}, ...posted.questions.slice(1)]})`, f.ctx), true);
    // the editor sends text questions with no options at all; the server may return null
    assert.equal(vm.runInContext(
        `surveyFormMatchesEditor({...posted, questions: posted.questions.map(q => q.type === 'text' ? {...q, options: null} : q)}, posted)`, f.ctx), true);
    assert.equal(vm.runInContext(`surveyFormMatchesEditor(posted, {...posted, title: 'Dinner'})`, f.ctx), false);
    assert.equal(vm.runInContext(
        `surveyFormMatchesEditor(posted, {...posted, questions: [{...posted.questions[0], options: ['Soup']}, ...posted.questions.slice(1)]})`, f.ctx), false);
});

test('surveyServiceFeatures reads the spec features, and an unreachable instance yields []', async () => {
    const f = fixture({ responses: [{ body: SERVICE_DOC }, { reject: new Error('offline') }] });
    const features = await vm.runInContext(`surveyServiceFeatures('${INSTANCE}')`, f.ctx);
    assert.deepEqual(JSON.parse(JSON.stringify(features)), ['public-json', 'json-submit']);
    assert.equal(f.calls[0].url, 'https://survey.test/service');
    const none = await vm.runInContext(`surveyServiceFeatures('${OTHER_INSTANCE}')`, f.ctx);
    assert.deepEqual(JSON.parse(JSON.stringify(none)), []);
});

test('getPostOptions: an unposted survey offers only Survey accounts, with no standard destinations', async () => {
    const f = fixture({ accounts: [{ key: 'k1', instance: INSTANCE, title: 'Mine' }, { key: 'k2', instance: OTHER_INSTANCE, title: 'Other' }] });
    await f.handlers.survey.initialize();
    const options = f.handlers.survey.getPostOptions();
    assert.equal(options.standard, false);
    assert.deepEqual(options.actions.map(a => [a.key, a.label]), [['k1', 'Mine'], ['k2', 'Other']]);
});

test('getPostOptions: a posted survey offers only its own instance, plus standard destinations', async () => {
    const f = fixture({ accounts: [{ key: 'k1', instance: INSTANCE, title: 'Mine' }, { key: 'k2', instance: OTHER_INSTANCE, title: 'Other' }] });
    await f.handlers.survey.initialize();
    f.handlers.survey.loadContent({ value: JSON.stringify({ format: 'clist-survey-v1', ...POSTED }) });
    const options = f.handlers.survey.getPostOptions();
    assert.equal(options.standard, true);
    assert.deepEqual(options.actions.map(a => a.key), ['k1']);
});

test('getPostOptions: an account action posts to that instance and redraws the panel', async () => {
    const f = fixture({ accounts: [{ key: 'k2', instance: OTHER_INSTANCE, title: 'Other' }, { key: 'k1', instance: INSTANCE, title: 'Mine' }],
        responses: [{ body: { id: '9' }, status: 201 }] });
    await f.handlers.survey.initialize();
    f.panel().querySelectorAll('input')[0].value = 'Posted from panel';
    await f.handlers.survey.getPostOptions().actions.find(a => a.key === 'k1').run();
    assert.equal(f.calls[0].url, 'https://survey.test/api/surveys');
    assert.equal(f.dialogs.length, 0); // no destination chooser: the button named it
    assert.equal(f.redraws.length, 1);
    assert.equal(f.handlers.survey.getPostOptions().standard, true);
});

test('getPublicationDraft builds the form from the public copy, with the script when json-submit is offered', async () => {
    const f = fixture({ responses: [{ body: { ...POSTED, is_open: true } }, { body: SERVICE_DOC }] });
    await f.handlers.survey.initialize();
    f.handlers.survey.loadContent({ value: JSON.stringify({ format: 'clist-survey-v1', ...POSTED }) });
    const draft = await f.handlers.survey.getPublicationDraft({ selectedAccountKeys: [], includePageOutput:true });
    assert.equal(f.calls[0].url, 'https://survey.test/s/abc.json');
    assert.equal(f.calls[0].headers.Authorization, undefined);
    assert.equal(draft.title, 'Lunch <poll>');
    assert.match(draft.content, /action="https:\/\/survey\.test\/s\/abc"/);
    assert.match(draft.content, /<script>/);
    assert.equal(draft.pageOutput.type,'text/html');assert.equal(draft.pageOutput.value,draft.content);
    const {pageOutput,...ordinary}=draft;
    assert.deepEqual(JSON.parse(JSON.stringify({ ...ordinary, content: '' })), { title: 'Lunch <poll>', content: '', references: [], tags: [], localPageId: null });
    assert.equal(f.notices.length, 0);
});

test('getPublishContent omits the script and tells the user when the instance lacks json-submit', async () => {
    const f = fixture({ responses: [{ body: { ...POSTED, is_open: true } }, { status: 404, ok: false }] });
    await f.handlers.survey.initialize();
    f.handlers.survey.loadContent({ value: JSON.stringify({ format: 'clist-survey-v1', ...POSTED }) });
    const result = await f.handlers.survey.getPublishContent();
    assert.equal(result.type, 'text/html');
    assert.doesNotMatch(result.value, /<script/);
    assert.equal(f.notices.length, 1);
});

test('publishing as a form is refused for unposted changes, a closed survey, or a never-posted survey', async () => {
    const changed = fixture({ responses: [{ body: { ...POSTED, is_open: true } }] });
    await changed.handlers.survey.initialize();
    changed.handlers.survey.loadContent({ value: JSON.stringify({ format: 'clist-survey-v1', ...POSTED, title: 'Edited' }) });
    await assert.rejects(changed.handlers.survey.getPublicationDraft({}), /haven't been posted/);

    const closed = fixture({ responses: [{ body: { ...POSTED, is_open: false } }] });
    await closed.handlers.survey.initialize();
    closed.handlers.survey.loadContent({ value: JSON.stringify({ format: 'clist-survey-v1', ...POSTED }) });
    await assert.rejects(closed.handlers.survey.getPublishContent(), /closed/);

    const fresh = fixture();
    await fresh.handlers.survey.initialize();
    await assert.rejects(fresh.handlers.survey.getPublicationDraft({}), /before publishing it as a form/);
    assert.equal(fresh.calls.length, 0);
});

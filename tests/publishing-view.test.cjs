const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('publishing view maps data updates to existing progress, success, warning, and failure helpers', () => {
    const calls = [], result = { innerHTML: 'Old results' };
    const context = vm.createContext({ window: { CList: { ui: { view: { postResult: result } } } },
        updatePostProgress: text => calls.push(['progress', text]),
        renderPublishingBusy: value => calls.push(['busy', value]), clearPostProgress: () => calls.push(['finish']),
        renderPublisherProgress: (name, progress) => calls.push(['detail', name, progress.stage]),
        showPublicationSuccess: (name, url) => calls.push(['success', name, url]),
        showPublicationError: (name, error) => calls.push(['failure', name, error]),
        showPostMessage: (container, text) => { assert.equal(container, result); calls.push(['message', text]); },
        showErrorModal: (message, options) => calls.push(['modal', message, options.title]),
    });
    vm.runInContext(fs.readFileSync('js/publishing/publishing-view.js', 'utf8'), context);
    const view = context.window.CList.ui.publishing;
    view.begin(); assert.equal(result.innerHTML, ''); view.setBusy(true);
    for (const status of ['publishing', 'published', 'failed', 'skipped', 'unconfirmed']) {
        view.update({ type: 'destination', result: { status, destination: 'Blog', url: 'https://blog.test', error: 'Failed' } });
    }
    view.update({ type: 'progress', destination: 'Blog', progress: { stage: 'creating-post' } });
    view.update({ type: 'warning', message: 'Truncating' }); view.setBusy(false); view.finish();
    assert.deepEqual(calls.filter(call => call[0] === 'success'), [['success', 'Blog', 'https://blog.test']]);
    assert.deepEqual(calls.filter(call => call[0] === 'failure'), [['failure', 'Blog', 'Failed']]);
    assert.equal(calls.filter(call => call[0] === 'message' && call[1].includes('no post link')).length, 1);
    assert.ok(calls.some(call => call[0] === 'detail')); assert.equal(calls.at(-1)[0], 'finish');
    view.fail(Error('Operation failed'));
    assert.equal(calls.filter(call => call[0] === 'modal').length, 1);
});
const { Element } = require('./helpers/account-fixture.cjs');
function panelFixture() {
    const panel = new Element('div'), calls = [];
    panel.querySelectorAll = selector => {
        const walk = element => element.children.flatMap(child => [child, ...walk(child)]);
        return walk(panel).filter(el => el.tagName === 'button' && el.dataset?.key);
    };
    const CList = { state: { publishing: { selectedAccountKeys: [], busy: false } }, ui: {}, publishers: {} };
    const context = vm.createContext({ window: { CList }, structuredClone,
        document: { createElement: tag => new Element(tag), getElementById: () => panel },
        parseAccountValue: record => JSON.parse(record.value),
        renderPublishingBusy: busy => calls.push(['busy', busy]),
        makeAccountList: (label, accounts, eligible, select) => {
            const list = new Element('div');
            for (const record of accounts) {
                const data = JSON.parse(record.value); if (!eligible(data)) continue;
                const button = new Element('button'), classes = new Set();
                button.dataset = { key: record.key, accountType: data.type };
                button.classList = { toggle: (name, value) => value ? classes.add(name) : classes.delete(name), contains: name => classes.has(name) };
                button.onclick = () => select(record.key, data, button); list.appendChild(button);
            }
            return list;
        },
    });
    vm.runInContext(fs.readFileSync('js/publishing/publishing-view.js', 'utf8'), context);
    vm.runInContext(fs.readFileSync('js/publishing/publishing-workflow.js', 'utf8'), context);
    vm.runInContext(fs.readFileSync('js/publishing/publish.js', 'utf8'), context);
    context.postAll = async () => calls.push(['publish']);
    context.postToWebPage = async () => calls.push(['web-page']);
    const accounts = [
        { key: 'blog', value: JSON.stringify({ type: 'Blog', permissions: 'w' }) },
        { key: 'anno', value: JSON.stringify({ type: 'Annotate', permissions: 'rw' }) },
        { key: 'reader', value: JSON.stringify({ type: 'Read', permissions: 'r' }) },
        { key: 'legacy', value: JSON.stringify({ type: 'Legacy' }) },
        { key: 'bin', value: JSON.stringify({ type: 'CListBin', permissions: 'b' }) },
        { key: 'space', value: JSON.stringify({ type: 'PWS', permissions: '', pwsStage:'connected', pwsOwnerDid:'did:key:owner' }) },
        { key: 'prepared', value: JSON.stringify({ type: 'PWS', permissions:'', pwsStage:'prepared', pwsOwnerDid:'did:key:owner' }) },
    ];
    return { context, CList, panel, calls, accounts, button: key => panel.querySelectorAll().find(b => b.dataset.key === key) };
}

test('Post panel rebuilds from controller selection and ignores tampered button state', async () => {
    const f = panelFixture(); f.context.populatePostOptions(f.accounts);
    assert.equal(f.button('reader'), undefined); assert.equal(f.button('legacy'), undefined);
    f.button('blog').click(); f.button('anno').click();
    assert.deepEqual(Array.from(f.CList.state.publishing.selectedAccountKeys), ['blog', 'anno']);
    f.context.populatePostOptions(f.accounts);
    assert.equal(f.button('anno').classList.contains('annotate-glow'), true);
    assert.equal(f.button('anno').getAttribute('aria-pressed'), 'true');
    f.button('blog').dataset.selected = 'false'; f.button('blog').click();
    assert.deepEqual(Array.from(f.CList.state.publishing.selectedAccountKeys), ['anno']);
    assert.equal(f.button('blog').getAttribute('aria-pressed'), 'false');
    const publish = f.panel.children.find(el => el.id === 'final-post-button');
    await publish.click();
    assert.equal(f.calls.filter(call => call[0] === 'publish').length, 1);
    assert.equal(f.panel.children.length,2);
});

test('Post view consumes explicit selection/busy values and callbacks without application state access', () => {
    const f = panelFixture(); delete f.CList.state;
    const selected = ['anno'];
    f.CList.ui.publishing.mount(f.accounts, { selectedKeys: selected, busy: true,
        onToggle: () => ['blog'], onPublish() {}, onWebPage() {} });
    assert.equal(f.button('anno').getAttribute('aria-pressed'), 'true');
    f.button('blog').click();
    assert.equal(f.button('blog').getAttribute('aria-pressed'), 'true');
    assert.equal(f.button('anno').getAttribute('aria-pressed'), 'false');
    assert.deepEqual(selected, ['anno']); assert.ok(f.calls.some(call => call[0] === 'busy' && call[1] === true));
});

test('Post selects connected Spaces and CListBin in the same list as ordinary accounts',()=>{
 const f=panelFixture();f.context.populatePostOptions(f.accounts);
 assert.equal(f.button('prepared'),undefined);
 f.button('space').click();f.button('blog').click();f.button('bin').click();
 assert.deepEqual(Array.from(f.CList.state.publishing.selectedAccountKeys),['space','blog','bin']);
 assert.equal(f.panel.children.length,2);
 f.context.currentEditor='announcement';f.context.editorHandlers={announcement:{getPublicationDraft(){}}};
 f.context.populatePostOptions(f.accounts);assert.equal(f.button('space'),undefined);assert.equal(f.button('bin'),undefined);
 assert.deepEqual(Array.from(f.CList.state.publishing.selectedAccountKeys),['blog']);
});

test('an editor can supply its own Post destinations, hiding or keeping the standard ones', async () => {
    const f = panelFixture(), ran = [], errors = [];
    f.context.showErrorModal = (message, options) => errors.push([message, options.title]);
    let options = { actionsTip: 'Post this survey to a survey account', standard: false,
        actions: [{ key: 's1', label: 'Mine', icon: 'poll', run: async () => ran.push('s1') },
            { key: 's2', label: 'Broken', run: async () => { throw Error('nope'); } }] };
    f.context.currentEditor = 'survey';
    f.context.editorHandlers = { survey: { getPostOptions: () => options, getPublishContent() {} } };
    f.context.populatePostOptions(f.accounts);
    assert.equal(f.panel.children.length, 1);                 // only the editor's own list
    const list = f.panel.children[0];
    assert.equal(list.children[0].textContent, 'Post this survey to a survey account');
    const [mine, broken] = list.children.slice(1);
    assert.equal(mine.className, 'btn-small account-button');
    assert.equal(mine.textContent, 'pollMine');
    assert.equal(f.button('blog'), undefined);
    await mine.listeners.click(); await new Promise(r => setTimeout(r));
    broken.listeners.click(); await new Promise(r => setTimeout(r));
    assert.deepEqual(ran, ['s1']);
    assert.deepEqual(errors, [['nope', 'Could not post']]);
    assert.equal(broken.disabled, false);

    options = { ...options, standard: true, standardTip: 'Or publish it as a form on a page' };
    f.context.populatePostOptions(f.accounts);
    assert.ok(f.button('blog'));
    assert.ok(f.panel.children.find(el => el.id === 'final-post-button'));
    assert.ok(f.button('space'));

    f.context.editorHandlers.survey.getPublicationDraft=()=>({});
    f.context.populatePostOptions(f.accounts);
    assert.ok(f.button('bin'));assert.equal(f.button('space'),undefined);

    options = { actions: [], emptyMessage: 'No Survey accounts are configured.', standard: false };
    f.context.populatePostOptions(f.accounts);
    assert.equal(f.panel.children[0].children[1].textContent, 'No Survey accounts are configured.');

    f.context.editorHandlers = { survey: {} };                // ordinary editors are unchanged
    f.context.populatePostOptions(f.accounts);
    assert.ok(f.button('blog'));
});

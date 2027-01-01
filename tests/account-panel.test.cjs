const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { fixture, Element, source } = require('./helpers/account-fixture.cjs');

async function setup() {
    const f = fixture({ panel: true }); f.schema('Example');
    f.add('a', { type: 'Example', title: 'First', id: 'secret', extra: { nested: true } });
    const root = f.ctx.kvstoreAccountsPanel(); await f.flush();
    return { ...f, root };
}
const changeTitle = (root, value) => {
    const input = root.querySelector('#titleInput'); input.value = value; input.dispatch('input');
};

test('Discussions appears in New Account and opens its actual generic form without writing',async()=>{
    const f=fixture({panel:true});f.cList.defaults={DISCUSSIONS:'https://directory.invalid'};f.load('discussions-account.js');
    const root=f.ctx.kvstoreAccountsPanel();await f.flush();await root.querySelector('#add-account-btn').click();
    const choice=root.querySelectorAll('button').find(button=>button.textContent.endsWith('Room directory'));
    assert.ok(choice,'Discussions choice');await choice.click();
    assert.equal(root.querySelector('#sharedForm').style.display,'block');
    assert.ok(root.textContent.includes('Room directory URL'));
    assert.equal(root.querySelector('#permissionsInput').value,'d');assert.equal(f.writes.length,0);assert.deepEqual(f.errors,[]);
});

test('a service whose server address is blank in Admin is left out of New Account',async()=>{
    const f=fixture({panel:true});f.cList.defaults={DISCUSSIONS:''};f.load('discussions-account.js');
    const root=f.ctx.kvstoreAccountsPanel();await f.flush();await root.querySelector('#add-account-btn').click();
    assert.equal(root.querySelectorAll('button').some(button=>button.textContent.endsWith('Room directory')),false);
    assert.equal(f.writes.length,0);assert.deepEqual(f.errors,[]);
});

test('ORCID appears in the real New Account picker and saves through the shared encrypted path',async()=>{
    const f=fixture({panel:true});f.ctx.location={origin:'https://localhost:51888'};f.load('orcid_account.js');
    const root=f.ctx.kvstoreAccountsPanel();await f.flush();await root.querySelector('#add-account-btn').click();
    const choice=root.querySelectorAll('button').find(button=>button.textContent.endsWith('ORCID'));
    assert.ok(choice,'ORCID is reachable through the actual picker');await choice.click();
    assert.equal(root.querySelector('#sharedForm').style.display,'block');assert.ok(root.querySelector('#orcidIdInput'));
    assert.ok(root.textContent.includes('Manual entry needs no developer registration'));
    assert.equal(root.querySelector('#sharedForm').textContent.includes('No application registration or tokens'),false);
    assert.ok(root.textContent.includes('https://localhost:51888/redirect.html'));
    root.querySelector('#_keyInput').value='my-orcid';root.querySelector('#orcidIdInput').value='0000-0002-1825-0097';
    await root.querySelector('#submitBtn').click();
    assert.equal(f.writes.length,1);assert.ok(f.records.get('my-orcid').startsWith('encrypted:'));
    const saved=JSON.parse(f.records.get('my-orcid').slice(10));assert.equal(saved.type,'ORCID');assert.equal(saved.orcidId,'0000-0002-1825-0097');
    assert.deepEqual(f.errors,[]);
});

test('generic direct account setup opens ORCID and continues once after accepted save and refresh',async()=>{
    const f=fixture({panel:true});f.ctx.location={origin:'https://localhost:51888'};f.load('orcid_account.js');let returned=0;
    const root=f.ctx.kvstoreAccountsPanel({initialType:'ORCID',onSaved:request=>{returned++;assert.equal(request.data.orcidId,'0000-0002-1825-0097');assert.ok(f.cList.accounts.some(row=>row.key==='own-orcid'));}});
    await f.flush();await f.flush();
    assert.ok(root.querySelector('#orcidIdInput'),'actual generic form opened without selecting another account type');
    root.querySelector('#_keyInput').value='own-orcid';root.querySelector('#orcidIdInput').value='0000-0002-1825-0097';
    await root.querySelector('#submitBtn').click();assert.equal(returned,1);assert.equal(f.writes.length,1);
});

test('direct setup never replays accepted writes or returns on a failed post-save refresh',async()=>{
    const f=fixture({panel:true});f.ctx.location={origin:'https://localhost:51888'};f.load('orcid_account.js');let returned=0;
    const root=f.ctx.kvstoreAccountsPanel({initialType:'ORCID',onSaved:()=>returned++});await f.flush();await f.flush();
    root.querySelector('#_keyInput').value='own-orcid';root.querySelector('#orcidIdInput').value='0000-0002-1825-0097';f.failList(true);
    await root.querySelector('#submitBtn').click();assert.equal(returned,0);assert.equal(f.writes.length,1);
    assert.match(f.refreshErrors.at(-1).title,/saved; refresh failed/);await f.flush();assert.equal(f.writes.length,1);
});

test('direct setup respects its caller lifetime before opening or returning',async()=>{
    const f=fixture({panel:true});f.ctx.location={origin:'https://localhost:51888'};f.load('orcid_account.js');let current=false,returned=0;
    const root=f.ctx.kvstoreAccountsPanel({initialType:'ORCID',isCurrent:()=>current,onSaved:()=>returned++});await f.flush();await f.flush();
    assert.equal(root.querySelector('#orcidIdInput'),null);assert.equal(returned,0);assert.equal(f.writes.length,0);
});

test('shared browser ORCID setup fixture exercises actual picker, form and encrypted save',async()=>{
    const f=fixture({panel:true});f.ctx.location={origin:'https://localhost:51888'};f.ctx.setTimeout=setTimeout;
    f.ctx.document.body=new Element('body');vm.runInContext(require('node:fs').readFileSync('defaults.js','utf8'),f.ctx);f.load('orcid_account.js');
    vm.runInContext(require('node:fs').readFileSync('tests/helpers/orcid-account-setup-fixture.js','utf8'),f.ctx);
    let count=0;await f.ctx.runOrcidAccountSetupChecks((value,label)=>{assert.ok(value,label);count++;},f.ctx.document);assert.equal(count,19);
});

test('generic editing preserves hidden credentials, extension properties, and form scope', async () => {
    const f = await setup();
    await f.root.querySelector('.account-button').click();
    const other = f.ctx.kvstoreAccountsPanel(); await f.flush();
    await other.querySelector('.account-button').click();
    changeTitle(f.root, 'Changed');
    await f.root.querySelector('#submitBtn').click();
    const saved = JSON.parse(f.records.get('a').slice(10));
    assert.equal(saved.id, 'secret'); assert.deepEqual(saved.extra, { nested: true });
    assert.equal(saved.title, 'Changed'); assert.equal('_key' in saved, false);
    assert.equal(other.querySelector('#titleInput').value, 'First');
    assert.equal(f.root.querySelector('#sharedForm').style.display, 'none');
});

test('a failed save retains the draft and presents one failure; a double click cannot duplicate a write', async () => {
    const f = await setup(); await f.root.querySelector('.account-button').click();
    changeTitle(f.root, 'Draft'); f.failWrite(true);
    const save = f.root.querySelector('#submitBtn');
    const pending = save.click(); await save.click(); await pending;
    assert.equal(f.errors.length, 1); assert.match(f.errors[0].message, /write offline/);
    assert.equal(f.root.querySelector('#titleInput').value, 'Draft');
    assert.equal(f.root.querySelector('#sharedForm').style.display, 'block');
    assert.equal(save.disabled, false); assert.equal(f.writes.length, 0);
    f.failWrite(false); await save.click(); assert.equal(f.writes.length, 1);
});

test('creating a schema-based account returns to the managed account list after saving', async () => {
    const f = await setup(); f.schema('Bluesky');
    await f.root.querySelector('#add-account-btn').click();
    f.root.querySelectorAll('.account-button').find(button => button.textContent.includes('Bluesky')).click();
    f.root.querySelector('#_keyInput').value = 'new-account'; changeTitle(f.root, 'New account');
    await f.root.querySelector('#submitBtn').click();
    assert.equal(f.records.has('new-account'), true);
    assert.equal(f.root.querySelector('#sharedForm').style.display, 'none');
    assert.equal(f.root.querySelector('#kvList').style.display, 'block');
    assert.equal(f.root.querySelector('#add-account-header').style.display, '');
});

test('refreshing the list preserves an open dirty form and its captured fields', async () => {
    const f = await setup(); let context;
    f.cList.accountFlows = { Other: ctx => { context = ctx; return { open() {} }; } };
    f.cList.accountHooks.Example = { decorateForm: ctx => { ctx.getAccountFlow('Other'); } };
    await f.root.querySelector('.account-button').click(); changeTitle(f.root, 'Unsaved');
    await context.refreshList(f.session.storeUrl);
    assert.equal(f.root.querySelector('#titleInput').value, 'Unsaved');
    assert.equal(f.root.querySelectorAll('#sharedForm').length, 1);
    f.ctx.confirm = () => false; await f.root.querySelector('#cancelBtn').click();
    assert.equal(f.root.querySelector('#sharedForm').style.display, 'block');
});

test('successful save plus failed refresh stays saved; Retry refresh performs no write', async () => {
    const f = await setup(); await f.root.querySelector('.account-button').click();
    changeTitle(f.root, 'Saved'); f.failList(true);
    await f.root.querySelector('#submitBtn').click();
    assert.equal(f.writes.length, 1); assert.equal(f.errors.length, 0);
    assert.match(f.refreshErrors.at(-1).title, /saved; refresh failed/);
    assert.match(f.refreshErrors.at(-1).message, /do not repeat the save/);
    assert.equal(JSON.parse(f.cList.accounts[0].value).title, 'Saved');
    assert.equal(f.root.querySelector('#sharedForm').style.display, 'none');
    const retry = f.root.querySelectorAll('button').find(button => button.textContent === 'Retry refresh');
    f.failList(false); await retry.click(); assert.equal(f.writes.length, 1);
    assert.equal(f.root.querySelector('.account-button').textContent.includes('Saved'), true);
});

test('failed deletion retains the form; successful deletion with failed refresh cannot be repeated', async () => {
    const f = await setup(); await f.root.querySelector('.account-button').click();
    f.failWrite(true); await f.root.querySelector('#deleteBtn').click();
    assert.equal(f.errors.length, 1); assert.equal(f.records.has('a'), true);
    assert.equal(f.root.querySelector('#sharedForm').style.display, 'block');
    f.failWrite(false); f.failList(true); await f.root.querySelector('#deleteBtn').click();
    assert.deepEqual(f.writes, [['remove', 'a']]); assert.equal(f.records.has('a'), false);
    assert.match(f.refreshErrors.at(-1).title, /deleted; refresh failed/);
    assert.equal(f.cList.accounts.length, 0); assert.equal(f.root.querySelector('#sharedForm').style.display, 'none');
});

test('unsaved edits can be retained, discarded, or saved before switching to another account', async () => {
    const f = await setup(); f.add('b', { type: 'Example', title: 'Second' });
    // Reopen a panel with both rows.
    const root = f.ctx.kvstoreAccountsPanel(); await f.flush();
    await root.querySelectorAll('.account-button')[0].click(); changeTitle(root, 'Draft');
    f.ctx.confirm = () => false;
    await root.querySelectorAll('.account-button')[1].click();
    assert.equal(root.querySelector('#titleInput').value, 'Draft');
    assert.equal(root.querySelector('#sharedForm').dataset.openFor, 'a');
    f.ctx.confirm = () => true;
    await root.querySelectorAll('.account-button')[1].click();
    assert.equal(JSON.parse(f.records.get('a').slice(10)).title, 'Draft');
    assert.equal(root.querySelector('#titleInput').value, 'Second');
    assert.equal(root.querySelector('#sharedForm').dataset.openFor, 'b');
    // The form belongs to the newly rendered list, rather than a detached old row.
    assert.equal(root.querySelectorAll('#sharedForm').length, 1);
    changeTitle(root, 'Discard me');
    const answers = [false, true]; f.ctx.confirm = () => answers.shift();
    await root.querySelector('#cancelBtn').click();
    assert.equal(root.querySelector('#sharedForm').style.display, 'none');
    assert.equal(f.writes.length, 1);
});

test('Back to the type picker preserves a dirty draft unless the user permits closing it', async () => {
    const f = await setup(); await f.root.querySelector('.account-button').click();
    changeTitle(f.root, 'Draft'); f.ctx.confirm = () => false;
    vm.runInContext('_accountsPanelCtx.showTypePicker(false)', f.ctx); await f.flush();
    assert.equal(f.root.querySelector('#titleInput').value, 'Draft');
    assert.equal(f.root.querySelector('#sharedForm').style.display, 'block');
});

test('factory instances are cached per panel and schema-only types retain generic forms', async () => {
    const f = await setup(); let factories = 0, opens = 0;
    f.cList.accountFlows = { Mastodon: () => { factories++; return { open() { opens++; } }; } };
    await f.root.querySelector('#add-account-btn').click();
    const mastodon = f.root.querySelectorAll('.account-button').find(button => button.textContent.includes('Mastodon'));
    mastodon.click(); mastodon.click(); assert.equal(factories, 1); assert.equal(opens, 2);
    const other = f.ctx.kvstoreAccountsPanel(); await f.flush();
    await other.querySelector('#add-account-btn').click();
    other.querySelectorAll('.account-button').find(button => button.textContent.includes('Mastodon')).click();
    assert.equal(factories, 2);
    f.schema('Bluesky');
    other.querySelectorAll('.account-button').find(button => button.textContent.includes('Bluesky')).click();
    assert.equal(other.querySelector('#sharedForm').dataset.openFor, '__add__');
    assert.equal(other.querySelector('#submitBtn').textContent, 'Add Account');
});

test('reauthorization hooks receive only this form snapshot; public checkbox and manual token entry remain editable', async () => {
    const f = await setup(), requests = []; f.schema('Mastodon');
    f.cList.accountHooks.Mastodon = { reauthorize: request => requests.push(request) };
    f.add('m', { type: 'Mastodon', title: 'Social', id: 'secret', public: true });
    const root = f.ctx.kvstoreAccountsPanel(); await f.flush();
    await root.querySelectorAll('.account-button')[1].click();
    assert.equal(root.querySelector('#publicCheckbox').checked, true);
    await root.querySelectorAll('button').find(button => button.textContent === 'Re-authorize').click();
    assert.equal(requests[0].key, 'm'); assert.equal(requests[0].data.id, 'secret');
    root.querySelectorAll('button').find(button => button.textContent === 'Enter manually').click();
    assert.equal(root.querySelector('#idInput').type, 'password');
    root.querySelector('#idInput').value = 'replacement'; root.querySelector('#publicCheckbox').checked = false;
    await root.querySelector('#submitBtn').click();
    const data = JSON.parse(f.records.get('m').slice(10)); assert.equal(data.id, 'replacement'); assert.equal(data.public, false);
});

test('Discord edit controls dispatch through the panel-scoped service instance', async () => {
    const f = await setup(); f.schema('Discord');
    f.cList.schemas.Discord.fields.push({ key: 'bot_token', label: 'Bot', editable: true });
    f.add('d', { type: 'Discord', title: 'Channel', bot_token: 'secret' });
    vm.runInContext(source('discord_setup_view.js'), f.ctx);
    vm.runInContext(source('discord_account.js'), f.ctx);
    const controls = []; f.cList.accountFlows.Discord = () => ({ open() {}, manageChannels: ctx => controls.push(ctx) });
    const root = f.ctx.kvstoreAccountsPanel(); await f.flush();
    await root.querySelectorAll('.account-button')[1].click();
    await root.querySelector('#discord-edit-manage-btn').click();
    assert.equal(controls[0].botTokenEl, root.querySelector('#bot_tokenInput'));
    assert.equal(controls[0].statusEl, root.querySelector('#discord-edit-status'));
});

test('PublicFeed edit hook opens the existing collection editor and retains per-user account updates', async () => {
    const f = await setup(); f.schema('PublicFeed');
    f.cList.schemas.PublicFeed.fields.push({ key: 'database', label: 'Database', inputType: 'hidden' });
    f.add('feeds', { type: 'PublicFeed', title: 'Feeds', database: '' });
    f.cList.defaults = { LOCALRSS: 'https://feeds.example' };
    vm.runInContext(source('public-feeds.js'), f.ctx);
    let opened, revealed = false;
    f.ctx.revealEditorPane = () => { revealed = true; };
    f.ctx.ensurePersonalPublicFeedAccount = async (key, data) => ({ ...data, database: 'personal' });
    f.ctx.openPublicFeedCollection = async (key, data) => { opened = { key, data }; };
    const root = f.ctx.kvstoreAccountsPanel(); await f.flush();
    await root.querySelectorAll('.account-button')[1].click();
    const button = root.querySelectorAll('button').find(button => button.textContent === 'Edit Feed Collection');
    changeTitle(root, 'Dirty'); await button.click(); assert.equal(opened, undefined);
    assert.match(f.errors.at(-1).message, /Save your account changes/);
    // Discard and reopen the form to test the service-side personal-copy update.
    f.ctx.confirm = () => false;
    const answers = [false, true]; f.ctx.confirm = () => answers.shift(); await root.querySelector('#cancelBtn').click();
    await root.querySelectorAll('.account-button')[1].click();
    await root.querySelectorAll('button').find(button => button.textContent === 'Edit Feed Collection').click();
    assert.equal(revealed, true); assert.equal(opened.key, 'feeds'); assert.equal(opened.data.database, 'personal');
    assert.equal(root.querySelector('#databaseInput').value, 'personal');
    assert.equal(root.querySelector('#sharedForm').style.display, 'none');
});

test('the LocalRSS account hook supplies its own form root to the existing OPML control', () => {
    const f = fixture({ panel: true }), roots = [];
    const text = source('localrss.js');
    vm.runInContext(text.slice(0, text.indexOf("window.CList.schemas['LOCALRSS']")), f.ctx);
    f.ctx._localrssBuildAccountOpmlSection = root => { roots.push(root); return new Element(); };
    const a = new Element(), b = new Element();
    for (const root of [a, b]) f.cList.accountHooks.LOCALRSS.decorateForm({ root, container: root, mode: 'create' });
    assert.deepEqual(roots, [a, b]);
});

for(const action of ['save','delete'])test('accepted '+action+' cannot overwrite an intervening account installation',async()=>{
    const f=await setup();await f.root.querySelector('.account-button').click();
    const method=action==='save'?'put':'remove',original=f.cList.storage.kv[method];let release;
    f.cList.storage.kv[method]=async(...args)=>{await original(...args);await new Promise(resolve=>{release=resolve;});};
    const run=f.root.querySelector(action==='save'?'#submitBtn':'#deleteBtn').click();await f.flush();
    const newer=[{key:'newer',value:JSON.stringify({type:'Example',title:'Newer',permissions:'rw'})}];
    f.cList.accounts=newer;f.failList(true);release();await run;
    assert.equal(f.cList.accounts,newer);assert.equal(f.writes.length,1);
    assert.match(f.refreshErrors.at(-1).title,action==='save'?/saved; refresh failed/:/deleted; refresh failed/);
});

for(const action of ['save','delete'])test('an already-stale panel cannot republish its old account list after '+action,async()=>{
    const f=await setup();await f.root.querySelector('.account-button').click();
    const newer=[...f.cList.accounts,{key:'newer',value:JSON.stringify({type:'Example',title:'Newer',permissions:'rw'})}];
    f.cList.accounts=newer;f.failList(true);
    await f.root.querySelector(action==='save'?'#submitBtn':'#deleteBtn').click();
    assert.equal(f.cList.accounts,newer);assert.equal(f.writes.length,1);
    assert.match(f.refreshErrors.at(-1).title,action==='save'?/saved; refresh failed/:/deleted; refresh failed/);
});

test('a panel from an earlier auth epoch cannot reopen forms or publish errors',async()=>{
    const f=await setup();f.cList.state.authEpoch=1;
    await f.root.querySelector('.account-button').click();await f.root.querySelector('#add-account-btn').click();
    assert.equal(f.root.querySelector('#titleInput'),null);assert.equal(f.errors.length,0);assert.equal(f.writes.length,0);
});

test('ORCID form sign-in fills iD then uses ordinary encrypted Save without tokens',async()=>{
    const f=fixture({panel:true});Object.assign(f.ctx,{location:{origin:'https://localhost:51888'},crypto:{randomUUID:()=> 'random',subtle:{}},setTimeout,clearTimeout,setInterval,clearInterval,Event:class {constructor(type){this.type=type;}}});
    Element.prototype.dispatchEvent=function(event){this.dispatch(event.type);};
    f.load('orcid_account.js');let calls=0;
    f.ctx.window.open=()=>({close(){}});f.ctx.startOrcidOpenId=options=>{calls++;assert.equal(options.clientId,'APP-client-test');assert.equal(options.isCurrent(),true);return {promise:Promise.resolve({orcidId:'0000-0002-1825-0097'})};};
    const root=f.ctx.kvstoreAccountsPanel({initialType:'ORCID'});await f.flush();await f.flush();
    root.querySelector('#_keyInput').value='signed-orcid';root.querySelector('#clientIdInput').value='APP-client-test';
    const button=root.querySelectorAll('button').find(b=>b.textContent==='Sign in with ORCID');await button.click();
    assert.equal(calls,1);assert.equal(root.querySelector('#orcidIdInput').value,'0000-0002-1825-0097');assert.equal(f.writes.length,0);
    await root.querySelector('#submitBtn').click();const saved=JSON.parse(f.records.get('signed-orcid').slice(10));
    assert.equal(saved.clientId,'APP-client-test');assert.equal(saved.orcidId,'0000-0002-1825-0097');assert.ok(!saved.id_token&&!saved.access_token);assert.equal(f.writes.length,1);
});
test('late ORCID form result cannot overwrite an iD changed during sign-in',async()=>{
    const f=fixture({panel:true});Object.assign(f.ctx,{location:{origin:'https://localhost:51888'},crypto:{randomUUID:()=> 'random',subtle:{}},setTimeout,clearTimeout,setInterval,clearInterval});f.load('orcid_account.js');
    f.ctx.window.open=()=>({close(){}});let complete;f.ctx.startOrcidOpenId=()=>({promise:new Promise(r=>complete=r)});
    const root=f.ctx.kvstoreAccountsPanel({initialType:'ORCID'});await f.flush();await f.flush();root.querySelector('#clientIdInput').value='APP-client-test';
    const pending=root.querySelectorAll('button').find(b=>b.textContent==='Sign in with ORCID').click();await f.flush();root.querySelector('#orcidIdInput').value='new draft';complete({orcidId:'0000-0002-1825-0097'});await pending;
    assert.equal(root.querySelector('#orcidIdInput').value,'new draft');assert.equal(f.writes.length,0);
});

test('ORCID form uses instance default but preserves a saved account client override',async()=>{
 const f=fixture({panel:true});f.ctx.location={origin:'https://localhost:51888'};
 vm.runInContext(require('node:fs').readFileSync('defaults.js','utf8'),f.ctx);f.load('orcid_account.js');
 f.add('custom-orcid',{type:'ORCID',title:'Custom',clientId:'APP-custom-client',orcidId:'0000-0002-1825-0097',permissions:''});
 const root=f.ctx.kvstoreAccountsPanel();await f.flush();
 // Existing row expansion is the ordinary account edit route.
 const row=root.querySelectorAll('button').find(b=>b.textContent.includes('Custom'));
 assert.ok(row);await row.click();assert.equal(root.querySelector('#clientIdInput').value,'APP-custom-client');
});

test('ORCID browser dependency callbacks retain Window receivers in Firefox',async()=>{
 const f=fixture({panel:true});Object.assign(f.ctx,{location:{origin:'https://localhost.mooc.ca:51888'},crypto:{randomUUID:()=> 'random',subtle:{}},Event:class {constructor(type){this.type=type;}}});
 Element.prototype.dispatchEvent=function(event){this.dispatch(event.type);};
 let timerCalls=0,networkCalls=0;
 for(const name of ['setTimeout','clearTimeout','setInterval','clearInterval']){
   const native=function(){assert.equal(this,f.ctx.window,name+' requires Window');timerCalls++;return 1;};f.ctx[name]=native;f.ctx.window[name]=native;
 }
 const nativeFetch=function(){assert.equal(this,f.ctx.window,'fetch requires Window');networkCalls++;return Promise.resolve({ok:true});};f.ctx.fetch=nativeFetch;f.ctx.window.fetch=nativeFetch;
 f.ctx.window.open=()=>({close(){}});f.load('orcid_account.js');
 f.ctx.startOrcidOpenId=(options,deps)=>{const timer=deps.timer(()=>{},100);deps.clearTimer(timer);const poll=deps.interval(()=>{},100);deps.clearInterval(poll);return {promise:deps.fetch('https://fixture.invalid').then(()=>({orcidId:'0000-0002-1825-0097'}))};};
 const root=f.ctx.kvstoreAccountsPanel({initialType:'ORCID'});await f.flush();await f.flush();root.querySelector('#clientIdInput').value='APP-client-test';
 await root.querySelectorAll('button').find(b=>b.textContent==='Sign in with ORCID').click();
 assert.equal(timerCalls,4);assert.equal(networkCalls,1);assert.equal(root.querySelector('#orcidIdInput').value,'0000-0002-1825-0097');assert.equal(f.writes.length,0);
});

test('editing an ORCID account restores and saves its creator preference without changing DID visibility',async()=>{
 const f=fixture({panel:true});f.ctx.location={origin:'https://localhost.mooc.ca:51888'};f.load('orcid_account.js');
 f.add('orcid',{type:'ORCID',title:'My ORCID',orcidId:'0000-0002-1825-0097',public:true,includeCreator:true,extension:'keep'});
 const root=f.ctx.kvstoreAccountsPanel();await f.flush();await root.querySelectorAll('button').find(b=>b.textContent.includes('My ORCID')).click();
 assert.equal(root.querySelector('#includeCreatorInput').checked,true);assert.equal(root.querySelector('#publicCheckbox').checked,true);
 root.querySelector('#includeCreatorInput').checked=false;await root.querySelector('#submitBtn').click();
 const saved=JSON.parse(f.records.get('orcid').slice(10));assert.equal(saved.includeCreator,false);assert.equal(saved.public,true);assert.equal(saved.extension,'keep');
});


test('account edit moves existing root to a large modal and restores it on Cancel',async()=>{
 const f=await setup(),root=f.root;
 await root.querySelectorAll('.account-list-item')[0].querySelector('button').click();
 const modal=f.modals.at(-1);assert.equal(modal.options.wide,true);assert.equal(root.parentNode,modal);
 assert.equal(root.querySelector('#kvList').style.display,'none');
 assert.equal(modal.options.sections[0].content,root.querySelector('#sharedForm'));
 await root.querySelector('#cancelBtn').click();assert.equal(root.parentNode,f.body);assert.equal(modal.parentNode,null);
});


test('New same-type account stacks over the editing form without replacing its draft',async()=>{
 const f=await setup(),root=f.root;
 await root.querySelectorAll('.account-list-item')[0].querySelector('button').click();
 root.querySelector('#titleInput').value='Parent draft';
 const parent=f.modals.at(-1),entry=parent.options.sections[1];assert.equal(entry.label,'New Example Account');
 entry.onSelect();await f.flush();await f.flush();
 const child=f.modals.at(-1);assert.equal(child.id,'generic-modal-stacked');assert.equal(child.options.title,'New Example Account');
 assert.equal(root.parentNode,parent);assert.equal(root.querySelector('#titleInput').value,'Parent draft');
 await child.querySelector('#cancelBtn').click();assert.equal(child.parentNode,null);assert.equal(root.parentNode,parent);
 assert.equal(root.querySelector('#titleInput').value,'Parent draft');assert.equal(f.writes.length,0);
});


test('ORCID sign-in dialogue retains its requested instructions without duplicating ordinary account fields',async()=>{
 const f=fixture({panel:true});f.ctx.location={origin:'https://localhost:51888'};f.load('orcid_account.js');
 const root=f.ctx.kvstoreAccountsPanel({initialType:'ORCID'});root.dataset.orcidFormMode='tools';await f.flush();await f.flush();
 const form=root.querySelector('#sharedForm');assert.ok(form.textContent.includes('No application registration or tokens'));
 assert.ok(form.textContent.includes('https://localhost:51888/redirect.html'));
 assert.ok(form.querySelectorAll('a').some(link=>link.href==='https://orcid.org/developer-tools'));
});

test('Manage Accounts no longer exposes a separate PWS document library',async()=>{
    const f=fixture({panel:true});const calls=[];
    f.cList.startup={ensureGroups:async(ids)=>{calls.push(Array.from(ids));return true;}};
    const root=f.ctx.kvstoreAccountsPanel();await f.flush();
    assert.equal(root.querySelectorAll('button').some(b=>b.textContent==='PWS documents'),false);
    assert.equal(calls.some(ids=>ids.includes('pws-document-library')),false);
});

// Host agreements draft §5.3.5: "Services you can use with this account" in New Account.
function suggestionFixture(suggestions, { check } = {}) {
    const f = fixture({ panel: true }); f.cList.defaults = { DISCUSSIONS: 'https://directory.invalid' }; f.load('discussions-account.js');
    const calls = { suggestions: 0, checks: [] };
    f.cList.serviceTokens = {
        hostSuggestions: async () => { calls.suggestions++; return typeof suggestions === 'function' ? suggestions() : suggestions; },
        checkIssuerAccepted: async origin => { calls.checks.push(origin); return check ? check(origin) : { accepted: true }; },
    };
    return { f, calls };
}
const originOptions = root => root.querySelector('#_keyInput').querySelectorAll('option').map(option => option.value);
async function openRoomForm(f) {
    const root = f.ctx.kvstoreAccountsPanel(); await f.flush(); await root.querySelector('#add-account-btn').click(); await f.flush();
    await root.querySelectorAll('button').find(button => button.textContent.endsWith('Room directory')).click();
    return root;
}

test('the Instance field lists suggested services of the chosen type only, without contacting them', async () => {
    const { f, calls } = suggestionFixture([
        { origin: 'https://rooms.example', type: 'Discussions', hostName: '<img src=x>', own: false },
        { origin: 'https://unknown.example', type: 'NotOffered', hostName: 'Kv', own: true }]);
    const root = await openRoomForm(f); await f.flush();
    assert.equal(calls.suggestions, 1);
    assert.equal(root.querySelector('#_keyInput').tagName, 'select');
    assert.deepEqual(originOptions(root), ['', 'https://rooms.example']);
    const option = root.querySelector('#_keyInput').querySelectorAll('option')[1];
    assert.equal(option.textContent, 'https://rooms.example (listed by <img src=x>)');
    assert.equal(option.querySelectorAll('img').length, 0);
    assert.equal(root.querySelector('#_keyInput').value, '');
    assert.equal(f.writes.length, 0); assert.deepEqual(calls.checks, []); assert.deepEqual(f.errors, []);
});

test('suggestions are not requested in local mode and are not added to a form that was rebuilt', async () => {
    const local = suggestionFixture([]); local.f.cList.isLocalMode = () => true;
    await openRoomForm(local.f); await local.f.flush();
    assert.equal(local.calls.suggestions, 0);
    const releases = [];
    const late = suggestionFixture(() => new Promise(resolve => { releases.push(resolve); }));
    const root = await openRoomForm(late.f);
    // Open the form again, so the first build is stale when its suggestions arrive.
    await root.querySelector('#add-account-btn').click(); await late.f.flush();
    await root.querySelectorAll('button').find(button => button.textContent.endsWith('Room directory')).click();
    assert.equal(releases.length, 2);
    releases[0]([{ origin: 'https://stale.example', type: 'Discussions', hostName: 'Kv', own: true }]); await late.f.flush();
    assert.deepEqual(originOptions(root), ['']);
    releases[1]([{ origin: 'https://fresh.example', type: 'Discussions', hostName: 'Kv', own: true }]); await late.f.flush();
    assert.deepEqual(originOptions(root), ['', 'https://fresh.example']);
    assert.deepEqual(late.f.errors, []);
});

test('Other… adds a valid service address to the list and rejects anything else', async () => {
    const { f, calls } = suggestionFixture([]);
    const dialogs = [];
    f.cList.ui = { buildDialogModal: (title, body, buttons, opts) => {
        const dialog = { title, body, buttons, opts, closed: false, close: () => { dialog.closed = true; } };
        dialogs.push(dialog); return dialog;
    } };
    const root = await openRoomForm(f); await f.flush();
    const press = label => dialogs.at(-1).buttons.find(button => button.label === label).onClick(dialogs.at(-1).close);
    const otherButton = root.querySelectorAll('button').find(button => button.textContent === 'Other…');
    assert.ok(otherButton.className.includes('btn-interior'));
    otherButton.click();
    assert.equal(dialogs.length, 1); assert.equal(dialogs[0].opts.stacked, true);
    const input = dialogs[0].body.querySelector('#_keyOtherInput');
    for (const bad of ['http://rooms.example', 'https://rooms.example/path', 'https://u:p@rooms.example', 'not a url']) {
        input.value = bad; press('Use this service');
        assert.equal(dialogs[0].closed, false, bad);
        assert.equal(dialogs[0].body.querySelector('.error-message').hidden, false);
    }
    input.value = ' https://other.example/ '; press('Use this service');
    assert.equal(dialogs[0].closed, true);
    assert.deepEqual(originOptions(root), ['', 'https://other.example']);
    assert.equal(root.querySelector('#_keyInput').value, 'https://other.example');
    assert.equal(f.writes.length, 0); assert.deepEqual(calls.checks, []);
});

test('adding a service that refuses this account server saves nothing and keeps the form open', async () => {
    const add = async initial => {
        let check = initial;
        const { f, calls } = suggestionFixture([], { check: origin => check(origin) });
        const root = f.ctx.kvstoreAccountsPanel(); await f.flush(); await root.querySelector('#add-account-btn').click();
        await root.querySelectorAll('button').find(button => button.textContent.endsWith('Room directory')).click();
        root.querySelector('#_keyInput').value = 'https://rooms.example'; root.querySelector('#titleInput').value = 'Rooms';
        await root.querySelector('#submitBtn').click(); await f.flush();
        return { f, calls, root, setCheck: next => { check = next; } };
    };
    const refused = await add(() => ({ accepted: false, issuer: 'https://kv.test' }));
    assert.equal(refused.f.writes.length, 0); assert.deepEqual(refused.calls.checks, ['https://rooms.example']);
    assert.equal(refused.f.errors.length, 1); assert.ok(refused.f.errors[0].message.includes("doesn't accept accounts from https://kv.test, so the account was not added"));
    assert.ok(!refused.f.messages.includes('Account saved.'));
    assert.equal(refused.root.querySelector('#_keyInput').value, 'https://rooms.example');
    for (const result of [{ accepted: true }, { accepted: null }]) {
        const ok = await add(() => result); assert.equal(ok.f.writes.length, 1); assert.deepEqual(ok.f.errors, []);
    }
    // Editing an existing account does not re-check it.
    const edit = await add(() => ({ accepted: true }));
    edit.setCheck(() => ({ accepted: false, issuer: 'https://kv.test' }));
    edit.calls.checks.length = 0; edit.f.errors.length = 0;
    await edit.root.querySelectorAll('button').find(button => button.textContent.includes('Rooms')).click(); await edit.f.flush();
    await edit.root.querySelector('#submitBtn').click(); await edit.f.flush();
    assert.equal(edit.f.writes.length, 2); assert.deepEqual(edit.calls.checks, []);
});

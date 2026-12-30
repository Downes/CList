const {scriptPath}=require('./helpers/script-paths.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Element } = require('./helpers/account-fixture.cjs');
const source = name => fs.readFileSync(scriptPath(name + '.js'), 'utf8');
const { fixture } = require('./helpers/reader-fixture.cjs');

test('reader state transitions are DOM-free and obsolete completion cannot overwrite a newer request', () => {
    const ctx = vm.createContext({}); vm.runInContext(source('reader-state'), ctx);
    const first = ctx.beginReaderRequest(ctx.createReaderState(), 'a', 'Test', 'Timeline');
    const second = ctx.beginReaderRequest(first, 'b', 'Test', 'Timeline');
    assert.equal(first.accountKey, 'a'); assert.equal(second.accountKey, 'b');
    assert.equal(ctx.finishReaderRequest(second, first.requestId, 'old error'), second);
    assert.equal(ctx.resetReaderState(second, 'public').accountKey, null);
    assert.equal('window' in ctx, false); assert.equal('document' in ctx, false);
});

test('selection captures account inputs, keeps credentials out of state and supports the existing registry signature', async () => {
    const f = fixture(); await f.ctx.switchReaderAccount('a');
    assert.equal(f.contexts[0].account.title, 'a'); assert.equal(f.contexts[0].account.id, 'private-credential');
    f.contexts[0].account.title = 'mutated'; assert.equal(JSON.parse(f.CList.accounts[0].value).title, 'a');
    assert.equal(f.CList.state.reader.accountKey, 'a'); assert.equal(f.CList.state.reader.feedName, 'Timeline');
    assert.equal(f.CList.state.reader.status, 'ready');
    assert.equal(JSON.stringify(f.CList.state.reader).includes('private-'), false);
});

test('late initialization success/error and its cleanup timer cannot change the newly selected account', async () => {
    const f = fixture(); const gates = [];
    f.CList.readers.Test.initialize = (account, context) => new Promise((resolve, reject) => gates.push({ account, context, resolve, reject }));
    const a = f.ctx.switchReaderAccount('a'), b = f.ctx.switchReaderAccount('b');
    assert.equal(gates[0].context.signal.aborted, true); gates[1].resolve(); await b;
    gates[0].context.commit(() => f.commits.push('old')); gates[0].reject(Error('old error')); await a;
    assert.equal(f.CList.state.reader.accountKey, 'b'); assert.equal(f.CList.state.reader.status, 'ready');
    assert.deepEqual(f.errors, []); assert.deepEqual(f.commits, []);
    const c = f.ctx.switchReaderAccount('a'); f.timers[0]();
    assert.equal(f.events.filter(e => e.type === 'clear').length, 0);
    gates[2].resolve(); await c;
});

test('context-aware feed loads capture a new generation and suppress late feed commits', async () => {
    const f = fixture(); const gates = [];
    f.CList.readers.Test.supportsRequestContext = true;
    f.CList.readers.Test.feedFunctions = { First: ctx => new Promise(resolve => gates.push({ ctx, resolve })),
        Second: ctx => new Promise(resolve => gates.push({ ctx, resolve })), Refresh() {} };
    await f.ctx.switchReaderAccount('a');
    const run = f.events.find(e => e.type === 'begin').run;
    const first = run('First'), second = run('Second');
    gates[1].ctx.commit(() => f.commits.push('second')); gates[1].resolve(); await second;
    await gates[0].ctx.render(['old'], {}); gates[0].ctx.commit(() => f.commits.push('first')); gates[0].resolve(); await first;
    assert.deepEqual(f.commits, ['second']); assert.equal(f.CList.state.reader.feedName, 'Second');
    await run('Refresh'); assert.equal(f.CList.state.reader.feedName, 'Second');
});

test('legacy feed actions still receive zero arguments; removed accounts and session changes invalidate requests', async () => {
    const f = fixture(); let args;
    f.CList.readers.Test.feedFunctions.Timeline = function() { args = arguments.length; };
    await f.ctx.switchReaderAccount('a'); await f.events.find(e => e.type === 'begin').run('Timeline'); assert.equal(args, 0);
    let finish; f.CList.readers.Test.initialize = () => new Promise(resolve => finish = resolve);
    const pending = f.ctx.switchReaderAccount('a'); f.setToken('different'); finish(); await pending;
    assert.equal(f.CList.state.reader.mode, 'idle'); assert.equal(f.CList.state.reader.accountKey, null);
    f.CList.accounts = []; await f.ctx.switchReaderAccount('a'); assert.equal(f.errors.at(-1), 'invalid');
});

test('current initialization errors settle state once; explicit invalidation and public selection cancel ownership', async () => {
    const f = fixture(); f.CList.readers.Test.initialize = async () => { throw Error('denied'); };
    await f.ctx.switchReaderAccount('a'); assert.equal(f.CList.state.reader.status, 'failed'); assert.deepEqual(f.errors, ['denied']);
    f.ctx.invalidateReader('collections'); assert.equal(f.CList.state.reader.mode, 'collections');
    f.ctx.isRegistered = () => false; await f.ctx.playRead(); assert.equal(f.CList.state.reader.mode, 'public');
});

test('shared renderer checks ownership after awaited normalization so late items cannot enter a new feed', async () => {
    const container = new Element('div'), CList = { ui: {}, checkAnnotationsBatch() {} }; let current = true, release;
    const ctx = vm.createContext({ window: { CList }, document: { createElement: tag => new Element(tag) },
        createFeedHeader: () => new Element('header'), makeListing: () => new Element('article') });
    const text = source('ui'); const start = text.indexOf('window.CList.ui.renderFeed = async function');
    vm.runInContext(text.slice(start, text.indexOf('// ============================================================================', start)), ctx);
    CList.ui.renderLoadMoreButton = () => { throw Error('stale load-more rendering'); };
    const pending = CList.ui.renderFeed(['old'], container, { normalize: () => new Promise(r => release = r), isCurrent: () => current });
    current = false; container.innerHTML = ''; container.appendChild(new Element('new-feed')); release({}); await pending;
    assert.deepEqual(container.children.map(c => c.tagName), ['new-feed']);
});

test('reader account view preserves special-entry ordering and optional handler-independent visibility', () => {
    const container = new Element('div'), list = new Element('div'); list.appendChild(new Element('account'));
    const CList = { ui: { view: {} } }; const ctx = vm.createContext({ window: { CList },
        document: { getElementById: () => container, createElement: tag => new Element(tag) }, makeAccountList: () => list });
    vm.runInContext(source('reader-view'), ctx);
    CList.ui.reader.accounts([], { annotations: true, collections: true, onAccount() {}, onAnnotations() {}, onCollections() {} });
    const labels = list.children.slice(1).map(button => button.children[1].textContent);
    assert.deepEqual(labels, ['Annotations', 'Collections']);
    assert.equal('fetch' in ctx, false);
});


test('a non-Error initializer rejection still leaves failed state and useful feedback', async () => {
    const f = fixture(); f.CList.readers.Test.initialize = async () => { throw 'service rejected'; };
    await f.ctx.switchReaderAccount('a');
    assert.equal(f.CList.state.reader.status, 'failed'); assert.equal(f.CList.state.reader.error, 'service rejected');
    assert.deepEqual(f.errors, ['service rejected']);
});


test('captured row navigation survives pagination but cannot navigate a different account or session', async () => {
    const f=fixture();await f.ctx.switchReaderAccount('a');const context=f.contexts[0].context;
    await context.next(async()=>{});assert.equal(context.isCurrent(),false);assert.equal(context.isAccountCurrent(),true);
    let calls=0;await context.navigate(async next=>{calls++;assert.equal(next.account.id,'private-credential');},'Thread');
    assert.equal(calls,1);assert.equal(f.CList.state.reader.feedName,'Thread');
    await f.ctx.switchReaderAccount('b');await context.navigate(async()=>{calls++;});assert.equal(calls,1);
});

test('external reader surfaces share invalidation, capture session and do not restore after another reader starts', async () => {
    const f=fixture();f.CList.ui.view={feedContainer:{}};
    const first=f.ctx.captureReaderSurface('public');await first.render(['public'],{});assert.equal(first.isCurrent(),true);
    await f.ctx.switchReaderAccount('a');assert.equal(first.isCurrent(),false);assert.equal(first.signal.aborted,true);
    const second=f.ctx.captureReaderSurface('annotations');f.setToken('another-session');assert.equal(second.isCurrent(),false);
});


test('initial account selection chooses a reading feed instead of a registry UI action', async () => {
 const f=fixture();f.CList.readers.Test.uiActions=['Post','Search'];f.CList.readers.Test.feedFunctions={Post(){},Timeline(){},Search(){}};
 await f.ctx.switchReaderAccount('a');assert.equal(f.CList.state.reader.feedName,'Timeline');
});

test('Read menu tool waits for registration and rejects session replacement',async()=>{
 for(const stale of [false,true]){
  const f=fixture();let release,calls=0;const gate=new Promise(resolve=>{release=resolve;});
  f.CList.startup={ensureGroups:async(ids,current)=>{assert.equal(ids,null);await gate;return current();}};
  const pending=f.ctx.runReaderMenuTool(()=>{calls++;},'annotations');
  assert.equal(calls,0);if(stale)f.CList.state.username='replacement';release();
  assert.equal(await pending,!stale);assert.equal(calls,stale?0:1);
 }
});
test('Read menu tool uses shared navigation lifetime and reports current loading failures',async()=>{
 const f=fixture();let guard,action,calls=0;
 f.CList.startup={runAction:async(fn,current)=>{action=fn;guard=current;return true;}};
 await f.ctx.runReaderMenuTool(()=>{calls++;});assert.equal(calls,0);assert.equal(guard(),true);
 await action();assert.equal(calls,1);f.ctx.invalidateReader();assert.equal(guard(),false);
 f.CList.startup={ensureGroups:async()=>{throw Error('tool offline');}};
 assert.equal(await f.ctx.runReaderMenuTool(()=>{}),false);assert.ok(f.errors.includes('tool offline'));
});

test('reader initialization observation emits fixed names and numeric request identity only',async()=>{
 const f=fixture(),marks=[];f.ctx.window.performance={mark:(name,options)=>marks.push({name,detail:options.detail})};
 await f.ctx.switchReaderAccount('a');
 assert.deepEqual(marks.map(row=>row.name),['clist:accountReaderRequested','clist:accountReaderCodeReady','clist:accountReaderSettled']);
 assert.equal(new Set(marks.map(row=>row.detail.requestId)).size,1);
 assert.ok(marks.every(row=>Object.keys(row.detail).every(key=>['requestId','outcome'].includes(key))&&Number.isSafeInteger(row.detail.requestId)));
 assert.ok(!JSON.stringify(marks).includes('private'));
});

test('reader observation distinguishes preparation failure and obsolete preparation',async()=>{
 for(const stale of [false,true]){
  const f=fixture(),marks=[];let reject;
  f.ctx.window.performance={mark:(name,options)=>marks.push({name,detail:options.detail})};
  f.CList.startup={ensureGroups:()=>new Promise((_,fail)=>{reject=fail;})};
  const run=f.ctx.switchReaderAccount('a');if(stale)f.ctx.invalidateReader();reject(Error('private failure text'));await run;
  assert.equal(marks.at(-1).detail.outcome,stale?'obsolete':'failed');
  assert.ok(!marks.some(row=>row.name.endsWith('CodeReady')));assert.ok(!JSON.stringify(marks).includes('private'));
 }
});

test('audited catalog reader group bypasses full readiness only after session restoration',async()=>{
 for(const restored of [true,false]){
  const f=fixture(),calls=[];f.CList.state.sessionLifecycle={phase:restored?'ready':'restoring'};
  f.CList.serviceCatalog={getAccountType:()=>({readerGroup:'audited-reader'})};
  f.CList.startup={ensureGroups:async(ids,current,options)=>{calls.push({ids,options});return current();},ensureAccountTypes:async()=>{calls.push('full');return true;}};
  await f.ctx.switchReaderAccount('a');
  if(restored){assert.equal(JSON.stringify(calls),JSON.stringify([{ids:['audited-reader'],options:{partial:true}}]));}
  else assert.deepEqual(calls,['full']);
  assert.equal(f.contexts.length,1);
 }
});

test('account data cannot supply an unaudited partial reader group',async()=>{
 const f=fixture(),calls=[];f.CList.state.sessionLifecycle={phase:'ready'};
 const data=JSON.parse(f.CList.accounts[0].value);data.readerGroup='forged-group';f.CList.accounts[0].value=JSON.stringify(data);
 f.CList.serviceCatalog={getAccountType:()=>({type:'Test'})};
 f.CList.startup={ensureGroups:async()=>{throw Error('Partial must not be selected');},ensureAccountTypes:async()=>{calls.push('full');return true;}};
 await f.ctx.switchReaderAccount('a');assert.deepEqual(calls,['full']);assert.equal(f.contexts.length,1);
});


test('private reader renders text only and invalidation removes just its own content',()=>{
    const container=new Element('div'),CList={ui:{view:{feedContainer:container}}};
    const ctx=vm.createContext({window:{CList},document:{createElement:tag=>new Element(tag)}});
    vm.runInContext(source('reader-view'),ctx);
    const abort=new AbortController(),context={isCurrent:()=>!abort.signal.aborted,signal:abort.signal};
    const hostile='<img src="https://evil.invalid/" onerror="alert(1)">';
    CList.ui.reader.privateDocument({title:'<script>bad()</script>',text:hostile},context);
    assert.equal(container.children[0].tagName,'article');
    assert.deepEqual(container.children[0].children.map(c=>c.tagName),['h2','p']);
    assert.equal(container.children[0].children[1].textContent,hostile);
    assert.equal(container.querySelector('img'),null);assert.equal(container.querySelector('script'),null);
    abort.abort();assert.equal(container.children.length,0);
    container.appendChild(new Element('new-feed'));
    CList.ui.reader.privateDocument({title:'late',text:'late'},context);
    assert.equal(container.children[0].tagName,'new-feed');
});

test('explicit PWS Open captures reader before loading, suppresses stale grant and presents denial locally',async()=>{
    const f=fixture(),shown=[],loads=[];let valid=true,release,opens=0;f.CList.ui.view={feedContainer:new Element('div')};
    f.CList.ui.reader.privateDocument=(model,context)=>{assert.ok(context.isCurrent());shown.push(model.text);};
    f.CList.startup={ensureGroups:async(groups,current,options)=>{loads.push({groups,options});return current();}};
    f.ctx.pwsCaptureSetup=current=>({assert(){if(!current())throw Error('stale reader');},fetch(){}});
    f.ctx.pwsOpenTestGrant=async()=>{opens++;return new Promise(resolve=>release=resolve);};
    vm.runInContext(source('dynamicp2p_control'),f.ctx);
    await f.ctx.openPwsTestGrantInReader({},'did',()=>false);assert.equal(loads.length,0);
    const pending=f.ctx.openPwsTestGrantInReader({},'did',()=>valid);
    await new Promise(setImmediate);assert.equal(opens,1);assert.equal(f.CList.state.reader.mode,'private-pws');
    f.ctx.invalidateReader('public');release({allowed:true,document:{title:'late',text:'late secret'}});await pending;
    assert.deepEqual(shown,['Loading test document...']);
    const denied=f.ctx.openPwsTestGrantInReader({},'did',()=>valid);await new Promise(setImmediate);
    release({allowed:false,status:404});await denied;assert.equal(shown.at(-1),'Delegated read denied or grant expired.');
    assert.equal(loads.every(x=>x.options.partial&&x.groups.join()==='pws-delegation'),true);
});

test('legacy connected PWS account is readable by name and unconnected accounts are rejected',async()=>{
    const f=fixture();f.CList.defaults={PWS:'https://spaces.example.test'};f.ctx.URL=URL;vm.runInContext(source('service-catalog'),f.ctx);
    const uri='https://spaces.example.test/space/test/',account={type:'PWS',title:'My Space',instance:uri,pwsOwnerDid:'did:key:owner',pwsStage:'connected',permissions:''};
    f.CList.accounts.push({key:uri,value:JSON.stringify(account)});
    f.CList.readers.PWS={initialize:async(a,context)=>f.contexts.push({account:a,context})};
    await f.ctx.switchReaderAccount(uri);assert.equal(f.contexts.at(-1).account.title,'My Space');
    f.CList.accounts.at(-1).value=JSON.stringify({...account,pwsStage:'prepared'});await f.ctx.switchReaderAccount(uri);
    assert.equal(f.errors.at(-1),'invalid');
});

test('Shared with me is a local Read action with no configured PWS account and demand-loads only on selection',async()=>{
    const f=fixture(),calls=[],rendered=[];let menu,enabled=true;
    f.CList.ui.view={feedContainer:new Element()};f.CList.ui.reader.accounts=(_accounts,options)=>{menu=options;};
    f.CList.serviceAccess={capture:()=>({current:()=>enabled,assert(){}})};
    f.CList.startup={ensureGroups:async(ids,current,options)=>{calls.push(Array.from(ids));assert.equal(options.partial,true);return current();}};
    f.ctx.pwsReadDocumentList=async(account,context)=>rendered.push({account,context});
    f.ctx.populateReadAccountList(f.CList.accounts);assert.equal(menu.sharedWithMe,true);assert.equal(calls.length,0);
    await menu.onSharedWithMe();assert.deepEqual(calls,[['pws-document-library']]);assert.equal(rendered[0].account,null);
    f.ctx.invalidateReader();assert.equal(rendered[0].context.isCurrent(),false);
});

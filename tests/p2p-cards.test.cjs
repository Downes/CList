const {scriptPath}=require('./helpers/script-paths.cjs');
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const { menuShellDocument } = require('./helpers/menu-shell-dom.cjs');
const ctx = vm.createContext({ document: menuShellDocument(), window: { CList: { state: {} } }, URL, structuredClone, console: { error() {} } });
for (const name of ['dynamicp2p_cards_view', 'dynamicp2p_cards', 'dynamicp2p']) vm.runInContext(fs.readFileSync(scriptPath(name + '.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync('tests/helpers/p2p-cards-fixture.js', 'utf8'), ctx);
for (const [name, run] of vm.runInContext('p2pCardsCases', ctx)) test(name, () => run((condition, message) => assert.ok(condition, message)));

test('actual invite bridge passes row ownership through the opening API',async()=>{
 await vm.runInContext(`(async()=>{
  const f=cardsFixture(true);let guard;
  window.openCollabInvite=async(invite,current)=>{guard=current;};
  const row=f.invite({docId:'original'},'Peer');await f.button(row,'Open in CList').onclick();
  if(typeof guard!=='function'||!guard())throw Error('Missing live caller guard');
  row.remove();if(guard())throw Error('Removed row still owns opening');f.dispose();
 })()`,ctx);
});


test('isolated browser helper retains CList reference capture without changing ordinary Reader navigation',()=>{
    const calls=[],window={CList:{_openedWindowRefs:{}},open:(...args)=>calls.push(args)};
    const c=vm.createContext({window,URL,Date,document:{getElementById:()=>null}});
    const ui=fs.readFileSync('js/core/ui.js','utf8');
    vm.runInContext(ui.slice(ui.indexOf('function _makeMinimalRef('),ui.indexOf('// Open a bare URL')),c);
    const url='https://source.invalid/page';window.openInBrowser(url,undefined,{isolated:true});
    assert.match(calls[0][2],/noopener,noreferrer/);assert.equal(window.CList._lastOpenedWindowRef.url,url);
    window.openInBrowser('https://reader.invalid/');assert.doesNotMatch(calls[1][2],/noopener/);
});

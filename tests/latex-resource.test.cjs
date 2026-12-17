const {scriptPath}=require('./helpers/script-paths.cjs');
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const { menuShellDocument } = require('./helpers/menu-shell-dom.cjs');
const document = menuShellDocument(), create = document.createElement;
// Browser CSS declarations serialize hex colors as rgb(). Exercise that boundary here.
document.createElement = tag => {
    const node = create(tag); let color = '';
    Object.defineProperty(node.style, 'color', { get: () => color, set(value) {
        const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
        if (!hex) { color = value; return; }
        const digits = hex[1].length === 3 ? [...hex[1]].map(digit => digit + digit).join('') : hex[1];
        color = 'rgb(' + [0, 2, 4].map(offset => parseInt(digits.slice(offset, offset + 2), 16)).join(', ') + ')';
    } }); return node;
};
const context = vm.createContext({ document, structuredClone, console: { error() {} }, window: { CList: { state: {}, config: {}, ui: {} } } });
for (const name of ['latex_resource', 'latex_resource_view']) vm.runInContext(fs.readFileSync(scriptPath(name + '.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync('tests/helpers/latex-resource-fixture.js', 'utf8'), context);
for (const [name, run] of vm.runInContext('latexResourceCases', context)) test(name, () => run((condition, message) => assert.ok(condition, message)));

test('project resource waits for sync and ignores late sync after replacement',async()=>{
 const f=context.latexResourceFixture(),target=f.target();let mounts=0;target.modules.mountLatexProjectEditor=()=>{mounts++;return{destroy(){}};};
 const first=f.lifecycle.start(target);assert.equal(mounts,0);assert.equal(f.installed,null);f.providers[0].options.onSynced({state:false});await Promise.resolve();assert.equal(mounts,0);
 f.providers[0].options.onSynced({state:true});await first.ready;assert.equal(mounts,1);assert.equal(f.installed,first);f.providers[0].options.onSynced({state:true});await Promise.resolve();assert.equal(mounts,1);
 const second=f.lifecycle.start(f.target('replacement'));f.lifecycle.dispose();f.providers[1].options.onSynced({state:true});await assert.rejects(second.ready,/expired/);await Promise.resolve();assert.equal(mounts,1);f.host.remove();
});

test('local project staging keeps the previous resource until success and restores it on binding failure',async()=>{
 const f=context.latexResourceFixture(),original=f.lifecycle.start(f.target());let reject,resolve,suspended=[];original.editor.suspend=value=>suspended.push(value);
 const target=f.target('local-project');target.local=true;target.seed={};target.modules.createLatexProjectDocument=Y=>new Y.Doc();target.modules.mountLatexProjectEditor=()=>({ready:new Promise((yes,no)=>{resolve=yes;reject=no;}),destroy(){}});
 const pending=f.lifecycle.start(target);assert.equal(f.providers.length,1);assert.equal(f.installed,original);assert.deepEqual(suspended,[true]);reject(Error('Mount failure'));await assert.rejects(pending.ready,/Mount failure/);assert.equal(f.installed,original);assert.equal(f.lifecycle.snapshot(),original);assert.deepEqual(suspended,[true,false]);assert.ok(!f.calls.some(call=>call[0]==='provider-destroy'));
 const success=f.lifecycle.start(target);resolve();await success.ready;assert.equal(f.providers.length,1);assert.equal(f.installed,success);assert.ok(f.calls.some(call=>call[0]==='provider-destroy'));f.dispose();
});

test('expired native load acceptance rolls back staged mounting without losing original local resource',async()=>{
 const f=context.latexResourceFixture(),original=f.lifecycle.start(f.target());let resolve;
 const target=f.target('staged');target.local=true;target.seed={};target.modules.createLatexProjectDocument=Y=>new Y.Doc();target.modules.mountLatexProjectEditor=()=>({ready:new Promise(done=>resolve=done),destroy(){}});target.acceptCurrent=()=>false;
 const pending=f.lifecycle.start(target);resolve();await assert.rejects(pending.ready,/expired/);assert.equal(f.lifecycle.snapshot(),original);assert.equal(f.installed,original);assert.ok(!f.calls.some(call=>call[0]==='provider-destroy'));f.dispose();
});

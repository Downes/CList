const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('common link/invite capture, readiness, ownership, retry and delegation',async()=>{
 const document=menuShellDocument(),context=vm.createContext({document,window:{},console:{error(){}},URL,Promise,JSON});
 for(const p of ['tests/helpers/collab-entry-fixture.js','js/services/collab/collab_opening_workflow.js','js/services/collab/collab_creation_workflow.js','js/services/collab/collab-entry.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);
 let count=0;await vm.runInContext('runCollabEntryChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,27);
});
test('common entry closure omits core and exactly one delegated listener remains',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),context=vm.createContext({});
 vm.runInContext(fs.readFileSync('js/core/feature-plan.js','utf8'),context);const plan=context.createFeaturePlan(groups),core=groups.find(g=>g.id==='collab-core'),entry=plan.resolve(['collab-entry']).scripts;
 assert.equal(core.scripts.length,28);assert.ok(core.onDemand);assert.ok(core.scripts.every(url=>!entry.includes(url)));
 assert.ok(!fs.readFileSync('js/services/collab/collab.js','utf8').includes("document.addEventListener('click'"));
});

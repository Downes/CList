const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('common editor sharing captures before readiness and rejects replaced owners',async()=>{
 const document=menuShellDocument(),button=document.createElement('button');button.id='editor-share-button';document.body.appendChild(button);
 const context=vm.createContext({document,window:{},console:{error(){}},Promise,Map,JSON,URL,queueMicrotask});
 for(const path of ['tests/helpers/editor-sharing-fixture.js','js/editors/editor-sharing.js','tests/helpers/editor-sharing-entry-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),context);
 let count=0;await vm.runInContext('runEditorSharingEntryChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,20);
});
test('production common entry is independent of Collab and panel dispatch is demand-only',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 const context=vm.createContext({});vm.runInContext(fs.readFileSync('js/core/feature-plan.js','utf8'),context);const plan=context.createFeaturePlan(groups);
 assert.ok(!plan.resolve(['editor-sharing-entry']).scripts.some(url=>url.includes('collab')));
 assert.ok(groups.find(group=>group.id==='collab-core').onDemand);
 assert.equal(groups.find(group=>group.id==='editor-sharing').onDemand,true);
});

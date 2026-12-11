const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('common creation entry reuses readiness with detached seeds and caller lifetime',async()=>{
 const context=vm.createContext({document:menuShellDocument(),window:{},URL,Promise,JSON,console:{error(){}}});
 for(const p of ['tests/helpers/collab-entry-fixture.js','js/services/collab/collab_opening_workflow.js','js/services/collab/collab_creation_workflow.js','js/services/collab/collab-entry.js','tests/helpers/collab-creation-entry-fixture.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);
 let count=0;await vm.runInContext('runCollabCreationEntryChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,25);
});

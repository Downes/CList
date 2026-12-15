const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const{menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const bundle=import('../js/vendor/collab-editor-bundle.js');
const document=menuShellDocument();const ctx=vm.createContext({document,console:{error(){}},showStatusMessage(){},showErrorModal(){},AggregateError});
for(const file of ['js/services/collab/collab_connection_view.js','js/services/collab/collab_connection.js','js/services/collab/collab_content_workflow.js','tests/helpers/collab-local-promotion-fixture.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
for(const[name,run]of vm.runInContext('localPromotionCases',ctx))test(name,async()=>run((await bundle).Y,(ok,label)=>assert.ok(ok,label)));

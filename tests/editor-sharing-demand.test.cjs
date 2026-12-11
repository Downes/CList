const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('production loading omits sharing dispatch until first actual action',async()=>{
 const document=menuShellDocument(),button=document.createElement('button');button.id='editor-share-button';document.body.appendChild(button);
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 const context=vm.createContext({document,window:{},editorSharingDemandGroups:groups,console:{error(){}},Promise,Map,JSON,URL,queueMicrotask});
 for(const p of ['js/core/feature-plan.js','js/core/feature-loader.js','tests/helpers/editor-sharing-fixture.js','js/services/collab/collab_share_requests.js','js/services/collab/collab_share_view.js','js/services/collab/collab_share.js','js/editors/editor-sharing.js','tests/helpers/editor-sharing-demand-fixture.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);
 context.deliverEditorSharingPanel=async url=>vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),context);
 let count=0;await vm.runInContext('runEditorSharingDemandChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,14);
});

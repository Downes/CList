const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const{menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const document=menuShellDocument(),create=document.createElement;
// Exercise native-style dispatch rather than reading the small DOM fixture's listener table.
document.createElement=tag=>{const node=create(tag),listeners=node.listeners;node.addEventListener=(type,callback)=>{listeners[type]=callback;};node.dispatchEvent=event=>{listeners[event.type]?.(event);return true;};delete node.listeners;return node;};
const context=vm.createContext({window:{CList:{state:{},config:{},ui:{},publishers:{}}},document,editorHandlers:{},structuredClone,Event,console:{error(){}}});
for(const name of ['annotation-workflow','annotation-publishing','annotation-view','annotate_publish','annotate_draft_state','annotate_draft_view','annotate_draft','annotate_body_view','annotate_body','annotate_send_view','annotate_send','annotate-editor'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
vm.runInContext(fs.readFileSync('tests/helpers/annotation-send-fixture.js','utf8'),context);
for(const[name,run]of vm.runInContext('annotationSendCases',context))test(name,{timeout:2000},()=>run((condition,message)=>assert.ok(condition,message)));
test('shared policy refresh keeps draft and privacy while removing native Send choices',async()=>{
 const f=context.annotationSendFixture();
 for(const name of ['service-preferences-state','account-state'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
 vm.runInContext('publishServicePreferencePolicy(createServiceTypePreferences(),()=>true)',context);
 await f.render();f.select(0,'private');const body=f.body,refs=JSON.stringify(f.references);
 vm.runInContext("publishServicePreferencePolicy(setServiceTypeEnabled(createServiceTypePreferences(),'Annotate',false),()=>true)",context);
 await vm.runInContext('_annotationSendPanel.controller.load()',context);
 assert.equal(f.projections.at(-1).length,1);assert.equal(f.body,body);assert.equal(JSON.stringify(f.references),refs);
 const fields=f.section.querySelectorAll('select');assert.equal(fields[1].value,'private');f.dispose();
});
test('disable and re-enable during body capture cannot revive the original Send',async()=>{
 const f=context.annotationSendFixture(),gate=context.annotationSendGate();
 vm.runInContext('publishServicePreferencePolicy(createServiceTypePreferences(),()=>true)',context);
 await f.render();assert.equal(f.state.phase,'ready',f.section.textContent);f.behavior.body=()=>gate.promise;const pending=f.send();await context.annotationSendFlush();
 vm.runInContext("publishServicePreferencePolicy(setServiceTypeEnabled(createServiceTypePreferences(),'Annotate',false),()=>true);publishServicePreferencePolicy(createServiceTypePreferences(),()=>true)",context);
 gate.resolve('Captured');await pending;
 assert.equal(f.calls.filter(call=>call[0]==='fetch').length,0);assert.equal(f.switched.length,0);f.dispose();
});
test('accepted Send result remains visible after policy refresh without changing draft',async()=>{
 const f=context.annotationSendFixture(),gate=context.annotationSendGate();
 vm.runInContext('publishServicePreferencePolicy(createServiceTypePreferences(),()=>true)',context);
 await f.render();const body=f.body;f.behavior.fetch=()=>gate.promise;const pending=f.send();await context.annotationSendFlush();
 vm.runInContext("publishServicePreferencePolicy(setServiceTypeEnabled(createServiceTypePreferences(),'Annotate',false),()=>true)",context);
 await vm.runInContext('_annotationSendPanel.controller.load()',context);gate.resolve({ok:true,json:async()=>({id:'accepted'})});await pending;
 assert.equal(f.calls.filter(call=>call[0]==='fetch').length,1);assert.equal(f.body,body);assert.equal(f.switched.length,0);
 assert.match(f.section.textContent,/Destination: <Store literal>/);f.dispose();
});

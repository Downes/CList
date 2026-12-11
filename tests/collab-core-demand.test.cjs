const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('production cold core registration evaluates actual implementation without mounting',async()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 const context=vm.createContext({document:menuShellDocument(),window:{},collabCoreDemandGroups:groups,URL,JSON,Promise,console,fetch(){throw Error('Unexpected service request');}});
 for(const p of ['js/core/feature-plan.js','js/core/feature-loader.js','tests/helpers/collab-core-demand-fixture.js','js/editors/editor-feature-catalog.js','js/services/collab/collab_opening_workflow.js','js/services/collab/collab_creation_workflow.js','js/services/collab/collab-entry.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);
 context.deliverCollabCoreScript=async url=>vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),context,{filename:url});
 let count=0;await vm.runInContext('runCollabCoreDemandChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,22);
});

for (const mode of ['cold','stale','retry']) test('common document browser readiness '+mode, async()=>{
 const context=vm.createContext({document:menuShellDocument(),window:{},URL,JSON,Promise,console,mode});
 for(const p of ['tests/helpers/collab-core-demand-fixture.js','js/services/collab/collab-entry.js']) vm.runInContext(fs.readFileSync(p,'utf8'),context);
 await vm.runInContext(`(async()=>{
  const C=window.CList,menu=C.loaders[0];let calls=0,attempts=0;
  C.startup={ensureGroups:async(ids,current)=>{
   if(ids.join()!=='collab-core')throw Error('Wrong readiness group');
   if(mode==='retry'&&++attempts===1)throw Error('synthetic download failure');
   if(mode==='stale')C.state.editorControls={id:2};
   C.collabDocumentsLoader={load(){calls++;return 'loaded';}};return true;
  }};
  if(mode==='retry'){let failed=false;try{await menu.load();}catch(error){failed=error.message==='synthetic download failure';}if(!failed||calls)throw Error('Failure must propagate without dispatch');}
  const result=await menu.load();
  if(mode==='stale'){if(result!==false||calls)throw Error('Retired controls dispatched');}
  else if(result!=='loaded'||calls!==1)throw Error('Cold browser dispatch failed');
 })()`,context);
});

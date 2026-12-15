const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs'),{editingInvitationForwardCases,editingInvitationAnnouncementCases}=require('./helpers/editing-invitation-forward-fixture.js');
test('editing holders forward the original link without owner API or extra authority',async()=>{
 const ctx=vm.createContext({document:menuShellDocument(),console,URL,URLSearchParams,window:{CList:{}}});
 for(const path of ['js/editors/editor-sharing.js','js/services/collab/collab_opening_workflow.js','js/services/collab/collab_share.js','js/services/collab/collab_share_view.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
 let count=0;await editingInvitationForwardCases({createResource:ctx.createEditorInvitationForwarding,createController:ctx.createCollabShareController,createView:ctx.createCollabShareView,document:ctx.document,check:(ok,message)=>{assert.ok(ok,message);count++}});assert.equal(count,13);
});

test('Collab and LaTeX actual opening adapters retain original invitation with live resource ownership',async()=>{
 for(const type of ['collab','latex']) {
  const file=type==='collab'?'js/services/collab/collab.js':'js/editors/latex/latex.js',source=fs.readFileSync(file,'utf8');
  let code;
  if(type==='collab'){const start=source.indexOf('        async openSharedDocument(');code='({'+source.slice(start,source.indexOf('        getSharing:',start))+'})';}
  else {const start=source.indexOf('        openSharedDocument: async');code='({'+source.slice(start,source.indexOf('        getSharing:',start))+'})';}
  let valid=true,captured;const resource={editor:{}},target={docId:'exact',document:{title:'Title'},title:'Title',mode:'edit',wsUrl:'wss://c.invalid',authorization:{}};
  const ctx=vm.createContext({selectCollabOpening:async()=>()=>true,connectToDoc:async()=>resource,currentDocTitle:'',currentDocId:'exact',tiptapEditor:resource.editor,
   connectionLifecycle:{owned:()=>valid},resourceLifecycle:{snapshot:()=>resource,owned:()=>valid},setDocTitle:()=>{},localPartOf:x=>x,
   createEditorInvitationForwarding:(value,link,current)=>{captured={value,link,current};return{forwardOnly:true,current}},invitationForwarding:null});
  const handler=vm.runInContext(code,ctx);assert.equal(await handler.openSharedDocument(target,()=>true,'original-edit-link'),true);assert.equal(captured.link,'original-edit-link');assert.equal(captured.current(),true);valid=false;assert.equal(captured.current(),false);
 }
});
test('actual Slides adapter retains invitation only after accepted connection and expires on replacement',async()=>{
 const source=fs.readFileSync('js/editors/slides/slides.js','utf8'),start=source.indexOf('        openSharedDocument: async'),end=source.indexOf('        getSharing:',start);let valid=true,captured;
 const owner={openSharedDocument:async()=>true,captureConnectionCurrent:()=>()=>valid};
 const ctx=vm.createContext({instance:owner,invitationForwarding:null,createEditorInvitationForwarding:(target,link,current)=>{captured={link,current};return{current}}});
 const handler=vm.runInContext('({'+source.slice(start,end)+'})',ctx);assert.equal(await handler.openSharedDocument({},()=>true,'exact-link'),true);assert.equal(captured.link,'exact-link');assert.ok(captured.current());valid=false;assert.equal(captured.current(),false);
});
test('Slides live connection capture checks provider, document and auth source',()=>{
 const source=fs.readFileSync('slides/clist-slides-poc/src/editor.js','utf8'),start=source.indexOf('  captureConnectionCurrent()'),end=source.indexOf('  get connected()',start),provider={},doc={};let valid=true;
 const ctx=vm.createContext({provider,doc,options:{captureSession:()=>({}),sessionCurrent:()=>valid}}),method=vm.runInContext('({'+source.slice(start,end)+'})',ctx).captureConnectionCurrent;
 const current=method();assert.ok(current());valid=false;assert.equal(current(),false);valid=true;ctx.provider=null;assert.equal(current(),false);
});

test('editing holders reuse Chat/Post with original authority and no owner requests',async()=>{
 const ctx=vm.createContext({document:menuShellDocument(),console:{error(){}},URL,URLSearchParams,window:{CList:{}}});
 for(const path of ['js/editors/editor-sharing.js','js/services/collab/collab_opening_workflow.js','js/services/collab/collab_share.js','js/services/collab/collab_share_view.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
 let count=0;await editingInvitationAnnouncementCases({createResource:ctx.createEditorInvitationForwarding,createController:ctx.createCollabShareController,createView:ctx.createCollabShareView,document:ctx.document,check:(ok,message)=>{assert.ok(ok,message);count++}});assert.equal(count,11);
});

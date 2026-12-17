const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs'),{collabDocumentRoutingCases}=require('./helpers/collab-document-routing-fixture.js');
test('selected owner documents use authoritative formats, guarded legacy choice and existing opening',async()=>{
 const document=menuShellDocument(),create=document.createElement;document.createElement=tag=>{const node=create(tag);node.click=()=>node.onclick?.();return node};
 const ctx=vm.createContext({document,console,MutationObserver:class{observe(){}disconnect(){}},window:{CList:{state:{},ui:{}}}});
 const interfaceSource=fs.readFileSync('js/core/interface.js','utf8'),host=interfaceSource.slice(interfaceSource.indexOf('function createModalShell('),interfaceSource.indexOf('function closeStackedModal('));
 vm.runInContext(host,ctx);
 const ui=fs.readFileSync('js/core/ui.js','utf8'),start=ui.indexOf('window.CList.ui.buildDialogModal ='),end=ui.indexOf('window.buildDialogModal =',start);
 vm.runInContext(ui.slice(start,end),ctx);ctx.buildDialogModal=ctx.window.CList.ui.buildDialogModal;
 for(const file of ['collab_documents_requests','collab_documents','collab_documents_view'])vm.runInContext(fs.readFileSync('js/services/collab/'+file+'.js','utf8'),ctx);
 let count=0;await collabDocumentRoutingCases({inspect:ctx.inspectOwnedCollabDocument,open:ctx.openOwnedCollabDocument,choose:ctx.chooseLegacyCollabDocumentFormat,document,check:(ok,message)=>{assert.ok(ok,message);count++}});assert.equal(count,17);
});

test('actual LaTeX startup suppresses fresh document creation only for existing-document mounts',async()=>{
 const source=fs.readFileSync('js/editors/latex/latex.js','utf8'),start=source.indexOf('            const activationCurrent = latexPreparation().intent()'),end=source.indexOf("            await loadPredefinedContent('latex')",start),block=source.slice(start,end);
 for(const skip of [true,false]){let generated=0,connected=0;
  const ctx=vm.createContext({options:{openingExistingDocument:skip},latexPreparation:()=>({intent:()=>()=>true,resolve:async slug=>({docId:slug,current:()=>true})}),loadDeps:async()=>{},resourceLifecycle:null,currentDocId:null,cmView:null,setDocTitle:()=>{},generateDocSlug:()=>{generated++;return'new-slug'},connectToDoc:async()=>{connected++},console,showErrorModal:()=>{throw Error('unexpected startup failure')}});
  await vm.runInContext('(async()=>{'+block+'})()',ctx);assert.equal(generated,skip?0:1);assert.equal(connected,skip?0:1);
 }
 const line=source.split('\n').find(line=>line.includes('getContent: () =>')),get=vm.runInNewContext('('+line.trim().slice('getContent: '.length).replace(/,$/,'')+')',{cmView:null,resourceLifecycle:null,captureControlSource:()=>{throw Error('no source should be captured')}});assert.equal(get(),'');
});

test('standalone routing browser fixture supplies modal host before shared builder',()=>{
 const html=fs.readFileSync('tests/collab-document-routing.browser.html','utf8');
 assert.ok(html.indexOf('window.showModal=')>=0);assert.ok(html.indexOf('window.showModal=')<html.indexOf('src="../js/core/ui.js'));
});

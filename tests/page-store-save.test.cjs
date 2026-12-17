const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const{menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const context=vm.createContext({window:{CList:{state:{},savers:[],loaders:[]}},document:menuShellDocument(),structuredClone,crypto:require('node:crypto').webcrypto,console:{error(){}}});
for(const name of ['js/files/page-store.js','js/publishing/save-panel.js','js/files/page-store-save-workflow.js','js/files/page-store-save-view.js','js/files/page-store-save.js','tests/helpers/page-store-save-fixture.js'])vm.runInContext(fs.readFileSync(name,'utf8'),context);
for(const[name,run]of vm.runInContext('localPageSaveCases',context))test(name,()=>run((condition,message)=>assert.ok(condition,message)));

test('native editor hook saves full typed project through unchanged PageStore API',async()=>{
 const f=context.localSaveFixture();const content=JSON.stringify({format:'clist-latex-project-v1',title:'Project',project:{schemaVersion:1,mainFileId:'main',files:[{id:'main',path:'main.tex',source:'Main'},{id:'chapter',path:'chapter.tex',source:'Chapter'}]},references:[]});
 f.handler.getNativeContent=()=>({type:'application/vnd.clist.latex-project+json',value:content});f.handler.getContent=()=>{throw Error('Selected source must not be used');};
 const result=await f.save();assert.equal(result.status,'saved');const record=[...f.records.values()][0];assert.equal(record.content,content);assert.equal(record.contentType,'application/vnd.clist.latex-project+json');f.dispose();
});

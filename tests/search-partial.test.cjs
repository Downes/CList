const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({window:{CList:{}},console:{error(){}},AbortController,structuredClone});ctx.escapeHtml=String;ctx.window=ctx;ctx.CList={};
for(const path of ['js/reader/reader-state.js','js/reader/reader.js','js/search/search-provider-catalog.js','js/search/find-state.js','js/search/find.js','tests/helpers/search-partial-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
let count=0;for(const[name,run]of vm.runInContext('partialSearchCases',ctx))test(name,{timeout:2000},()=>run((ok,label)=>{assert.ok(ok,label);count++;}));
test.after(()=>console.log('Partial search shared checks:',count));
test('partial search metadata admits only explicit boolean public-provider opt-in',()=>{
 const catalog=ctx.createSearchProviderCatalog(),entry={key:'test',group:'group',label:'Test',requiresLogin:false,requiresAccount:false};
 assert.throws(()=>catalog.register({...entry,partialSearch:'yes'}));assert.throws(()=>catalog.register({...entry,partialSearch:true,requiresLogin:true}));
 assert.equal(catalog.register({...entry,partialSearch:true}).partialSearch,true);
});

test('cold audited search records one accepted request without query text',async()=>{
 const marks=[];ctx.performance={mark:name=>marks.push(name)};
 try{const f=ctx.partialSearchFixture();f.type('private query');await f.select('openalex');
 assert.equal(marks.filter(name=>name==='clist:findSearchRequested').length,1);assert.ok(!marks.join().includes('private query'));
 }finally{delete ctx.performance;}
});

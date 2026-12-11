const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({window:{CList:{}},console,AbortController});
context.escapeHtml=String;context.window=context;context.CList={};
for(const name of ['js/reader/reader-state.js','js/reader/reader.js','js/search/search-provider-catalog.js','js/search/find-state.js','js/search/find.js','tests/helpers/search-metadata-fixture.js'])vm.runInContext(fs.readFileSync(name,'utf8'),context,{filename:name});
let checks=0;
for(const [name,run] of vm.runInContext('searchMetadataCases',context))test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
test.after(()=>console.log('Search metadata shared assertions:',checks));
test('actual shared visibility preserves public providers and Google login/account policy',()=>{
    let registered=false;
    const ctx=vm.createContext({window:{CList:{readers:{},accounts:[],ui:{}}},isRegistered:()=>registered});
    const ui=fs.readFileSync('js/core/ui.js','utf8'),start=ui.indexOf('window.CList.ui.isHandlerVisible =');
    vm.runInContext(ui.slice(start,ui.indexOf('window.isHandlerVisible =',start)),ctx);
    vm.runInContext(fs.readFileSync('js/search/search-provider-catalog.js','utf8'),ctx);
    const keys=()=>Array.from(ctx.findProviderCandidates(),entry=>entry.key);
    assert.deepEqual(keys(),['duckduckgo','commons','oasis','openalex']);registered=true;assert.ok(!keys().includes('google'));
    ctx.window.CList.accounts.push({key:'any-account'});assert.equal(keys().length,5);registered=false;assert.ok(!keys().includes('google'));
});
test('production provider flags and real registration match discovery metadata',()=>{
    const html=fs.readFileSync('index.html','utf8'),groups=JSON.parse(html.match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
    const ctx=vm.createContext({window:{CList:{readers:{}}},console});
    vm.runInContext(fs.readFileSync('js/search/search-provider-catalog.js','utf8'),ctx);
    for(const descriptor of ctx.window.CList.searchProviders.list()){
        const group=groups.find(group=>group.id===descriptor.group);assert.ok(group);assert.equal(!!group.onDemand,['google','duckduckgo','commons','oasis','openalex'].includes(descriptor.key));assert.equal(group.scripts.length,1);
        vm.runInContext(fs.readFileSync(group.scripts[0].split('?')[0],'utf8'),ctx);
        const handler=ctx.window.CList.readers[descriptor.key];assert.equal(typeof handler.search,'function');
        for(const field of ['label','icon','logoSrc','requiresLogin','requiresAccount'])assert.equal(handler[field],descriptor[field],descriptor.key+' '+field);
    }
});

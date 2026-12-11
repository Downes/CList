const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({console,AbortController,AbortSignal,URL,URLSearchParams,CList:{}});context.escapeHtml=String;context.window=context;
for(const path of ['js/core/feature-plan.js','js/core/feature-loader.js','js/reader/reader-state.js','js/reader/reader.js','js/search/search-provider-catalog.js','js/search/find-state.js','js/search/find.js','tests/helpers/search-metadata-fixture.js','tests/helpers/duckduckgo-demand-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),context,{filename:path});
context.deliverDuckDuckGo=async()=>vm.runInContext(fs.readFileSync('js/search/providers/duckduckgo/duckduckgo.js','utf8'),context,{filename:'js/search/providers/duckduckgo/duckduckgo.js'});
let checks=0;
for(const [name,run] of vm.runInContext('duckduckgoDemandCases',context))test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
test.after(()=>console.log('DuckDuckGo demand shared assertions:',checks));
test('production selection defers DuckDuckGo for every ordinary account-selection mode',()=>{
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups);
    const group=groups.find(group=>group.id==='search-duckduckgo'),provider=group.scripts[0];assert.equal(group.onDemand,true);
    assert.equal(plan.scripts.length,389);assert.equal(plan.foundation.scripts.length,15);
    assert.equal(plan.forAccountTypes([]).scripts.length,174);assert.equal(plan.forAccountTypes(null).scripts.length,261);
    for(const [types,disabled] of [[[],[]],[null,[]],[null,null],[['Mastodon'],[]],[['Mastodon'],['Mastodon']]])assert.ok(!plan.forAccountTypes(types,disabled).scripts.includes(provider));
    assert.ok(plan.resolve(['search-duckduckgo']).scripts.includes(provider));
    assert.ok(plan.resolve(['search-duckduckgo']).scripts.indexOf(provider)>plan.resolve(['search-duckduckgo']).scripts.findIndex(url=>url.startsWith('js/search/search-provider-view.js')));
    assert.deepEqual(groups.filter(group=>group.id.startsWith('search-')&&group.onDemand).map(group=>group.id),['search-google','search-duckduckgo','search-commons','search-oasis','search-openalex']);
});

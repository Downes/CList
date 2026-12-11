const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('production summary implementation loads on first request with mocked AI transport',async()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);const context=vm.createContext({window:{},summaryDemandGroups:groups,console});
 for(const p of ['js/core/feature-plan.js','js/core/feature-loader.js','tests/helpers/summary-demand-fixture.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);context.deliverSummaryDemandScript=async url=>vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),context);
 let count=0;await vm.runInContext('runSummaryDemandChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,14);
});

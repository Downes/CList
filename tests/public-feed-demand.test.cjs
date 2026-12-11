const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('public visitor reading remains eager and actual membership evaluates on first request',async()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 const context=vm.createContext({window:{},publicFeedDemandGroups:groups,URL,structuredClone,console,fetch(){throw Error('Unexpected service request');}});
 for(const p of ['js/core/feature-plan.js','js/core/feature-loader.js','tests/helpers/public-feed-demand-fixture.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);
 context.deliverPublicFeedDemandScript=async url=>vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),context);
 let count=0;await vm.runInContext('runPublicFeedDemandChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,15);
});

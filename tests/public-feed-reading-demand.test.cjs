const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('actual public loading implementation evaluates on first guest selection',async()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 const context=vm.createContext({document:menuShellDocument(),window:{},publicFeedReadingDemandGroups:groups,URL,URLSearchParams,AbortController,structuredClone,console});
 for(const p of ['js/core/feature-plan.js','js/core/feature-loader.js','tests/helpers/public-feed-reading-demand-fixture.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);
 context.deliverPublicFeedReadingScript=async url=>vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),context);
 let count=0;await vm.runInContext('runPublicFeedReadingDemandChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,18);
});

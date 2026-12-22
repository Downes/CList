const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({document:{getElementById:()=>null},structuredClone,console:{error(){}},window:{addEventListener(){},CList:{ui:{}}}});
for(const name of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
for(const name of ['startup-foundation','demand-loading'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;for(const [name,run] of vm.runInContext('demandLoadingCases',context))test(name,()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('Demand loading shared assertions:',count));
test('production manifest marks selected independent implementations demand-only',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 assert.deepEqual(groups.filter(group=>group.onDemand).map(group=>group.id),['auth-credentials','auth-post-login','auth-onboarding','admin-settings','identity','orcid-openid','pws-setup','pws-publication','orcid','migration','public-feeds','public-feed-membership','search-google','search-duckduckgo','search-commons','search-oasis','search-openalex','html-editor','collab-core','latex','slides','survey','annotation-editor','calendar-tools','summarization','translation','chat','editor-sharing']);const plan=context.createFeaturePlan(groups);
 assert.equal(plan.scripts.length,406);assert.equal(plan.foundation.scripts.length,8);assert.equal(plan.forAccountTypes([]).scripts.length,165);
});

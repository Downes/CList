const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');
const ctx=vm.createContext({window:{CList:{ui:{},defaults:{LOCALRSS:'https://rss.invalid'}}},document:{createElement:tag=>new Element(tag)},setTimeout,structuredClone,console:{error(){}},fixtureAttach:r=>{r.isConnected=true;},fixtureDetach:r=>{r.isConnected=false;}});
for(const name of ['service-preferences-state','service-preferences-workflow','account-state','collab_account','annotate_account','clistbin','public-feeds','post-login-workflow','post-login-view','post-login'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync('tests/helpers/post-login-fixture.js','utf8'),ctx);
for(const [name,run] of vm.runInContext('postLoginCases',ctx))test(name,()=>run((condition,message)=>assert.ok(condition,message)));
test('disabled native default setup is skipped while other registration steps complete',async()=>{
 const f=ctx.postLoginFixture();vm.runInContext("publishServicePreferencePolicy(setServiceTypeEnabled(createServiceTypePreferences(),'Annotate',false),()=>true)",ctx);
 await f.setup();assert.equal(f.requests.some(row=>row.url.includes('annotations.invalid')),false);
 assert.equal(f.adds.length,4);assert.equal(f.state().done,4);
});
test('disable during accepted default registration preserves receipt and stops account save',async()=>{
 const f=ctx.postLoginFixture(),gate=ctx.setupTestGate();f.behavior.register=async url=>url.includes('annotations.invalid')?gate.promise:{ok:true};
 const pending=f.setup();await new Promise(resolve=>setImmediate(resolve));
 vm.runInContext("publishServicePreferencePolicy(setServiceTypeEnabled(createServiceTypePreferences(),'Annotate',false),()=>true)",ctx);gate.resolve({ok:true});await pending;
 assert.equal(f.requests.filter(row=>row.url.includes('annotations.invalid')).length,1);
 assert.equal(f.adds.includes('https://annotations.invalid'),false);
 vm.runInContext('publishServicePreferencePolicy(createServiceTypePreferences(),()=>true)',ctx);
 await f.action('Retry remaining setup');assert.equal(f.requests.filter(row=>row.url.includes('annotations.invalid')).length,1);
 assert.equal(f.adds.includes('https://annotations.invalid'),true);
});

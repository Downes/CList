const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({URL, console:{warn(){},error(){}},window:{CList:{},addEventListener(){}}});
for(const path of ['js/core/session-source.js','js/core/utilities.js','js/core/service-catalog.js','js/services/discussions/discussions-account.js','tests/helpers/discussions-account-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
// The browser shares window/global scope; bridge the mocked KV function in Node.
ctx.getAccounts=(...args)=>ctx.window.getAccounts(...args);
ctx.getSiteSpecificCookie=(...args)=>ctx.window.getSiteSpecificCookie(...args);
let checks=0;for(const [name,run] of vm.runInContext('discussionsAccountCases',ctx))test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
test.after(()=>console.log('Discussions account shared assertions:',checks));
test('directory discovery group has no Chat dependency and Chat explicitly depends on it',()=>{
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
    vm.runInContext(fs.readFileSync('js/core/feature-plan.js','utf8'),ctx);const plan=ctx.createFeaturePlan(groups);
    const discovery=groups.find(group=>group.id==='discussions-account');assert.ok(!discovery.onDemand&&!discovery.accountType);
    const closure=plan.resolve(['discussions-account']).scripts;assert.ok(closure.some(url=>url.startsWith('js/services/discussions/discussions-account.js')));
    assert.ok(!closure.some(url=>url.includes('dynamicp2p')));assert.ok(groups.find(group=>group.id==='chat').requires.includes('discussions-account'));
    assert.ok(plan.forAccountTypes([]).scripts.some(url=>url.startsWith('js/services/discussions/discussions-account.js')));
});

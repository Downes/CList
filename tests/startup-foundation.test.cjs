const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({window:{CList:{ui:{}}},document:{getElementById:()=>null},console:{error(){}},structuredClone});
for(const file of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle']) {
    if(file==='session-lifecycle')context.window.addEventListener=()=>{};
    vm.runInContext(fs.readFileSync(scriptPath(file + '.js'),'utf8'),context,{filename:file+'.js'});
}
vm.runInContext(fs.readFileSync('tests/helpers/startup-foundation-fixture.js','utf8'),context);
context.foundationProductionGroups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
let checks=0;
for(const [name,run] of vm.runInContext('foundationCases',context)) {
    test(name,{timeout:2000},()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
}
test.after(()=>console.log('Foundation shared assertions:',checks));
test('production foundation is a dependency-closed prefix, with invalid phase metadata rejected before I/O',()=>{
    const html=fs.readFileSync('index.html','utf8');
    const groups=JSON.parse(html.match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
    const plan=context.createFeaturePlan(groups);
    assert.deepEqual(Array.from(plan.foundation.scripts),Array.from(plan.scripts).slice(0,plan.foundation.scripts.length));
    assert.ok(plan.foundation.scripts.some(url=>url.startsWith('js/accounts/account-state.js')));
    assert.ok(!plan.foundation.scripts.some(url=>url.startsWith('js/services/mastodon/')));
    assert.throws(()=>context.createFeaturePlan([{id:'first',requires:[],scripts:['first.js']},{id:'late',foundation:true,requires:[],scripts:['late.js']}]),/prefix/);
    assert.throws(()=>context.createFeaturePlan([{id:'bad',foundation:'yes',requires:[],scripts:[]}]),/Invalid/);
});

test('startup cannot replace accounts installed by another refresh during runtime loading',async()=>{
    const f=context.foundationFixture(),gate=context.foundationGate();
    f.behavior.script=url=>url==='runtime.js'?gate.promise:Promise.resolve();
    const run=f.start();await context.foundationFlush();
    const newer=[{key:'newer',value:'{}'}];f.C.accounts=newer;gate.resolve();
    assert.equal(await run,true);assert.equal(f.C.accounts,newer);
    assert.equal(f.calls.includes('account-view'),false);assert.equal(f.C.state.sessionLifecycle.phase,'ready');
});

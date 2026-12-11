const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({window:{CList:{ui:{}},addEventListener(){}},document:{getElementById:()=>null},structuredClone,console:{error(){}}});
for(const name of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context,{filename:name+'.js'});
for(const name of ['startup-foundation','preference-restoration'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('preferenceRestorationCases',context))test(name,{timeout:2000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Preference restoration shared assertions:',count));
test('production preference modules form a common foundation before account interpretation',()=>{
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
    const plan=context.createFeaturePlan(groups),paths=Array.from(plan.foundation.scripts).map(url=>url.split('?')[0]);
    assert.ok(paths.indexOf('js/accounts/service-preferences-state.js')<paths.indexOf('js/accounts/service-preferences-workflow.js'));
    assert.ok(paths.indexOf('js/accounts/service-preferences-workflow.js')<paths.indexOf('js/accounts/account-state.js'));
    assert.equal(plan.scripts.length,389);assert.equal(plan.foundation.scripts.length,15);
    assert.equal(plan.forAccountTypes(['Mastodon','Bluesky'],['Bluesky']).scripts.some(url=>url.startsWith('js/services/bluesky/')),false);
    assert.equal(plan.forAccountTypes(null,null).scripts.some(url=>url.startsWith('js/services/mastodon/')),false);
});

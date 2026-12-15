const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');
const html=fs.readFileSync('index.html','utf8'),shell=html.slice(html.indexOf('<div id="authModal"'),html.lastIndexOf('</body>'));
const context=vm.createContext({window:{CList:{ui:{}}},document:{getElementById:()=>null,createElement:tag=>new Element(tag)},URL,console:{error(){}},AUTH_PANEL_HTML:shell,fixtureAttach:root=>{root.isConnected=true;},fixtureDetach:root=>{root.isConnected=false;}});
for(const name of ['core/feature-plan','core/feature-loader','core/app-startup','accounts/auth-panel-state','accounts/auth-panel-view','accounts/auth-panel'])vm.runInContext(fs.readFileSync('js/'+name+'.js','utf8'),context);
for(const file of ['auth-panel-fixture','auth-stages-fixture'])vm.runInContext(fs.readFileSync('tests/helpers/'+file+'.js','utf8'),context);
let count=0;for(const[name,run]of vm.runInContext('authStageCases',context))test(name,{timeout:2000},()=>run((ok,label)=>{assert.ok(ok,label);count++;}));
test.after(()=>console.log('Auth stages shared assertions:',count));
test('production form modules are early core and group is a compatibility anchor; processing and setup remain demand-only',()=>{
 const groups=JSON.parse(html.match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups);
 const form=groups.find(group=>group.id==='auth-form'),common=new Set(plan.forAccountTypes([]).scripts);
 assert.deepEqual(form.requires,[]);assert.equal(plan.resolve(['auth-form']).scripts.length,0);
 for(const id of ['auth-credentials','auth-post-login']){const group=groups.find(item=>item.id===id);assert.equal(group.onDemand,true);for(const url of group.scripts)assert.ok(!common.has(url));}
 const initial=[...html.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*>/g)].length;assert.equal(initial+form.scripts.length,16);
});

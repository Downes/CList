const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const context=vm.createContext({document:menuShellDocument(),structuredClone,URL,URLSearchParams,console:{error(){}},window:{addEventListener(){},CList:{state:{},config:{},ui:{},readers:{}}}});
for(const name of ['session-source','utilities', 'feature-plan', 'feature-loader', 'app-startup', 'service-catalog', 'service-preferences-state', 'service-preferences-workflow', 'account-state', 'session-lifecycle-workflow', 'session-lifecycle', 'service-preferences', 'service-preferences-view', 'jsonbin', 'web-page-workflow', 'collection-publishing-workflow', 'my-pages-workflow'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),"utf8"),context,{filename:name+".js"});
for(const name of ['startup-foundation', 'service-settings', 'discord-loading', 'jsonbin-enablement'])vm.runInContext(fs.readFileSync("tests/helpers/"+name+"-fixture.js","utf8"),context);
let count=0;for(const [name,run] of vm.runInContext('jsonbinEnablementCases',context))test(name,()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('JSONBin enablement shared assertions:',count));
test('all4096 profiles preserve order; storage providers have independent groups',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups),all=Array.from(plan.scripts);
 const types=['Mastodon','Bluesky','Discord','Blogger','WordPress','Dropbox','LOCALRSS','Etherpad','gRSShopper','Hypothesis','AI','JSONBin'],counts=[9,5,9,3,6,10,13,8,2,2,4,1];
 assert.equal(all.length,393);assert.equal(plan.foundation.scripts.length,8);
 for(let mask=0;mask<4096;mask++){
 const enabled=['Gist','0x0','CListBin','Calendar','Collab','Annotate',...types.filter((_type,i)=>mask&(1<<i))],omitted=new Set(groups.filter(g=>g.onDemand||(g.accountType&&!enabled.includes(g.accountType))).flatMap(g=>g.scripts));
 assert.deepEqual(Array.from(plan.forAccountTypes(enabled).scripts),all.filter(url=>!omitted.has(url)));
 assert.equal(plan.forAccountTypes(enabled).scripts.length,180+counts.reduce((n,c,i)=>n+(mask&(1<<i)?c:0),0));
 }
 const none=Array.from(plan.forAccountTypes([]).scripts);assert.ok(!none.some(url=>url.startsWith('js/services/jsonbin/jsonbin.js')));
 for(const name of [])assert.ok(none.some(url=>url.startsWith(scriptPath(name + '.js'))));
 const C={},late=vm.createContext({window:{CList:C},fetch:()=>{throw Error('Unexpected service request');}});
 const scripts=groups.find(g=>g.id==='jsonbin').scripts;assert.equal(scripts.length,1);
 for(const url of scripts)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
 assert.ok(C.schemas.JSONBin);for(const method of ['publish','update','delete'])assert.equal(typeof C.binPublishers.JSONBin[method],'function');
});

const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const context=vm.createContext({document:menuShellDocument(),structuredClone,URL,URLSearchParams,console:{error(){},log(){}},editorHandlers:{},window:{addEventListener(){},CList:{state:{},config:{},ui:{},publishers:{},readers:{}}}});
const files=['session-source','utilities', 'feature-plan', 'feature-loader', 'app-startup', 'service-catalog', 'service-preferences-state', 'service-preferences-workflow', 'account-state', 'session-lifecycle-workflow', 'session-lifecycle', 'service-preferences', 'service-preferences-view', 'annotation-workflow', 'annotation-publishing', 'annotate_send', 'annotate', 'annotation-context', 'annotate_requests', 'hypothesis', 'hypothesis_publish'];
for(const name of files)vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),"utf8"),context,{filename:name+".js"});
for(const name of ['startup-foundation', 'service-settings', 'discord-loading', 'hypothesis-enablement'])vm.runInContext(fs.readFileSync("tests/helpers/"+name+"-fixture.js","utf8"),context);
let count=0;for(const [name,run] of vm.runInContext('hypothesisEnablementCases',context))test(name,()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('Hypothesis enablement shared assertions:',count));
test('all1024 production profiles preserve order and late registration has no service effects',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups),all=Array.from(plan.scripts);
 const types=['Mastodon','Bluesky','Discord','Blogger','WordPress','Dropbox','LOCALRSS','Etherpad','gRSShopper','Hypothesis'],counts=[9,5,9,3,6,10,13,8,2,2];
 assert.equal(all.length,406);assert.equal(plan.foundation.scripts.length,8);
 for(let mask=0;mask<1024;mask++){
  const enabled=['AI','JSONBin','Gist','0x0','CListBin','Calendar','Collab','Annotate',...types.filter((_type,i)=>mask&(1<<i))],omitted=new Set(groups.filter(g=>g.onDemand||(g.accountType&&!enabled.includes(g.accountType))).flatMap(g=>g.scripts));
  assert.deepEqual(Array.from(plan.forAccountTypes(enabled).scripts),all.filter(url=>!omitted.has(url)));
  assert.equal(plan.forAccountTypes(enabled).scripts.length,185+counts.reduce((n,c,i)=>n+(mask&(1<<i)?c:0),0));
 }
 const C={publishers:{},ui:{}},late=vm.createContext({window:{CList:C},editorHandlers:{},fetch:()=>{throw Error('Unexpected service effect');}});
 const scripts=groups.find(g=>g.id==='hypothesis').scripts;assert.equal(scripts.length,2);
 for(const url of scripts)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
 assert.ok(C.schemas.Hypothesis);assert.equal(typeof C.publishers.Hypothesis.publish,'function');assert.equal(typeof C.accountHooks.Hypothesis.prepareSave,'function');assert.equal(typeof late.window.hypothesisFetch,'function');
});

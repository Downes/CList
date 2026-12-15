const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({structuredClone,URLSearchParams,console:{error(){}},window:{addEventListener(){},CList:{state:{},ui:{}}}});
for(const name of ['session-source','utilities','service-preferences-state','account-state','oauth_callback','ics','calendar-subscriptions','calendar-browser'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
vm.runInContext(fs.readFileSync('tests/helpers/calendar-enablement-fixture.js','utf8'),context);
let count=0;for(const [name,run] of vm.runInContext('calendarEnablementCases',context))test(name,()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('Calendar enablement shared assertions:',count));
test('all 65536 service profiles preserve production order and local Calendar tools',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 vm.runInContext(fs.readFileSync('js/core/feature-plan.js','utf8'),context);
 const plan=context.createFeaturePlan(groups),all=Array.from(plan.scripts);
 const types=['Mastodon','Bluesky','Discord','Blogger','WordPress','Dropbox','LOCALRSS','Etherpad','gRSShopper','Hypothesis','AI','JSONBin','Gist','0x0','CListBin','Calendar'];
 const counts=[9,5,9,3,6,10,13,8,2,2,4,1,1,1,1,2];
 assert.equal(all.length,386);assert.equal(plan.foundation.scripts.length,8);
 for(let mask=0;mask<65536;mask++){
   const enabled=['Collab','Annotate',...types.filter((_,i)=>mask&(1<<i))],omitted=new Set(groups.filter(g=>g.onDemand||(g.accountType&&!enabled.includes(g.accountType))).flatMap(g=>g.scripts));
   const actual=Array.from(plan.forAccountTypes(enabled).scripts);
   assert.deepEqual(actual,all.filter(url=>!omitted.has(url)));
   assert.equal(actual.length,175+counts.reduce((n,c,i)=>n+(mask&(1<<i)?c:0),0));
 }
 const local=vm.createContext({window:{CList:{state:{},ui:{}}},editorHandlers:{},console,fetch:()=>{throw Error('Unexpected network');}});
 for(const name of ['calendar','calendar-browser-view','calendar-browser','ics','calendar-publish','event-editor'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),local);
 assert.equal(typeof local.editorHandlers.event,'object');assert.equal(typeof local.buildIcsCalendar,'function');
 assert.equal(local.fetchSubscriptionEvents,undefined);assert.equal(local.window.CList.schemas?.Calendar,undefined);
 for(const name of ['calendar-subscription','calendar-subscriptions'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),local);
 assert.ok(local.window.CList.schemas.Calendar);assert.equal(typeof local.fetchSubscriptionEvents,'function');
});

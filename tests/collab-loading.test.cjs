const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');const body=new Element('body');
const document={body,getElementById:()=>null,createElement(tag){const node=new Element(tag);Object.defineProperty(node,'isConnected',{get(){return !!this.parentNode?.isConnected;}});return node;}};
const context=vm.createContext({URL,history:{pushState(){}},window:{CList:{ui:{},readers:{},defaults:{COLLAB:'https://collab.invalid',DISCORD_BRIDGE:'https://discord.invalid'}},addEventListener(){}},document,structuredClone,AbortController,setTimeout:()=>0,escapeHtml:value=>String(value),console:{error(){}}});
for(const file of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle','oauth_callback','account-reauthorization','account-form','account-panel','reader-state','reader'])vm.runInContext(fs.readFileSync(scriptPath(file + '.js'),'utf8'),context,{filename:file+'.js'});
for(const file of ['startup-foundation','discord-loading','collab-loading'])vm.runInContext(fs.readFileSync('tests/helpers/'+file+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('collabLoadingCases',context))test(name,{timeout:2000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Collab loading shared assertions:',count));

test('production profiles omit Collab core and setup independently while retaining common discovery',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups);
 const all=Array.from(plan.scripts),types=[...new Set(groups.map(g=>g.accountType).filter(type=>type&&type!=='Annotate'&&type!=='Proxyp'))];
 assert.equal(types.length,19);assert.equal(all.length,418);assert.equal(plan.foundation.scripts.length,8);
 const setup=groups.find(g=>g.id==='collab-setup');assert.equal(setup.accountType,'Collab');assert.equal(setup.scripts.length,4);
 const common=Array.from(plan.forAccountTypes(['Annotate']).scripts);assert.equal(common.length,171);
 for(const url of groups.find(g=>g.id==='collab-core').scripts)assert.ok(!common.includes(url));
 for(const name of ['calendar-publish','collab-entry'])assert.ok(common.some(url=>url.startsWith(scriptPath(name + '.js'))));
 for(let mask=0;mask<(1<<types.length);mask++){
   const enabled=['Annotate',...types.filter((_,i)=>mask&(1<<i))],omitted=new Set(groups.filter(g=>g.onDemand||(g.accountType&&!enabled.includes(g.accountType))).flatMap(g=>g.scripts));
   assert.deepEqual(Array.from(plan.forAccountTypes(enabled).scripts),all.filter(url=>!omitted.has(url)));
 }
 const late=vm.createContext({URL,window:{CList:{}},fetch(){throw Error('Unexpected registration');}});
 vm.runInContext(fs.readFileSync('js/accounts/post-login.js','utf8'),late);
 assert.equal(late.collabSetupAccount({COLLAB:'https://collab.invalid'}).data.type,'Collab');
 assert.equal(late.window.CList.accountFlows,undefined);
 for(const url of setup.scripts)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
 assert.equal(typeof late.window.CList.accountFlows.Collab,'function');
});

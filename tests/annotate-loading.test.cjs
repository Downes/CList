const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');const body=new Element('body');
const document={body,getElementById:()=>null,createElement(tag){const node=new Element(tag);Object.defineProperty(node,'isConnected',{get(){return !!this.parentNode?.isConnected;}});return node;}};
const context=vm.createContext({URL,history:{pushState(){}},window:{CList:{ui:{},readers:{},defaults:{ANNOTATIONS:'https://annotations.invalid',DISCORD_BRIDGE:'https://discord.invalid'}},addEventListener(){}},document,structuredClone,AbortController,setTimeout:()=>0,escapeHtml:value=>String(value),console:{error(){}}});
for(const file of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle','oauth_callback','account-reauthorization','account-form','account-panel','reader-state','reader'])vm.runInContext(fs.readFileSync(scriptPath(file + '.js'),'utf8'),context,{filename:file+'.js'});
for(const file of ['startup-foundation','discord-loading','annotate-loading'])vm.runInContext(fs.readFileSync('tests/helpers/'+file+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('annotateLoadingCases',context))test(name,{timeout:2000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Annotate loading shared assertions:',count));

test('all 1048576 existing-type profiles with Proxyp independently audited preserve order and keep local annotation features without setup',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups);
 const all=Array.from(plan.scripts),types=[...new Set(groups.map(g=>g.accountType).filter(type=>type&&type!=='Proxyp'))];
 assert.equal(types.length,20);assert.equal(all.length,418);assert.equal(plan.foundation.scripts.length,8);
 const setup=groups.find(g=>g.id==='annotate-setup');assert.equal(setup.accountType,'Annotate');assert.equal(setup.scripts.length,4);
 const common=Array.from(plan.forAccountTypes([]).scripts);assert.equal(common.length,165);
 const native=groups.find(g=>g.id==='annotate');assert.equal(native.accountType,'Annotate');assert.equal(native.scripts.length,2);
 for(const url of native.scripts)assert.ok(!common.includes(url));
 for(const id of ['annotation-context','annotation-shared'])for(const url of groups.find(g=>g.id===id).scripts)assert.ok(common.includes(url));
 for(let mask=0;mask<(1<<types.length);mask++){
   const enabled=types.filter((_,i)=>mask&(1<<i)),omitted=new Set(groups.filter(g=>g.onDemand||(g.accountType&&!enabled.includes(g.accountType))).flatMap(g=>g.scripts));
   assert.deepEqual(Array.from(plan.forAccountTypes(enabled).scripts),all.filter(url=>!omitted.has(url)));
 }
 const late=vm.createContext({URL,editorHandlers:{},escapeHtml:value=>String(value),console:{log(){},error(){}},window:{CList:{state:{},ui:{},readers:{},publishers:{}}},fetch(){throw Error('Unexpected registration or service request');}});
 vm.runInContext(fs.readFileSync('js/accounts/post-login.js','utf8'),late);
 const descriptor=late.annotationSetupAccount({ANNOTATIONS:'https://annotations.invalid'});
 assert.equal(descriptor.data.type,'Annotate');assert.equal(descriptor.registerUrl,'https://annotations.invalid/api/register');
 for(const id of ['annotation-shared','annotation-context','annotation-editor'])for(const url of groups.find(g=>g.id===id).scripts)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
 assert.equal(typeof late.editorHandlers['annotate-edit'],'object');
 assert.equal(typeof late.annotateNavigationReference,'function');assert.equal(typeof late.captureAnnotationRequest,'function');
 assert.equal(late.window.CList.accountFlows,undefined);
 assert.equal(late.window.CList.schemas?.Annotate,undefined);assert.equal(late.window.CList.publishers.Annotate,undefined);
 for(const url of native.scripts)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
 assert.ok(late.window.CList.schemas.Annotate);assert.equal(typeof late.window.CList.publishers.Annotate.publish,'function');
 for(const url of setup.scripts)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
 assert.equal(typeof late.window.CList.accountFlows.Annotate,'function');
});

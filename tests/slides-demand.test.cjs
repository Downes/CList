const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({structuredClone,document:{getElementById:()=>null},console:{error(){}},window:{addEventListener(){},CList:{ui:{}}}});
for(const name of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle','editor-feature-catalog','editor-state','editor-switch','editor-load-state','editor-load','file-recognition'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context,{filename:name+'.js'});
for(const name of ['startup-foundation','editor-readiness','slides-demand'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;for(const [name,run] of vm.runInContext('slidesDemandCases',context))test(name,()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('Slides demand shared assertions:',count));
test('production omits exactly seven Slides scripts and late evaluation registers actual editor and its own tools',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 const plan=context.createFeaturePlan(groups),slides=groups.find(group=>group.id==='slides');
 assert.equal(slides.onDemand,true);assert.equal(plan.scripts.length,389);assert.equal(plan.forAccountTypes([]).scripts.length,174);
 assert.deepEqual(slides.scripts.map(url=>url.split('?')[0]),Array.from(context.slidesDemandDefinitions().find(group=>group.id==='slides').scripts));
 const selected=new Set(plan.forAccountTypes(null).scripts);assert.deepEqual(Array.from(plan.scripts).filter(url=>!selected.has(url)),groups.filter(group=>group.onDemand).flatMap(group=>group.scripts));
 const late=vm.createContext({currentEditor:'texteditor',editorHandlers:{},window:{CList:{}},fetch(){throw Error('Unexpected request');}});
 for(const url of slides.scripts)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
 assert.equal(late.editorHandlers.slides.label,'Slides');assert.equal(late.window.CList.loaders.length,2);assert.equal(late.window.CList.savers.length,4);
 assert.ok(late.window.CList.loaders.every(entry=>!entry.visible()));assert.ok(late.window.CList.savers.every(entry=>!entry.visible()));
});

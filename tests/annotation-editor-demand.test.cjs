const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({structuredClone,document:{getElementById:()=>null},console:{error(){}},window:{addEventListener(){},CList:{ui:{},state:{}}}});
for(const name of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle','editor-feature-catalog','editor-state','editor-switch','editor-load-state','editor-load','file-recognition','annotation-quotes'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
for(const name of ['references-state','references'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
for(const name of ['startup-foundation','editor-readiness','annotation-editor-demand'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;for(const [name,run] of vm.runInContext('annotationEditorDemandCases',context))test(name,()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('Annotation editor demand shared assertions:',count));
test('production omits local annotation editor, retaining navigation/context/native-read infrastructure without HTML handler',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups),editor=groups.find(group=>group.id==='annotation-editor'),common=new Set(plan.forAccountTypes([]).scripts);
 assert.equal(editor.onDemand,true);assert.equal(plan.scripts.length,389);assert.equal(common.size,174);assert.equal(plan.forAccountTypes(null).scripts.length,261);
 for(const id of ['navigation','annotation-context','annotation-shared'])assert.ok(groups.find(group=>group.id===id).scripts.every(url=>common.has(url)));
 assert.ok(editor.scripts.every(url=>!common.has(url)));assert.deepEqual(editor.scripts.map(url=>url.split('?')[0]),Array.from(context.annotationEditorDemandDefinitions().find(group=>group.id==='annotation-editor').scripts));
 const late=vm.createContext({editorHandlers:{},window:{CList:{state:{},ui:{}}},fetch(){throw Error('Unexpected native request');}});
 for(const url of editor.scripts)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
 const handler=late.editorHandlers['annotate-edit'];assert.equal(handler.requiresAccount,false);assert.equal(typeof handler.insertLink,'function');assert.equal(typeof handler.loadDependencies,'function');
 assert.equal(late.window.CList.schemas?.Annotate,undefined);assert.equal(late.window.CList.publishers?.Annotate,undefined);
});

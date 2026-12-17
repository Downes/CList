const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({structuredClone,document:{getElementById:()=>null},console:{error(){}},window:{addEventListener(){},CList:{ui:{},state:{}}}});
for(const name of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle','editor-feature-catalog','editor-state','editor-switch','editor-load-state','editor-load','references-state','references'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
for(const name of ['startup-foundation','editor-readiness','html-editor-demand'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;for(const [name,run] of vm.runInContext('htmlEditorDemandCases',context))test(name,()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('HTML editor demand shared assertions:',count));
test('production keeps attribution common, independently omits HTML and annotation handlers, and actual HTML registers without library',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups),html=groups.find(group=>group.id==='html-editor');
 assert.equal(html.onDemand,true);assert.equal(plan.scripts.length,393);assert.equal(plan.forAccountTypes([]).scripts.length,165);assert.equal(plan.forAccountTypes(null).scripts.length,254);
 assert.ok(plan.resolve(['editor-framework']).scripts.some(url=>url.startsWith('js/references/references.js')));assert.ok(!plan.resolve(['annotation-editor']).ids.includes('html-editor'));
 const late=vm.createContext({CList:{},editorHandlers:{},document:{documentElement:{classList:{contains:()=>false}}},fetch(){throw Error('Unexpected request');}});late.window=late;
 for(const url of html.scripts)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
 assert.equal(late.editorHandlers.tinymce.label,'HTML (TinyMCE)');assert.equal(typeof late.tinymce,'undefined');assert.equal(typeof late.createReference,'undefined');
 assert.equal(late.tinymceConfig.selector,'#write-column');assert.equal(typeof late.editorHandlers.tinymce.loadDependencies,'function');
});

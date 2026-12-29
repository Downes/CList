const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({structuredClone,document:{getElementById:()=>null},console:{error(){}},window:{addEventListener(){},CList:{ui:{},defaults:{COLLAB:'https://collab.invalid'}}}});
for(const name of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle','editor-feature-catalog','editor-state','editor-switch','editor-load-state','editor-load'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
for(const name of ['startup-foundation','editor-readiness','latex-demand'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;for(const [name,run] of vm.runInContext('latexDemandCases',context))test(name,()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('LaTeX demand shared assertions:',count));
test('production omits LaTeX scripts, retains explicit Collab dependency and late registration preserves native handler contracts',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups),latex=groups.find(group=>group.id==='latex');
 assert.equal(latex.onDemand,true);assert.equal(plan.scripts.length,406);assert.equal(plan.forAccountTypes([]).scripts.length,165);assert.equal(plan.forAccountTypes(null).scripts.length,256);
 const common=new Set(plan.forAccountTypes([]).scripts);assert.ok(latex.scripts.every(url=>!common.has(url)));
 assert.ok(groups.find(group=>group.id==='collab-core').scripts.every(url=>!common.has(url)));
 assert.deepEqual(latex.scripts.map(url=>url.split('?')[0]),Array.from(context.latexDemandDefinitions().find(group=>group.id==='latex').scripts));
 const late=vm.createContext({editorHandlers:{},window:{CList:{state:{},defaults:{COLLAB:'https://collab.invalid'}}},isRegistered:()=>false,fetch(){throw Error('Unexpected request');}});
 for(const url of latex.scripts)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
 const handler=late.editorHandlers.latex;assert.equal(handler.label,'LaTeX');assert.deepEqual(Array.from(handler.contentTypes),['text/plain','application/vnd.clist.latex-project+json']);
 assert.equal(handler.visible(),false);late.isRegistered=()=>true;assert.equal(handler.visible(),true);assert.equal(handler.getDocId(),null);assert.equal(handler.getSharing(),null);
 for(const method of ['createLatexControlsController','createLatexContentController','createLatexResourceLifecycle','createLatexConnectionPreparation'])assert.equal(typeof late[method],'function');
});

const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const context=vm.createContext({document:menuShellDocument(),structuredClone,URL,URLSearchParams,console:{error(){},log(){}},window:{addEventListener(){},CList:{ui:{},publishers:{},readers:{},state:{}}}});
for(const name of ['session-source','utilities','feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle','service-preferences','service-preferences-view','annotation-workflow','annotation-publishing','annotation-context','annotate_requests','annotate_view','annotate_reader','annotate_send','annotate_publish','annotate_setup_workflow'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context,{filename:name+'.js'});
for(const name of ['startup-foundation','service-settings','annotate-enablement'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;for(const [name,run] of vm.runInContext('annotateEnablementCases',context))test(name,{timeout:4000},()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('Annotate enablement shared assertions:',count));

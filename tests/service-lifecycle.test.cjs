const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const context=vm.createContext({window:{CList:{ui:{}},addEventListener(){}},document:menuShellDocument(),structuredClone,console:{error(){}}});
for(const file of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow',
    'account-state','session-lifecycle-workflow','session-lifecycle','service-preferences','service-preferences-view','account-transfer-workflow'])
    vm.runInContext(fs.readFileSync(scriptPath(file + '.js'),'utf8'),context,{filename:file+'.js'});
for(const file of ['startup-foundation','service-settings','service-lifecycle'])vm.runInContext(fs.readFileSync('tests/helpers/'+file+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('serviceLifecycleCases',context))test(name,{timeout:3000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Service lifecycle shared assertions:',count));

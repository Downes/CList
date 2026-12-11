const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({window:{CList:{ui:{},readers:{}},addEventListener(){}},document:{getElementById:()=>null},console:{error(){}},structuredClone,AbortController,escapeHtml:value=>String(value),setTimeout:()=>0});
for(const file of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle','reader-state','reader'])vm.runInContext(fs.readFileSync(scriptPath(file + '.js'),'utf8'),context,{filename:file+'.js'});
for(const file of ['startup-foundation','reader-readiness'])vm.runInContext(fs.readFileSync('tests/helpers/'+file+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('readerReadinessCases',context))test(name,{timeout:2000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Reader readiness shared assertions:',count));

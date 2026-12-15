const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({document:{getElementById:()=>null}});
for(const path of ['js/core/feature-plan.js','js/core/feature-loader.js','js/core/app-startup.js','tests/helpers/read-menu-loading-fixture.js','tests/helpers/editor-menu-loading-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
let count=0;for(const[name,run]of vm.runInContext('editorMenuLoadingCases',ctx))test(name,{timeout:2000},()=>run((ok,label)=>{assert.ok(ok,label);count++;}));
test.after(()=>console.log('Editor menu shared checks:',count));

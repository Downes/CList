const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({window:{CList:{ui:{}}},structuredClone,console:{error(){}}});
for(const file of ['editor-state','editor-switch'])vm.runInContext(fs.readFileSync(scriptPath(file + '.js'),'utf8'),context,{filename:file+'.js'});
vm.runInContext(fs.readFileSync('tests/helpers/editor-readiness-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('editorReadinessCases',context))test(name,{timeout:2000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Editor readiness shared assertions:',count));

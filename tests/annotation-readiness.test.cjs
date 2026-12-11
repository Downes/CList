const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({structuredClone,URLSearchParams,window:{CList:{}},fetch(){throw Error('Unexpected live request');}});
for(const name of ['annotation-workflow','annotation-publishing','annotate_requests'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
vm.runInContext(fs.readFileSync('tests/helpers/annotation-readiness-fixture.js','utf8'),context);
let count=0;for(const [name,run] of vm.runInContext('annotationReadinessCases',context))test(name,()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('Annotation readiness shared assertions:',count));

const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({URL,console:{error(){},warn(){}},window:{CList:{state:{}}},escapeHtml:value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')});
for(const name of ['annotation-context','annotation-quotes'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
vm.runInContext(fs.readFileSync('tests/helpers/annotation-context-fixture.js','utf8'),context);
let count=0;for(const [name,run] of vm.runInContext('annotationContextCases',context))test(name,()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('Annotation context shared assertions:',count));

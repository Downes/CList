const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('shared file routing opts in only recognized guest text/HTML/Markdown',async()=>{
 const context=vm.createContext({});context.window=context;
 for(const path of ['js/editors/editor-load.js','tests/helpers/file-routing-partial-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),context);
 let count=0;await context.fileRoutingPartialChecks((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,15);
});

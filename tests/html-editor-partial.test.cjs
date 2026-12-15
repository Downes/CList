const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('HTML mount readiness preserves scoped guest and full-runtime fallback boundaries',async()=>{
 const context=vm.createContext({});context.window=context;
 for(const path of ['js/editors/editor-switch.js','tests/helpers/html-editor-partial-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),context);
 let count=0;await context.htmlEditorPartialCases((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,9);
});

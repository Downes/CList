const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('Text mount readiness preserves scoped guest and full-runtime fallback boundaries',async()=>{
 const context=vm.createContext({});context.window=context;
 for(const path of ['js/editors/editor-switch.js','tests/helpers/text-editor-partial-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),context);
 let count=0;await context.textEditorPartialCases((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,7);
});

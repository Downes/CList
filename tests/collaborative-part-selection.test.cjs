const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
let checks=0;
const setup=Promise.all([import('../js/editors/shared/collaborative-part-selection.js'),import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync('tests/helpers/collaborative-part-selection-fixture.js','utf8')).toString('base64'))]);
test('collaborative selection transitions cover removal,range,toggle,single mode and ownership',async t=>{
 const [model,fixture]=await setup;
 for(const[name,run]of fixture.partSelectionCases(model))await t.test(name,()=>run((ok,label)=>{assert.ok(ok,label);checks++;}));
});
test.after(()=>console.log('Shared part selection assertions:',checks));

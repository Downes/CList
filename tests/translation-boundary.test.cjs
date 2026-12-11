const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('translation preference and synchronous toggle initialize without transport',async()=>{
 const document=menuShellDocument(),button=document.createElement('button');button.id='translation-toggle-btn';document.body.appendChild(button);
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);const context=vm.createContext({document,window:{},translationBoundaryGroups:groups,console,fetch(){throw Error('Unexpected translation request');}});
 for(const p of ['js/core/feature-plan.js','js/core/feature-loader.js','tests/helpers/translation-boundary-fixture.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);context.deliverTranslationBoundaryScript=async url=>vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),context);
 let count=0;await vm.runInContext('runTranslationBoundaryChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,14);
});

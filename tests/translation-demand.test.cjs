const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('actual translation workflow loads only on first enabled request',async()=>{
 const document=menuShellDocument(),button=document.createElement('button');button.id='translation-toggle-btn';document.body.appendChild(button);
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);const context=vm.createContext({document,window:{},translationDemandGroups:groups,console});
 for(const p of ['js/core/feature-plan.js','js/core/feature-loader.js','tests/helpers/translation-demand-fixture.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);context.deliverTranslationDemandScript=async url=>vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),context);
 let count=0;await vm.runInContext('runTranslationDemandChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,15);
});

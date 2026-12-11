const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('translation readiness preserves controller preference lifetime and timeout',async()=>{
 const document=menuShellDocument();for(const id of ['translation-toggle-btn','inputText','translated-text']){const node=document.createElement(id==='inputText'?'textarea':'button');node.id=id;document.body.appendChild(node);}
 const context=vm.createContext({document,window:{},console:{error(){}},Promise});for(const p of ['tests/helpers/translation-entry-fixture.js','js/ai/translate-view.js','js/ai/translate-controller.js','js/ai/translate.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);
 let count=0;await vm.runInContext('runTranslationEntryChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,19);
});

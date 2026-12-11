const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const{menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const context=vm.createContext({window:{CList:{state:{},savers:[],loaders:[]}},document:menuShellDocument(),structuredClone,crypto:require('node:crypto').webcrypto,console:{error(){}}});
for(const name of ['js/files/page-store.js','js/publishing/save-panel.js','js/files/page-store-save-workflow.js','js/files/page-store-save-view.js','js/files/page-store-save.js','tests/helpers/page-store-save-fixture.js'])vm.runInContext(fs.readFileSync(name,'utf8'),context);
for(const[name,run]of vm.runInContext('localPageSaveCases',context))test(name,()=>run((condition,message)=>assert.ok(condition,message)));

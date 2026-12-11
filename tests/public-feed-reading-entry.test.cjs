const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('common visitor discovery and guarded public reading entry',async()=>{
 const context=vm.createContext({document:menuShellDocument(),window:{},structuredClone,console:{error(){}},URL});
 for(const p of ['tests/helpers/public-feed-reading-entry-fixture.js','js/reader/public-feeds.js','js/reader/public-feed-view.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);
 let count=0;await vm.runInContext('runPublicFeedReadingEntryChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,16);
});

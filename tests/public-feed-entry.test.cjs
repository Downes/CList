const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('public membership common entry preserves captures and uses existing readiness',async()=>{
 const context=vm.createContext({document:menuShellDocument(),window:{},URL,structuredClone,console});
 for(const p of ['tests/helpers/public-feed-entry-fixture.js','js/reader/public-feeds.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);
 let count=0;await vm.runInContext('runPublicFeedEntryChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,26);
});

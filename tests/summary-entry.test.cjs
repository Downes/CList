const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('summary entry captures before readiness and rejects stale intent',async()=>{
 const context=vm.createContext({window:{},console,Promise});
 for(const p of ['tests/helpers/summary-entry-fixture.js','js/ai/summarize.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);
 let count=0;await vm.runInContext('runSummaryEntryChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,20);
});

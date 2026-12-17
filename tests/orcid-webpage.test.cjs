const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('standalone HTML ORCID supplements DID and existing credits',async()=>{
 const ctx=vm.createContext({structuredClone,window:{CList:{}},escapeHtml:value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')});
 for(const file of ['js/publishing/web-page-records.js','js/publishing/web-page-workflow.js','tests/helpers/orcid-webpage-fixture.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
 let n=0;await ctx.runOrcidWebPageChecks((v,l)=>{assert.ok(v,l);n++;});assert.equal(n,15);
});

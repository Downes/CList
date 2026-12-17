const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('ORCID uses shared explicit DID update workflows and private defaults',async()=>{
 const ctx=vm.createContext({window:{CList:{}},URL,location:{origin:'https://localhost.mooc.ca:51888'},structuredClone,console});
 for(const file of ['js/services/orcid/orcid_account.js','js/identity/did-identity-workflow.js','js/identity/did-rotation-workflow.js','js/identity/did-update-workflow.js','tests/helpers/orcid-did-fixture.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
 let n=0;await ctx.runOrcidDidChecks((v,l)=>{assert.ok(v,l);n++;});assert.equal(n,16);
});

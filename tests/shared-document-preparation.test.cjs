const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {webcrypto,createHash}=require('node:crypto');
test('typed editor identity and private invitation preparation reject ambiguous input without changing legacy flows',async()=>{
    const context=vm.createContext({URL,URLSearchParams,Uint8Array,btoa,atob});
    const utilities=fs.readFileSync('js/core/utilities.js','utf8');
    const start=utilities.indexOf('function base64UrlEncode('),end=utilities.indexOf('// ============================================================================',start);
    vm.runInContext(utilities.slice(start,end),context);
    for(const file of ['js/services/collab/collab_opening_workflow.js','tests/helpers/shared-document-preparation-fixture.js'])
        vm.runInContext(fs.readFileSync(file,'utf8'),context);
    let count=0;
    await context.runSharedDocumentPreparationChecks((ok,label)=>{assert.ok(ok,label);count++;},webcrypto,
        async secret=>createHash('sha256').update(Buffer.from(secret,'base64url')).digest('base64url'));
    assert.equal(count,21);
});

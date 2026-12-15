const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('Collab sharing capabilities validate actual v1 claims and never infer access from failed discovery',async()=>{
    const context=vm.createContext({URL,AbortController});
    for(const file of ['js/services/collab/collab_share_requests.js','tests/helpers/collab-sharing-capabilities-fixture.js'])
        vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
    let count=0;await context.runSharingCapabilityChecks((ok,label)=>{assert.ok(ok,label);count++;});
    assert.equal(count,36);
});

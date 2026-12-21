const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
// No DOM, fetch, storage or service implementation is available during catalogue evaluation.
const context=vm.createContext({window:{CList:{}}, console, structuredClone});
for(const file of ['js/core/service-catalog.js','js/accounts/service-preferences-state.js','js/accounts/service-preferences-workflow.js','js/accounts/account-state.js','tests/helpers/service-catalog-fixture.js']) {
    vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}
let checks=0;
for(const [name,run] of vm.runInContext('serviceCatalogCases',context)) {
    test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
}
test.after(()=>console.log('Service catalogue shared assertions:',checks));
test('catalogue covers actual schema producers, not reader-only registry entries',()=>{
    const types=new Set();
    for(const file of [...Object.values(JSON.parse(fs.readFileSync('docs/ai/js-file-moves.json','utf8'))),'js/services/proxyp/proxyp_account.js','js/services/pws/pws_account.js','js/services/survey/survey-account.js']) {
        const source=fs.readFileSync(file,'utf8');
        for(const match of source.matchAll(/\b(?:window\.CList\.)?schemas(?:\[['"]([^'"]+)['"]\]|\.([A-Za-z_$][\w$]*))\s*=/g)) types.add(match[1]||match[2]);
    }
    const fresh=vm.createContext({window:{CList:{}}});vm.runInContext(fs.readFileSync('js/core/service-catalog.js','utf8'),fresh);
    types.add('ORCID'); // Additive account schema in services/orcid/orcid_account.js.
    const registered=Array.from(fresh.window.CList.serviceCatalog.listAccountTypes(),entry=>entry.type).sort();
    assert.deepEqual(registered,[...types].sort());
    assert.ok(!registered.includes('LOCALRSS_FEED'));
});

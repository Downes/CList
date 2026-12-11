const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
// No DOM, fetch, storage or service implementation is available during catalogue evaluation.
const context=vm.createContext({window:{CList:{}}, console, structuredClone});
for(const file of ['js/service-catalog.js','js/service-preferences-state.js','js/service-preferences-workflow.js','js/account-state.js','tests/helpers/service-catalog-fixture.js']) {
    vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}
let checks=0;
for(const [name,run] of vm.runInContext('serviceCatalogCases',context)) {
    test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
}
test.after(()=>console.log('Service catalogue shared assertions:',checks));
test('catalogue covers actual schema producers, not reader-only registry entries',()=>{
    const types=new Set();
    for(const file of fs.readdirSync('js').filter(name=>name.endsWith('.js'))) {
        const source=fs.readFileSync('js/'+file,'utf8');
        for(const match of source.matchAll(/\b(?:window\.CList\.)?schemas(?:\[['"]([^'"]+)['"]\]|\.([A-Za-z_$][\w$]*))\s*=/g)) types.add(match[1]||match[2]);
    }
    const fresh=vm.createContext({window:{CList:{}}});vm.runInContext(fs.readFileSync('js/service-catalog.js','utf8'),fresh);
    const registered=Array.from(fresh.window.CList.serviceCatalog.listAccountTypes(),entry=>entry.type).sort();
    assert.deepEqual(registered,[...types].sort());
    assert.ok(!registered.includes('LOCALRSS_FEED'));
});

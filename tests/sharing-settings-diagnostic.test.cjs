const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('settings404 and Check current settings never invoke the announcement composer; only explicit Post does',async()=>{
    const context=vm.createContext({MutationObserver:class{observe(){}disconnect(){}},document:menuShellDocument(),structuredClone,URL,console:{error(){}},escapeHtml:String});
    const shell=fs.readFileSync('js/core/interface.js','utf8');
    vm.runInContext(shell.slice(shell.indexOf('function createModalShell('),shell.indexOf('function showStackedModal(')),context);
    for(const name of ['collab_share_requests','collab_share_view','collab_share','collab_composer_view','collab_composer'])
        vm.runInContext(fs.readFileSync('js/services/collab/'+name+'.js','utf8'),context);
    vm.runInContext(fs.readFileSync('tests/helpers/sharing-settings-diagnostic-fixture.js','utf8'),context);
    let count=0;await context.runSharingSettingsDiagnostic((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,14);
});

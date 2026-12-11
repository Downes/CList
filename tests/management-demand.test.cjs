const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const {Element}=require('./helpers/account-fixture.cjs');
Element.prototype.removeAttribute=function(name){delete this[name];};
test('identity migration and administration use guarded first-use loading without affecting Chat or Following',async()=>{
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
    const document=menuShellDocument(),create=document.createElement;
    // The HTML fixture parser creates base Element children; use its selectors
    // consistently rather than NavigationElement's richer selector expectations.
    document.body.querySelectorAll=Element.prototype.querySelectorAll;
    document.createElement=tag=>{const node=create(tag);node.querySelectorAll=Element.prototype.querySelectorAll;node.removeAttribute=name=>delete node[name];return node;};
    const context=vm.createContext({document,window:{addEventListener(){}},managementDemandGroups:groups,console,AbortController,URL,structuredClone,history:{back(){}},
        fetch(){throw Error('Unexpected management transport');}});
    for(const file of ['js/core/feature-plan.js','js/core/feature-loader.js','tests/helpers/management-demand-fixture.js','js/accounts/kvstore.js']){
        vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
    }
    context.deliverManagementDemandScript=async url=>vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),context,{filename:url});
    let count=0;await vm.runInContext('runManagementDemandChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});
    assert.equal(count,43);
});

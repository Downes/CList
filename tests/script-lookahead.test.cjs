const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({document:{getElementById:()=>null}});
for(const file of ['core/feature-plan','core/feature-loader','core/app-startup'])vm.runInContext(fs.readFileSync('js/'+file+'.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('tests/helpers/script-lookahead-fixture.js','utf8'),ctx);
let checks=0;for(const[name,run]of vm.runInContext('scriptLookaheadCases',ctx))test(name,()=>run((ok,label)=>{assert.ok(ok,label);checks++;}));
test.after(()=>console.log('Lookahead shared assertions:',checks));
function adapterFixture(support=true,protocol='https:'){
 let appended,removed=0;const messages=[];
 const context=vm.createContext({window:{location:{protocol}},document:{getElementById:()=>null,createElement:()=>({relList:{supports:()=>support},dataset:{},remove(){removed++;}}),head:{appendChild:link=>{appended=link;}}},console:{error(){}},showStatusMessage:text=>messages.push(text)});
 vm.runInContext(fs.readFileSync('js/core/script-loading.js','utf8'),context);vm.runInContext(fs.readFileSync('js/core/app-startup.js','utf8'),context);return{context,messages,link:()=>appended,removed:()=>removed};
}
test('native adapter matches classic script mode and retains exact versioned URL',()=>{
 const f=adapterFixture();const release=f.context.preloadStartupScript('js/accounts/auth-panel.js?v=exact');
 assert.equal(f.link().rel,'preload');assert.equal(f.link().as,'script');assert.equal(f.link().href,'js/accounts/auth-panel.js?v=exact');assert.equal(f.link().crossOrigin,undefined);
 release();assert.equal(f.removed(),1);assert.equal(f.messages.length,0);
});
test('unsupported preload and file mode fall back without requests or warnings',()=>{
 for(const f of [adapterFixture(false),adapterFixture(true,'file:')]){assert.equal(f.context.preloadStartupScript('a.js'),null);assert.equal(f.link(),undefined);assert.equal(f.messages.length,0);}
});
test('hint setup error reports once and disables hints while preserving normal loading',async()=>{
 const f=adapterFixture();f.context.document.head.appendChild=()=>{throw Error('unavailable');};
 assert.equal(f.context.preloadStartupScript('a.js'),null);assert.equal(f.context.preloadStartupScript('b.js'),null);assert.equal(f.messages.length,1);
    let script;
    f.context.window.addEventListener=()=>{};f.context.window.removeEventListener=()=>{};
    f.context.setTimeout=()=>1;f.context.clearTimeout=()=>{};
    f.context.document.createElement=()=>({remove(){}});f.context.document.head.appendChild=node=>{script=node;};
    const loaded=f.context.loadStartupScript('actual.js');script.onload();await loaded;
    assert.equal(script.src,'actual.js');assert.equal(script.async,false);assert.equal(f.messages.length,1);
});

test('early core lookahead failure falls back before the shared status helper exists',()=>{
 const f=adapterFixture(),host={textContent:''};delete f.context.showStatusMessage;
 f.context.document.getElementById=id=>id==='startup-tools-status'?host:null;
 f.context.document.head.appendChild=()=>{throw Error('unavailable');};
 assert.equal(f.context.preloadStartupScript('core.js'),null);assert.match(host.textContent,/normal loading will continue/);
});

test('background native hints request low priority and default hints retain high priority',()=>{
 const f=adapterFixture();f.context.preloadStartupScript('background.js',{priority:'low'});
 assert.equal(f.link().fetchPriority,'low');f.context.preloadStartupScript('foreground.js');
 assert.equal(f.link().fetchPriority,'high');
});

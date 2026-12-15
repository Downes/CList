const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({window:{CList:{ui:{},accounts:[]}}});
for(const name of ['js/accounts/session-lifecycle-view.js','tests/helpers/account-presentation-fixture.js'])vm.runInContext(fs.readFileSync(name,'utf8'),ctx);
let checks=0;for(const[name,run]of vm.runInContext('accountPresentationCases',ctx))test(name,()=>run((ok,label)=>{assert.ok(ok,label);checks++;}));
test.after(()=>console.log('Account presentation shared assertions:',checks));

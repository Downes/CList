const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({URL, console:{warn(){},error(){}},AbortController,window:{CList:{},addEventListener(){}}});
for(const path of ['js/core/session-source.js','js/core/utilities.js','js/core/service-catalog.js','js/services/discussions/discussions-account.js','js/chat/dynamicp2p_discussions.js','tests/helpers/discussions-account-fixture.js','tests/helpers/discussions-list-ownership-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
ctx.getAccounts=(...args)=>ctx.window.getAccounts(...args);ctx.getSiteSpecificCookie=(...args)=>ctx.window.getSiteSpecificCookie(...args);
let checks=0;for(const [name,run] of vm.runInContext('discussionsListOwnershipCases',ctx))test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
test.after(()=>console.log('Directory list ownership shared assertions:',checks));

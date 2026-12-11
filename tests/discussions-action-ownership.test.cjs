const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const ctx=vm.createContext({console:{warn(){},error(){}},document:menuShellDocument(),CList:{},addEventListener(){}});ctx.window=ctx;
for(const path of ['js/core/utilities.js','js/core/service-catalog.js','js/services/discussions/discussions-account.js','js/chat/dynamicp2p_session_bridge.js','js/chat/dynamicp2p_discussions_requests.js','js/chat/dynamicp2p_discussion_workflow.js','js/chat/dynamicp2p_discussion_view.js','js/chat/dynamicp2p_discussion_actions.js','js/chat/dynamicp2p_discussion_bridge.js','tests/helpers/discussions-account-fixture.js','tests/helpers/discussions-action-ownership-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
let checks=0;for(const [name,run] of vm.runInContext('discussionsActionOwnershipCases',ctx))test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
test.after(()=>{vm.runInContext('actionOwnershipPrevious?.dispose()',ctx);console.log('Directory action ownership shared assertions:',checks);});

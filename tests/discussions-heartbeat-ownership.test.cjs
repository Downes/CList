const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({console:{warn(){},error(){}},CList:{},addEventListener(){}});ctx.window=ctx;
for(const path of ['js/utilities.js','js/service-catalog.js','js/discussions-account.js','js/dynamicp2p_heartbeat_workflow.js','js/dynamicp2p_heartbeat_view.js','js/dynamicp2p_heartbeat.js','tests/helpers/discussions-account-fixture.js','tests/helpers/discussions-heartbeat-ownership-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
let checks=0;for(const [name,run] of vm.runInContext('discussionsHeartbeatOwnershipCases',ctx))test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
test.after(()=>{vm.runInContext('stopP2pHeartbeat()',ctx);console.log('Directory heartbeat ownership shared assertions:',checks);});

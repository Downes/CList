const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({console,Date});
for(const path of ['js/services/collab/collab_creation_workflow.js','js/chat/dynamicp2p_collaboration.js','tests/helpers/chat-document-creation-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
for(const[name,run]of vm.runInContext('chatCreationCases',ctx))test(name,()=>run((ok,label)=>assert.ok(ok,label)));

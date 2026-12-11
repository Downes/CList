const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');const ctx=vm.createContext({document:menuShellDocument(),structuredClone,CList:{}});ctx.window=ctx;
for(const path of ['js/chat/dynamicp2p_share_view.js','js/chat/chat-entry.js','tests/helpers/chat-share-entry-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
let checks=0;for(const [name,run] of vm.runInContext('chatShareEntryCases',ctx))test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
test.after(()=>console.log('Chat share entry shared assertions:',checks));

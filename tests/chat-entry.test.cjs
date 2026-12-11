const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({});for(const path of ['js/chat/chat-entry.js','tests/helpers/chat-entry-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
let checks=0;for(const [name,run] of vm.runInContext('chatEntryCases',ctx))test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
test.after(()=>console.log('Chat entry shared assertions:',checks));
test('menu bridge is common, Chat is demand-only and implementation registration is late',()=>{
    const html=fs.readFileSync('index.html','utf8'),groups=JSON.parse(html.match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
    assert.match(html,/id="openChatButton"[^>]*onclick="openChatFromMenu\(\);"/);
    assert.ok(groups.find(group=>group.id==='chat').onDemand);assert.ok(!groups.find(group=>group.id==='chat-entry').onDemand);
    assert.ok(groups.find(group=>group.id==='chat').requires.includes('chat-entry'));
    const source=fs.readFileSync('js/chat/dynamicp2p.js','utf8');assert.match(source,/window.CList.chatEntryHandlers=\{open:playChat,share:[^\n]+\};\s*$/);
});

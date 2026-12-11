const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({CList:{state:{}},escapeHtml:String,structuredClone});ctx.window=ctx;
for(const path of ['js/annotations/annotation-context.js','js/chat/dynamicp2p_share_workflow.js','js/chat/dynamicp2p_share.js','tests/helpers/chat-passive-consumers-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
let checks=0;for(const [name,run] of vm.runInContext('chatPassiveConsumerCases',ctx))test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
test.after(()=>console.log('Passive Chat consumer shared assertions:',checks));
test('public chat and popup retain independent script entry points',()=>{
    const publicPage=fs.readFileSync('chat.html','utf8'),popup=fs.readFileSync('chat-popup.html','utf8');
    assert.ok(!publicPage.includes('js/chat/chat-entry.js')&&!publicPage.includes('js/chat/dynamicp2p.js'));
    assert.match(publicPage,/peerjs/);
    assert.match(popup,/js\/chat\/dynamicp2p_popup_client\.js/);
    assert.ok(!popup.includes('js/chat/chat-entry.js')&&!popup.includes('js/chat/dynamicp2p.js'));
    for(const match of popup.matchAll(/<script[^>]*src="(js\/[^"?]+)(?:\?[^" ]*)?"/g))assert.ok(fs.existsSync(match[1]));
});

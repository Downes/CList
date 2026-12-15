const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
const ctx=vm.createContext({CList:{},document:menuShellDocument(),structuredClone,AbortController,URL,URLSearchParams,
    // Node only: plain event-text parser; browser uses its native DOMParser.
    DOMParser:class{parseFromString(input){if(/[<>]/.test(input))throw Error('Unexpected HTML in plain-event stub');return{body:{querySelectorAll:()=>[],innerHTML:input}};}},
    crypto:{randomUUID:()=> 'fixture-id'},console:{error(){},warn(){},log(){}},addEventListener(){},chatDemandGroups:groups});ctx.window=ctx;
for(const path of ['js/core/session-source.js','js/core/utilities.js','js/annotations/annotation-context.js','js/core/service-catalog.js','js/services/discussions/discussions-account.js','js/core/feature-plan.js','js/core/feature-loader.js','js/chat/dynamicp2p_share_view.js','js/chat/chat-entry.js','tests/helpers/chat-demand-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
ctx.deliverChatDemandScript=async url=>vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),ctx,{filename:url});
let checks=0;for(const [name,run] of vm.runInContext('chatDemandCases',ctx))test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
test.after(()=>console.log('Chat demand shared assertions:',checks));

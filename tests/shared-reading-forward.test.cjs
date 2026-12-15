const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs'),{sharedReadingForwardCases}=require('./helpers/shared-reading-forward-fixture.js');
test('reading-holder forwarding has captured copy lifetime and no owner controls',async()=>{
 const document=menuShellDocument(),host=document.createElement('div');document.body.appendChild(host);host.replaceChildren=(...nodes)=>{for(const old of [...host.children]){old.remove();}for(const node of nodes)host.appendChild(node)};
 const ctx=vm.createContext({document,console});for(const path of ['collab_opening','collab_opening_view'])vm.runInContext(fs.readFileSync('js/services/collab/'+path+'.js','utf8'),ctx);
 let count=0;await sharedReadingForwardCases({createAction:ctx.createSharedReadingLinkAction,createView:ctx.createSharedRichtextReaderView,document,host,check:(ok,message)=>{assert.ok(ok,message);count++}});assert.equal(count,12);
});
test('shared clipboard helper returns accepted/rejected result without exposing copied text',async()=>{
 const source=fs.readFileSync('js/core/ui.js','utf8'),start=source.indexOf('window.CList.ui.copyToClipboard = function'),end=source.indexOf('window.copyToClipboard =',start);
 const messages=[],ctx=vm.createContext({window:{CList:{ui:{}}},navigator:{clipboard:{writeText:async()=>{}}},console:{error(){}},showStatusMessage:message=>messages.push(message),showErrorModal:message=>messages.push(message)});
 vm.runInContext(source.slice(start,end),ctx);assert.equal(await ctx.window.CList.ui.copyToClipboard('private-invitation'),true);
 ctx.navigator.clipboard.writeText=async()=>{throw Error('denied')};assert.equal(await ctx.window.CList.ui.copyToClipboard('private-invitation'),false);assert.ok(messages.every(message=>!message.includes('private-invitation')));
});

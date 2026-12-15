const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const{menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const document=menuShellDocument(),calls=[];const ctx=vm.createContext({document,window:{CList:{ui:{}},openCollabUrl:async(...args)=>calls.push(args)},URL,URLSearchParams,Date,console});
for(const path of ['js/services/collab/collab_opening_workflow.js','js/identity/following-workflow.js','js/identity/following-view.js','tests/helpers/document-announcement-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
for(const[name,run]of vm.runInContext('documentAnnouncementCases',ctx))test(name,()=>run((ok,label)=>assert.ok(ok,label)));
test('announcement reader renders literal data and opens only after click with row ownership',async()=>{
 const root=document.createElement('div');document.body.appendChild(root);let live=true;
 const a=ctx.normalizeDocumentAnnouncement(ctx.announcementSample());ctx.renderFollowingDocumentAnnouncements(root,{items:[a],warnings:[]},a.author.did,()=>live);
 assert.ok(root.textContent.includes('<img src=x>'));assert.equal(root.querySelector('img'),null);assert.equal(calls.length,0);
 const button=root.querySelector('button');await button.onclick();assert.equal(calls[0][0],a.invitation.link);assert.equal(calls[0][1](),true);root.remove();assert.equal(calls[0][1](),false);live=false;await button.onclick();assert.equal(calls.length,1);
});

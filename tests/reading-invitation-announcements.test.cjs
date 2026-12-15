const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs'),{readingInvitationAnnouncementCases}=require('./helpers/reading-invitation-announcements-fixture.js');
test('reading holders reuse Chat/Post without granting edits or owner authority',async()=>{
 const ctx=vm.createContext({document:menuShellDocument(),console:{error(){}},URL,URLSearchParams,window:{CList:{}}});
 for(const path of ['js/editors/editor-sharing.js','js/services/collab/collab_opening_workflow.js','js/services/collab/collab_share.js','js/services/collab/collab_share_view.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
 let count=0;await readingInvitationAnnouncementCases({createResource:ctx.createReadingInvitationForwarding,createController:ctx.createCollabShareController,createView:ctx.createCollabShareView,document:ctx.document,check:(ok,message)=>{assert.ok(ok,message);count++}});assert.equal(count,13);
});

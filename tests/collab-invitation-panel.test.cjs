const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('v1 invitation panel owns explicit grant creation, announcements and read-only recovery',async()=>{
    const context=vm.createContext({document:menuShellDocument(),structuredClone,console:{error(){}}});
    for(const file of ['js/services/collab/collab_share_view.js','js/services/collab/collab_share.js','tests/helpers/collab-invitation-panel-fixture.js'])
        vm.runInContext(fs.readFileSync(file,'utf8'),context);
    let count=0;await context.runInvitationPanelChecks((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,28);
});

test('Share Chat accepts local-only receipt and invitation history uses bounded list',async()=>{
 const document=menuShellDocument(),context=vm.createContext({document,structuredClone,console:{error(){}}});
 for(const file of ['js/services/collab/collab_share_view.js','js/services/collab/collab_share.js','tests/helpers/collab-invitation-panel-fixture.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context);
 const f=context.invitationPanelFixture();await f.controller.load();await f.controller.create('edit');f.behavior.chatReceipt={sent:0,failed:0,local:true};
 assert.equal(f.buttons('Chat')[0].onclick(),true);assert.match(f.modal().textContent,/added to Chat locally/);assert.ok(!f.modal().textContent.includes('No connected peers to send to.'));
 assert.ok(f.modal().querySelector('.collab-invitation-list'));assert.match(f.modal().textContent,/1 invitations \(1 active\)/);assert.match(f.modal().textContent,/Each Create link adds a separate invitation/);
 const css=fs.readFileSync('css/interface.css','utf8');assert.match(css,/\.collab-invitation-list\s*\{[^}]*max-height:[^}]*overflow-y:\s*auto/);f.dispose();
});

test('hosted reading and editing availability are described independently',()=>{
 const document=menuShellDocument(),ctx=vm.createContext({document,console});vm.runInContext(fs.readFileSync('js/services/collab/collab_share_view.js','utf8'),ctx);
 const show=root=>{document.getElementById('generic-modal')?.remove();const modal=document.createElement('div');modal.id='generic-modal';modal.appendChild(root);document.body.appendChild(modal)};
 for(const format of ['slides','latex']){
  const view=ctx.createCollabInvitationView(document,show);view.mount({document:{format},capabilities:{hostedReaders:['richtext','slides','latex'],hostedEditors:['richtext']},title:'Doc'},{load(){},create(){},policy(){}});
  const text=document.getElementById('generic-modal').textContent;assert.match(text,/standalone reader/);assert.match(text,/Editing is supported in CList only/);assert.ok(!text.includes('Standalone tools for this format are not available'));view.close();
 }
 const view=ctx.createCollabInvitationView(document,show);view.mount({document:{format:'slides'},capabilities:{hostedReaders:['slides'],hostedEditors:['slides']},title:'Doc'},{load(){},create(){},policy(){}});assert.match(document.getElementById('generic-modal').textContent,/standalone reading and editing/);view.close();
});

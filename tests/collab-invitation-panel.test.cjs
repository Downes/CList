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
 assert.ok(f.modal().querySelector('.collab-invitation-list'));assert.equal(f.modal().querySelector('.collab-invitation-list').children.length,1);assert.ok(!f.modal().textContent.includes('Each Create link'));
 const access=f.modal().querySelectorAll('section')[0],list=access.querySelector('.collab-invitation-list');assert.equal(access.children.at(-1).className,'collab-hosted-editor-option');assert.equal(access.children.at(-2),list);assert.equal(list.children[0].children[0].textContent,'Revoke');assert.equal(list.children[0].children[1].textContent,'Copy');
 const css=fs.readFileSync('css/interface.css','utf8');assert.match(css,/\.collab-invitation-list\s*\{[^}]*max-height:[^}]*overflow-y:\s*auto/);f.dispose();
});

test('hosted reading and editing availability are described independently',()=>{
 const document=menuShellDocument(),ctx=vm.createContext({document,MutationObserver:class{observe(){}disconnect(){}},console});vm.runInContext(fs.readFileSync('js/services/collab/collab_share_view.js','utf8'),ctx);
 const show=root=>{document.getElementById('generic-modal')?.remove();const modal=document.createElement('div');modal.id='generic-modal';modal.appendChild(root);document.body.appendChild(modal)};
 for(const format of ['slides','latex']){
  const view=ctx.createCollabInvitationView(document,show);view.mount({document:{format},capabilities:{hostedReaders:['richtext','slides','latex'],hostedEditors:['richtext']},title:'Doc'},{load(){},create(){},policy(){}});
  const text=document.getElementById('generic-modal').textContent;assert.match(text,/standalone reader/);assert.match(text,/Editing is supported in CList only/);assert.ok(!text.includes('Standalone tools for this format are not available'));view.close();
 }
 const view=ctx.createCollabInvitationView(document,show);view.mount({document:{format:'slides'},capabilities:{hostedReaders:['slides'],hostedEditors:['slides']},title:'Doc'},{load(){},create(){},policy(){}});assert.ok(!document.getElementById('generic-modal').textContent.includes('This server supports standalone reading and editing.'));assert.equal(document.getElementById('generic-modal').querySelectorAll('.feed-status-message').length,0);view.close();
});

test('shared modal orders Access first, refreshes on selection and separates role creation',async()=>{
 const document=menuShellDocument(),ctx=vm.createContext({document,MutationObserver:class{observe(){}disconnect(){}},console,showStatusMessage(){}});
 const shell=fs.readFileSync('js/core/interface.js','utf8');vm.runInContext(shell.slice(shell.indexOf('function createModalShell('),shell.indexOf('function closeStackedModal(')),ctx);
 vm.runInContext(fs.readFileSync('js/services/collab/collab_share_view.js','utf8'),ctx);
 let reads=0;const creates=[],revokes=[];
 const view=ctx.createCollabInvitationView();
 const target={document:{format:'richtext'},title:'Document',capabilities:{invitation:{roles:['read','edit']},hostedEditingPolicy:true,hostedReaders:['richtext'],hostedEditors:['richtext']}};
 view.mount(target,{load(){reads++;},create(role){creates.push(role);},revoke(id){revokes.push(id);},policy(){}});
 view.render({document:{hostedEditingEnabled:true},busy:false,blocked:false,rows:[{record:{id:'old',role:'edit'},active:true,link:null}]});
 const modal=document.getElementById('generic-modal'),nav=modal.querySelector('nav'),options=nav.querySelectorAll('button');
 assert.deepEqual(Array.from(options,button=>button.children[1].textContent),['Access settings','Create Reading invitation','Create Editing Invitation','Help']);
 const sections=modal.querySelectorAll('section');assert.equal(sections[0].hidden,false);assert.equal(sections[1].hidden,true);
 const find=(node,label)=>Array.from(node.querySelectorAll('button')).find(button=>button.textContent===label);
 find(sections[0],'Revoke').onclick();assert.deepEqual(revokes,['old']);
 options[1].onclick();find(sections[1],'Create reading link').onclick();options[2].onclick();find(sections[2],'Create editing link').onclick();assert.deepEqual(creates,['read','edit']);
 options[0].onclick();assert.equal(reads,1);assert.equal(sections[0].hidden,false);assert.equal(sections[2].hidden,true);view.close();
 options[0].onclick();assert.equal(reads,1);
});

test('invitation sections explain role access in plain text and place actions below the URL',async()=>{
 const document=menuShellDocument(),ctx=vm.createContext({document,structuredClone,console:{error(){}}});
 for(const file of ['js/services/collab/collab_share_view.js','js/services/collab/collab_share.js','tests/helpers/collab-invitation-panel-fixture.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
 const f=ctx.invitationPanelFixture();await f.controller.load();
 assert.ok(!f.modal().textContent.includes('Current sharing settings loaded.'));
 for(const paragraph of f.modal().querySelectorAll('p'))if(paragraph.className==='feed-status-message'&&!paragraph.textContent)assert.equal(paragraph.hidden,true);
 const sections=f.modal().querySelectorAll('section');
 assert.equal(sections[1].children[0].textContent,'Reading Invitation');assert.equal(sections[2].children[0].textContent,'Editing Invitation');
 assert.match(sections[1].children[1].textContent,/You are sharing read access to: <literal> document/);
 assert.match(sections[2].children[1].textContent,/You are sharing edit access to: <literal> document/);
 for(const role of ['read','edit']){
  await f.controller.create(role);const section=sections[role==='read'?1:2],code=section.querySelector('code'),row=code.parentNode;
  assert.equal(row.children[0].textContent,'Anyone with this link can '+role+' the document.');assert.ok(!row.children[0].className);
  assert.equal(row.children[1],code);assert.equal(row.children[2].tagName.toLowerCase(),'div');assert.ok(row.children[2].querySelector('button'));
 }
 f.dispose();
});

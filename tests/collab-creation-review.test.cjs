const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
test('real creation review uses Start Save Cancel and rejects stale choices',async()=>{
 const document=menuShellDocument();
 const buildDialogModal=(title,body,buttons)=>{
  const modal=document.createElement('div');modal.id='generic-modal';modal.appendChild(body);
  const close=()=>modal.remove();for(const spec of buttons){const button=document.createElement('button');button.textContent=spec.label;button.onclick=()=>spec.onClick(close);modal.appendChild(button);}document.body.appendChild(modal);return{close};
 };
 const context=vm.createContext({document,buildDialogModal,console,Promise});
 for(const p of ['js/services/collab/collab_creation.js','js/services/collab/collab_creation_view.js','tests/helpers/collab-creation-review-fixture.js'])vm.runInContext(fs.readFileSync(p,'utf8'),context);
 let count=0;await vm.runInContext('runCollabCreationReviewChecks',context)((ok,label)=>{assert.ok(ok,label);count++;});assert.equal(count,27);
});

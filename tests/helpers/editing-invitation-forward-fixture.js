async function editingInvitationForwardCases({createResource,createController,createView,document,check}) {
 let valid=true,copies=[],reads=0,writes=0,announcements=0;
 const link='https://collab.invalid/share/selected#key=private-proof';
 const target={docId:'owner/doc',wsUrl:'wss://collab.invalid',title:'Shared source',mode:'edit',document:{format:'latex'},authorization:{kind:'invitation',role:'edit',invitationId:'selected'}};
 const resource={...createResource(target,link,()=>valid),forwardOnly:true};
 check(resource.links.edit===link&&!resource.links.read,'only original editing link retained');
 check(resource.forwardOnly&&resource.accessSettings===false,'forwarding cannot administer access');
 check(createResource({...target,mode:'read'},link,()=>valid)===null,'reading role cannot become editing invitation');
 let mismatch=false;try{createResource({...target,authorization:{...target.authorization,invitationId:'other'}},link,()=>valid)}catch{mismatch=true}check(mismatch,'mismatched invitation rejected');
 const show=root=>{document.getElementById('generic-modal')?.remove();const modal=document.createElement('div');modal.id='generic-modal';modal.appendChild(root);document.body.appendChild(modal)};
 const view=createView(document,show),controller=createController({...resource,editorName:'LaTeX',discussion:'Chat'}, {
  current:()=>valid,contextCurrent:()=>valid,accessSettings:false,writeKey:'holder-doc',link:mode=>resource.links[mode],
  read:async()=>{reads++;return false},write:async()=>{writes++;return false},copy:async(value,current)=>{if(current())copies.push(value);return true},
  chatCurrent:()=>true,chat:()=>{announcements++;return true},post:()=>announcements++,activity:()=>announcements++,state:()=>{}
 },view);
 await controller.load();check(reads===0&&writes===0,'opening forwarding panel makes no owner requests');
 const modal=document.getElementById('generic-modal'),buttons=[...modal.querySelectorAll('button')],visible=buttons.filter(button=>!button.hidden);
 check(visible.some(button=>button.textContent==='Copy'),'copy action visible');
 check(!visible.some(button=>['Check current settings','Chat','Post','Create reading link','Create editing link'].includes(button.textContent)),'no visible owner or announcement controls');
 check(modal.querySelectorAll('code').length===1&&modal.querySelector('code').textContent===link,'one original edit invitation shown');
 await visible.find(button=>button.textContent==='Copy').onclick();check(copies.length===1&&copies[0]===link,'copy preserves exact editing authority');
 check(await controller.save(true)===false&&writes===0,'access writes explicitly refused');
 check(await controller.actions.copy('read')===false&&copies.length===1,'no fabricated reading link');
 check(controller.actions.chat('edit')===false&&controller.actions.post('edit')===false&&await controller.actions.activity('edit')===false&&announcements===0,'copy-only controller refuses announcements');
 valid=false;await visible.find(button=>button.textContent==='Copy').onclick();check(copies.length===1&&!resource.current(),'replaced editing source expires controls');controller.dispose();
}
if(typeof module!=='undefined')module.exports={editingInvitationForwardCases,editingInvitationAnnouncementCases};

async function editingInvitationAnnouncementCases({createResource,createController,createView,document,check}) {
 let valid=true,chatValid=true,ownerCalls=0;const sent=[],posted=[],statuses=[];
 const link='https://collab.invalid/share/selected#key=private-proof',target={docId:'owner/doc',wsUrl:'wss://collab.invalid',title:'Shared document',mode:'edit',document:{format:'slides'},authorization:{kind:'invitation',role:'edit',invitationId:'selected'}};
 const resource=createResource(target,link,()=>valid);
 check(resource.invitationHolder&&resource.accessSettings===false&&!resource.forwardOnly,'holder resource enables forwarding, not owner administration');
 const show=root=>{document.getElementById('generic-modal')?.remove();const modal=document.createElement('div');modal.id='generic-modal';modal.appendChild(root);document.body.appendChild(modal)};
 const view=createView(document,show),controller=createController({...resource,editorName:'Slides',editorType:'slides',discussion:'Selected chat'}, {
  current:()=>valid,contextCurrent:()=>valid,accessSettings:false,writeKey:'holder-announcements',link:mode=>resource.links[mode],read:async()=>{ownerCalls++},write:async()=>{ownerCalls++},copy:async()=>true,
  chatCurrent:()=>chatValid,chat:packet=>{sent.push(packet);return{sent:0,failed:0,local:true}},post:packet=>posted.push(packet),activity:()=>{ownerCalls++},state:()=>{}
 },view);await controller.load();
 const modal=document.getElementById('generic-modal'),buttons=[...modal.querySelectorAll('button')],button=label=>buttons.find(node=>node.textContent===label),visible=buttons.filter(node=>!node.hidden);
 check(visible.some(node=>node.textContent==='Chat')&&visible.some(node=>node.textContent==='Post'),'existing Chat/Post choices shown');
 check(!visible.some(node=>['Check current settings','Create reading link','Create editing link','Public stream'].includes(node.textContent)),'owner/settings/new grants absent');
 check(button('Chat').onclick()===true&&sent.length===1,'Chat accepts local-only dispatch');
 check(sent[0].link===link&&sent[0].mode==='edit'&&sent[0].docId===target.docId,'Chat forwards exact editing invitation');
 check(modal.textContent.includes('added to Chat locally'),'local-only result visible');
 check(button('Post').onclick()===true&&posted.length===1,'Post hands off to existing composer');
 check(posted[0].link===link&&posted[0].mode==='edit'&&posted[0].editorType==='slides','Post retains original edit link and editor context');
 check(await controller.actions.copy('read')===false&&await controller.actions.activity('edit')===false&&await controller.save(true)===false&&ownerCalls===0,'no fabricated read grant, public stream owner operation or access writes');
 chatValid=false;check(button('Chat').onclick()===false&&sent.length===1,'changed discussion rejects old Chat action');
 valid=false;check(button('Post').onclick()===false&&posted.length===1,'expired source cannot open composer');controller.dispose();
}

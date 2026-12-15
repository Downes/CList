async function readingInvitationAnnouncementCases({createResource,createController,createView,document,check}) {
 let valid=true,chatValid=true,ownerCalls=0;const sent=[],posted=[],states=[];
 const link='https://collab.invalid/share/reading#key=private-reading-proof',target={docId:'owner/source',wsUrl:'wss://collab.invalid',title:'Shared LaTeX source',mode:'read',document:{format:'latex'},authorization:{kind:'invitation',role:'read',invitationId:'reading'}};
 const resource=createResource(target,link,()=>valid);
 check(resource.links.read===link&&!resource.links.edit,'only original reading invitation retained');
 check(resource.invitationHolder&&resource.accessSettings===false,'reader cannot administer owner access');
 check(createResource({...target,mode:'edit'},link,()=>valid)===null,'reading invitation cannot be upgraded');
 const show=root=>{document.getElementById('generic-modal')?.remove();const modal=document.createElement('div');modal.id='generic-modal';modal.appendChild(root);document.body.appendChild(modal)};
 const controller=createController({...resource,editorName:'reading link',editorType:'slides',discussion:'Captured chat'}, {
 current:()=>valid,contextCurrent:()=>valid,accessSettings:false,writeKey:'reading-forward',link:mode=>resource.links[mode],read:async()=>{ownerCalls++},write:async()=>{ownerCalls++},copy:async()=>true,
 chatCurrent:()=>chatValid,chat:packet=>{sent.push(packet);return{sent:0,failed:0,local:true}},post:packet=>posted.push(packet),activity:()=>ownerCalls++,state:value=>states.push(value)
 },createView(document,show));await controller.load();
 const modal=document.getElementById('generic-modal'),buttons=[...modal.querySelectorAll('button')],button=label=>buttons.find(node=>node.textContent===label),visible=buttons.filter(node=>!node.hidden);
 check(ownerCalls===0,'opening reader sharing has no owner request');
 check(visible.some(node=>node.textContent==='Chat')&&visible.some(node=>node.textContent==='Post'),'reading link offers Chat and Post');
 check(modal.textContent.includes('reading link can read')&&!modal.textContent.includes('editing link can edit'),'reading authority accurately described');
 check(button('Chat').onclick()===true&&sent[0].mode==='read'&&sent[0].link===link,'Chat preserves exact reading authority');
 check(button('Post').onclick()===true&&posted[0].mode==='read'&&posted[0].link===link,'Post preserves exact reading authority');
 check(await controller.actions.copy('edit')===false,'no fabricated editing invitation');
 check(await controller.actions.activity('read')===false&&await controller.save(true)===false&&ownerCalls===0,'public-stream owner action/access writes refused');
 check(!JSON.stringify(states).includes('private-reading-proof'),'proof excluded from presentation state');
 chatValid=false;check(button('Chat').onclick()===false&&sent.length===1,'replaced discussion cannot receive old action');
 valid=false;check(button('Post').onclick()===false&&posted.length===1,'expired reader cannot open composer');controller.dispose();
}
if(typeof module!=='undefined')module.exports={readingInvitationAnnouncementCases};

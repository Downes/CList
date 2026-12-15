function publicAnnouncementOperation(){return{accountInstance:'https://bin.invalid',announcement:{version:1,id:'urn:uuid:one',document:{id:'owner/doc',server:'wss://collab.invalid',title:'Document',format:'richtext'},invitation:{link:'https://collab.invalid/share/invite#key=chosen-proof',role:'read'},message:'Public message',publishedAt:'2026-12-11T12:00:00Z',author:{did:'did:web:owner.invalid:users:alice',name:'Alice'}}};}
const publicAnnouncementCases=[
 ['explicit publication separates encrypted source and public catalog receipts',async check=>{
  const op=publicAnnouncementOperation(),calls=[];
  const receipt=await publishDocumentAnnouncement(op,{assertCurrent(){},validate:async()=>calls.push('validate'),save:async record=>{calls.push(record);},catalog:async()=>({activityPub:{url:'https://bin.invalid/outbox'},metadataSaved:true})});
  check(calls[0]==='validate'&&calls[1].announcement.invitation.link===op.announcement.invitation.link,'validate selected grant before storing only its projection');
  check(op.recordReceipt==='accepted'&&receipt.metadataSaved&&op.catalogReceipt===receipt,'independent accepted receipts retained');
  let refused=false;try{await publishDocumentAnnouncement(op,{assertCurrent(){}});}catch{refused=true;}check(refused&&calls.length===2,'same attempted operation cannot repeat writes');
 }],
 ['unconfirmed catalog retains accepted source and partial remote result',async check=>{
  const op=publicAnnouncementOperation();let writes=0,failed=false;
  try{await publishDocumentAnnouncement(op,{assertCurrent(){},validate:async()=>{},save:async()=>writes++,catalog:async()=>{throw Object.assign(Error('unconfirmed'),{catalogReceipt:{opml:{url:'https://bin.invalid/opml'},activityPub:null,metadataSaved:false}});}});}catch{failed=true;}
  check(failed&&writes===1&&op.recordReceipt==='accepted','accepted encrypted source survives later failure');
  check(op.catalogReceipt.opml.url==='https://bin.invalid/opml'&&!op.catalogReceipt.metadataSaved,'partial receipt retained without fabricating success');
 }],
 ['uncertain source write never starts catalog or repeats source',async check=>{
  const op=publicAnnouncementOperation();let catalogs=0;
  try{await publishDocumentAnnouncement(op,{assertCurrent(){},validate:async()=>{},save:async()=>{throw Error('write response lost');},catalog:async()=>catalogs++});}catch{}
  check(op.recordReceipt==='uncertain'&&catalogs===0,'source uncertainty stops public stage');
  let refused=false;try{await publishDocumentAnnouncement(op,{assertCurrent(){}});}catch{refused=true;}check(refused&&catalogs===0,'re-entry cannot replay uncertain source');
 }],
 ['revoked grant and expired source block every write',async check=>{
  for(const kind of ['revoked','expired']){let writes=0;const op=publicAnnouncementOperation();let failed=false;try{await publishDocumentAnnouncement(op,{assertCurrent(){if(kind==='expired')throw Error('expired');},validate:async()=>{throw Error('revoked');},save:async()=>writes++,catalog:async()=>writes++});}catch{failed=true;}check(failed&&!op.started&&writes===0,kind+' is rejected before dispatch');}
 }],
 ['public view clearly describes disclosure and requires explicit Publish',async check=>{
  const calls=[],view=createDocumentAnnouncementView();view.mount({title:'<literal title>',mode:'edit'},[{key:'bin',label:'My public bin'}],{publish:(key,message)=>calls.push({key,message}),check(){}});
  const modal=document.getElementById('generic-modal'),buttons=[...modal.querySelectorAll('button')];
  check(modal.textContent.includes('not a followers-only')&&modal.textContent.includes('editing'),'public scope and selected editing role visible');
  check(!calls.length&&modal.textContent.includes('<literal title>')&&!modal.querySelector('literal'),'opening view publishes nothing and title is literal');
  modal.querySelector('textarea').value='Message';await buttons.find(b=>b.textContent==='Publish publicly').onclick();
  check(calls.length===1&&calls[0].key==='bin'&&calls[0].message==='Message','explicit action captures chosen destination and message');
  view.busy(false,true);check(buttons.find(b=>b.textContent==='Publish publicly').disabled&&!buttons.find(b=>b.textContent==='Check published stream').hidden,'attempt locks publishing while read-only check remains');
  buttons.find(b=>b.textContent==='Close').onclick();check(!view.alive(),'close expires this publication view');
 }]
];

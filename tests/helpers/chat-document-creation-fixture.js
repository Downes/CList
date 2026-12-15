function chatCreationFixture(){
 let live=true,sequence=0;const calls=[],operation={selection:{format:'richtext',title:'A document'}},behavior={};
 const current=()=>{if(!live)throw Error('expired');};
 const document={id:'owner/chat-id',format:'richtext',title:'A document',accessPolicy:'invitation-v1'};
 const grant={id:'grant',documentId:document.id,role:'edit',operationId:'proof-op',expiresAt:null,revokedAt:null};
 const deps={assertCurrent:current,owner:async()=>({server:'wss://server.invalid',token:'private-account'}),
 capabilities:async()=>({contractVersion:1,formats:['richtext','slides','latex'],invitation:{supported:true,roles:['read','edit']}}),
 select:async format=>{calls.push(['select',format]);return{};},review:async()=>behavior.cancel?false:true,
 documentId:async()=>document.id,id:()=> 'operation-'+ ++sequence,
 captureDraft:async()=>async()=>{if(behavior.draftChanged)throw Error('draft changed');},
 readDocument:async()=>{calls.push(['read-document']);return document;},
 createDocument:async(target,payload,receipt)=>{calls.push(['create-document',payload]);receipt.receipt='accepted';if(behavior.documentLost){receipt.receipt='uncertain';throw Error('lost document response');}return document;},
 open:async()=>{calls.push(['open']);return true;},proof:async()=>({operationId:'proof-op',secret:'private-link',secretHash:'hash'}),
 list:async()=>{calls.push(['list-invitation']);return behavior.absent?[]:[grant];},
 createInvitation:async(target,payload,receipt)=>{calls.push(['create-invitation',payload]);receipt.receipt='accepted';if(behavior.invitationLost){receipt.receipt='uncertain';throw Error('lost invitation response');}return grant;},
 link:()=> 'https://server.invalid/share/grant#key=private-link',
 announce:packet=>{calls.push(['announce',packet]);return !behavior.noPeers;},unsent:packet=>calls.push(['unsent',packet]),success:text=>calls.push(['success',text])};
 return{calls,operation,behavior,deps,document,grant,expire:()=>{live=false;},run:()=>runChatSharedDocument(operation,deps)};
}
const chatCreationCases=[
 ['blank creation has independent document, grant and announcement stages',async check=>{
  const f=chatCreationFixture();check(await f.run(),'creation completes');
  check(f.calls.filter(x=>x[0]==='create-document').length===1&&f.calls.filter(x=>x[0]==='create-invitation').length===1,'one document and one invitation');
  const payload=f.calls.find(x=>x[0]==='create-document')[1];check(payload.title==='A document'&&payload.format==='richtext'&&!('html'in payload)&&!('content'in payload),'only blank document metadata is submitted');
  const packet=f.calls.find(x=>x[0]==='announce')[1];check(packet.mode==='edit'&&packet.link.includes('#key=')&&!JSON.stringify(packet).includes('private-account'),'announcement contains scoped editing link, never account token');
 }],
 ['cancelled draft review performs no writes',async check=>{const f=chatCreationFixture();f.behavior.cancel=true;check(await f.run()===false,'cancel returns false');check(!f.calls.some(x=>x[0].startsWith('create-')||x[0]==='announce'),'no document, grant or send after cancel');}],
 ['lost document response is reconciled without another create',async check=>{const f=chatCreationFixture();f.behavior.documentLost=true;try{await f.run();}catch{}check(f.operation.documentReceipt.receipt==='uncertain','uncertain receipt retained');delete f.behavior.documentLost;check(await f.run(),'explicit continuation reads accepted document');check(f.calls.filter(x=>x[0]==='create-document').length===1&&f.calls.some(x=>x[0]==='read-document'),'GET recovery replaces replay');}],
 ['lost invitation response uses operation lookup and retains original proof',async check=>{const f=chatCreationFixture();f.behavior.invitationLost=true;try{await f.run();}catch{}const proof=f.operation.proof;delete f.behavior.invitationLost;check(await f.run(),'explicit continuation recovers invitation');check(f.operation.proof===proof&&f.calls.filter(x=>x[0]==='create-invitation').length===1&&f.calls.some(x=>x[0]==='list-invitation'),'same proof and one create');}],
 ['unconfirmed invitation and absent peer delivery preserve successful creation',async check=>{const f=chatCreationFixture();f.behavior.noPeers=true;check(await f.run(),'creation succeeds without confirmed peer delivery');check(!!f.operation.document&&!!f.operation.invitation,'created document and link retained');check(f.calls.some(x=>x[0]==='unsent'&&x[1].link.includes('#key=')),'local outcome exposes the existing link');check(f.calls.filter(x=>x[0]==='create-document').length===1&&f.calls.filter(x=>x[0]==='create-invitation').length===1,'continuation does not recreate document or grant');const g=chatCreationFixture();g.behavior.invitationLost=true;try{await g.run();}catch{}delete g.behavior.invitationLost;g.behavior.absent=true;let failed=false;try{await g.run();}catch{failed=true;}check(failed&&g.calls.filter(x=>x[0]==='create-invitation').length===1,'absent lookup does not replay uncertain creation');}],
 ['format selection, draft changes and session expiry are guarded',async check=>{for(const format of ['slides','latex']){const f=chatCreationFixture();f.operation.selection.format=format;f.document.format=format;check(await f.run()&&f.calls.find(x=>x[0]==='create-document')[1].format===format,'explicit '+format+' metadata');}const f=chatCreationFixture();f.behavior.draftChanged=true;let failed=false;try{await f.run();}catch{failed=true;}check(failed&&!f.calls.some(x=>x[0]==='create-document'),'changed draft stops before write');const g=chatCreationFixture();g.expire();try{await g.run();}catch{}check(!g.calls.length,'expired source has no effects');}],
 ['Chat controller captures choices once and resumes accepted outcomes',async check=>{let choiceCount=0,runCount=0;const states=[],errors=[];const controller=createP2pCollaborationController({current:()=>true,discussion:()=> 'Room',shared:()=>async op=>{runCount++;op.documentReceipt={receipt:'accepted'};if(runCount===1)throw Error('send failed');return true;},state:s=>states.push(s)},{alive:()=>true,choose:async()=>{choiceCount++;return{format:'latex',title:'Title'};},error:e=>errors.push(e.message)});const first=controller.start();check(first===controller.start(),'duplicate creation shares promise');check(await first===false&&errors[0]==='send failed','failure is visible');check(await controller.start()&&choiceCount===1&&runCount===2,'explicit continuation uses original choice');check(states.every(s=>Object.keys(s).join()==='busy'),'state has no credentials, proofs or bodies');}]
];

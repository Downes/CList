async function collabDocumentRoutingCases({inspect,open,choose,document,check}) {
 const record={id:'opaque/latex/slides/id',title:'List title'},snapshot={token:'private-owner'},server='wss://collab.invalid';let active=true,legacy=0;
 const guard=()=>{if(!active)throw Error('expired')};
 const deps={assertCurrent:guard,read:async owner=>{check(owner.token===snapshot.token&&owner.docId===record.id,'metadata uses captured owner/opaque ID');return{id:record.id,title:'Metadata title',format:'richtext'}},legacy:async()=>{legacy++;return{id:record.id,title:'Legacy title'}}};
 const selected=await inspect(record,server,snapshot,deps);check(selected.format==='richtext'&&selected.title==='Metadata title'&&legacy===0,'authoritative format overrides ID spelling');
 let calls=[],opened;const route={current:()=>active,inspect:async()=>selected,choose:async()=>{throw Error('must not guess')},prepare:async type=>{calls.push(type);return true},mount:async()=>true,capture:()=>({handler:{openSharedDocument:async target=>{opened=target;return true}},current:()=>active}),review:async()=>true,close:()=>calls.push('close')};
 check(await open(record,server,route)===true&&calls[0]==='collab','richtext routed by metadata');check(opened.owner===true&&opened.docId===record.id&&!opened.authorization,'owner opening preserves exact identity without invitation proof');
 for(const [format,type]of [['slides','slides'],['latex','latex']]){calls=[];check(await open(record,server,{...route,inspect:async()=>({...selected,format})})===true&&calls[0]===type,'correct editor for '+format);}
 deps.read=async()=>{throw Object.assign(Error('legacy'),{status:409})};const old=await inspect(record,server,snapshot,deps);check(old.format===null&&legacy===1,'legacy must be confirmed without guessed format');
 calls=[];check(await open(record,server,{...route,inspect:async()=>old,choose:async()=> 'latex'})===true&&opened.document.accessPolicy==='legacy','explicit legacy format choice does not migrate access');
 calls=[];check(await open(record,server,{...route,inspect:async()=>old,choose:async()=>null})===false&&calls.length===0,'legacy Cancel makes no editor changes');
 check(await open(record,server,{...route,review:async()=>false})===false&&!calls.includes('close'),'draft Cancel does not open selected document');
 let rejected=false;try{await open(record,server,{...route,inspect:async()=>({...selected,format:'unknown'})})}catch{rejected=true}check(rejected,'unknown v1 format refused');
 deps.read=async()=>{throw Object.assign(Error('denied'),{status:403})};rejected=false;try{await inspect(record,server,snapshot,deps)}catch{rejected=true}check(rejected&&legacy===1,'auth failure cannot downgrade to legacy');
 deps.read=async()=>{throw Object.assign(Error('missing'),{status:404})};deps.legacy=async()=>{throw Object.assign(Error('deleted'),{status:404})};rejected=false;try{await inspect(record,server,snapshot,deps)}catch{rejected=true}check(rejected,'deleted row cannot be recreated by browsing');
 calls=[];active=false;rejected=false;try{await open(record,server,route)}catch{rejected=true}check(rejected&&calls.length===0,'expired source performs no opening');active=true;
 let pending=choose(record,()=>active,document);let modal=document.getElementById('generic-modal');
 check(modal.textContent.includes('no recorded format')&&!modal.querySelector('input'),'legacy dialog explains explicit editor choice');
 [...modal.querySelectorAll('button')].find(button=>button.textContent==='Slides').click();check(await pending==='slides','legacy Slides choice accepted');
 pending=choose(record,()=>active,document);modal=document.getElementById('generic-modal');[...modal.querySelectorAll('button')].find(button=>button.textContent==='Cancel').click();check(await pending===null,'legacy dialog Cancel');
}
if(typeof module!=='undefined')module.exports={collabDocumentRoutingCases};

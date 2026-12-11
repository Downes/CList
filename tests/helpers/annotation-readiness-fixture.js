// Real shared request/publication workflows; script delivery, HTTP and sessions mocked.
function annotationReadyGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return{promise,resolve};}
function annotationReadinessFixture(){
 const C=window.CList,loads=[],reads=[],writes=[],behavior={};let token='original';
 C.state={username:'Alice'};C.config={flaskSiteUrl:'https://store.invalid'};C.keys={ACCESS_TOKEN:'token'};C.serviceAccess=undefined;
 globalThis.getSiteSpecificCookie=()=>token;
 C.startup={ensureGroups:async(groups,current)=>{loads.push(groups);return behavior.ready?behavior.ready(current):current();}};
 globalThis.createStoreAnnotation=async(account,payload,session)=>{writes.push({account,payload,session});return behavior.write?behavior.write():{id:'accepted'};};
 const account={type:'Annotate',instance:'https://annotations.invalid'},session=captureAnnotationSession();
 return{C,loads,reads,writes,behavior,account,session,token:value=>{token=value;},
   read:()=>readAnnotationRecords(account,{url:'https://source.invalid'},async(...args)=>{reads.push(args);return behavior.read?behavior.read():{ok:true,json:async()=>({items:[{id:'read'}]})};}),
   request:()=>captureAnnotationRequest({body:'Original body',references:[{url:'https://source.invalid'}],visibility:'private',tags:['original']})};
}
const annotationReadinessCases=[
 ['native and peer reads explicitly prepare native code without account setup',async check=>{
   const f=annotationReadinessFixture();check((await f.read())[0].id==='read','Native read returned');
   check(f.loads.length===1&&f.loads[0].join()==='annotate'&&f.reads.length===1,'Native group requested before HTTP');
   delete f.account.type;await f.read();check(f.loads.length===2&&f.loads[1].join()==='annotate','Peer without type keeps native loading reason');
 }],
 ['session changes during readiness or response suppress old reads',async check=>{
   for(const stage of ['ready','response']){
     const f=annotationReadinessFixture(),gate=annotationReadyGate();
     if(stage==='ready')f.behavior.ready=()=>gate.promise;else f.behavior.read=()=>gate.promise;
     const pending=f.read();await Promise.resolve();await Promise.resolve();f.token('replacement');
     gate.resolve(stage==='ready'?true:{ok:true,json:async()=>({items:[{id:'old'}]})});
     let error;try{await pending;}catch(value){error=value;}
     check(!!error&&error.message.includes('expired'),stage+' read expired');
     check(f.reads.length===(stage==='ready'?0:1),'No replacement-session request');
   }
 }],
 ['publication loading holds duplicate lock and retains captured content',async check=>{
   const f=annotationReadinessFixture(),gate=annotationReadyGate();f.behavior.ready=()=>gate.promise;
   const request=f.request(),pending=runAnnotationOperation(f.account,request,f.session);request.body='Newer';
   let error;try{await runAnnotationOperation(f.account,f.request(),f.session);}catch(value){error=value;}
   check(!!error&&f.writes.length===0,'Pending optional loading retains publication lock');gate.resolve(true);
   const result=await pending;check(result.created===1&&f.writes.length===1,'One accepted write');
   check(f.writes[0].payload.body==='Original body'&&f.writes[0].payload.visibility==='private','Original body/privacy captured');
   check(f.C.state.annotationPublishing.active.length===0,'Operation lock released');
 }],
 ['expired and failed native preparation cannot dispatch writes',async check=>{
   const f=annotationReadinessFixture(),gate=annotationReadyGate();f.behavior.ready=()=>gate.promise;
   const pending=runAnnotationOperation(f.account,f.request(),f.session);f.token('replacement');gate.resolve(true);
   check((await pending).failed===1&&f.writes.length===0,'Session changed during loading blocks write');
   const g=annotationReadinessFixture();g.behavior.ready=async()=>{throw Error('Download failed');};
   const request=g.request();request.targets.push({url:'https://second.invalid'});
   const result=await runAnnotationOperation(g.account,request,g.session);
   check(result.failed===2&&g.writes.length===0&&g.loads.length===1,'Preparation failure reused without replay or writes');
 }],
 ['accepted receipt survives later session change and other providers keep their paths',async check=>{
   const f=annotationReadinessFixture();f.behavior.write=async()=>{f.token('replacement');return{id:'accepted'};};
   const result=await runAnnotationOperation(f.account,f.request(),f.session);
   check(result.created===1&&result.uncertain===0,'Accepted receipt retained after session change');
   const g=annotationReadinessFixture();window.hypothesisCreate=async()=>({id:'hyp'});
   const other=await runAnnotationOperation({type:'Hypothesis'},g.request(),g.session);
   check(other.created===1&&g.loads.length===0&&g.writes.length===0,'Hypothesis publication does not load native Annotate');
 }],
];

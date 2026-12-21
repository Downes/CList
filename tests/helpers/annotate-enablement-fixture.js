// Shared encrypted settings/policy and real annotation consumers; effects mocked.
const _annotateEnableFederated = _getFederatedAnnotationAccounts;
function annotateEnableGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return{promise,resolve};}
async function annotateEnabledFixture(){
 const f=await serviceSettingsFixture(),C=f.C,requests=[],behavior={};
 C.accounts.push({key:'native',value:JSON.stringify({type:'Annotate',instance:'https://native.invalid',title:'Native',permissions:'rw'})});
 const normal=C.startup.ensureGroups;
 C.startup.ensureGroups=async(groups,current=()=>true)=>groups?.includes('annotate')?(behavior.ready?behavior.ready(current):current()):normal(groups,current);
 globalThis.fetch=async(url,options)=>{requests.push({url,options});return behavior.fetch?behavior.fetch(url,options):{ok:true,status:200,json:async()=>({id:'accepted',items:[]})};};
 globalThis._getFederatedAnnotationAccounts=async()=>[{instance:'https://federated.invalid'},{type:'Hypothesis',instance:'https://hyp.invalid',username:'reader'}];
 window.getPeerAnnotationStores=()=>['https://peer.invalid'];
 const account=JSON.parse(C.accounts.find(a=>a.key==='native').value),session=captureAnnotationSession();
 const request=()=>captureAnnotationRequest({body:'Private body',references:[{url:'https://source.invalid'}],visibility:'private'});
 return{...f,requests,behavior,account,session,request};
}
const annotateEnablementCases=[
 ['shared setting filters configured discovered and peer sources while preserving saved accounts',async check=>{
   const f=await annotateEnabledFixture(),old=f.C.serviceAccess.capture('Annotate'),saved=JSON.stringify(f.C.accounts);
   check(f.button('Annotate').getAttribute('aria-pressed')==='true','One shared native control');
   check((await _allAnnotationAccounts()).length===3,'Configured/federated and independent provider available; peer sources excluded');
   await f.click('Annotate');
   check(!old.current()&&f.saved().disabledTypes.includes('Annotate'),'Shared encrypted policy disabled');
   check(JSON.stringify(f.C.accounts)===saved,'Account records retained');
   const sources=await _allAnnotationAccounts();check(sources.length===1&&sources[0].type==='Hypothesis','Native and typeless discovered stores omitted');
   check(!availableServiceAccounts(f.C.accounts).some(row=>JSON.parse(row.value).type==='Annotate'),'Action choices omit disabled native account');
   check(writableAnnotationEditorAccounts(f.C.accounts,parseAccountValue).length===0,'Send choices omit native destination');
   await f.click('Annotate');check(!old.current()&&f.C.serviceAccess.capture('Annotate').current(),'Re-enable cannot revive old operation');
   check(f.requests.length===0&&(await _allAnnotationAccounts()).length===3,'Re-enable restores choices without native requests');f.dispose();
 }],
 ['disabled raw read publication transport health and registration cannot request',async check=>{
   const f=await annotateEnabledFixture();await f.click('Annotate');let denied=0;
   for(const run of [()=>readAnnotationRecords(f.account,{url:'https://source.invalid'}),()=>createStoreAnnotation(f.account,{},f.session),
     ()=>runAnnotationOperation(f.account,f.request(),f.session),()=>checkAnnotateSetupServer(f.account.instance,{assert(){},fetch}),
     ()=>requestAnnotateRegistration({url:f.account.instance,token:f.session.token},{assert(){},fetch,dispatched(){},accepted(){},rejected(){}})]){
     try{await run();}catch(error){if(error.code==='ServiceUseExpired')denied++;}
   }
   check(denied===5,'Every direct boundary rejects disabled use');check(f.requests.length===0,'No native request dispatched');f.dispose();
 }],
 ['original read ownership survives readiness and HTTP waits across disable/re-enable',async check=>{
   for(const stage of ['ready','http']){
     const f=await annotateEnabledFixture(),gate=annotateEnableGate();
     if(stage==='ready')f.behavior.ready=()=>gate.promise;else f.behavior.fetch=()=>gate.promise;
     const pending=readAnnotationRecords(f.account,{url:'https://source.invalid'});await foundationFlush();
     await f.click('Annotate');await f.click('Annotate');gate.resolve(stage==='ready'?true:{ok:true,json:async()=>({items:[{id:'old'}]})});
     let error;try{await pending;}catch(value){error=value;}
     check(error?.code==='ServiceUseExpired',stage+' original generation expired');
     check(f.requests.length===(stage==='ready'?0:1),'No replacement request');f.dispose();
   }
 }],
 ['accepted and uncertain native writes retain receipts without replay',async check=>{
   for(const mode of ['accepted','uncertain']){
     const f=await annotateEnabledFixture(),gate=annotateEnableGate();f.behavior.fetch=()=>gate.promise;
     const request=f.request();request.targets.push({url:'https://second.invalid'});
     const pending=runAnnotationOperation(f.account,request,f.session);await foundationFlush();await f.click('Annotate');
     if(mode==='accepted')gate.resolve({ok:true,json:async()=>({id:'accepted'})});
     else gate.resolve(Promise.reject(Error('Lost response')));
     const result=await pending;
     check(result[mode==='accepted'?'created':'uncertain']===1&&result.failed===1,'Original receipt retained; later target stopped');
     check(f.requests.length===1&&f.C.state.annotationPublishing.active.length===0,'One dispatch and released lock');f.dispose();
   }
 }],
 ['registration acceptance is recorded before an expired service guard stops continuation',async check=>{
   const f=await annotateEnabledFixture(),gate=annotateEnableGate();let accepted=0;f.behavior.fetch=()=>gate.promise;
   const pending=requestAnnotateRegistration({url:f.account.instance,token:f.session.token},{assert(){},fetch,dispatched(){},accepted(){accepted++;},rejected(){}});
   await f.click('Annotate');gate.resolve({ok:true});let error;try{await pending;}catch(value){error=value;}
   check(accepted===1&&error?.code==='ServiceUseExpired','Accepted registration receipt precedes expiry');
   check(f.requests.length===1,'Registration not replayed');f.dispose();
 }],
 ['policy refresh removes native rendered rows and preserves independent rows',async check=>{
   const f=await annotateEnabledFixture(),root=document.createElement('div');document.body.appendChild(root);
   const native={id:'native'},hyp={id:'hyp'};_annotationRecordTypes.set(native,'Annotate');_annotationRecordTypes.set(hyp,'Hypothesis');
   globalThis._buildAnnotationItem=item=>{const row=document.createElement('div');row.textContent=item.id;return row;};
   f.C.ui.annotationReading.rows(root,[native,hyp],{});check(root.textContent==='nativehyp','Both provider rows rendered');
   await f.click('Annotate');check(root.textContent==='hyp','Native row removed immediately; independent row retained');
   await f.click('Annotate');check(root.textContent==='hyp'&&f.requests.length===0,'No stale row resurrection or automatic fetch');root.remove();f.dispose();
 }],
 ['cached discovery is filtered on consumption and mixed pending results cannot revive native records',async check=>{
   const f=await annotateEnabledFixture();
   _annotationDiscoveryCache={key:JSON.stringify(annotationSessionSnapshot()),time:Date.now(),value:{dids:new Set(),warnings:[],accounts:[{instance:'https://cached.invalid'},{type:'Hypothesis',instance:'https://hyp.invalid'}]}};
   globalThis._getFederatedAnnotationAccounts=_annotateEnableFederated;
   check((await _getFederatedAnnotationAccounts()).length===2,'Cached providers initially available');
   await f.click('Annotate');check((await _getFederatedAnnotationAccounts()).length===1,'Cached native endpoint filtered without invalidating independent discovery');
   await f.click('Annotate');const gate=annotateEnableGate();
   const pending=collectAnnotationRecords([f.account,{type:'Hypothesis',instance:'https://hyp.invalid'}],{},async account=>account.type==='Hypothesis'?gate.promise:[{id:'native'}]);
   await foundationFlush();await f.click('Annotate');await f.click('Annotate');gate.resolve([{id:'hyp'}]);
   const result=await pending;check(result.items.length===1&&result.items[0].id==='hyp','Earlier native contribution cannot revive while other provider completes');
   check(!Object.keys(result.items[0]).some(key=>key.includes('service')),'Policy provenance stays outside data');f.dispose();
 }],
 ['native count contributions are discarded while independent counts remain',async check=>{
   const f=await annotateEnabledFixture(),host=document.createElement('div'),source=document.createElement('div'),actions=document.createElement('div');
   actions.className='status-actions';host.append(source,actions);document.body.appendChild(host);
   // The small Node DOM does not implement :scope; keep the real view's selector contract.
   if(host.querySelector(':scope > .status-actions')!==actions){const query=host.querySelector.bind(host);host.querySelector=selector=>selector===':scope > .status-actions'?actions:query(selector);}
   if(source.parentElement===undefined){Object.defineProperty(source,'parentElement',{get:()=>source.parentNode});const hostQuery=host.querySelector.bind(host);host.querySelector=selector=>selector===':scope > .status-actions'?actions:hostQuery(selector);const query=actions.querySelector.bind(actions);actions.querySelector=selector=>selector==='.anno-read-btn'?actions.children.find(node=>(node.className||'').split(' ').includes('anno-read-btn'))||null:query(selector);}
   const view=f.C.ui.annotationReading;view.count(source,5,()=>{},3);
   check(actions.textContent.includes('(5)'),'Combined count displayed');
   await f.click('Annotate');check(actions.textContent.includes('(2)'),'Only independent count retained');
   await f.click('Annotate');check(actions.textContent.includes('(2)'),'Old native count cannot revive');host.remove();f.dispose();
 }],
];

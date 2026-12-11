// Actual common entry; service implementations/readiness/session are synthetic.
var publicEntryToken='original',currentEditor='collection',currentEditorAccount=null;
window.CList={defaults:{LOCALRSS:'https://feeds.invalid'},config:{flaskSiteUrl:'https://store.invalid'},state:{authEpoch:1},accounts:[]};
function readerSession(){return {token:publicEntryToken,storeUrl:window.CList.config.flaskSiteUrl};}
async function publicEntryFlush(){for(let i=0;i<6;i++)await Promise.resolve();}
async function runPublicFeedEntryChecks(check){
 const C=window.CList;let calls=[],release,loads=0;const opaque={key:'opaque-key'};
 const registry=()=>Object.fromEntries(['ensure','open','save'].map(method=>[method,function(...args){calls.push({method,args,bound:this===C.publicFeedMembership});return {method};}]));
 const reset=()=>{window.CList=C;publicEntryToken='original';currentEditor='collection';currentEditorAccount=null;C.state={authEpoch:1};C.accounts=[];delete C.publicFeedMembership;delete C.serviceAccess;calls=[];};
 const invoke=method=>method==='ensure'?ensurePersonalPublicFeedAccount('account',{type:'PublicFeed',title:'Before',extension:{keep:true}}):method==='open'?openPublicFeedCollection('account',{type:'LOCALRSS',serviceUrl:'https://feeds.invalid'},'https://transport.invalid',()=>{}):savePublicFeedCollection({key:'account',type:'PublicFeed'},'Before',[{url:'https://original.invalid',extension:{keep:true}}],'id','captured-token',opaque);
 check(typeof C.accountHooks.PublicFeed.decorateForm==='function','form decoration is available without implementation');
 for(const method of ['ensure','open','save']){reset();C.publicFeedMembership=registry();loads=0;C.startup={ensureGroups:async()=>{loads++;return true;}};const job=invoke(method);check(calls.length===1&&calls[0].bound&&loads===0,'loaded '+method+' dispatch preserves binding without readiness');check((await job).method===method,'loaded '+method+' result propagated');if(method==='open')check(calls[0].args[2]==='https://transport.invalid'&&typeof calls[0].args[3]==='function','LocalRSS effective base and caller assertion preserved');}
 reset();C.startup={ensureGroups:async(groups,current)=>{loads++;check(groups.join()==='public-feed-membership'&&current(),'shared loader receives guarded membership group');C.publicFeedMembership=registry();return true;}};
 const account={type:'PublicFeed',title:'Before',extension:{keep:true}},job=ensurePersonalPublicFeedAccount('account',account);account.title='After';await job;
 check(calls[0].args[1].title==='Before'&&calls[0].args[1].extension.keep,'account inputs detached before loading without losing extensions');
 reset();C.startup={ensureGroups:async()=>{C.publicFeedMembership=registry();return true;}};
 const binding={key:'original',type:'PublicFeed'},items=[{url:'https://original.invalid',extension:{keep:true}}];const save=savePublicFeedCollection(binding,'Original',items,'id','captured-token',opaque);binding.key='changed';items[0].url='https://changed.invalid';await save;
 check(calls[0].args[0].key==='original'&&calls[0].args[2][0].url==='https://original.invalid'&&calls[0].args[2][0].extension.keep,'save target and members captured before readiness');
 check(calls[0].args[4]==='captured-token'&&calls[0].args[5]===opaque,'captured token and opaque encryption key are passed privately');
 for(const [label,mutate]of [['session',()=>{publicEntryToken='changed';}],['account registry',()=>{C.accounts.push({key:'other'});}],['editor',()=>{currentEditor='other';}],['application',()=>{window.CList={...C};}]]){
  reset();C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.publicFeedMembership=registry();resolve(true);};})};const old=invoke('save');await publicEntryFlush();mutate();release();let failed=false;try{await old;}catch{failed=true;}check(failed&&calls.length===0,'waiting '+label+' change prevents dispatch');
 }
 reset();let permitted=true;C.serviceAccess={capture:()=>({current:()=>permitted,assert(){if(!permitted)throw Error('disabled');}})};C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.publicFeedMembership=registry();resolve(true);};})};const denied=invoke('ensure');await publicEntryFlush();permitted=false;release();let failed=false;try{await denied;}catch{failed=true;}
 check(failed&&calls.length===0,'shared service access guard rejects disabling during loading');
 reset();let owner=true;C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.publicFeedMembership=registry();resolve(true);};})};const open=openPublicFeedCollection('key',{type:'LOCALRSS'},'original-base',()=>{if(!owner)throw Error('expired caller');});await publicEntryFlush();owner=false;release();failed=false;try{await open;}catch{failed=true;}check(failed&&!calls.length,'original LocalRSS caller assertion guards readiness');
 reset();let attempts=0;C.startup={ensureGroups:async()=>{if(++attempts===1)throw Error('synthetic load failure');C.publicFeedMembership=registry();return true;}};failed=false;try{await invoke('ensure');}catch(error){failed=error.message==='synthetic load failure';}
 check(failed&&!calls.length&&attempts===1,'loading failure propagates without dispatch or retry');await invoke('ensure');check(calls.length===1&&attempts===2,'explicit retry can dispatch once');
 reset();C.startup={ensureGroups:async()=>true};failed=false;try{await invoke('ensure');}catch(error){failed=error.message.includes('could not be prepared');}check(failed,'missing registration propagates preparation error');
 check(Object.keys(C.state).join()==='authEpoch','credentials, bodies and callbacks are absent from public state');
 reset();let opened=0,closed=0,errors=0;
 globalThis.revealEditorPane=()=>{};globalThis.showErrorModal=()=>{errors++;};globalThis.showStatusMessage=()=>{};globalThis.showServiceError=()=>{errors++;};
 C.publicFeedMembership={ensure:async(key,account)=>({...account}),open:async()=>{opened++;}};
 const root=document.createElement('div'),field=document.createElement('input');field.id='databaseInput';root.appendChild(field);document.body.appendChild(root);
 let dirty=true;const context={mode:'edit',container:root,root,key:'owned',data:{type:'PublicFeed',database:'personal'},isDirty:()=>dirty,updateAccount(){},close(){closed++;}};
 C.accountHooks.PublicFeed.decorateForm(context);const button=root.querySelector('button');
 check(button.textContent==='Edit Feed Collection','actual common form decoration mounts existing action');
 await button.onclick();check(errors===1&&opened===0&&closed===0,'dirty account form retains existing validation');
 dirty=false;await button.onclick();check(opened===1&&closed===1&&field.value==='personal','existing personal collection opens and reconciles through common hook');
 root.remove();await button.onclick();check(opened===1&&closed===1,'retired form control cannot dispatch');

}

// Actual common readiness/capture; editor creation and delivery are synthetic.
async function runCollabCreationEntryChecks(check) {
 const C=window.CList;let calls=[],loads=0,release;
 const reset=()=>{window.CList=C;currentEditor='text';currentEditorAccount='account-one';editorHandlers={text:{}};C.state={authEpoch:1,editorSwitching:{id:1}};C.accounts=[];delete C.collabCreationHandler;_collabCreationEntry=null;collabEntryErrors=[];};
 const handler={create(kind,input,current){calls.push({kind,input,current});return 'accepted';}};
 reset();C.collabCreationHandler=handler;
 const items=[{url:'https://original.invalid',title:'Original',extension:{secret:true}},{url:''}];
 check(window.openCollabWithCollection('Collection',items)==='accepted','loaded path retains immediate return');
 check(calls[0].input.items.length===1&&!('extension' in calls[0].input.items[0]),'existing presentation projection excludes membership extensions');
 check(items.length===2&&items[0].extension.secret,'stored membership input remains unchanged');
 let row=true;window.openCollabFromChat('<p>Original</p>','Discussion',()=>row);row=false;
 check(!calls[1].current(),'loaded path retains caller guard after handoff');
 reset();calls=[];C.startup={ensureGroups:async(groups,current)=>{loads++;check(groups.join()==='collab-core'&&current(),'shared loader uses original live guard');C.collabCreationHandler=handler;return true;}};
 const input=[{url:'https://before.invalid',title:'Before'}],job=window.openCollabWithCollection('Before',input);input[0].url='https://changed.invalid';input.push({url:'https://later.invalid'});await job;
 check(loads===1&&calls[0].input.name==='Before'&&calls[0].input.items.length===1&&calls[0].input.items[0].url==='https://before.invalid','collection seed captured before loading');
 currentEditor='collab';C.state.editorSwitching.id++;check(calls[0].current(),'handoff permits intentional editor selection');
 for(const [label,mutate]of [
  ['editor',()=>{currentEditor='other';}],['account',()=>{currentEditorAccount='other';}],
  ['switch',()=>{C.state.editorSwitching.id++;}],['session',()=>{C.state.authEpoch++;}],
  ['registry',()=>{C.accounts.push({key:'new'});}],['handler',()=>{editorHandlers.text={};}],
  ['application',()=>{window.CList={...C};}],
 ]){
  reset();calls=[];C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.collabCreationHandler=handler;resolve(true);};})};
  const old=window.openCollabFromChat('<p>Old</p>','Old');await entryFlush();mutate();release();
  check(await old===false&&calls.length===0,'waiting '+label+' replacement prevents creation');
 }
 reset();calls=[];row=true;C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.collabCreationHandler=handler;resolve(true);};})};
 const oldRow=window.openCollabFromChat('<p>Transcript</p>','Original',()=>row);await entryFlush();row=false;release();
 check(await oldRow===false&&calls.length===0,'expired discussion/panel caller cannot create after loading');
 reset();calls=[];C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.collabCreationHandler=handler;resolve(true);};})};
 const first=window.openCollabFromChat('<p>Same</p>','Same'),duplicate=window.openCollabFromChat('<p>Same</p>','Same');
 check(first===duplicate,'duplicate waiting creation shares promise');await entryFlush();release();await first;
 check(calls.length===1&&calls[0].input.html==='<p>Same</p>'&&calls[0].input.name==='Same','one captured transcript dispatched');
 reset();calls=[];let finish;C.startup={ensureGroups:()=>new Promise(resolve=>{finish=resolve;})};
 const old=window.openCollabFromChat('<p>Old</p>','Old');await entryFlush();C.collabCreationHandler=handler;window.openCollabWithCollection('New',[]);finish(true);
 check(await old===false&&calls.length===1&&calls[0].kind==='collection','new creation supersedes waiting older seed');
 reset();calls=[];let attempts=0;C.startup={ensureGroups:async()=>{if(++attempts===1)throw Error('synthetic download failure');C.collabCreationHandler=handler;return true;}};
 check(await window.openCollabFromChat('x','Retry')===false&&collabEntryErrors.length===1,'loading failure produces visible feedback');
 check(await window.openCollabFromChat('x','Retry')==='accepted'&&attempts===2&&calls.length===1,'explicit retry dispatches once');
 reset();calls=[];C.startup={ensureGroups:async()=>false};
 check(await window.openCollabFromChat('x','Cancelled')===false&&!calls.length&&!collabEntryErrors.length,'obsolete loading result prevents dispatch without error');
 reset();C.startup={ensureGroups:async()=>true};
 check(await window.openCollabFromChat('x','Missing')===false&&collabEntryErrors.length===1,'missing registration produces visible feedback');
 reset();C.collabCreationHandler={create:()=>false};
 check(window.openCollabFromChat('x','Rejected')===false,'loaded false result preserved');
 C.collabCreationHandler=handler;calls=[];window.openCollabFromChat(null,'Empty');
 check(calls[0].input.html===''&&calls[0].input.name==='Empty','empty context retains existing no-seed representation');
 check(!JSON.stringify(C.state).includes('synthetic-token')&&!JSON.stringify(C.state).includes('Transcript'),'private body and session stay outside presentation state');
}

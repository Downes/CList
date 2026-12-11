// Actual normalizer/common entry; synthetic loading, opening, sessions and links.
var currentEditor='text',currentEditorAccount='account-one',editorHandlers={text:{}};
var collabEntryErrors=[],collabEntrySession={token:'synthetic-token',server:'https://store.invalid'};
window.CList={state:{authEpoch:1,editorSwitching:{id:1}},accounts:[]};
function readerSession(){return {...collabEntrySession};}
function showErrorModal(message){collabEntryErrors.push(message);}
async function entryFlush(){for(let i=0;i<8;i++)await Promise.resolve();}
async function runCollabEntryChecks(check){
 const C=window.CList;let calls=[],loads=0,release;
 const reset=()=>{window.CList=C;currentEditor='text';currentEditorAccount='account-one';editorHandlers={text:{}};C.state={authEpoch:1,editorSwitching:{id:1}};C.accounts=[];delete C.collabOpeningHandler;_collabOpeningEntry=null;collabEntryErrors=[];};
 const handler={open(kind,input,current){calls.push({kind,input,current});return Promise.resolve(true);}};
 reset();C.collabOpeningHandler=handler;
 check(await window.openCollabUrl('https://host.invalid/doc/ns/name/read'),'loaded URL opens through registered implementation');
 check(calls[0].kind==='url'&&calls[0].input.endsWith('/read'),'URL and mode retained');
 let valid=true;await window.openCollabInvite({docId:'ns/name',title:'original',extension:{secret:true}},()=>valid);
 check(calls[1].input.title==='original'&&!('extension' in calls[1].input),'invite fields normalized without extensions');
 valid=false;check(!calls[1].current(),'caller guard retained after loaded handoff');
 reset();calls=[];C.startup={ensureGroups:async(groups,current)=>{loads++;check(groups.join()==='collab-core'&&current(),'shared core readiness receives live guard');C.collabOpeningHandler=handler;return true;}};
 const invite={docId:'original',title:'original'};const job=window.openCollabInvite(invite);invite.docId='changed';invite.title='changed';await job;
 check(loads===1&&calls[0].input.docId==='original'&&calls[0].input.title==='original','input captured before loading');
 currentEditor='collab';C.state.editorSwitching.id++;
 check(calls[0].current(),'handoff permits intentional editor selection');
 for(const [label,mutate]of [
  ['editor',()=>{currentEditor='other';}],['account',()=>{currentEditorAccount='other';}],
  ['switch',()=>{C.state.editorSwitching.id++;}],['session',()=>{C.state.authEpoch++;}],
  ['registry',()=>{C.accounts.push({key:'new'});}],['handler',()=>{editorHandlers.text={};}],
  ['application',()=>{window.CList={...C};}],
 ]){
  reset();calls=[];C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.collabOpeningHandler=handler;resolve(true);};})};
  const old=window.openCollabInvite({docId:'old'});await entryFlush();mutate();release();
  check(await old===false&&calls.length===0,'waiting '+label+' replacement blocks dispatch');
 }
 reset();calls=[];let row=true;C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.collabOpeningHandler=handler;resolve(true);};})};
 const oldRow=window.openCollabInvite({docId:'row'},()=>row);await entryFlush();row=false;release();
 check(await oldRow===false&&calls.length===0,'expired caller row blocks pending invite');
 reset();calls=[];C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.collabOpeningHandler=handler;resolve(true);};})};
 const one=window.openCollabInvite({docId:'one'}),duplicate=window.openCollabInvite({docId:'one'});
 check(one===duplicate,'duplicate waiting intent coalesces');await entryFlush();release();await one;
 check(calls.length===1,'coalesced readiness opens once');
 reset();calls=[];let firstRelease;C.startup={ensureGroups:()=>new Promise(resolve=>{firstRelease=resolve;})};
 const superseded=window.openCollabInvite({docId:'old'});await entryFlush();C.collabOpeningHandler=handler;await window.openCollabInvite({docId:'new'});firstRelease(true);
 check(await superseded===false&&calls.length===1&&calls[0].input.docId==='new','new loaded intent supersedes waiting intent');
 reset();calls=[];let attempts=0;C.startup={ensureGroups:async()=>{if(++attempts===1)throw Error('synthetic download error');C.collabOpeningHandler=handler;return true;}};
 check(await window.openCollabInvite({docId:'retry'})===false&&collabEntryErrors.length===1,'failed readiness has visible feedback');
 check(await window.openCollabInvite({docId:'retry'})&&attempts===2&&calls.length===1,'explicit retry opens once');
 reset();loads=0;C.startup={ensureGroups:async()=>{loads++;return true;}};
 check(await window.openCollabUrl('https://user:secret@host.invalid/doc/name')===false&&loads===0&&collabEntryErrors.length===1,'invalid link rejected before loading');
 check(await window.openCollabInvite({docId:'x',mode:'admin'})===false&&loads===0,'invalid invite rejected before loading');
 check(await window.openCollabInvite({docId:'missing'})===false&&collabEntryErrors.length===3,'missing registration has visible feedback');
 reset();calls=[];C.collabOpeningHandler=handler;
 const link=document.createElement('a');link.href='https://host.invalid/doc/ns/name/edit';document.body.appendChild(link);
 let prevented=0;await handleCollabLinkClick({target:link,preventDefault(){prevented++;}});
 check(prevented===1&&calls.length===1,'delegated document link dispatches exactly once');
 link.remove();check(!calls[0].current(),'detached original link expires caller guard');
 const ordinary=document.createElement('a');ordinary.href='https://host.invalid/ordinary';document.body.appendChild(ordinary);
 await handleCollabLinkClick({target:ordinary,preventDefault(){prevented++;}});
 check(prevented===1&&calls.length===1,'ordinary links retain normal navigation');ordinary.remove();
 check(!JSON.stringify(C.state).includes('synthetic-token'),'private session stays outside presentation state');
}

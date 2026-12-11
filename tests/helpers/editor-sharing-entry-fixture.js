// Synthetic resources, readiness and dispatch; no service or panel actions.
async function runEditorSharingEntryChecks(check) {
 const C=window.CList, button=document.getElementById('editor-share-button');
 let loads=0, calls=[], errors=[], release;
 const reset=()=>{currentEditor='etherpad';currentEditorAccount='account-one';sharingValid=true;sharingDoc='namespace/document';C.state={authEpoch:1,editorSwitching:{id:1}};delete C.editorSharingHandler;};
 const handler=(target,guards)=>{calls.push({target,guards});return 'accepted';};
 reset();
 C.startup={ensureGroups:async()=>{loads++;C.editorSharingHandler=handler;return true;}};
 refreshEditorShareButton();notifyEditorSharingChanged();await Promise.resolve();
 check(!button.hidden&&loads===0,'capability visibility does not request implementation');
 currentEditor='text';refreshEditorShareButton();check(button.hidden&&loads===0,'plain editor remains hidden without loading');
 currentEditor='etherpad';
 const resource=editorHandlers.etherpad.getSharing();
 C.editorSharingHandler=handler;
 check(openEditorSharing(resource)==='accepted'&&loads===0,'loaded implementation retains immediate return');
 check(calls[0].target.editorType==='etherpad'&&calls[0].target.token==='synthetic-private-token','original editor and session captured privately');
 delete C.editorSharingHandler;calls=[];
 const pending=openEditorSharing(resource);resource.links.edit='https://changed.invalid/';await pending;
 check(loads===1&&calls.length===1,'missing implementation loads through shared readiness');
 check(calls[0].target.links.edit==='https://pad.invalid/p/one','public link snapshot is not recaptured after wait');
 check(calls[0].guards.current(),'original resource remains owned after handoff');
 currentEditor='text';check(!calls[0].guards.current(),'old panel guard expires on editor switch');
 for(const [label,mutate] of [
  ['editor',()=>{currentEditor='text';}],
  ['account',()=>{currentEditorAccount='other';}],
  ['switch',()=>{C.state.editorSwitching.id++;}],
  ['session',()=>{C.state.authEpoch++;}],
  ['resource',()=>{sharingDoc='replacement';}],
  ['handler',()=>{editorHandlers.etherpad={...editorHandlers.etherpad};}],
  ['application',()=>{window.CList={...C};}],
 ]) {
  window.CList=C;reset();calls=[];let group;
  C.startup={ensureGroups:(groups,current)=>{group=groups;return new Promise(resolve=>{release=()=>{C.editorSharingHandler=handler;resolve(true);};});}};
  const job=openEditorSharing(editorHandlers.etherpad.getSharing());await Promise.resolve();
  mutate();release();const result=await job;
  check(result===false&&calls.length===0&&group[0]==='editor-sharing','waiting '+label+' replacement prevents dispatch');
 }
 window.CList=C;reset();calls=[];let attempts=0;
 C.startup={ensureGroups:async()=>{if(++attempts===1)throw Error('synthetic download failure');C.editorSharingHandler=handler;return true;}};
 try{await openEditorSharing(editorHandlers.etherpad.getSharing());}catch(error){errors.push(error.message);}
 check(errors[0]==='synthetic download failure'&&calls.length===0,'readiness rejection propagates without dispatch');
 check(await openEditorSharing(editorHandlers.etherpad.getSharing())==='accepted'&&attempts===2,'explicit retry remains available');
 reset();C.startup={ensureGroups:async()=>true};let missing=false;
 try{await openEditorSharing(editorHandlers.etherpad.getSharing());}catch(error){missing=error.message.includes('could not be prepared');}
 check(missing,'missing registration reports an error');
 reset();let invalid=false;
 try{openEditorSharing({...editorHandlers.etherpad.getSharing(),links:{edit:'https://user:secret@pad.invalid/'}});}catch(error){invalid=true;}
 check(invalid,'unsafe public URLs rejected before readiness');
 check(!JSON.stringify(C.state).includes('synthetic-private-token')&&sharingRequests.length===0&&sharingPosts.length===0,'no credentials in state or external effects');
}

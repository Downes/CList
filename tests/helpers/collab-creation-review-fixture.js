// Real review helper/view; synthetic editor resource and Save handoff.
async function runCollabCreationReviewChecks(check) {
 let empty=false,valid=true,changed,saves=0,released=0;
 const target={editor:{get isEmpty(){return empty;},on(name,fn){changed=fn;},off(name,fn){if(changed===fn){changed=null;released++;}}}};
 const deps={capture:()=>target,current:captured=>captured===target&&valid,save:async()=>{saves++;}};
 const root=document.createElement('div');root.id='collabDiv';document.body.appendChild(root);
 const view=createCollabCreationView(()=>{});
 const button=label=>[...document.getElementById('generic-modal').querySelectorAll('button')].find(node=>node.textContent===label);
 const flush=async()=>{for(let i=0;i<6;i++)await Promise.resolve();};
 empty=true;check(await reviewCollabCreation(deps,view),'empty document proceeds without a choice');
 check(!document.getElementById('generic-modal')&&saves===0,'empty path has no modal or save');empty=false;
 let job=reviewCollabCreation(deps,view);await flush();
 check([...document.getElementById('generic-modal').querySelectorAll('button')].map(node=>node.textContent).join()==='Start,Save,Cancel','exact Start Save Cancel choices');
 check(saves===0&&!!changed,'review waits without saving or replacing content');
 const oldStart=button('Start').onclick;button('Cancel').onclick();
 check(await job===false&&saves===0&&!document.getElementById('generic-modal'),'Cancel keeps current document');
 check(changed===null&&released===1,'Cancel releases resource listener');
 oldStart();check(saves===0&&!document.getElementById('generic-modal'),'retired button cannot run another action');
 job=reviewCollabCreation(deps,view);await flush();button('Start').onclick();
 check(await job===true&&saves===0,'Start explicitly permits new document without saving');
 check(changed===null&&!document.getElementById('generic-modal'),'Start closes review and releases listener');
 job=reviewCollabCreation(deps,view);await flush();button('Save').onclick();
 check(await job===false&&saves===1,'Save hands off once and stops document start');
 check(!document.getElementById('generic-modal')&&changed===null,'Save closes review and releases listener');
 job=reviewCollabCreation(deps,view);await flush();valid=false;button('Start').onclick();
 check(await job===false&&saves===1,'replaced resource or expired caller rejects old Start');valid=true;
 job=reviewCollabCreation(deps,view);await flush();changed();button('Start').onclick();
 check(await job===false&&saves===1,'new content while reviewing rejects old Start');
 job=reviewCollabCreation(deps,view);await flush();valid=false;button('Save').onclick();
 check(await job===false&&saves===1,'expired Save cannot open controls for another document');valid=true;
 const fail={...deps,save:async()=>{throw Error('synthetic Save failure');}};
 job=reviewCollabCreation(fail,view);await flush();button('Save').onclick();let error;try{await job;}catch(value){error=value;}
 check(error?.message==='synthetic Save failure'&&changed===null,'Save failure propagates and releases listener');
 valid=false;check(await reviewCollabCreation(deps,view)===false&&!document.getElementById('generic-modal'),'expired caller has no modal effects');valid=true;
 job=reviewCollabCreation(deps,view);await flush();const modal=document.getElementById('generic-modal');
 if(typeof KeyboardEvent==='function')modal.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
 else modal.listeners.keydown({key:'Escape',preventDefault(){}});
 check(await job===false&&changed===null&&!document.getElementById('generic-modal'),'Escape cancels and releases review');
 const messages=[];globalThis.showStatusMessage=message=>messages.push(message);
 let complete,settled=false;
 const saving={...deps,save:()=>new Promise(resolve=>{complete=resolve;})};
 job=reviewCollabCreation(saving,view).then(value=>{settled=true;return value;});await flush();button('Save').onclick();await flush();
 check(!settled&&messages.length===0,'opening Save controls does not resume or report success');
 complete({status:'saved'});
 check(await job===true&&messages[0].includes('Document saved. Creating the new document'),'confirmed save resumes with requested message');
 job=reviewCollabCreation({...deps,save:async()=>({status:'downloaded'})},view);await flush();button('Save').onclick();
 check(await job===true&&messages[1].startsWith('Download started.'),'download handoff resumes with accurate message');
 job=reviewCollabCreation({...deps,save:async()=>null},view);await flush();button('Save').onclick();
 check(await job===false&&messages.length===2,'cancelled save does not resume');
 job=reviewCollabCreation(saving,view);await flush();button('Save').onclick();await flush();valid=false;complete({status:'saved'});
 check(await job===false&&messages.length===2,'expired document during Save cannot resume');valid=true;
 job=reviewCollabCreation({...deps,save:async()=>({status:'saved',metadataError:'metadata failed'})},view);await flush();button('Save').onclick();
 check(await job===false&&messages.length===2,'incomplete metadata review does not automatically resume');
 check(changed===null&&!document.getElementById('generic-modal'),'Save continuation releases original review controls');

 const notice=document.getElementById('collab-creation-notice');
 check(notice?.getAttribute('role')==='status'&&notice.textContent.includes('Download started.'),'save confirmation remains visible in document area');
 view.created();check(notice.textContent.includes('New document created.'),'accepted connection updates persistent confirmation');
 notice.querySelector('button').onclick();check(!document.getElementById('collab-creation-notice'),'persistent notice can be dismissed');root.remove();

}

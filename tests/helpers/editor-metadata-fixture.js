// Real catalogue, picker, queued switching and file representation rules.
// Delivery, mounts, sessions and views are mocked; production scripts remain eager.
const editorMetadataCases=[
 ['metadata is independent immutable discovery without handlers or private extensions',async check=>{
   const catalogue=createEditorFeatureCatalog();
   const entry=catalogue.register({key:'local',group:'group',label:'Local',icon:'edit',contentTypes:['text/plain'],requiresRegistration:false,token:'private',initialize(){throw Error('Must not run');}});
   check(Object.isFrozen(entry)&&Object.isFrozen(entry.contentTypes),'Metadata and types immutable');
   check(!('token'in entry)&&!('initialize'in entry),'Only discovery fields retained');
   const listed=catalogue.list();listed.length=0;check(catalogue.list().length===1&&catalogue.get('unknown')===null,'Detached listing and explicit unknown');
   let duplicate=false,invalid=false;try{catalogue.register(entry);}catch{duplicate=true;}try{catalogue.register({...entry,key:'invalid',contentTypes:[null]});}catch{invalid=true;}
   check(duplicate&&invalid,'Duplicate and invalid metadata rejected');
 }],
 ['loaded handlers remain authoritative and legacy/service entries retain their rules',async check=>{
   const f=editorReadinessFixture();globalThis.isRegistered=()=>false;
   f.handler('slides',{label:'Custom Slides',icon:'custom',contentTypes:['custom/type']});
   f.handler('hidden',{visible:()=>false});f.handler('account',{requiresAccount:true,isActive:()=>true});
   const choices=editorFeatureCandidates(editorHandlers,false),slides=choices.find(entry=>entry.key==='slides');
   check(slides.label==='Custom Slides'&&slides.contentTypes[0]==='custom/type','Live metadata takes precedence');
   check(choices[0].key==='texteditor'&&choices[1].key==='slides','Loaded order preserved');
   check(!choices.some(entry=>entry.key==='hidden')&&choices.some(entry=>entry.key==='account'),'Legacy visibility and active account editor retained');
   check(!editorFeatureCandidates(editorHandlers,false,true).some(entry=>entry.key==='account'),'File choices exclude account-required editors');
   check(!choices.some(entry=>['collab','latex'].includes(entry.key)),'Unloaded registered-only editors remain hidden to guests');
   check(!editorHandlers['annotate-edit']&&choices.some(entry=>entry.key==='annotate-edit'),'Discovery does not create fake handlers');
 }],
 ['picker discovers unloaded Slides and selection uses original queued target/content',async check=>{
   const f=editorReadinessFixture(),gate=editorReadyGate(),loads=[];globalThis.isRegistered=()=>false;
   f.C.startup={ensureGroups:async(groups,current)=>{loads.push(groups);if(groups?.[0]==='slides'){await gate.promise;f.handler('slides');}return current();}};
   await populateEditorList();const options=f.events.find(event=>event.kind==='choices').options;
   check(options.some(option=>option.label==='Slides')&&!editorHandlers.slides,'Picker retains unloaded Slides');
   const content={type:'text/plain',value:'Original'};const pending=switchToEditor('slides',content);content.value='Newer';await editorReadyFlush();
   check(!f.events.includes('prepare')&&f.bodies.texteditor==='Source draft','Source undisturbed while implementation waits');
   gate.resolve(true);check(await pending===true&&f.bodies.slides==='Original','Real mounted handler receives captured content');
   check(loads.filter(groups=>groups?.[0]==='slides').length===1,'Explicit implementation group requested once');
 }],
 ['expired implementation wait cannot mount or replace source content',async check=>{
   const f=editorReadinessFixture(),gate=editorReadyGate();globalThis.isRegistered=()=>false;
   f.C.startup={ensureGroups:async(groups,current)=>{if(groups?.[0]==='slides')await gate.promise;return current();}};
   const pending=switchToEditor('slides',{type:'text/plain',value:'Old'});await editorReadyFlush();f.setToken('replacement');gate.resolve(true);
   check(await pending===false&&!f.events.includes('prepare'),'Expired wait cannot start mounting');
   check(f.bodies.texteditor==='Source draft'&&pendingContent===null,'Original draft and queued content preserved');
 }],
 ['file representations recognise unloaded native Slides without claiming arbitrary types',async check=>{
   const f=editorReadinessFixture();globalThis.isRegistered=()=>false;
   const capabilities=editorLoadCapabilities(),type='application/vnd.clist.slides+json',content={type,value:'native data'};
   const choices=editorLoadRepresentations(content,null,capabilities);
   check(choices.slides?.value==='native data'&&!editorHandlers.slides,'Native representation retained without runtime');
   check(capabilities.find(entry=>entry.key==='event').contentTypes.length===0,'Dedicated event loader is not invented as a generic text representation');
   check(Object.keys(editorLoadRepresentations({type:'unknown/type',value:'x'},null,capabilities)).length===0,'Unsupported representation stays unsupported');
   check(editorFeatureCandidates({},true).some(entry=>entry.key==='latex'),'Registration permits unloaded LaTeX discovery');
   const gate=editorReadyGate();f.C.startup={ensureGroups:async()=>gate.promise};
   const operation=_editorLoadOperation={id:1,content,page:null};f.C.state.editorLoading={id:1,phase:'choosing'};
   const pending=selectEditorRepresentation(operation,'slides');await editorReadyFlush();f.C.state.editorLoading.id=2;gate.resolve(true);await pending;
   check(!operation.handler&&f.bodies.texteditor==='Source draft','Expired file choice cannot adopt a handler or change source');
 }],
];

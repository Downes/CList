// Real startup/loader/editor/file routing; delivery, mounts, storage and views mocked.
const slidesDemandScripts=[
    'js/editors/slides/slides_layout_workflow.js',
    'js/editors/slides/slides_layout.js',
    'js/editors/slides/slides_layout_view.js',
    'js/editors/slides/slides_io_workflow.js',
    'js/editors/slides/slides_io.js',
    'js/editors/slides/slides_io_view.js',
    'js/editors/slides/slides.js'
];
function slidesDemandDefinitions(){return[
 {id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
 {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
 {id:'runtime',requires:['storage'],scripts:['runtime.js']},
 {id:'slides',onDemand:true,requires:['runtime'],scripts:slidesDemandScripts},
];}
function slidesDemandEditorFixture(){
 const f=editorReadinessFixture(),calls=[],behavior={};
 f.C.ui.editorLoad={error:error=>f.errors.push(error.message),finished(){},removeModal(){}};
 globalThis.removeHtml=value=>String(value).replace(/<[^>]*>/g,'');
 const loader=createFeatureLoader(slidesDemandDefinitions(),{loadScript:async url=>{
   calls.push(url);if(behavior.script)await behavior.script(url);
   if(url==='js/editors/slides/slides.js'){const handler=f.handler('slides',{label:'Slides',icon:'slideshow',contentTypes:window.CList.editorFeatures.get('slides').contentTypes});delete handler.setContent;}
 }});
 f.C.startup={ensureGroups:async(ids,current=()=>true)=>{if(!current())return false;await(ids===null?loader.loadAccountTypes([]):loader.loadGroups(ids));return current();}};
 return{...f,calls,behavior,loader};
}
const slidesDemandCases=[
 ['normal guest and signed-in startup omit all seven Slides scripts',async check=>{
   for(const guest of [true,false]){
     const f=foundationFixture({guest,groups:slidesDemandDefinitions()});check(await f.start(),'Startup completes');
     await f.startup.ensureGroups();await f.startup.ensureAccountTypes(null);
     check(!f.calls.some(call=>slidesDemandScripts.some(url=>call==='script:'+url)),'Ordinary readiness does not load Slides');
     await f.startup.ensureGroups(['slides']);await f.startup.ensureGroups(['slides']);
     check(slidesDemandScripts.every(url=>f.calls.filter(call=>call==='script:'+url).length===1),'Explicit selection loads each script once');
   }
 }],
 ['metadata picker opens unloaded Slides through shared readiness and transfers text',async check=>{
   const f=slidesDemandEditorFixture();await populateEditorList();
   const option=f.events.find(event=>event.kind==='choices').options.find(choice=>choice.label==='Slides');
   check(!!option&&!editorHandlers.slides,'Unloaded Slides remains discoverable');await option.select();
   const transfer=f.events.find(event=>event.kind==='transfer');
   check(!!transfer&&!transfer.actions.overwrite&&!!transfer.actions.insert&&f.bodies.texteditor==='Source draft'&&currentEditor==='texteditor','Implementation preparation preserves source before transfer choice');
   await transfer.actions.insert();
   check(currentEditor==='slides'&&f.calls.filter(url=>slidesDemandScripts.includes(url)).length===7,'Picker loads all seven before mounting');
   check(f.bodies.slides==='Source draft','Original source transfers after explicit insert choice');
   await switchToEditor('texteditor');await switchToEditor('slides',{type:'text/plain',value:'Transferred'});
   check(f.bodies.slides.endsWith('Transferred')&&f.calls.filter(url=>url==='js/editors/slides/slides.js').length===1,'Return and transfer do not reload implementation');
 }],
 ['native snapshot and layout files load with original metadata while Slides is initially absent',async check=>{
   for(const format of ['clist-slides-yjs-v1','clist-slide-layout-v1']){
     const f=slidesDemandEditorFixture(),data={format,update:'encoded',id:'layout',label:'Layout'},value=JSON.stringify(data);
     const page={title:'Original title',references:[{url:'https://source.invalid',extension:{keep:true}}]};
     check(!editorHandlers.slides,'File starts with unloaded Slides');
     await loadSavedPage({type:'application/json',value},page);
     check(currentEditor==='slides'&&f.bodies.slides===value&&f.errors.length===0,'Native file reaches mounted Slides');
     check(currentLoadedPage.title==='Original title'&&f.refs()[0].extension.keep,'File metadata and reference extensions preserved');
   }
 }],
 ['expired file preparation cannot replace the current editor or draft',async check=>{
   const f=slidesDemandEditorFixture(),gate=editorReadyGate();f.behavior.script=async url=>{if(url===slidesDemandScripts[0])await gate.promise;};
   const pending=loadSavedPage({type:'application/json',value:JSON.stringify({format:'clist-slides-yjs-v1',update:'encoded'})},{title:'Old'});
   await editorReadyFlush();f.C.state.editorLoading.id++;gate.resolve();await pending;
   check(currentEditor==='texteditor'&&f.bodies.texteditor==='Source draft','Expired file cannot disturb source');
   check(!f.events.includes('prepare')&&f.errors.length===0,'No stale mount or feedback');
 }],
 ['closing the picker during implementation preparation expires its transfer prompt',async check=>{
   const f=slidesDemandEditorFixture(),gate=editorReadyGate();f.behavior.script=async url=>{if(url===slidesDemandScripts[0])await gate.promise;};
   await populateEditorList();const option=f.events.find(event=>event.kind==='choices').options.find(choice=>choice.label==='Slides');
   const pending=option.select();await editorReadyFlush();closeEditorSwitchOverlay();gate.resolve();await pending;
   check(!f.events.some(event=>event.kind==='transfer')&&!f.events.includes('prepare'),'Retired picker cannot open transfer or mount');
   check(currentEditor==='texteditor'&&f.bodies.texteditor==='Source draft','Closing picker preserves original source');
 }],
 ['failed implementation download is visible and explicit reopening retries safely',async check=>{
   const f=slidesDemandEditorFixture();let fail=true;f.behavior.script=async url=>{if(url==='js/editors/slides/slides_io.js'&&fail)throw Error('Slides download failed');};
   check(await switchToEditor('slides')===false&&f.errors.includes('Slides download failed'),'Failure reaches editor feedback');
   check(currentEditor==='texteditor'&&f.bodies.texteditor==='Source draft','Failed load preserves source');
   await f.C.startup.ensureGroups(null);check(f.calls.filter(url=>url==='js/editors/slides/slides_io.js').length===1,'Common readiness does not retry Slides');
   fail=false;check(await switchToEditor('slides')===true,'Explicit reopening succeeds');
   check(f.calls.filter(url=>url===slidesDemandScripts[0]).length===1&&f.calls.filter(url=>url==='js/editors/slides/slides_io.js').length===2,'Only failed download retried');
 }],
];

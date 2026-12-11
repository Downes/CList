// Real startup/metadata/loader/editor/file routing; delivery, resources and views mocked.
const latexDemandScripts=[
    'js/editors/latex/latex_connection_preparation.js',
    'js/editors/latex/latex_resource.js',
    'js/editors/latex/latex_resource_view.js',
    'js/editors/latex/latex_controls_workflow.js',
    'js/editors/latex/latex_content.js',
    'js/editors/latex/latex_controls.js',
    'js/editors/latex/latex_controls_view.js',
    'js/editors/latex/latex.js'
];
function latexDemandDefinitions(){return[
 {id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
 {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
 {id:'runtime',requires:['storage'],scripts:['runtime.js']},
 {id:'collab-core',requires:['runtime'],scripts:['collab-shared.js']},
 {id:'latex',onDemand:true,requires:['collab-core'],scripts:latexDemandScripts},
 {id:'slides',onDemand:true,requires:['runtime'],scripts:['unused-slides.js']},
];}
function latexDemandEditorFixture(registered=true){
 const f=editorReadinessFixture(),calls=[],behavior={};let remote=[{url:'https://remote.invalid'}];
 globalThis.isRegistered=()=>registered;
 f.C.ui.editorLoad={error:error=>f.errors.push(error.message),finished(){},removeModal(){}};
 globalThis.removeHtml=value=>String(value).replace(/<[^>]*>/g,'');
 const loader=createFeatureLoader(latexDemandDefinitions(),{loadScript:async url=>{
   calls.push(url);if(behavior.script)await behavior.script(url);
   if(url==='js/editors/latex/latex.js'){
     const handler=f.handler('latex',{label:'LaTeX',icon:'functions',contentTypes:['text/plain'],visible:()=>registered,
       getDocId:()=> 'captured-document',resyncReferences:()=>{f.events.push('resync');setReferences(remote);}});
     delete handler.setContent;
   }
 }});
 f.C.startup={ensureGroups:async(ids,current=()=>true)=>{if(!current())return false;await(ids===null?loader.loadAccountTypes([]):loader.loadGroups(ids));return current();}};
 return{...f,calls,behavior,loader,remote:value=>{remote=value;}};
}
const latexDemandCases=[
 ['guest and signed-in startup omit LaTeX while keeping shared Collab ready',async check=>{
   for(const guest of [true,false]){
     const f=foundationFixture({guest,groups:latexDemandDefinitions()});check(await f.start(),'Startup completes');await f.startup.ensureGroups();
     check(!f.calls.some(call=>latexDemandScripts.some(url=>call==='script:'+url))&&f.calls.includes('script:collab-shared.js'),'LaTeX omitted and common Collab retained');
     await f.startup.ensureGroups(['latex']);await f.startup.ensureGroups(['latex']);
     check(latexDemandScripts.every(url=>f.calls.filter(call=>call==='script:'+url).length===1)&&!f.calls.includes('script:unused-slides.js'),'Only requested implementation loads once');
   }
 }],
 ['registration visibility applies before downloading the unloaded editor',async check=>{
   const f=latexDemandEditorFixture(false);await populateEditorList();
   check(!f.events.find(event=>event.kind==='choices').options.some(option=>option.label==='LaTeX'),'Guest picker preserves existing registration rule');
   check(!editorLoadCapabilities().some(entry=>entry.key==='latex'),'Guest file choices exclude registered-only editor');
   check(await switchToEditor('latex')===false&&!f.calls.some(url=>latexDemandScripts.includes(url)),'Direct unavailable selection cannot download LaTeX');
 }],
 ['first picker selection prepares LaTeX then transfers captured text and resyncs references',async check=>{
   const f=latexDemandEditorFixture();await populateEditorList();const option=f.events.find(event=>event.kind==='choices').options.find(choice=>choice.label==='LaTeX');
   check(!!option&&!editorHandlers.latex,'Registered user discovers unloaded LaTeX');await option.select();
   const transfer=f.events.find(event=>event.kind==='transfer');check(!!transfer&&!transfer.actions.overwrite&&!!transfer.actions.insert&&currentEditor==='texteditor','Actual supported transfer choices appear before mount');
   await transfer.actions.insert();check(currentEditor==='latex'&&f.bodies.latex==='Source draft','Original text transferred after preparation');
   await switchToEditor('texteditor');f.remote([{url:'https://newer-remote.invalid',extension:{keep:true}}]);await switchToEditor('latex');
   check(f.events.includes('resync')&&f.refs()[0].url==='https://newer-remote.invalid','Live handler resync replaces stale parked reference snapshot');
   check(f.calls.filter(url=>url==='js/editors/latex/latex.js').length===1&&!f.calls.includes('unused-slides.js'),'Returning does not reload LaTeX or load Slides');
 }],
 ['text file choice prepares the absent implementation and preserves literal source metadata',async check=>{
   const f=latexDemandEditorFixture(),value='\\documentclass{article}\n\\begin{document}A < B\\end{document}';
   await loadSavedPage({type:'text/plain',value,recognized:true,chosenEditor:'latex'},{title:'Paper.tex',references:[{url:'https://citation.invalid',extension:{keep:true}}]});
   check(currentEditor==='latex'&&f.bodies.latex===value&&f.errors.length===0,'Literal TeX source reaches prepared editor');
   check(currentLoadedPage.title==='Paper.tex'&&f.refs()[0].extension.keep,'Title/reference extensions preserved');
 }],
 ['expired first-open preparation leaves the original draft untouched',async check=>{
   const f=latexDemandEditorFixture(),gate=editorReadyGate();f.behavior.script=async url=>{if(url===latexDemandScripts[0])await gate.promise;};
   const pending=switchToEditor('latex',{type:'text/plain',value:'Old'});await editorReadyFlush();f.setToken('replacement');gate.resolve();
   check(await pending===false&&currentEditor==='texteditor','Expired requester cannot mount LaTeX');
   check(f.bodies.texteditor==='Source draft'&&!f.events.includes('prepare')&&pendingContent===null,'Source draft and pending transfer remain safe');
 }],
 ['visible download failure retries only the failed script on explicit reopen',async check=>{
   const f=latexDemandEditorFixture();let fail=true;f.behavior.script=async url=>{if(url==='js/editors/latex/latex.js'&&fail)throw Error('LaTeX download failed');};
   check(await switchToEditor('latex')===false&&f.errors.includes('LaTeX download failed'),'Download failure reaches editor feedback');
   check(currentEditor==='texteditor'&&f.bodies.texteditor==='Source draft','Failure preserves source');
   await f.C.startup.ensureGroups(null);check(f.calls.filter(url=>url==='js/editors/latex/latex.js').length===1,'Common readiness does not repeat demand download');
   fail=false;check(await switchToEditor('latex')===true,'Explicit reopen succeeds');
   check(f.calls.filter(url=>url===latexDemandScripts[0]).length===1&&f.calls.filter(url=>url==='js/editors/latex/latex.js').length===2,'Completed dependencies are not replayed');
 }],
];

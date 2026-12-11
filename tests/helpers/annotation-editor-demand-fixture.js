// Real quote/navigation/editor/file/startup paths; delivery, body mounts and views mocked.
const _annotationDemandReferences={get:getReferences,set:setReferences};
const annotationEditorDemandScripts=[
    'js/editors/annotation/annotate_draft_state.js',
    'js/editors/annotation/annotate_draft_view.js',
    'js/editors/annotation/annotate_draft.js',
    'js/editors/annotation/annotate_body_view.js',
    'js/editors/annotation/annotate_body.js',
    'js/editors/annotation/annotate_send_view.js',
    'js/editors/annotation/annotate_send.js',
    'js/editors/annotation/annotate-editor.js'
];
function annotationEditorDemandDefinitions(){return[
 {id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
 {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
 {id:'runtime',requires:['storage'],scripts:['runtime.js']},
 {id:'annotation-context',requires:['runtime'],scripts:['quote-shared.js']},
 {id:'html-editor',requires:['runtime'],scripts:['html-shared.js']},
 {id:'annotation-editor',onDemand:true,requires:['annotation-context','html-editor'],scripts:annotationEditorDemandScripts},
 {id:'navigation',requires:['annotation-context'],scripts:['navigation.js']},
];}
function annotationEditorDemandFixture(){
 const f=editorReadinessFixture(),calls=[],inserted=[],loaded=[],behavior={};
 globalThis.escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 globalThis.referenceDisplayName=reference=>reference.author_name||'Author';globalThis.removeHtml=value=>String(value).replace(/<[^>]*>/g,'');
 f.C.ui.editorLoad={error:error=>f.errors.push(error.message),finished(){},removeModal(){},chooseEditor:(_choices,_target,choose)=>choose('annotate-edit')};
 const loader=createFeatureLoader(annotationEditorDemandDefinitions(),{loadScript:async url=>{
   calls.push(url);if(behavior.script)await behavior.script(url);
   if(url==='js/editors/annotation/annotate-editor.js'){
     globalThis._annotateReturnEditor=null;
     f.handler('annotate-edit',{label:'Annotate',contentTypes:window.CList.editorFeatures.get('annotate-edit').contentTypes,
       insertLink:async payload=>{inserted.push(payload);f.bodies['annotate-edit']+=payload.content.value;},
       loadContent:async content=>{loaded.push(content);if(content.type==='application/vnd.clist.annotation+json'){const value=typeof content.value==='string'?JSON.parse(content.value):content.value;f.bodies['annotate-edit']=value.body;}else f.bodies['annotate-edit']+=content.value;}});
   }
 }});
 f.C.startup={ensureGroups:async(ids=null,current=()=>true)=>{if(!current())return false;await(ids===null?loader.loadAccountTypes([]):loader.loadGroups(ids));return current();}};
 return{...f,calls,inserted,loaded,behavior,loader};
}
const annotationEditorDemandCases=[
 ['Write about this remains common without loading the dedicated editor',async check=>{
   const f=annotationEditorDemandFixture(),inserted=[],reference={url:'https://quote.invalid',author_name:'Author',summary:'Summary',extension:{keep:true}};
   f.handler('texteditor',{insertLink:async payload=>inserted.push(payload)});
   const get=document.getElementById,selection=window.getSelection;
   document.getElementById=function(id){return id==='quote-source'?{reference}:get.call(document,id);};window.getSelection=()=>({toString:()=> 'Selected quote'});
   try{await window.clistAnnotate('quote-source');}finally{document.getElementById=get;window.getSelection=selection;}
   check(inserted.length===1&&inserted[0].content.value.includes('Selected quote')&&inserted[0].reference.extension.keep,'Active editor receives captured attribution/reference');
   check(!editorHandlers['annotate-edit']&&f.calls.length===0,'Generic quoting downloads no local annotation implementation');
 }],
 ['navigation and annotation context remain ready without downloading the local editor',async check=>{
   for(const guest of [true,false]){
     const f=foundationFixture({guest,groups:annotationEditorDemandDefinitions()});check(await f.start(),'Startup completes');await f.startup.ensureGroups();
     check(f.calls.includes('script:navigation.js')&&f.calls.includes('script:quote-shared.js'),'Navigation/quote context stays common');
     check(!f.calls.some(call=>annotationEditorDemandScripts.some(url=>call==='script:'+url)),'Local annotation implementation omitted');
   }
 }],
 ['captured Alt+A selection loads the editor and inserts its original quote/reference',async check=>{
   const f=annotationEditorDemandFixture(),reference={url:'https://source.invalid',summary:'Fallback',author_name:'A <B>',extension:{keep:true}};
   check(!editorHandlers['annotate-edit']&&typeof annotateNavigationReference==='function','Shortcut helper available before handler');
   check(await annotateNavigationReference(reference,'Captured <quote>',()=>true),'First shortcut completes');
   check(currentEditor==='annotate-edit'&&f.inserted[0].content.value.includes('Captured &lt;quote&gt;'),'Captured selection escaped and inserted');
   check(_annotateReturnEditor==='texteditor'&&f.inserted[0].reference.extension.keep,'Original return editor and reference extensions retained');
   await switchToEditor('texteditor');await annotateNavigationReference(reference,'Again',()=>true);
   check(f.calls.filter(url=>url==='js/editors/annotation/annotate-editor.js').length===1,'Returning shortcut does not reload implementation');
 }],
 ['metadata picker stays local even with native annotation service disabled',async check=>{
   const f=annotationEditorDemandFixture();f.C.serviceAccess=createServiceAccessController({types:servicePreferenceTypes(),policy:()=>({phase:'ready',preferences:{clistServiceTypePreferences:1,disabledTypes:['Annotate']}}),captureOwner:()=>()=>true});
   await populateEditorList();const option=f.events.find(event=>event.kind==='choices').options.find(choice=>choice.label==='Annotate');
   check(!!option&&!editorHandlers['annotate-edit'],'Local editor discoverable with native service off');await option.select();
   const transfer=f.events.find(event=>event.kind==='transfer');await transfer.actions.none();
   check(currentEditor==='annotate-edit'&&!f.C.serviceAccess.capture('Annotate').current(),'Local mount does not authorize native service');
   check(f.calls.filter(url=>annotationEditorDemandScripts.includes(url)).length===8,'Only local editor group requested');
 }],
 ['native draft file offers the unloaded editor and retains rich body and citations',async check=>{
   const f=annotationEditorDemandFixture(),target={url:'https://target.invalid',title:'Target',extension:{keep:true}},data={format:'clist-annotation-v1',body:'<p>Private draft</p>',target,references:[target]};
   check(!editorHandlers['annotate-edit'],'Native file starts with unloaded handler');await loadSavedPage({type:'application/json',value:JSON.stringify(data)},{title:'Draft'});
   check(currentEditor==='annotate-edit'&&f.bodies['annotate-edit']==='<p>Private draft</p>'&&f.errors.length===0,'Selected native representation reaches prepared body API');
   check(f.loaded[0].value.target.url===target.url&&f.refs()[0].extension.keep,'Standalone target/reference extensions survive file routing');
 }],
 ['expired shortcut preparation cannot insert into a replacement session',async check=>{
   const f=annotationEditorDemandFixture(),gate=editorReadyGate();f.behavior.script=async url=>{if(url===annotationEditorDemandScripts[0])await gate.promise;};
   const pending=annotateNavigationReference({url:'https://old.invalid'},'Old',()=>true);await editorReadyFlush();f.setToken('replacement');gate.resolve();
   check(await pending===false&&f.inserted.length===0,'Expired shortcut cannot insert');
   check(currentEditor==='texteditor'&&f.bodies.texteditor==='Source draft'&&!f.events.includes('prepare'),'Original draft remains untouched');
 }],
 ['download failure leaves source intact and explicit reopening retries without replay',async check=>{
   const f=annotationEditorDemandFixture();let fail=true;f.behavior.script=async url=>{if(url==='js/editors/annotation/annotate_body.js'&&fail)throw Error('Annotation editor download failed');};
   check(await switchToEditor('annotate-edit')===false&&f.errors.includes('Annotation editor download failed'),'Error reaches owned editor feedback');
   await f.C.startup.ensureGroups();check(f.calls.filter(url=>url==='js/editors/annotation/annotate_body.js').length===1&&f.bodies.texteditor==='Source draft','Common readiness preserves source and does not retry');
   fail=false;check(await switchToEditor('annotate-edit')===true,'Explicit retry succeeds');
   check(f.calls.filter(url=>url===annotationEditorDemandScripts[0]).length===1,'Accepted dependency not replayed');
 }],
 ['reference-panel action prepares the absent editor before using target controls',async check=>{
   const f=annotationEditorDemandFixture(),target={url:'https://reference.invalid',title:'Reference',replyToken:{type:'Mastodon'},extension:{keep:true}};
   globalThis.getReferences=_annotationDemandReferences.get;globalThis.setReferences=_annotationDemandReferences.set;
   f.C.state.references=[target];f.C.ui.references={mount(){},busy(){},visibility(){},error:error=>f.errors.push(error.message),staleError:error=>f.errors.push(error.message)};
   f.behavior.script=async url=>{if(url==='js/editors/annotation/annotate-editor.js'){globalThis._refreshAnnotateSendControls=async()=>f.events.push('send-controls');globalThis._refreshAnnotateRefFields=()=>f.events.push('target-fields');}};
   const row={reference:target,index:0,owner:referencePanelOwner(),generation:referencesPanelState().generation};await annotateReferenceRow(row);
   check(currentEditor==='annotate-edit'&&f.events.includes('send-controls')&&f.events.includes('target-fields'),'Reference action waits for prepared target controls');
   check(f.C.state.references[0].extension.keep&&f.C.state.references[0].replyToken===null&&f.errors.length===0,'Captured reference extensions retained and reply intent cleared');
 }],
];

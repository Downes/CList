// Real common References, startup/loader/editor/file paths; mounts/library delivery mocked.
const _htmlDemandReferences={get:getReferences,set:setReferences};
function htmlDemandDefinitions(){return[
 {id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
 {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
 {id:'runtime',requires:['storage'],scripts:['runtime.js']},
 {id:'references',requires:['runtime'],scripts:['references-core.js']},
 {id:'html-editor',onDemand:true,requires:['references'],scripts:['js/editors/html/tinymce.js']},
 {id:'annotation-editor',onDemand:true,requires:['references'],scripts:['annotation-body-stub.js']},
];}
function htmlDemandEditorFixture(){
 const f=editorReadinessFixture(),calls=[],behavior={};
 f.C.ui.editorLoad={error:error=>f.errors.push(error.message),finished(){},removeModal(){}};
 globalThis.removeHtml=value=>String(value).replace(/<[^>]*>/g,'');
 const loader=createFeatureLoader(htmlDemandDefinitions(),{loadScript:async url=>{
   calls.push(url);if(behavior.script)await behavior.script(url);
   if(url==='js/editors/html/tinymce.js')f.handler('tinymce',{label:'HTML (TinyMCE)',icon:'web',contentTypes:['text/html'],loadDependencies:async()=>{f.events.push('library');if(behavior.library)await behavior.library();}});
 }});
 f.C.startup={ensureGroups:async(ids=null,current=()=>true)=>{if(!current())return false;await(ids===null?loader.loadAccountTypes([]):loader.loadGroups(ids));return current();}};
 return{...f,calls,behavior,loader};
}
const htmlEditorDemandCases=[
 ['shared attribution APIs collect references without the HTML implementation or library',async check=>{
   const C=window.CList;C.state={references:[]};C.config={};C.ui={references:{mount(){}}};globalThis.editorHandlers={};globalThis.currentEditor='texteditor';
   globalThis.getReferences=_htmlDemandReferences.get;globalThis.setReferences=_htmlDemandReferences.set;
   const reference={url:'https://source.invalid',extension:{keep:true},replyToken:{type:'Mastodon'}},get=document.getElementById;
   document.getElementById=function(id){return id==='attribution-source'?{reference}:get.call(document,id);};
   try{check(createReference('attribution-source',null)===reference,'DOM attribution retains live reference');}finally{document.getElementById=get;}
   check(pushAndDisplayReference(reference,null)===reference&&getReferences().length===1,'Resolved attribution deduplicates through common References');
   displayReferences(null);check(getReferences()[0].extension.keep&&getReferences()[0].replyToken.type==='Mastodon','Metadata/reply extensions retained');
   check(!editorHandlers.tinymce&&typeof tinymce==='undefined','No main HTML handler or library needed');
 }],
 ['normal startup omits HTML while annotation demand does not force the main handler',async check=>{
   for(const guest of [true,false]){
     const f=foundationFixture({guest,groups:htmlDemandDefinitions()});check(await f.start(),'Startup completes');await f.startup.ensureGroups();
     check(!f.calls.includes('script:js/editors/html/tinymce.js')&&f.calls.includes('script:references-core.js'),'HTML omitted, shared attribution remains common');
     await f.startup.ensureGroups(['annotation-editor']);check(f.calls.includes('script:annotation-body-stub.js')&&!f.calls.includes('script:js/editors/html/tinymce.js'),'Independent annotation preparation does not load main HTML handler');
   }
 }],
 ['picker prepares HTML implementation before transfer and reuses it after switching',async check=>{
   const f=htmlDemandEditorFixture();await populateEditorList();const option=f.events.find(event=>event.kind==='choices').options.find(choice=>choice.label==='HTML (TinyMCE)');
   check(!!option&&!editorHandlers.tinymce,'Unloaded HTML editor remains discoverable');await option.select();
   const transfer=f.events.find(event=>event.kind==='transfer');check(!!transfer&&currentEditor==='texteditor'&&!f.events.includes('library'),'Implementation loads without mounting library or disturbing source');
   await transfer.actions.overwrite();check(currentEditor==='tinymce'&&f.bodies.tinymce==='Source draft'&&f.events.includes('library'),'Explicit transfer uses prepared handler and dependency lifecycle');
   await switchToEditor('texteditor');await switchToEditor('tinymce');check(f.calls.filter(url=>url==='js/editors/html/tinymce.js').length===1,'Classic implementation evaluated once');
 }],
 ['HTML file selection retains original markup and reference metadata',async check=>{
   const f=htmlDemandEditorFixture(),value='<p>A &amp; B</p>';
   await loadSavedPage({type:'text/html',value,recognized:true,chosenEditor:'tinymce'},{title:'HTML page',references:[{url:'https://citation.invalid',extension:{keep:true}}]});
   check(currentEditor==='tinymce'&&f.bodies.tinymce===value&&f.errors.length===0,'Original HTML reaches prepared handler');
   check(currentLoadedPage.title==='HTML page'&&f.refs()[0].extension.keep,'Page and references retained');
 }],
 ['expired library preparation cannot mount or replace the current draft',async check=>{
   const f=htmlDemandEditorFixture(),gate=editorReadyGate();f.behavior.library=()=>gate.promise;
   const pending=switchToEditor('tinymce',{type:'text/html',value:'Old'});await editorReadyFlush();f.setToken('replacement');gate.resolve();
   check(await pending===false&&!f.events.includes('prepare')&&currentEditor==='texteditor','Expired library requester cannot mount');
   check(f.bodies.texteditor==='Source draft'&&f.errors.length===0,'Source draft preserved without stale feedback');
 }],
 ['classic download failure is visible and explicit retry reuses common dependencies',async check=>{
   const f=htmlDemandEditorFixture();let fail=true;f.behavior.script=async url=>{if(url==='js/editors/html/tinymce.js'&&fail)throw Error('HTML download failed');};
   check(await switchToEditor('tinymce')===false&&f.errors.includes('HTML download failed'),'Failure reaches editor feedback');
   await f.C.startup.ensureGroups();check(f.calls.filter(url=>url==='js/editors/html/tinymce.js').length===1&&f.bodies.texteditor==='Source draft','Ordinary readiness does not retry or replace source');
   fail=false;check(await switchToEditor('tinymce')===true&&f.calls.filter(url=>url==='references-core.js').length===1,'Explicit retry keeps common code load-once');
 }],
];

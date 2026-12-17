const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const Y=require('../slides/clist-slides-poc/node_modules/yjs');
const modules=Promise.all([import('../js/editors/latex/latex_project_files.mjs'),import('../js/editors/shared/latex-project-yjs.js'),import('../js/editors/shared/latex-project-contract.js')]);
function project(){return {schemaVersion:1,mainFileId:'book',files:[{id:'book',path:'book.tex',source:'Main '+String.fromCharCode(92)+'input{chapter}'},{id:'chapter',path:'chapter.tex',source:'Chapitre é'},{id:'old',path:'old.tex',source:'Recover me',removed:true}]};}
test('native portable snapshot round-trips all sources, main, removals, references and literal text',async()=>{
 const [m,adapter]=await modules,refs=[{url:'https://source.invalid',title:'<literal>',extension:{kept:true}}],source=project(),file=m.latexProjectFileOutput(source,'My paper',refs);source.files[1].source='Later edit';refs[0].title='Later';
 assert.equal(file.type,m.LATEX_PROJECT_MIME);assert.equal(file.name,'My paper.clatex');const restored=m.parseLatexProjectFile(file.value);
 assert.equal(restored.project.mainFileId,'book');assert.equal(restored.project.files[1].source,'Chapitre é');assert.equal(restored.project.files[2].removed,true);assert.equal(restored.references[0].title,'<literal>');assert.deepEqual(restored.references[0].extension,{kept:true});
 const doc=adapter.createLatexProjectDocument(Y,restored.project,{allowNameConflicts:true});assert.deepEqual(adapter.readLatexProjectSnapshot(doc,Y),restored.project);assert.ok(!file.value.includes('token'));doc.destroy();
});
test('native backups preserve repairable filename conflicts while compilation and default construction reject them',async()=>{
 const [m,adapter,contract]=await modules,p=project();p.files[1].path='BOOK.tex';const file=m.parseLatexProjectFile(m.serializeLatexProjectFile(p,'Conflict',[]));const doc=adapter.createLatexProjectDocument(Y,file.project,{allowNameConflicts:true});
 assert.equal(adapter.readLatexProjectSnapshot(doc,Y).files.length,3);assert.throws(()=>contract.buildCompileSnapshot(file.project),error=>error.code==='DuplicateFilename');assert.throws(()=>adapter.createLatexProjectDocument(Y,file.project),error=>error.code==='DuplicateFilename');doc.destroy();
});
test('native parsing rejects corrupt/unsupported/unsafe models without changing source',async()=>{
 const [m]=await modules;for(const alter of [v=>v.project.schemaVersion=2,v=>v.project.mainFileId='missing',v=>v.project.files[0].removed=true,v=>v.project.files[0].path='../escape.tex',v=>v.references=[null],v=>v.project.files[0].source='x'.repeat(200001)]){const value={format:'clist-latex-project-v1',title:'Paper',project:project(),references:[]};alter(value);const before=JSON.stringify(value);assert.throws(()=>m.parseLatexProjectFile(value));assert.equal(JSON.stringify(value),before);}assert.throws(()=>m.parseLatexProjectFile('{broken'));
});
test('shared content recognition and file export retain native MIME, filename and project envelope',async()=>{
 const [m]=await modules,file=m.latexProjectFileOutput(project(),'Paper',[]),ctx=vm.createContext({TextEncoder,TextDecoder,ArrayBuffer,Uint8Array,structuredClone});
 for(const path of ['js/files/file-recognition.js','js/files/file-save-workflow.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
 const detected=ctx.recognizeSavedContent(file.value,'text/plain','Paper.clatex');assert.equal(detected.type,m.LATEX_PROJECT_MIME);assert.equal(detected.editor,'latex');assert.equal(detected.value,file.value);assert.equal(detected.page.title,'Paper');assert.throws(()=>ctx.recognizeSavedContent('broken','text/plain','bad.clatex'));
 const output=await ctx.prepareLocalFile({handler:{getFileContent:()=>file},page:null,references:[],title:'Paper',editor:'latex'},{packagePost(){throw Error('Unexpected HTML packaging');}});assert.equal(output.value,file.value);assert.equal(output.name,'Paper.clatex');assert.equal(output.mimeType,m.LATEX_PROJECT_MIME);
});
test('shared native loader requires explicit Open, expires old callbacks and uses document opening rather than insertion',async()=>{
 const ctx=vm.createContext({structuredClone,ArrayBuffer,window:{CList:{state:{},ui:{}}},currentEditor:'latex',currentEditorAccount:null,console});let choices,opens=0,page=null;
 Object.assign(ctx,{editorHandlers:{latex:{contentTypes:['text/plain','application/vnd.clist.latex-project+json'],nativeContentType:'application/vnd.clist.latex-project+json',initialize(){},getContent:()=> 'Original source',loadContent(){throw Error('Must not flatten');},openDocument:async(content,context)=>{assert.equal(context.current(),true);opens++;return true;}}},setLoadedPage:value=>page=value,setReferences(){}});
 ctx.window.CList.ui.editorLoad={reviewDocument(target,open,cancel){choices={open,cancel};},finished(){},removeModal(){},error(error){throw error;}};
 for(const file of ['js/editors/editor-load-state.js','js/editors/editor-load.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
 const content={type:'application/vnd.clist.latex-project+json',value:'Captured project',recognized:true};await ctx.loadSavedPage(content,{title:'One'},null,()=>{});const old=choices;assert.equal(opens,0);await ctx.loadSavedPage(content,{title:'Two'},null,()=>{});await old.open();assert.equal(opens,0);await choices.open();assert.equal(opens,1);assert.equal(page.title,'Two');
});

test('plain source replacement in an active-part handler preserves whole-project page identity/references',async()=>{
 const ctx=vm.createContext({structuredClone,ArrayBuffer,window:{CList:{state:{},ui:{}}},currentEditor:'latex',currentEditorAccount:null,console});let choices,replaced=null;const page={id:'original-project'},refs=[{url:'existing'}];
 Object.assign(ctx,{editorHandlers:{latex:{contentScope:'active-part',contentTypes:['text/plain'],initialize(){},getContent:()=> 'Selected file',setContent:value=>replaced=value}},setLoadedPage(){throw Error('Must not replace project identity');},setReferences(){throw Error('Must not replace project references');},pushReference:ref=>refs.push(ref)});
 ctx.window.CList.ui.editorLoad={reviewEditor(canReplace,target,actions){assert.equal(canReplace,true);choices=actions;},finished(){},removeModal(){},error(error){throw error;}};
 for(const file of ['js/editors/editor-load-state.js','js/editors/editor-load.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
 await ctx.loadSavedPage({type:'text/plain',value:'Imported file',recognized:true},{title:'source.tex',references:[{url:'new'}]},null,()=>{});assert.equal(replaced,null);await choices.replace();assert.equal(replaced,'Imported file');assert.deepEqual(refs,[{url:'existing'},{url:'new'}]);assert.equal(page.id,'original-project');
});

test('native draft restoration compares the whole snapshot and preserves supplied references',async()=>{
 let draftActions,loaded=0,revision=1;const memory=new Map([['draft_latex','Saved project'],['draft_latex_refs','[{"url":"saved"}]']]);
 const ctx=vm.createContext({console,window:{CList:{state:{editorSwitching:{id:1},editorLoading:{id:1}},keys:{EDITOR_DRAFT_PREFIX:'draft_'},ui:{editorSwitch:{draft(restore,discard){draftActions={restore,discard};},error(error){throw error;}}}}},currentEditor:'latex',currentEditorAccount:null,sessionStorage:{getItem:key=>memory.get(key)||null,setItem:(key,value)=>memory.set(key,value),removeItem:key=>memory.delete(key)},showStatusMessage(){},getReferences:()=>[{url:'wrong-global'}],setReferences(){},parseEditorDraftReferences:value=>JSON.parse(value),editorHandlers:{latex:{getContent:()=> 'Same selected file',getNativeContent:()=>({type:'native',value:'Whole project '+revision}),loadContent:()=>loaded++}}});
 vm.runInContext(fs.readFileSync('js/editors/editor-switch.js','utf8'),ctx);
 await ctx.offerDraftRestore('latex','native');revision=2;await draftActions.restore();assert.equal(loaded,0);assert.equal(memory.get('draft_latex'),'Saved project');
 ctx.saveDraft('latex','New project',[{url:'captured'}]);assert.deepEqual(JSON.parse(memory.get('draft_latex_refs')),[{url:'captured'}]);
});

test('first-use plain file loading mounts part editor before review instead of queuing an append into template',async()=>{
 const ctx=vm.createContext({structuredClone,ArrayBuffer,window:{CList:{state:{},ui:{}}},currentEditor:'texteditor',currentEditorAccount:null,console});let reviewed=0,mounted=0;
 const handler={contentScope:'active-part',contentTypes:['text/plain'],initialize(){},getContent:()=>ctx.currentEditor==='latex'?'Main template':'',setContent(){},loadContent(){throw Error('No queued insertion before explicit review');}};
 Object.assign(ctx,{editorHandlers:{latex:handler},initializeEditor:async()=>{mounted++;ctx.currentEditor='latex';return true;}});ctx.window.CList.ui.editorLoad={reviewEditor(){reviewed++;},error(error){throw error;}};
 for(const file of ['js/editors/editor-load-state.js','js/editors/editor-load.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
 await ctx.loadSavedPage({type:'text/plain',value:'Full source',recognized:true},null,null,()=>{});assert.equal(mounted,1);assert.equal(reviewed,1);
});

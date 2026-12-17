import { selectPart } from './collaborative-part-selection.js';
import { buildCompileSnapshot, validateLatexProject, LatexProjectError } from './latex-project-contract.js';
import { readLatexProjectSnapshot } from './latex-project-yjs.js';
import { applyLatexProjectOperation } from './latex-project-operations.js';
// One existing project/provider; binding factory owns CodeMirror or hosted textarea.
export function createLatexProjectController({ document:doc, Y, view, createBinding, readOnly=false, isCurrent=()=>true, newId=()=>crypto.randomUUID(), log=error=>console.error('[LaTeX project]',error) }) {
    let disposed=false,activeId=null,started=false,binding=null,boundText=null,generation=0;
    const current=()=>!disposed&&isCurrent()&&view.current();
    const report=error=>{log(error);if(current())view.error(error);};
    function assertWritable(){if(!current())throw new LatexProjectError('ExpiredProject','This project is no longer current.');if(readOnly)throw new LatexProjectError('ReadOnly','This project is read-only.');}
    // Validate before accessing roots: opening an old document must not create any.
    readLatexProjectSnapshot(doc,Y);
    const metadata=doc.getMap('latex-project'),files=doc.getMap('latex-files');
    function release(value){if(value){try{value.destroy();}catch(error){report(error);}}}
    function stopBinding(){generation++;const previous=binding;binding=null;boundText=null;release(previous);}
    async function bind(id,focus=false){
        const entry=files.get(id),text=entry?.get('source');
        if(boundText===text)return;
        stopBinding();const serial=generation;boundText=text;
        const host=view.editorHost();
        const owned=()=>current()&&generation===serial&&activeId===id&&files.get(id)===entry&&entry?.get('removed')!==true&&entry?.get('source')===text&&metadata.get('schemaVersion')===1&&host.isConnected!==false;
        try{
            const created=await createBinding({element:host,text,fileId:id,readOnly,isCurrent:owned});
            if(!owned()){release(created);return;}
            binding=created;if(focus)binding.focus?.();
        }catch(error){if(owned()){boundText=null;report(error);}else log(error);}
    }
    function refresh(){
        if(!current())return;
        try{
            const snapshot=readLatexProjectSnapshot(doc,Y),live=snapshot.files.filter(file=>!file.removed);
            if(!started){activeId=live.some(file=>file.id===snapshot.mainFileId)?snapshot.mainFileId:null;started=true;}
            if(activeId&&!live.some(file=>file.id===activeId)){activeId=null;stopBinding();view.message('The selected file was removed. Choose another source file.');}
            let problem;try{validateLatexProject(snapshot);}catch(error){problem=error;}
            view.render(snapshot,activeId,problem);
            if(activeId)void bind(activeId);else view.clearEditor();
        }catch(error){stopBinding();view.clearEditor();report(error);}
    }
    function select(id){
        if(!current())return false;
        try {
        const snapshot=readLatexProjectSnapshot(doc,Y),ids=snapshot.files.filter(file=>!file.removed).map(file=>file.id);
        if(!ids.includes(id))return false;
        const next=selectPart(ids,{activeId,selectedIds:activeId?[activeId]:[],anchorId:activeId},id,{multiple:false});
        activeId=next.activeId;refresh();return true;
        } catch(error){report(error);return false;}
    }
    function operate(operation){
        try{assertWritable();applyLatexProjectOperation(doc,Y,operation,assertWritable);view.message(operation.kind==='rename'?'File renamed. Update source inclusions if needed.':'Project updated.');return true;}
        catch(error){report(error);return false;}
    }
    const api={
        select,
        create(path,source=''){try{const id=newId();return operate({kind:'create',id,path,source})?(select(id),id):false;}catch(error){report(error);return false;}},
        rename:(id,path)=>operate({kind:'rename',id,path}),
        remove:(id,replacementMainId)=>operate({kind:'remove',id,replacementMainId}),
        restore:id=>operate({kind:'restore',id}),main:id=>operate({kind:'main',id}),
        snapshot(){if(!current())throw new LatexProjectError('ExpiredProject','This project is no longer current.');return readLatexProjectSnapshot(doc,Y);},
        compileSnapshot(){return buildCompileSnapshot(api.snapshot());},
        get activeFileId(){return activeId;},get activeBinding(){return binding;},
        destroy(){
            if(disposed)return;disposed=true;stopBinding();
            const errors=[];for(const action of [()=>metadata.unobserve(refresh),()=>files.unobserveDeep(changed),()=>view.destroy()]){try{action();}catch(error){errors.push(error);}}
            if(errors.length)throw new AggregateError(errors,'Could not release all project controls.');
        },
    };
    const changed=events=>{if(events.some(event=>event.path.length<2||event.path[1]!=='source'))refresh();};
    // Reject unsupported/legacy documents without creating a template or source editor.
    readLatexProjectSnapshot(doc,Y);
    view.bind(api);metadata.observe(refresh);files.observeDeep(changed);refresh();return api;
}

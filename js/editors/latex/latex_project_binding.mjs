import { createLatexProjectController } from '../shared/latex-project-controller.js';
import { createLatexProjectView } from '../shared/latex-project-view.js?v=2026-12-17.18';
import { readLatexProjectSnapshot } from '../shared/latex-project-yjs.js?v=2026-12-17.1';
export {createLatexProjectDocument} from '../shared/latex-project-yjs.js?v=2026-12-17.1';
export * from './latex_project_files.mjs?v=2026-12-17.1';
import { buildCompileSnapshot, seedDefaultProject, validateLatexProject } from '../shared/latex-project-contract.js?v=2026-12-17.1';
export { seedDefaultProject, buildCompileSnapshot, validateLatexProject };

// Invoked only after provider synchronization. Missing roots alone mean legacy.
export function mountLatexProjectEditor({document:doc,modules,element,awareness,readOnly,isCurrent,onContentChanged,onNativeChanged=()=>{}}) {
    if(!doc.share.has('latex-project')&&!doc.share.has('latex-files'))return null;
    readLatexProjectSnapshot(doc,modules.Y); // Unknown/damaged projects never become empty legacy editors.
    const view=createLatexProjectView(element,{readOnly});let controller=null,closed=false;let resolveReady,rejectReady;
    const ready=new Promise((resolve,reject)=>{resolveReady=resolve;rejectReady=reject;});ready.catch(()=>{});
    const {EditorView,EditorState,keymap,lineNumbers,highlightActiveLine,syntaxHighlighting,defaultHighlightStyle,StreamLanguage,stex,defaultKeymap,yUndoManagerKeymap,yCollab}=modules;
    let signature;
    const fingerprint=()=>JSON.stringify(buildCompileSnapshot(readLatexProjectSnapshot(doc,modules.Y)));
    try{signature=fingerprint();}catch{signature=null;}
    const changed=()=>{
        if(closed||!isCurrent())return;
        onNativeChanged();
        let next;try{next=fingerprint();}catch{next=null;}
        if(next!==signature){signature=next;onContentChanged();}
    };
    try{
        controller=createLatexProjectController({document:doc,Y:modules.Y,view,readOnly,isCurrent,
            createBinding({element:host,text,readOnly:locked,isCurrent:bindingCurrent}){
                if(!bindingCurrent())throw Error('The LaTeX file selection expired.');
                let editor;try{editor=new EditorView({parent:host,state:EditorState.create({doc:text.toString(),extensions:[
                    lineNumbers(),highlightActiveLine(),syntaxHighlighting(defaultHighlightStyle),StreamLanguage.define(stex),
                    keymap.of([...yUndoManagerKeymap,...defaultKeymap]),yCollab(text,awareness),
                    EditorView.editable.of(!locked),EditorView.lineWrapping
                ]})});resolveReady();}catch(error){rejectReady(error);throw error;}
                return {editor,focus:()=>editor.focus(),destroy:()=>editor.destroy()};
            }
        });
        doc.on('update',changed);
    }catch(error){try{controller?.destroy();}finally{view.destroy();}throw error;}
    const active=()=>{const editor=controller.activeBinding?.editor;if(closed||!isCurrent()||!editor)throw Error('Select an available LaTeX source file.');return editor;};
    // Stable editor facade: file switches replace only the owned binding, not the document/provider.
    return {
        ready,
        get state(){return active().state;},dispatch:update=>active().dispatch(update),focus:()=>active().focus(),
        projectSnapshot:()=>controller.snapshot(),compileSnapshot:()=>controller.compileSnapshot(),
        suspend(value){const node=controller.activeBinding?.editor?.dom;if(node)node.inert=!!value;},
        get activeFileId(){return controller.activeFileId;},
        compileSignature(){try{return fingerprint();}catch{return null;}},
        destroy(){if(closed)return;closed=true;try{doc.off('update',changed);}finally{controller.destroy();}}
    };
}

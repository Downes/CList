import { LatexProjectError, validateFilename, validateLatexProjectFiles } from './latex-project-contract.js';
import { readLatexProjectSnapshot } from './latex-project-yjs.js';
// Explicit synchronous structural mutation. The caller owns role/session checks.
export function applyLatexProjectOperation(doc, Y, operation, assertWritable) {
    if (typeof assertWritable !== 'function') throw new TypeError('A current writable-resource guard is required.');
    assertWritable();
    const snapshot = readLatexProjectSnapshot(doc,Y), candidate = snapshot.files.map(file=>({...file}));
    const target = candidate.find(file=>file.id===operation.id);
    const fail = (code,message)=>{throw new LatexProjectError(code,message);};
    const active = id=>candidate.find(file=>file.id===id&&!file.removed);
    const unique = (path,id)=>{
        validateFilename(path);
        if(candidate.some(file=>file.id!==id&&!file.removed&&file.path.toLowerCase()===path.toLowerCase()))fail('DuplicateFilename','That filename is already used by an active file.');
    };
    let main = snapshot.mainFileId;
    switch(operation.kind){
        case 'create':
            if(target)fail('DuplicateFileId','That file identity already exists.');
            unique(operation.path,operation.id);
            candidate.push({id:operation.id,path:operation.path,source:operation.source??'',removed:false});break;
        case 'rename':
            if(!target||target.removed)fail('MissingFile','The selected file is no longer available.');
            unique(operation.path,target.id);target.path=operation.path;break;
        case 'remove':
            if(!target||target.removed)fail('MissingFile','The selected file is no longer available.');
            if(target.id===main){
                const replacement=active(operation.replacementMainId);
                if(!replacement||replacement.id===target.id)fail('MissingMain','Choose a different active main file before removing this one.');
                main=replacement.id;
            }
            target.removed=true;break;
        case 'restore':
            if(!target||!target.removed)fail('MissingFile','That removed file is no longer available.');
            unique(target.path,target.id);target.removed=false;break;
        case 'main':
            if(!active(operation.id))fail('MissingMain','Choose an active main file.');
            main=operation.id;break;
        default:fail('InvalidOperation','Unknown LaTeX file operation.');
    }
    validateLatexProjectFiles(candidate,{allowNameConflicts:true});
    assertWritable();
    doc.transact(()=>{
        assertWritable();const files=doc.getMap('latex-files');
        if(operation.kind==='create'){
            const file=candidate.find(file=>file.id===operation.id),entry=new Y.Map();
            entry.set('path',file.path);entry.set('source',new Y.Text(file.source));entry.set('removed',false);files.set(file.id,entry);
        }else if(operation.kind==='rename')files.get(operation.id).set('path',operation.path);
        else if(operation.kind==='remove')files.get(operation.id).set('removed',true);
        else if(operation.kind==='restore')files.get(operation.id).set('removed',false);
        if(main!==snapshot.mainFileId)doc.getMap('latex-project').set('mainFileId',main);
    });
    return readLatexProjectSnapshot(doc,Y);
}

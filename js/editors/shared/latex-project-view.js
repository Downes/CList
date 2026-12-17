import { createKeyedPartList } from './keyed-part-list.js';
// Source-editor contents and commands are supplied by the captured controller.
export function createLatexProjectView(container, { readOnly = false } = {}) {
    const doc=container.ownerDocument,root=doc.createElement('section');root.className='latex-project';
    const files=doc.createElement('nav'),controls=doc.createElement('div'),name=doc.createElement('input');
    files.className='latex-project-files';controls.className='latex-project-controls';
    files.setAttribute('aria-label','Project source files');name.setAttribute('aria-label','New or renamed filename');name.placeholder='filename.tex';
    const replacement=doc.createElement('select'),removed=doc.createElement('select');
    replacement.setAttribute('aria-label','Replacement main file for removal');removed.setAttribute('aria-label','Removed files');
    const heading=doc.createElement('p'),diagnostic=doc.createElement('p'),feedback=doc.createElement('p'),editor=doc.createElement('div');
    editor.className='latex-project-editor';diagnostic.className='error-message';
    let disposed=false,actions=null,activeId=null;
    const current=()=>!disposed&&root.parentNode===container&&container.isConnected!==false;
    const button=(label,run)=>{const b=doc.createElement('button');b.className='btn-small btn-interior';b.textContent=label;b.title=label;b.onclick=()=>{if(current())run();};controls.appendChild(b);return b;};
    if (!readOnly) {
    controls.appendChild(name);
    button('New file',()=>actions.create(name.value));button('Rename',()=>actions.rename(activeId,name.value));
    button('Set main',()=>actions.main(activeId));controls.appendChild(replacement);
    button('Remove file',()=>actions.remove(activeId,replacement.value));controls.appendChild(removed);
    button('Restore file',()=>actions.restore(removed.value));
    }
    root.appendChild(files);
    if (!readOnly) root.appendChild(controls);
    root.append(heading,diagnostic,feedback,editor);container.appendChild(root);
    const list=createKeyedPartList({container:files,
        createRow(file,{isCurrent}){
            const b=doc.createElement('button');b.className='btn-small btn-interior';b.title='Select source file';
            b.onclick=()=>{if(current()&&isCurrent())actions.select(file.id);};return {element:b,focusTarget:b};
        },updateRow(row,file){row.element.textContent=file.path+(file.main?' (main)':'');row.element.setAttribute('aria-current',String(file.id===activeId));}
    });
    function options(select,entries,placeholder){
        const previous=select.value;select.replaceChildren();
        const empty=doc.createElement('option');empty.value='';empty.textContent=placeholder;select.appendChild(empty);
        for(const file of entries){const option=doc.createElement('option');option.value=file.id;option.textContent=file.path;select.appendChild(option);}
        select.value=entries.some(file=>file.id===previous)?previous:'';
    }
    return {
        current, bind(next){actions=next;},
        render(snapshot,id,error){
            if(!current())return;
            if(activeId!==id){activeId=id;name.value='';}
            const active=snapshot.files.filter(file=>!file.removed).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
            list.sync(active.map(file=>({...file,main:file.id===snapshot.mainFileId})));
            options(replacement,active.filter(file=>file.id!==id),'Choose replacement main before removing main');
            options(removed,snapshot.files.filter(file=>file.removed),'Choose removed file to restore');
            heading.textContent=id?(active.find(file=>file.id===id)?.path||'Select a source file')+(readOnly?' — read-only':''):'Select a source file';
            diagnostic.textContent=error?.message||'';
        },
        editorHost(){const host=doc.createElement('div');editor.replaceChildren(host);return host;},
        clearEditor(){editor.replaceChildren();},
        message(text){if(current()){feedback.className='feed-status-message';feedback.textContent=text;}},
        error(error){if(current()){feedback.className='error-message';feedback.textContent=error.message||String(error);}},
        destroy(){if(disposed)return;disposed=true;try{list.destroy();}finally{root.remove();}},
    };
}

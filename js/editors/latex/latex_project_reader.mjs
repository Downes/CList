import { createLatexProjectController } from '../shared/latex-project-controller.js';
import { createLatexProjectView } from '../shared/latex-project-view.js?v=2026-12-17.18';
import { readLatexProjectSnapshot } from '../shared/latex-project-yjs.js';
import { buildCompileSnapshot } from '../shared/latex-project-contract.js';

// Project source browsing reuses the same parts/selection controller; no editor library required.
export function createLatexProjectReader({document:doc,Y,element,current,createPdfReader,createPdfView,compile,url,revoke,log}) {
    if(!doc.share.has('latex-project')&&!doc.share.has('latex-files'))return null;
    readLatexProjectSnapshot(doc,Y);
    const view=createLatexProjectView(element,{readOnly:true});let controller,pdf;
    try{
        controller=createLatexProjectController({document:doc,Y,view,readOnly:true,isCurrent:current,log,
            createBinding({element:host,text,isCurrent}){
                const pre=host.ownerDocument.createElement('pre');pre.style.whiteSpace='pre-wrap';host.appendChild(pre);
                const update=()=>{if(isCurrent())pre.textContent=text.toString();};text.observe(update);update();
                return {destroy(){text.unobserve(update);pre.remove();}};
            }
        });
        const pdfView=createPdfView(element,{showSource:false});
        const text={toString:()=>JSON.stringify(readLatexProjectSnapshot(doc,Y)),observe:callback=>doc.on('update',callback),unobserve:callback=>doc.off('update',callback)};
        pdf=createPdfReader({text,current,compile:(source,isCurrent)=>compile(buildCompileSnapshot(JSON.parse(source)),isCurrent),url,revoke,log},pdfView);
    }catch(error){try{pdf?.destroy();}finally{controller?.destroy();view.destroy();}throw error;}
    return {destroy(){try{pdf.destroy();}finally{controller.destroy();}}};
}

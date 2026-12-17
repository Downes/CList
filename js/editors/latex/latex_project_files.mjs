/// <reference path="../../core/clist-types.js" />
import { validateLatexProject } from '../shared/latex-project-contract.js?v=2026-12-17.1';
export const LATEX_PROJECT_MIME='application/vnd.clist.latex-project+json';
// Native backup retains recoverable removals and conflicts; compile validation is stricter.
export function validateNativeLatexProject(value){return validateLatexProject(value,{allowNameConflicts:true});}
/** @param {string|CListLatexProjectFile} input @returns {CListLatexProjectFile} */
export function parseLatexProjectFile(input){
    let value;try{value=typeof input==='string'?JSON.parse(input.replace(/^\uFEFF/,'')):input;}catch{throw Error('Invalid LaTeX project JSON.');}
    if(!value||value.format!=='clist-latex-project-v1'||typeof value.title!=='string'||!Array.isArray(value.references)||value.references.some(ref=>!ref||typeof ref!=='object'||Array.isArray(ref)))throw Error('Invalid CList LaTeX project file.');
    return {format:'clist-latex-project-v1',title:value.title,project:validateNativeLatexProject(value.project),references:structuredClone(value.references)};
}
export function serializeLatexProjectFile(project,title,references){
    return JSON.stringify(parseLatexProjectFile({format:'clist-latex-project-v1',title:String(title||''),project,references}),null,2);
}
/** @param {CListLatexProjectSnapshot} project @param {string} title @param {CListReference[]} references @returns {CListEditorFileContent} */
export function latexProjectFileOutput(project,title,references){
    const name=(String(title||'latex-project').replace(/[<>:"/\\|?*\u0000-\u001f]/g,'-').replace(/[. ]+$/,'')||'latex-project')+'.clatex';
    return {type:LATEX_PROJECT_MIME,value:serializeLatexProjectFile(project,title,references),name};
}

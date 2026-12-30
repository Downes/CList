/// <reference path="../core/clist-types.js" />
// Portable document data only. No storage locators, account data, capabilities,
// DOM IDs or reply actions. References are attribution, not executable input.
const CLIST_DOCUMENT_COPY_LIMIT = 192 * 1024;
/** @returns {CListReference[]} */
function portableDocumentReferences(value = []) {
    if (!Array.isArray(value) || value.length > 256) throw Error('Invalid document references.');
    return value.map(ref => {
        if (!ref || typeof ref !== 'object' || Array.isArray(ref)) throw Error('Invalid document reference.');
        const field = key => {
            const item = ref[key];
            if (item == null) return '';
            if (typeof item !== 'string' || item.length > 32768 || item.includes('\0')) throw Error('Invalid reference field: ' + key);
            return item;
        };
        const result = {service:field('service') || null, author_name:field('author_name'),author_id:field('author_id'),
            feed:field('feed'),url:field('url'),title:field('title'),created_at:field('created_at'),cited_at:field('cited_at'),
            summary:field('summary'),id:null,replyToken:null};
        if (ref.image != null) result.image = field('image');
        if (ref.images != null) {
            if (!Array.isArray(ref.images) || ref.images.length > 64 || ref.images.some(v=>typeof v!=='string'||v.length>32768||v.includes('\0'))) throw Error('Invalid reference image URLs.');
            result.images = [...ref.images];
        }
        return result;
    });
}
/** @returns {CListDocumentCopy} */
function normalizeDocumentCopy(value) {
    if (!value || (value.version!==undefined&&value.version!==1) || typeof value.title !== 'string' || value.title.length > 255 || value.title.includes('\0') ||
        typeof value.content !== 'string' || value.content.includes('\0') ||
        typeof value.contentType !== 'string' || !/^[a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+$/.test(value.contentType) || value.contentType.length > 128)
        throw Error('Invalid portable text document.');
    const copy = {version:1,title:value.title,content:value.content,contentType:value.contentType,references:portableDocumentReferences(value.references)};
    if (new TextEncoder().encode(JSON.stringify(copy)).length > CLIST_DOCUMENT_COPY_LIMIT) throw Error('Document copy exceeds the 192 KiB transfer limit.');
    return copy;
}

// Preserve textual native-file bytes (including embedded CList metadata). Do
// not parse or render HTML from a source during selection or receipt.
function documentCopyFileType(name,mime=''){
    const types={txt:'text/plain',md:'text/markdown',markdown:'text/markdown',html:'text/html',htm:'text/html',json:'application/json',xml:'application/xml',opml:'text/x-opml',tex:'text/x-tex',clatex:'application/vnd.clist.latex-project+json',csv:'text/csv',svg:'image/svg+xml'};
    const ext=String(name).split('.').at(-1).toLowerCase();
    if(Object.hasOwn(types,ext))return types[ext];
    if(/^text\/[a-zA-Z0-9.+-]+$/.test(mime))return mime;
    throw Error('Choose a supported UTF-8 document file. Binary files are not supported yet.');
}
// Local source discovery is descriptive. Providers list/read only on selection.
/** @returns {CListDocumentCopySource[]} */
function documentCopySources(current){
    const clist=window.CList;
    const local={label:'CList (local)',async list(valid){
        if(!await clist.startup.ensureGroups(['local-pages-files'],valid)||!valid())throw Error('Local documents unavailable.');
        return clist.pageStore.list();
    },async read(row,valid){
        const store=clist.pageStore,record=await store.get(row.id);
        if(!valid()||clist.pageStore!==store||!record||record.id!==row.id||record.updatedAt!==row.updatedAt)throw Error('The selected document changed. Select it again.');
        return normalizeDocumentCopy(record);
    },current};
    const files={label:'Local file',file:true,current,async read(file,valid){
        if(!file||file.size>CLIST_DOCUMENT_COPY_LIMIT)throw Error('Choose a UTF-8 file under 192 KiB.');
        const bytes=await file.arrayBuffer();if(!valid())throw Error('File selection changed.');
        const content=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
        return normalizeDocumentCopy({title:file.name,content,contentType:documentCopyFileType(file.name,file.type)});
    }};
    return [local,files,...(clist.documentCopyProviders||[]).flatMap(provider=>provider(current))];
}

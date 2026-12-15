/// <reference path="../../core/clist-types.js" />
/**
 * Detached presentation input only; collection membership data is not changed.
 * @param {'collection'|'chat'} kind
 * @param {{name?:string,items?:CListCollectionMember[],html?:string}} input
 */
function captureCollabCreationInput(kind, input) {
    if (kind === 'collection') return {name:typeof input.name === 'string' ? input.name : '', items:Array.from(input.items || [], item => ({
            url: typeof item?.url === 'string' ? item.url : '', title: typeof item?.title === 'string' ? item.title : ''
        })).filter(item => item.url)};
    if (kind === 'chat') return {name:typeof input.name === 'string' ? input.name : '', html:typeof input.html === 'string' ? input.html : ''};
    throw Error('Unknown collaboration creation request.');
}

/**
 * Capture a presentation seed, without changing collection membership records.
 * @param {'collection'|'chat'} kind
 * @param {{name?:string,items?:CListCollectionMember[],html?:string}} input
 * @param {{slug:function(string):string,now:function():Date}} deps
 */
function prepareCollabCreation(kind, input, deps) {
    input = captureCollabCreationInput(kind, input);
    if (kind === 'collection') {
        const name = typeof input.name === 'string' ? input.name : '';
        const slug = deps.slug(name);
        return { kind, slug, title: name || slug, items: input.items, html: '' };
    }
    if (kind === 'chat') {
        const iso = deps.now().toISOString();
        return { kind, slug: 'discussion-' + iso.slice(0, 19).replace(/[T:]/g, '-'),
            title: input.name ? 'Discussion: ' + input.name : 'Discussion — ' + iso.slice(0, 10),
            html: typeof input.html === 'string' ? input.html : '', items: [] };
    }
    throw Error('Unknown collaboration creation request.');
}


// Explicit stages retain accepted/uncertain receipts. Re-entry is user requested;
// it may reconcile with GET or resend an announcement, never replay an uncertain write.
async function runChatSharedDocument(operation,deps) {
    const selection=operation.selection;
    if(!selection||!['richtext','slides','latex'].includes(selection.format)||typeof selection.title!=='string'||!selection.title.trim())throw Error('Choose a document type and title.');
    deps.assertCurrent();
    if(!operation.owner){operation.owner=await deps.owner();deps.assertCurrent();}
    const owner=operation.owner;
    const capabilities=await deps.capabilities(owner.server);deps.assertCurrent();
    if(capabilities.contractVersion!==1||!capabilities.formats.includes(selection.format)||!capabilities.invitation.supported||!capabilities.invitation.roles.includes('edit'))throw Error('This server cannot create this shared document and editing invitation.');
    const selected=await deps.select(selection.format);deps.assertCurrent();
    if(!selected)return false;
    if(!await deps.review(selected))return false;
    deps.assertCurrent();
    if(!operation.docId){operation.docId=await deps.documentId(selection.format);deps.assertCurrent();operation.documentOperationId=deps.id();}
    const target={...owner,docId:operation.docId};
    const checkDraft=await deps.captureDraft(selected);deps.assertCurrent();
    if(!operation.document){
        if(operation.documentReceipt&&['accepted','uncertain'].includes(operation.documentReceipt.receipt)) {
            operation.document=await deps.readDocument(target);deps.assertCurrent();
        }else{
            operation.documentReceipt={receipt:'pending'};
            await checkDraft();deps.assertCurrent();
            operation.document=await deps.createDocument(target,{id:operation.docId,operationId:operation.documentOperationId,format:selection.format,title:selection.title,hostedEditingEnabled:true,expiresAt:null},operation.documentReceipt);
            deps.assertCurrent();
        }
    }
    if(operation.document.id!==operation.docId||operation.document.format!==selection.format)throw Error('The created document does not match this operation.');
    await checkDraft();deps.assertCurrent();
    if(!await deps.open(selected,{docId:operation.docId,wsUrl:owner.server,title:selection.title,document:operation.document,mode:'edit',owner:true}))return false;
    deps.assertCurrent();
    if(!operation.proof){operation.proof=await deps.proof();deps.assertCurrent();}
    if(!operation.invitation){
        if(operation.invitationReceipt&&['accepted','uncertain'].includes(operation.invitationReceipt.receipt)){
            const matches=await deps.list(target,operation.proof.operationId);deps.assertCurrent();
            if(matches.length!==1)throw Error('The editing invitation is not confirmed. No creation was repeated. Check this document’s sharing settings.');
            operation.invitation=matches[0];
        }else{
            operation.invitationReceipt={receipt:'pending'};
            operation.invitation=await deps.createInvitation(target,{operationId:operation.proof.operationId,role:'edit',subjectType:'link',secretHash:operation.proof.secretHash,expiresAt:null},operation.invitationReceipt);
            deps.assertCurrent();
        }
    }
    const grant=operation.invitation;
    if(grant.documentId!==operation.docId||grant.role!=='edit'||grant.operationId!==operation.proof.operationId||grant.revokedAt!=null||(grant.expiresAt!=null&&grant.expiresAt<=Date.now()/1000))throw Error('The editing invitation does not match this operation or is no longer active.');
    deps.assertCurrent();
    const link=deps.link(owner.server,grant.id,operation.proof.secret);
    const packet={type:'collab-invite',docId:operation.docId,server:owner.server,title:selection.title,format:selection.format,mode:'edit',link};
    if(!deps.announce(packet)) {
        deps.unsent?.(packet);
        deps.success('Document created. No peer delivery was confirmed; the editing link is available locally.');
        return true;
    }
    deps.success('Shared document created and invitation sent to Chat.');
    return true;
}

// Pure client preparation only. No invitation resolution, storage or service use.
async function runSharedDocumentPreparationChecks(check, cryptoApi, independentlyHash) {
    let valid=true;
    const source={docId:'did:key:example/notes',server:'wss://collab.invalid',title:'Notes',current:()=>valid,
        links:{edit:'https://collab.invalid/doc/notes/edit'},chatOwner:{private:true},extension:{keep:true}};
    const before=JSON.stringify(source);
    const captured=captureSharedDocumentDescriptor(source,'collab');
    check(captured.document.id===source.docId&&captured.document.server==='wss://collab.invalid','opaque identity/server preserved');
    check(captured.document.format==='richtext'&&captured.document.title==='Notes','rich text descriptor identified');
    check(captured.current===source.current&&captured.current(),'original lifetime guard retained');
    valid=false;check(!captured.current(),'expired resource remains expired');
    check(JSON.stringify(source)===before,'source/extensions not mutated');
    check(!JSON.stringify(captured.document).includes('links')&&!JSON.stringify(captured.document).includes('private'),'descriptive identity excludes links/chat handles');
    source.title='New title';check(captured.document.title==='Notes','captured title detached from later edits');
    for(const [type,format] of [['slides','slides'],['latex','latex']])check(captureSharedDocumentDescriptor(source,type).document.format===format,type+' format identified');
    check(captureSharedDocumentDescriptor({...source,format:'future-format'},'collab').document.format==='future-format','unknown explicit format is not coerced to rich text');
    check(captureSharedDocumentDescriptor(source,'constructor').document.format===null,'unknown editor does not inherit an object property as format');
    let rejected=0;
    for(const changed of [{docId:''},{server:'javascript:alert(1)'},{server:'wss://user:secret@collab.invalid'},{format:''},{current:null}]){
        try{captureSharedDocumentDescriptor({...source,...changed},'collab');}catch{rejected++;}
    }
    check(rejected===5,'invalid capability identity/format/server is rejected');
    const link='https://collab.invalid/share/invite-one#key=synthetic_secret';
    const locator=parseSharedInvitationLink(link);
    check(locator.origin==='https://collab.invalid'&&locator.invitationId==='invite-one'&&locator.secret==='synthetic_secret','fragment link split without resolving authority');
    check(!('role'in locator)&&!('documentId'in locator),'unresolved locator claims no role or document');
    check(parseSharedInvitationLink('http://localhost:51888/share/local#key=dev_secret').invitationId==='local','loopback development HTTP accepted');
    const invalid=['http://remote.invalid/share/id#key=synthetic_secret',
        'https://user:password@collab.invalid/share/id#key=synthetic_secret',
        'https://collab.invalid/share/id?key=synthetic_secret',
        'https://collab.invalid/share/id#key=synthetic_secret&key=another',
        'https://collab.invalid/share/id#key=synthetic_secret&role=edit',
        'https://collab.invalid/share/a%2Fb#key=synthetic_secret',
        'https://collab.invalid/share/id#key=',null];
    const errors=[];
    for(const value of invalid){try{parseSharedInvitationLink(value);}catch(error){errors.push(error.message);}}
    check(errors.length===invalid.length,'ambiguous/insecure/malformed invitations rejected');
    check(errors.every(message=>!message.includes('synthetic_secret')&&!message.includes('password')),'errors do not echo credentials');
    const proof=await prepareSharedInvitationProof(cryptoApi);
    check(base64UrlDecodeToBytes(proof.secret).length===32&&base64UrlDecodeToBytes(proof.secretHash).length===32,'proof uses256-bit random material and SHA256 digest');
    check(proof.secretHash===await independentlyHash(proof.secret),'digest hashes raw secret bytes, not encoded string');
    check(typeof proof.operationId==='string'&&proof.operationId.length>0&&Object.isFrozen(proof),'one immutable operation capture prepared for recovery');
    const another=await prepareSharedInvitationProof(cryptoApi);
    check(another.secret!==proof.secret&&another.operationId!==proof.operationId,'independent operations have independent proof and operation IDs');
}

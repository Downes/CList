/// <reference path="../../core/clist-types.js" />
// Persistent document access, independent of connections. Explicit actions only.
async function pwsDocumentLibraryContext(deps){
    deps.assert();
    const signer=await readPwsIdentity(deps.storage);deps.assert();
    if(!signer)throw Error('Prepare a PWS identity before managing shared documents.');
    const key=await pwsIdentityEncryptionKey(deps.storage);deps.assert();
    return {deps,signer,key};
}
async function pwsValidateLibraryRecord(ctx,record,role){
    if(!record||record.encrypted!==true||!record.documentReceipt||
       !['owner','recipient'].includes(role))throw Error('Invalid saved document record.');
    const receipt=record.documentReceipt,capability=receipt.capability;
    const scope=await pwsVerifyDocumentReceipt(receipt,capability.controller,{publicKey:receipt.recipientKey});
    ctx.deps.assert();
    if(role==='owner'){
        if(scope.owner!==ctx.signer.did||record.kind!=='issued'||capability.id!==record.id||pwsGrantCanonical(record.capability)!==pwsGrantCanonical(capability))throw Error('Document is not owned by this identity.');
        pwsDocDecode(record.ownerKey,32).fill(0);
    }else{
        if(capability.controller!==ctx.signer.did||record.kind!=='received')throw Error('Document is not shared with this identity.');
        pwsDocDecode(record.contentKey,32).fill(0);
    }
    return scope;
}
async function pwsSaveReceivedDocument(receipt,did,exchange,deps,documentTitle=null){
    const ctx=await pwsDocumentLibraryContext(deps);
    if(ctx.signer.did!==did)throw Error('The recipient identity changed.');
    await pwsVerifyDocumentReceipt(receipt,did,exchange);deps.assert();
    const expires=Date.parse(receipt.capability.expires);
    if(Date.now()>=expires)throw Error('The document grant has expired.');
    const raw=await pwsUnwrapDocumentKey(receipt,exchange);
    try{
        deps.assert();if(Date.now()>=expires)throw Error('The document grant has expired.');
        // Never use the shared capability ID as the recipient KV key: the
        // provider must not be able to join owner/recipient rows by that ID.
        const rows=await deps.kv.list();deps.assert();
        if(!Array.isArray(rows))throw Error('Could not inspect saved access.');
        for(const row of rows){
            const match=typeof row?.key==='string'&&new RegExp('^'+PWS_GRANT_RECORD_PREFIX+'('+PWS_GRANT_UUID+'):received$').exec(row.key);
            if(!match||match[0]!==row.key)continue;
            const id='urn:uuid:'+match[1],saved=await pwsGrantGet(ctx,id,'received',new Map([[row.key,row]]));
            if(saved.documentReceipt?.capability?.id!==receipt.capability.id)continue;
            await pwsValidateLibraryRecord(ctx,saved,'recipient');deps.assert();
            if(saved.documentReceipt.signature!==receipt.signature||saved.contentKey!==pwsDocEncode(raw))throw Error('Conflicting saved access. No record was changed.');
            return {id,existing:true};
        }
        deps.assert();if(Date.now()>=expires)throw Error('The document grant has expired.');
        const id='urn:uuid:'+crypto.randomUUID();
        await pwsGrantAdd(ctx,id,'received',{encrypted:true,documentReceipt:receipt,contentKey:pwsDocEncode(raw),...(typeof documentTitle==='string'&&documentTitle.length<=255?{documentTitle}: {})});
        deps.assert();return {id,existing:false};
    }finally{raw.fill(0);}
}
function pwsLibraryKind(role){
    if(role==='owner')return 'issued';
    if(role==='recipient')return 'received';
    throw Error('Invalid document role.');
}
/** @returns {Promise<CListPwsDocumentSummary[]>} No key, receipt or plaintext body leaves this boundary. */
async function pwsListSavedDocuments(deps){
    const ctx=await pwsDocumentLibraryContext(deps),rows=await deps.kv.list();deps.assert();
    if(!Array.isArray(rows))throw Error('Could not read saved documents.');
    const snapshot=new Map(),result=[];
    for(const row of rows){
        if(typeof row?.key!=='string'||!row.key.startsWith(PWS_GRANT_RECORD_PREFIX))continue;
        if(snapshot.has(row.key))throw Error('Duplicate saved document record.');
        snapshot.set(row.key,row);
    }
    for(const key of snapshot.keys()){
        const match=new RegExp('^'+PWS_GRANT_RECORD_PREFIX+'('+PWS_GRANT_UUID+'):(issued|received|document)$').exec(key);
        if(!match||match[0]!==key)continue;
        const id='urn:uuid:'+match[1],kind=match[2],role=kind==='received'?'recipient':'owner';
        const record=await pwsGrantGet(ctx,id,kind,snapshot);
        if(record.encrypted!==true)continue;
        if(kind==='document'){
            const scope=await pwsValidateOwnedDocument(ctx,record),stored=await pwsGrantGet(ctx,id,'stored',snapshot);
            result.push({id,role,title:record.documentTitle||'Document '+id.slice(9,17),owner:scope.owner,recipient:null,url:scope.url,expires:null,
                state:stored?'private':'storage-unconfirmed',canOpen:true,canRevoke:false});
            continue;
        }
        const scope=await pwsValidateLibraryRecord(ctx,record,role),expires=record.documentReceipt.capability.expires;
        const expired=Date.now()>=Date.parse(expires);
        const attempted=role==='owner'&&await pwsGrantGet(ctx,id,'attempted',snapshot);
        const revoked=role==='owner'&&await pwsGrantGet(ctx,id,'revoked',snapshot);
        if(revoked&&!attempted)throw Error('Invalid saved revocation record.');
        result.push({id,role,title:typeof record.documentTitle==='string'&&record.documentTitle.length<=255?record.documentTitle:'Document '+id.slice(9,17),
            owner:scope.owner,recipient:record.documentReceipt.capability.controller,url:scope.url,expires,
            state:revoked?'revoked':attempted?'uncertain':expired?'expired':'saved',canOpen:role==='owner'||!expired,
            canRevoke:role==='owner'&&!attempted&&!revoked});
    }
    deps.assert();return result.sort((a,b)=>(b.expires||'').localeCompare(a.expires||'')||a.id.localeCompare(b.id));
}
async function pwsGetLibraryDocument(id,role,deps){
    const ctx=await pwsDocumentLibraryContext(deps);
    const owned=role==='owner'?await pwsGrantGet(ctx,id,'document'):null;
    const record=owned||await pwsGrantGet(ctx,id,pwsLibraryKind(role));
    const scope=owned?await pwsValidateOwnedDocument(ctx,record):await pwsValidateLibraryRecord(ctx,record,role);
    return {ctx,record,scope};
}
async function pwsOpenSavedDocument(id,role,deps){
    const {ctx,record,scope}=await pwsGetLibraryDocument(id,role,deps),receipt=record.documentReceipt;
    const expires=receipt?Date.parse(receipt.capability.expires):null;
    if(role==='recipient'&&Date.now()>=expires)return {allowed:false};
    const guard={...deps,assert(){deps.assert();if(role==='recipient'&&Date.now()>=expires)throw Error('Document grant expired.');}};
    let response;
    if(role==='recipient')response=await pwsGrantRequest(ctx.signer,'GET',scope.url,receipt.capability,guard);
    else{
        const init=await pwsSignNativeRequest(ctx.signer,'GET',scope.url);
        init.referrerPolicy='no-referrer';guard.assert();response=await deps.fetch(scope.url,init);guard.assert();
    }
    if(response.status===404)return {allowed:false};
    pwsPrivateStatus(response,[200],'Saved document read failed',scope.url);
    const body=await pwsReadEncryptedEnvelope(response,guard),raw=pwsDocDecode(role==='owner'?record.ownerKey:record.contentKey,32);
    try{
        const document=await (role==='owner'?pwsDecryptOwnerRecord(record,raw,body):pwsDecryptDocumentWithKey(receipt,raw,body));guard.assert();
        return {allowed:true,document};
    }finally{raw.fill(0);}
}
async function pwsRevokeLibraryDocument(id,deps){
    const {ctx,record,scope}=await pwsGetLibraryDocument(id,'owner',deps);
    if(record.kind!=='issued')throw Error('A private document has no grant to revoke.');
    const saved=await pwsReadSavedAccount(pwsSpaceLocator(scope.space),deps);
    if(saved?.data.pwsOwnerDid!==ctx.signer.did||saved.data.pwsStage!=='connected')throw Error('Reconnect the owned Space in Manage Accounts before revoking.');
    return pwsRevokeStoredTestGrant(saved.data,id,deps);
}
async function pwsForgetReceivedDocument(id,deps){
    await pwsGetLibraryDocument(id,'recipient',deps);
    const key=pwsGrantRecordKey(id,'received');
    deps.assert();
    try{await deps.kv.remove(key);}catch{throw Error('Removal was not confirmed. Refresh the list; no automatic retry.');}
    deps.assert();
    if(await deps.kv.get(key))throw Error('Removal was not confirmed. Refresh the list.');
    deps.assert();
}

// Selection only: encrypted account records, no PWS fetch or peer disclosure.
async function pwsListOwnedShareSources(account,deps){
    const owner=await pwsGrantOwnerContext(account,deps),rows=await pwsListSavedDocuments(deps),seen=new Set(),result=[];
    for(const row of rows.sort((a,b)=>Number(b.state==='private')-Number(a.state==='private'))){
        if(row.state==='storage-unconfirmed'||row.role!=='owner'||row.owner!==owner.owner||pwsGrantTarget(row.url,true)!==owner.locator.url||seen.has(row.url))continue;
        seen.add(row.url);result.push({id:row.id,title:row.title,url:row.url});
    }
    deps.assert();return result;
}
// Re-wrap the original content key for an independently accepted recipient.
// Never PUT, overwrite, re-encrypt or change policy on the original resource.
async function pwsReshareEncryptedDocument(account,sourceId,recipient,recipientKey,deps,ttl=PWS_PILOT_TTL){
    deps.assert();pwsValidateGrantDuration(ttl,true);
    const {ctx,record,scope}=await pwsGetLibraryDocument(sourceId,'owner',deps);
    if(!PWS_GRANT_DID.test(recipient)||recipient===ctx.signer.did||scope.space!==account.instance||account.pwsOwnerDid!==ctx.signer.did)throw Error('Invalid owned document or recipient.');
    if(record.kind==='document'&&!await pwsGrantGet(ctx,sourceId,'stored'))throw Error('Private document storage is not confirmed.');
    const recipientRaw=pwsDocDecode(recipientKey,65);
    if(recipientRaw[0]!==4)throw Error('Invalid document exchange key.');
    await crypto.subtle.importKey('raw',recipientRaw,{name:'ECDH',namedCurve:'P-256'},false,[]);deps.assert();
    const base=await pwsPrivateStorageContext(account,deps,true),storage={...base,url:scope.url};
    const read=(url,anonymous=false)=>pwsPrivateStorageRequest(storage,'GET',url,anonymous);
    await pwsVerifyPrivateCollection(storage);
    pwsPrivateStatus(await read(scope.url+'/policy'),[404],'Resource policy not confirmed absent',scope.url);
    pwsPrivateStatus(await read(scope.url,true),[404],'Anonymous resource denial not confirmed',scope.url);
    const response=await read(scope.url);pwsPrivateStatus(response,[200],'Owner encrypted read not confirmed',scope.url);
    const body=await pwsReadEncryptedEnvelope(response,deps),raw=pwsDocDecode(record.ownerKey,32);
    try{
        // Confirm both signed digest and original key against the stored bytes.
        const document=await pwsDecryptOwnerRecord(record,raw,body);
        deps.assert();
        const capability=await pwsBuildTestGrant(ctx.signer,recipient,scope.url,Date.now(),true,ttl);
        const receipt=await pwsWrapDocumentReceipt(ctx.signer,capability,recipientKey,raw,record.kind==='document'?record.descriptor.digest:record.documentReceipt.digest);
        deps.assert();
        await pwsStoreTestGrant(account,receipt,deps,record.ownerKey,document.title);
        deps.assert();if(Date.now()>=Date.parse(capability.expires))throw Error('Grant expired before delivery.');
        return receipt;
    }finally{raw.fill(0);}
}

// One listing per immutable resource. Individual authorization records remain
// available for explicit grant management, never as duplicated document rows.
function pwsGroupDocumentRows(rows,account){
    const groups=new Map();
    for(const row of rows){
        if(account ? row.role!=='owner'||row.owner!==account.pwsOwnerDid||pwsGrantTarget(row.url,true)!==account.instance : row.role!=='recipient')continue;
        if(!groups.has(row.url))groups.set(row.url,[]);
        groups.get(row.url).push(row);
    }
    return [...groups.values()].map(records=>{
        const preferred=records.find(r=>r.state==='private')||records.find(r=>r.canOpen)||records[0];
        return {document:preferred,records};
    });
}

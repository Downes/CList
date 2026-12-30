// C03.5: independently encrypted, append-only owner grant records.
// The KV service receives opaque random record identifiers and ciphertext,
// never a recipient DID, resource URL or capability in plaintext.
const PWS_GRANT_RECORD_PREFIX='_pws_grant:';
function pwsGrantRecordKey(id,kind='issued'){
    if(typeof id!=='string'||id.length!==45||!new RegExp('^urn:uuid:'+PWS_GRANT_UUID+'$').test(id)||!['issued','attempted','revoked','received','document','stored'].includes(kind))
        throw Error('Invalid grant record identifier.');
    return PWS_GRANT_RECORD_PREFIX+id.slice(9)+':'+kind;
}
async function pwsGrantOwnerContext(account,deps){
    deps.assert();
    const locator=pwsSpaceLocator(account.instance);
    if(locator.origin!==PWS_HOSTED_ORIGIN||account.type!=='PWS'||account.pwsStage!=='connected'||locator.url!==account.instance)
        throw Error('Choose a connected hosted PWS Space.');
    const saved=await pwsReadSavedAccount(locator,deps);
    if(saved?.data.pwsOwnerDid!==account.pwsOwnerDid||saved.data.pwsStage!=='connected')throw Error('The saved Space changed. Reopen Manage Accounts.');
    await pwsRequireOwner(deps,account.pwsOwnerDid);
    const key=await pwsIdentityEncryptionKey(deps.storage);deps.assert();
    return {locator,key,owner:account.pwsOwnerDid,deps};
}
async function pwsGrantGet(ctx,id,kind,snapshot=null){
    const key=pwsGrantRecordKey(id,kind),{deps}=ctx;
    deps.assert();
    const row=snapshot?snapshot.get(key):await deps.kv.get(key);deps.assert();
    if(!row)return null;
    if(row.key!==key||typeof row.value!=='string')throw Error('Invalid saved PWS grant record.');
    const data=JSON.parse(await decryptWithKey(ctx.key,row.value));deps.assert();
    if(data?.version!==1||data.kind!==kind||data.id!==id||!Number.isFinite(Date.parse(data.at)))throw Error('The saved grant record is invalid.');
    return data;
}
async function pwsGrantAdd(ctx,id,kind,extra={}){
    const {deps}=ctx,key=pwsGrantRecordKey(id,kind);
    const data={version:1,kind,id,at:new Date().toISOString(),...extra};
    deps.assert();
    const value=await encryptWithKey(ctx.key,JSON.stringify(data));deps.assert();
    // Only add-if-absent. Independent markers are monotonic; no lost-update
    // race between different grants or a concurrent revocation and listing.
    try{await deps.kv.add(key,value);}catch(error){
        if(error.code==='AlreadyExists')throw Error('A saved grant operation already exists. Reopen the grant list; no automatic retry.');
        throw Error('Saving the grant record was not confirmed. Reopen the grant list; no automatic retry.');
    }
    deps.assert();
    const confirmed=await deps.kv.get(key);deps.assert();
    if(confirmed?.key!==key||confirmed.value!==value)throw Error('Saving the grant record could not be confirmed. No automatic retry.');
    return data;
}
async function pwsGrantValidateStored(ctx,record){
    if(!record||!record.capability||record.capability.id!==record.id)throw Error('Invalid saved capability.');
    const grant=record.capability,scope=await pwsValidateTestGrant(grant,grant.controller,record.encrypted===true);
    ctx.deps.assert();
    if(scope.owner!==ctx.owner||scope.space!==ctx.locator.url)throw Error('Grant does not belong to the selected Space.');
    return scope;
}
async function pwsStoreTestGrant(account,receipt,deps,ownerKey=null,documentTitle=null){
    const ctx=await pwsGrantOwnerContext(account,deps),grant=receipt.capability;
    if(receipt.encrypted===true&&(typeof ownerKey!=='string'||!/^[A-Za-z0-9+/]{43}=$/.test(ownerKey)))throw Error('Invalid owner document key.');
    await pwsGrantValidateStored(ctx,{id:grant.id,capability:grant,encrypted:receipt.encrypted===true});
    if(Date.now()>=Date.parse(grant.expires))throw Error('Grant expired before it could be saved. No grant was sent.');
    await pwsGrantAdd(ctx,grant.id,'issued',{capability:grant,...(receipt.encrypted===true?{encrypted:true,ownerKey,documentReceipt:receipt,...(typeof documentTitle==='string'?{documentTitle}: {})}: {})});
    deps.assert();
    if(Date.now()>=Date.parse(grant.expires))throw Error('Grant expired after it was saved. No grant was sent.');
}
/** @returns {Promise<CListPwsGrantSummary[]>} Owner-only list snapshot. */
async function pwsListTestGrants(account,deps){
    const ctx=await pwsGrantOwnerContext(account,deps);
    const rows=await deps.kv.list();deps.assert();
    if(!Array.isArray(rows))throw Error('Could not read saved PWS grants.');
    const result=[],snapshot=new Map();
    for(const row of rows){
        if(typeof row?.key!=='string'||!row.key.startsWith(PWS_GRANT_RECORD_PREFIX))continue;
        if(snapshot.has(row.key))throw Error('Duplicate grant record. Reopen the grant list.');
        snapshot.set(row.key,row);
    }
    for(const row of rows){
        const match=typeof row?.key==='string'&&new RegExp('^'+PWS_GRANT_RECORD_PREFIX+'('+PWS_GRANT_UUID+'):issued$').exec(row.key);
        if(!match)continue;
        const id='urn:uuid:'+match[1];
        const record=await pwsGrantGet(ctx,id,'issued',snapshot);
        if(!record)throw Error('The grant list changed. Refresh it.');
        // Other Spaces are independent. Do not render their grant details here.
        const scope=await pwsValidateTestGrant(record.capability,record.capability?.controller,record.encrypted===true);deps.assert();
        if(record.capability.id!==id)throw Error('Invalid saved capability identifier.');
        if(scope.space!==ctx.locator.url||scope.owner!==ctx.owner)continue;
        const attempted=await pwsGrantGet(ctx,id,'attempted',snapshot),revoked=await pwsGrantGet(ctx,id,'revoked',snapshot);
        if(revoked&&!attempted)throw Error('Invalid saved revocation record.');
        const expired=Date.now()>=Date.parse(record.capability.expires);
        result.push({id,recipient:record.capability.controller,url:scope.url,expires:record.capability.expires,
            state:revoked?'revoked':attempted?'uncertain':expired?'expired':'issued',canRevoke:!attempted&&!revoked});
    }
    deps.assert();return result.sort((a,b)=>b.expires.localeCompare(a.expires)||a.id.localeCompare(b.id));
}
async function pwsRevokeStoredTestGrant(account,id,deps){
    const ctx=await pwsGrantOwnerContext(account,deps);
    const record=await pwsGrantGet(ctx,id,'issued');
    await pwsGrantValidateStored(ctx,record);
    const revoked=await pwsGrantGet(ctx,id,'revoked');
    if(revoked)return {confirmed:true};
    if(await pwsGrantGet(ctx,id,'attempted'))throw Error('Revocation was already attempted and its outcome is unconfirmed. Check with the recipient or wait for the grant to expire.');
    // Persist intent before dispatch; concurrent tabs cannot each send.
    await pwsGrantAdd(ctx,id,'attempted');
    try{await pwsRevokeTestGrant(account,{capability:record.capability,encrypted:record.encrypted===true},deps);}
    catch(error){throw Error('Revocation not confirmed. No automatic retry; check with the recipient or wait for expiration. '+error.message);}
    try{await pwsGrantAdd(ctx,id,'revoked');}
    catch{throw Error('The PWS server confirmed revocation, but saving the confirmation was uncertain. Reopen the grant list; do not retry automatically.');}
    return {confirmed:true};
}

/// <reference path="../../core/clist-types.js" />
// Owner-authorized immutable private documents, independent of any recipient grant.
const pwsOwnedDocumentText=d=>JSON.stringify(['clist-pws-owned-document-v1',d.id,d.url,d.keyId,d.digest]);
async function pwsValidateOwnedDocument(ctx,record){
    const d=record?.descriptor;
    if(record?.kind!=='document'||record.encrypted!==true||!d||Object.keys(d).sort().join(',')!=='digest,id,keyId,signature,url'||
        d.id!==record.id||d.keyId!==ctx.signer.keyId)throw Error('Invalid owned document record.');
    const space=pwsGrantTarget(d.url,true);
    pwsDocDecode(d.digest,32);pwsDocDecode(record.ownerKey,32).fill(0);
    if(!await verifyPwsIdentityProof(ctx.signer.did,pwsOwnedDocumentText(d),d.signature))throw Error('Invalid owned document signature.');
    ctx.deps.assert();return {url:d.url,space,owner:ctx.signer.did};
}
async function pwsDecryptOwnerRecord(record,raw,body){
    return record.kind==='document'?pwsDecryptDocumentBody(record.descriptor.url,record.descriptor.keyId,record.descriptor.digest,raw,body):
        pwsDecryptDocumentWithKey(record.documentReceipt,raw,body);
}
async function pwsSavePrivateDocument(account,document,deps){
    deps.assert();const content=pwsDocValidateContent(document);
    if(pwsSpaceLocator(account.instance).origin!==PWS_HOSTED_ORIGIN)throw Error('Choose a connected hosted PWS Space.');
    const owner=await pwsGrantOwnerContext(account,deps),ctx=await pwsPrivateStorageContext(account,deps,true);
    const read=(target,anonymous=false)=>pwsPrivateStorageRequest(ctx,'GET',target,anonymous);
    pwsPrivateStatus(await read(ctx.locator.url+'policy'),[404],'Space policy not confirmed',ctx.locator.url);
    pwsPrivateStatus(await read(ctx.collection,true),[404],'Anonymous collection denial not confirmed',ctx.collection);
    const collection=await read(ctx.collection);
    if(collection.status===404)pwsPrivateStatus(await pwsPrivateStorageRequest(ctx,'POST',ctx.locator.url),[201],'Collection creation not confirmed',ctx.collection);
    else pwsPrivateStatus(collection,[200],'Owner collection access not confirmed',ctx.collection);
    await pwsVerifyPrivateCollection(ctx);
    pwsPrivateStatus(await read(ctx.url),[404],'Resource ID not available',ctx.url);
    pwsPrivateStatus(await read(ctx.url+'/policy'),[404],'Resource policy not confirmed absent',ctx.url);
    const raw=crypto.getRandomValues(new Uint8Array(32)),id='urn:uuid:'+crypto.randomUUID();
    try{
        const body=await pwsEncryptDocumentBody(raw,ctx.url,ctx.signer.keyId,content);
        const descriptor={id,url:ctx.url,keyId:ctx.signer.keyId,digest:await pwsDocDigest(body)};
        descriptor.signature=await ctx.signer.sign(pwsOwnedDocumentText(descriptor));
        deps.assert();
        await pwsGrantAdd(owner,id,'document',{encrypted:true,descriptor,ownerKey:pwsDocEncode(raw),documentTitle:content.title});
        deps.assert();
        pwsPrivateStatus(await pwsPrivateStorageRequest(ctx,'PUT',ctx.url,false,body),[201],'Encrypted document write not confirmed',ctx.url);
        const own=await read(ctx.url);pwsPrivateStatus(own,[200],'Owner encrypted read not confirmed',ctx.url);
        if(pwsDocCanonicalEnvelope(JSON.parse(await pwsReadEncryptedEnvelope(own,deps)))!==body)throw Error('Stored encrypted document does not match original.');
        pwsPrivateStatus(await read(ctx.url,true),[404],'Anonymous resource denial not confirmed',ctx.url);
        pwsPrivateStatus(await read(ctx.url+'/policy'),[404],'Resource policy not confirmed absent',ctx.url);
        await pwsVerifyPrivateCollection(ctx);
        await pwsGrantAdd(owner,id,'stored');
        deps.assert();return {id,url:ctx.url,title:content.title};
    }finally{raw.fill(0);}
}

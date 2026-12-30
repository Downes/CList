/// <reference path="../../core/clist-types.js" />
// C03.6: client-side encrypted UTF-8 document envelopes. No eager effects.
// Ephemeral P-256 ECDH, HKDF-SHA-256 and AES-256-GCM, a fresh random document
// key, authenticated context, and owner-signed receipt. No key directory.
const PWS_DOCUMENT_LIMIT=256*1024;
const PWS_ENVELOPE_LIMIT=400*1024;
const pwsDocEncode=bytes=>btoa(Array.from(bytes,b=>String.fromCharCode(b)).join(''));
function pwsDocDecode(value,size,max=size){
    if(typeof value!=='string'||value.length>Math.ceil(max/3)*4||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))throw Error('Invalid encrypted document encoding.');
    const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
    if(bytes.length<size||bytes.length>max||pwsDocEncode(bytes)!==value)throw Error('Invalid encrypted document length.');
    return bytes;
}
const pwsDocText=value=>new TextEncoder().encode(value);
/** @returns {Promise<CListPwsDocumentExchange>} */
async function pwsDocExchange(){
    const pair=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);
    return {key:pair.privateKey,publicKey:pwsDocEncode(new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey)))};
}
async function pwsDocWrapKey(privateKey,peerPublic,salt,context){
    const raw=pwsDocDecode(peerPublic,65);
    if(raw[0]!==4)throw Error('Invalid document exchange key.');
    const peer=await crypto.subtle.importKey('raw',raw,{name:'ECDH',namedCurve:'P-256'},false,[]);
    const shared=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:peer},privateKey,256));
    try{
        const source=await crypto.subtle.importKey('raw',shared,'HKDF',false,['deriveKey']);
        return await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:pwsDocText(context)},source,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    }finally{shared.fill(0);}
}
const pwsDocumentContentContext=(url,keyId)=>JSON.stringify(['clist-pws-document-content-v1',url,keyId]);
const pwsDocContentContext=grant=>pwsDocumentContentContext(grant.invocationTarget,grant.proof.verificationMethod);
const pwsDocContext=(grant,recipientKey,senderKey)=>JSON.stringify(['clist-pws-encrypted-document-v1',grant.id,grant.invocationTarget,grant.controller,grant.proof.verificationMethod,grant.expires,recipientKey,senderKey]);
const pwsDocSignatureText=(receipt)=>JSON.stringify(['clist-pws-document-receipt-v1',pwsDocContext(receipt.capability,receipt.recipientKey,receipt.senderKey),receipt.salt,receipt.wrapIv,receipt.wrappedKey,receipt.digest]);
async function pwsDocDigest(body){return pwsDocEncode(new Uint8Array(await crypto.subtle.digest('SHA-256',pwsDocText(body))));}
/** @param {CListPwsDocumentContent} document @returns {CListPwsDocumentContent} */
function pwsDocValidateContent(document){
    if(!document||typeof document.title!=='string'||document.title.length<1||document.title.length>255||typeof document.text!=='string'||document.text.includes('\0'))
        throw Error('Choose a UTF-8 text document under 256 KiB (including title and encoding).');
    const content={title:document.title,text:document.text};
    // Legacy title/text bodies remain readable. References in newer bodies are
    // included in the authenticated ciphertext and size limit.
    if(document.references!==undefined)content.references=portableDocumentReferences(document.references);
    if(pwsDocText(JSON.stringify(content)).length>PWS_DOCUMENT_LIMIT)throw Error('Choose a UTF-8 text document under 256 KiB (including title and references).');
    return content;
}
async function pwsWrapDocumentReceipt(signer,grant,recipientKey,raw,digest){
    const exchange=await pwsDocExchange(),salt=crypto.getRandomValues(new Uint8Array(32)),wrapIv=crypto.getRandomValues(new Uint8Array(12));
    const context=pwsDocContext(grant,recipientKey,exchange.publicKey);
    const wrap=await pwsDocWrapKey(exchange.key,recipientKey,salt,context);
    const wrapped=await crypto.subtle.encrypt({name:'AES-GCM',iv:wrapIv,additionalData:pwsDocText(context)},wrap,raw);
    const receipt={encrypted:true,capability:grant,recipientKey,senderKey:exchange.publicKey,salt:pwsDocEncode(salt),wrapIv:pwsDocEncode(wrapIv),wrappedKey:pwsDocEncode(new Uint8Array(wrapped)),digest};
    receipt.signature=await signer.sign(pwsDocSignatureText(receipt));
    return receipt;
}
async function pwsEncryptDocumentBody(raw,url,keyId,document){
    const content=pwsDocValidateContent(document),iv=crypto.getRandomValues(new Uint8Array(12));
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt']);
    const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:pwsDocText(pwsDocumentContentContext(url,keyId))},key,pwsDocText(JSON.stringify(content)));
    return JSON.stringify({version:1,iv:pwsDocEncode(iv),ciphertext:pwsDocEncode(new Uint8Array(data))});
}
async function pwsEncryptDocument(signer,grant,recipientKey,document){
    const raw=crypto.getRandomValues(new Uint8Array(32));
    try{
        const body=await pwsEncryptDocumentBody(raw,grant.invocationTarget,grant.proof.verificationMethod,document);
        const receipt=await pwsWrapDocumentReceipt(signer,grant,recipientKey,raw,await pwsDocDigest(body));
        return {body,receipt,ownerKey:pwsDocEncode(raw)};
    }finally{raw.fill(0);}
}
/** @param {CListPwsDocumentReceipt} receipt @param {string} recipient @param {CListPwsDocumentExchange} exchange */
async function pwsVerifyDocumentReceipt(receipt,recipient,exchange){
    if(!receipt||receipt.encrypted!==true||Object.keys(receipt).sort().join(',')!=='capability,digest,encrypted,recipientKey,salt,senderKey,signature,wrapIv,wrappedKey'||receipt.recipientKey!==exchange?.publicKey)
        throw Error('Invalid encrypted document receipt.');
    const scope=await pwsValidateTestGrant(receipt.capability,recipient,true);
    pwsDocDecode(receipt.senderKey,65);pwsDocDecode(receipt.recipientKey,65);pwsDocDecode(receipt.salt,32);
    pwsDocDecode(receipt.wrapIv,12);pwsDocDecode(receipt.wrappedKey,48);pwsDocDecode(receipt.digest,32);
    if(!await verifyPwsIdentityProof(scope.owner,pwsDocSignatureText(receipt),receipt.signature))throw Error('Invalid encrypted document signature.');
    return scope;
}
function pwsDocCanonicalEnvelope(value){
    if(!value||Object.keys(value).sort().join(',')!=='ciphertext,iv,version'||value.version!==1)throw Error('Invalid encrypted document envelope.');
    pwsDocDecode(value.iv,12);pwsDocDecode(value.ciphertext,16,PWS_DOCUMENT_LIMIT+16);
    return JSON.stringify({version:1,iv:value.iv,ciphertext:value.ciphertext});
}
async function pwsUnwrapDocumentKey(receipt,exchange){
    const context=pwsDocContext(receipt.capability,receipt.recipientKey,receipt.senderKey);
    const wrap=await pwsDocWrapKey(exchange.key,receipt.senderKey,pwsDocDecode(receipt.salt,32),context);
    const raw=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:pwsDocDecode(receipt.wrapIv,12),additionalData:pwsDocText(context)},wrap,pwsDocDecode(receipt.wrappedKey,48)));
    if(raw.length!==32){raw.fill(0);throw Error('Invalid document key.');}
    return raw;
}
async function pwsDecryptDocumentBody(url,keyId,digest,raw,body){
    const canonical=pwsDocCanonicalEnvelope(JSON.parse(body));
    if(await pwsDocDigest(canonical)!==digest)throw Error('Encrypted document digest mismatch.');
    const envelope=JSON.parse(canonical);
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
    const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:pwsDocDecode(envelope.iv,12),additionalData:pwsDocText(pwsDocumentContentContext(url,keyId))},key,pwsDocDecode(envelope.ciphertext,16,PWS_DOCUMENT_LIMIT+16));
    return pwsDocValidateContent(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
}
async function pwsDecryptDocumentWithKey(receipt,raw,body){
    return pwsDecryptDocumentBody(receipt.capability.invocationTarget,receipt.capability.proof.verificationMethod,receipt.digest,raw,body);
}
async function pwsDecryptDocument(receipt,exchange,body){
    const raw=await pwsUnwrapDocumentKey(receipt,exchange);
    try{return await pwsDecryptDocumentWithKey(receipt,raw,body);}
    finally{raw.fill(0);}
}
async function pwsReadEncryptedEnvelope(response,deps){
    if(response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw Error('Invalid encrypted document media type.');
    const reader=response.body?.getReader();if(!reader)throw Error('Encrypted response body is unavailable.');
    const bytes=new Uint8Array(PWS_ENVELOPE_LIMIT);let length=0;
    try{
        while(true){const {done,value}=await reader.read();deps.assert();if(done)break;
            if(length+value.length>bytes.length)throw Error('Encrypted document exceeds the size limit.');
            bytes.set(value,length);length+=value.length;}
    }finally{try{await reader.cancel();}catch{}reader.releaseLock();}
    return new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,length));
}
async function pwsIssueEncryptedDocument(account,recipient,recipientKey,document,deps,ttl=PWS_PILOT_TTL){
    deps.assert();pwsValidateGrantDuration(ttl,true);pwsDocValidateContent(document);
    if(recipient===account.pwsOwnerDid||!PWS_GRANT_DID.test(recipient)||pwsSpaceLocator(account.instance).origin!==PWS_HOSTED_ORIGIN)throw Error('Choose a hosted Space owned by a different identity.');
    const recipientRaw=pwsDocDecode(recipientKey,65);
    if(recipientRaw[0]!==4)throw Error('Invalid document exchange key.');
    await crypto.subtle.importKey('raw',recipientRaw,{name:'ECDH',namedCurve:'P-256'},false,[]);deps.assert();
    const ctx=await pwsPrivateStorageContext(account,deps,true),read=(target,anonymous=false)=>pwsPrivateStorageRequest(ctx,'GET',target,anonymous);
    pwsPrivateStatus(await read(ctx.locator.url+'policy'),[404],'Space policy not confirmed',ctx.locator.url);
    pwsPrivateStatus(await read(ctx.collection,true),[404],'Anonymous collection denial not confirmed',ctx.collection);
    const existing=await read(ctx.collection);
    if(existing.status===404)pwsPrivateStatus(await pwsPrivateStorageRequest(ctx,'POST',ctx.locator.url),[201],'Collection creation not confirmed',ctx.collection);
    else pwsPrivateStatus(existing,[200],'Owner collection access not confirmed',ctx.collection);
    await pwsVerifyPrivateCollection(ctx);
    pwsPrivateStatus(await read(ctx.url),[404],'Resource ID not available',ctx.url);
    pwsPrivateStatus(await read(ctx.url+'/policy'),[404],'Resource policy not confirmed absent',ctx.url);
    const capability=await pwsBuildTestGrant(ctx.signer,recipient,ctx.url,Date.now(),true,ttl);
    const {body,receipt,ownerKey}=await pwsEncryptDocument(ctx.signer,capability,recipientKey,document);
    // Retain the owner key under the account encryption key before remote PUT.
    await pwsStoreTestGrant(account,receipt,deps,ownerKey,document.title);
    deps.assert();
    pwsPrivateStatus(await pwsPrivateStorageRequest(ctx,'PUT',ctx.url,false,body),[201],'Encrypted document write not confirmed',ctx.url);
    const own=await read(ctx.url);pwsPrivateStatus(own,[200],'Owner encrypted read not confirmed',ctx.url);
    if(pwsDocCanonicalEnvelope(JSON.parse(await pwsReadEncryptedEnvelope(own,deps)))!==body)throw Error('Stored encrypted document does not match original.');
    pwsPrivateStatus(await read(ctx.url,true),[404],'Anonymous read denial not confirmed',ctx.url);
    pwsPrivateStatus(await read(ctx.url+'/policy'),[404],'Resource policy not confirmed absent',ctx.url);
    await pwsVerifyPrivateCollection(ctx);
    deps.assert();if(Date.now()>=Date.parse(capability.expires))throw Error('Grant expired before delivery.');
    return receipt;
}
async function pwsOpenEncryptedDocument(receipt,recipient,exchange,deps){
    deps.assert();const scope=await pwsVerifyDocumentReceipt(receipt,recipient,exchange);deps.assert();
    const expires=Date.parse(receipt.capability.expires);
    if(Date.now()>=expires)return {allowed:false};
    const signer=await pwsRequireOwner(deps,recipient);
    const guard={...deps,assert(){deps.assert();if(Date.now()>=expires)throw Error('Document grant expired.');}};
    const response=await pwsGrantRequest(signer,'GET',scope.url,receipt.capability,guard);
    if(response.status===404)return {allowed:false};
    pwsPrivateStatus(response,[200],'Encrypted document read failed',scope.url);
    const body=await pwsReadEncryptedEnvelope(response,guard);
    const document=await pwsDecryptDocument(receipt,exchange,body);guard.assert();
    return {allowed:true,document};
}

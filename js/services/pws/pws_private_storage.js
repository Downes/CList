/// <reference path="../../core/clist-types.js" />
// C03.2/C03.6: owner-authorized private storage boundary. Synthetic test HTML
// or an already encrypted JSON envelope; no chat, grants, or policy mutation.
const PWS_SHARED_COLLECTION = 'clist-shared';
const PWS_PRIVATE_TEST_MIME = 'text/html';
const PWS_PRIVATE_TEST_BODY = '<!doctype html><html lang="en"><meta charset="utf-8"><title>CList private storage test</title><h1>CList private storage test</h1><p>Synthetic test content. No personal data.</p></html>';

async function pwsPrivateStorageContext(account,deps,encrypted=false) {
    const locator=pwsSpaceLocator(account.instance);
    if(account.type!=='PWS'||account.pwsStage!=='connected'||!account.pwsOwnerDid||locator.url!==account.instance)
        throw Error('Choose a connected PWS account.');
    const saved=await pwsReadSavedAccount(locator,deps);
    if(saved?.data.pwsOwnerDid!==account.pwsOwnerDid||saved.data.pwsStage!=='connected')
        throw Error('The saved PWS connection changed. Reopen Manage Accounts.');
    const signer=await pwsRequireOwner(deps,account.pwsOwnerDid);
    await pwsDiscoverSpaceProvider(locator,deps,['metadata','collection-management','policy','listing']);
    await pwsReadOwnedSpace(locator,signer,deps);
    const collection=locator.url+PWS_SHARED_COLLECTION+'/';
    const id=encrypted?'encrypted-'+crypto.randomUUID()+'.json':'private-test-'+crypto.randomUUID()+'.html';
    return Object.freeze({locator,signer,collection,id,url:collection+id,deps});
}

async function pwsPrivateStorageRequest(ctx,method,target,anonymous=false,encryptedBody=null) {
    const {locator,collection,url,signer,deps}=ctx;
    const reads=[locator.url+'policy',collection,collection+'policy',url,url+'/policy'];
    if(!(method==='GET'&&reads.includes(target)||method==='POST'&&target===locator.url||method==='PUT'&&target===url)||
        anonymous&&(method!=='GET'||![collection,url].includes(target)))
        throw Error('Invalid private storage pilot request.');
    if(method==='PUT'&&((encryptedBody!==null)!==url.endsWith('.json')))throw Error('Private storage format mismatch.');
    let options={};
    if(method==='POST')options={body:JSON.stringify({id:PWS_SHARED_COLLECTION,type:['Collection'],name:'CList private shared content'}),contentType:'application/json'};
    if(method==='PUT')options={body:encryptedBody===null?PWS_PRIVATE_TEST_BODY:encryptedBody,contentType:encryptedBody===null?PWS_PRIVATE_TEST_MIME:'application/json',precondition:['If-None-Match','*']};
    const init=anonymous?pwsSetupRequest('GET'):await pwsSignNativeRequest(signer,method,target,options);
    init.referrerPolicy='no-referrer';
    deps.assert();
    let response;
    try{response=await deps.fetch(target,init);}
    catch{throw Error((method==='GET'?'Private storage read failed: ':'Private storage write outcome unknown: ')+target+'. Inspect before retrying.');}
    try{deps.assert();}
    catch(error){
        if(method!=='GET')throw Error('A private storage write was dispatched before the session changed: '+target+'. Inspect before retrying.');
        throw error;
    }
    return response;
}

function pwsPrivateStatus(response,expected,label,target) {
    if(!expected.includes(response.status))
        throw Error(label+' (HTTP '+response.status+'): '+target+'. Stopped; inspect before retrying.');
}

async function pwsVerifyPrivateCollection(ctx) {
    // PWS policies are inherited. This conservative pilot accepts only the
    // default-policy indicator (signed 404) at both levels. The server masks
    // denial and absence alike, so this alone is not proof of absence; also
    // check actual anonymous access. Never modify any policy.
    const read=(target,anonymous=false)=>pwsPrivateStorageRequest(ctx,'GET',target,anonymous);
    pwsPrivateStatus(await read(ctx.locator.url+'policy'),[404],'Space has an explicit or unconfirmed policy',ctx.locator.url+'policy');
    pwsPrivateStatus(await read(ctx.collection+'policy'),[404],'Collection has an explicit or unconfirmed policy',ctx.collection+'policy');
    pwsPrivateStatus(await read(ctx.collection),[200],'Owner collection access not confirmed',ctx.collection);
    pwsPrivateStatus(await read(ctx.collection,true),[404],'Anonymous collection denial not confirmed',ctx.collection);
}

/** Explicit synthetic storage pilot. Returns a local receipt; no grants. */
async function pwsRunPrivateStoragePilot(account,deps=pwsCaptureSetup()) {
    const ctx=await pwsPrivateStorageContext(account,deps);
    const read=(target,anonymous=false)=>pwsPrivateStorageRequest(ctx,'GET',target,anonymous);
    // Do not create anything in a Space with an explicit/inherited policy.
    pwsPrivateStatus(await read(ctx.locator.url+'policy'),[404],'Space has an explicit or unconfirmed policy',ctx.locator.url+'policy');
    pwsPrivateStatus(await read(ctx.collection,true),[404],'Anonymous collection denial not confirmed',ctx.collection);
    const ownerRead=await read(ctx.collection);
    if(ownerRead.status===404){
        pwsPrivateStatus(await pwsPrivateStorageRequest(ctx,'POST',ctx.locator.url),[201],'Collection creation not confirmed',ctx.collection);
    }else pwsPrivateStatus(ownerRead,[200],'Owner collection access not confirmed',ctx.collection);
    await pwsVerifyPrivateCollection(ctx);
    pwsPrivateStatus(await read(ctx.url),[404],'Resource identifier not available',ctx.url);
    pwsPrivateStatus(await read(ctx.url+'/policy'),[404],'Resource policy not confirmed absent',ctx.url+'/policy');
    // A fresh, conditional write. Never overwrite or retry automatically.
    pwsPrivateStatus(await pwsPrivateStorageRequest(ctx,'PUT',ctx.url),[201],'Private resource write not confirmed',ctx.url);
    try{
        const own=await read(ctx.url);
        pwsPrivateStatus(own,[200],'Owner resource read not confirmed',ctx.url);
        if(own.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!==PWS_PRIVATE_TEST_MIME||await own.text()!==PWS_PRIVATE_TEST_BODY)
            throw Error('Owner read did not preserve media type or contents.');
        deps.assert();
        pwsPrivateStatus(await read(ctx.url,true),[404],'Anonymous resource denial not confirmed',ctx.url);
        pwsPrivateStatus(await read(ctx.url+'/policy'),[404],'Resource policy not confirmed absent',ctx.url+'/policy');
        await pwsVerifyPrivateCollection(ctx);
    }catch(error){throw Error('Resource write accepted but private storage verification failed: '+ctx.url+'. '+error.message);}
    return {url:ctx.url,serviceId:ctx.id,mediaType:PWS_PRIVATE_TEST_MIME,ownerRead:true,anonymousDenied:true};
}

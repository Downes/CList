/// <reference path="../../core/clist-types.js" />
// Native HTML and plain text publication. Never alter an existing collection's policy.
const PWS_PUBLIC_COLLECTION='clist-published';
const PWS_PAGE_ID=/^page-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:html|txt)$/;

async function pwsPublicationContext(account,deps){
    const locator=pwsSpaceLocator(account.instance);
    if(account.type!=='PWS'||account.pwsStage!=='connected'||!account.pwsOwnerDid||locator.url!==account.instance)
        throw Error('Choose a connected PWS account.');
    const saved=await pwsReadSavedAccount(locator,deps);
    if(saved?.data.pwsOwnerDid!==account.pwsOwnerDid||saved.data.pwsStage!=='connected')
        throw Error('The saved PWS connection changed. Reopen Post.');
    const signer=await pwsRequireOwner(deps,account.pwsOwnerDid);
    await pwsDiscoverSpaceProvider(locator,deps,['metadata','collection-management','policy','listing']);
    await pwsReadOwnedSpace(locator,signer,deps);
    return {locator,signer,collection:locator.url+PWS_PUBLIC_COLLECTION+'/',deps};
}

async function pwsPublicationRequest(ctx,method,target,options={},anonymous=false){
    const {locator,collection,signer,deps}=ctx;
    const page=target.startsWith(collection)&&PWS_PAGE_ID.test(target.slice(collection.length));
    const allowed=method==='GET'&&(target===collection||page)||
        method==='POST'&&target===locator.url||
        method==='PUT'&&(target===collection+'policy'||page);
    if(!allowed||anonymous&&method!=='GET')throw Error('Invalid PWS publication target.');
    const init=anonymous?pwsSetupRequest('GET'):await pwsSignNativeRequest(signer,method,target,options);
    deps.assert();
    let response;
    try{response=await deps.fetch(target,init);}
    catch{throw Error(method==='GET'?'Could not read PWS resource: '+target:'PWS write outcome unknown: '+target+'. Inspect the destination before retrying.');}
    try{deps.assert();}
    catch(error){if(method!=='GET')throw Error('PWS write was dispatched before the session changed: '+target+'. Inspect the destination before retrying.');throw error;}
    return response;
}

function pwsPublicationStatus(response,expected,target){
    if(!expected.includes(response.status))throw Error('PWS returned HTTP '+response.status+' for '+target+'. Check the destination before retrying.');
}

async function pwsEnsurePublicCollection(ctx,allowCreate){
    const {collection,locator,deps}=ctx;
    const publicRead=await pwsPublicationRequest(ctx,'GET',collection,{},true);
    if(publicRead.status===200)return;
    if(publicRead.status!==404||!allowCreate)throw Error('The PWS publication collection is not publicly readable: '+collection);
    const ownerRead=await pwsPublicationRequest(ctx,'GET',collection);
    if(ownerRead.status===200)throw Error('The existing publication collection is private. CList will not change its policy: '+collection);
    pwsPublicationStatus(ownerRead,[404],collection);
    // Only a confirmed fresh collection may be made public. No policy changes
    // after a collision, uncertainty, or for an existing private collection.
    const created=await pwsPublicationRequest(ctx,'POST',locator.url,{
        body:JSON.stringify({id:PWS_PUBLIC_COLLECTION,type:['Collection'],name:'CList published web pages'}),contentType:'application/json'});
    pwsPublicationStatus(created,[201],locator.url);
    const empty=await pwsPublicationRequest(ctx,'GET',collection);
    pwsPublicationStatus(empty,[200],collection);
    const listing=await empty.json();deps.assert();
    if(!Array.isArray(listing.items)||listing.items.length!==0||listing.next)throw Error('The new collection is not confirmed empty. No policy was changed: '+collection);
    const policy=await pwsPublicationRequest(ctx,'PUT',collection+'policy',{
        body:JSON.stringify({type:'PublicCanRead'}),contentType:'application/json'});
    pwsPublicationStatus(policy,[201,204],collection+'policy');
    pwsPublicationStatus(await pwsPublicationRequest(ctx,'GET',collection,{},true),[200],collection);
}

async function pwsWritePublicPage(content,mimeType,account,{serviceId=null,deps=pwsCaptureSetup()}={}){
    const extension=mimeType==='text/html'?'.html':mimeType==='text/plain'?'.txt':null;
    if(!extension||typeof content!=='string'||!content.trim())throw Error('PWS web-page publication supports HTML and plain text only.');
    if(serviceId!==null&&(!PWS_PAGE_ID.test(serviceId)||!serviceId.endsWith(extension)))throw Error('Invalid PWS published page identifier or changed media type.');
    const ctx=await pwsPublicationContext(account,deps);
    await pwsEnsurePublicCollection(ctx,serviceId===null);
    const id=serviceId??'page-'+crypto.randomUUID()+extension;
    const url=ctx.collection+id;
    let precondition=['If-None-Match','*'];
    if(serviceId!==null){
        const existing=await pwsPublicationRequest(ctx,'GET',url);
        pwsPublicationStatus(existing,[200],url);
        const etag=existing.headers.get('ETag');
        if(!etag||!/^"[^"\r\n]+"$/.test(etag)||existing.headers.get('Content-Type')?.split(';')[0]!==mimeType)
            throw Error('PWS page cannot be safely overwritten: '+url);
        pwsPublicationStatus(await pwsPublicationRequest(ctx,'GET',url,{},true),[200],url);
        precondition=['If-Match',etag];
    }
    const result=await pwsPublicationRequest(ctx,'PUT',url,{body:content,contentType:mimeType,precondition});
    pwsPublicationStatus(result,serviceId===null?[201,204]:[200,204],url);
    let verified=false;
    try{
        const confirmed=await pwsPublicationRequest(ctx,'GET',url,{},true);
        verified=confirmed.status===200&&confirmed.headers.get('Content-Type')?.split(';')[0]===mimeType&&await confirmed.text()===content;
        deps.assert();
    }catch(error){throw Error('The page write was accepted but verification could not finish: '+url+'. '+error.message);}
    if(!verified)
        throw Error('The page write was accepted but public content could not be confirmed: '+url+'. Check the destination before retrying.');
    return {url,serviceId:id};
}

function pwsCreateWebPageAdapter(current){
    return {
        publish:(content,mimeType,_title,account)=>pwsWritePublicPage(content,mimeType,account,{deps:pwsCaptureSetup(current)}),
        update:(serviceId,content,mimeType,account)=>pwsWritePublicPage(content,mimeType,account,{serviceId,deps:pwsCaptureSetup(current)}),
    };
}

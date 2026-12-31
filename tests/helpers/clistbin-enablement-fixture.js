async function clistbinEnableError(run){try{await run();}catch(error){return error;}return null;}
// Stand-in for window.CList.serviceTokens: the adapter must send only a service token
// naming the instance origin, never the kvstore session token (service-tokens.test.cjs covers the real module).
function clistbinServiceTokens(C){const sent=[];C.serviceTokens={fetchWithServiceToken:(origin,url,init={})=>{sent.push({origin,url});if(new URL(url).origin!==origin)throw Error('Audience mismatch');return fetch(url,{...init,headers:{...init.headers,Authorization:'Bearer service-a'}});}};return sent;}
const clistbinEnablementCases=[
    ['configured loading omits unused CListBin code and coalesces duplicates',async check=>{
        for(const types of [[],['CListBin'],['CListBin','CListBin'],['CListBin','Bluesky']]){
            const f=accountLoadingFixture('CListBin',types);await f.start();
            check(f.loads().length===(types.includes('CListBin')?1:0),'Only configured code loads once');
            check(f.C.accounts.length===types.length,'Records preserved');
        }
    }],
    ['shared switch filters bin accounts without removing stored data',async check=>{
        const f=await serviceSettingsFixture(),guard=f.C.serviceAccess.capture('CListBin');
        f.C.accounts.push({key:'bin',value:JSON.stringify({type:'CListBin',permissions:'b',id:'secret'})});
        check(Array.from(f.root().querySelectorAll('button')).filter(node=>node.title==='Enable CListBin'||node.title==='Disable CListBin').length===1,'One CListBin switch');
        await f.click('CListBin');check(f.saved().disabledTypes.includes('CListBin')&&!guard.current(),'Encrypted policy and old lifetime');
        check(!findAccountByPermission('b')&&f.C.accounts.length===2,'Disabled destination hidden, account retained');
        await f.click('CListBin');check(!!findAccountByPermission('b')&&!guard.current(),'Fresh enabled destination');f.dispose();
    }],
    ['disabled create update and delete reject definitely before dispatch',async check=>{
        const f=await serviceSettingsFixture();await f.click('CListBin');let calls=0;globalThis.fetch=async()=>{calls++;};
        const adapter=f.C.binPublishers.CListBin,account={type:'CListBin',id:'secret'};
        for(const run of [()=>adapter.publish('{}','application/json','Title',account),()=>adapter.update('id','{}','application/json',account),()=>adapter.delete('id',account)]){
            const error=await clistbinEnableError(run);check(error?.code==='ServiceUseExpired'&&error.definite,'Definite rejection');
        }
        check(calls===0,'No service request');f.dispose();
    }],
    ['accepted create update and delete survive disablement without replay',async check=>{
        for(const mode of ['publish','update','delete']){
            const f=await serviceSettingsFixture(),gate=foundationGate();let calls=0;globalThis.fetch=async()=>{calls++;return gate.promise;};clistbinServiceTokens(f.C);
            const adapter=f.C.binPublishers.CListBin,account={type:'CListBin',id:'secret',instance:'https://bin.invalid'};
            const pending=mode==='publish'?adapter.publish('{}','application/json','Title',account):mode==='update'?adapter.update('accepted','{}','application/json',account):adapter.delete('accepted',account);
            await f.click('CListBin');gate.resolve({ok:true,json:async()=>({id:'accepted',url:'https://bin.invalid/accepted'})});const result=await pending;
            check(calls===1&&(mode==='delete'||result.url.includes('accepted')),'Accepted result returned once');f.dispose();
        }
    }],
    ['collection flatten cannot resume a retired bin target',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();let writes=0;
        const request={name:'Collection',identity:{id:'collection-id',key:'collection:key'},formatId:'json',items:[],publishedUrls:[],targets:[{key:'bin',account:{type:'CListBin',permissions:'b'}}]};
        const pending=runCollectionPublishingWorkflow(request,{captureService:type=>f.C.serviceAccess.capture(type),assertSession(){},flatten:()=>gate.promise,
            bins:{CListBin:{acceptedFormats:['json'],publish:async()=>{writes++;return{url:'https://bin.invalid/accepted'};}}},publishers:{},formats:{json:{serialize:()=> '{}',mimeType:'application/json',ext:'json'}},save(){},now:()=> 'now'});
        await f.click('CListBin');await f.click('CListBin');gate.resolve([]);const result=await pending;
        check(writes===0&&result.destinations[0].status==='failed','No retired collection write');
        check(result.publishedUrls.length===0,'No publication metadata invented');f.dispose();
    }],
    ['page workflow captures service before asynchronous preparation',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();let writes=0;
        const pending=clistbinEnableError(()=>runWebPagePublication({content:'{}',mimeType:'application/json',title:'Page',service:'CListBin'},'new',{
            account:{type:'CListBin'},captureService:type=>f.C.serviceAccess.capture(type),adapter:{publish:async()=>{writes++;return{url:'https://bin.invalid/accepted'};}},
            createId:()=> 'page-id',embedIdentity:text=>text,assertSession:()=>gate.promise,
        }));
        await f.click('CListBin');await f.click('CListBin');gate.resolve();
        check((await pending)?.code==='ServiceUseExpired'&&writes===0,'Original page target cannot revive');f.dispose();
    }],
    ['accepted page result survives metadata failure without another write',async check=>{
        const f=await serviceSettingsFixture();let writes=0;
        const result=await runWebPagePublication({content:'{}',mimeType:'application/json',title:'Page',service:'CListBin'},'new',{
            account:{type:'CListBin'},captureService:type=>f.C.serviceAccess.capture(type),assertSession(){},createId:()=> 'page-id',embedIdentity:text=>text,now:()=> 'now',
            adapter:{publish:async()=>{writes++;return {url:'https://bin.invalid/accepted',serviceId:'accepted'};}},saveRecord:async()=>{throw Error('Metadata failed');},
        });
        check(result.url==='https://bin.invalid/accepted'&&result.metadataError==='Metadata failed'&&writes===1,'Accepted URL and metadata error retained');f.dispose();
    }],
    ['confirmed remote delete permits metadata-only recovery while disabled',async check=>{
        const f=await serviceSettingsFixture();await f.click('CListBin');let removes=0,deletes=0;
        const page={kind:'page',pageKey:'page:one',id:'page-id',service:'CListBin',serviceId:'one',url:'https://bin.invalid/one',mimeType:'application/json',format:'JSON'};
        const result=await deleteMyPage(page,{remoteDeleted:true},{assertSession(){},list:async()=>[{key:page.pageKey,value:JSON.stringify(page)}],decrypt:async value=>JSON.parse(value),remove:async()=>{removes++;},deleteRemote:async()=>{deletes++;}});
        check(result.remoteDeleted&&result.metadataRemoved&&removes===1&&deletes===0,'Receipt recovery never repeats delete');f.dispose();
    }],
    ['default setup descriptor remains independent of optional adapter code',async check=>{
        let calls=0;globalThis.fetch=async()=>{calls++;};
        const descriptor=clistbinSetupAccount({PASTEBIN:'https://bin.invalid'});
        check(descriptor.key==='https://bin.invalid'&&descriptor.data.type==='CListBin'&&descriptor.data.permissions==='b','Existing setup descriptor preserved');
        check(clistbinSetupAccount({})===null&&calls===0,'Missing default has no side effect');
    }],
    ['catalogue sequence retains first receipt and stops after disable and re-enable',async check=>{
        const f=await serviceSettingsFixture();let calls=0;clistbinServiceTokens(f.C);
        f.C.storage.kv.list=async()=>[{key:'page:one',value:JSON.stringify({id:'page-id',url:'https://page.invalid',mimeType:'text/html',title:'Page'})}];
        globalThis.decryptKVJson=async(_key,value)=>JSON.parse(value);
        globalThis.fetch=async()=>{calls++;await f.click('CListBin');await f.click('CListBin');return{ok:true,json:async()=>({id:'accepted-opml',url:'https://bin.invalid/opml'})};};
        const error=await clistbinEnableError(()=>_updatePagesCatalog('token','key',{type:'CListBin',instance:'https://bin.invalid'},{throwOnError:true}));
        check(error?.code==='ServiceUseExpired'&&calls===1,'No later ActivityPub or replay: '+error?.message+' calls='+calls);
        check(error.catalogReceipt.opml.serviceId==='accepted-opml'&&_pagesCatalogLastReceipt.opml.url==='https://bin.invalid/opml'&&!error.catalogReceipt.metadataSaved,'Accepted catalogue receipt retained privately');f.dispose();
    }],
    ['adapter sends captured account endpoint with a service token, never the session token',async check=>{
        const f=await serviceSettingsFixture();let request;const sent=clistbinServiceTokens(f.C);
        globalThis.fetch=async(url,options)=>{request={url,options};return{ok:true,json:async()=>({id:'accepted',url:'https://bin.invalid/accepted'})};};
        await f.C.binPublishers.CListBin.publish('Body','text/plain','Title',{instance:'https://bin.invalid/'});
        check(request.url==='https://bin.invalid/'&&request.options.headers.Authorization==='Bearer service-a','Original endpoint with a service token');
        check(sent.length===1&&sent[0].origin==='https://bin.invalid'&&!JSON.stringify(request).includes('token-a'),'Token names the instance origin; session token not sent');
        const bad=await clistbinEnableError(()=>f.C.binPublishers.CListBin.publish('Body','text/plain','Title',{instance:'https://bin.invalid/sub'}));
        check(/plain https origin/.test(bad?.message)&&sent.length===1,'Non-origin instance refused before any request');
        check(JSON.parse(request.options.body).content==='Body'&&JSON.parse(request.options.body).mime_type==='text/plain','Existing request contract');f.dispose();
    }],
];

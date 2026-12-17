async function jsonbinEnableError(run){try{await run();}catch(error){return error;}return null;}
const jsonbinEnablementCases=[
    ['configured loading omits unused JSONBin code and coalesces duplicates',async check=>{
        for(const types of [[],['JSONBin'],['JSONBin','JSONBin'],['JSONBin','Bluesky']]){
            const f=accountLoadingFixture('JSONBin',types);await f.start();
            check(f.loads().length===(types.includes('JSONBin')?1:0),'Only configured code loads once');
            check(f.C.accounts.length===types.length,'Records preserved');
        }
    }],
    ['shared switch filters bin accounts without removing stored data',async check=>{
        const f=await serviceSettingsFixture(),guard=f.C.serviceAccess.capture('JSONBin');
        f.C.accounts.push({key:'bin',value:JSON.stringify({type:'JSONBin',permissions:'b',id:'secret'})});
        check(Array.from(f.root().querySelectorAll('button')).filter(node=>node.title==='Enable JSONBin'||node.title==='Disable JSONBin').length===1,'One JSONBin switch');
        await f.click('JSONBin');check(f.saved().disabledTypes.includes('JSONBin')&&!guard.current(),'Encrypted policy and old lifetime');
        check(!findAccountByPermission('b')&&f.C.accounts.length===2,'Disabled destination hidden, account retained');
        await f.click('JSONBin');check(!!findAccountByPermission('b')&&!guard.current(),'Fresh enabled destination');f.dispose();
    }],
    ['disabled create update and delete reject definitely before dispatch',async check=>{
        const f=await serviceSettingsFixture();await f.click('JSONBin');let calls=0;globalThis.fetch=async()=>{calls++;};
        const adapter=f.C.binPublishers.JSONBin,account={type:'JSONBin',id:'secret'};
        for(const run of [()=>adapter.publish('{}','application/json','Title',account),()=>adapter.update('id','{}','application/json',account),()=>adapter.delete('id',account)]){
            const error=await jsonbinEnableError(run);check(error?.code==='ServiceUseExpired'&&error.definite,'Definite rejection');
        }
        check(calls===0,'No service request');f.dispose();
    }],
    ['accepted create update and delete survive disablement without replay',async check=>{
        for(const mode of ['publish','update','delete']){
            const f=await serviceSettingsFixture(),gate=foundationGate();let calls=0;globalThis.fetch=async()=>{calls++;return gate.promise;};
            const adapter=f.C.binPublishers.JSONBin,account={type:'JSONBin',id:'secret'};
            const pending=mode==='publish'?adapter.publish('{}','application/json','Title',account):mode==='update'?adapter.update('accepted','{}','application/json',account):adapter.delete('accepted',account);
            await f.click('JSONBin');gate.resolve({ok:true,json:async()=>({metadata:{id:'accepted'}})});const result=await pending;
            check(calls===1&&(mode==='delete'||result.url.includes('accepted')),'Accepted result returned once');f.dispose();
        }
    }],
    ['collection flatten cannot resume a retired bin target',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();let writes=0;
        const request={name:'Collection',identity:{id:'collection-id',key:'collection:key'},formatId:'json',items:[],publishedUrls:[],targets:[{key:'bin',account:{type:'JSONBin',permissions:'b'}}]};
        const pending=runCollectionPublishingWorkflow(request,{captureService:type=>f.C.serviceAccess.capture(type),assertSession(){},flatten:()=>gate.promise,
            bins:{JSONBin:{acceptedFormats:['json'],publish:async()=>{writes++;return{url:'https://bin.invalid/accepted'};}}},publishers:{},formats:{json:{serialize:()=> '{}',mimeType:'application/json',ext:'json'}},save(){},now:()=> 'now'});
        await f.click('JSONBin');await f.click('JSONBin');gate.resolve([]);const result=await pending;
        check(writes===0&&result.destinations[0].status==='failed','No retired collection write');
        check(result.publishedUrls.length===0,'No publication metadata invented');f.dispose();
    }],
    ['page workflow captures service before asynchronous preparation',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();let writes=0;
        const pending=jsonbinEnableError(()=>runWebPagePublication({content:'{}',mimeType:'application/json',title:'Page',service:'JSONBin'},'new',{
            account:{type:'JSONBin'},captureService:type=>f.C.serviceAccess.capture(type),adapter:{publish:async()=>{writes++;return{url:'https://bin.invalid/accepted'};}},
            createId:()=> 'page-id',embedIdentity:text=>text,assertSession:()=>gate.promise,
        }));
        await f.click('JSONBin');await f.click('JSONBin');gate.resolve();
        check((await pending)?.code==='ServiceUseExpired'&&writes===0,'Original page target cannot revive');f.dispose();
    }],
    ['accepted page result survives metadata failure without another write',async check=>{
        const f=await serviceSettingsFixture();let writes=0;
        const result=await runWebPagePublication({content:'{}',mimeType:'application/json',title:'Page',service:'JSONBin'},'new',{
            account:{type:'JSONBin'},captureService:type=>f.C.serviceAccess.capture(type),assertSession(){},createId:()=> 'page-id',embedIdentity:text=>text,now:()=> 'now',
            adapter:{publish:async()=>{writes++;return {url:'https://bin.invalid/accepted',serviceId:'accepted'};}},saveRecord:async()=>{throw Error('Metadata failed');},
        });
        check(result.url==='https://bin.invalid/accepted'&&result.metadataError==='Metadata failed'&&writes===1,'Accepted URL and metadata error retained');f.dispose();
    }],
    ['confirmed remote delete permits metadata-only recovery while disabled',async check=>{
        const f=await serviceSettingsFixture();await f.click('JSONBin');let removes=0,deletes=0;
        const page={kind:'page',pageKey:'page:one',id:'page-id',service:'JSONBin',serviceId:'one',url:'https://bin.invalid/one',mimeType:'application/json',format:'JSON'};
        const result=await deleteMyPage(page,{remoteDeleted:true},{assertSession(){},list:async()=>[{key:page.pageKey,value:JSON.stringify(page)}],decrypt:async value=>JSON.parse(value),remove:async()=>{removes++;},deleteRemote:async()=>{deletes++;}});
        check(result.remoteDeleted&&result.metadataRemoved&&removes===1&&deletes===0,'Receipt recovery never repeats delete');f.dispose();
    }],
];

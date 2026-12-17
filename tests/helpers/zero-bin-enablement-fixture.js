async function zeroBinEnableError(run){try{await run();}catch(error){return error;}return null;}
const zeroBinEnablementCases=[
    ['configured loading omits unused 0x0 code and coalesces duplicates',async check=>{
        for(const types of [[],['0x0'],['0x0','0x0'],['0x0','Bluesky']]){
            const f=accountLoadingFixture('0x0',types);await f.start();
            check(f.loads().length===(types.includes('0x0')?1:0),'Only configured code loads once');
            check(f.C.accounts.length===types.length,'Records preserved');
        }
    }],
    ['shared switch filters bin accounts without removing stored data',async check=>{
        const f=await serviceSettingsFixture(),guard=f.C.serviceAccess.capture('0x0');
        f.C.accounts.push({key:'bin',value:JSON.stringify({type:'0x0',permissions:'b',id:'secret'})});
        check(Array.from(f.root().querySelectorAll('button')).filter(node=>node.title==='Enable 0x0'||node.title==='Disable 0x0').length===1,'One 0x0 switch');
        await f.click('0x0');check(f.saved().disabledTypes.includes('0x0')&&!guard.current(),'Encrypted policy and old lifetime');
        check(!findAccountByPermission('b')&&f.C.accounts.length===2,'Disabled destination hidden, account retained');
        await f.click('0x0');check(!!findAccountByPermission('b')&&!guard.current(),'Fresh enabled destination');f.dispose();
    }],
    ['disabled create update and delete reject definitely before dispatch',async check=>{
        const f=await serviceSettingsFixture();await f.click('0x0');let calls=0;globalThis.fetch=async()=>{calls++;};
        const adapter=f.C.binPublishers['0x0'],account={type:'0x0',id:'secret'};
        for(const run of [()=>adapter.publish('{}','application/json','Title',account),()=>adapter.update('id','{}','application/json',account),()=>adapter.delete('id',account)]){
            const error=await zeroBinEnableError(run);check(error?.code==='ServiceUseExpired'&&error.definite,'Definite rejection');
        }
        check(calls===0,'No service request');f.dispose();
    }],
    ['accepted upload survives disablement without replay',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();let calls=0;
        globalThis.fetch=async()=>{calls++;return gate.promise;};
        const pending=f.C.binPublishers['0x0'].publish('{}','application/json','Title',{});
        await f.click('0x0');gate.resolve({ok:true,text:async()=> '  https://0x0.st/accepted  '});const result=await pending;
        check(calls===1&&result.url==='https://0x0.st/accepted'&&result.serviceId===result.url,'Accepted anonymous URL retained once');f.dispose();
    }],
    ['unsupported update and delete stay definite without network',async check=>{
        const f=await serviceSettingsFixture();let calls=0;globalThis.fetch=async()=>{calls++;};
        for(const run of [()=>f.C.binPublishers['0x0'].update('id','{}','application/json',{}),()=>f.C.binPublishers['0x0'].delete('id',{})]){
            const error=await zeroBinEnableError(run);check(error?.definite&&error.message.includes('does not support')&&calls===0,'Unsupported operation is a definite no-write result');
        }f.dispose();
    }],
    ['anonymous multipart upload preserves content filename MIME and URL',async check=>{
        const f=await serviceSettingsFixture();let request;
        globalThis.fetch=async(url,options)=>{request={url,options};return {ok:true,text:async()=> 'https://0x0.st/accepted\n'};};
        const result=await f.C.binPublishers['0x0'].publish('<p>Body</p>','text/html','Example Title',{id:'unused-secret'});
        const file=request.options.body.get('file');
        check(request.url==='https://0x0.st'&&request.options.method==='POST'&&!request.options.headers,'Anonymous endpoint without credential header');
        check(file.name==='Example-Title'&&file.type==='text/html'&&await file.text()==='<p>Body</p>','Original multipart filename MIME and body');
        check(result.url==='https://0x0.st/accepted'&&result.serviceId===result.url,'Trimmed accepted URL and identity');f.dispose();
    }],
    ['collection flatten cannot resume a retired bin target',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();let writes=0;
        const request={name:'Collection',identity:{id:'collection-id',key:'collection:key'},formatId:'json',items:[],publishedUrls:[],targets:[{key:'bin',account:{type:'0x0',permissions:'b'}}]};
        const pending=runCollectionPublishingWorkflow(request,{captureService:type=>f.C.serviceAccess.capture(type),assertSession(){},flatten:()=>gate.promise,
            bins:{'0x0':{acceptedFormats:['json'],publish:async()=>{writes++;return{url:'https://bin.invalid/accepted'};}}},publishers:{},formats:{json:{serialize:()=> '{}',mimeType:'application/json',ext:'json'}},save(){},now:()=> 'now'});
        await f.click('0x0');await f.click('0x0');gate.resolve([]);const result=await pending;
        check(writes===0&&result.destinations[0].status==='failed','No retired collection write');
        check(result.publishedUrls.length===0,'No publication metadata invented');f.dispose();
    }],
    ['page workflow captures service before asynchronous preparation',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();let writes=0;
        const pending=zeroBinEnableError(()=>runWebPagePublication({content:'{}',mimeType:'application/json',title:'Page',service:'0x0'},'new',{
            account:{type:'0x0'},captureService:type=>f.C.serviceAccess.capture(type),adapter:{publish:async()=>{writes++;return{url:'https://bin.invalid/accepted'};}},
            createId:()=> 'page-id',embedIdentity:text=>text,assertSession:()=>gate.promise,
        }));
        await f.click('0x0');await f.click('0x0');gate.resolve();
        check((await pending)?.code==='ServiceUseExpired'&&writes===0,'Original page target cannot revive');f.dispose();
    }],
    ['accepted page result survives metadata failure without another write',async check=>{
        const f=await serviceSettingsFixture();let writes=0;
        const result=await runWebPagePublication({content:'{}',mimeType:'application/json',title:'Page',service:'0x0'},'new',{
            account:{type:'0x0'},captureService:type=>f.C.serviceAccess.capture(type),assertSession(){},createId:()=> 'page-id',embedIdentity:text=>text,now:()=> 'now',
            adapter:{publish:async()=>{writes++;return {url:'https://bin.invalid/accepted',serviceId:'accepted'};}},saveRecord:async()=>{throw Error('Metadata failed');},
        });
        check(result.url==='https://bin.invalid/accepted'&&result.metadataError==='Metadata failed'&&writes===1,'Accepted URL and metadata error retained');f.dispose();
    }],
    ['unsupported deletion keeps the saved-page record',async check=>{
        const f=await serviceSettingsFixture();let removes=0,calls=0;globalThis.fetch=async()=>{calls++;};
        const page={kind:'page',pageKey:'page:one',id:'page-id',service:'0x0',serviceId:'one',url:'https://0x0.st/one',mimeType:'application/json',format:'JSON'};
        const error=await zeroBinEnableError(()=>deleteMyPage(page,null,{assertSession(){},list:async()=>[{key:page.pageKey,value:JSON.stringify(page)}],decrypt:async value=>JSON.parse(value),remove:async()=>{removes++;},deleteRemote:id=>f.C.binPublishers['0x0'].delete(id,{})}));
        check(error?.definite&&removes===0&&calls===0,'Unsupported delete preserves metadata without remote request');f.dispose();
    }],
];

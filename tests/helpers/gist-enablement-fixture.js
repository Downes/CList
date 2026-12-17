async function gistEnableError(run){try{await run();}catch(error){return error;}return null;}
const gistEnablementCases=[
    ['configured loading omits unused Gist code and coalesces duplicates',async check=>{
        for(const types of [[],['Gist'],['Gist','Gist'],['Gist','Bluesky']]){
            const f=accountLoadingFixture('Gist',types);await f.start();
            check(f.loads().length===(types.includes('Gist')?1:0),'Only configured code loads once');
            check(f.C.accounts.length===types.length,'Records preserved');
        }
    }],
    ['shared switch filters bin accounts without removing stored data',async check=>{
        const f=await serviceSettingsFixture(),guard=f.C.serviceAccess.capture('Gist');
        f.C.accounts.push({key:'bin',value:JSON.stringify({type:'Gist',permissions:'b',id:'secret'})});
        check(Array.from(f.root().querySelectorAll('button')).filter(node=>node.title==='Enable Gist'||node.title==='Disable Gist').length===1,'One Gist switch');
        await f.click('Gist');check(f.saved().disabledTypes.includes('Gist')&&!guard.current(),'Encrypted policy and old lifetime');
        check(!findAccountByPermission('b')&&f.C.accounts.length===2,'Disabled destination hidden, account retained');
        await f.click('Gist');check(!!findAccountByPermission('b')&&!guard.current(),'Fresh enabled destination');f.dispose();
    }],
    ['disabled create update and delete reject definitely before dispatch',async check=>{
        const f=await serviceSettingsFixture();await f.click('Gist');let calls=0;globalThis.fetch=async()=>{calls++;};
        const adapter=f.C.binPublishers.Gist,account={type:'Gist',id:'secret'};
        for(const run of [()=>adapter.publish('{}','application/json','Title',account),()=>adapter.update('id','{}','application/json',account),()=>adapter.delete('id',account)]){
            const error=await gistEnableError(run);check(error?.code==='ServiceUseExpired'&&error.definite,'Definite rejection');
        }
        check(calls===0,'No service request');f.dispose();
    }],
    ['accepted create update and delete survive disablement without replay',async check=>{
        for(const mode of ['publish','update','delete']){
            const f=await serviceSettingsFixture(),gate=foundationGate();let calls=0;globalThis.fetch=async()=>{calls++;if(mode==='update'&&calls===1)return {ok:true,json:async()=>({files:{'original.json':{}}})};return gate.promise;};
            const adapter=f.C.binPublishers.Gist,account={type:'Gist',id:'secret'};
            const pending=mode==='publish'?adapter.publish('{}','application/json','Title',account):mode==='update'?adapter.update('accepted','{}','application/json',account):adapter.delete('accepted',account);
            await foundationFlush();await f.click('Gist');gate.resolve({ok:true,json:async()=>({id:'accepted',html_url:'https://gist.invalid/accepted',files:{'original.json':{raw_url:'https://gist.invalid/raw/accepted'}}})});const result=await pending;
            check(calls===(mode==='update'?2:1)&&(mode==='delete'||result.url.includes('accepted')),'Accepted result returned once');f.dispose();
        }
    }],
    ['collection flatten cannot resume a retired bin target',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();let writes=0;
        const request={name:'Collection',identity:{id:'collection-id',key:'collection:key'},formatId:'json',items:[],publishedUrls:[],targets:[{key:'bin',account:{type:'Gist',permissions:'b'}}]};
        const pending=runCollectionPublishingWorkflow(request,{captureService:type=>f.C.serviceAccess.capture(type),assertSession(){},flatten:()=>gate.promise,
            bins:{Gist:{acceptedFormats:['json'],publish:async()=>{writes++;return{url:'https://bin.invalid/accepted'};}}},publishers:{},formats:{json:{serialize:()=> '{}',mimeType:'application/json',ext:'json'}},save(){},now:()=> 'now'});
        await f.click('Gist');await f.click('Gist');gate.resolve([]);const result=await pending;
        check(writes===0&&result.destinations[0].status==='failed','No retired collection write');
        check(result.publishedUrls.length===0,'No publication metadata invented');f.dispose();
    }],
    ['page workflow captures service before asynchronous preparation',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();let writes=0;
        const pending=gistEnableError(()=>runWebPagePublication({content:'{}',mimeType:'application/json',title:'Page',service:'Gist'},'new',{
            account:{type:'Gist'},captureService:type=>f.C.serviceAccess.capture(type),adapter:{publish:async()=>{writes++;return{url:'https://bin.invalid/accepted'};}},
            createId:()=> 'page-id',embedIdentity:text=>text,assertSession:()=>gate.promise,
        }));
        await f.click('Gist');await f.click('Gist');gate.resolve();
        check((await pending)?.code==='ServiceUseExpired'&&writes===0,'Original page target cannot revive');f.dispose();
    }],
    ['accepted page result survives metadata failure without another write',async check=>{
        const f=await serviceSettingsFixture();let writes=0;
        const result=await runWebPagePublication({content:'{}',mimeType:'application/json',title:'Page',service:'Gist'},'new',{
            account:{type:'Gist'},captureService:type=>f.C.serviceAccess.capture(type),assertSession(){},createId:()=> 'page-id',embedIdentity:text=>text,now:()=> 'now',
            adapter:{publish:async()=>{writes++;return {url:'https://bin.invalid/accepted',serviceId:'accepted'};}},saveRecord:async()=>{throw Error('Metadata failed');},
        });
        check(result.url==='https://bin.invalid/accepted'&&result.metadataError==='Metadata failed'&&writes===1,'Accepted URL and metadata error retained');f.dispose();
    }],
    ['confirmed remote delete permits metadata-only recovery while disabled',async check=>{
        const f=await serviceSettingsFixture();await f.click('Gist');let removes=0,deletes=0;
        const page={kind:'page',pageKey:'page:one',id:'page-id',service:'Gist',serviceId:'one',url:'https://bin.invalid/one',mimeType:'application/json',format:'JSON'};
        const result=await deleteMyPage(page,{remoteDeleted:true},{assertSession(){},list:async()=>[{key:page.pageKey,value:JSON.stringify(page)}],decrypt:async value=>JSON.parse(value),remove:async()=>{removes++;},deleteRemote:async()=>{deletes++;}});
        check(result.remoteDeleted&&result.metadataRemoved&&removes===1&&deletes===0,'Receipt recovery never repeats delete');f.dispose();
    }],
    ['filename discovery cannot resume an expired update',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();let calls=0;
        globalThis.fetch=async()=>{calls++;return {ok:true,json:()=>gate.promise};};
        const pending=gistEnableError(()=>f.C.binPublishers.Gist.update('original','{}','application/json',{id:'secret'}));
        await foundationFlush();await f.click('Gist');await f.click('Gist');gate.resolve({files:{'existing.json':{}}});
        const error=await pending;check(error?.code==='ServiceUseExpired'&&error.definite,'Definite expiry after filename lookup');
        check(calls===1,'No PATCH after disabled lookup');f.dispose();
    }],
    ['update retains captured credentials filename and accepted raw URL',async check=>{
        const f=await serviceSettingsFixture(),account={id:'original-key'},calls=[];
        globalThis.fetch=async(_url,options)=>{calls.push(options);if(calls.length===1){account.id='replacement-key';return {ok:true,json:async()=>({files:{'original.txt':{}}})};}return {ok:true,json:async()=>({files:{'original.txt':{raw_url:'https://gist.invalid/raw/accepted'}}})};};
        const result=await f.C.binPublishers.Gist.update('original','new content','text/plain',account);
        check(calls.length===2&&calls.every(call=>call.headers.Authorization==='token original-key'),'Captured credential used for GET and PATCH');
        check(JSON.parse(calls[1].body).files['original.txt'].content==='new content'&&result.url==='https://gist.invalid/raw/accepted','Original filename and accepted URL retained');f.dispose();
    }],
    ['new Gist preserves public visibility filename and HTML URL fallback',async check=>{
        const f=await serviceSettingsFixture();let body;
        globalThis.fetch=async(_url,options)=>{body=JSON.parse(options.body);return{ok:true,json:async()=>({id:'accepted',html_url:'https://gist.invalid/accepted'})};};
        const result=await f.C.binPublishers.Gist.publish('{}','application/json','Example Title',{id:'secret'});
        check(body.public===true&&body.files['example-title.json'].content==='{}','Existing visibility and filename contract');
        check(result.url==='https://gist.invalid/accepted'&&result.serviceId==='accepted','Accepted HTML URL fallback');f.dispose();
    }],
];

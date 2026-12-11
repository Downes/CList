const wordPressImplementation={flow:window.CList.accountFlows.WordPress,publisher:window.CList.publishers.WordPress};
function wordPressEnabledFixture() {
    window.CList.accountFlows.WordPress=wordPressImplementation.flow;window.CList.startup=null;
    const f=wordPressSetupFixture(),requests=[],behavior={};
    globalThis.fetch=async(url,options)=>{
        requests.push({url,options});if(behavior.request)return behavior.request(url,options);
        return {ok:true,status:201,text:async()=>JSON.stringify(url.endsWith('/media')?{source_url:'https://blog.invalid/media/'+requests.length}:{link:'https://blog.invalid/post'})};
    };
    globalThis.derivePlainTitle=value=>value;globalThis.extractBaseUrl=value=>value;globalThis.extractAccountName=()=> 'writer';
    return {...f,requests,behavior,publish:(content='<p>Body</p>',options={})=>publishPost('https://blog.invalid','writer','private-password','Title',content,options)};
}
async function wordPressEnableError(operation){try{await operation();return null;}catch(error){return error;}}
const wordPressEnablementCases=[
    ['shared loading selects WordPress and deduplicates configured accounts',async check=>{
        for(const types of [[],['Discord'],['WordPress'],['WordPress','WordPress'],['WordPress','Bluesky']]){
            const f=accountLoadingFixture('WordPress',types);await f.start();
            check(f.loads().length===(types.includes('WordPress')?1:0),'Configured selection');
            await f.startup.ensureGroups();check(f.loads().length===(types.includes('WordPress')?1:0),'Shared load-once');
        }
        const guest=accountLoadingFixture('WordPress',[],true);await guest.start();check(guest.loads().length===0,'Guest omission');
    }],
    ['shared Services preference controls WordPress without deleting accounts',async check=>{
        const f=await serviceSettingsFixture();f.records.set('wp','test:'+JSON.stringify({type:'WordPress',permissions:'w',id:'password'}));
        f.C.accounts=await loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key'});
        const old=f.C.serviceAccess.capture('WordPress');check(!!f.button('WordPress'),'Shared switch discovered');await f.click('WordPress');
        check(f.saved().disabledTypes.includes('WordPress')&&!old.current(),'Flag and runtime guard disabled');
        check(f.C.accounts.length===2&&availableServiceAccounts(f.C.accounts).every(row=>JSON.parse(row.value).type!=='WordPress'),'Management records retained, actions filtered');
        await f.click('WordPress');check(f.C.serviceAccess.capture('WordPress').current()&&!old.current(),'Only fresh operations after re-enable');f.dispose();
    }],
    ['disabled WordPress cannot send API requests or start authorization',async check=>{
        const f=wordPressEnabledFixture();f.auth.enable(false);
        for(const run of [()=>f.publish(),()=>_wordpressRequest('https://blog.invalid/api',{method:'POST'}),
            ()=>wordPressImplementation.publisher.publish({instance:'https://blog.invalid',id:'password'},'Title','Body')])
            check((await wordPressEnableError(run))?.code==='ServiceUseExpired','Definite pre-dispatch rejection');
        check(await f.auth.start()===false&&f.auth.redirects.length===0&&f.auth.flows.size===0,'No authorization receipt or navigation');
        check(f.requests.length===0,'No API writes');f.dispose();
    }],
    ['authorization hashing and old setup controls expire across disable/re-enable',async check=>{
        const f=wordPressEnabledFixture(),gate=wordPressAuthGate();f.auth.behavior.hash=()=>gate.promise;f.input('blog.invalid');
        const pending=f.start();await oauthAccountFlush();f.auth.enable(false);f.auth.enable(true);gate.resolve();await pending;
        check(f.auth.redirects.length===0&&f.auth.flows.size===0,'Original authorization cannot redirect or persist');
        f.auth.behavior.hash=null;f.panel.open();f.input('blog.invalid');await f.start();
        check(f.auth.redirects.length===1,'Fresh setup lifetime authorizes normally');f.dispose();
    }],
    ['disabled validated callbacks remain unconsumed and do not install credentials',async check=>{
        const f=wordPressEnabledFixture();await f.auth.start();f.auth.complete(f.auth.search());f.auth.enable(false);
        check((await f.auth.pickup.pickup()).status==='failed','Shared pickup blocks disabled provider');
        check(f.auth.flows.size===1&&f.auth.account.writes.length===0,'Receipt retained; no account write');f.dispose();
    }],
    ['a pending validated callback loads an omitted WordPress handler before pickup',async check=>{
        const loading=accountLoadingFixture('WordPress');await loading.start();
        const f=wordPressEnabledFixture();await f.auth.start();const data=f.auth.complete(f.auth.search());let raw=JSON.stringify(data);
        const pickup=createOAuthCallbackController({...f.auth.deps,
            readResult:()=>raw,removeResult:()=>{raw=null;},readFlow:state=>f.auth.flows.get('flow:'+state),removeFlow:state=>f.auth.flows.delete('flow:'+state),
            captureService:()=>window.CList.serviceAccess.capture('WordPress'),
            prepare:(current,type)=>loading.startup.ensureAccountTypes([type],current)}, {failure:error=>{throw error;}});
        loading.behavior.script=async url=>{if(url==='wordpress.js')pickup.register('WordPress',wordPressAuthHandler);};
        check(loading.loads().length===0,'No WordPress code before callback preparation');
        check((await pickup.pickup()).status==='dispatched'&&loading.loads().length===1,'Trusted late handler prepared and dispatched');
        check(f.auth.account.writes.length===1&&raw===null,'Single account receipt, no callback replay');f.dispose();
    }],
    ['accepted post results survive disablement after dispatch',async check=>{
        const f=wordPressEnabledFixture(),gate=wordPressAuthGate();f.behavior.request=()=>gate.promise;
        const pending=f.publish();await oauthAccountFlush();check(f.requests.length===1,'Post sent once');f.auth.enable(false);
        gate.resolve({ok:true,status:201,text:async()=>JSON.stringify({link:'https://blog.invalid/accepted'})});
        check(await pending==='https://blog.invalid/accepted'&&f.requests.length===1,'Accepted URL retained without replay');f.dispose();
    }],
    ['disable between embedded media requests preserves accepted uploads and stops the post',async check=>{
        const f=wordPressEnabledFixture(),gate=wordPressAuthGate();f.behavior.request=()=>gate.promise;
        const content='<img src="data:image/png;base64,AA=="><img src="data:image/png;base64,AQ==">';
        const pending=wordPressEnableError(()=>f.publish(content));await oauthAccountFlush();check(f.requests.length===1,'First media upload sent');
        f.auth.enable(false);f.auth.enable(true);gate.resolve({ok:true,status:201,text:async()=>JSON.stringify({source_url:'https://blog.invalid/media/accepted'})});
        const error=await pending;check(error?.code==='ServiceUseExpired'&&f.requests.length===1,'No later upload or post');
        check(error.uploadedMedia?.[0]==='https://blog.invalid/media/accepted'&&error.message.includes('Check WordPress Posts and Media'),'Accepted media receipt and visible recovery guidance retained');f.dispose();
    }],
    ['media deduplication and successful HTML publication retain existing behavior',async check=>{
        const f=wordPressEnabledFixture();
        const url=await f.publish('<img src="data:image/png;base64,AA=="><img src="data:image/png;base64,AA==">');
        check(url==='https://blog.invalid/post'&&f.requests.length===2,'One unique upload and one post');
        check(JSON.parse(f.requests[1].options.body).content.includes('https://blog.invalid/media/1'),'Prepared HTML contains uploaded media URL');f.dispose();
    }],
    ['captured publication cannot resume after a policy round trip',async check=>{
        const f=wordPressEnabledFixture(),old=window.CList.serviceAccess.capture('WordPress');f.auth.enable(false);f.auth.enable(true);
        check((await wordPressEnableError(()=>f.publish('Body',{assertCurrent:old.assert})))?.code==='ServiceUseExpired'&&f.requests.length===0,'Shared workflow ownership reaches API boundary');
        check(await f.publish()==='https://blog.invalid/post','Fresh enabled post succeeds');f.dispose();
    }],
    ['disable after media preparation still preserves receipts at the final post boundary',async check=>{
        const f=wordPressEnabledFixture();
        const error=await wordPressEnableError(()=>f.publish('<img src="data:image/png;base64,AA==">',{
            onProgress:progress=>{if(progress.stage==='creating-post')f.auth.enable(false);}}));
        check(error?.code==='ServiceUseExpired'&&f.requests.length===1,'Final post dispatch is blocked after accepted media');
        check(error.uploadedMedia?.length===1&&error.message.includes('Check WordPress Posts and Media'),'Completed preparation receipts survive the final dispatch failure');f.dispose();
    }],
];

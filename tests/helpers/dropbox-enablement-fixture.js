async function dropboxEnabledFixture() {
    const f=await serviceSettingsFixture(),requests=[],behavior={};
    f.C.storage.kv.put=f.C.storage.kv.update;
    f.records.set('dropbox','test:'+JSON.stringify({type:'Dropbox',title:'Files',id:'old-token',refresh:'refresh-token',appKey:'app',folder:'/Original',permissions:'b',extension:{keep:true}}));
    f.C.accounts=await loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key'});
    globalThis.isRegistered=()=>true;
    globalThis.fetch=async(url,options={})=>{
        requests.push({url,options});if(behavior.request)return behavior.request(url,options);
        let data={},status=200;
        if(url.includes('get_metadata')){status=409;data={error:{'.tag':'path',path:{'.tag':'not_found'}}};}
        else if(url.includes('oauth2/token'))data={access_token:'new-token'};
        else if(url.endsWith('/upload'))data={id:'file-id',rev:'rev',path_display:'/Original/file.html'};
        else if(url.includes('list_folder'))data={entries:[],has_more:false};
        return {ok:status===200,status,json:async()=>data,text:async()=>url.endsWith('/download')?'file body':JSON.stringify(data)};
    };
    const scope=captureServicePreferenceScope({storeUrl:f.C.config.flaskSiteUrl,token:'token-a'});
    return {...f,requests,behavior,
        policy(enabled){publishServicePreferencePolicy(setServiceTypeEnabled(serviceTypePreferenceSnapshot().preferences,'Dropbox',enabled),scope);},
        capture:()=>captureDropboxSession(findAccountByType('Dropbox',{includeDisabled:true}),'b'),
    };
}
async function dropboxEnableError(operation){try{await operation();return null;}catch(error){return error;}}
const dropboxEnablementCases=[
    ['common callback pickup is independent of provider registration and scheduled once',async check=>{
        const C=window.CList,previous=C.startup,old=_oauthCallbackController,flag=OAuthClient._pickupRegistered,queued=[];let pickups=0;
        try{
            C.startup={afterFeatures:fn=>queued.push(fn)};_oauthCallbackController={pickup:async()=>{pickups++;}};OAuthClient._pickupRegistered=false;
            OAuthClient.ensureCallbackPickup();OAuthClient.ensureCallbackPickup();
            check(queued.length===1&&pickups===0,'One deferred common pickup without provider handlers');queued[0]();
            check(pickups===1,'Common startup callback executes pickup');
        }finally{C.startup=previous;_oauthCallbackController=old;OAuthClient._pickupRegistered=flag;}
    }],
    ['configured and duplicate Dropbox accounts use the common loading policy',async check=>{
        for(const types of [[],['Blogger'],['Dropbox'],['Dropbox','Dropbox'],['Dropbox','Bluesky']]){
            const f=accountLoadingFixture('Dropbox',types);await f.start();
            check(f.loads().length===(types.includes('Dropbox')?1:0),'Configured Dropbox selection');await f.startup.ensureGroups();
            check(f.loads().length===(types.includes('Dropbox')?1:0),'Shared load-once');
        }
    }],
    ['shared settings and typed lookup filter Dropbox without deleting management data',async check=>{
        const f=await dropboxEnabledFixture(),saver=f.C.savers.find(s=>s.label==='Save to Dropbox'),loader=f.C.loaders.find(s=>s.label==='Load from Dropbox');
        check(saver.visible()&&loader.visible(),'Existing Save/Load choices visible');await f.click('Dropbox');
        check(f.saved().disabledTypes.includes('Dropbox')&&!saver.visible()&&!loader.visible(),'Core save and typed lookup hide disabled choices');
        check(!findAccountByType('Dropbox')&&!!findAccountByType('Dropbox',{includeDisabled:true})&&f.C.accounts.length===2,'Explicit management lookup retains account');
        await f.click('Dropbox');check(saver.visible()&&loader.visible(),'Shared re-enable restores choices');f.dispose();
    }],
    ['disabled direct APIs and OAuth cannot contact Dropbox',async check=>{
        const f=await dropboxEnabledFixture();f.policy(false);
        const calls=[()=>_dropboxRefresh('app','refresh'),()=>_dropboxUpload('token','/Original','file','body'),()=>_dropboxFileExists('token','/Original','file'),
            ()=>_dropboxListFolder('token','/Original'),()=>_dropboxContinueFolder('token','cursor'),()=>_dropboxDownloadFile('token','/Original/file'),
            ()=>OAuthClient.login('Files','Dropbox','https://www.dropbox.com',{clientId:'app'})];
        for(const run of calls)check((await dropboxEnableError(run))?.code==='ServiceUseExpired','Definite pre-dispatch rejection');
        check(f.requests.length===0,'No service requests');f.dispose();
    }],
    ['captured sessions and setup controls never revive after re-enable',async check=>{
        const f=await dropboxEnabledFixture(),capture=f.capture(),setup=captureDropboxSetupSource();f.policy(false);f.policy(true);
        check((await dropboxEnableError(()=>assertDropboxSession(capture)))?.code==='ServiceUseExpired'&&!setup(),'Old service lifetime expired');
        check(assertDropboxSession(f.capture())&&captureDropboxSetupSource()(),'Fresh session/setup work');f.dispose();
    }],
    ['disabling during token refresh prevents credential persistence and replay',async check=>{
        const f=await dropboxEnabledFixture(),gate=foundationGate(),client=createDropboxRequestClient(f.capture());let attempts=0;
        f.behavior.request=()=>gate.promise;
        const pending=dropboxEnableError(()=>client.call(async()=>{attempts++;throw Object.assign(Error('Rejected'),{status:401});}));
        await foundationFlush();check(f.requests.length===1&&f.requests[0].url.includes('oauth2/token'),'One refresh request');
        f.policy(false);f.policy(true);gate.resolve({ok:true,json:async()=>({access_token:'new-token'})});
        check((await pending)?.code==='ServiceUseExpired'&&attempts===1&&f.writes.length===0,'No stale token save or operation replay');f.dispose();
    }],
    ['explicit 401 still refreshes once and retains extensions in the captured account',async check=>{
        const f=await dropboxEnabledFixture(),client=createDropboxRequestClient(f.capture());let attempts=0;
        const result=await client.call(async token=>{attempts++;if(token==='old-token')throw Object.assign(Error('Rejected'),{status:401});return token;});
        const data=JSON.parse(f.C.accounts.find(row=>row.key==='dropbox').value);
        check(result==='new-token'&&attempts===2&&f.writes.length===1,'Single confirmed-auth refresh and replay');
        check(data.extension.keep&&data.id==='new-token','Original account extensions and identity retained');f.dispose();
    }],
    ['folder continuation stops after the original lifetime expires',async check=>{
        const f=await dropboxEnabledFixture(),capture=f.capture(),client=createDropboxRequestClient(capture);
        f.behavior.request=async()=>{f.policy(false);f.policy(true);return {ok:true,json:async()=>({entries:[],has_more:true,cursor:'next'})};};
        const error=await dropboxEnableError(()=>listDropboxPickerFiles({assertCurrent:()=>assertDropboxSession(capture),
            list:()=>client.call(token=>_dropboxListFolder(token,'/Original')),next:cursor=>client.call(token=>_dropboxContinueFolder(token,cursor))}));
        check(error?.code==='ServiceUseExpired'&&f.requests.length===1,'No continuation from an old picker');f.dispose();
    }],
    ['overwrite choices cannot dispatch after disable and re-enable',async check=>{
        const f=await dropboxEnabledFixture(),capture=f.capture(),client=createDropboxRequestClient(capture),gate=foundationGate();
        const pending=dropboxEnableError(()=>runDropboxFileSave({name:'file.html',value:'body'}, {assertCurrent:()=>assertDropboxSession(capture),progress(){},
            exists:async()=>true,choose:()=>gate.promise,upload:(name,value,mode)=>client.call(token=>_dropboxUpload(token,'/Original',name,value,mode))}));
        await foundationFlush();f.policy(false);f.policy(true);gate.resolve('overwrite');
        check((await pending)?.code==='ServiceUseExpired'&&f.requests.length===0,'Old choice cannot upload');f.dispose();
    }],
    ['accepted upload receipt survives disablement while the request completes',async check=>{
        const f=await dropboxEnabledFixture(),capture=f.capture(),client=createDropboxRequestClient(capture),gate=foundationGate();f.behavior.request=()=>gate.promise;
        const pending=runDropboxFileSave({name:'file.html',value:'body'}, {assertCurrent:()=>assertDropboxSession(capture),progress(){},exists:async()=>false,
            upload:(name,value,mode)=>client.call(token=>_dropboxUpload(token,'/Original',name,value,mode))});
        await foundationFlush();check(f.requests.length===1,'Upload sent once');f.policy(false);
        gate.resolve({ok:true,json:async()=>({id:'accepted',rev:'revision',path_display:'/Original/file.html'})});const result=await pending;
        check(result.status==='saved'&&result.receipt.rev==='revision'&&f.requests.length===1,'Original accepted receipt returned without replay');f.dispose();
    }],
    ['validated callback pickup loads an omitted Dropbox provider before dispatch',async check=>{
        const loading=accountLoadingFixture('Dropbox');await loading.start();const f=await dropboxEnabledFixture();let raw=JSON.stringify({providerType:'Dropbox',flowState:'flow',issuer:'issuer'}),removed=0,dispatched=0;
        const receipt=JSON.stringify({phase:'exchanged',providerType:'Dropbox',issuer:'issuer',createdAt:1});
        const pickup=createOAuthCallbackController({capture:()=> 'session',current:()=>true,issuer:async()=> 'issuer',now:()=>2,
            readResult:()=>raw,removeResult:()=>{raw=null;},readFlow:()=>receipt,removeFlow:()=>removed++,log(){},
            captureService:()=>f.C.serviceAccess.capture('Dropbox'),prepare:(current,type)=>loading.startup.ensureAccountTypes([type],current)}, {failure:error=>{throw error;}});
        loading.behavior.script=async url=>{if(url==='dropbox.js')pickup.register('Dropbox',async()=>dispatched++);};
        check(loading.loads().length===0,'Provider initially omitted');check((await pickup.pickup()).status==='dispatched'&&loading.loads().length===1,'Shared callback prepares late provider');
        check(dispatched===1&&removed===1&&raw===null,'One validated dispatch and consumption');f.dispose();
    }],
    ['shared settings refresh idle file choices without replacing pending operations',async check=>{
        const f=await dropboxEnabledFixture(),previousSave=f.C.ui.saving,previousLoad=f.C.ui.editorControls;let saves=0,loads=0;
        try{
            f.C.ui.saving={isOpen:()=>true};f.C.ui.editorControls={isOpen:()=>true};f.C.state.saving={busy:false,phase:'ready'};f.C.state.editorControls={phase:'sources'};
            globalThis.populateSaveOptions=()=>saves++;globalThis.populateLoadOptions=()=>loads++;
            await f.click('Dropbox');check(saves===1&&loads===1,'Idle visible Save/Load lists refresh with policy');
            f.C.state.saving.busy=true;f.C.state.editorControls.phase='loading-source';await f.click('Dropbox');
            check(saves===1&&loads===1,'Pending save and loader UI are preserved');
            f.C.state.saving={busy:false,phase:'complete'};await f.click('Dropbox');
            check(saves===1,'Completed keep-open service forms and receipts are not replaced');
        }finally{f.C.ui.saving=previousSave;f.C.ui.editorControls=previousLoad;f.dispose();}
    }],
];

const localrssImplementation=window.CList.readers.LOCALRSS;
async function localrssEnabledFixture() {
    const f=await serviceSettingsFixture(),requests=[],behavior={};f.C.readers.LOCALRSS=localrssImplementation;
    f.records.set('rss','test:'+JSON.stringify({type:'LOCALRSS',title:'Feeds',permissions:'r',serviceUrl:'https://rss.invalid',database:'personal'}));
    f.C.accounts=await loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key'});
    const account=JSON.parse(f.C.accounts.find(row=>row.key==='rss').value);
    globalThis.fetch=async(url,options={})=>{
        requests.push({url,options});if(behavior.send)return behavior.send(url,options);
        let data=url.includes('/api/items')?[]:url.includes('/api/toggle')?{read:true,bookmarked:true}:{ok:true};
        return {ok:true,status:200,json:async()=>data,text:async()=> '<opml/>',blob:async()=>new Blob(['<opml/>'])};
    };
    const scope=captureServicePreferenceScope({storeUrl:f.C.config.flaskSiteUrl,token:'token-a'});
    return {...f,account,requests,behavior,policy(enabled){publishServicePreferencePolicy(setServiceTypeEnabled(serviceTypePreferenceSnapshot().preferences,'LOCALRSS',enabled),scope);}};
}
async function localrssEnableError(operation){try{await operation();return null;}catch(error){return error;}}
const localrssEnablementCases=[
    ['configured and duplicate LocalRSS accounts use shared loading selection',async check=>{
        for(const types of [[],['PublicFeed'],['LOCALRSS'],['LOCALRSS','LOCALRSS'],['LOCALRSS','Bluesky']]){
            const f=accountLoadingFixture('LOCALRSS',types);await f.start();
            check(f.loads().length===(types.includes('LOCALRSS')?1:0),'Configured personal reader selection');await f.startup.ensureGroups();
            check(f.loads().length===(types.includes('LOCALRSS')?1:0),'Shared load-once');
        }
    }],
    ['shared switch retains accounts while filtering personal-reader choices',async check=>{
        const f=await localrssEnabledFixture(),old=f.C.serviceAccess.capture('LOCALRSS');check(!!f.button('LOCALRSS'),'Core settings expose LocalRSS');
        await f.click('LOCALRSS');check(f.saved().disabledTypes.includes('LOCALRSS')&&!old.current(),'Flag and guard disabled');
        check(f.C.accounts.length===2&&!availableServiceAccounts(f.C.accounts).some(row=>JSON.parse(row.value).type==='LOCALRSS'),'Records retained, actions omitted');
        await f.click('LOCALRSS');check(f.C.serviceAccess.capture('LOCALRSS').current()&&!old.current(),'Only fresh operations after enable');f.dispose();
    }],
    ['disabled personal endpoints cannot probe, read, toggle, manage feeds or import OPML',async check=>{
        const f=await localrssEnabledFixture();f.policy(false);const deps={fetch,headers:{},FormData};
        const operations=[()=>_localrssProbeLocal(),()=>_localrssResolveServiceUrl({...f.account}),
            ()=>fetchLocalrssPage({account:f.account,kind:'items',filter:'all',limit:20},deps),
            ()=>toggleLocalrssEntry({account:f.account,entryId:1,action:'read'},deps),
            ()=>markLocalrssDatabaseRead(f.account,deps),()=>requestLocalrssFeed(f.account,'create',{url:'https://feed.invalid'},deps),
            ()=>importLocalrssOpml({account:f.account,mode:'newdb',newDbName:'new',file:new Blob(['<opml/>'])},deps),()=>exportLocalrssOpml(f.account,deps)];
        for(const run of operations)check((await localrssEnableError(run))?.code==='ServiceUseExpired','Definite pre-dispatch failure');
        check(f.requests.length===0,'No personal or local-probe request');f.dispose();
    }],
    ['local-first resolution keeps original ownership and rejects stale probe completion',async check=>{
        const f=await localrssEnabledFixture(),gate=foundationGate(),account={...f.account};f.behavior.send=()=>gate.promise;
        const pending=localrssEnableError(()=>_localrssResolveServiceUrl(account));f.policy(false);f.policy(true);gate.resolve({ok:true});
        check((await pending)?.code==='ServiceUseExpired'&&!account._effectiveServiceUrl,'Old probe cannot publish resolved state');
        f.behavior.send=null;await _localrssResolveServiceUrl(account);check(account._usingLocal&&account._effectiveServiceUrl==='http://localhost:8787','Fresh local-first resolution preserved');f.dispose();
    }],
    ['public feed requests and dynamic authentication remain independent',async check=>{
        const f=await localrssEnabledFixture();f.policy(false);
        const headers=_localrssAuthHeaders();check(headers.Authorization==='Bearer token-a'&&headers['X-Kvstore-Url']===f.C.config.flaskSiteUrl,'Shared header helper preserves issuing session');
        const result=await requestPublicFeedItems({database:'public',accountBase:'https://public.invalid',headers,feeds:[]},{fetch,escape:value=>value});
        check(result.items.length===0&&f.requests.length===1,'PublicFeed read still operates without personal LocalRSS');
        await publicFeedAccountRequest('https://public.invalid','/api/db_list');check(f.requests.length===2,'Independent PublicFeed editor transport remains available');f.dispose();
    }],
    ['row actions and OPML session callbacks expire permanently across re-enable',async check=>{
        const f=await localrssEnabledFixture(),id=bindLocalrssActions(1,{account:f.account,filter:'all'},{isAccountCurrent:()=>true},{}),session=captureLocalrssOpmlSession(()=>true);
        const button=document.createElement('button');document.body.appendChild(button);f.policy(false);f.policy(true);
        await localrssToggleRead(id,button);check(f.requests.length===0&&!session.isCurrent(),'Old row and OPML session cannot revive');
        const fresh=bindLocalrssActions(1,{account:f.account,filter:'all'},{isAccountCurrent:()=>true},{});await localrssToggleRead(fresh,button);
        check(f.requests.length===1,'Fresh explicit row action works');button.remove();f.dispose();
    }],
    ['accepted toggles retain results after disablement without replay',async check=>{
        const f=await localrssEnabledFixture(),gate=foundationGate();f.behavior.send=()=>gate.promise;
        const pending=toggleLocalrssEntry({account:f.account,entryId:1,action:'bookmark'},{fetch,headers:{}});f.policy(false);
        gate.resolve({ok:true,json:async()=>({bookmarked:true})});check((await pending).value&&f.requests.length===1,'Original accepted toggle result retained');f.dispose();
    }],
    ['accepted new-database import retains a private receipt after panel expiry',async check=>{
        const f=await localrssEnabledFixture(),gate=foundationGate(),old=f.C.ui.localrssOpml;let effects=0;
        const guard=f.C.serviceAccess.capture('LOCALRSS'),target={account:f.account,headers:{},current:()=>guard.current()};
        f.C.ui.localrssOpml={read:()=>({file:new Blob(['<opml/>']),mode:'newdb',newDbName:'New'}),busy(){},status(){},error(){effects++;},clearFile(){effects++;}};
        try{
            f.behavior.send=()=>gate.promise;const pending=_localrssImportOpml(target);f.policy(false);
            gate.resolve({ok:true,json:async()=>({ok:true,mode:'newdb',db:'accepted-db',imported:1,skipped:0})});await pending;
            check(target.opml.receipt.db==='accepted-db'&&target.opml.accepted.data.imported===1,'Accepted database/count receipt retained');
            check(effects===0&&f.writes.length===0&&f.requests.length===1,'Expired panel has no completion effects or automatic account write');
        }finally{f.C.ui.localrssOpml=old;f.dispose();}
    }],
    ['shared collection save keeps the original LocalRSS guard across flattening',async check=>{
        const f=await localrssEnabledFixture(),gate=foundationGate();
        globalThis.decryptKVJson=async(_key,value)=>JSON.parse(value.slice(5));globalThis._flattenForExport=async()=>{await gate.promise;return [];};
        const pending=localrssEnableError(()=>savePublicFeedCollection({key:'rss',type:'LOCALRSS',database:'personal',serviceUrl:f.account.serviceUrl},'Name',[],'id','token','key'));
        await foundationFlush();f.policy(false);f.policy(true);gate.resolve();
        check((await pending)?.code==='ServiceUseExpired'&&f.requests.length===0&&f.writes.length===0,'No stale collection API or metadata writes');f.dispose();
    }],
    ['shared collection opening cannot mount after an expired key wait',async check=>{
        const f=await localrssEnabledFixture(),gate=foundationGate();let mounts=0;
        globalThis.getEncKey=()=>gate.promise;globalThis._loadCollectionIntoEditor=async()=>mounts++;
        const pending=localrssEnableError(()=>openPublicFeedCollection('rss',{...f.account,collectionItems:'[]'}));
        f.policy(false);f.policy(true);gate.resolve('key');
        check((await pending)?.code==='ServiceUseExpired'&&mounts===0,'No expired editor mount');f.dispose();
    }],
    ['accepted collection membership remains visible in failure receipts after disablement',async check=>{
        const f=await localrssEnabledFixture();globalThis.decryptKVJson=async(_key,value)=>JSON.parse(value.slice(5));
        globalThis._flattenForExport=async()=>[];globalThis._parseCollectionOPML=()=>({items:[]});globalThis.collectionFormats={opml:{serialize:()=>'<opml/>'}};
        f.behavior.send=async url=>{
            if(url.includes('/api/opml_export'))return {ok:true,text:async()=>'<opml/>'};
            f.policy(false);f.policy(true);return {ok:true,json:async()=>({ok:true})};
        };
        const error=await localrssEnableError(()=>savePublicFeedCollection({key:'rss',type:'LOCALRSS',database:'personal',serviceUrl:f.account.serviceUrl},'Name',[],'id','token','key'));
        check(f.requests.length===2&&f.writes.length===0,'Accepted merge is not repeated or followed by stale metadata write');
        check(error.membershipReceipt?.merged&&error.message.includes('Review subscriptions'),'Accepted membership receipt and recovery guidance retained');f.dispose();
    }],
    ['collection subscription choices honor personal-service flags without hiding public feeds',async check=>{
        const f=await localrssEnabledFixture(),accounts=[...f.C.accounts,{key:'public',value:JSON.stringify({type:'PublicFeed',title:'Public'})}];
        f.C.readers.PublicFeed={editCollection:async()=>{}};
        check(addCollectionSubscriptions([],accounts).length===2,'Both personal and independent public collections offered');f.policy(false);
        const choices=addCollectionSubscriptions([],accounts);
        check(choices.length===1&&choices[0].feedSubscription.type==='PublicFeed'&&f.C.accounts.length===2,'Disabled personal collection hidden, public and management data retained');f.dispose();
    }],
];

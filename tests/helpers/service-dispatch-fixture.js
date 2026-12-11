// Production policy, social transports, publishing and OAuth; all effects mocked.
function dispatchGate() { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; }
async function dispatchFlush() { for (let i = 0; i < 12; i++) await Promise.resolve(); }
function dispatchFixture() {
    let preferences = createServiceTypePreferences(), responder;
    const requests = [], records = new Map(), navigations = [], warnings = [];
    const C = window.CList;
    C.config = {flaskSiteUrl:'https://kv.invalid'}; C.state = {username:'alice',authEpoch:0};
    C.keys = {ACCESS_TOKEN:'fixture-token',USERNAME:'fixture-user',OAUTH_STATE_PREFIX:'fixture-flow:'};
    C.isLocalMode = () => false;
    C.serviceAccess = createServiceAccessController({policy:()=>({phase:'ready',preferences}),
        captureOwner:()=>{const epoch=C.state.authEpoch;return()=>C.state.authEpoch===epoch;},types:['Mastodon','Bluesky']});
    getSiteSpecificCookie = (_site,key) => key===C.keys.USERNAME?'alice':'token';
    fingerprintOAuthIssuer = async () => 'issuer';
    OAuthProviders = {Mastodon:{name:'Mastodon',dynamicRegistration:true,registrationEndpoint:'/api/v1/apps',authorizationPath:'/oauth/authorize',scopes:'read write'}};
    OAuthStrategies = {detectRuntimeMode:()=> 'desktop-local'};
    sessionStorage = {setItem:(key,value)=>records.set(key,value),removeItem:key=>records.delete(key)};
    localStorage = {getItem:()=>null,setItem(){}};
    OAuthClient._generatePKCE = async () => ({codeVerifier:'fixture',codeChallenge:'fixture'});
    OAuthClient._randomState = () => 'state';
    window.location = {origin:'https://clist.invalid',set href(value){navigations.push(value);}};
    fetch = async (url,options={}) => {
        requests.push({url,options});
        if (responder) return responder(url,options);
        let data = {};
        if (url.includes('resolveHandle')) data = {did:'did:plc:alice'};
        else if (url.includes('plc.directory')) data = {service:[{id:'#atproto_pds',serviceEndpoint:'https://pds.invalid'}]};
        else if (url.includes('createSession')) data = {did:'did:plc:alice',accessJwt:'session'};
        else if (url.endsWith('/api/v1/instance')) data = {configuration:{statuses:{max_characters:500}}};
        else if (url.endsWith('/api/v1/apps')) data = {client_id:'client'};
        else if (url.endsWith('/api/v1/statuses')) data = {url:'https://mastodon.invalid/status/1'};
        else if (url.includes('createRecord')) data = {uri:'at://did:plc:alice/app.bsky.feed.post/1'};
        return {ok:true,status:200,json:async()=>data,headers:{get:()=>null}};
    };
    return {C,requests,records,navigations,warnings,
        disable(type,disabled=true){preferences=setServiceTypeEnabled(preferences,type,!disabled);C.serviceAccess.refresh();},
        respond(fn){responder=fn;},
        session:{accessToken:'session',did:'did:plc:alice',pds:'https://pds.invalid'},
        account:{type:'Bluesky',instance:'alice.test',id:'password',permissions:'w'},
        mastodon:{type:'Mastodon',instance:'https://mastodon.invalid',id:'token',permissions:'w'}};
}
async function dispatchFailure(operation) { try { await operation(); return null; } catch (error) { return error; } }
const serviceDispatchCases = [
    ['disabled direct boundaries perform no transport',async check=>{
        const f=dispatchFixture();f.disable('Mastodon');f.disable('Bluesky');
        const operations=[()=>publishMastodonStatus('token','https://mastodon.invalid','text'),()=>getCharacterLimit('https://mastodon.invalid'),
            ()=>requestMastodon(f.mastodon,'/api/v1/timelines/home'),()=>resolveBlueskyPds('alice.test'),
            ()=>createBlueskyAccountSession(f.account),()=>publishBlueskyRecord(f.session,'text'),
            ()=>blueskyReadJson(f.session,'app.bsky.feed.getTimeline'),
            ()=>toggleCapturedBlueskyRecord(f.session,{uri:'at://post',cid:'cid'},'favorite',null),
            ()=>OAuthClient.login('alice','Mastodon','https://mastodon.invalid')];
        for(const run of operations) check((await dispatchFailure(run))?.code==='ServiceUseExpired','Definite service rejection');
        check(f.requests.length===0&&f.records.size===0&&f.navigations.length===0,'No transport, flow persistence or navigation');
    }],
    ['Mastodon preparation cannot revive after a policy round trip',async check=>{
        const f=dispatchFixture(),gate=dispatchGate();
        f.respond(async()=>gate.promise);
        const pending=dispatchFailure(()=>publishMastodonStatus('token','https://mastodon.invalid','text'));
        f.disable('Mastodon');f.disable('Mastodon',false);
        gate.resolve({ok:true,json:async()=>({})});
        check((await pending)?.code==='ServiceUseExpired','Original publication guard expires');
        check(f.requests.length===1,'No status POST follows old metadata request');
    }],
    ['Bluesky resolution and authentication waits keep original authorization',async check=>{
        for(const boundary of ['resolveHandle','plc.directory','createSession']){
            const f=dispatchFixture(),gate=dispatchGate();let reached=false;
            f.respond(async url=>{
                if(url.includes(boundary)){reached=true;return gate.promise;}
                const data=url.includes('resolveHandle')?{did:'did:plc:alice'}:{service:[{id:'#atproto_pds',serviceEndpoint:'https://pds.invalid'}]};
                return {ok:true,json:async()=>data};
            });
            const pending=dispatchFailure(()=>f.C.publishers.Bluesky.publish(f.account,'','text'));
            await dispatchFlush();check(reached,'Reached selected preparation boundary');
            const count=f.requests.length;f.disable('Bluesky');f.disable('Bluesky',false);
            gate.resolve({ok:true,json:async()=>boundary==='resolveHandle'?{did:'did:plc:alice'}:boundary==='plc.directory'?
                {service:[{id:'#atproto_pds',serviceEndpoint:'https://pds.invalid'}]}:{accessJwt:'session',did:'did:plc:alice'}});
            check((await pending)?.code==='ServiceUseExpired','Old authentication chain cannot publish');
            check(f.requests.length===count,'No subsequent service request');
        }
    }],
    ['accepted social POST receipts survive later disablement',async check=>{
        for(const type of ['Mastodon','Bluesky']){
            const f=dispatchFixture(),gate=dispatchGate();let sent=false;
            f.respond(async(url,options)=>{
                if(options.method==='POST'){sent=true;return gate.promise;}
                return {ok:true,json:async()=>({})};
            });
            const pending=type==='Mastodon'?publishMastodonStatus('token','https://mastodon.invalid','text'):publishBlueskyRecord(f.session,'text');
            await dispatchFlush();check(sent,'POST already dispatched');f.disable(type);
            gate.resolve({ok:true,json:async()=>({url:'https://mastodon.invalid/status/1',uri:'at://did:plc:alice/app.bsky.feed.post/1'})});
            check(typeof await pending==='string','Accepted publication URL retained');
            check(f.requests.filter(item=>item.options.method==='POST').length===1,'No write replay');
        }
    }],
    ['multi-request reader helpers expire between requests',async check=>{
        for(const type of ['Mastodon','Bluesky']){
            const f=dispatchFixture(),gate=dispatchGate();f.respond(async()=>gate.promise);
            const pending=dispatchFailure(()=>type==='Mastodon'?readMastodonPage(f.mastodon,{kind:'user',value:'alice'}):fetchCapturedBlueskyFeeds(f.session,'pinned'));
            f.disable(type);f.disable(type,false);
            gate.resolve({ok:true,headers:{get:()=>null},json:async()=>type==='Mastodon'?{id:'alice'}:
                {preferences:[{$type:'app.bsky.actor.defs#savedFeedsPrefV2',items:[{pinned:true,value:'at://feed'}]}]}});
            check((await pending)?.code==='ServiceUseExpired','Old multi-request operation expires');
            check(f.requests.length===1,'Second lookup is not dispatched');
        }
    }],
    ['ordinary and collection workflows capture all targets before waits',async check=>{
        for(const collection of [false,true]){
            const f=dispatchFixture(),gate=dispatchGate();let calls=0;
            const captureService=type=>f.C.serviceAccess.capture(type);
            const publishers={First:{publish:async()=>{await gate.promise;return 'https://first.invalid/post';}},Bluesky:{publish:async()=>{calls++;return 'https://bsky.invalid/post';}}};
            let pending;
            if(collection) pending=runCollectionPublishingWorkflow({name:'Collection',identity:{id:'id'},items:[],publishedUrls:[],formatId:'text',targets:
                [{key:'first',account:{type:'First',permissions:'w'}},{key:'bsky',account:{type:'Bluesky',permissions:'w'}}]},
                {publishers,bins:{},formats:{text:{serialize:()=> 'text'}},flatten:async()=>{await gate.promise;return [];},assertSession(){},now:()=> 'now',save:async()=>{},captureService});
            else pending=runPublishingWorkflow({title:'Title',content:'text',references:[],selectedAccountKeys:['first','bsky']},
                {accounts:[{key:'first',value:JSON.stringify({type:'First',permissions:'w'})},{key:'bsky',value:JSON.stringify({type:'Bluesky',permissions:'w'})}],publishers,parseAccount:row=>JSON.parse(row.value),toText:value=>value,captureService});
            f.disable('Bluesky');f.disable('Bluesky',false);gate.resolve();const outcome=await pending;
            check(calls===0,'Later social destination is not dispatched');
            check(outcome.destinations.find(item=>item.key==='bsky').status==='failed','Blocked destination reports failure');
            check(outcome.destinations.find(item=>item.key==='first').status==='published','Other accepted destination remains recorded');
        }
    }],
    ['OAuth start keeps authorization across binding and registration waits',async check=>{
        for(const boundary of ['hash','registration']){
            const f=dispatchFixture(),gate=dispatchGate();
            if(boundary==='hash')fingerprintOAuthIssuer=async()=>{await gate.promise;return 'issuer';};
            else f.respond(async()=>gate.promise);
            const pending=dispatchFailure(()=>OAuthClient.login('alice','Mastodon','https://mastodon.invalid'));
            await dispatchFlush();const count=f.requests.length;
            f.disable('Mastodon');f.disable('Mastodon',false);
            gate.resolve({ok:true,json:async()=>({client_id:'client'})});
            check(!!await pending,'Expired authorization rejects');
            check(f.requests.length===count&&f.records.size===0&&f.navigations.length===0,'No later request, flow or redirect');
        }
    }],
    ['callback pickup preserves unconsumed receipts after policy expiry',async check=>{
        for(const boundary of ['disabled','hash','ready']){
            const f=dispatchFixture(),gate=dispatchGate();let dispatches=0,removed=0;
            const data={providerType:'Mastodon',issuer:'issuer',flowState:'flow'};
            const receipt=JSON.stringify({phase:'exchanged',providerType:'Mastodon',issuer:'issuer',createdAt:1});
            const controller=createOAuthCallbackController({readResult:()=>JSON.stringify(data),readFlow:()=>receipt,
                removeResult:()=>removed++,removeFlow:()=>removed++,capture:()=> 'session',current:()=>true,
                issuer:async()=>{if(boundary==='hash')await gate.promise;return 'issuer';},
                prepare:async()=>{if(boundary==='ready')await gate.promise;return true;},now:()=>2,log(){},
                captureService:type=>f.C.serviceAccess.capture(type)},{failure:()=>{}});
            controller.register('Mastodon',async()=>dispatches++);
            if(boundary==='disabled')f.disable('Mastodon');
            const pending=controller.pickup();await dispatchFlush();
            if(boundary!=='disabled'){f.disable('Mastodon');f.disable('Mastodon',false);}gate.resolve();
            check((await pending).status!=='dispatched','Expired callback is not dispatched');
            check(dispatches===0&&removed===0,'Credential handler and one-shot records untouched');
        }
    }],
    ['fresh enabled social publications still succeed',async check=>{
        const f=dispatchFixture();
        check(!!await f.C.publishers.Mastodon.publish(f.mastodon,'','text'),'Enabled Mastodon publisher');
        check(!!await f.C.publishers.Bluesky.publish(f.account,'','text'),'Enabled Bluesky publisher');
    }],
    ['disabling after callback dispatch expires later credential preparation',async check=>{
        const f=dispatchFixture(),gate=dispatchGate();let entered=false,writes=0;
        const controller=createOAuthCallbackController({readResult:()=>JSON.stringify({providerType:'Mastodon',issuer:'issuer',flowState:'flow'}),
            readFlow:()=>JSON.stringify({phase:'exchanged',providerType:'Mastodon',issuer:'issuer',createdAt:1}),
            removeResult(){},removeFlow(){},capture:()=> 'session',current:()=>true,issuer:async()=> 'issuer',
            now:()=>2,log(){},captureService:type=>f.C.serviceAccess.capture(type)},{failure(){}});
        controller.register('Mastodon',async(_data,context)=>{entered=true;await gate.promise;if(context.isCurrent())writes++;});
        const pending=controller.pickup();await dispatchFlush();check(entered,'Callback handler entered once');
        f.disable('Mastodon');f.disable('Mastodon',false);gate.resolve();await pending;
        check(writes===0,'Original callback ownership cannot authorize a later credential write');
    }],
];

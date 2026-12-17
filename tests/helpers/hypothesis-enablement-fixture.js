const hypothesisEnableHook=window.CList.accountHooks.Hypothesis;
async function hypothesisEnableError(run){try{await run();}catch(error){return error;}return null;}
async function hypothesisEnabledFixture(){
    const f=await serviceSettingsFixture();f.C.accountHooks.Hypothesis=hypothesisEnableHook;
    window._getFollowedDids=async()=>new Set();
    return {...f,account:{type:'Hypothesis',instance:'https://hypothes.is',username:'Alice',apiKey:'secret'}};
}
const hypothesisEnablementCases=[
    ['configured loading and duplicates use the shared coordinator',async check=>{
        for(const types of [[],['Hypothesis'],['Hypothesis','Hypothesis'],['Hypothesis','Bluesky']]){
            const f=accountLoadingFixture('Hypothesis',types);await f.start();
            check(f.loads().length===(types.includes('Hypothesis')?1:0),'Configured code loads once');
            check(f.C.accounts.length===types.length,'Stored account records preserved');
        }
    }],
    ['shared control retains records and filters write choices',async check=>{
        const f=await hypothesisEnabledFixture(),guard=f.C.serviceAccess.capture('Hypothesis');
        f.C.accounts.push({key:'hypothesis',value:JSON.stringify(f.account)});
        check(Array.from(f.root().querySelectorAll('button')).filter(node=>node.title==='Enable Hypothesis'||node.title==='Disable Hypothesis').length===1,'Exactly one control');
        await f.click('Hypothesis');check(f.saved().disabledTypes.includes('Hypothesis')&&!guard.current(),'Encrypted disable and expired capture');
        check(availableServiceAccounts(f.C.accounts).length===1&&writableAnnotationEditorAccounts(f.C.accounts,parseAccountValue).length===0&&f.C.accounts.length===2,'Disabled actions hidden, account retained');
        await f.click('Hypothesis');check(!guard.current()&&f.C.serviceAccess.capture('Hypothesis').current(),'Fresh use after enable');f.dispose();
    }],
    ['disabled profile discovery reading and creation never reach transport',async check=>{
        const f=await hypothesisEnabledFixture();let calls=0;globalThis.fetch=async()=>{calls++;throw Error('Unexpected request');};
        await f.click('Hypothesis');
        const operations=[()=>hypothesisEnableHook.prepareSave(f.account),()=>_hypothesisCollectUsers(f.account),()=>window.hypothesisFetch(f.account,'https://target.invalid'),()=>window.hypothesisBatchCheck(f.account,['https://target.invalid']),()=>window.hypothesisFeedFetch(f.account),()=>window.hypothesisCreate(f.account,{target_url:'https://target.invalid'}),()=>readAnnotationRecords(f.account,{url:'https://target.invalid'}),()=>ensureAnnotationReadService(f.account)];
        for(const run of operations){const error=await hypothesisEnableError(run);check(error?.code==='ServiceUseExpired'&&error.definite,'Definite rejection before service request');}
        check(calls===0,'No request while disabled');f.dispose();
    }],
    ['profile response cannot validate an expired account intent',async check=>{
        const f=await hypothesisEnabledFixture(),gate=foundationGate();globalThis.fetch=async()=>gate.promise;
        const pending=hypothesisEnableError(()=>hypothesisEnableHook.prepareSave(f.account));
        await f.click('Hypothesis');await f.click('Hypothesis');gate.resolve({ok:true,json:async()=>({userid:'acct:Alice@hypothes.is'})});
        check((await pending)?.code==='ServiceUseExpired','Expired profile validation rejected');f.dispose();
    }],
    ['follow discovery wait cannot launch later DID or search requests',async check=>{
        const f=await hypothesisEnabledFixture(),gate=foundationGate();let calls=0;
        window._getFollowedDids=()=>gate.promise;globalThis.fetch=async()=>{calls++;};
        const pending=hypothesisEnableError(()=>window.hypothesisFetch(f.account,'https://target.invalid'));
        await f.click('Hypothesis');await f.click('Hypothesis');gate.resolve(new Set(['did:web:identity.invalid:users:Bob']));
        check((await pending)?.code==='ServiceUseExpired'&&calls===0,'Old followed-user wait never resumes');f.dispose();
    }],
    ['DID response expiry stops annotation searches',async check=>{
        const f=await hypothesisEnabledFixture(),gate=foundationGate();let calls=0;
        window._getFollowedDids=async()=>new Set(['did:web:identity.invalid:users:Bob']);globalThis.fetch=async()=>{calls++;return gate.promise;};
        const pending=hypothesisEnableError(()=>window.hypothesisFeedFetch(f.account));await foundationFlush();
        check(calls===1,'Original DID request started');await f.click('Hypothesis');
        gate.resolve({ok:true,json:async()=>({service:[{type:'AnnotationService',serviceEndpoint:'https://hypothes.is/users/Bob'}]})});
        check((await pending)?.code==='ServiceUseExpired'&&calls===1,'No search after expired DID result');f.dispose();
    }],
    ['late search and count responses cannot return data after disable and re-enable',async check=>{
        for(const mode of ['fetch','batch','feed']){
            const f=await hypothesisEnabledFixture(),gate=foundationGate();let calls=0;globalThis.fetch=async()=>{calls++;return gate.promise;};
            const pending=hypothesisEnableError(()=>mode==='fetch'?window.hypothesisFetch(f.account,'https://target.invalid'):mode==='batch'?window.hypothesisBatchCheck(f.account,['https://target.invalid']):window.hypothesisFeedFetch(f.account));
            await foundationFlush();check(calls===1,'Search dispatched once');await f.click('Hypothesis');await f.click('Hypothesis');
            gate.resolve({ok:true,json:async()=>({rows:[],total:1})});check((await pending)?.code==='ServiceUseExpired','Expired search data rejected');f.dispose();
        }
    }],
    ['discovered read explicitly loads the shared group with original ownership',async check=>{
        const f=await hypothesisEnabledFixture(),gate=foundationGate();let groups,calls=0;
        f.C.startup.ensureGroups=async ids=>{if(ids===null)return true;groups=ids;await gate.promise;return true;};
        globalThis.fetch=async()=>{calls++;return {ok:true,json:async()=>({rows:[]})};};
        const pending=hypothesisEnableError(()=>readAnnotationRecords({...f.account,apiKey:'',_did:'did:web:identity.invalid:users:Alice'},{url:'https://target.invalid'}));
        await f.click('Hypothesis');await f.click('Hypothesis');gate.resolve();
        check((await pending)?.code==='ServiceUseExpired'&&calls===0&&groups[0]==='hypothesis','Shared loader cannot revive original read');
        const rows=await readAnnotationRecords({...f.account,apiKey:''},{url:'https://target.invalid'});
        check(Array.isArray(rows)&&calls===1,'Fresh discovered read works without configured account');f.dispose();
    }],
    ['disabled discovered sources cannot reintroduce Hypothesis into annotation choices',async check=>{
        const f=await hypothesisEnabledFixture(),original=_getFederatedAnnotationAccounts;
        globalThis._getFederatedAnnotationAccounts=async()=>[{...f.account,apiKey:'',_did:'did:web:identity.invalid:users:Alice'}];
        f.C.accounts=[{key:'native',value:JSON.stringify({type:'Annotate',instance:'https://native.invalid'})}];
        check((await _allAnnotationAccounts()).length===2,'Native and discovered Hypothesis sources offered');
        await f.click('Hypothesis');const accounts=await _allAnnotationAccounts();
        check(accounts.length===1&&accounts[0].type==='Annotate','Native annotations remain available while Hypothesis is disabled');
        await f.click('Hypothesis');check((await _allAnnotationAccounts()).length===2,'Fresh discovered source available again');
        globalThis._getFederatedAnnotationAccounts=original;f.dispose();
    }],
    ['accepted annotation retains privacy and receipt while later targets stop',async check=>{
        const f=await hypothesisEnabledFixture();let calls=0,body;
        globalThis.fetch=async(_url,options)=>{calls++;body=JSON.parse(options.body);await f.click('Hypothesis');await f.click('Hypothesis');return {ok:true,json:async()=>({id:'accepted',uri:'https://target.invalid/1',links:{html:'https://hypothes.is/a/accepted'}})};};
        const result=await runAnnotationOperation(f.account,{body:'Private note',visibility:'private',tags:['tag'],targets:[{url:'https://target.invalid/1'},{url:'https://target.invalid/2'}]},captureAnnotationSession());
        check(result.created===1&&result.failed===1&&calls===1,'Accepted first receipt retained, later write stopped');
        check(body.permissions.read[0]==='acct:Alice@hypothes.is'&&result.results[0].annotationUrl==='https://hypothes.is/a/accepted','Private permissions and accepted URL preserved');f.dispose();
    }],
];

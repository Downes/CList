// Real public-account and DID workflows; storage, crypto and publication simulated.
async function runOrcidDidChecks(check){
    const uri='https://orcid.org/0000-0002-1825-0097',other='https://orcid.org/0000-0001-5109-3700';
    const key={kty:'OKP',crv:'Ed25519',x:'fixture-public'},didKey='did:key:fixture';
    let profile={id:'did:web:fixture',verificationMethod:[{publicKeyJwk:key}],alsoKnownAs:[didKey,'https://example.invalid/keep',other],service:[{id:'custom',type:'Custom',extra:'keep'}]},current=true,writes=0,publishes=0;
    const records=new Map([['orcid',JSON.stringify({type:'ORCID',title:'My ORCID',orcidId:uri.slice(18),clientId:'APP-private-fixture',privateExtension:'PRIVATE-KEEP',public:false})]]);
    const aliases=didAccountAliasHandlers(window.CList.accountHooks);
    const session={storeUrl:'https://fixture.invalid',username:'fixture',token:'fixture-token',local:false};
    const deps={aliasHandlers:aliases,catalogKey:'fixture-catalog',assertCurrent(){if(!current)throw Error('expired');},
        list:async()=>[...records].map(([key,value])=>({key,value})),get:async name=>records.has(name)?{key:name,value:records.get(name)}:null,
        getIdentityKey:async()=>({value:'fixture-key-cipher'}),getKey:async()=> 'key',decrypt:async(key,value)=>value,encrypt:async(key,value)=>value,
        derive:async()=>({publicKeyJwk:key,didKey}),fetch:async()=>({ok:true,json:async()=>structuredClone(profile)}),
        update:async(name,value)=>{writes++;records.set(name,value);},publish:async payload=>{publishes++;profile={...profile,service:payload.service,alsoKnownAs:[didKey,...payload.alsoKnownAs]};return{};}
    };
    const result=await readDidPublicAccounts(deps);check(result.items.length===1&&result.items[0].type==='ORCID','ORCID participates in shared Public Accounts');
    check(!result.items[0].public,'private by default');
    const snapshot=value=>({panelId:1,revision:1,items:[{key:'orcid',public:value,sourceValue:records.get('orcid')}]});
    const plan=await prepareDidAccountUpdate(snapshot(true),session,deps);
    check(!writes&&!publishes,'preparation never writes');check(plan.payload.alsoKnownAs.includes(uri),'canonical profile alias prepared');
    check(plan.payload.alsoKnownAs.includes(other)&&plan.payload.alsoKnownAs.includes('https://example.invalid/keep'),'unrelated aliases preserved');
    check(plan.payload.service.length===1&&plan.payload.service[0].id==='custom','ORCID not invented as a publishing service');
    const publicJson=JSON.stringify(plan.payload);check(!publicJson.includes('APP-private-fixture')&&!publicJson.includes('PRIVATE-KEEP')&&!publicJson.includes('fixture-token'),'private account fields excluded');
    await applyDidAccountUpdate(plan,session,deps);check(writes===1&&publishes===1,'shared save/publication execute once');
    check(JSON.parse(records.get('orcid')).public===true,'existing public flag persisted');
    check(JSON.parse(records.get('orcid')).privateExtension==='PRIVATE-KEEP','stored account extensions preserved');
    check(profile.alsoKnownAs.includes(uri),'published alias present');
    const remove=await prepareDidAccountUpdate(snapshot(false),session,deps);await applyDidAccountUpdate(remove,session,deps);
    check(!profile.alsoKnownAs.includes(uri)&&profile.alsoKnownAs.includes(other),'uncheck removes selected alias only');
    check(writes===2&&publishes===2,'uncheck uses normal update path');
    records.set('orcid',JSON.stringify({type:'ORCID',orcidId:'invalid',public:false}));
    const invalid=await readDidPublicAccounts(deps);check(!invalid.items.length&&invalid.warnings.length===1,'invalid identity skipped with warning');
    let rejected=false;try{await prepareDidAccountUpdate(snapshot(true),session,deps);}catch{rejected=true;}check(rejected&&writes===2&&publishes===2,'invalid iD cannot dispatch publication');
    current=false;let stale=false;try{await applyDidAccountUpdate(plan,session,deps);}catch{stale=true;}check(stale&&writes===2&&publishes===2,'expired session rejects writes');
}

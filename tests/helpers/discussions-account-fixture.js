// Actual account schema/resolver/catalogue/utilities; KV reads are mocked.
const directorySchema=window.CList.schemas.Discussions;
const directoryCatalog=window.CList.serviceCatalog;
function directoryAccountFixture(accounts=[]){
    const calls=[];let token='captured-token';
    window.getSiteSpecificCookie=(_url,key)=>key==='token'?token:'fixture-user';
    window.CList={schemas:{Discussions:directorySchema},serviceCatalog:directoryCatalog,accounts,
        state:{},keys:{ACCESS_TOKEN:'token',USERNAME:'username'},config:{flaskSiteUrl:'https://store.invalid'},defaults:{DISCUSSIONS:'https://default.invalid'}};
    window.getAccounts=async url=>{calls.push(url);return [];};
    const record=(instance,type='Discussions')=>({key:instance,value:JSON.stringify({type,instance,permissions:'d',title:'Directory'})});
    return {C:window.CList,calls,record,token:value=>token=value};
}
const discussionsAccountCases=[
    ['generic directory discovery works without Chat or PeerJS',async check=>{
        const f=directoryAccountFixture();
        check(f.C.serviceCatalog.getAccountType('Discussions').label==='Room directory','common catalogue recognition');
        check(directorySchema.type==='Discussions'&&directorySchema.instanceFromKey===true,'existing schema identity');
        check(directorySchema.kvKey.label==='Room directory URL','existing endpoint field');
        check(directorySchema.fields.find(field=>field.key==='permissions').default==='d','existing directory permission');
        check(!f.C.readers&&!f.C.publishers&&!window.Peer,'discovery needs no transport or reader/publisher registration');
    }],
    ['configured account resolves without a KV read',async check=>{
        const f=directoryAccountFixture();f.C.accounts=[f.record('https://configured.invalid')];
        check(await getDiscussionsUrl()==='https://configured.invalid','configured endpoint preferred');
        check(f.calls.length===0,'existing accounts reused');
        check(Object.keys(f.C.state).length===0,'no credentials or account data added to presentation state');
    }],
    ['empty registry loads existing storage and resolves returned account',async check=>{
        const f=directoryAccountFixture();let finish;
        window.getAccounts=url=>{f.calls.push(url);return new Promise(resolve=>finish=resolve);};
        const pending=getDiscussionsUrl();
        check(f.calls[0]==='https://store.invalid','configured KV endpoint');
        finish([f.record('https://stored.invalid')]);
        check(await pending==='https://stored.invalid','actual asynchronous resolver uses returned directory');
        check(f.C.accounts.length===0,'resolver does not replace account registry');
    }],
    ['unrelated or missing endpoint retains configured default fallback',async check=>{
        const f=directoryAccountFixture();f.C.accounts=[f.record('https://other.invalid','Other')];
        check(await getDiscussionsUrl()==='https://default.invalid','unrelated account ignored');
        f.C.accounts=[f.record('')];check(await getDiscussionsUrl()==='https://default.invalid','empty endpoint falls back');
        f.C.accounts=[];check(await getDiscussionsUrl()==='https://default.invalid','no stored account falls back');
        check(f.calls.length===1,'storage consulted only for empty registry');
    }],
    ['corrupt records and failed storage preserve legacy fallback',async check=>{
        const f=directoryAccountFixture();f.C.accounts=[{key:'broken',value:'invalid'},f.record('https://valid.invalid')];
        check(await getDiscussionsUrl()==='https://valid.invalid','actual safe parser skips corrupt record');
        f.C.accounts=[];window.getAccounts=async()=>{throw Error('storage unavailable');};
        check(await getDiscussionsUrl()==='https://default.invalid','existing read-failure fallback');
        check(Object.keys(f.C.state).length===0,'no operation captures in public state');
    }],
];

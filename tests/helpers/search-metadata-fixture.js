// Shared controller checks: script delivery and views are mocked, not live search.
function searchMetadataFixture() {
    const calls=[],errors=[],loads=[],busy=[],prompts=[];
    let options=[],change,token='token',registered=false,target={};
    const C=window.CList={state:{username:'user'},config:{flaskSiteUrl:'store'},keys:{ACCESS_TOKEN:'token'},defaults:{PROXYP:'https://proxyp.mooc.ca'},accounts:[],readers:{},ui:{}};
    C.searchProviders=createSearchProviderCatalog();
    for(const key of ['google','duckduckgo','commons','oasis','openalex']) C.searchProviders.register({key,group:'search-'+key,label:key,requiresLogin:key==='google',requiresAccount:key==='google'});
    C.ui.isHandlerVisible=handler=>{
        if(typeof handler.visible==='function')return handler.visible();
        return (handler.requiresLogin===false||registered)&&(handler.requiresAccount===false||C.accounts.length>0);
    };
    C.ui.find={mount(items,query,onChange){options=items;change=onChange;return {};},target:()=>target,busy:(...args)=>busy.push(args),
        requestQuery:options=>{prompts.push(options);return ()=>{};},setQuery(){},error:error=>errors.push(error.message),invalidQuery:()=>errors.push('empty'),render:async()=>{},empty(){},requestError(){}};
    window.getSiteSpecificCookie=()=>token;
    C.ui.reader={reset(){}};
    invalidateFindPanel();invalidateFindRequest();
    C.startup={ensureGroups:(groups,current)=>new Promise((resolve,reject)=>loads.push({groups,current,resolve,reject}))};
    const handler=key=>({label:key,requiresLogin:false,requiresAccount:false,supportsFindContext:true,search:async(query,context)=>calls.push({key,query,context})});
    findPanel();
    return {C,calls,errors,loads,busy,prompts,handler,options:()=>options,type:value=>change(value),select:key=>options.find(item=>item.key===key).select(),
        deliver(index,key){C.readers[key]=handler(key);loads[index].resolve(true);},
        change(kind){if(kind==='query')change('changed');if(kind==='session')C.state.username='other';if(kind==='token')token='other';
            if(kind==='accounts')C.accounts.push({key:'new'});if(kind==='reader')C.state.reader.requestId++;if(kind==='target')target={};
            if(kind==='close')invalidateFindPanel();if(kind==='rebuild')findPanel();},
        login(){registered=true;C.accounts.push({key:'account'});findPanel();}};
}
const searchMetadataCases=[
    ['metadata is detached, immutable and discovery does not register handlers',async check=>{
        const f=searchMetadataFixture(),catalog=createSearchProviderCatalog();
        const value={key:'test',group:'group',label:'Test',requiresLogin:false,requiresAccount:false,token:'secret',search(){}};
        const entry=catalog.register(value);value.label='changed';
        check(entry.label==='Test'&&Object.isFrozen(entry),'immutable entry');
        check(!('token' in entry)&&!('search' in entry),'no credentials or implementation');
        check(f.options().length===4&&Object.keys(f.C.readers).length===0,'public choices without fake handlers');
        f.login();check(f.options().length===5,'Google retains login and account requirement');
        f.C.readers.openalex={...f.handler('openalex'),label:'Actual',visible:()=>false};findPanel();
        check(!f.options().some(item=>item.key==='openalex'),'real handler visibility wins');
    }],
    ['preparation coalesces and dispatches the original explicit query',async check=>{
        const f=searchMetadataFixture();await f.select('openalex');check(f.loads.length===0&&f.prompts.length===1&&f.errors.length===0,'empty query does not load');
        f.type(' Original ');const first=f.select('openalex'),second=f.select('openalex');await Promise.resolve();
        check(f.loads.length===1&&f.loads[0].groups[0]==='search-openalex','one captured group');
        f.deliver(0,'openalex');await Promise.all([first,second]);
        check(f.calls.length===1&&f.calls[0].query==='Original','one captured search');
        check(!JSON.stringify(f.C.state).includes('token'),'credentials outside presentation state');
    }],
    ...['query','session','token','accounts','reader','target','close','rebuild'].map(kind=>['expired '+kind+' preparation cannot dispatch',async check=>{
        const f=searchMetadataFixture();f.type('Original');const pending=f.select('openalex');await Promise.resolve();
        f.change(kind);check(!f.loads[0].current(),'expired capture');f.deliver(0,'openalex');await pending;
        check(f.calls.length===0&&f.errors.length===0,'no stale search or error');
    }]),
    ['later provider selection wins over earlier delivery',async check=>{
        const f=searchMetadataFixture();f.type('Query');const first=f.select('openalex');await Promise.resolve();
        const second=f.select('commons');await Promise.resolve();f.deliver(1,'commons');await second;
        f.deliver(0,'openalex');await first;check(f.calls.length===1&&f.calls[0].key==='commons','new selection owns dispatch');
    }],
    ['loaded provider supersedes pending preparation and stale failure is silent',async check=>{
        const f=searchMetadataFixture();f.type('Query');const pending=f.select('openalex');await Promise.resolve();
        f.C.readers.commons=f.handler('commons');await f.select('commons');
        f.loads[0].reject(Error('old failure'));await pending;
        check(f.calls.length===1&&f.calls[0].key==='commons','loaded selection wins');
        check(f.errors.length===0,'old failure does not replace current feedback');
    }],
    ['loader absence and changed registration visibility prevent dispatch',async check=>{
        const f=searchMetadataFixture();f.type('Query');const loader=f.C.startup;delete f.C.startup;
        await f.select('openalex');check(f.errors[0].includes('loader is unavailable'),'visible missing loader');
        f.C.startup=loader;const pending=f.select('openalex');await Promise.resolve();
        f.C.readers.openalex={...f.handler('openalex'),visible:()=>false};f.loads[0].resolve(true);await pending;
        check(f.calls.length===0,'real visibility is rechecked after loading');
    }],
    ['preparation failures allow explicit retry and missing registration is visible',async check=>{
        const f=searchMetadataFixture();f.type('Query');let pending=f.select('openalex');await Promise.resolve();
        f.loads[0].reject(Error('download failed'));await pending;check(f.errors[0]==='download failed','visible download failure');
        pending=f.select('openalex');await Promise.resolve();f.loads[1].resolve(true);await pending;
        check(f.errors[1].includes('could not be prepared'),'visible missing registration');
        pending=f.select('openalex');await Promise.resolve();f.deliver(2,'openalex');await pending;
        check(f.calls.length===1&&f.loads.length===3,'only explicit retry dispatches');
    }],
    ['loaded legacy providers retain binding and no-argument semantics',async check=>{
        const f=searchMetadataFixture();let accepted=false;
        const handler={requiresLogin:false,requiresAccount:false,search(...args){accepted=this===handler&&args.length===0&&finderString()==='Legacy';}};
        f.C.readers.custom=handler;findPanel();f.type('Legacy');await f.select('custom');
        check(accepted&&f.loads.length===0,'legacy search uses existing dispatcher');
    }],
];

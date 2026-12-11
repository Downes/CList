// Actual OpenAlex module and shared plan/loader/Find; transport and views are mocked.
const openalexDemandCases=[
    ['OpenAlex cold first selection loads once and retains captured search/pagination',async check=>{
        const f=searchMetadataFixture(),delivered=[],requests=[],renders=[],failures=[];
        check(!f.C.state.reader,'Find opens before any reader state exists');
        const originalFetch=window.fetch;
        let gate;
        const delivery=new Promise(resolve=>gate=resolve);
        const groups=[
            {id:'find-framework',requires:[],scripts:['common.js']},
            {id:'search-providers',requires:['find-framework'],scripts:['view.js']},
            {id:'search-openalex',onDemand:true,requires:['search-providers'],scripts:['openalex.js']},
        ];
        const loader=createFeatureLoader(groups,{loadScript:async url=>{
            delivered.push(url);if(url==='openalex.js'){await delivery;await deliverOpenAlex();}
        }});
        f.C.startup={ensureGroups:async(ids,current=()=>true)=>{
            if(!current())return false;await loader.loadGroups(ids);return current();
        }};
        f.C.ui.view={feedContainer:{}};
        f.C.ui.find.render=async(items,options)=>renders.push({items,options});
        f.C.ui.find.requestError=(title,error)=>failures.push(error.message);
        window.fetch=async(url,options)=>{
            requests.push({url:new URL(url),options});
            return {ok:true,json:async()=>({results:[{id:'work',title:'Result'}],meta:{count:80}})};
        };
        try{
            const plan=createFeaturePlan(groups);
            check(!plan.forAccountTypes([]).scripts.includes('openalex.js'),'ordinary startup omits provider');
            await loader.loadGroups(['search-providers']);
            check(!f.C.readers.openalex&&f.options().some(item=>item.key==='openalex'),'choice exists before implementation');
            check(requests.length===0&&!delivered.includes('openalex.js'),'opening Find does not fetch provider or API');
            f.type(' Captured / query ');const first=f.select('openalex'),duplicate=f.select('openalex');
            gate();await Promise.all([first,duplicate]);
            check(delivered.join()==='common.js,view.js,openalex.js','ordered dependency closure delivered once');
            check(typeof f.C.readers.openalex.search==='function','actual handler registered');
            check(requests.length===1&&requests[0].url.searchParams.get('search')==='Captured / query','one captured first search');
            check(requests[0].url.origin==='https://api.openalex.org'&&requests[0].url.searchParams.get('page')==='1','existing endpoint and first page');
            check(requests[0].options.signal instanceof AbortSignal,'owned request signal');
            check(renders[0].items[0].id==='work'&&typeof renders[0].options.onLoadMore==='function','results retain pagination');
            f.type('Another draft');await renders[0].options.onLoadMore();
            check(requests[1].url.searchParams.get('search')==='Captured / query'&&requests[1].url.searchParams.get('page')==='2','pagination retains original query');
            check(renders[1].options.append===true,'next page appends');
            invalidateFindPanel();await renders[1].options.onLoadMore();
            check(requests.length===3&&requests[2].url.searchParams.get('page')==='3','closing Find retains visible feed pagination');
            findPanel();f.type('New query');await f.select('openalex');
            check(requests.length===4&&requests[3].url.searchParams.get('search')==='New query','later explicit selection uses new query');
            check(delivered.filter(url=>url==='openalex.js').length===1,'later searches reuse loaded implementation');
            await renders[0].options.onLoadMore();check(requests.length===4,'old pagination expires after new selection');
            window.fetch=async()=>{throw Error('network failed');};
            f.type('Failure');await f.select('openalex');
            check(failures[0]==='network failed'&&f.C.state.find.status==='failed','actual provider errors use existing owned feedback');
            check(delivered.length===3,'API failure does not replay script delivery');
        }finally{window.fetch=originalFetch;}
    }],
];

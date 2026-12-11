// Actual Commons module and shared plan/loader/Find; transport and views are mocked.
const commonsDemandCases=[
    ['Commons cold first selection loads once and retains captured search/pagination',async check=>{
        const f=searchMetadataFixture(),delivered=[],requests=[],renders=[],failures=[];
        check(!f.C.state.reader,'Find opens before any reader state exists');
        const originalFetch=window.fetch;
        let gate;
        const delivery=new Promise(resolve=>gate=resolve);
        const groups=[
            {id:'find-framework',requires:[],scripts:['common.js']},
            {id:'search-providers',requires:['find-framework'],scripts:['view.js']},
            {id:'search-commons',onDemand:true,requires:['search-providers'],scripts:['commons.js']},
        ];
        const loader=createFeatureLoader(groups,{loadScript:async url=>{
            delivered.push(url);if(url==='commons.js'){await delivery;await deliverCommons();}
        }});
        f.C.startup={ensureGroups:async(ids,current=()=>true)=>{
            if(!current())return false;await loader.loadGroups(ids);return current();
        }};
        f.C.ui.view={feedContainer:{}};
        f.C.ui.find.render=async(items,options)=>renders.push({items,options});
        f.C.ui.find.requestError=(title,error)=>failures.push(error.message);
        window.fetch=async(url,options)=>{
            requests.push({url:new URL(url),options});
            return {ok:true,json:async()=>({query:{pages:{1:{id:'work',title:'Result',imageinfo:[{url:'https://media.invalid/image.jpg'}]}}},continue:{gsroffset:requests.length*20}})};
        };
        try{
            const plan=createFeaturePlan(groups);
            check(!plan.forAccountTypes([]).scripts.includes('commons.js'),'ordinary startup omits provider');
            await loader.loadGroups(['search-providers']);
            check(!f.C.readers.commons&&f.options().some(item=>item.key==='commons'),'choice exists before implementation');
            check(requests.length===0&&!delivered.includes('commons.js'),'opening Find does not fetch provider or API');
            f.type(' Captured / query ');const first=f.select('commons'),duplicate=f.select('commons');
            gate();await Promise.all([first,duplicate]);
            check(delivered.join()==='common.js,view.js,commons.js','ordered dependency closure delivered once');
            check(typeof f.C.readers.commons.search==='function','actual handler registered');
            check(requests.length===1&&requests[0].url.searchParams.get('gsrsearch')==='Captured / query','one captured first search');
            check(requests[0].url.origin==='https://commons.wikimedia.org'&&!requests[0].url.searchParams.has('gsroffset'),'existing endpoint and first page');
            check(requests[0].options.signal instanceof AbortSignal,'owned request signal');
            check(renders[0].items[0].id==='work'&&typeof renders[0].options.onLoadMore==='function','results retain pagination');
            f.type('Another draft');await renders[0].options.onLoadMore();
            check(requests[1].url.searchParams.get('gsrsearch')==='Captured / query'&&requests[1].url.searchParams.get('gsroffset')==='20','pagination retains original query');
            check(renders[1].options.append===true,'next page appends');
            invalidateFindPanel();await renders[1].options.onLoadMore();
            check(requests.length===3&&requests[2].url.searchParams.get('gsroffset')==='40','closing Find retains visible feed pagination');
            findPanel();f.type('New query');await f.select('commons');
            check(requests.length===4&&requests[3].url.searchParams.get('gsrsearch')==='New query','later explicit selection uses new query');
            check(delivered.filter(url=>url==='commons.js').length===1,'later searches reuse loaded implementation');
            await renders[0].options.onLoadMore();check(requests.length===4,'old pagination expires after new selection');
            window.fetch=async()=>{throw Error('network failed');};
            f.type('Failure');await f.select('commons');
            check(failures[0]==='network failed'&&f.C.state.find.status==='failed','actual provider errors use existing owned feedback');
            check(delivered.length===3,'API failure does not replay script delivery');
        }finally{window.fetch=originalFetch;}
    }],
];

// Actual DuckDuckGo module; shared loader/Find/reader, mocked transport and views.
const duckduckgoDemandCases=[
    ['DuckDuckGo cold first use, repeated queries, empty results and expired responses',async check=>{
        const f=searchMetadataFixture(),delivered=[],requests=[],renders=[],empty=[],failures=[];
        check(!f.C.state.reader,'Find starts before reader initialization');
        const originalFetch=window.fetch;
        let release;
        const gate=new Promise(resolve=>release=resolve);
        const groups=[{id:'find-framework',requires:[],scripts:['common.js']},
            {id:'search-providers',requires:['find-framework'],scripts:['view.js']},
            {id:'search-duckduckgo',onDemand:true,requires:['search-providers'],scripts:['duckduckgo.js']}];
        const loader=createFeatureLoader(groups,{loadScript:async url=>{
            delivered.push(url);if(url==='duckduckgo.js'){await gate;await deliverDuckDuckGo();}
        }});
        f.C.startup={ensureGroups:async(ids,current=()=>true)=>{if(!current())return false;await loader.loadGroups(ids);return current();}};
        f.C.ui.find.render=async(items,options)=>renders.push({items,options});
        f.C.ui.find.empty=title=>empty.push(title);
        f.C.ui.find.requestError=(title,error)=>failures.push(error.message);
        window.fetch=async(url,options)=>{requests.push({url:new URL(url),options});return{ok:true,json:async()=>({
            Abstract:'An answer',AbstractURL:'https://answer.invalid',Heading:'Answer',AbstractText:'Full answer',AbstractSource:'Source'})};};
        try{
            check(!createFeaturePlan(groups).forAccountTypes([]).scripts.includes('duckduckgo.js'),'automatic startup omits implementation');
            await loader.loadGroups(['search-providers']);
            check(!f.C.readers.duckduckgo&&f.options().some(item=>item.key==='duckduckgo'),'metadata choice available before registration');
            check(requests.length===0&&delivered.length===2,'Find discovery does not load or search provider');
            f.type(' Captured & query ');const first=f.select('duckduckgo'),duplicate=f.select('duckduckgo');release();
            await Promise.all([first,duplicate]);
            check(delivered.join()==='common.js,view.js,duckduckgo.js','ordered dependencies and implementation delivered once');
            check(typeof f.C.readers.duckduckgo.search==='function','actual handler registers');
            check(requests.length===1&&requests[0].url.searchParams.get('q')==='Captured & query','duplicate clicks dispatch one captured query');
            check(requests[0].url.origin==='https://api.duckduckgo.com'&&requests[0].url.searchParams.get('format')==='json','existing Instant Answer endpoint');
            check(requests[0].options.signal instanceof AbortSignal,'request uses captured abort signal');
            check(renders[0].items[0].url==='https://answer.invalid'&&renders[0].items[0].desc==='An answer','actual answer parsing preserved');
            check(typeof renders[0].options.normalize==='function'&&!renders[0].options.onLoadMore,'normalization retained; no invented pagination');
            f.type('Next query');await f.select('duckduckgo');
            check(requests.length===2&&requests[1].url.searchParams.get('q')==='Next query','later search captures new query');
            check(delivered.filter(url=>url==='duckduckgo.js').length===1,'subsequent search reuses implementation');
            window.fetch=async()=>({ok:true,json:async()=>({RelatedTopics:[]})});
            f.type('Empty query');await f.select('duckduckgo');
            check(empty[0]==='DuckDuckGo: Empty query','empty Instant Answer results use existing feedback');
            let complete;window.fetch=()=>new Promise(resolve=>complete=resolve);
            f.type('Old query');const old=f.select('duckduckgo');invalidateReader('account');
            complete({ok:true,json:async()=>({Abstract:'Old',AbstractURL:'https://old.invalid'})});await old;
            check(renders.length===2&&empty.length===1&&failures.length===0,'reader navigation rejects late answers');
            window.fetch=async()=>{throw Error('network failed');};
            f.type('Failure');await f.select('duckduckgo');
            check(failures[0]==='network failed'&&f.C.state.find.status==='failed','current failures use owned feedback');
            check(delivered.length===3,'API failure never replays script loading');
        }finally{window.fetch=originalFetch;}
    }],
];

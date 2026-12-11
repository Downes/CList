// Actual OASIS module; shared loader/Find/reader, mocked proxy transport and views.
const oasisDemandCases=[
    ['OASIS cold first use preserves proxy requests, results and expired response guards',async check=>{
        const f=searchMetadataFixture(),delivered=[],requests=[],renders=[],empty=[],failures=[];
        check(!f.C.state.reader,'Find starts before reader initialization');
        const originalFetch=window.fetch,originalAuth=window.kvstoreAuthHeader;
        const headers={Authorization:'Bearer private-fixture'};
        window.kvstoreAuthHeader=()=>headers;
        const html='<div class="row sources results" data-oasis-fixture><b><a rel="external" href="https://oer.invalid/book">OER title</a></b><b>Author</b>: Author<br><b>Source</b>: <a>Source</a><b>Type</b>: Book<br><div><strong>Description<br></strong>Description</div></div>';
        let release;const gate=new Promise(resolve=>release=resolve);
        const groups=[{id:'find-framework',requires:[],scripts:['common.js']},
            {id:'search-providers',requires:['find-framework'],scripts:['view.js']},
            {id:'search-oasis',onDemand:true,requires:['search-providers'],scripts:['oasis.js']}];
        const loader=createFeatureLoader(groups,{loadScript:async url=>{
            delivered.push(url);if(url==='oasis.js'){await gate;await deliverOasis();}
        }});
        f.C.startup={ensureGroups:async(ids,current=()=>true)=>{if(!current())return false;await loader.loadGroups(ids);return current();}};
        f.C.ui.find.render=async(items,options)=>renders.push({items,options});
        f.C.ui.find.empty=title=>empty.push(title);f.C.ui.find.requestError=(title,error)=>failures.push(error.message);
        window.fetch=async(url,options)=>{requests.push({url,options});return{ok:true,text:async()=>html};};
        try{
            check(!createFeaturePlan(groups).forAccountTypes([]).scripts.includes('oasis.js'),'automatic startup omits implementation');
            await loader.loadGroups(['search-providers']);
            check(!f.C.readers.oasis&&f.options().some(item=>item.key==='oasis'),'discovery available before registration');
            check(requests.length===0&&delivered.length===2,'Find discovery does not load or contact provider');
            f.type(' Captured & query ');const first=f.select('oasis'),duplicate=f.select('oasis');release();await Promise.all([first,duplicate]);
            check(delivered.join()==='common.js,view.js,oasis.js','ordered dependencies delivered once');
            check(typeof f.C.readers.oasis.search==='function','actual handler registers');
            const request=requests[0],destination=new URL(request.options.body.get('url'));
            check(requests.length===1&&destination.searchParams.get('search_query')==='Captured & query','one encoded captured query');
            check(request.url==='https://proxyp.mooc.ca'&&request.options.method==='POST'&&destination.origin==='http://oasis.geneseo.edu','existing proxy and destination preserved');
            check(request.options.headers.Authorization==='Bearer private-fixture'&&request.options.headers['Content-Type']==='application/x-www-form-urlencoded','existing proxy headers preserved');
            headers.Authorization='changed';check(request.options.headers.Authorization==='Bearer private-fixture','transport receives detached header snapshot');
            check(request.options.signal instanceof AbortSignal,'owned abort signal');
            check(renders[0].items[0].title==='OER title'&&renders[0].items[0].url==='https://oer.invalid/book','existing HTML parser produces results');
            const normalized=renders[0].options.normalize(renders[0].items[0]);
            check(normalized.service==='oasis'&&normalized.desc==='Book Description','normalization retained');
            check(!renders[0].options.append&&!renders[0].options.onLoadMore,'first-page behavior unchanged; no new pagination');
            f.type('Next query');await f.select('oasis');
            check(requests.length===2&&new URL(requests[1].options.body.get('url')).searchParams.get('search_query')==='Next query','later selection uses new query');
            check(delivered.filter(url=>url==='oasis.js').length===1,'later searches reuse implementation');
            window.fetch=async()=>({ok:true,text:async()=>'<html></html>'});f.type('Empty');await f.select('oasis');
            check(empty[0]==='OASIS Search: Empty','empty results use existing feedback');
            let complete;window.fetch=()=>new Promise(resolve=>complete=resolve);
            f.type('Old');const old=f.select('oasis');invalidateReader('account');complete({ok:true,text:async()=>html});await old;
            check(renders.length===2&&failures.length===0,'reader navigation rejects late results');
            window.fetch=async()=>({ok:false,status:503});f.type('Failure');await f.select('oasis');
            check(failures[0]==='OASIS returned HTTP 503.'&&f.C.state.find.status==='failed','owned proxy failure feedback');
            check(delivered.length===3&&!JSON.stringify(f.C.state).includes('private-fixture'),'no script replay or secrets in presentation state');
        }finally{window.fetch=originalFetch;window.kvstoreAuthHeader=originalAuth;}
    }],
];

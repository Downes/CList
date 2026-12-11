// Actual Google module and shared loader/Find/reader; accounts/API/views mocked.
const googleDemandCases=[
    ['Google cold first selection, credentials, pagination and captured mode ownership',async check=>{
        const f=searchMetadataFixture(),delivered=[],requests=[],renders=[],menus=[],failures=[];
        check(!f.C.state.reader,'Find starts without reader state');
        check(!f.options().some(item=>item.key==='google'),'Google retains login/account visibility requirement');
        f.login();
        const record={key:'google-fixture',value:JSON.stringify({title:'Google Search',id:'private-api-key',instance:'fixture-engine'})};
        f.C.accounts=[record];findPanel();
        const originalFetch=window.fetch,originalParse=window.parseAccountValue,originalEnsure=window.ensureAccountsLoaded;
        window.parseAccountValue=record=>JSON.parse(record.value);window.ensureAccountsLoaded=async()=>{};
        let release;const gate=new Promise(resolve=>release=resolve);
        const groups=[{id:'find-framework',requires:[],scripts:['common.js']},
            {id:'search-providers',requires:['find-framework'],scripts:['view.js']},
            {id:'search-google',onDemand:true,requires:['search-providers'],scripts:['googlesearch.js']}];
        const loader=createFeatureLoader(groups,{loadScript:async url=>{
            delivered.push(url);if(url==='googlesearch.js'){await gate;await deliverGoogle();}
        }});
        f.C.startup={ensureGroups:async(ids,current=()=>true)=>{if(!current())return false;await loader.loadGroups(ids);return current();}};
        f.C.ui.find.render=async(items,options)=>renders.push({items,options});
        f.C.ui.find.requestError=(title,error)=>failures.push(error.message);
        f.C.ui.searchProvider={modes:(labels,selected,select)=>menus.push({labels,selected,select})};
        window.fetch=async(url,options)=>{requests.push({url:new URL(url),options});return{ok:true,json:async()=>({
            items:[{link:'https://result.invalid',title:'Result',snippet:'Description'}],
            ...(requests.length===1?{queries:{nextPage:[{startIndex:21}]}}:{})})};};
        try{
            check(!createFeaturePlan(groups).forAccountTypes(null).scripts.includes('googlesearch.js'),'ordinary readiness omits Google');
            await loader.loadGroups(['search-providers']);
            check(!f.C.readers.google&&f.options().some(item=>item.key==='google'),'eligible choice available before registration');
            check(requests.length===0&&delivered.length===2,'discovery neither loads nor searches Google');
            f.type(' Captured & query ');const first=f.select('google'),duplicate=f.select('google');release();await Promise.all([first,duplicate]);
            check(delivered.join()==='common.js,view.js,googlesearch.js','ordered dependencies and implementation delivered once');
            check(typeof f.C.readers.google.search==='function','actual Google handler registers');
            check(requests.length===1&&requests[0].url.searchParams.get('q')==='Captured & query','one captured first query');
            check(requests[0].url.origin==='https://www.googleapis.com'&&requests[0].url.searchParams.get('start')==='1','existing endpoint/start');
            check(requests[0].url.searchParams.get('key')==='private-api-key'&&requests[0].url.searchParams.get('cx')==='fixture-engine','captured account credentials');
            check(requests[0].options.signal instanceof AbortSignal,'owned request signal');
            check(renders[0].items[0].title==='Result'&&typeof renders[0].options.onLoadMore==='function','results retain continuation');
            check(menus[0].labels.join()==='Web,Images'&&menus[0].selected==='Web','existing search modes');
            f.type('Unsubmitted draft');await renders[0].options.onLoadMore();
            check(requests[1].url.searchParams.get('q')==='Captured & query'&&requests[1].url.searchParams.get('start')==='21','continuation keeps captured query/index');
            check(renders[1].options.append===true&&requests[1].url.searchParams.get('key')==='private-api-key','continuation appends with original account');
            await menus.at(-1).select('Images');
            check(requests[2].url.searchParams.get('searchType')==='image'&&requests[2].url.searchParams.get('q')==='Captured & query','mode uses original query');
            check(menus.at(-1).selected==='Images','image mode selected');
            const oldMenu=menus.at(-1),oldCount=requests.length;
            f.C.accounts[0]={...record,value:JSON.stringify({title:'Google Search',id:'new-key',instance:'fixture-engine'})};
            await oldMenu.select('Web');check(requests.length===oldCount,'changed account expires mode callbacks');
            f.type('New query');await f.select('google');
            check(requests.at(-1).url.searchParams.get('key')==='new-key'&&requests.at(-1).url.searchParams.get('q')==='New query','explicit new search captures updated account');
            check(delivered.length===3&&!JSON.stringify(f.C.state).includes('private-api-key'),'reuse implementation; credentials outside presentation state');
            f.C.accounts=[{key:'other',value:JSON.stringify({title:'Other account'})}];f.type('Missing');await f.select('google');
            check(failures.at(-1).includes('No Google Search account found'),'existing missing-credentials feedback');
            f.C.accounts=[record];window.fetch=async()=>({ok:false,json:async()=>({error:{message:'Fixture API failure'}})});
            f.type('Failure');await f.select('google');
            check(failures.at(-1)==='Fixture API failure'&&f.C.state.find.status==='failed','owned Google failure feedback');
            check(delivered.length===3,'API failure does not reload implementation');
        }finally{window.fetch=originalFetch;window.parseAccountValue=originalParse;window.ensureAccountsLoaded=originalEnsure;}
    }],
];

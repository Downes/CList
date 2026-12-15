// Actual Find/catalog/reader lifetime. Views, delivery and search requests mocked.
function partialSearchFixture(){
 const calls=[],loads=[],errors=[],behavior={};let options=[],change,token=null,registered=false,nav=0;
 const C=window.CList={state:{username:'none'},config:{flaskSiteUrl:'store'},keys:{ACCESS_TOKEN:'token'},accounts:[],readers:{},ui:{}};
 C.searchProviders=createSearchProviderCatalog();
 for(const key of ['openalex','commons','duckduckgo','oasis','legacy'])C.searchProviders.register({key,group:'search-'+key,label:key,requiresLogin:false,requiresAccount:false,...(key!=='legacy'?{partialSearch:true}:{})});
 C.ui.isHandlerVisible=()=>true;C.ui.reader={reset(){}};
 C.ui.find={mount(items,query,onChange){options=items;change=onChange;return{};},target:()=>C.ui.find,busy(){},error:error=>errors.push(error.message),requestError(){},render:async()=>{},empty(){}};
 window.getSiteSpecificCookie=()=>token;window.isRegistered=()=>registered;window.navigationController=()=>{nav++;};
 invalidateFindPanel();invalidateFindRequest();
 C.startup={phase:()=> 'guest-ready',ensureGroups:async(ids,current,opts)=>{
  loads.push({ids,current,opts});await behavior.prepare?.();
  const key=ids.at(-1).slice('search-'.length);
  C.readers[key]={label:key,requiresLogin:false,requiresAccount:false,supportsFindContext:true,search:async(query,context)=>calls.push({query,context})};return true;
 }};
 findPanel();return{C,calls,loads,errors,behavior,type:query=>change(query),select:key=>options.find(option=>option.key===key).select(),nav:()=>nav,token:value=>{token=value;},login:()=>{registered=true;}};
}
const partialSearchCases=[
 ['audited public providers use scoped code readiness',async check=>{
  for(const key of ['openalex','commons','duckduckgo','oasis']){
   const f=partialSearchFixture();f.type('learning');await f.select(key);
   check(f.loads[0].ids.join(',')==='navigation,search-'+key&&f.loads[0].opts.partial===true,'explicit audited provider/navigation closure');
   check(f.calls.length===1&&f.calls[0].query==='learning','captured query dispatched once');
   check(f.nav()===1&&f.C.state.find.status==='ready','navigation active and request complete');
   check(f.errors.length===0,'no preparation errors');
  }
 }],
 ['unaudited provider keeps the existing full readiness path',async check=>{
  const f=partialSearchFixture();f.type('learning');await f.select('legacy');
  check(f.loads[0].ids.join(',')==='search-legacy'&&!f.loads[0].opts,'legacy selection not opted into partial runtime');
  check(f.calls.length===1,'legacy dispatch preserved');
 }],
 ['signed-in search keeps the full readiness path',async check=>{
  for(const mode of ['signed-in','retained-token']){
   const f=partialSearchFixture();if(mode==='signed-in')f.login();else f.token('legacy-token');f.type('learning');await f.select('openalex');
   check(f.loads[0].ids.join(',')==='search-openalex'&&!f.loads[0].opts,'authenticated/retained-token fallback preserved');
   check(f.calls.length===1,'fallback dispatch preserved');
  }
 }],
 ['session change suppresses a late partial search',async check=>{
  const f=partialSearchFixture();let release;f.behavior.prepare=()=>new Promise(resolve=>{release=resolve;});f.type('learning');
  const pending=f.select('openalex');await Promise.resolve();await Promise.resolve();f.token('replacement');release();await pending;
  check(f.calls.length===0,'old query cannot dispatch');check(f.errors.length===0,'old error feedback suppressed');
 }],
 ['partial preparation failure requires an explicit new selection',async check=>{
  const f=partialSearchFixture();let fail=true;f.behavior.prepare=()=>{if(fail)throw Error('code offline');};f.type('learning');await f.select('commons');
  check(f.errors[0]==='code offline'&&f.calls.length===0&&f.loads.length===1,'failure reported without replay');
  fail=false;await f.select('commons');check(f.calls.length===1&&f.loads.length===2,'explicit retry alone dispatches');
 }]
];

// Actual translation modules/loader; storage, account/source, timeout wrapper and HTTP mocked.
var translationDemandStored='false',translationDemandRequests=[];
window.CList={state:{},keys:{TRANSLATION_ENABLED:'synthetic-translation-preference'}};
const localStorage={getItem:()=>translationDemandStored,setItem:(key,value)=>{translationDemandStored=value;}};
function readerSession(){return {token:'synthetic-session'};}function readerState(){return {requestId:1};}
function findAccountByPermission(permission){if(permission!=='t')throw Error('Wrong permission');return{parsedValue:{id:'synthetic-translation-key'}};}
function showStatusMessage(message){throw Error('Unexpected translation feedback: '+message);}
function withTimeout(work,ms){if(ms!==5000)throw Error('Changed timeout');return work;}
async function fetch(url,options){translationDemandRequests.push({url,options});return{ok:true,json:async()=>url.includes('/detect?')?{data:{detections:[[{language:'fr'}]]}}:{data:{translations:[{translatedText:'English'}]}}};}
async function runTranslationDemandChecks(check){
 const C=window.CList,plan=createFeaturePlan(translationDemandGroups),entry=translationDemandGroups.find(g=>g.id==='translation-entry'),impl=translationDemandGroups.find(g=>g.id==='translation');
 check(!entry.onDemand&&impl.onDemand&&impl.scripts.length===1,'preference/controller common and workflow demand-only');
 check(plan.scripts.length===389&&plan.forAccountTypes([]).scripts.length===206&&plan.forAccountTypes(null).scripts.length===293,'production counts');
 for(const types of [[],null,['AI']])check(!plan.forAccountTypes(types).scripts.includes(impl.scripts[0]),'ordinary profile omits workflow');
 const files=new Set([...entry.scripts,...impl.scripts]),delivered=[];const loader=createFeatureLoader(translationDemandGroups,{loadScript:async url=>{delivered.push(url);if(files.has(url))await deliverTranslationDemandScript(url);}});
 await loader.loadAccountTypes(null);const count=delivered.length;
 check(!C.translationImplementation&&!translationEnabled&&document.getElementById('translation-toggle-btn').textContent==='Translate: OFF','stored preference and toggle initialize without workflow');
 C.startup={ensureGroups:async(groups,current)=>{if(!current())return false;await loader.loadGroups(groups);return current();}};
 check(await processTranslationWithTimeout('Original')==='Original'&&delivered.length===count&&!translationDemandRequests.length,'disabled path does not load or request');
 check(toggleTranslation()===true&&translationDemandStored==='true','toggle remains synchronous and persists preference');
 check(await processTranslationWithTimeout('Bonjour')==='English'&&translationDemandRequests.length===2,'first use runs real detect/translate against mock HTTP');
 check(typeof C.translationImplementation.run==='function'&&delivered.filter(url=>impl.scripts.includes(url)).length===1,'actual workflow registers once');
 const request=translationDemandRequests[0];check(request.url.includes('/detect?key=synthetic-translation-key')&&JSON.parse(request.options.body).q==='Bonjour','captured key/text retained');
 check(C.state.translation.pending===0,'pending count released after readiness and transport');
 await processTranslationWithTimeout('Encore');check(delivered.length===count+1&&translationDemandRequests.length===4,'second translation reuses workflow');
 toggleTranslation();await processTranslationWithTimeout('Disabled');check(translationDemandRequests.length===4,'disabling prevents another automatic request');
 check(Object.keys(C.state.translation).sort().join()==='enabled,pending'&&!JSON.stringify(C.state).includes('synthetic-translation-key'),'public state excludes private key');
}

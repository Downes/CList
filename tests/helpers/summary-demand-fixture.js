// Actual summary modules/production loader. Shared delivery, account/session and HTTP mocked.
var summaryDemandRequests=[];window.CList={state:{}};
function readerSession(){return {token:'synthetic-session'};}
function requireAccountWithPermission(permission){if(permission!=='z')throw Error('Wrong permission');return {apiUrl:'https://ai.invalid',apiKey:'synthetic-key'};}
async function fetch(url,options){summaryDemandRequests.push({url,options});return {ok:true,json:async()=>({choices:[{message:{content:'Synthetic summary'}}]})};}
async function runSummaryDemandChecks(check){
 const C=window.CList,plan=createFeaturePlan(summaryDemandGroups),entry=summaryDemandGroups.find(g=>g.id==='summary-entry'),impl=summaryDemandGroups.find(g=>g.id==='summarization');
 check(!entry.onDemand&&impl.onDemand&&impl.scripts.length===2,'common API/view and demand request/controller');
 check(plan.scripts.length===389&&plan.forAccountTypes([]).scripts.length===174&&plan.forAccountTypes(null).scripts.length===261,'production counts');
 for(const types of [[],null,['AI']])check(impl.scripts.every(url=>!plan.forAccountTypes(types).scripts.includes(url)),'ordinary account profile omits implementation');
 const files=new Set([...entry.scripts,...impl.scripts]),delivered=[];const loader=createFeatureLoader(summaryDemandGroups,{loadScript:async url=>{delivered.push(url);if(files.has(url))await deliverSummaryDemandScript(url);}});
 await loader.loadAccountTypes(null);
 check(typeof handleSummarize==='function'&&typeof getInputText==='function'&&!C.summaryImplementation,'actual common entry remains before implementation');
 check(typeof requestSummary==='undefined'&&summaryDemandRequests.length===0,'startup performs no summary transport or registration');
 C.startup={ensureGroups:async(groups,current)=>{if(!current())return false;await loader.loadGroups(groups);return current();}};const count=delivered.length;
 check(await summarizeText('Captured content','thread')==='Synthetic summary','cold explicit API uses actual request implementation');
 check(typeof C.summaryImplementation.show==='function'&&typeof C.summaryImplementation.request==='function','actual UI/data implementation registered');
 check(delivered.filter(url=>impl.scripts.includes(url)).join()===impl.scripts.join(),'workflow precedes controller and each loads once');
 const request=summaryDemandRequests[0],body=JSON.parse(request.options.body);
 check(request.url==='https://ai.invalid'&&request.options.method==='POST'&&request.options.headers.Authorization==='Bearer synthetic-key','captured account reaches mocked transport');
 check(body.model==='gpt-4'&&body.messages.at(-1).content.includes('Captured content'),'existing model/prompt inputs retained');
 await summarizeText('Second content','post');check(delivered.length===count+2&&summaryDemandRequests.length===2,'second explicit request reuses code without replay');
 check(Object.keys(C.state).length===0,'private account/text and request details absent from state');
}

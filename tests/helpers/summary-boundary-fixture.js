// Actual four summary scripts with production graph; shared dependency delivery mocked.
window.CList={state:{}};
var summaryBoundaryLookups=[];
function requireAccountWithPermission(permission,message){summaryBoundaryLookups.push(permission);return {apiUrl:'https://ai.invalid',apiKey:'synthetic-private-key'};}
async function runSummaryBoundaryChecks(check){
 const C=window.CList,plan=createFeaturePlan(summaryBoundaryGroups),entry=summaryBoundaryGroups.find(g=>g.id==='summary-entry'),impl=summaryBoundaryGroups.find(g=>g.id==='summarization');
 check(entry.scripts.length===2&&impl.scripts.length===2,'entry/view and request/controller split2/2');
 check(!entry.onDemand&&impl.onDemand,'entry common and implementation demand-only');
 check(plan.scripts.length===389&&plan.forAccountTypes([]).scripts.length===174&&plan.forAccountTypes(null).scripts.length===261,'selection counts unchanged');
 check(impl.scripts.every(url=>!plan.resolve(['summary-entry']).scripts.includes(url)),'entry closure does not force implementation');
 check(entry.scripts.every(url=>plan.forAccountTypes([]).scripts.includes(url)),'ordinary startup retains entry');
 const targets=new Set([...entry.scripts,...impl.scripts]),delivered=[];const loader=createFeatureLoader(summaryBoundaryGroups,{loadScript:async url=>{delivered.push(url);if(targets.has(url))await deliverSummaryBoundaryScript(url);}});
 await loader.loadGroups(['summary-entry']);
 check(typeof summaryInputHtml==='function'&&typeof createSummaryView==='function','actual capture/view helpers available before implementation');
 check(typeof handleSummarize==='function'&&typeof summarizeText==='function'&&typeof getInputText==='function','existing public APIs remain common');
 check(typeof requestSummary==='undefined'&&typeof createSummaryController==='undefined','entry evaluation does not load request/controller');
 check(summaryAccount().apiKey==='synthetic-private-key'&&summaryBoundaryLookups.join()==='z','existing z permission account accessor retained');
 await loader.loadGroups(['summarization']);
 check(typeof requestSummary==='function'&&typeof createSummaryController==='function'&&typeof showSummary==='function','actual implementation evaluates after entry');
 check(delivered.filter(url=>targets.has(url)).join()===[...entry.scripts,...impl.scripts].join(),'view/API before workflow/controller; one delivery each');
 check(Object.keys(C.state).length===0,'registration makes no operation or credential state');
}

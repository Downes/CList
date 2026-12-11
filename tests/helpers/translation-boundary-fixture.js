// Actual translation preference/controller/API; synthetic storage/account/HTTP.
window.CList={state:{},keys:{TRANSLATION_ENABLED:'synthetic-translation-preference'}};
var translationBoundaryStored='true';
const localStorage={getItem:()=>translationBoundaryStored,setItem:(key,value)=>{translationBoundaryStored=value;}};
function findAccountByPermission(){return null;}
function readerSession(){return {token:''};}
function readerState(){return {requestId:1};}
function showStatusMessage(message){throw Error('Unexpected translation feedback: '+message);}
async function fetch(){throw Error('Unexpected translation transport');}
async function runTranslationBoundaryChecks(check){
 const C=window.CList,plan=createFeaturePlan(translationBoundaryGroups),entry=translationBoundaryGroups.find(g=>g.id==='translation-entry'),impl=translationBoundaryGroups.find(g=>g.id==='translation');
 check(entry.scripts.length===3&&impl.scripts.length===1&&!entry.onDemand&&impl.onDemand,'preference/view/API3 common and transport1 demand-only');
 check(impl.scripts.every(url=>!plan.resolve(['translation-entry']).scripts.includes(url)),'common entry closure independent of transport');
 check(plan.scripts.length===389&&plan.forAccountTypes([]).scripts.length===206&&plan.forAccountTypes(null).scripts.length===293,'selection counts unchanged');
 const files=new Set([...entry.scripts,...impl.scripts]),delivered=[];const loader=createFeatureLoader(translationBoundaryGroups,{loadScript:async url=>{delivered.push(url);if(files.has(url))await deliverTranslationBoundaryScript(url);}});
 await loader.loadGroups(['translation-entry']);
 const button=document.getElementById('translation-toggle-btn');
 check(translationEnabled===true&&button.textContent==='Translate: ON','stored preference restored and real toggle view updated without transport');
 check(C.state.translation.enabled===true&&C.state.translation.pending===0,'existing public preference state initialized');
 check(typeof runTranslationWorkflow==='undefined','entry registration does not evaluate transport');
 check(toggleTranslation()===false&&translationBoundaryStored==='false'&&button.textContent==='Translate: OFF','synchronous toggle persists through existing storage key');
 check(await processTranslationWithTimeout('Original')==='Original','disabled automatic translation returns original without workflow');
 check(await processTranslation('Original')==='Original','no-account explicit processing returns original without workflow');
 check(await detectLanguage('Original')==='en','legacy no-account detection fallback retained');
 check(await translateToEnglish('Original','fr')==='Original','legacy no-account translation fallback retained');
 await loader.loadGroups(['translation']);
 check(typeof runTranslationWorkflow==='function'&&typeof requestTranslationStep==='function','actual transport module registers after common entry');
 check(delivered.filter(url=>files.has(url)).join()===[...entry.scripts,...impl.scripts].join(),'common view/controller/API before transport, one delivery each');
 check(Object.keys(C.state.translation).sort().join()==='enabled,pending','public state contains preference/progress only');
}

// Production graph/loader with actual28 core scripts; common delivery is mocked.
var currentEditor='text',currentEditorAccount=null,editorHandlers={};
window.CList={state:{authEpoch:1},accounts:[],defaults:{COLLAB:'https://collab.invalid'}};
function readerSession(){return {storeUrl:'https://store.invalid',token:'synthetic-token'};}
async function runCollabCoreDemandChecks(check){
 const C=window.CList,plan=createFeaturePlan(collabCoreDemandGroups),core=collabCoreDemandGroups.find(g=>g.id==='collab-core');
 check(core.onDemand&&core.scripts.length===28,'28 implementation files are demand-only');
 check(plan.scripts.length===389&&plan.forAccountTypes([]).scripts.length===206&&plan.forAccountTypes(null).scripts.length===293,'production counts');
 for(const types of [[],null,['Collab'],['Collab','Annotate']])check(core.scripts.every(url=>!plan.forAccountTypes(types).scripts.includes(url)),'ordinary account selection omits core');
 check(core.scripts.every(url=>plan.resolve(['latex']).scripts.includes(url)),'LaTeX retains complete core dependency');
 check(core.scripts.every(url=>!plan.resolve(['slides']).scripts.includes(url)),'Slides remains independent');
 check(core.scripts.every(url=>!plan.resolve(['collab-setup']).scripts.includes(url)),'account setup remains independent');
 check(C.editorFeatures.get('collab').group==='collab-core'&&typeof editorHandlers.collab==='undefined','editor discovery precedes registration');
 const menu=C.loaders.find(item=>item.label==='Collab documents'),url=window.openCollabUrl,invite=window.openCollabInvite;
 check(!!menu&&typeof menu.load==='function','Load menu discovery precedes core');
 check(typeof window.openCollabFromChat==='function'&&typeof window.openCollabWithCollection==='function','creation entries available before core');
 const delivered=[],files=new Set(core.scripts);
 const loader=createFeatureLoader(collabCoreDemandGroups,{loadScript:async source=>{delivered.push(source);if(files.has(source))await deliverCollabCoreScript(source);}});
 await loader.loadAccountTypes(null);
 check(typeof editorHandlers.collab==='undefined'&&delivered.every(source=>!files.has(source)),'actual common selection does not evaluate core');
 C.startup={ensureGroups:async(ids,current)=>{if(!current())return false;await loader.loadGroups(ids);return current();}};
 await C.startup.ensureGroups(['collab-core'],()=>true);
 check(typeof editorHandlers.collab?.initialize==='function','actual late editor registration succeeds');
 check(delivered.filter(source=>files.has(source)).join()===core.scripts.join(),'actual core files evaluated once in production order');
 check(typeof C.collabOpeningHandler?.open==='function'&&typeof C.collabCreationHandler?.create==='function','actual opening and creation registered');
 check(window.openCollabUrl===url&&window.openCollabInvite===invite,'late implementation preserves common compatibility APIs');
 check(C.loaders.filter(item=>item.label==='Collab documents').length===1&&C.loaders.includes(menu),'Load catalogue entry remains unique and stable');
 let calls=0;const impl=C.collabDocumentsLoader;check(typeof impl?.load==='function','actual document browser implementation registered');
 impl.load=function(){calls++;return this===impl?'delegated':'unbound';};
 check(await menu.load()==='delegated'&&calls===1,'common Load entry delegates with original binding');
 const count=delivered.length;await loader.loadGroups(['collab-core']);check(delivered.length===count,'second readiness does not replay core');
 check(!Object.keys(C.state).some(key=>key.startsWith('collab')),'registration does not mount editors or store private resources');
}

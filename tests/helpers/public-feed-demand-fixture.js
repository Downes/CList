// Actual production graph, loader and public modules; common delivery mocked.
var currentEditor='collection',currentEditorAccount=null;
window.CList={defaults:{LOCALRSS:'https://feeds.invalid'},config:{flaskSiteUrl:'https://store.invalid'},state:{},accounts:[]};
function readerSession(){return {storeUrl:'https://store.invalid',token:'synthetic-token'};}
async function runPublicFeedDemandChecks(check){
 const C=window.CList,plan=createFeaturePlan(publicFeedDemandGroups),membership=publicFeedDemandGroups.find(g=>g.id==='public-feed-membership'),catalog=publicFeedDemandGroups.find(g=>g.id==='public-feed-catalog'),reader=publicFeedDemandGroups.find(g=>g.id==='public-feeds');
 check(membership.onDemand&&membership.scripts.length===1,'collection editing implementation is demand-only');
 check(!catalog.onDemand&&reader.onDemand,'visitor metadata remains common with guarded reading');
 check(plan.scripts.length===389&&plan.forAccountTypes([]).scripts.length===174&&plan.forAccountTypes(null).scripts.length===261,'production counts');
 for(const types of [[],null,['LOCALRSS'],['PublicFeed']])check(!plan.forAccountTypes(types).scripts.includes(membership.scripts[0]),'ordinary selection omits membership implementation');
 const targets=new Set([...catalog.scripts,...publicFeedDemandGroups.find(g=>g.id==='public-feed-presentation').scripts,...reader.scripts,...membership.scripts]),delivered=[];
 const loader=createFeatureLoader(publicFeedDemandGroups,{loadScript:async url=>{delivered.push(url);if(targets.has(url))await deliverPublicFeedDemandScript(url);}});
 await loader.loadAccountTypes(null);
 check(typeof C.publicFeedMembership==='undefined','actual startup leaves membership unregistered');
 check(typeof C.accountHooks.PublicFeed.decorateForm==='function'&&C.schemas.PublicFeed.type==='PublicFeed','account schema/form action available before implementation');
 check(typeof window.renderPublicFeedsList==='function'&&C.readers.PublicFeed.supportsRequestContext,'actual guest reader remains available');
 C.startup={ensureGroups:async(groups,current)=>{if(!current())return false;await loader.loadGroups(groups);return current();}};const before=delivered.length;
 const account=await ensurePersonalPublicFeedAccount('existing',{type:'PublicFeed',database:'already-personal',extension:{keep:true}});
 check(account.database==='already-personal'&&account.extension.keep,'first action uses actual existing-personal operation without import');
 check(typeof C.publicFeedMembership.open==='function'&&typeof C.publicFeedMembership.save==='function','actual operation registry registered');
 check(delivered.length===before+1&&delivered.filter(url=>membership.scripts.includes(url)).length===1,'only membership implementation delivered once');
 await ensurePersonalPublicFeedAccount('existing',{type:'LOCALRSS',database:'already-personal'});check(delivered.length===before+1,'loaded LocalRSS consumer reuses implementation');
 check(Object.keys(C.state).length===0,'no credentials or operation bodies added to state');
}

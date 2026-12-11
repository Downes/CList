// Actual public scripts and production loader; common delivery, HTTP and reader surface mocked.
var publicReadingRequests=[],publicReadingRendered=[],publicReadingGeneration=0;
window.CList={defaults:{LOCALRSS:'https://feeds.invalid'},config:{flaskSiteUrl:'https://store.invalid'},state:{},accounts:[]};
function readerSession(){return {storeUrl:'https://store.invalid',token:''};}
function captureReaderSurface(){const id=++publicReadingGeneration;return{signal:new AbortController().signal,isCurrent:()=>id===publicReadingGeneration,commit:callback=>{if(id===publicReadingGeneration)callback();},render:async(items,options)=>{publicReadingRendered.push({items,options});}};}
function escapeHtml(value){return String(value);}
function showServiceError(){throw Error('Unexpected feed error');}
async function fetch(url,options){publicReadingRequests.push({url,options});return {ok:true,json:async()=>url.endsWith('/api/collections')?[{slug:'news',title:'News'}]:[{id:1,link:'https://item.invalid',title:'Item'}]};}
async function runPublicFeedReadingDemandChecks(check){
 const C=window.CList,plan=createFeaturePlan(publicFeedReadingDemandGroups),reader=publicFeedReadingDemandGroups.find(g=>g.id==='public-feeds'),catalog=publicFeedReadingDemandGroups.find(g=>g.id==='public-feed-catalog'),view=publicFeedReadingDemandGroups.find(g=>g.id==='public-feed-presentation'),membership=publicFeedReadingDemandGroups.find(g=>g.id==='public-feed-membership');
 check(reader.onDemand&&reader.scripts.length===2,'two loading implementation files demand-only');
 check(!catalog.onDemand&&!view.onDemand,'visitor discovery and presentation remain common');
 check(plan.scripts.length===389&&plan.forAccountTypes([]).scripts.length===206&&plan.forAccountTypes(null).scripts.length===293,'production counts');
 for(const types of [[],null,['PublicFeed'],['LOCALRSS']])check(reader.scripts.every(url=>!plan.forAccountTypes(types).scripts.includes(url)),'ordinary selection omits loading implementation');
 check(membership.scripts.every(url=>!plan.resolve(['public-feeds']).scripts.includes(url)),'reading does not force membership operations');
 const target=new Set([...catalog.scripts,...view.scripts,...reader.scripts]),delivered=[];
 const loader=createFeatureLoader(publicFeedReadingDemandGroups,{loadScript:async url=>{delivered.push(url);if(target.has(url))await deliverPublicFeedReadingScript(url);}});
 await loader.loadAccountTypes(null);check(!C.publicFeedReading,'actual startup omits loader registration');
 C.startup={ensureGroups:async(groups,current)=>{if(!current())return false;await loader.loadGroups(groups);return current();}};
 const root=document.createElement('div');document.body.appendChild(root);if(typeof root.replaceChildren!=='function')root.replaceChildren=(...nodes)=>{root.innerHTML='';root.append(...nodes);};
 const count=delivered.length;await renderPublicFeedsList(root);
 check(root.querySelectorAll('button').length===2&&root.textContent.includes('News'),'guest discovery renders choices without loading code');
 check(delivered.length===count&&publicReadingRequests.length===1&&!C.publicFeedReading,'discovery only requests collection catalogue');
 await [...root.querySelectorAll('button')].find(button=>button.textContent.includes('News')).onclick();
 check(typeof C.publicFeedReading?.load==='function','first selected collection evaluates actual reader');
 check(delivered.filter(url=>reader.scripts.includes(url)).join()===reader.scripts.join(),'request precedes controller and both load once');
 check(publicReadingRendered.length===1&&publicReadingRendered[0].items[0].title==='Item'&&publicReadingRendered[0].options.title==='News','actual request/controller hands captured results to reader context');
 const request=publicReadingRequests.at(-1);check(request.url.includes('/api/collections/news/items')&&!request.options.headers,'public item request has no account credentials');
 await loadPublicFeed('news','News');check(delivered.length===count+2&&publicReadingRendered.length===2,'second read reuses loaded code');
 check(!C.publicFeedMembership&&!delivered.some(url=>membership.scripts.includes(url)),'reading leaves editing implementation omitted');
 check(Object.keys(C.state).length===0,'private context and account data absent from presentation state');root.remove();
}

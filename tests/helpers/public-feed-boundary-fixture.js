// Production group boundaries and actual five public-feed files; no service operations.
async function runPublicFeedBoundaryChecks(check){
 const C=window.CList,plan=createFeaturePlan(publicFeedBoundaryGroups),catalog=publicFeedBoundaryGroups.find(g=>g.id==='public-feed-catalog'),reader=publicFeedBoundaryGroups.find(g=>g.id==='public-feeds'),membership=publicFeedBoundaryGroups.find(g=>g.id==='public-feed-membership');
 check(catalog.scripts.length===1&&reader.scripts.length===2&&membership.scripts.length===1,'five files split by responsibility');
 check(!catalog.onDemand&&!catalog.accountType&&reader.onDemand&&membership.onDemand,'common discovery; reading and membership demand-only');
 check(plan.scripts.length===389&&plan.forAccountTypes([]).scripts.length===174&&plan.forAccountTypes(null).scripts.length===261,'production counts unchanged');
 const editing=plan.resolve(['public-feed-membership']).scripts,reading=plan.resolve(['public-feeds']).scripts;
 check(reader.scripts.every(url=>!editing.includes(url)),'membership readiness does not force reading implementation');
 check(membership.scripts.every(url=>!reading.includes(url)),'reading readiness does not force collection editing');
 const common=plan.forAccountTypes([]).scripts;check(catalog.scripts.every(url=>common.includes(url)),'empty accounts retain visitor discovery');
 const targets=new Set([...catalog.scripts,...publicFeedBoundaryGroups.find(g=>g.id==='public-feed-presentation').scripts,...reader.scripts,...membership.scripts]),delivered=[];
 const loader=createFeatureLoader(publicFeedBoundaryGroups,{loadScript:async url=>{delivered.push(url);if(targets.has(url))await deliverPublicFeedScript(url);}});
 await loader.loadGroups(['public-feed-catalog']);
 check(C.schemas.PublicFeed.type==='PublicFeed'&&C.schemas.PublicFeed.fields.some(field=>field.key==='permissions'&&field.default==='r'),'real generic account schema remains available');
 check(typeof publicFeedSetupAccount==='function'&&typeof discoverPublicFeedSetup==='function','post-login descriptors/discovery remain common');
 check(publicFeedSetupAccount('https://feeds.invalid','news','News').data.collectionSlug==='news','existing descriptor contract retained');
 check(typeof C.readers.PublicFeed.editCollection==='function'&&typeof C.readers.PublicFeed.saveCollection==='function','existing collection compatibility hooks retained');
 check(typeof C.publicFeedReading==='undefined','catalogue evaluation does not register loading implementation');
 await loader.loadGroups(['public-feed-membership']);
 check(typeof C.accountHooks.PublicFeed.decorateForm==='function','actual membership form hook registered independently');
 check(typeof ensurePersonalPublicFeedAccount==='function'&&typeof openPublicFeedCollection==='function'&&typeof savePublicFeedCollection==='function','actual existing editing entry functions registered');
 check(typeof C.publicFeedReading==='undefined','membership evaluation does not require loading implementation');
 await loader.loadGroups(['public-feeds']);
 check(C.readers.PublicFeed.supportsRequestContext===true&&typeof C.readers.PublicFeed.bindRow==='function','actual guarded reader and row binding registered');
 check(typeof window.renderPublicFeedsList==='function'&&typeof window.loadPublicFeed==='function','visitor compatibility entries remain available');
 check(delivered.filter(url=>targets.has(url)).length===5,'shared catalogue not replayed across readiness groups');
 check(Object.keys(C.state).length===0,'registration has no editor/reader operation state');
}

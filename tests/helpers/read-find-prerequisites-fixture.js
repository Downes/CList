function readFindPrerequisiteChecks(groups,check){
 const plan=createFeaturePlan(groups);
 for(const [ids,count]of [[['public-feed-presentation'],13],[['find-framework'],14],[['navigation','public-feeds'],26],
 ...['openalex','commons','duckduckgo','oasis'].map(key=>[['navigation','search-'+key],27])]){
  const scripts=plan.resolve(ids).scripts;
  check(scripts.length===count,ids.join('+')+' script count');
  check(!scripts.some(url=>url.startsWith('js/editors/')),ids.join('+')+' omits editor framework');
 }
 check(plan.resolve(['editor-framework']).scripts.length===17,'editor still has explicit prerequisites');
 check(plan.forAccountTypes([]).scripts.some(url=>url.startsWith('js/editors/editor-switch.js')),'full fallback retains editor lifecycle');
 check(plan.resolve(['reader-menus']).scripts.some(url=>url.startsWith('js/references/references.js')),'shared reference support retained');
}

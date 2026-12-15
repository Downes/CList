// Production manifest/real planner only; no account access, script evaluation or writes.
function mastodonPrerequisiteChecks(groups,check){
 const plan=createFeaturePlan(groups),scripts=plan.resolve(['mastodon-core']).scripts;
 const has=path=>scripts.some(url=>url.split('?')[0]===path);
 check(has('js/ai/translate.js'),'Translation entry helpers available');
 check(has('js/reader/navigation.js'),'Shared navigation available');
 check(has('js/references/references.js'),'Shared references available');
 check(scripts.findIndex(url=>url.startsWith('js/ai/translate.js'))<scripts.findIndex(url=>url.startsWith('js/services/mastodon/mastodon_reader.js')),'Translation registration precedes Mastodon reader');
 check(!scripts.some(url=>url.startsWith('js/editors/')),'Reader closure omits editor implementations');
 check(!scripts.some(url=>url.startsWith('js/services/bluesky/')),'Reader closure omits unrelated service');
}

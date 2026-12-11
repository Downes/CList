// Actual production selection, loader and panel dispatch; common delivery/resources mocked.
async function runEditorSharingDemandChecks(check) {
 const plan=createFeaturePlan(editorSharingDemandGroups),group=editorSharingDemandGroups.find(g=>g.id==='editor-sharing'),core=editorSharingDemandGroups.find(g=>g.id==='collab-core');
 check(group.onDemand&&group.scripts.length===1,'one dispatch implementation is demand-only');
 check(core.onDemand&&core.scripts.length===28,'Collab core is demand-only');
 check(plan.scripts.length===389&&plan.forAccountTypes([]).scripts.length===174&&plan.forAccountTypes(null).scripts.length===261,'production selection counts');
 check(!plan.forAccountTypes([]).scripts.includes(group.scripts[0]),'unconfigured profile omits panel dispatch');
 check(!plan.forAccountTypes(null).scripts.includes(group.scripts[0]),'all configured profile also omits panel dispatch');
 check(plan.forAccountTypes([]).scripts.some(url=>url.startsWith('js/editors/editor-sharing.js?')),'visibility and compatibility API remain common');
 const delivered=[],loader=createFeatureLoader(editorSharingDemandGroups,{loadScript:async url=>{delivered.push(url);if(group.scripts.includes(url))await deliverEditorSharingPanel(url);}});
 window.CList.startup={ensureGroups:async(ids,current)=>{if(!current())return false;await loader.loadGroups(ids);return current();}};
 await loader.loadAccountTypes(null);
 check(typeof window.CList.editorSharingHandler==='undefined','actual panel registration absent after common loading');
 currentEditor='etherpad';refreshEditorShareButton();const count=delivered.length;notifyEditorSharingChanged();await Promise.resolve();
 check(!document.getElementById('editor-share-button').hidden&&delivered.length===count,'showing capable toolbar does not load implementation');
 await shareActiveEditor();
 check(typeof window.CList.editorSharingHandler==='function','first action evaluates actual panel script');
 check(delivered.filter(url=>group.scripts.includes(url)).length===1,'implementation delivered once');
 check(document.getElementById('generic-modal').querySelector('h3').textContent==='Share this Etherpad','captured resource reaches existing panel');
 await shareActiveEditor();check(delivered.length===count+core.scripts.length+1,'loaded action does not replay scripts');
 check(sharingRequests.length===0&&sharingPosts.length===0&&sharingCopies.length===0,'no access API, publishing or clipboard action');
 check(!JSON.stringify(window.CList.state.collabSharing).includes('synthetic-private-token'),'state excludes credentials');
 document.getElementById('generic-modal')?.remove();
}

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({document:{getElementById:()=>null},console});
for(const file of ['js/core/feature-plan.js','js/core/feature-loader.js','js/core/app-startup.js','tests/helpers/feature-groups-fixture.js']) {
    vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}
let checks=0;
for(const [name,run] of vm.runInContext('featureGroupCases',context)) {
    test(name,()=>run((condition,message)=>{assert.ok(condition,message);checks++;}));
}
test.after(()=>console.log('Feature groups shared assertions:',checks));
test('production manifest retains S01 order plus catalogue and preference foundation prerequisites',()=>{
    const html=fs.readFileSync('index.html','utf8');
    const groups=JSON.parse(html.match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
    const plan=context.createFeaturePlan(groups),flattened=groups.flatMap(group=>group.scripts);
    assert.deepEqual(Array.from(plan.scripts),flattened);
    const snapshot=fs.readFileSync('docs/ai/selective-loading-inventory.md','utf8').split('## Full feature manifest')[1];
    const previous=[...snapshot.matchAll(/^\| \d+ \| `([^`]+)` \|/gm)].map(match=>match[1].split('?')[0]);
    const expected=['js/core/service-catalog.js',...previous];
    expected.splice(expected.indexOf('js/accounts/account-state.js'),0,'js/accounts/service-preferences-state.js','js/accounts/service-preferences-workflow.js');
    expected.splice(expected.indexOf('js/accounts/personal-options.js'),0,'js/accounts/service-preferences.js','js/accounts/service-preferences-view.js');
    expected.splice(expected.indexOf('js/services/localrss/localrss.js'),0,'js/services/localrss/localrss_shared.js');
    expected.splice(expected.indexOf('js/services/etherpad/etherpad_requests.js'),0,'js/services/etherpad/etherpad_entry.js');
    expected.splice(expected.indexOf('js/services/annotate/annotate_requests.js'),0,'js/annotations/annotation-context.js','js/annotations/annotation-quotes.js');
    expected.splice(expected.indexOf('js/editors/editor-state.js'),0,'js/editors/editor-feature-catalog.js');
    expected.splice(expected.indexOf('js/search/find-state.js'),0,'js/search/search-provider-catalog.js');
    expected.splice(expected.indexOf('js/chat/dynamicp2p_session_view.js'),0,'js/services/discussions/discussions-account.js','js/chat/dynamicp2p_share_view.js','js/chat/chat-entry.js');
    expected.splice(expected.lastIndexOf('js/chat/dynamicp2p_share_view.js'),1);
    expected.splice(expected.indexOf('js/services/collab/collab_setup_workflow.js'),1);
    expected.splice(expected.indexOf('js/services/collab/collab_setup.js'),0,'js/services/collab/collab_setup_workflow.js');
    expected.splice(expected.indexOf('js/ai/chatgpt.js'),1);
    expected.splice(expected.indexOf('js/ai/chatgpt_requests.js'),0,'js/ai/chatgpt.js');
    expected.push('js/editors/editor-sharing-panel.js');
    expected.splice(expected.indexOf('js/ai/translate-workflow.js'),1);
    expected.splice(expected.indexOf('js/ai/translate.js')+1,0,'js/ai/translate-workflow.js');
    expected.splice(expected.indexOf('js/ai/summarize-view.js'),1);
    expected.splice(expected.indexOf('js/ai/summarize.js'),1);
    expected.splice(expected.indexOf('js/ai/summarize-workflow.js'),0,'js/ai/summarize-view.js','js/ai/summarize.js');
    expected.splice(expected.indexOf('js/reader/public-feed-view.js'),1);
    expected.splice(expected.indexOf('js/reader/public-feed-requests.js'),0,'js/reader/public-feed-view.js');
    expected.splice(expected.indexOf('js/services/collab/collab_opening_workflow.js'),1);
    expected.splice(expected.indexOf('js/services/collab/collab_creation_workflow.js'),1);
    expected.splice(expected.indexOf('js/services/collab/collab_documents_requests.js'),0,'js/services/collab/collab_opening_workflow.js','js/services/collab/collab_creation_workflow.js','js/services/collab/collab-entry.js');
    assert.deepEqual(flattened.map(url=>url.split('?')[0]),expected);
    assert.ok(flattened.every(url=>fs.existsSync(url.split('?')[0])));
    assert.ok(html.indexOf('src="js/core/feature-plan.js') < html.indexOf('src="js/core/feature-loader.js'));
    assert.ok(html.indexOf('src="js/core/feature-loader.js') < html.indexOf('src="js/core/app-startup.js'));
});

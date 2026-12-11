const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({document:{getElementById:()=>null},console});
for(const file of ['js/feature-plan.js','js/feature-loader.js','js/app-startup.js','tests/helpers/feature-groups-fixture.js']) {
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
    const expected=['js/service-catalog.js',...previous];
    expected.splice(expected.indexOf('js/account-state.js'),0,'js/service-preferences-state.js','js/service-preferences-workflow.js');
    expected.splice(expected.indexOf('js/personal-options.js'),0,'js/service-preferences.js','js/service-preferences-view.js');
    expected.splice(expected.indexOf('js/localrss.js'),0,'js/localrss_shared.js');
    expected.splice(expected.indexOf('js/etherpad_requests.js'),0,'js/etherpad_entry.js');
    expected.splice(expected.indexOf('js/annotate_requests.js'),0,'js/annotation-context.js','js/annotation-quotes.js');
    expected.splice(expected.indexOf('js/editor-state.js'),0,'js/editor-feature-catalog.js');
    expected.splice(expected.indexOf('js/find-state.js'),0,'js/search-provider-catalog.js');
    expected.splice(expected.indexOf('js/dynamicp2p_session_view.js'),0,'js/discussions-account.js','js/dynamicp2p_share_view.js','js/chat-entry.js');
    expected.splice(expected.lastIndexOf('js/dynamicp2p_share_view.js'),1);
    expected.splice(expected.indexOf('js/collab_setup_workflow.js'),1);
    expected.splice(expected.indexOf('js/collab_setup.js'),0,'js/collab_setup_workflow.js');
    expected.splice(expected.indexOf('js/chatgpt.js'),1);
    expected.splice(expected.indexOf('js/chatgpt_requests.js'),0,'js/chatgpt.js');
    expected.push('js/editor-sharing-panel.js');
    expected.splice(expected.indexOf('js/translate-workflow.js'),1);
    expected.splice(expected.indexOf('js/translate.js')+1,0,'js/translate-workflow.js');
    expected.splice(expected.indexOf('js/summarize-view.js'),1);
    expected.splice(expected.indexOf('js/summarize.js'),1);
    expected.splice(expected.indexOf('js/summarize-workflow.js'),0,'js/summarize-view.js','js/summarize.js');
    expected.splice(expected.indexOf('js/public-feed-view.js'),1);
    expected.splice(expected.indexOf('js/public-feed-requests.js'),0,'js/public-feed-view.js');
    expected.splice(expected.indexOf('js/collab_opening_workflow.js'),1);
    expected.splice(expected.indexOf('js/collab_creation_workflow.js'),1);
    expected.splice(expected.indexOf('js/collab_documents_requests.js'),0,'js/collab_opening_workflow.js','js/collab_creation_workflow.js','js/collab-entry.js');
    assert.deepEqual(flattened.map(url=>url.split('?')[0]),expected);
    assert.ok(flattened.every(url=>fs.existsSync(url.split('?')[0])));
    assert.ok(html.indexOf('src="js/feature-plan.js') < html.indexOf('src="js/feature-loader.js'));
    assert.ok(html.indexOf('src="js/feature-loader.js') < html.indexOf('src="js/app-startup.js'));
});

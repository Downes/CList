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
    for(const name of ['auth-panel-state','auth-panel-view','auth-panel'])expected.splice(expected.indexOf('js/accounts/'+name+'.js'),1);
    // FS33 makes pure collection parsing available before file recognition.
    expected.splice(expected.indexOf('js/collections/collection-formats.js'),1);
    expected.splice(expected.indexOf('js/files/page-store-idb.js'),0,'js/collections/collection-formats.js');
    // FS41/44 approved dependency placement; immutable historical snapshot unchanged.
    const moveGroupBefore=(id,before)=>{
        const paths=groups.find(group=>group.id===id).scripts.map(url=>url.split('?')[0]);
        for(const file of paths){const index=expected.indexOf(file);assert.ok(index>=0);expected.splice(index,1);}
        const at=expected.indexOf(before);assert.ok(at>=0);expected.splice(at,0,...paths);
    };
    moveGroupBefore('storage-account-data','js/core/external-libraries.js');
    for(const id of ['annotation-shared','annotation-context','navigation','translation-entry'])moveGroupBefore(id,'js/services/mastodon/mastodon.js');
    expected.splice(expected.indexOf('js/accounts/personal-options-workflow.js'),0,'js/services/proxyp/proxyp_account.js');
    expected.splice(expected.indexOf('js/migration/migration-preparation-workflow.js'),0,...['orcid_account','orcid_openid','orcid_association_workflow','orcid_profile','orcid_association_view','orcid_association'].map(name=>'js/services/orcid/'+name+'.js'));
    expected.splice(expected.indexOf('js/services/orcid/orcid_association_workflow.js'),0,'js/services/pws/pws_account_view.js','js/services/pws/pws_account.js','js/services/pws/pws_save.js','js/services/pws/pws_identity.js','js/services/pws/pws_transport.js','js/services/pws/pws_setup.js','js/services/pws/pws_publication.js','js/services/pws/pws_private_storage.js','js/services/pws/pws_delegation.js','js/services/pws/pws_grants.js','js/files/document-copy.js','js/services/pws/pws_encrypted_document.js','js/services/pws/pws_owned_document.js');
    expected.splice(expected.indexOf('js/reader/reader.js')+1,0,'js/services/pws/pws_document_library.js','js/services/pws/pws_document_library_view.js');
    // Survey (2026-12-19) is an onDemand group: a survey is structured data edited
    // standalone (no account required to create/edit/save it). Survey accounts are only
    // read-pane sources and post/save destinations, dispatched via auditedReaderGroups
    // (service-catalog.js), not accountType.
    expected.splice(expected.indexOf('js/editors/slides/slides.js')+1,0,'js/services/survey/survey-account.js','js/services/survey/survey-io.js','js/services/survey/survey-form.js','js/services/survey/survey-formats.js','js/editors/survey/survey-view.js','js/editors/survey/survey.js','js/services/survey/survey-read.js');
    assert.deepEqual(flattened.map(url=>url.split('?')[0]),expected);
    assert.ok(flattened.every(url=>fs.existsSync(url.split('?')[0])));
    assert.ok(html.indexOf('src="js/core/feature-plan.js') < html.indexOf('src="js/core/feature-loader.js'));
    assert.ok(html.indexOf('src="js/core/feature-loader.js') < html.indexOf('src="js/core/core-loading.js'));
    const late=JSON.parse(html.match(/id="app-core-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
    assert.ok(late[0].startsWith('js/core/app-startup.js?'));
});

const {scriptPath}=require('./helpers/script-paths.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(scriptPath(name), 'utf8');

function fixture() {
    const writes = [], saved = [], touched = [], local = [], failures = [], shown = [], busy = [], titles = [];
    const account = { type: 'CListBin', instance: 'https://bin.test', permissions: 'b' };
    const cList = { state: {}, config: { flaskSiteUrl: 'https://kv.test' }, keys: { SERVICE_TYPE_PREFERENCES:'clist:service-type-preferences', ACCESS_TOKEN: 'access_token' },
        ui: { webPagePublishing: {
            readTitle: () => 'Captured title', begin() {}, setBusy: value => busy.push(value),
            chooseVersion: async () => 'overwrite', published: outcome => shown.push(outcome), fail: error => failures.push(error.message),
        } }, binPublishers: { CListBin: {
            publish: async (...args) => { writes.push(['publish', ...args]); return { url: 'https://bin.test/new', serviceId: 'new-remote' }; },
            update: async (...args) => { writes.push(['update', ...args]); return { url: 'https://bin.test/old' }; },
        } }, pageStore: { recordPublication: async (...args) => local.push(args) } };
    const context = vm.createContext({ window: { CList: cList }, structuredClone, crypto: { randomUUID: () => 'new' },
        currentEditor: 'rich', currentLoadedPage: null,
        editorHandlers: { rich: { getPublishContent: async () => ({ type: 'text/html', value: '<p>Viewable</p>' }),
            getContent: () => assert.fail('prefer editor getPublishContent API') } },
        getSiteSpecificCookie: () => 'token', getEncKey: async () => 'key',
        ensureAccountsLoaded: async () => [{ key: account.instance, value: JSON.stringify(account) }],
        parseAccountValue: record => JSON.parse(record.value), _currentAuthorDid: () => 'captured-author',
        _embedWebPageIdentity: (content, type, title, id) => { titles.push(title); return id + ':' + content; },
        _saveWebPageRecord: async record => { saved.push(record); return 'page:new'; },
        _touchOrForkWebPageRecord: async (...args) => { touched.push(args); return { pageKey: 'page:old', id: 'urn:uuid:old', forked: false }; },
        setLoadedPage: page => { context.currentLoadedPage = { ...page }; },
        showRepublishStatus: (message, isError) => { if (isError) failures.push(message); },
    });
    for (const name of ['service-catalog.js', 'service-preferences-state.js', 'service-preferences-workflow.js', 'account-state.js', 'web-page-workflow.js', 'web-page-publishing.js']) vm.runInContext(read(name), context);
    vm.runInContext('publishServicePreferencePolicy(createServiceTypePreferences(),()=>true)', context);
    const page = { kind: 'page', id: 'urn:uuid:old', pageKey: 'page:old', service: 'CListBin', accountInstance: account.instance,
        serviceId: 'old-remote', url: 'https://bin.test/old', title: 'Original', mimeType: 'application/vnd.clist.slides+json' };
    return { context, cList, account, page, writes, saved, touched, local, failures, shown, busy, titles };
}

test('controller captures title/source before awaiting editor API and leaves a newly opened page untouched', async () => {
    const f = fixture(); let release;
    f.context.editorHandlers.rich.getPublishContent = async () => new Promise(resolve => { release = resolve; });
    const pending = f.context.postToWebPage(); await f.context.postToWebPage();
    f.cList.ui.webPagePublishing.readTitle = () => 'Later'; f.context.currentLoadedPage = { kind: 'local-page', id: 'later' };
    release({ type: 'text/html', value: '<p>Captured</p>' }); await pending;
    assert.equal(f.writes.length, 1); assert.equal(f.saved[0].title, 'Captured title');
    assert.equal(f.context.currentLoadedPage.id, 'later'); assert.equal(f.local.length, 0);
    assert.equal(f.cList.state.webPagePublishing.busy, false); assert.deepEqual(f.busy, [true, false]);
});

test('connected PWS HTML destination is explicitly selected and loads the adapter only on action',async()=>{
    const f=fixture(),space={type:'PWS',instance:'https://pws.test/space/example/',title:'My Space',pwsStage:'connected',pwsOwnerDid:'did:key:owner',permissions:''},groups=[];
    f.context.ensureAccountsLoaded=async()=>[f.account,space].map(data=>({key:data.instance,value:JSON.stringify(data)}));
    f.cList.ui.webPagePublishing.chooseDestination=async choices=>{assert.equal(choices.length,2);assert.equal(choices[1].service,'PWS');assert.equal(choices[1].instance,space.instance);return 1;};
    f.cList.startup={ensureGroups:async(ids,current,opts)=>{groups.push(Array.from(ids));assert.equal(current(),true);assert.equal(opts.partial,true);f.context.pwsCreateWebPageAdapter=()=>({
        publish:async(...args)=>{f.writes.push(['pws',...args]);return {url:space.instance+'clist-published/page.html',serviceId:'page.html'};},
        update:async(...args)=>{f.writes.push(['pws-update',...args]);return {url:space.instance+'clist-published/page.html',serviceId:'page.html'};},
    });return true;}};
    const result=await f.context.postToWebPage();assert.equal(result.status,'published');assert.deepEqual(groups,[['pws-publication']]);assert.equal(f.saved[0].service,'PWS');assert.equal(f.saved[0].accountInstance,space.instance);
    assert.equal(f.writes[0][0],'pws');assert.equal(f.writes[0][4].instance,space.instance);
    await f.context.playRepublish();assert.equal(f.writes[1][0],'pws-update');assert.equal(f.writes[1][1],'page.html');
});

test('one Post publishes the native PWS page before Mastodon and stores only the page receipt',async()=>{
    const f=fixture(),space={type:'PWS',instance:'https://pws.test/space/example/',title:'My Space',pwsStage:'connected',pwsOwnerDid:'did:key:owner',permissions:''};
    const social={type:'Mastodon',instance:'https://social.test',title:'Social',permissions:'w',maxlength:200};
    const url=space.instance+'clist-published/page.html',calls=[],groups=[];
    f.cList.accounts=[social,space].map(data=>({key:data.instance,value:JSON.stringify(data)}));
    f.cList.state.publishing={selectedAccountKeys:[social.instance,space.instance],busy:false};
    f.cList.ui.publishing={begin(){},setBusy(){},finish(){},update(){},notice(){},fail(e){f.failures.push(e.message);}};
    f.cList.startup={ensureGroups:async(ids,current)=>{groups.push(Array.from(ids));assert.equal(current(),true);f.context.pwsCreateWebPageAdapter=()=>({publish:async(content,mime)=>{calls.push(['page',content,mime]);return {url,serviceId:'page.html'};}});return true;}};
    f.cList.publishers={Mastodon:{publish:async(account,title,content,refs,options)=>{calls.push(['social',content,options.requiredLink]);return 'https://social.test/status';}}};
    Object.assign(f.context,{getAccounts:async()=>f.cList.accounts,readPublicationFields:()=>({title:'Title',referenceHtml:''}),getReferences:()=>[],packagePost:async()=>'<div>Short ordinary post</div>',removeHtml:text=>text.replace(/<[^>]+>/g,'')});
    for(const name of ['publishing-workflow.js','publish.js'])vm.runInContext(read(name),f.context);
    const result=await f.context.postAll();
    assert.deepEqual(f.failures,[]);assert.equal(result.primaryUrl,url);
    assert.match(calls[0][1],/<p>Viewable<\/p>/);assert.doesNotMatch(calls[0][1],/Short ordinary post/);
    assert.deepEqual(calls[1],['social','Title '+url,url]);assert.deepEqual(groups,[['pws-publication']]);
    assert.equal(f.saved.length,1);assert.equal(f.saved[0].service,'PWS');assert.equal(f.context.currentLoadedPage.url,url);
});

test('PWS prepared accounts and unsupported formats are not offered; cancelling destination performs no write or demand load',async()=>{
    for(const mode of ['prepared','text','cancel']){
        const f=fixture(),space={type:'PWS',instance:'https://pws.test/space/example/',pwsStage:mode==='prepared'?'prepared':'connected',pwsOwnerDid:'did:key:owner'};
        f.context.ensureAccountsLoaded=async()=>[f.account,space].map(data=>({key:data.instance,value:JSON.stringify(data)}));
        f.cList.startup={ensureGroups:async()=>assert.fail('unexpected PWS load')};
        if(mode==='text')f.context.editorHandlers.rich.getPublishContent=async()=>({type:'application/json',value:'{}'});
        f.cList.ui.webPagePublishing.chooseDestination=async()=>{assert.equal(mode,'cancel');return null;};
        await f.context.postToWebPage();assert.equal(f.writes.length,mode==='cancel'?0:1);
        if(mode==='cancel')assert.equal(f.cList.state.webPagePublishing.status,'cancelled');
        else assert.equal(f.writes[0][0],'publish');
    }
});

test('overwrite choice uses the captured original resource and never redirects to a different loaded page', async () => {
    const f = fixture(); f.context.currentLoadedPage = f.page; let choose;
    f.cList.ui.webPagePublishing.chooseVersion = () => new Promise(resolve => { choose = resolve; });
    const pending = f.context.postToWebPage(); await new Promise(resolve => setImmediate(resolve));
    assert.equal(f.cList.state.webPagePublishing.status, 'awaiting-choice');
    const other = { ...f.page, id: 'other', serviceId: 'other-remote' }; f.context.currentLoadedPage = other;
    choose('overwrite'); const result = await pending;
    assert.equal(f.writes[0][1], 'old-remote'); assert.equal(f.touched[0][0], 'page:old');
    assert.equal(f.context.currentLoadedPage, other); assert.equal(result.id, 'urn:uuid:old');
});

test('cancelled choices never write; republish updates its original destination using viewable MIME', async () => {
    const f = fixture(); f.context.currentLoadedPage = f.page;
    f.cList.ui.webPagePublishing.chooseVersion = async () => 'cancel';
    assert.equal(await f.context.postToWebPage(), null); assert.equal(f.writes.length, 0);
    assert.equal(f.cList.state.webPagePublishing.status, 'cancelled');
    const result = await f.context.playRepublish();
    assert.equal(f.writes[0][0], 'update'); assert.equal(f.writes[0][3], 'text/html');
    assert.equal(f.context.currentLoadedPage.mimeType, 'text/html'); assert.equal(result.status, 'published');
    assert.equal(f.context.currentLoadedPage.id, 'urn:uuid:old');
});

test('local-page publication updates only the original local annotation and live pointer', async () => {
    const f = fixture(); f.context.currentLoadedPage = { kind: 'local-page', id: 'native' };
    await f.context.postToWebPage();
    assert.equal(f.local[0][0], 'native'); assert.equal(f.saved.length, 0);
    assert.equal(f.context.currentLoadedPage.publicationUrl, 'https://bin.test/new'); assert.equal(f.context.currentLoadedPage.format, 'HTML');
});

test('a rejected write reports once and cleans busy state; metadata failure stays published', async () => {
    const f = fixture();
    f.cList.binPublishers.CListBin.publish = async () => { throw Error('remote rejected'); };
    assert.equal(await f.context.postToWebPage(), null); assert.equal(f.failures.length, 1);
    assert.equal(f.cList.state.webPagePublishing.busy, false); assert.equal(f.saved.length, 0);
    f.cList.binPublishers.CListBin.publish = async () => { f.writes.push('write'); return { url: 'https://bin.test/new' }; };
    f.context._saveWebPageRecord = async () => { throw Error('metadata rejected'); };
    const outcome = await f.context.postToWebPage();
    assert.equal(outcome.status, 'published'); assert.equal(outcome.metadataError, 'metadata rejected');
    assert.equal(f.failures.length, 1); assert.equal(f.shown.length, 1); assert.equal(f.writes.length, 1);
    assert.equal(f.cList.state.webPagePublishing.error, undefined);
});

test('session changes during editor capture prevent both remote and metadata writes', async () => {
    const f = fixture(); let release;
    f.context.editorHandlers.rich.getPublishContent = async () => new Promise(resolve => { release = resolve; });
    const pending = f.context.postToWebPage(); f.context.getSiteSpecificCookie = () => 'different-token';
    release({ type: 'text/html', value: '<p>Content</p>' }); await pending;
    assert.equal(f.writes.length, 0); assert.equal(f.saved.length, 0); assert.match(f.failures[0], /session changed/);
});

test('collection republish still delegates to its existing controller', async () => {
    const f = fixture(); let count = 0; f.context.currentLoadedPage = { kind: 'collection' };
    f.context.window.republishCollection = async () => { count++; };
    await f.context.playRepublish(); assert.equal(count, 1); assert.equal(f.writes.length, 0);
});

test('republish completion after a page switch does not label the newly opened page as republished', async () => {
    const f = fixture(); let release, shownAtIndicator;
    f.context.currentLoadedPage = f.page;
    f.cList.binPublishers.CListBin.update = async () => new Promise(resolve => { release = resolve; });
    f.cList.ui.webPagePublishing.published = (_, atIndicator) => { shownAtIndicator = atIndicator; };
    const pending = f.context.playRepublish(); await new Promise(resolve => setImmediate(resolve));
    const other = { ...f.page, id: 'other' }; f.context.currentLoadedPage = other;
    release({ url: 'https://bin.test/old' }); await pending;
    assert.equal(shownAtIndicator, false); assert.equal(f.context.currentLoadedPage, other);
});

test('web-page publication cannot clear the feedback of an active ordinary post', async () => {
    const f = fixture(); f.cList.state.publishing = { busy: true };
    await f.context.postToWebPage();
    assert.equal(f.writes.length, 0); assert.equal(f.busy.length, 0); assert.match(f.failures[0], /current post publication/);
});

function withOrcid(f){
 Object.assign(f.context,{URL,location:{origin:'https://localhost.mooc.ca:51888'}});
 vm.runInContext(fs.readFileSync('js/services/orcid/orcid_account.js','utf8'),f.context);
 const row={key:'orcid',value:JSON.stringify({type:'ORCID',orcidId:'0000-0002-1825-0097',clientId:'APP-fixture-client',includeCreator:true})};f.cList.accounts=[row];return row;
}
test('selected ORCID is added without changing captured DID and requires no OpenID runtime',async()=>{
 const f=fixture();withOrcid(f);let prepared;
 f.cList.startup={ensureGroups:async(ids,current,options)=>{prepared=ids.join(',');assert.equal(options.partial,true);return current();}};
 await f.context.postToWebPage();
 assert.equal(f.writes.length,1);assert.equal(prepared,'orcid-account');assert.equal(f.saved[0].authorDid,'captured-author');assert.equal(f.saved[0].creatorDid,'captured-author');assert.equal(f.saved[0].creatorOrcid,'https://orcid.org/0000-0002-1825-0097');
});
test('ORCID account replacement during content read cannot publish old consent',async()=>{
 const f=fixture(),row=withOrcid(f);let complete;f.context.editorHandlers.rich.getPublishContent=()=>new Promise(r=>complete=r);
 const pending=f.context.postToWebPage();row.value=JSON.stringify({type:'ORCID',orcidId:'0000-0001-5109-3700'});complete({type:'text/html',value:'<p>Body</p>'});await pending;
 assert.equal(f.writes.length,0);assert.match(f.failures.at(-1),/changed/);
});
test('saved ORCID preference skips plain text and rejects invalid HTML identity before writes',async()=>{
 for(const mode of ['text','invalid']){const f=fixture(),row=withOrcid(f);if(mode==='text')f.context.editorHandlers.rich.getPublishContent=async()=>({type:'text/plain',value:'body'});else row.value=JSON.stringify({type:'ORCID',orcidId:'invalid',includeCreator:true});
 await f.context.postToWebPage();assert.equal(f.writes.length,mode==='text'?1:0);assert.equal(f.failures.length,mode==='text'?0:1);}
});
test('republish retains the original DID paired with ORCID instead of attributing it to current publisher',async()=>{
 const f=fixture();withOrcid(f);f.context.currentLoadedPage={...f.page,mimeType:'text/html',creatorOrcid:'https://orcid.org/0000-0002-1825-0097',creatorDid:'did:key:original-creator',authorDid:'did:key:previous-publisher'};
 await f.context.playRepublish();assert.equal(f.touched[0][2].creatorDid,'did:key:original-creator');assert.equal(f.touched[0][2].creatorOrcid,'https://orcid.org/0000-0002-1825-0097');
});

test('disabled or absent saved ORCID preference adds no new creator metadata',async()=>{
 for(const value of [false,undefined]){const f=fixture(),row=withOrcid(f);const data=JSON.parse(row.value);if(value===undefined)delete data.includeCreator;else data.includeCreator=false;row.value=JSON.stringify(data);
 await f.context.postToWebPage({orcidAccountKey:'orcid'});assert.equal(f.writes.length,1);assert.equal(f.saved[0].creatorOrcid,undefined);}
});
test('revoking saved preference during content capture prevents publication with old consent',async()=>{
 const f=fixture(),row=withOrcid(f);let complete;f.context.editorHandlers.rich.getPublishContent=()=>new Promise(r=>complete=r);
 const pending=f.context.postToWebPage();row.value=JSON.stringify({...JSON.parse(row.value),includeCreator:false});complete({type:'text/html',value:'<p>Body</p>'});await pending;assert.equal(f.writes.length,0);assert.match(f.failures[0],/changed/);
});
test('ambiguous enabled ORCID accounts require correction in account settings, never silent selection',async()=>{
 const f=fixture(),row=withOrcid(f);f.cList.accounts.push({key:'other',value:row.value});await f.context.postToWebPage();assert.equal(f.writes.length,0);assert.match(f.failures[0],/More than one ORCID/);
});

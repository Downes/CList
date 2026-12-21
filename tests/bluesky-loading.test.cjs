const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');const body=new Element('body');
const document={body,getElementById:()=>null,createElement(tag){const node=new Element(tag);Object.defineProperty(node,'isConnected',{get(){return !!this.parentNode?.isConnected;}});return node;}};
const context=vm.createContext({URL,history:{pushState(){}},window:{CList:{ui:{},readers:{}},addEventListener(){}},document,structuredClone,AbortController,setTimeout:()=>0,escapeHtml:value=>String(value),console:{error(){}}});
for(const file of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle','oauth_callback','account-reauthorization','account-form','account-panel','reader-state','reader'])vm.runInContext(fs.readFileSync(scriptPath(file + '.js'),'utf8'),context,{filename:file+'.js'});
for(const file of ['startup-foundation','bluesky-loading'])vm.runInContext(fs.readFileSync('tests/helpers/'+file+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('blueskyLoadingCases',context))test(name,{timeout:2000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Bluesky loading shared assertions:',count));
test('production social profile matrix keeps Discord configured while checking social files and late Bluesky registration has no service effects',()=>{
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups);
    const demand=new Set(groups.filter(group=>group.onDemand).flatMap(group=>group.scripts));
    const all=Array.from(plan.scripts),none=Array.from(plan.forAccountTypes(['Discord','Blogger','WordPress','Dropbox','LOCALRSS','Etherpad','gRSShopper','Hypothesis','AI','JSONBin','Gist','0x0','CListBin','Calendar','Collab','Annotate','ORCID','Proxyp','PWS']).scripts),bsky=Array.from(plan.forAccountTypes(['Bluesky','Discord','Blogger','WordPress','Dropbox','LOCALRSS','Etherpad','gRSShopper','Hypothesis','AI','JSONBin','Gist','0x0','CListBin','Calendar','Collab','Annotate','ORCID','Proxyp','PWS']).scripts),masto=Array.from(plan.forAccountTypes(['Mastodon','Discord','Blogger','WordPress','Dropbox','LOCALRSS','Etherpad','gRSShopper','Hypothesis','AI','JSONBin','Gist','0x0','CListBin','Calendar','Collab','Annotate','ORCID','Proxyp','PWS']).scripts);
    assert.equal(all.length,405);assert.equal(none.length,242);assert.equal(bsky.length,247);assert.equal(masto.length,251);
    assert.deepEqual(Array.from(plan.forAccountTypes(['Mastodon','Bluesky','Discord','Blogger','WordPress','Dropbox','LOCALRSS','Etherpad','gRSShopper','Hypothesis','AI','JSONBin','Gist','0x0','CListBin','Calendar','Collab','Annotate','ORCID','Proxyp','PWS']).scripts),all.filter(url=>!demand.has(url)));assert.deepEqual(Array.from(plan.forAccountTypes(null).scripts),all.filter(url=>!demand.has(url)));
    const files=groups.find(group=>group.id==='bluesky').scripts;
    assert.equal(files.length,5);assert.deepEqual(none,all.filter(url=>!url.startsWith('js/services/bluesky/')&&!url.startsWith('js/services/mastodon/')&&!demand.has(url)));
    const C={schemas:{},readers:{},publishers:{},ui:{}},late=vm.createContext({window:{CList:C},fetch:()=>{throw Error('Unexpected service effect');}});
    for(const url of files)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late,{filename:url});
    assert.equal(typeof C.readers.Bluesky.initialize,'function');assert.equal(typeof C.publishers.Bluesky.publish,'function');assert.ok(C.schemas.Bluesky);
});

test('Bluesky scoped reader declares navigation/translation and excludes unrelated editors/services',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 const scripts=Array.from(context.createFeaturePlan(groups).resolve(['bluesky']).scripts);
 assert.ok(scripts.some(url=>url.startsWith('js/ai/translate.js')));assert.ok(scripts.some(url=>url.startsWith('js/reader/navigation.js')));
 assert.ok(!scripts.some(url=>url.startsWith('js/services/mastodon/')||url.startsWith('js/editors/')));
});

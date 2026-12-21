const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
class XmlParser {parseFromString(){return {documentElement:{localName:'opml'},querySelector:()=>null};}}
const context=vm.createContext({document:menuShellDocument(),DOMParser:XmlParser,structuredClone,URL,URLSearchParams,AbortSignal,Blob,FormData,console:{error(){}},window:{CList:{state:{},config:{},ui:{},readers:{},defaults:{LOCALRSS:'https://public.invalid'}},addEventListener(){}}});
const files=['session-source','utilities','feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle',
    'service-preferences','service-preferences-view','localrss_shared','localrss','localrss_requests','localrss_view','localrss_row_view','localrss_reader','localrss_actions','localrss_options_view','localrss_options',
    'localrss_feeds_view','localrss_feeds','localrss_opml_requests','localrss_opml_view','localrss_opml','public-feeds','public-feed-requests','public-feed-editor','collection-browser'];
for(const name of files)vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context,{filename:name+'.js'});
for(const name of ['startup-foundation','service-settings','discord-loading','localrss-enablement'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('localrssEnablementCases',context))test(name,{timeout:3000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('LocalRSS enablement shared assertions:',count));
test('all 128 profiles preserve order; public feeds never pull in the personal LocalRSS group',()=>{
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups),all=Array.from(plan.scripts);
    const types=['Mastodon','Bluesky','Discord','Blogger','WordPress','Dropbox','LOCALRSS'],counts=[9,5,9,3,6,10,13];
    assert.equal(all.length,405);assert.equal(plan.foundation.scripts.length,8);
    for(let mask=0;mask<128;mask++){
        const enabled=['Etherpad','gRSShopper','Hypothesis','AI','JSONBin','Gist','0x0','CListBin','Calendar','Collab','Annotate',...types.filter((_type,i)=>mask&(1<<i))],omitted=new Set(groups.filter(g=>g.onDemand||(g.accountType&&!enabled.includes(g.accountType))).flatMap(g=>g.scripts));
        assert.deepEqual(Array.from(plan.forAccountTypes(enabled).scripts),all.filter(url=>!omitted.has(url)));
        assert.equal(plan.forAccountTypes(enabled).scripts.length,197+counts.reduce((n,c,i)=>n+(mask&(1<<i)?c:0),0));
    }
    const none=Array.from(plan.forAccountTypes([]).scripts);assert.ok(none.some(url=>url.startsWith('js/services/localrss/localrss_shared.js')));assert.ok(none.some(url=>url.startsWith('js/reader/public-feeds.js')));assert.ok(!none.some(url=>url.startsWith('js/services/localrss/localrss.js')));
    const C={readers:{},ui:{},defaults:{LOCALRSS:'https://public.invalid'},config:{flaskSiteUrl:'https://store.invalid'},keys:{ACCESS_TOKEN:'token'}},late=vm.createContext({window:{CList:C},getSiteSpecificCookie:()=> 'session',fetch:()=>{throw Error('Unexpected service effect');}});
    vm.runInContext(fs.readFileSync('js/services/localrss/localrss_shared.js','utf8'),late);
    for(const url of ['public-feed-catalog','public-feed-presentation','public-feeds','public-feed-membership'].flatMap(id=>groups.find(g=>g.id===id).scripts))vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
    assert.ok(C.readers.PublicFeed);assert.equal(C.readers.LOCALRSS,undefined);
    const files=groups.find(g=>g.id==='localrss').scripts;assert.equal(files.length,13);
    for(const url of files)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late);
    assert.ok(C.schemas.LOCALRSS);assert.equal(typeof C.readers.LOCALRSS.initialize,'function');assert.equal(typeof C.accountHooks.LOCALRSS.decorateForm,'function');
});

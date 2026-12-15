const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('tests/first-tool-baseline.browser.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
function fixture(pageSource=source,buttonId='openLeftButton'){
 const nodes=new Map(['app','result','status','run','stop','copy','label'].map(id=>[id,{}]));let listener,removed=0;
 const button={id:buttonId,disabled:false},entries=[{name:'https://private.invalid/synthetic-secret.js',initiatorType:'script',transferSize:100,responseEnd:1500}];
 const doc={getElementById:id=>id===button.id?button:id==='public-feeds-list'?{contains:node=>node.id==='feed-choice'}:null,addEventListener:(_name,fn)=>{listener=fn;},removeEventListener:()=>{removed++;},querySelector:()=>({src:'https://localhost:51888/js/core/app-startup.js?v=2026-12-13.16'})};
 const win={CList:{state:{appStartup:{phase:'guest-ready'}}},location:{pathname:'/',href:'https://localhost:51888/'},performance:{now:()=>1000,getEntriesByType:type=>type==='resource'?entries:[],getEntriesByName:name=>name==='clist:featuresReady'?[{startTime:1765.4}]:[]}};
 nodes.get('app').contentDocument=doc;nodes.get('app').contentWindow=win;
 const ctx=vm.createContext({document:{getElementById:id=>nodes.get(id)},window:{addEventListener(){}},URL,location:{href:'https://localhost:51888/tests/first-tool-baseline.browser.html'},console,Date,clearInterval(){},setInterval(){}});
 vm.runInContext(pageSource,ctx);vm.runInContext("report={firstTool:null,featuresReadyMarkMs:null};started=Date.now();",ctx);
 ctx.observeFirstTool(win,doc);
 const click=(trusted,target=button)=>listener({isTrusted:trusted,target:{closest:()=>target}});
 return{ctx,doc,win,nodes,click,removed:()=>removed,report:()=>JSON.parse(vm.runInContext('JSON.stringify(report)',ctx))};
}
test('observer records only a trusted manual guest tool request without exposing resource URLs',()=>{
 const f=fixture();f.click(false);assert.equal(f.report().firstTool,null);
 f.click(true);assert.deepEqual(f.report().firstTool,{name:'Read',requestedAtMs:1000});
 assert.equal(f.report().resourcesBeforeTool.scripts,1);assert.ok(!JSON.stringify(f.report()).includes('synthetic-secret'));
 f.win.performance.now=()=>2000;f.click(true);assert.equal(f.report().firstTool.requestedAtMs,1000);
});
test('observer measures shared readiness and leaves panel completion to the user',()=>{
 const f=fixture();f.click(true);f.win.CList.state.appStartup.phase='ready';f.ctx.sample();
 assert.equal(f.report().sharedRuntimeWaitMs,765.4);
 assert.match(f.nodes.get('status').textContent,/When the requested panel appears/);
 assert.equal(f.removed(),0);
});
test('stopping the observer detaches its passive listener',()=>{
 const f=fixture();f.ctx.finish('Stopped');assert.equal(f.removed(),1);
});
test('Read menu readiness is measured without claiming full runtime readiness',()=>{
 const f=fixture();f.click(true);
 f.win.performance.getEntriesByName=name=>name==='clist:readMenuReady'?[{startTime:1765.4}]:[];
 f.ctx.sample();assert.equal(f.report().readMenuWaitMs,765.4);assert.equal(f.report().featuresReadyMarkMs,null);
 assert.match(f.nodes.get('status').textContent,/before selecting a feed/);
});

test('feed observer records preparation and settling without collecting feed identity',()=>{
 const page=fs.readFileSync('tests/first-feed-baseline.browser.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],f=fixture(page);
 f.click(true);f.win.performance.now=()=>1900;f.click(true,{id:'feed-choice',disabled:false,textContent:'private fixture title'});
 f.win.performance.getEntriesByName=name=>name==='clist:publicFeedCodeReady'?[{startTime:2050}]:name==='clist:publicFeedSettled'?[{startTime:2400}]:[];
 f.ctx.sample();assert.equal(f.report().feedCodeWaitMs,150);assert.equal(f.report().feedSettledWaitMs,500);
 assert.ok(!JSON.stringify(f.report()).includes('private fixture title'));assert.match(f.nodes.get('status').textContent,/not proof of success/);
});

test('Find-menu observation keeps scoped readiness distinct from full runtime',()=>{
 const f=fixture(source,'openFindButton');f.click(true);
 f.win.performance.getEntriesByName=name=>name==='clist:findMenuReady'?[{startTime:1300}]:[];
 f.ctx.sample();assert.equal(f.report().findMenuWaitMs,300);assert.equal(f.report().featuresReadyMarkMs,null);
 assert.match(f.nodes.get('status').textContent,/before selecting a provider/);
});

test('search observer records scoped timing and fixed provider identity without query text',()=>{
 const page=fs.readFileSync('tests/first-search-baseline.browser.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],f=fixture(page,'openFindButton');
 f.click(true);const original=f.doc.getElementById;
 f.doc.getElementById=id=>id==='find-section'?{contains:node=>node.id==='provider-choice'}:id==='find-input'?{value:'private search text'}:original(id);
 f.win.performance.now=()=>1900;f.click(true,{id:'provider-choice',disabled:false,textContent:'auto_storiesOpenAlex'});
 f.win.performance.getEntriesByName=name=>name==='clist:findSearchCodeReady'?[{startTime:2200}]:name==='clist:findSearchSettled'?[{startTime:2700}]:[];
 f.ctx.sample();assert.equal(f.report().searchCodeWaitMs,300);assert.equal(f.report().searchSettledWaitMs,800);
 assert.equal(f.report().firstSearch.provider,'openalex');assert.ok(!JSON.stringify(f.report()).includes('private search text'));
});

test('search observer recovers timing from application marks without a provider click',()=>{
 const page=fs.readFileSync('tests/first-search-baseline.browser.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],f=fixture(page,'openFindButton');f.click(true);
 f.win.performance.getEntriesByName=name=>name==='clist:findSearchRequested'?[{startTime:1900}]:name==='clist:findSearchCodeReady'?[{startTime:2200}]:name==='clist:findSearchSettled'?[{startTime:2700}]:[];
 f.ctx.sample();assert.equal(f.report().firstSearch.source,'application request mark');assert.equal(f.report().searchCodeWaitMs,300);assert.equal(f.report().searchSettledWaitMs,800);
});

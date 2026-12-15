const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('tests/first-editor-baseline.browser.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
function fixture(){const nodes=new Map(['app','result','status','run','stop','copy','label'].map(id=>[id,{}]));let listener,removed=0;const marks={};
 const button={id:'editor-indicator',disabled:false};const doc={getElementById:id=>id===button.id?button:null,addEventListener:(_,fn)=>listener=fn,removeEventListener:()=>removed++};
 const win={location:{pathname:'/',href:'https://localhost:51888/'},CList:{state:{appStartup:{phase:'guest-ready'}}},performance:{now:()=>1000,getEntriesByType:()=>[{name:'https://secret.invalid/private.js',initiatorType:'script',responseEnd:900,transferSize:123}],getEntriesByName:name=>marks[name]||[]}};
 nodes.get('app').contentDocument=doc;nodes.get('app').contentWindow=win;
 const ctx=vm.createContext({document:{getElementById:id=>nodes.get(id)},window:{addEventListener(){}},URL,Date,console,location:{href:'https://localhost:51888/tests/first-editor-baseline.browser.html'},clearInterval(){},setInterval(){}});
 vm.runInContext(source,ctx);vm.runInContext('report={menuRequestedAtMs:null,firstEditor:null,editorReadyWaitMs:null};started=Date.now();',ctx);ctx.observe(win,doc);
 return{ctx,marks,nodes,click:trusted=>listener({isTrusted:trusted,target:{closest:()=>button}}),removed:()=>removed,report:()=>JSON.parse(vm.runInContext('JSON.stringify(report)',ctx))};}
test('first editor observation measures fixed-name stages without leaking resource URLs',()=>{const f=fixture();f.click(false);assert.equal(f.report().menuRequestedAtMs,null);f.click(true);
 for(const [phase,time]of [['Requested',1200],['CodeReady',1500],['DependenciesReady',2200],['Ready',2800]])f.marks['clist:localEditorHTML'+phase]=[{startTime:time}];
 f.ctx.sample();const r=f.report();assert.equal(r.firstEditor.name,'HTML');assert.equal(r.editorCodeWaitMs,300);assert.equal(r.editorDependenciesWaitMs,1000);assert.equal(r.editorReadyWaitMs,1600);assert.equal(r.resourcesAtReady.knownTransferBytes,123);assert.ok(!JSON.stringify(r).includes('secret.invalid'));
 assert.match(f.nodes.get('status').textContent,/Confirm typing/);f.ctx.finish('Stopped');assert.equal(f.removed(),1);});
test('no editor request leaves timing unavailable rather than zero',()=>{const f=fixture();f.click(true);f.ctx.sample();assert.equal(f.report().firstEditor,null);assert.equal(f.report().editorReadyWaitMs,null);});

test('surface diagnostics report fixed visibility/geometry and count retries without editor text',()=>{
 const f=fixture();f.click(true);const node={isConnected:true,scrollTop:500,scrollHeight:800,getBoundingClientRect:()=>({x:100,y:-400,width:600,height:0})};
 const original=f.nodes.get('app').contentDocument.getElementById;
 f.nodes.get('app').contentDocument.getElementById=id=>id==='tinymceEditorDiv'?node:original(id);
 const win=f.nodes.get('app').contentWindow;win.getComputedStyle=()=>({display:'none',visibility:'visible'});
 win.tinymce={get:()=>({initialized:true,isHidden:()=>false,getContainer:()=>node,getContent:()=>{throw Error('Never read content');}})};
 f.marks['clist:localEditorHTMLRequested']=[{startTime:1200},{startTime:4000}];f.marks['clist:localEditorHTMLReady']=[{startTime:2800}];
 f.ctx.sample();const r=f.report();assert.equal(r.editorAttemptCount,2);assert.equal(r.firstReadySurface.htmlRoot.display,'none');assert.equal(r.currentEditorSurface.tinyContainer.height,0);assert.equal(r.firstReadySurface.initialized,true);assert.equal(r.currentEditorSurface.htmlRoot.y,-400);assert.equal(r.currentEditorSurface.htmlRoot.scrollTop,500);
});

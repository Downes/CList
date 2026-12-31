const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
class XmlParser {parseFromString(){return {documentElement:{localName:'opml'},querySelector:()=>null};}}
const context=vm.createContext({document:menuShellDocument(),DOMParser:XmlParser,structuredClone,URL,URLSearchParams,AbortSignal,Blob,FormData,console:{error(){}},window:{CList:{state:{},config:{},ui:{},readers:{},defaults:{LOCALRSS:'https://public.invalid',PROXYP:'https://proxyp.mooc.ca'}},addEventListener(){}}});
const files=['session-source','utilities','feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle','service-preferences','service-preferences-view','editor-state','editor-switch'];
context.editorHandlers={};
for(const name of files)vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
for(const name of ['startup-foundation','service-settings','discord-loading'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
vm.runInContext(fs.readFileSync('js/services/etherpad/etherpad_entry.js','utf8'),context);
vm.runInContext(fs.readFileSync('tests/helpers/etherpad-enablement-fixture.js','utf8'),context);
const serviceFiles=['etherpad_requests','etherpad_document_requests','etherpad_document_workflow','etherpad_document','etherpad_document_view','etherpad_connection','etherpad_connection_view','etherpad'];
for(const name of serviceFiles)vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('etherpadEnablementCases',context))test(name,()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Etherpad enablement shared assertions:',count));
test('all256 account profiles retain order; guest entry remains common and eight-file runtime loads explicitly',()=>{
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups),all=Array.from(plan.scripts);
 const types=['Mastodon','Bluesky','Discord','Blogger','WordPress','Dropbox','LOCALRSS','Etherpad'],counts=[9,5,9,3,6,10,13,8];
 assert.equal(all.length,418);assert.equal(plan.foundation.scripts.length,8);
 for(let mask=0;mask<256;mask++){
  const enabled=['gRSShopper','Hypothesis','AI','JSONBin','Gist','0x0','CListBin','Calendar','Collab','Annotate',...types.filter((_type,i)=>mask&(1<<i))],omitted=new Set(groups.filter(g=>g.onDemand||(g.accountType&&!enabled.includes(g.accountType))).flatMap(g=>g.scripts));
  assert.deepEqual(Array.from(plan.forAccountTypes(enabled).scripts),all.filter(url=>!omitted.has(url)));
  assert.equal(plan.forAccountTypes(enabled).scripts.length,189+counts.reduce((n,c,i)=>n+(mask&(1<<i)?c:0),0));
 }
 const none=Array.from(plan.forAccountTypes([]).scripts);
 assert.ok(none.some(url=>url.startsWith('js/services/etherpad/etherpad_entry.js')));assert.ok(!none.some(url=>url.startsWith('js/services/etherpad/etherpad.js')));
 assert.equal(groups.find(g=>g.id==='etherpad').scripts.length,8);
 assert.ok(plan.resolve(['etherpad']).scripts.some(url=>url.startsWith('js/services/etherpad/etherpad.js')));
});

test('real editor view refresh eligibility preserves transfer controls',()=>{
 const document=menuShellDocument(),root=document.createElement('div');root.id='editor-instructions';document.body.appendChild(root);
 const C={ui:{}},viewContext=vm.createContext({document,window:{CList:C},makeEditorButton:()=>document.createElement('button')});
 vm.runInContext(fs.readFileSync('js/editors/editor-switch-view.js','utf8'),viewContext);
 const view=C.ui.editorSwitch;assert.equal(view.canRefreshChoices(),false);
 view.choices([]);assert.equal(view.canRefreshChoices(),true);
 view.transfer('Text','Etherpad',{});assert.equal(view.canRefreshChoices(),false);
 assert.ok(document.getElementById('editor-switch-options').textContent.includes('Transfer content'));
});

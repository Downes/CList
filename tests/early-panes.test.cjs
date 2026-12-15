const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');
function fixture(hint=false,blocked=false){
 const nodes=new Map(),store=new Map(),marks=[];
 for(const id of ['main-content','main-window','left-pane','right-pane','read-pane','write-pane','divider','startup-tools-status','pane-boot-style']){
  const node=new Element();node.classList={add(){},remove(){}};node.offsetWidth=300;
  node.getBoundingClientRect=()=>({left:0,width:id==='read-pane'?1000:1000});nodes.set(id,node);
 }
 nodes.get('pane-boot-style').dataset.loggedIn=String(hint);
 const document={currentScript:{hasAttribute:()=>true},getElementById:id=>nodes.get(id),body:{style:{}},addEventListener(){},removeEventListener(){}};
 const window={innerWidth:1024,CList:{keys:{PANE_STATE_LOGGED_IN:'in',PANE_STATE_LOGGED_OUT:'out'},state:{},config:{flaskSiteUrl:'https://fixture.invalid'}},performance:{mark:name=>marks.push(name)}};
 const context=vm.createContext({window,document,console:{error(){}},localStorage:{getItem:key=>{if(blocked)throw Error('blocked');return store.get(key)||null;},setItem:(key,value)=>{if(blocked)throw Error('blocked');store.set(key,value);}}});
 for(const name of ['pane-state','pane-view','panes'])vm.runInContext(fs.readFileSync('js/core/'+name+'.js','utf8'),context);
 return{context,window,nodes,store,marks};
}
test('early real pane modules work without session, cookie or UI helpers and preserve clicked layout on restore',()=>{
 for(const hint of [false,true]){
  const f=fixture(hint);assert.ok(f.marks.includes('clist:paneControlsReady'));
  f.context.toggleLeftPane();assert.equal(f.window.CList.state.panes.leftOpen,false);
  assert.ok(f.store.has(hint?'in':'out'));
  f.context.paneController().restore();assert.equal(f.window.CList.state.panes.leftOpen,false);
  f.context.paneController().beginDrag();f.context.paneController().drag(400);f.context.paneController().endDrag();
  assert.equal(f.window.CList.state.panes.readFlex,0.4);
 }
});
test('blocked early preference storage reports visibly but controls remain usable',()=>{
 const f=fixture(false,true);f.context.toggleLeftPane();
 assert.equal(f.window.CList.state.panes.leftOpen,false);
 assert.match(f.nodes.get('startup-tools-status').textContent,/could not be saved/);
});
test('main entry executes pane dependencies ahead of account and startup modules exactly once',()=>{
 const html=fs.readFileSync('index.html','utf8');
 const sources=[...html.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*>/g)].map(match=>match[1].split('?')[0]);
 sources.push(...JSON.parse(html.match(/id="app-core-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]).map(url=>url.split('?')[0]));
 const pane=sources.indexOf('js/core/panes.js');
 assert.ok(sources.indexOf('js/core/pane-state.js')<sources.indexOf('js/core/pane-view.js'));
 assert.ok(sources.indexOf('js/core/pane-view.js')<pane);
 for(const target of ['js/core/app-startup.js','js/accounts/kvstore.js','js/core/utilities.js'])assert.ok(pane<sources.indexOf(target));
 assert.equal(sources.filter(src=>src==='js/core/panes.js').length,1);
 assert.match(html,/<script src="js\/core\/panes.js[^" ]*" defer data-pane-shell>/);
});

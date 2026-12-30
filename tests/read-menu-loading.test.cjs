const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({document:{getElementById:()=>null}});
for(const path of ['js/core/feature-plan.js','js/core/feature-loader.js','js/core/app-startup.js','tests/helpers/read-menu-loading-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
let count=0;for(const[name,run]of vm.runInContext('readMenuLoadingCases',ctx))test(name,{timeout:2000},()=>run((ok,label)=>{assert.ok(ok,label);count++;}));
test.after(()=>console.log('Read menu shared checks:',count));
async function productionMenuFixture(){
 const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs'),doc=menuShellDocument();
 const documentEvents=new Map();doc.addEventListener=(name,fn)=>{if(!documentEvents.has(name))documentEvents.set(name,[]);documentEvents.get(name).push(fn);};
 doc.removeEventListener=(name,fn)=>documentEvents.set(name,(documentEvents.get(name)||[]).filter(value=>value!==fn));
 const {Element}=require('./helpers/account-fixture.cjs'),{NavigationElement}=require('./helpers/navigation-dom.cjs');
 const markup=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 const upgrade=node=>{for(const child of node.children){Object.setPrototypeOf(child,NavigationElement.prototype);upgrade(child);}};
 const create=doc.createElement;doc.createElement=tag=>{const node=create(tag);Object.defineProperty(node,'innerHTML',{get(){return markup.get.call(this);},set(value){markup.set.call(this,value);upgrade(this);}});node.replaceChildren=(...children)=>{node.innerHTML='';node.append(...children);};return node;};
 doc.querySelectorAll=selector=>doc.body.querySelectorAll(selector);doc.querySelector=selector=>doc.body.querySelector(selector);
 doc.createDocumentFragment=()=>doc.createElement('fragment');doc.createTextNode=text=>{const node=doc.createElement('text');node.textContent=text;return node;};
 const html=fs.readFileSync('index.html','utf8'),groups=JSON.parse(html.match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 for(const [,id]of html.matchAll(/id="([^"]+)"/g)){if(!id.startsWith('app-')&&!doc.getElementById(id)){const node=doc.createElement('div');node.id=id;doc.body.appendChild(node);}}
 const C={ui:{},state:{publishing:{selectedAccountKeys:[]}},config:{flaskSiteUrl:'https://store.invalid'},keys:{},defaults:{LOCALRSS:'https://feeds.invalid',PROXYP:'https://proxy.fixture.invalid'},accounts:[],schemas:{},readers:{},savers:[],loaders:[],publishers:{}};
 const loaded=[],requests=[],errors=[],behavior={};const context=vm.createContext({Node:{TEXT_NODE:3,ELEMENT_NODE:1},CList:C,document:doc,URL,URLSearchParams,structuredClone,AbortController,setTimeout,clearTimeout,btoa,atob,
  DOMParser:class{parseFromString(html){return{body:{childNodes:[],innerHTML:html,textContent:html.replace(/<[^>]*>/g,'')}};}},
  location:{protocol:'https:',href:'https://app.invalid/'},console:{log(){},error:(...args)=>errors.push(args),warn(){}},addEventListener(){},
  localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},fetch:async (url,init)=>{requests.push(url);if(behavior.fetch)return behavior.fetch(url,init);return{ok:true,json:async()=>url.includes('/items?')?[{id:'1',link:'https://post.invalid/one',title:'Test post',content_html:'<p>Literal test body</p>',published:1}]:[]};}});context.window=context;
 for(const path of ['js/core/session-source.js','js/core/utilities.js','js/core/ui.js','js/accounts/kvstore.js','js/core/feature-plan.js','js/core/feature-loader.js','js/core/app-startup.js'])vm.runInContext(fs.readFileSync(path,'utf8'),context,{filename:path});
 const startup=C.startup=context.createAppStartup({groups,state(){},mark(){},lock(){},unlock(){},restoreLayout(){},paint:async()=>{},yield:async()=>{},
  earlyGuestGroups:()=>['auth-form'],deferGuestRuntime:()=>true,restoreSession(){startup.accountDiscoverySettled([]);},settleSession:async()=>{},complete(){},
  loadScript:async url=>{loaded.push(url);vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),context,{filename:url});},callbackError:error=>{throw error;},actionFailure:error=>{throw error;},failure:error=>{throw error;}});
 context.openLeftInterface=panel=>doc.getElementById('left-content').appendChild(panel);
 await startup.start();return{startup,context,C,doc,loaded,requests,errors,behavior,documentEvents};
}

test('actual production Read closure opens choices and renders a feed without unrelated runtime',async()=>{
 const {startup,context,C,doc,loaded,requests,errors}=await productionMenuFixture();assert.equal(loaded.length,0);
 assert.equal(await startup.runAction(()=>context.playRead(),()=>true,{groups:['public-feed-presentation']}),true);
 assert.equal(startup.phase(),'guest-ready');assert.ok(doc.getElementById('public-feeds-list'));
 assert.equal(requests.length,1);assert.equal(context.playFind,undefined);assert.equal(context.showSavedCollections,undefined);assert.equal(context.publish,undefined);
 assert.equal(C.publicFeedReading,undefined);assert.equal(context.initializeEditor,undefined);assert.equal(loaded.length,13);
 console.log('Actual Read menu closure scripts:',loaded.length);
 // Real navigation is initialized by the entry. Pane geometry and the DOM parser
 // are mocked here; native layout/sanitization need user browser evidence.
 context.paneController=()=>({state:()=>({currentPane:'read'})});context.openLeftPane=()=>{};context.openRightPane=()=>{};
 await context.loadPublicFeed('news','News');await new Promise(resolve=>setImmediate(resolve));
 assert.equal(startup.phase(),'guest-ready');assert.ok(C.publicFeedReading);
 assert.equal(doc.getElementById('feed-container').querySelectorAll('.status-box').length,1);
 assert.equal(context.playFind,undefined);assert.equal(context.showSavedCollections,undefined);assert.equal(context.publish,undefined);
 assert.equal(errors.length,0,JSON.stringify(errors));assert.ok(loaded.length<50);
 console.log('Actual public reading closure scripts:',loaded.length);
});

test('actual guest Find closure opens public provider choices without other common tools',async()=>{
 const {startup,context,C,doc,loaded,requests,errors}=await productionMenuFixture();
 assert.equal(await startup.runAction(()=>context.playFind(),()=>true,{groups:['find-framework']}),true);
 assert.equal(startup.phase(),'guest-ready');assert.ok(doc.getElementById('find-input'));
 const text=doc.getElementById('find-section').textContent;
 for(const label of ['DuckDuckGo','Wikimedia Commons','OASIS OERs','OpenAlex'])assert.ok(text.includes(label),label);
 assert.ok(!text.includes('Google'));assert.equal(requests.length,0);assert.equal(Object.keys(C.readers).length,0);
 assert.equal(context.renderPublicFeedsList,undefined);assert.equal(context.showSavedCollections,undefined);assert.equal(context.publish,undefined);
 assert.equal(errors.length,0);assert.equal(context.initializeEditor,undefined);console.log('Actual Find menu closure scripts:',loaded.length);
});

test('actual scoped OpenAlex and Commons search/render avoid other common runtime',async()=>{
 for(const key of ['openalex','commons']){
  const {startup,context,C,doc,loaded,requests,errors,behavior}=await productionMenuFixture();
  context.paneController=()=>({state:()=>({currentPane:'read'})});context.openLeftPane=()=>{};context.openRightPane=()=>{};
  behavior.fetch=async()=>({ok:true,json:async()=>key==='openalex'?{results:[{id:'https://openalex.org/W1',display_name:'Learning research',publication_year:2026}],meta:{count:1}}:{query:{pages:{1:{pageid:1,title:'File:Learning',imageinfo:[{descriptionurl:'https://commons.wikimedia.org/wiki/File:Learning',url:'https://media.invalid/image.jpg',extmetadata:{}}]}}}}});
  await startup.runAction(()=>context.playFind(),()=>true,{groups:['find-framework']});
  const input=doc.getElementById('find-input');input.value='learning';input.listeners.input();
  await context.selectFindProvider(vm.runInContext('_findPanel',context),key);await new Promise(resolve=>setImmediate(resolve));
  assert.equal(startup.phase(),'guest-ready');assert.equal(C.state.find.status,'ready');assert.equal(requests.length,1);
  assert.equal(doc.getElementById('feed-container').querySelectorAll('.status-box').length,1);
  assert.equal(context.publish,undefined);assert.equal(context.showSavedCollections,undefined);assert.equal(context.renderPublicFeedsList,undefined);
  assert.equal(errors.length,0,JSON.stringify(errors));assert.ok(loaded.length<50);console.log('Actual scoped search closure:',key,loaded.length);
 }
});


test('actual guest Editor choices use only the framework and retain full mount readiness',async()=>{
 const {startup,context,C,doc,loaded,requests,errors}=await productionMenuFixture();
 context.openRightInterface=()=>{};
 assert.equal(await startup.runAction(()=>context.playEditorSwitch(),()=>true,{groups:['editor-framework']}),true);
 assert.equal(startup.phase(),'guest-ready');
 const text=doc.getElementById('editor-switch-options').textContent;
 for(const label of ['Text','HTML (TinyMCE)','Slides','Annotate','Collection','Event'])assert.ok(text.includes(label),label);
 assert.ok(!text.includes('LaTeX'));assert.ok(!text.includes('Collab'));
 assert.equal(requests.length,0);assert.equal(context.publish,undefined);assert.equal(context.playFind,undefined);
 assert.equal(context.renderPublicFeedsList,undefined);assert.equal(errors.length,0,JSON.stringify(errors));
 const count=loaded.length;await context.populateEditorList();assert.equal(loaded.length,count);
 assert.equal(startup.phase(),'guest-ready');console.log('Actual Editor choices closure scripts:',count);
});


test('actual guest Text mount keeps scoped runtime, body and references on repeated opening',async()=>{
 const {startup,context,C,doc,loaded,requests,errors}=await productionMenuFixture();
 context.openRightInterface=()=>{};context.closeRightPane=()=>{};
 // Native textarea/editor geometry is not modeled; retain real controller/handler.
 const root=doc.getElementById('write-pane-content');
 const ta=doc.createElement('textarea');ta.id='text-column';ta.value='';root.appendChild(ta);
 C.ui.view.textColumn=ta;
 const textRefs=doc.createElement('div');textRefs.id='texteditor-references';root.appendChild(textRefs);
 await startup.runAction(()=>context.playEditorSwitch(),()=>true,{groups:['editor-framework']});
 assert.equal(await context.initializeEditor('texteditor'),true);
 assert.equal(startup.phase(),'guest-ready');assert.equal(requests.length,0);
 ta.value='Keep my draft';context.setReferences([{url:'https://source.invalid',title:'Source'}]);
 assert.equal(await context.initializeEditor('texteditor'),true);
 assert.equal(ta.value,'Keep my draft');assert.equal(context.getReferences()[0].title,'Source');
 assert.equal(typeof C.ui.tags,'object');assert.equal(context.publish,undefined);assert.equal(context.playFind,undefined);
 assert.equal(errors.length,0,JSON.stringify(errors));console.log('Actual Text mount closure scripts:',loaded.length);
});


test('actual guest HTML implementation and mount reuse partial runtime and TinyMCE dependency path',async()=>{
 const {startup,context,C,doc,loaded,requests,errors}=await productionMenuFixture();
 context.openRightInterface=()=>{};context.closeRightPane=()=>{};
 await startup.runAction(()=>context.playEditorSwitch(),()=>true,{groups:['editor-framework']});
 doc.documentElement=doc.createElement('html');
 assert.equal(await context.ensureEditorImplementation('tinymce',()=>true),true);
 assert.equal(startup.phase(),'guest-ready');assert.equal(context.publish,undefined);
 // Only external TinyMCE/library and native surface are mocked; actual handler mounts.
 let body='',initializations=0,dependencyCalls=0;
 const editor={id:'write-column',getContent:()=>body,setContent:value=>{body=value;},remove(){}};
 context.ensureTinyMCE=async()=>{dependencyCalls++;};
 context.tinymce={get:()=>initializations?editor:null,init:async()=>{initializations++;return[editor];}};
 const refs=doc.createElement('div');refs.id='tinymce-references';doc.getElementById('write-pane-content').appendChild(refs);
 assert.equal(await context.initializeEditor('tinymce'),true);
 vm.runInContext("editorHandlers.tinymce.setContent('<p>Keep HTML</p>')",context);
 context.setReferences([{url:'https://source.invalid',title:'Keep reference'}]);
 assert.equal(await context.initializeEditor('tinymce'),true);
 assert.equal(body,'<p>Keep HTML</p>');assert.equal(context.getReferences()[0].title,'Keep reference');
 assert.equal(initializations,1);assert.equal(dependencyCalls,2);assert.equal(requests.length,0);
 assert.equal(startup.phase(),'guest-ready');assert.equal(errors.length,0,JSON.stringify(errors));
 console.log('Actual HTML mount closure scripts:',loaded.length);
});


test('actual guest Load choices use their declared closure without network or publishing',async()=>{
 const {startup,context,C,doc,loaded,requests,errors}=await productionMenuFixture();
 context.openRightInterface=()=>{};
 assert.equal(await startup.runAction(()=>context.playLoad(),()=>true,{groups:['local-pages-files']}),true);
 const text=doc.getElementById('load-options').textContent;
 for(const label of ['Load blank','Load from file','From URL'])assert.ok(text.includes(label),label);
 assert.ok(!text.includes('My Pages'));assert.ok(!text.includes('Collab documents'));
 assert.equal(startup.phase(),'guest-ready');assert.equal(requests.length,0);assert.equal(context.publish,undefined);
 assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(context.showSavedCollections,undefined);assert.equal(loaded.length,42);console.log('Actual guest Load choices closure:',loaded.length);
});


test('Load blank discovers unloaded editors through the same catalogue as Editor',async()=>{
 const {startup,context,doc,errors}=await productionMenuFixture();context.openRightInterface=()=>{};
 await startup.runAction(()=>context.playLoad(),()=>true,{groups:['local-pages-files']});
 context.playLoadBlank();const text=doc.getElementById('load-options').textContent;
 for(const label of ['Text','HTML (TinyMCE)','Slides','Annotate','Collection','Event'])assert.ok(text.includes(label),label);
 assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(startup.phase(),'guest-ready');
});


test('actual guest Save choices and local save run without common runtime or remote writes',async()=>{
 const {startup,context,C,doc,loaded,requests,errors}=await productionMenuFixture();context.openRightInterface=()=>{};
 assert.equal(await startup.runAction(()=>context.playSave(),()=>true,{groups:['local-pages-files','publishing-save']}),true);
 assert.ok(doc.getElementById('save-options').textContent.includes('Save to local file'));
 assert.equal(startup.phase(),'guest-ready');assert.equal(context.playFind,undefined);
 assert.equal(context.renderPublicFeedsList,undefined);assert.equal(requests.length,0);
 // Native file/download handoff mocked. Actual capture/export workflow remains real.
 const getElement=doc.getElementById.bind(doc);doc.getElementById=id=>id==='writeReferences'?{innerHTML:''}:getElement(id);
 context.showStatusMessage=()=>{};context.showErrorModal=message=>{throw Error(message);};
 let writes=0;context._writeLocalFile=async(value)=>{writes++;assert.equal(typeof value,'string');return{status:'downloaded',name:'draft.html'};};
 const ta=doc.createElement('textarea');ta.value='My guest draft';C.ui.view.textColumn=ta;
 doc.getElementById('write-title').innerText='My title';vm.runInContext("currentLoadedPage={kind:'file',title:'draft.txt'}",context);
 const result=await context.saveContent();assert.equal(result.status,'downloaded');assert.equal(writes,1);
 assert.equal(requests.length,0);assert.equal(startup.phase(),'guest-ready');assert.equal(errors.length,0,JSON.stringify(errors));
 console.log('Actual guest Save closure:',loaded.length);
});


test('actual DuckDuckGo and OASIS search/render stay scoped with existing transports',async()=>{
 for(const key of ['duckduckgo','oasis']){
  const {startup,context,C,doc,loaded,requests,errors,behavior}=await productionMenuFixture();
  context.paneController=()=>({state:()=>({currentPane:'read'})});context.openLeftPane=()=>{};context.openRightPane=()=>{};
  if(key==='duckduckgo')behavior.fetch=async()=>({ok:true,json:async()=>({Abstract:'Learning summary',AbstractURL:'https://source.invalid/learning',Heading:'Learning',AbstractSource:'Source'})});
  else {
   const parser=context.DOMParser;
   context.DOMParser=class{parseFromString(html,type){if(html==='OASIS fixture')return{querySelectorAll:()=>[{innerHTML:'<b>Author</b>: Tester<br><b>Type</b>: Book<br>',querySelector:()=>({textContent:'Learning',getAttribute:()=> 'https://source.invalid/book'})}]};return new parser().parseFromString(html,type);}};
   behavior.fetch=async(url,init)=>{assert.equal(url,'https://proxy.fixture.invalid');assert.equal(init.method,'POST');return{ok:true,text:async()=> 'OASIS fixture'};};
  }
  await startup.runAction(()=>context.playFind(),()=>true,{groups:['find-framework']});
  const input=doc.getElementById('find-input');input.value='learning';input.listeners.input();
  await context.selectFindProvider(vm.runInContext('_findPanel',context),key);await new Promise(resolve=>setImmediate(resolve));
  assert.equal(startup.phase(),'guest-ready');assert.equal(C.state.find.status,'ready');assert.equal(requests.length,1);
  assert.equal(doc.getElementById('feed-container').querySelectorAll('.status-box').length,1);
  assert.equal(context.publish,undefined);assert.equal(context.showSavedCollections,undefined);assert.equal(errors.length,0,JSON.stringify(errors));
  console.log('Actual scoped search closure:',key,loaded.length);
 }
});


test('first attributed drop lazily prepares Text while guarding the original draft',async()=>{
 for(const changed of [false,true]){
  const {startup,context,C,doc,errors}=await productionMenuFixture();
  await startup.runAction(()=>context.playRead(),()=>true,{groups:['public-feed-presentation']});
  const textarea=doc.getElementById('text-column');textarea.value='Draft';textarea.selectionStart=5;textarea.selectionEnd=5;
  textarea.setSelectionRange=(start,end)=>{textarea.selectionStart=start;textarea.selectionEnd=end;};C.ui.view.textColumn=textarea;
  let prevented=false;
  context._attributeDroppedContent({defaultPrevented:false,preventDefault(){prevented=true;},dataTransfer:{getData:type=>type==='text/uri-list'?'https://source.invalid/post':type==='text/plain'?'Excerpt':''}});
  if(changed)textarea.value='Newer draft';
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(prevented,true);assert.equal(startup.phase(),'guest-ready');
  if(changed)assert.equal(textarea.value,'Newer draft');else{assert.ok(textarea.value.includes('DraftExcerpt'));assert.equal(context.getReferences().length,1);}
  assert.equal(errors.length,0,JSON.stringify(errors));
 }
});


test('first public membership handoff accepts lazy default Text registration without changing source ownership',async()=>{
 const {startup,context,C}=await productionMenuFixture();
 await startup.runAction(()=>context.playRead(),()=>true,{groups:['public-feed-presentation']});assert.equal(context.initializeEditor,undefined);
 const ensure=startup.ensureGroups;let saves=0;
 startup.ensureGroups=async(ids,current)=>{await ensure(['editor-framework'],current,{partial:true});C.publicFeedMembership={load:async()=>{saves++;return 'ready';}};return current();};
 assert.equal(await context.callPublicFeedMembership('load',['id',{type:'LOCALRSS'}]),'ready');assert.equal(saves,1);
});


test('dragging entry excerpts attributes their source, not an embedded link, and rejects expired rows',async()=>{
 for(const stale of [false,true]){
  const {startup,context,C,doc,documentEvents}=await productionMenuFixture();
  await startup.runAction(()=>context.playRead(),()=>true,{groups:['public-feed-presentation']});
  const messages=[];context.showStatusMessage=message=>messages.push(message);
  const row=doc.createElement('div');row.className='status-box';row.isCListRowCurrent=()=>!stale;
  const specific=doc.createElement('div');specific.className='statusSpecific';specific.reference={url:'https://source.invalid/entry',title:'Entry'};
  const excerpt=doc.createElement('span');row.appendChild(specific);row.appendChild(excerpt);doc.getElementById('feed-container').appendChild(row);
  row.isCListRowCurrent=()=>true;
  for(const handler of documentEvents.get('dragstart'))handler({target:{nodeType:3,parentElement:excerpt}});
  if(stale)row.isCListRowCurrent=()=>false;
  const textarea=doc.getElementById('text-column');textarea.value='';textarea.selectionStart=0;textarea.selectionEnd=0;textarea.setSelectionRange=(start,end)=>{textarea.selectionStart=start;textarea.selectionEnd=end;};C.ui.view.textColumn=textarea;
  context._attributeDroppedContent({defaultPrevented:false,preventDefault(){},dataTransfer:{getData:type=>type==='text/uri-list'?'https://embedded.invalid/other':type==='text/plain'?'Excerpt':''}});
  await new Promise(resolve=>setImmediate(resolve));
  if(stale){assert.equal(textarea.value,'');assert.match(messages[0],/source entry changed/);}
  else{assert.equal(context.getReferences()[0].url,'https://source.invalid/entry');assert.ok(textarea.value.includes('Excerpt'));}
 }
});


test('actual guest Markdown/Text file routing remains scoped and recognizes native collections before fallback',async()=>{
 const {startup,context,C,doc,loaded,errors}=await productionMenuFixture();context.openRightInterface=()=>{};context.closeRightPane=()=>{};context.showStatusMessage=()=>{};
 await startup.runAction(()=>context.playLoad(),()=>true,{groups:['local-pages-files']});
 const collection=context.restorePostContent(JSON.stringify({title:'Links',items:[{url:'https://source.invalid',title:'Source'}]}),'application/json','links.json');
 assert.equal(collection.collection.items.length,1,'collection interpreter ready before acquisition recognition');
 const content=context.restorePostContent('# File source','text/markdown','notes.md');
 assert.equal(await context.prepareSharedFileRouting(content,()=>true),true);assert.equal(startup.phase(),'guest-ready');assert.equal(context.publish,undefined);
 let choose;C.ui.editorLoad.chooseEditor=(options,target,select)=>{assert.equal(options.map(item=>item.key).join(','),'texteditor,tinymce');choose=select;};
 const ta=doc.getElementById('text-column');ta.value='';ta.selectionStart=0;ta.selectionEnd=0;ta.setSelectionRange=(start,end)=>{ta.selectionStart=start;ta.selectionEnd=end;};C.ui.view.textColumn=ta;
 doc.getElementById('republish-status').removeAttribute=()=>{};
 await context.loadSavedPage(content,content.page);await choose('texteditor');
 assert.equal(ta.value,'# File source');assert.equal(startup.phase(),'guest-ready');assert.equal(context.publish,undefined);assert.equal(errors.length,0,JSON.stringify(errors));
 console.log('Actual plain file routing closure:',loaded.length);
});

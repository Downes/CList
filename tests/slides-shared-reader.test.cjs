const test=require('node:test'),assert=require('node:assert/strict');
const {slidesSharedReaderCases}=require('./helpers/slides-shared-reader-fixture.js');
function mockDocument(){
 function element(name,type=1,text='') {
  const node={nodeName:name.toUpperCase(),nodeType:type,childNodes:[],attrs:{},ownerDocument:document,style:{setProperty(key,value){this[key]=value}},_text:text,
   get children(){return this.childNodes},get textContent(){return this._text+this.childNodes.map(n=>n.textContent).join('')},set textContent(value){this._text=value;this.childNodes=[]},
   append(...nodes){for(const child of nodes){if(child.nodeType===11)this.append(...child.childNodes);else{child.parentNode=this;this.childNodes.push(child)}}},
   replaceChildren(...nodes){this.childNodes=[];this._text='';this.append(...nodes)},setAttribute(key,value){this.attrs[key]=value},getAttribute(key){return this.attrs[key]??null},
   remove(){const i=this.parentNode?.childNodes.indexOf(this);if(i>=0)this.parentNode.childNodes.splice(i,1)},
   querySelectorAll(selector){const results=[];function walk(n){for(const child of n.childNodes){if(selector.split(',').some(s=>s===child.nodeName.toLowerCase()))results.push(child);walk(child)}}walk(this);return results},querySelector(selector){return this.querySelectorAll(selector)[0]||null}};
  return node
 }
 const document={createElement:name=>element(name),createElementNS:(ns,name)=>element(name),createTextNode:text=>element('#text',3,text),createDocumentFragment:()=>element('#fragment',11)};return document
}
test('read-only Slides use real Yjs and independent peer without editor mutations',async()=>{
 const {Y}=await import('../js/vendor/collab-editor-bundle.js'),{createSlideReader}=await import('../slides/clist-slides-poc/dist-embed/editor.js');
 const document=mockDocument();let checks=0;
 await slidesSharedReaderCases({Y,createSlideReader,document,host:document.createElement('div'),check:(value,message)=>{checks++;assert.ok(value,message)}});assert.equal(checks,16);
});
test('shared presentation follows editor document replacement and rejects unsafe image sources',async()=>{
 const {Y}=await import('../js/vendor/collab-editor-bundle.js'),{createSlidePresentation}=await import('../slides/clist-slides-poc/dist-embed/editor.js');
 let doc=new Y.Doc();const original=doc,model=createSlidePresentation({getDocument:()=>doc,Y});original.getMap('slide-pages').set('old',1);assert.deepEqual(model.slideIds(),['old']);
 doc=new Y.Doc();doc.getMap('slide-pages').set('replacement',1);assert.deepEqual(model.slideIds(),['replacement']);
 assert.equal(model.safeImageSource('javascript:alert(1)'),'');assert.equal(model.safeImageSource('data:image/svg+xml;base64,AAAA'),'');assert.equal(model.safeImageSource('data:image/png;base64,AAAA'),'data:image/png;base64,AAAA');original.destroy();doc.destroy();
});

test('actual editor startup block seeds local drafts, respects seed:false and dispatches remote connect',()=>{
 const fs=require('node:fs'),vm=require('node:vm');const source=fs.readFileSync('slides/clist-slides-poc/src/editor.js','utf8');
 const start=source.lastIndexOf('if (options.url) connect().catch(reportConnectionError)');
 assert.ok(start>=0);const block=source.slice(start,source.indexOf('initializeHistory()',start));
 for(const [options,expected] of [[{},['seed','render']],[{seed:false},['render']],[{url:'wss://example.invalid'},['connect','render']]]){
  const calls=[];vm.runInNewContext(block,{options,seedIfEmpty:()=>calls.push('seed'),render:()=>calls.push('render'),connect:()=>{calls.push('connect');return Promise.resolve()},reportConnectionError:()=>{throw Error('unexpected failure')}});assert.deepEqual(calls,expected);
 }
});

function shareConnectionFixture(Y){
 const fs=require('node:fs'),vm=require('node:vm'),source=fs.readFileSync('slides/clist-slides-poc/src/editor.js','utf8');
 const calls=[],providers=[],fields={'server-url':{value:'wss://collab.invalid'},'doc-name':{value:'deck'},token:{value:''},connect:{textContent:''}};
 const doc=new Y.Doc();doc.getMap('slide-objects').set('kept',new Y.Map());
 const ctx=vm.createContext({console,doc,provider:null,connected:false,sharingResource:null,connectionAttempt:0,invitationDocuments:new WeakSet(),
  $:key=>fields[key],status:message=>calls.push(['status',message]),seedIfEmpty:()=>{throw Error('unexpected seed')},
  options:{seed:false,captureSession:()=>({user:'owner'}),resolveDocumentName:async()=> 'owner/deck',prepareDocument:async target=>{calls.push(['prepare',target]);return{id:target.docId,format:'slides'}},parameters:()=>({kvstoreUrl:'https://kv.invalid'}),token:()=> 'private-owner'},
  HocuspocusProvider:class{constructor(options){this.options=options;providers.push(this)}destroy(){calls.push(['destroy'])}}});
 vm.runInContext(source.slice(source.indexOf('function disconnect()'),source.indexOf('function reportConnectionError(err)')),ctx);
 return{ctx,doc,calls,providers};
}
test('Slides first Share uses existing connection with retained Y.Doc and safe local-draft metadata',async()=>{
 const {Y}=await import('../js/vendor/collab-editor-bundle.js'),f=shareConnectionFixture(Y);
 assert.equal(await f.ctx.prepareSharing(),true);assert.equal(f.calls.find(x=>x[0]==='prepare')[1].localDraft,f.doc);
 assert.equal(f.providers[0].options.document,f.doc);assert.ok(f.doc.getMap('slide-objects').has('kept'));
 assert.equal(await f.ctx.prepareSharing(),true);assert.equal(f.providers.length,1);f.ctx.disconnect();f.doc.destroy();
});
test('Slides Share retains local body after metadata failure and rejects stale/invitation preparation',async()=>{
 const {Y}=await import('../js/vendor/collab-editor-bundle.js'),f=shareConnectionFixture(Y);
 f.ctx.options.prepareDocument=async()=>{throw Error('remote name collision')};await assert.rejects(f.ctx.prepareSharing(),/remote name collision/);
 assert.equal(f.providers.length,0);assert.ok(f.doc.getMap('slide-objects').has('kept'));
 assert.equal(await f.ctx.prepareSharing(()=>false),false);
 f.ctx.invitationDocuments.add(f.doc);await assert.rejects(f.ctx.prepareSharing(),/forwarding/);f.doc.destroy();
});

test('actual Slides Share controller prepares once, dispatches common panel and expires stale session',async()=>{
 const fs=require('node:fs'),vm=require('node:vm'),source=fs.readFileSync('js/editors/slides/slides.js','utf8');
 const code=source.slice(source.indexOf('    async function shareSlides()'),source.indexOf('    function syncSlideReferences()'));
 const calls=[],doc={},resource={docId:'owner/deck',server:'wss://collab.invalid',current:()=>true};let session=1;
 const owner={document:doc,prepareSharing:async current=>{assert.ok(current());calls.push('prepare');return true},getSharing:()=>resource};
 const ctx=vm.createContext({console,instance:owner,currentEditor:'slides',currentEditorAccount:null,readerSession:()=>({session}),
  editorHandlers:{slides:{getSharing:()=>null}},window:{CList:{state:{},startup:{ensureGroups:async()=>true}}},openEditorSharing:async target=>{calls.push(target);return true},showErrorModal:()=>{throw Error('unexpected feedback')}});
 vm.runInContext(code,ctx);assert.equal(await ctx.shareSlides(),true);assert.equal(calls[0],'prepare');assert.equal(calls[1].format,'slides');assert.equal(calls[1].current(),true);
 ctx.window.CList.startup.ensureGroups=async()=>{session++;return true};assert.equal(await ctx.shareSlides(),false);assert.equal(calls.length,2);assert.equal(calls[1].current(),false);
});

test('actual Slides wrapper allocates a stable fresh identity per local deck and destination',async()=>{
 const fs=require('node:fs'),vm=require('node:vm'),source=fs.readFileSync('slides/clist-slides-poc/clist.js','utf8');
 const start=source.indexOf('resolveDocumentName: async '),end=source.indexOf('\n      },',start);
 const code=source.slice(start+'resolveDocumentName: '.length,end)+'\n}';let serial=0,store='https://kv.invalid';
 const clist={config:{get flaskSiteUrl(){return store}},keys:{ACCESS_TOKEN:'token'}};
 const ctx=vm.createContext({clist,localSharingNames:new WeakMap(),getSiteSpecificCookie:()=> 'owner-token',window:{crypto:{randomUUID:()=> 'fresh-'+(++serial)}},expandDocId:async(name)=>'did:owner/slides/'+name});
 const resolve=vm.runInContext('('+code+')',ctx),doc={},other={},target={localDraft:doc,server:'wss://collab.invalid'};
 assert.equal(await resolve('presentation',target),'did:owner/slides/fresh-1');assert.equal(await resolve('changed display name',target),'did:owner/slides/fresh-1');
 assert.equal(await resolve('presentation',{...target,localDraft:other}),'did:owner/slides/fresh-2');
 assert.equal(await resolve('presentation',{...target,server:'wss://other.invalid'}),'did:owner/slides/fresh-3');
 assert.equal(await resolve('existing-name'),'did:owner/slides/existing-name');
});
test('Slides Share controller displays propagated creation failures without opening sharing panel',async()=>{
 const fs=require('node:fs'),vm=require('node:vm'),source=fs.readFileSync('js/editors/slides/slides.js','utf8');
 const code=source.slice(source.indexOf('    async function shareSlides()'),source.indexOf('    function syncSlideReferences()'));
 const errors=[],owner={document:{},prepareSharing:async()=>{throw Error('Name rejected; slides kept')}};
 const ctx=vm.createContext({console:{error(){}},instance:owner,currentEditor:'slides',currentEditorAccount:null,readerSession:()=>({}),editorHandlers:{slides:{getSharing:()=>null}},window:{CList:{state:{},startup:{ensureGroups:async()=>true}}},showErrorModal:message=>errors.push(message),openEditorSharing:()=>{throw Error('must not open')}});
 vm.runInContext(code,ctx);assert.equal(await ctx.shareSlides(),false);assert.deepEqual(errors,['Name rejected; slides kept']);
});

test('Slides holder Share bypasses owner preparation while retaining common announcement flow',async()=>{
 const fs=require('node:fs'),vm=require('node:vm'),source=fs.readFileSync('js/editors/slides/slides.js','utf8'),code=source.slice(source.indexOf('    async function shareSlides()'),source.indexOf('    function syncSlideReferences()'));
 const resource={invitationHolder:true,links:{edit:'original'},current:()=>true},owner={document:{},prepareSharing:()=>{throw Error('must not create owner metadata')}};let selected;
 const ctx=vm.createContext({instance:owner,currentEditor:'slides',currentEditorAccount:null,readerSession:()=>({}),editorHandlers:{slides:{getSharing:()=>resource}},window:{CList:{state:{},startup:{ensureGroups:async()=>true}}},openEditorSharing:target=>{selected=target;return true},console:{error(){}},showErrorModal:()=>{throw Error('unexpected error')}});
 vm.runInContext(code,ctx);assert.equal(await ctx.shareSlides(),true);assert.equal(selected,resource);
});

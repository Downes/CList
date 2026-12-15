const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');
function fixture(){const root=new Element(),calls=[],errors=[];const C={loaders:[],savers:[],ui:{view:{loadOptions:root}},defaults:{PROXYP:'https://proxy.invalid'},startup:{ensureGroups:async(ids,current)=>{calls.push('prepare');return current();}}};
 const ctx=vm.createContext({URLSearchParams,console:{error:(...args)=>errors.push(args)},CList:C,document:{createElement:tag=>{const node=new Element(tag);node.focus=()=>{};return node;}},requestAnimationFrame:fn=>fn(),captureOAuthIssuerSource:()=> 'source',currentOAuthIssuerSource:()=>true,kvstoreAuthHeader:()=>({}),proxypAccessKeyHeader:async()=>({}),fetch:async()=>{calls.push('fetch');return{ok:true,headers:{get:()=> 'text/plain'},text:async()=> 'URL body'};},loadSavedPage:async()=>calls.push('route'),populateLoadOptions:()=>calls.push('back')});ctx.window=ctx;
 vm.runInContext(fs.readFileSync('js/files/file-recognition.js','utf8'),ctx);vm.runInContext(fs.readFileSync('js/files/files.js','utf8'),ctx);return{ctx,C,root,calls,errors};}
test('From URL registers once without Collections and retains proxy fetch before full routing readiness',async()=>{
 const f=fixture(),loader=f.C.loaders.find(item=>item.label==='From URL');assert.ok(loader);const pending=loader.load();
 const input=f.root.querySelector('input');input.value='https://source.invalid/page';const button=f.root.querySelectorAll('button').find(node=>node.textContent==='Load');await button.listeners.click();await pending;
 assert.deepEqual(f.calls,['fetch','prepare','route']);assert.equal(f.errors.length,0);
});
test('From URL Cancel resolves without fetching or loading runtime',async()=>{
 const f=fixture(),pending=f.C.loaders.find(item=>item.label==='From URL').load();f.root.querySelectorAll('button').find(node=>node.textContent==='Cancel').onclick();assert.equal(await pending,null);assert.deepEqual(f.calls,['back']);
});

test('From URL passes Markdown extension as a recognition hint even when MIME is plain text',async()=>{
 const f=fixture();let routed;f.ctx.fetch=async()=>({ok:true,headers:{get:()=> 'text/plain'},text:async()=> '# Source'});f.ctx.loadSavedPage=async content=>{routed=content;};
 const pending=f.C.loaders.find(item=>item.label==='From URL').load();f.root.querySelector('input').value='https://source.invalid/NOTES.md?download=1';await f.root.querySelectorAll('button').find(node=>node.textContent==='Load').listeners.click();await pending;
 assert.equal(routed.type,'text/markdown');assert.equal(routed.value,'# Source');assert.equal(routed.recognized,true);
});

test('URL helpers wait for explicit source selection and use scoped guest readiness',async()=>{
 const f=fixture();delete f.ctx.captureOAuthIssuerSource;let finish;
 f.C.startup.phase=()=> 'guest-ready';f.C.startup.ensureGroups=async(ids,current,options)=>{f.calls.push({ids,options});await new Promise(resolve=>finish=resolve);f.ctx.captureOAuthIssuerSource=()=> 'source';return current();};
 assert.equal(f.calls.length,0);const pending=f.C.loaders.find(item=>item.label==='From URL').load();
 assert.equal(f.root.children.length,0);assert.equal(JSON.stringify(f.calls[0]),JSON.stringify({ids:['oauth-shared'],options:{partial:true}}));
 finish();await new Promise(resolve=>setImmediate(resolve));assert.ok(f.root.querySelector('input'));
 f.root.querySelectorAll('button').find(node=>node.textContent==='Cancel').onclick();await pending;
});
test('replaced URL source controls cannot appear after helper loading',async()=>{
 const f=fixture();f.C.state={editorControls:{id:1,phase:'loading-source'}};delete f.ctx.captureOAuthIssuerSource;let finish;
 f.C.startup.ensureGroups=async(ids,current)=>{await new Promise(resolve=>finish=resolve);return current();};
 const pending=f.C.loaders.find(item=>item.label==='From URL').load();f.C.state.editorControls.id=2;finish();assert.equal(await pending,null);assert.equal(f.root.children.length,0);
});
test('URL helper failure propagates without automatic replay or a partial form',async()=>{
 const f=fixture();delete f.ctx.captureOAuthIssuerSource;let count=0;f.C.startup.ensureGroups=async()=>{count++;throw Error('Helpers offline');};
 await assert.rejects(f.C.loaders.find(item=>item.label==='From URL').load(),/Helpers offline/);assert.equal(count,1);assert.equal(f.root.children.length,0);
});

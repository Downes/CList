const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
function fixture(){const document=menuShellDocument(),feed=document.createElement('div');document.body.appendChild(feed);feed.replaceChildren=(...nodes)=>{while(feed.firstChild)feed.removeChild(feed.firstChild);for(const node of nodes)feed.appendChild(node)};const calls=[],providers=[],editors=[],aborts=[];let valid=true,context;const extension={configure:value=>value};const modules={StarterKit:extension,Collaboration:extension,Link:extension,Y:{Doc:class{destroy(){calls.push('doc')}}},HocuspocusProvider:class{constructor(options){this.options=options;providers.push(this)}destroy(){calls.push('provider')}},Editor:class{constructor(options){this.options=options;editors.push(this)}destroy(){calls.push('editor')}}};const ctx=vm.createContext({document,console,window:{CList:{ui:{view:{feedContainer:feed}}}}});for(const path of ['js/services/collab/collab_opening.js','js/services/collab/collab_opening_view.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);const deps={current:()=>valid,load:async()=>modules,capture:()=>{aborts.at(-1)?.abort();const abort=new AbortController();aborts.push(abort);return context={signal:abort.signal,isCurrent:()=>!abort.signal.aborted}}};const target={docId:'exact-id',document:{id:'exact-id',title:'<b>Literal</b>',format:'richtext'},wsUrl:'wss://collab.invalid',mode:'read',authorization:{token:'clist-invite-v1:private-proof',role:'edit'}};return{ctx,feed,calls,providers,editors,deps,target,abort:()=>aborts.at(-1).abort(),expire:()=>{valid=false}}}
test('richtext invitation reader mounts noneditable content without changing writer state',async()=>{const f=fixture();assert.equal(await f.ctx.openSharedRichtextReader(f.target,f.deps),true);assert.equal(f.editors[0].options.editable,false);const options=f.providers[0].options;assert.equal(options.token,f.target.authorization.token);assert.equal(options.name,'exact-id');assert.equal(options.parameters.mode,'read');assert.equal(Object.keys(options.parameters).length,1);assert.equal(f.feed.children[0].children[0].textContent,'<b>Literal</b>');f.abort();assert.deepEqual(f.calls,['editor','provider','doc']);options.onSynced({state:true});assert.ok(!f.feed.textContent.includes('private-proof'))});
test('reader replacement and dependency expiry dispose resources without mounting stale content',async()=>{const f=fixture();await f.ctx.openSharedRichtextReader(f.target,f.deps);await f.ctx.openSharedRichtextReader(f.target,f.deps);assert.equal(f.calls.filter(x=>x==='provider').length,1);f.abort();const g=fixture();let release;g.deps.load=()=>new Promise(resolve=>release=resolve);const pending=g.ctx.openSharedRichtextReader(g.target,g.deps);g.abort();release({});assert.equal(await pending,false);assert.equal(g.providers.length,0)});
test('authentication rejection displays owned failure and releases the reader',async()=>{const f=fixture();await f.ctx.openSharedRichtextReader(f.target,f.deps);const status=f.feed.children[0].children[1];f.providers[0].options.onAuthenticationFailed({reason:'private-server-detail'});assert.match(status.textContent,/refused/);assert.ok(!status.textContent.includes('private-server-detail'));assert.deepEqual(f.calls,['editor','provider','doc'])});

test('Slides reuses invitation-only connection, bypasses richtext Editor and releases renderer',async()=>{
 const f=fixture();f.target.document.format='slides';let renders=0;
 f.deps.loadSlides=async()=>({createSlideReader:(element,options)=>{renders++;assert.equal(options.document,f.providers[0].options.document);assert.ok(options.Y);return{destroy:()=>f.calls.push('slides')}}});
 assert.equal(await f.ctx.openSharedRichtextReader(f.target,f.deps),true);assert.equal(renders,1);assert.equal(f.editors.length,0);
 assert.equal(f.providers[0].options.parameters.mode,'read');assert.equal(f.providers[0].options.token,f.target.authorization.token);
 f.abort();assert.deepEqual(f.calls,['slides','provider','doc']);
});
test('expired Slides renderer load cannot connect or mount; renderer failure is visible',async()=>{
 const f=fixture();f.target.document.format='slides';let release;
 f.deps.loadSlides=()=>new Promise(resolve=>release=resolve);const pending=f.ctx.openSharedRichtextReader(f.target,f.deps);
 await new Promise(resolve=>setImmediate(resolve));f.abort();release({});assert.equal(await pending,false);assert.equal(f.providers.length,0);
 const g=fixture();g.target.document.format='slides';g.deps.loadSlides=async()=>{throw Error('load failed')};
 assert.equal(await g.ctx.openSharedRichtextReader(g.target,g.deps),false);assert.match(g.feed.children[0].children[1].textContent,/could not be opened/);
});

test('accepted shared reading reveals Read after mounting; expired loads do not reveal',async()=>{
 const f=fixture();let reveals=0;f.deps.reveal=()=>{assert.equal(f.editors.length,1);reveals++};
 assert.equal(await f.ctx.openSharedRichtextReader(f.target,f.deps),true);assert.equal(reveals,1);f.abort();
 const g=fixture();g.deps.reveal=()=>{throw Error('must not reveal')};g.expire();assert.equal(await g.ctx.openSharedRichtextReader(g.target,g.deps),false);
});

test('LaTeX reads use same invitation-only connection without mounting a Write editor',async()=>{
 const f=fixture();f.target.document.format='latex';let rendered=0;f.deps.loadLatex=async current=>{assert.ok(current());return{createReader:(element,options)=>{rendered++;assert.equal(options.document,f.providers[0].options.document);assert.ok(options.current());return{destroy:()=>f.calls.push('latex')}}}};
 assert.equal(await f.ctx.openSharedRichtextReader(f.target,f.deps),true);assert.equal(rendered,1);assert.equal(f.editors.length,0);
 assert.equal(Object.keys(f.providers[0].options.parameters).join(),'mode');assert.equal(f.providers[0].options.token,f.target.authorization.token);f.abort();assert.deepEqual(f.calls,['latex','provider','doc']);
});

test('actual reading connection exposes copying only on supplied invitation capture and expires it on abort',async()=>{
 const f=fixture();let copied=0;f.deps.copy=async current=>{assert.ok(current());copied++;return true};
 await f.ctx.openSharedRichtextReader(f.target,f.deps);const button=f.feed.querySelector('button');assert.equal(button.textContent,'Copy reading link');
 assert.equal(await button.onclick(),true);assert.equal(copied,1);f.abort();assert.equal(button.disabled,true);assert.equal(await button.onclick(),false);assert.equal(copied,1);
});

test('actual reading header Share captures lifetime, deduplicates readiness and retires old controls',async()=>{
 const f=fixture();let release,calls=0;f.deps.share=current=>{assert.ok(current());calls++;return new Promise(resolve=>release=resolve)};
 await f.ctx.openSharedRichtextReader(f.target,f.deps);const button=f.feed.querySelector('button');assert.equal(button.textContent,'Share reading link');
 const pending=button.onclick();assert.equal(button.onclick(),pending);await Promise.resolve();assert.equal(calls,1);assert.equal(button.disabled,true);
 release(true);assert.equal(await pending,true);assert.equal(button.disabled,false);f.abort();assert.equal(button.disabled,true);assert.equal(await button.onclick(),false);assert.equal(calls,1);
});

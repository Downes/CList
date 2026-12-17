const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {latexSharedReaderCases}=require('./helpers/latex-shared-reader-fixture.js');
test('LaTeX reader uses real Yjs without editing, with captured render/freshness and cleanup',async()=>{
 const {Y}=await import('../js/vendor/collab-editor-bundle.js');const ctx=vm.createContext({console,Promise});vm.runInContext(fs.readFileSync('js/editors/latex/latex_controls.js','utf8'),ctx);
 let count=0;await latexSharedReaderCases({Y,createController:ctx.createLatexReaderController,check:(value,message)=>{assert.ok(value,message);count++}});assert.equal(count,19);
});
test('LaTeX reading view displays literal source and read-only PDF controls',()=>{
 const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs'),document=menuShellDocument(),create=document.createElement;
 document.createElement=name=>{const node=create(name);node.removeAttribute=key=>{delete node[key]};return node};
 const ctx=vm.createContext({document});vm.runInContext(fs.readFileSync('js/editors/latex/latex_controls_view.js','utf8'),ctx);
 const host=document.createElement('div');document.body.appendChild(host);const view=ctx.createLatexReaderView(host);let calls=0;view.bind({render:()=>calls++});
 view.source('<script>literal</script>');assert.equal(host.querySelector('pre').textContent,'<script>literal</script>');assert.equal(host.querySelector('script'),null);
 host.querySelector('button').onclick();assert.equal(calls,1);view.busy(true);assert.equal(host.querySelector('button').disabled,true);
 assert.equal(host.querySelector('iframe'),null);view.pdf('blob:owned');assert.equal(host.querySelector('a').href,'blob:owned');view.destroy();assert.equal(host.children.length,0);
});

test('actual shared LaTeX glue loads registration only, and optional export uses compiler sign-in, not invitation proof',async()=>{
 const source=fs.readFileSync('js/services/collab/collab.js','utf8');const start=source.indexOf('loadLatex: async '),end=source.indexOf('        loadSlides:',start);
 const code=source.slice(start+'loadLatex: '.length,end).trim().replace(/,$/,'').replace(/await import\([^)]*\)/, '({createLatexProjectReader:()=>null})');let session={token:''},valid=true;const calls=[];
 const ctx=vm.createContext({window:{CList:{startup:{ensureGroups:async groups=>{calls.push(['groups',...groups]);return true}}}},createLatexReaderController:(deps,view)=>({deps,view}),createLatexReaderView:()=>({}),readerSession:()=>session,compileLatexSource:async(request,deps)=>{calls.push(['compile',request]);return{type:'application/pdf'}},URL,fetch:()=>{},console});
 const load=vm.runInContext('('+code+')',ctx),factory=await load(()=>valid);assert.equal(calls[0].join(),'groups,latex');
 const reader=factory.createReader({}, {document:{getText:key=>{assert.equal(key,'latex-source');return{}}},current:()=>valid});
 assert.equal(calls.length,1);await assert.rejects(reader.deps.compile('source',()=>valid),/Log in/);assert.equal(calls.length,1);
 session={token:'compiler-user-token'};await reader.deps.compile('literal source',()=>valid);assert.equal(calls[1][1].token,'compiler-user-token');assert.equal(calls[1][1].source,'literal source');
 valid=false;await assert.rejects(reader.deps.compile('other source',()=>valid),/expired/);assert.equal(calls.length,2);
});

test('browser fixture inline module has no premature HTML script closing tag',async()=>{
 const html=fs.readFileSync('tests/latex-shared-reader.browser.html','utf8'),modules=[...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)];
 assert.equal(modules.length,1);const code=modules[0][1];assert.ok(code.includes("document.getElementById('result').textContent='PASS: '"));
 // Parse the complete module with an inert import and no execution of browser checks.
 const body=code.replace(/^import .*;$/m,'');new Function('return (async()=>{'+body+'})');
 assert.equal((html.match(/<\/script>/g)||[]).length,4);
});

test('actual LaTeX startup catch shows underlying error and keeps expired preparation silent',()=>{
 const source=fs.readFileSync('js/editors/latex/latex.js','utf8'),start=source.indexOf("console.error('Failed to start LaTeX document:'"),end=source.indexOf('return false',start);
 assert.ok(start>=0&&end>start);const block=source.slice(start,end),messages=[];
 const context={console:{error(){}},e:Error('specific startup problem'),showErrorModal:message=>messages.push(message)};
 vm.runInNewContext(block,context);assert.deepEqual(messages,['Could not start editor: specific startup problem']);
 context.e=Object.assign(Error('expired'),{code:'ExpiredCollabPreparation'});vm.runInNewContext(block,context);assert.equal(messages.length,1);
});

test('actual LaTeX owner adapter sends captured title text instead of the title DOM element',async()=>{
 const source=fs.readFileSync('js/editors/latex/latex.js','utf8'),line=source.split('\n').find(line=>line.includes('prepareDocument: (target,options) =>'));
 const code=line.trim().slice('prepareDocument: '.length).replace(/,$/,'');const sent=[];
 const ctx=vm.createContext({prepareCollabOwnedDocument:(target,format)=>{sent.push({target,format});return Promise.resolve({id:target.docId})},localPartOf:id=>id.split('/').at(-1)});
 const prepare=vm.runInContext('('+code+')',ctx),element={textContent:'later display text'},target={docId:'owner/latex/fresh-document',title:element,titleValue:' Captured title ',modules:{seedDefaultProject:()=>({schemaVersion:1}),validateLatexProject:value=>value},assertCurrent:()=>{}};
 await prepare(target,{});assert.equal(sent[0].target.title,'Captured title');assert.equal(sent[0].format,'latex');assert.equal(target.title,element);assert.equal(sent[0].target.assertCurrent,target.assertCurrent);
 await prepare({...target,titleValue:''},{});assert.equal(sent[1].target.title,'fresh-document');
});

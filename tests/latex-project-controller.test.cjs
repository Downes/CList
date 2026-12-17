const test=require('node:test'),assert=require('node:assert/strict');
const Y=require('../slides/clist-slides-poc/node_modules/yjs');
const modules=Promise.all([import('../js/editors/shared/latex-project-yjs.js'),import('../js/editors/shared/latex-project-operations.js'),import('../js/editors/shared/latex-project-controller.js')]);
const tick=()=>new Promise(resolve=>setImmediate(resolve));
async function setup(options={}){
 const [adapter,ops,{createLatexProjectController}]=await modules;
 const doc=options.doc||adapter.createLatexProjectDocument(Y);
 const calls={mounts:[],errors:[],renders:0,destroyed:0};let alive=true;
 const view={current:()=>alive,bind(){},render(){calls.renders++;},editorHost:()=>({isConnected:true}),clearEditor(){},message(){},error:e=>calls.errors.push(e),destroy(){alive=false;}};
 const controller=createLatexProjectController({document:doc,Y,view,newId:()=> 'chapter',log(){},createBinding:async data=>{calls.mounts.push(data);return {destroy(){calls.destroyed++;}};},...options});
 return {adapter,ops,doc,controller,calls};
}
test('structural operations preserve source identity and require replacement main',async()=>{
 const {doc,ops,controller}=await setup();const run=operation=>ops.applyLatexProjectOperation(doc,Y,operation,()=>{});
 const text=doc.getMap('latex-files').get('main').get('source');
 run({kind:'create',id:'second',path:'chapter.tex',source:'Chapter'});
 run({kind:'rename',id:'main',path:'book.tex'});assert.equal(doc.getMap('latex-files').get('main').get('source'),text);
 assert.throws(()=>run({kind:'remove',id:'main'}),/different active main/);
 run({kind:'remove',id:'main',replacementMainId:'second'});assert.equal(controller.snapshot().mainFileId,'second');
 run({kind:'restore',id:'main'});assert.equal(text.toString().includes('document'),true);controller.destroy();doc.destroy();
});
test('invalid and expired mutations leave the Yjs state unchanged',async()=>{
 const {doc,ops,controller}=await setup();const before=Y.encodeStateAsUpdate(doc);
 assert.throws(()=>ops.applyLatexProjectOperation(doc,Y,{kind:'create',id:'x',path:'../bad.tex'},()=>{}));
 let checks=0;assert.throws(()=>ops.applyLatexProjectOperation(doc,Y,{kind:'create',id:'x',path:'x.tex'},()=>{if(++checks===3)throw Error('expired');}),/expired/);
 assert.deepEqual(Y.encodeStateAsUpdate(doc),before);controller.destroy();doc.destroy();
});
test('active file is local; rename and source typing retain the existing binding',async()=>{
 const first=await setup();await tick();const second=await setup({doc:first.doc});await tick();
 assert.equal(first.controller.create('chapter.tex','Chapter'),'chapter');await tick();
 assert.equal(first.controller.activeFileId,'chapter');assert.equal(second.controller.activeFileId,'main');
 const mounts=first.calls.mounts.length,renders=first.calls.renders;
 first.doc.getMap('latex-files').get('chapter').get('source').insert(0,'New ');
 assert.equal(first.calls.renders,renders);first.controller.rename('chapter','part.tex');await tick();assert.equal(first.calls.mounts.length,mounts);
 first.controller.main('chapter');assert.equal(second.controller.activeFileId,'main');
 first.controller.remove('chapter','main');assert.equal(first.controller.activeFileId,null);
 assert.equal(first.controller.compileSnapshot().files.length,1);
 first.controller.destroy();second.controller.destroy();first.doc.destroy();
});
test('read-only controller browses but cannot mutate',async()=>{
 const {doc,controller,calls}=await setup({readOnly:true});await tick();const before=Y.encodeStateAsUpdate(doc);
 assert.equal(controller.create('chapter.tex'),false);assert.equal(controller.rename('main','other.tex'),false);
 assert.equal(controller.select('main'),true);assert.equal(calls.mounts[0].readOnly,true);
 assert.deepEqual(Y.encodeStateAsUpdate(doc),before);assert.equal(calls.errors.length,2);controller.destroy();doc.destroy();
});
test('pending binding coalesces and late mounts are destroyed after navigation',async()=>{
 const waiting=[],destroyed=[];
 const {doc,controller}=await setup({createBinding:data=>new Promise(resolve=>waiting.push({data,resolve}))});
 controller.rename('main','book.tex');assert.equal(waiting.length,1);
 controller.create('chapter.tex');assert.equal(waiting.length,2);
 waiting[0].resolve({destroy:()=>destroyed.push('main')});await tick();assert.deepEqual(destroyed,['main']);
 waiting[1].resolve({destroy:()=>destroyed.push('chapter')});await tick();controller.destroy();assert.deepEqual(destroyed,['main','chapter']);
 const count=waiting.length;doc.getMap('latex-project').set('mainFileId','main');assert.equal(waiting.length,count);doc.destroy();
});
test('unsupported document opening creates no roots',async()=>{
 const doc=new Y.Doc();doc.getText('latex-source').insert(0,'legacy');const before=[...doc.share.keys()];
 await assert.rejects(setup({doc}),/supported multi-file/);assert.deepEqual([...doc.share.keys()],before);doc.destroy();
});

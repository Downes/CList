const test=require('node:test'),assert=require('node:assert/strict');
const modules=Promise.all([import('../js/editors/shared/latex-project-contract.js'),import('../js/editors/shared/latex-project-yjs.js')]);
const Y=require('../slides/clist-slides-poc/node_modules/yjs');
const slash=String.fromCharCode(92);
const project=()=>({schemaVersion:1,mainFileId:'main',files:[{id:'main',path:'main.tex',source:slash+'input{chapter}'},{id:'chapter',path:'chapter.tex',source:'Chapter source'}]});
const rejects=(action,code)=>assert.throws(action,error=>error.code===code);

test('project snapshots preserve ordinary inclusion syntax and compile the selected main',async()=>{
 const [m]=await modules,p=project();p.mainFileId='chapter';
 const snapshot=m.buildCompileSnapshot(p);
 assert.equal(snapshot.mainFile,'chapter.tex');assert.equal(snapshot.projectVersion,1);
 assert.deepEqual(snapshot.files.map(f=>f.path),['chapter.tex','main.tex']);
 assert.equal(snapshot.files[1].source,slash+'input{chapter}');
 p.files[0].source='later';assert.equal(snapshot.files[1].source,slash+'input{chapter}');
 assert.ok(!('id' in snapshot.files[0]));
});
test('filename rules reject path escapes,folders,control characters and reserved portable names',async()=>{
 const [m]=await modules;
 for(const name of ['../x.tex','/x.tex','C:'+slash+'x.tex','sub/x.tex','x'+slash+'y.tex','.hidden.tex','has space.tex','NUL.tex','COM1.extra.tex','x.tex'+String.fromCharCode(0),'x.bib'])rejects(()=>m.validateFilename(name),'InvalidFilename');
 for(const name of ['main.tex','Chapter_2.TeX','part-1.2.tex'])assert.equal(m.validateFilename(name),name);
});
test('duplicate names and IDs block compilation without mutating conflicted input',async()=>{
 const [m]=await modules,p=project();p.files[1].path='MAIN.TEX';const before=structuredClone(p);
 rejects(()=>m.buildCompileSnapshot(p),'DuplicateFilename');assert.deepEqual(p,before);
 p.files[1].path='chapter.tex';p.files[1].id='main';rejects(()=>m.buildCompileSnapshot(p),'DuplicateFileId');
});
test('removed source is retained in native snapshots but excluded from compilation',async()=>{
 const [m]=await modules,p=project();p.files.push({id:'old',path:'chapter.tex',source:'Retained old source',removed:true});
 assert.equal(m.validateLatexProject(p).files[2].source,'Retained old source');
 assert.equal(m.buildCompileSnapshot(p).files.length,2);
 p.files[0].removed=true;rejects(()=>m.buildCompileSnapshot(p),'MissingMain');
});
test('unsupported schema,missing main and malformed sources fail explicitly',async()=>{
 const [m]=await modules;
 for(const value of [null,{}, {...project(),schemaVersion:2}])rejects(()=>m.validateLatexProject(value),'UnsupportedVersion');
 rejects(()=>m.validateLatexProject({...project(),mainFileId:'absent'}),'MissingMain');
 const p=project();p.files[0].source={text:'not source'};rejects(()=>m.validateLatexProject(p),'InvalidFile');
});
test('file and aggregate limits count UTF-8 bytes including removed files',async()=>{
 const [m]=await modules,p=project();p.files=[p.files[0]];p.files[0].source='😀'.repeat(50000);
 assert.equal(m.validateLatexProject(p).files[0].source.length,100000);
 p.files[0].source+='😀';rejects(()=>m.validateLatexProject(p),'FileTooLarge');
 p.files=project().files;p.files[0].source='a'.repeat(100001);p.files[1].source='b'.repeat(100000);p.files[1].removed=true;
 rejects(()=>m.validateLatexProject(p),'ProjectTooLarge');
 p.files=Array.from({length:m.LATEX_PROJECT_LIMITS.maxFiles+1},(_,i)=>({id:'f'+i,path:'f'+i+'.tex',source:''}));p.mainFileId='f0';
 rejects(()=>m.validateLatexProject(p),'TooManyFiles');
});
test('default seeding returns fresh data only and compiler payload strips unrelated fields',async()=>{
 const [m]=await modules,a=m.seedDefaultProject(),b=m.seedDefaultProject();a.files[0].source='changed';
 assert.ok(b.files[0].source.includes(slash+'begin{document}'));assert.equal(b.mainFileId,'main');
 b.secret='private';b.files[0].token='private';assert.ok(!JSON.stringify(m.buildCompileSnapshot(b)).includes('private'));
});
test('Yjs project survives encoded round trip and concurrent nested source edits',async()=>{
 const [m,adapter]=await modules,a=adapter.createLatexProjectDocument(Y,project()),b=new Y.Doc();
 try{
  Y.applyUpdate(b,Y.encodeStateAsUpdate(a));
  a.getMap('latex-files').get('chapter').get('source').insert(0,'PREFIX-');
  const text=b.getMap('latex-files').get('chapter').get('source');text.insert(text.length,'-SUFFIX');
  const aUpdate=Y.encodeStateAsUpdate(a),bUpdate=Y.encodeStateAsUpdate(b);Y.applyUpdate(a,bUpdate);Y.applyUpdate(b,aUpdate);
  assert.deepEqual(m.buildCompileSnapshot(adapter.readLatexProjectSnapshot(a,Y)),m.buildCompileSnapshot(adapter.readLatexProjectSnapshot(b,Y)));
  assert.equal(adapter.readLatexProjectSnapshot(a,Y).files.find(f=>f.id==='chapter').source,'PREFIX-Chapter source-SUFFIX');
 }finally{a.destroy();b.destroy();}
});
test('remote deletion retains concurrent source edits and cannot silently select another main',async()=>{
 const [m,adapter]=await modules,a=adapter.createLatexProjectDocument(Y,project()),b=new Y.Doc();
 try{
  Y.applyUpdate(b,Y.encodeStateAsUpdate(a));a.getMap('latex-files').get('chapter').set('removed',true);
  b.getMap('latex-files').get('chapter').get('source').insert(0,'Unsent ');Y.applyUpdate(a,Y.encodeStateAsUpdate(b));
  const captured=adapter.readLatexProjectSnapshot(a,Y);assert.equal(captured.files.find(f=>f.id==='chapter').source,'Unsent Chapter source');
  assert.equal(m.buildCompileSnapshot(captured).files.length,1);
  a.getMap('latex-files').get('main').set('removed',true);rejects(()=>m.buildCompileSnapshot(adapter.readLatexProjectSnapshot(a,Y)),'MissingMain');
 }finally{a.destroy();b.destroy();}
});
test('concurrent conflicting file names stay inspectable and compile blocks until explicitly repaired',async()=>{
 const [m,adapter]=await modules,a=adapter.createLatexProjectDocument(Y,project()),b=new Y.Doc();
 try{
  Y.applyUpdate(b,Y.encodeStateAsUpdate(a));a.getMap('latex-files').get('main').set('path','same.tex');b.getMap('latex-files').get('chapter').set('path','same.tex');Y.applyUpdate(a,Y.encodeStateAsUpdate(b));
  const captured=adapter.readLatexProjectSnapshot(a,Y);assert.equal(captured.files.length,2);rejects(()=>m.buildCompileSnapshot(captured),'DuplicateFilename');
  a.getMap('latex-files').get('chapter').set('path','fixed.tex');assert.equal(m.buildCompileSnapshot(adapter.readLatexProjectSnapshot(a,Y)).mainFile,'same.tex');
 }finally{a.destroy();b.destroy();}
});
test('opening an unknown or single-source document never seeds or mutates it',async()=>{
 const [,adapter]=await modules,doc=new Y.Doc();let updates=0;doc.on('update',()=>updates++);
 try{
  rejects(()=>adapter.readLatexProjectSnapshot(doc,Y),'UnsupportedVersion');assert.equal(doc.share.size,0);assert.equal(updates,0);
  doc.getText('latex-source').insert(0,'Existing source');const before=updates;
  rejects(()=>adapter.readLatexProjectSnapshot(doc,Y),'UnsupportedVersion');assert.equal(updates,before);assert.equal(doc.getText('latex-source').toString(),'Existing source');
 }finally{doc.destroy();}
});

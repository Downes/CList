const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({structuredClone,console:{error(){}},window:{CList:{ui:{}}}});
for(const name of ['editor-feature-catalog','editor-state','editor-switch','editor-load-state','editor-load'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context,{filename:name+'.js'});
for(const name of ['editor-readiness','editor-metadata'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;for(const [name,run] of vm.runInContext('editorMetadataCases',context))test(name,()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('Editor metadata shared assertions:',count));
test('Slides and LaTeX metadata match actual late-registered handlers and group identities',()=>{
 const late=vm.createContext({console,editorHandlers:{},window:{CList:{savers:[],loaders:[],defaults:{COLLAB:'https://collab.invalid'}}},fetch(){throw Error('Unexpected request');}});
 for(const name of ['editor-feature-catalog','slides','latex'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),late);
 const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 for(const key of ['slides','latex']){
   const metadata=late.window.CList.editorFeatures.get(key),handler=late.editorHandlers[key];
   assert.equal(metadata.label,handler.label);assert.equal(metadata.icon,handler.icon);assert.deepEqual(Array.from(metadata.contentTypes),Array.from(handler.contentTypes));
   assert.ok(groups.find(group=>group.id===metadata.group).scripts.some(url=>url.startsWith(scriptPath(key + '.js'))));
 }
});
test('all nine local descriptors match actual production handler registration without mounting',()=>{
 const late=vm.createContext({console,document:{addEventListener(){},documentElement:{classList:{contains(){return false;}}},getElementById(){return null;}},collectionFormats:{},window:{CList:{savers:[],loaders:[],state:{},ui:{view:{}},defaults:{COLLAB:'https://collab.invalid'}}},fetch(){throw Error('Unexpected request');}});
 for(const name of ['editors','editor-feature-catalog','tinymce','collab_creation','collab','latex','slides','annotate-editor','collection-editor','event-editor','survey/survey-io','survey/survey-view','survey/survey'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),late,{filename:name+'.js'});
 const handlers=vm.runInContext('editorHandlers',late);
 for(const metadata of late.window.CList.editorFeatures.list()){
   const handler=handlers[metadata.key];assert.ok(handler,metadata.key);
   assert.equal(handler.label,metadata.label);assert.equal(handler.icon,metadata.icon);
   assert.deepEqual(Array.from(handler.contentTypes),Array.from(metadata.contentTypes));
 }
});

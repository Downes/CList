const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({document:{getElementById:()=>null}});
for(const path of ['js/core/feature-plan.js','js/core/feature-loader.js','js/core/app-startup.js','tests/helpers/guest-idle-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
let checks=0;for(const[name,run]of vm.runInContext('guestIdleCases',ctx))test(name,{timeout:2000},()=>run((ok,label)=>{assert.ok(ok,label);checks++;}));
test.after(()=>console.log('Guest idle shared checks:',checks));
test('production installer pauses only a confirmed guest without incoming URL intent',async()=>{
 for(const [sessionPhase,search,hash,idle]of [['guest','','',true],['guest','?incoming=1','',false],['guest','','#incoming',false],['failed','','',false]]){
  let guestUpdates=0;const calls=[],C={ui:{},state:{sessionLifecycle:{phase:sessionPhase}},accounts:[]};
  const groups=[{id:'auth-form',requires:[],scripts:[]},{id:'common',requires:[],scripts:['tools.js']}];
  const context=vm.createContext({window:{CList:C,location:{search,hash},scheduler:{postTask:async()=>{}}},
   document:{readyState:'complete',getElementById:id=>id==='app-feature-scripts'?{textContent:JSON.stringify(groups)}:null,querySelectorAll:()=>[],createElement:()=>({})},
   performance:{mark(){}},queueMicrotask,setTimeout,clearTimeout,console:{error(){}},
   loadStartupScript:async url=>calls.push(url),paneController:()=>({restore(){}}),requestAnimationFrame:fn=>fn(),
   initializeSessionControls(){C.startup.sessionKnown();C.startup.accountDiscoverySettled([]);},sessionLifecycle:()=>({whenRestored:async()=>{}}),
   hasValidSession:()=>false,isRegistered:()=>false,setLoggedOutUI(){guestUpdates++;},serviceTypeDisabledTypes:()=>[]});
  for(const path of ['js/core/feature-plan.js','js/core/feature-loader.js','js/core/app-startup.js'])vm.runInContext(fs.readFileSync(path,'utf8'),context);
  await C.startup.start();
  assert.equal(C.startup.phase(),idle?'guest-ready':'ready');assert.equal(calls.length,idle?0:1);
  if(idle){await C.startup.runAction(()=>{});assert.equal(guestUpdates,1,'promotion must not reset the already-present guest reader');}
 }
});
test('production repeat-paint shortcut requires managed paint and a plain guest URL',()=>{
 let deps,valid=false;const C={ui:{},state:{}};
 const context=vm.createContext({window:{CList:C,location:{search:'',hash:''}},document:{getElementById:()=>null},hasValidSession:()=>valid,loadStartupScript(){},queueMicrotask(){}});
 vm.runInContext(fs.readFileSync('js/core/app-startup.js','utf8'),context);
 context.document.getElementById=id=>id==='app-feature-scripts'?{}:null;
 context.createAppStartup=value=>{deps=value;return{start:async()=>true};};context.installAppStartup();
 assert.equal(deps.shellPaintAlreadyOffered(),false);
 C.ui.coreBootstrap={hasPaintOpportunity:()=>false};assert.equal(deps.shellPaintAlreadyOffered(),false);
 C.ui.coreBootstrap={hasPaintOpportunity:()=>true};assert.equal(deps.shellPaintAlreadyOffered(),true);
 valid=true;assert.equal(deps.shellPaintAlreadyOffered(),false);valid=false;
 context.window.location.search='?incoming=1';assert.equal(deps.shellPaintAlreadyOffered(),false);
 context.window.location.search='';context.window.location.hash='#incoming';assert.equal(deps.shellPaintAlreadyOffered(),false);
});

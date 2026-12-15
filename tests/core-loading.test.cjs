const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({window:{},document:{getElementById:()=>null},console:{error(){}}});
for(const path of ['js/core/feature-plan.js','js/core/feature-loader.js','js/core/core-loading.js','js/core/app-startup.js','tests/helpers/core-loading-fixture.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
let checks=0;for(const[name,run]of vm.runInContext('coreLoadingCases',ctx))test(name,()=>run((ok,label)=>{assert.ok(ok,label);checks++;}));
test.after(()=>console.log('Core loading shared checks:',checks));
test('production late core has eight real, unique modules and no eager request tags',()=>{
 const html=fs.readFileSync('index.html','utf8'),late=JSON.parse(html.match(/id="app-core-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 assert.equal(late.length,8);assert.equal(new Set(late).size,8);
 assert.deepEqual(late.map(url=>url.split('?')[0]),['js/core/app-startup.js','js/accounts/local-kvstore.js','js/core/utilities.js','js/core/ui.js','js/accounts/kvstore.js','js/accounts/session-lifecycle-view.js','js/accounts/session-lifecycle.js','js/core/interface.js']);
 for(const url of late){assert.ok(fs.existsSync(url.split('?')[0]));assert.ok(!html.includes('src="'+url+'"'));assert.ok(!html.includes('href="'+url+'"'));}
 assert.match(html,/<script[^>]*core-loading.js[^>]*defer data-core-shell>/);
});
test('core bootstrap uses the existing shared loader, transport and optional lookahead',()=>{
 const source=fs.readFileSync('js/core/core-loading.js','utf8');
 assert.match(source,/createFeatureLoader\(/);assert.match(source,/loadScript:loadStartupScript/);
 assert.match(source,/preloadScript:deps.preloadScript/);assert.match(source,/typeof preloadStartupScript/);
 assert.doesNotMatch(source,/createElement\(['"]script/);
});
test('actual app installer registers callbacks but does not start until staged core handoff',async()=>{
 const calls=[],C={ui:{coreBootstrap:{}},state:{},accounts:[]};
 const context=vm.createContext({window:{CList:C},document:{readyState:'complete',getElementById:id=>id==='app-feature-scripts'?{textContent:JSON.stringify([{id:'auth-form',requires:[],scripts:[]}])}:null,querySelectorAll:()=>[]},
  performance:{mark(){}},queueMicrotask:()=>calls.push('auto-start'),setTimeout,clearTimeout,
  loadStartupScript:async()=>{},paneController:()=>({restore:()=>calls.push('layout')}),requestAnimationFrame:fn=>fn(),
  initializeSessionControls(){calls.push('session');C.startup.sessionKnown();C.startup.accountDiscoverySettled([]);},
  sessionLifecycle:()=>({whenRestored:async()=>{}}),hasValidSession:()=>false,isRegistered:()=>false,setLoggedOutUI(){},serviceTypeDisabledTypes:()=>[]});
 for(const path of ['js/core/feature-plan.js','js/core/feature-loader.js','js/core/app-startup.js'])vm.runInContext(fs.readFileSync(path,'utf8'),context);
 assert.ok(C.startup);assert.equal(C.startup.phase(),'shell');assert.equal(calls.length,0);
 C.startup.afterFeatures(()=>calls.push('callback'));assert.equal(await C.startup.start(),true);
 assert.equal(calls.join(','),'layout,session,callback');assert.equal(C.startup.phase(),'ready');
});
test('missing early loading dependency produces visible reload feedback',()=>{
 const host={textContent:''},errors=[];
 const context=vm.createContext({window:{CList:{ui:{}}},document:{currentScript:{hasAttribute:()=>true},getElementById:()=>host},console:{error:(...args)=>errors.push(args)}});
 vm.runInContext(fs.readFileSync('js/core/core-loading.js','utf8'),context);
 assert.match(host.textContent,/could not initialize.*Reload/);assert.equal(errors.length,1);
});
test('managed paint opportunity is recorded only after the initial paint gate',async()=>{
 const f=ctx.coreLoadingFixture();assert.equal(f.controller.hasPaintOpportunity(),false);
 const running=f.controller.start();assert.equal(f.controller.hasPaintOpportunity(),false);
 f.paint.resolve();await running;assert.equal(f.controller.hasPaintOpportunity(),true);
});


test('core paint gate offers two frames but falls back when frames stall, cleaning unused callbacks',async()=>{
 for(const winner of ['Frames','Fallback']){
  const frames=new Map(),timers=new Map(),marks=[];let id=0,delay;
  const pending=ctx.waitForCorePaintOpportunity({requestFrame:fn=>{frames.set(++id,fn);return id;},cancelFrame:id=>frames.delete(id),setTimer:(fn,ms)=>{delay=ms;timers.set(++id,fn);return id;},clearTimer:id=>timers.delete(id),mark:value=>marks.push(value)});
  assert.equal(delay,100);assert.equal(marks.length,0);
  if(winner==='Frames'){
   let entry=frames.entries().next().value;frames.delete(entry[0]);entry[1]();assert.equal(marks.length,0);
   entry=frames.entries().next().value;frames.delete(entry[0]);entry[1]();
  }else timers.values().next().value();
  await pending;assert.deepEqual(marks,[winner]);assert.equal(frames.size,0);assert.equal(timers.size,0);
 }
});

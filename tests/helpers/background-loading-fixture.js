// Real dependency planner, loader and startup controller; delivery/idle/view are synthetic.
function backgroundGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return{promise,resolve};}
async function backgroundFlush(){for(let i=0;i<80;i++)await Promise.resolve();}
const backgroundLoadingCases=[
 ['guest controls precede shared tool stylesheet preparation',async check=>{
  const calls=[];let startup;
  startup=createAppStartup({groups:[{id:'base',foundation:true,requires:[],scripts:['base.js']},{id:'auth',requires:['base'],scripts:['auth.js']},{id:'tools',requires:['base'],scripts:['tools.js']}],
   state(){},lock(){},unlock(){},mark:name=>calls.push(name),restoreLayout(){},paint:async()=>{},yield:async()=>{},backgroundYield:async()=>{},
   stylesReady:async stage=>calls.push('styles:'+stage),guestGroups:()=>['auth'],guestReady:()=>calls.push('login-ready'),
   restoreSession(){startup.accountDiscoverySettled([]);return Promise.resolve();},loadScript:async url=>calls.push(url),complete(){},callbackError(error){throw error;},failure(error){throw error;}});
  await startup.start();
  check(calls.indexOf('styles:shell')<calls.indexOf('base.js'),'Shell stage precedes foundation');
  check(calls.indexOf('login-ready')<calls.indexOf('styles:tools'),'Guest auth usable before full tool styles');
  check(calls.indexOf('basicReady')<calls.indexOf('styles:tools'),'Basic checkpoint precedes tool CSS');
 }],
 ['foreground dependencies run before remaining background scripts',async check=>{
  const gate=backgroundGate(),calls=[];let active=0,max=0;
  const loader=createFeatureLoader([{id:'base',requires:[],scripts:['base.js']},{id:'background',requires:['base'],scripts:['b1.js','b2.js']},{id:'chosen',requires:['base'],scripts:['chosen.js']}],{
   backgroundYield:async()=>{},loadScript:async url=>{active++;max=Math.max(max,active);calls.push(url);if(url==='base.js')await gate.promise;active--;}
  });
  const background=loader.loadGroups(['background'],{background:true});await backgroundFlush();
  check(calls.join(',')==='base.js','In-flight script retained');
  const foreground=loader.loadGroups(['chosen']);gate.resolve();await Promise.all([background,foreground]);
  check(calls.join(',')==='base.js,chosen.js,b1.js,b2.js','Foreground jumps ahead at next script boundary');
  check(max===1,'Only one classic script delivery active');
  check(calls.filter(url=>url==='base.js').length===1,'Shared dependency never replayed');
 }],
 ['foreground promotion wakes idle wait and shares pending ownership',async check=>{
  const idle=backgroundGate(),calls=[];let yields=0;
  const loader=createFeatureLoader([{id:'tools',requires:[],scripts:['a.js','b.js']}],{backgroundYield:()=>{yields++;return idle.promise;},loadScript:async url=>calls.push(url)});
  const background=loader.loadGroups(['tools'],{background:true});await backgroundFlush();
  check(calls.length===0,'No background delivery without idle permission');
  const foreground=loader.loadGroups(['tools']);check(foreground===background,'Same selection promoted without duplicate job');
  await foreground;check(calls.join(',')==='a.js,b.js','Foreground proceeds without idle callback');
  check(yields===1,'Remaining promoted scripts do not wait for idle');idle.resolve();
 }],
 ['foreground download failure is visible without stranding independent background work',async check=>{
  const gate=backgroundGate(),calls=[];
  const loader=createFeatureLoader([{id:'background',requires:[],scripts:['b1.js','b2.js']},{id:'chosen',requires:[],scripts:['chosen.js']}],{
   backgroundYield:async()=>{},loadScript:async url=>{calls.push(url);if(url==='b1.js')await gate.promise;if(url==='chosen.js')throw Error('offline');}
  });
  const background=loader.loadGroups(['background'],{background:true});await backgroundFlush();
  const foreground=loader.loadGroups(['chosen']),results=Promise.allSettled([background,foreground]);gate.resolve();const settled=await results;
  check(settled[0].status==='fulfilled'&&settled[1].status==='rejected','Caller receives failure; independent queue continues');
  check(calls.join(',')==='b1.js,chosen.js,b2.js','No implicit retry of failed file');
  check(loader.loadedCount()===2,'Only accepted files counted');
 }],
 ['legacy action promotes its required runtime instead of waiting for idle completion',async check=>{
  const gate=backgroundGate(),calls=[];let startup,yields=0;
  startup=createAppStartup({groups:[{id:'runtime',requires:[],scripts:['a.js','b.js']},{id:'chosen',onDemand:true,requires:['runtime'],scripts:['chosen.js']}],
   state(){},lock(){},unlock(){},mark:name=>calls.push(name),restoreLayout(){},paint:async()=>{},yield:async()=>{},backgroundYield:async()=>{yields++;},
   restoreSession:()=>startup.whenFeaturesReady(),loadScript:async url=>{calls.push(url);if(url==='a.js')await gate.promise;},complete(){},callbackError(error){throw error;},failure(error){throw error;}});
  const running=startup.start();await backgroundFlush();
  check(calls.indexOf('basicReady')<calls.indexOf('a.js'),'Basic checkpoint precedes background delivery');
  let opened=false;const action=startup.runAction(async()=>{await startup.ensureGroups(['chosen']);opened=true;});await backgroundFlush();
  check(!opened,'Current in-flight script not interrupted');gate.resolve();await running;await action;
  check(calls.indexOf('b.js')<calls.indexOf('chosen.js')&&opened,'Legacy action receives full required runtime then its feature');
  check(yields===1,'Action promotes remaining runtime out of idle pacing');
  check(calls.filter(value=>value==='a.js').length===1,'Runtime never evaluated twice');
 }],
 ['queued menu intent cannot reopen a tool after a newer action or session change',async check=>{
  const gate=backgroundGate(),calls=[];let startup,current=true;
  startup=createAppStartup({scripts:['runtime.js'],state(){},lock(){},unlock(){},mark(){},restoreLayout(){},paint:async()=>{},yield:async()=>{},backgroundYield:async()=>{},
   restoreSession:()=>startup.whenFeaturesReady(),loadScript:()=>gate.promise,complete(){},callbackError:error=>calls.push(error.message),failure(error){throw error;}});
  const running=startup.start();await backgroundFlush();
  const old=startup.runAction(()=>calls.push('old'));
  const changed=startup.runAction(()=>calls.push('changed'),()=>current);current=false;
  gate.resolve();await running;
  check(await old===false,'Older menu intent discarded');
  check(await changed===false,'Changed session scope discarded');
  check(calls.length===0,'No stale action or stale error feedback');
  check(await startup.runAction(()=>calls.push('current'))===true&&calls[0]==='current','Current action still runs once');
 }]
];

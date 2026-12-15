// Real startup/loader; script delivery, session and UI effects are mocked.
function guestIdleGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return{promise,resolve};}
async function guestIdleFlush(){for(let i=0;i<50;i++)await Promise.resolve();}
function guestIdleFixture(){
 const calls=[],errors=[],behavior={guest:true},callbacks=[];let startup;
 const groups=[{id:'auth-form',requires:[],scripts:[]},
  {id:'storage',foundation:true,requires:[],scripts:['storage.js']},
  {id:'reader-menus',requires:['storage'],scripts:['reader.js']},
  {id:'tools',requires:['reader-menus'],scripts:['tools.js']},
  {id:'auth-credentials',onDemand:true,requires:['auth-form','storage'],scripts:['credentials.js']},
  {id:'auth-post-login',onDemand:true,requires:['reader-menus'],scripts:['setup.js']}];
 startup=createAppStartup({groups,state:value=>calls.push('phase:'+value.phase),mark:name=>calls.push('mark:'+name),
  lock:()=>calls.push('lock'),unlock:()=>calls.push('unlock'),restoreLayout(){},paint:async()=>{await behavior.paint?.();},
  shellPaintAlreadyOffered:()=>!!behavior.paintAlreadyOffered,yield:async()=>{},backgroundYield:async()=>{},backgroundStarting(){},
  restoreSession(){startup.sessionKnown();startup.accountDiscoverySettled([]);return Promise.resolve();},settleSession:async()=>{},
  earlyGuestGroups:()=>behavior.guest?['auth-form']:[],deferGuestRuntime:()=>behavior.guest,
  signedInGroups:()=>behavior.guest?[]:['reader-menus'],disabledTypes:()=>[],accountTypes:()=>[],
  loadScript:async url=>{calls.push(url);await behavior.script?.(url);},
  complete:()=>calls.push('complete'),callbackError:error=>errors.push(error),actionFailure:error=>errors.push(error),
  failure:(error,retry)=>{errors.push(error);behavior.retry=retry;}});
 startup.afterFeatures(()=>callbacks.push('runtime-callback'));
 return{startup,calls,errors,behavior,callbacks};
}
const guestIdleCases=[
 ['idle guest stops before any feature download',async check=>{
  const f=guestIdleFixture();check(await f.startup.start()===true,'guest startup settles');
  check(f.startup.phase()==='guest-ready','distinct guest-ready phase');
  check(!f.calls.some(value=>value.endsWith('.js')),'no foundation or tool scripts downloaded');
  check(f.calls.includes('unlock')&&f.calls.includes('mark:guestIdleReady'),'guest controls unlocked and marked');
  check(f.callbacks.length===0,'full-runtime callbacks not run against partial globals');
 }],
 ['idle checkpoint keeps the initial shell paint without an extra background paint',async check=>{
  const f=guestIdleFixture();let paints=0;f.behavior.paint=()=>{paints++;};await f.startup.start();
  check(paints===1,'initial shell paint retained; unused background paint skipped');
  check(f.startup.phase()==='guest-ready'&&!f.calls.includes('storage.js'),'idle readiness without feature downloads');
 }],
 ['managed guest core paint avoids a duplicate shell wait',async check=>{
  const f=guestIdleFixture();f.behavior.paintAlreadyOffered=true;let paints=0;f.behavior.paint=()=>{paints++;};
  await f.startup.start();check(paints===0,'no repeat shell paint when core already offered it');
  check(f.startup.phase()==='guest-ready'&&!f.calls.includes('storage.js'),'session/idle checks retained without tool downloads');
 }],
 ['first tool prepares common runtime once and then acts',async check=>{
  const f=guestIdleFixture();await f.startup.start();let actions=0;
  check(await f.startup.runAction(()=>{actions++;})===true,'first action completes');
  check(f.calls.filter(value=>value.endsWith('.js')).join(',')==='storage.js,reader.js,tools.js','common runtime in dependency order');
  check(f.startup.phase()==='ready'&&f.callbacks.length===1&&actions===1,'runtime callbacks and action wait for readiness');
  await f.startup.runAction(()=>{actions++;});
  check(f.calls.filter(value=>value==='tools.js').length===1&&actions===2,'later actions reuse code');
 }],
 ['credentials load separately and accepted-login setup resumes full runtime',async check=>{
  const f=guestIdleFixture();await f.startup.start();
  check(await f.startup.ensureAuthReady('credentials')===true,'credential stage ready');
  check(f.calls.filter(value=>value.endsWith('.js')).join(',')==='storage.js,credentials.js','credentials do not pull reader/tools/setup');
  check(f.startup.phase()==='guest-ready','form stage does not claim full tools ready');
  f.behavior.guest=false;
  check(await f.startup.ensureAuthReady('setup')===true,'accepted-login setup can finish');
  check(f.calls.filter(value=>value==='storage.js').length===1&&f.calls.indexOf('tools.js')<f.calls.indexOf('setup.js'),'accepted dependencies reused; setup follows runtime');
 }],
 ['stale tool action cannot run after preparing code',async check=>{
  const f=guestIdleFixture();await f.startup.start();const gate=guestIdleGate();let current=true,actions=0;
  f.behavior.script=url=>url==='tools.js'?gate.promise:undefined;
  const run=f.startup.runAction(()=>{actions++;},()=>current);await guestIdleFlush();current=false;gate.resolve();
  check(await run===false&&actions===0,'expired action suppressed');
  check(f.startup.phase()==='ready'&&f.errors.length===0,'safe code preparation retained');
 }],
 ['initial signed-in path still prepares runtime automatically',async check=>{
  const f=guestIdleFixture();f.behavior.guest=false;await f.startup.start();
  check(f.startup.phase()==='ready'&&f.calls.includes('tools.js'),'signed-in startup unchanged');
  check(!f.calls.includes('mark:guestIdleReady'),'no idle guest claim');
 }],
 ['foundation request can resume idle startup without restoration deadlock',async check=>{
  const f=guestIdleFixture();await f.startup.start();
  await f.startup.whenFoundationReady();check(f.calls.includes('storage.js'),'foundation barrier triggers preparation');
  await f.startup.whenFeaturesReady();await guestIdleFlush();check(f.startup.phase()==='ready','runtime barrier eventually resolves');
 }],
 ['tool selected before idle checkpoint prevents suspension',async check=>{
  const f=guestIdleFixture(),gate=guestIdleGate();let paints=0;
  f.behavior.paint=()=>++paints===1?gate.promise:undefined;
  const starting=f.startup.start();await guestIdleFlush();let actions=0;
  const action=f.startup.runAction(()=>{actions++;});gate.resolve();await starting;await action;
  check(f.startup.phase()==='ready'&&actions===1,'early action cannot strand readiness');
  check(!f.calls.includes('mark:guestIdleReady'),'requested runtime not paused');
 }],
 ['failed first preparation retains explicit retry without replaying actions',async check=>{
  const f=guestIdleFixture();await f.startup.start();let fail=true,actions=0;
  f.behavior.script=url=>{if(url==='tools.js'&&fail)throw Error('tools offline');};
  check(await f.startup.runAction(()=>{actions++;})===false&&actions===0,'failed preparation cannot run action');
  check(typeof f.behavior.retry==='function'&&f.calls.filter(value=>value==='tools.js').length===1,'explicit retry offered without automatic replay');
  fail=false;await f.behavior.retry();check(actions===0&&f.startup.phase()==='ready','retry prepares code without replaying old action');
  await f.startup.runAction(()=>{actions++;});check(actions===1&&f.calls.filter(value=>value==='storage.js').length===1,'new explicit action uses retained code');
 }],
 ['concurrent guest requests run only the latest owned action',async check=>{
  const f=guestIdleFixture();await f.startup.start();const gate=guestIdleGate();const actions=[];
  f.behavior.script=url=>url==='tools.js'?gate.promise:undefined;
  const first=f.startup.runAction(()=>actions.push('first'));await guestIdleFlush();
  const second=f.startup.runAction(()=>actions.push('second'));await guestIdleFlush();gate.resolve();
  check(await first===false&&await second===true,'latest intent wins');
  check(actions.join(',')==='second','old action suppressed');
  check(f.calls.filter(value=>value==='tools.js').length===1,'shared loader deduplicates preparation');
 }]
];

// Real startup/loader, synthetic menu/tool scripts and captured action ownership.
function readMenuGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return{promise,resolve};}
async function readMenuFlush(){for(let i=0;i<50;i++)await Promise.resolve();}
function readMenuFixture(extraGroup = null, extraScript = null, additionalGroups = []){
 const calls=[],errors=[],behavior={};let startup;
 startup=createAppStartup({groups:[{id:'auth-form',requires:[],scripts:[]},
  {id:'menu',requires:[],scripts:['reader.js']},{id:'public-feed-presentation',requires:['menu'],scripts:['choices.js']},
  ...additionalGroups,
  {id:'unrelated',requires:[],scripts:['tools.js']},
  {id:'find-framework',onDemand:true,requires:['menu'],scripts:['find.js']},
  ...(extraGroup ? [{id:extraGroup,onDemand:true,requires:['menu'],scripts:[extraScript]}] : []),
  {id:'navigation',onDemand:true,requires:['menu'],scripts:['navigation.js']},
  {id:'public-feeds',onDemand:true,requires:['public-feed-presentation'],scripts:['items.js']}],earlyGuestGroups:()=>['auth-form'],deferGuestRuntime:()=>true,
  state(){},mark(){},lock(){},unlock(){},restoreLayout(){},paint:async()=>{},yield:async()=>{},backgroundYield:async()=>{},
  restoreSession(){startup.sessionKnown();startup.accountDiscoverySettled([]);},settleSession:async()=>{},
  stylesReady:async()=>{await behavior.style?.();},loadScript:async url=>{calls.push(url);await behavior.script?.(url);},complete(){},
  callbackError:error=>errors.push(error),actionFailure:error=>errors.push(error),failure:error=>errors.push(error)});
 return{startup,calls,errors,behavior};
}
const readMenuLoadingCases=[
 ['Read menu prepares its explicit closure without promoting common tools',async check=>{
  const f=readMenuFixture();await f.startup.start();let opened=0;
  check(await f.startup.runAction(()=>{opened++;},()=>true,{groups:['public-feed-presentation']})===true,'Read menu action succeeds');
  check(f.calls.join(',')==='reader.js,choices.js'&&opened===1,'only declared prerequisites load');
  check(f.startup.phase()==='guest-ready','full-runtime readiness remains pending');
  await f.startup.runAction(()=>{opened++;},()=>true,{groups:['public-feed-presentation']});
  check(f.calls.length===2&&opened===2,'repeat Read reuses code');
 }],
 ['next ordinary tool still promotes the common runtime',async check=>{
  const f=readMenuFixture();await f.startup.start();await f.startup.runAction(()=>{},()=>true,{groups:['public-feed-presentation']});
  check(await f.startup.runAction(()=>f.calls.push('action'))===true,'ordinary tool remains available');
  check(f.calls.join(',')==='reader.js,choices.js,tools.js,action'&&f.startup.phase()==='ready','loaded menu code reused during full preparation');
 }],
 ['retired Read intent cannot open a panel after preparation',async check=>{
  const f=readMenuFixture();await f.startup.start();const gate=readMenuGate();let current=true,opened=0;
  f.behavior.script=url=>url==='choices.js'?gate.promise:undefined;
  const run=f.startup.runAction(()=>{opened++;},()=>current,{groups:['public-feed-presentation']});await readMenuFlush();current=false;gate.resolve();
  check(await run===false&&opened===0,'stale panel action rejected');
  check(!f.calls.includes('tools.js')&&f.errors.length===0,'no unrelated promotion or stale error');
 }],
 ['Read download failure stays explicit and does not run the action',async check=>{
  const f=readMenuFixture();await f.startup.start();let fail=true,opened=0;
  f.behavior.script=url=>{if(url==='choices.js'&&fail)throw Error('menu offline');};
  check(await f.startup.runAction(()=>{opened++;},()=>true,{groups:['public-feed-presentation']})===false&&opened===0,'failure does not open panel');
  check(f.errors[0].message==='menu offline'&&f.calls.length===2,'failure visible; no automatic retry');
  fail=false;await f.startup.runAction(()=>{opened++;},()=>true,{groups:['public-feed-presentation']});
  check(opened===1&&f.calls.filter(url=>url==='reader.js').length===1,'new explicit request reuses accepted code');
 }]
];

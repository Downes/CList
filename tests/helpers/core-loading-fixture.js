// Real shared loader with synthetic delivery/paint gates; no real services.
function coreLoadingGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return{promise,resolve};}
async function coreLoadingFlush(){for(let i=0;i<30;i++)await Promise.resolve();}
function coreLoadingFixture(){
    const paint=coreLoadingGate(),calls=[],failures=[],behavior={};
    const controller=createCoreBootstrap({scripts:()=>['first.js','second.js','third.js'],paint:()=>paint.promise,
        loadScript:async url=>{calls.push(url);await behavior.load?.(url);},preloadScript:url=>behavior.preload?.(url),mark:name=>calls.push(name),
        complete:()=>calls.push('complete'),view:{loading:()=>calls.push('loading'),failure:(error,retry)=>failures.push({error,retry})}});
    return{paint,calls,failures,behavior,controller};
}
const coreLoadingCases=[
 ['core requests wait for paint and then preserve order',async check=>{
    const f=coreLoadingFixture(),run=f.controller.start();await coreLoadingFlush();
    check(f.calls.join(',')==='loading,corePaintGateStart','no script download before paint');
    f.paint.resolve();check(await run===true,'core load completes');
    check(f.calls.join(',')==='loading,corePaintGateStart,corePaintGateReady,coreDownloadStart,first.js,second.js,third.js,coreDownloadReady,complete','ordered core then controller start');
    check(await f.controller.start()===true&&f.calls.filter(value=>value==='first.js').length===1,'completed bootstrap never replays scripts');
 }],
 ['concurrent requests share the loader; core completion waits for the final script',async check=>{
    const f=coreLoadingFixture(),hold=coreLoadingGate();f.behavior.load=url=>url==='third.js'?hold.promise:undefined;
    const first=f.controller.start(),second=f.controller.start();f.paint.resolve();await coreLoadingFlush();
    check(!f.calls.includes('complete'),'controller cannot start against incomplete core');
    check(f.calls.filter(value=>value==='first.js').length===1,'concurrent starts do not duplicate delivery');
    hold.resolve();check(await first===true&&await second===true,'both requests settle');
    check(f.calls.filter(value=>value==='complete').length===1,'one core handoff');
 }],
 ['network failure offers explicit retry without repeating accepted code',async check=>{
    const f=coreLoadingFixture();let fail=true;f.behavior.load=url=>{if(url==='second.js'&&fail)throw Error('download offline');};
    const run=f.controller.start();f.paint.resolve();check(await run===false,'download failure reported');
    check(f.failures[0].error.message==='download offline'&&typeof f.failures[0].retry==='function','visible explicit retry supplied');
    check(!f.calls.includes('third.js')&&!f.calls.includes('complete'),'later scripts and handoff blocked');
    fail=false;check(await f.failures[0].retry()===true,'explicit retry succeeds');
    check(f.calls.filter(value=>value==='first.js').length===1&&f.calls.filter(value=>value==='second.js').length===2,'accepted script retained; failed download alone repeated');
 }],
 ['unsafe partial evaluation requires reload and cannot replay core',async check=>{
    const f=coreLoadingFixture();f.behavior.load=()=>{const error=Error('evaluation failed');error.reloadRequired=true;throw error;};
    const run=f.controller.start();f.paint.resolve();check(await run===false,'evaluation failure reported');
    check(f.failures[0].retry===null,'reload-only feedback');
    check(await f.controller.start()===false&&f.calls.filter(value=>value==='first.js').length===1,'unsafe start cannot replay declarations');
 }]
];

coreLoadingCases.push(['paint opportunity uses two frames or bounded timer and cleans callbacks',async check=>{
 for(const winner of ['Frames','Fallback']){
  const frames=new Map(),timers=new Map(),marks=[];let id=0,delay;
  const pending=waitForCorePaintOpportunity({requestFrame:fn=>{frames.set(++id,fn);return id;},cancelFrame:id=>frames.delete(id),setTimer:(fn,ms)=>{delay=ms;timers.set(++id,fn);return id;},clearTimer:id=>timers.delete(id),mark:value=>marks.push(value)});
  check(delay===100&&marks.length===0,'paint wait yields before continuation');
  if(winner==='Frames'){let entry=frames.entries().next().value;frames.delete(entry[0]);entry[1]();entry=frames.entries().next().value;frames.delete(entry[0]);entry[1]();}
  else timers.values().next().value();
  await pending;check(marks.join(',')===winner,'one correct gate outcome');check(frames.size===0&&timers.size===0,'unused callbacks removed');
 }
 let fire,delay;const pending=waitForCorePaintOpportunity({setTimer:(fn,ms)=>{fire=fn;delay=ms;return 1;},clearTimer(){}});fire();await pending;check(delay===0,'no RAF still yields through a timer');
}]);

coreLoadingCases.push(['core lookahead begins only after paint and available shared adapter,without early execution',async check=>{
 const f=coreLoadingFixture(),gate=coreLoadingGate(),hints=[],released=[];let available=false;
 f.behavior.preload=url=>{if(!available)return null;hints.push(url);return()=>released.push(url);};
 f.behavior.load=url=>{if(url==='first.js')available=true;return url==='second.js'?gate.promise:undefined;};
 const running=f.controller.start();await coreLoadingFlush();check(hints.length===0,'no hints before paint opportunity');
 f.paint.resolve();await coreLoadingFlush();check(hints.join(',')==='third.js'&&!f.calls.includes('third.js'),'next script downloads without execution');
 gate.resolve();check(await running===true&&f.calls.filter(value=>value.endsWith('.js')).join(',')==='first.js,second.js,third.js','ordered execution retained');
 check(released.join(',')==='third.js','accepted hint cleaned up');
}]);

coreLoadingCases.push(['session/background paint adapter reuses bounded core gate',async check=>{
 for(const winner of ['Frames','Fallback']){
  const frames=new Map(),timers=new Map();let id=0,settled=false,delay;
  const pending=startupPaintOpportunity({requestFrame:fn=>{frames.set(++id,fn);return id;},cancelFrame:id=>frames.delete(id),setTimer:(fn,ms)=>{delay=ms;timers.set(++id,fn);return id;},clearTimer:id=>timers.delete(id)}).then(()=>{settled=true;});
  await coreLoadingFlush();check(!settled&&delay===100,'Session/background work yields with scheduled fallback');
  if(winner==='Frames'){
   let entry=frames.entries().next().value;frames.delete(entry[0]);entry[1]();
   entry=frames.entries().next().value;frames.delete(entry[0]);entry[1]();
  }else timers.values().next().value();
  await pending;check(settled&&frames.size===0&&timers.size===0,'Winning '+winner+' releases wait and removes callbacks');
 }
}]);

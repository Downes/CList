// Real startup/feature loader; script delivery, views and session are mocked.
function guestStartupGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return{promise,resolve};}
async function guestStartupFlush(){for(let i=0;i<50;i++)await Promise.resolve();}
const guestStartupCases=[
 ['guest auth precedes unrelated tools and remains available while they are stalled',async check=>{
  const calls=[],background=guestStartupGate();let startup;
  startup=createAppStartup({groups:[
   {id:'foundation',foundation:true,requires:[],scripts:['storage.js']},
   {id:'background',requires:['foundation'],scripts:['background.js']},
   {id:'auth-onboarding',requires:['foundation'],scripts:['login.js','register.js']}
  ],state(){},mark(){},lock(){},unlock(){calls.push('unlock');},restoreLayout(){},paint:async()=>{},yield:async()=>{},
   restoreSession(){startup.sessionKnown();startup.accountDiscoverySettled([]);return Promise.resolve();},
   guestGroups:()=>['auth-onboarding'],guestReady:()=>calls.push('auth-ready'),
   loadScript:async url=>{calls.push(url);if(url==='background.js')await background.promise;},complete(){},callbackError(error){throw error;},failure(error){throw error;}});
  const running=startup.start();await guestStartupFlush();
  check(calls.indexOf('storage.js')<calls.indexOf('login.js'),'Storage precedes credentials');
  check(calls.indexOf('register.js')<calls.indexOf('auth-ready'),'Full auth group ready before activation');
  check(calls.indexOf('auth-ready')<calls.indexOf('background.js'),'Auth promoted ahead of earlier manifest background group');
  check(!calls.includes('unlock')&&startup.phase()!=='ready','Unrelated tools stay guarded');
  background.resolve();check(await running===true,'Normal startup completes');
  check(calls.filter(value=>value==='login.js').length===1,'Auth scripts not replayed in normal phase');
 }],
 ['guest readiness callback is skipped for signed-in startup',async check=>{
  const calls=[];let startup;
  startup=createAppStartup({scripts:['normal.js'],state(){},mark(){},lock(){},unlock(){},restoreLayout(){},paint:async()=>{},yield:async()=>{},restoreSession(){return Promise.resolve();},guestGroups:()=>[],guestReady:()=>calls.push('auth-ready'),loadScript:async url=>calls.push(url),complete(){},callbackError(error){throw error;},failure(error){throw error;}});
  check(await startup.start()===true,'Signed-in path completes');
  check(!calls.includes('auth-ready'),'No guest button activation');
 }]
];

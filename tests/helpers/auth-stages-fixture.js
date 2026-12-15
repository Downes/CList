// Real startup/planner/loader and form model/view; script delivery, idle and storage mocked.
function authStageGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return{promise,resolve};}
async function authStageFlush(){for(let i=0;i<100;i++)await Promise.resolve();}
function authStageFixture(){
 const calls=[],behavior={};let startup;
 startup=createAppStartup({groups:[
  {id:'references',foundation:true,requires:[],scripts:['references.js']},
  {id:'storage',foundation:true,requires:[],scripts:['storage.js']},
  {id:'auth-form',requires:[],scripts:['form-state.js','form-view.js','form.js']},
  {id:'auth-credentials',onDemand:true,requires:['auth-form','storage'],scripts:['credential-workflow.js','session-write.js','credentials.js']},
  {id:'auth-post-login',onDemand:true,requires:['storage'],scripts:['setup-workflow.js','setup-view.js','setup.js']},
  {id:'runtime',requires:['storage'],scripts:['runtime.js']}
 ],state(){},lock(){},unlock(){calls.push('unlock');},mark:name=>calls.push(name),restoreLayout(){},paint:async()=>{},yield:async()=>{},
  backgroundYield:()=>behavior.idle?behavior.idle():Promise.resolve(),earlyGuestGroups:()=>['auth-form'],guestReady:()=>calls.push('form-ready'),
  restoreSession(){startup.accountDiscoverySettled([]);return Promise.resolve();},
  loadScript:async url=>{calls.push(url);if(behavior.script)await behavior.script(url);},complete(){},callbackError(error){throw error;},failure(error){throw error;}});
 return{startup,calls,behavior};
}
const authStageCases=[
 ['form readiness precedes unrelated foundation and never preloads credential/setup code',async check=>{
  const f=authStageFixture(),gate=authStageGate();f.behavior.script=url=>url==='references.js'?gate.promise:Promise.resolve();
  const running=f.startup.start();await authStageFlush();
  check(f.calls.slice(0,4).join(',')==='shellReady,form-state.js,form-view.js,form.js','Only form modules before form readiness');
  check(f.calls.indexOf('form-ready')<f.calls.indexOf('references.js'),'Form ready before broad foundation');
  check(f.calls.filter(value=>value==='basicReady').length===1,'Basic checkpoint marked once');
  check(!f.calls.includes('credentials.js')&&!f.calls.includes('setup.js'),'Neither later stage loaded for form display');
  gate.resolve();await running;
  check(!f.calls.includes('credentials.js')&&!f.calls.includes('setup.js'),'Background startup still excludes credential/setup code');
 }],
 ['Submit prepares only credentials and preempts unrelated idle foundation',async check=>{
  const f=authStageFixture(),idle=authStageGate();f.behavior.idle=()=>idle.promise;
  const running=f.startup.start();await authStageFlush();
  check(!f.calls.includes('references.js'),'Unrelated foundation waiting for idle');
  check(await f.startup.ensureAuthReady('credentials')===true,'Credential dependencies prepare on request');
  check(!f.calls.includes('references.js'),'Submission does not require references');
  check(f.calls.includes('storage.js')&&f.calls.includes('credentials.js')&&!f.calls.includes('setup.js'),'Storage and credentials only');
  idle.resolve();await running;
  check(f.calls.filter(value=>value==='form.js').length===1,'Form never evaluated twice');
  check(await f.startup.ensureAuthReady('setup',()=>false)===false&&!f.calls.includes('setup.js'),'Expired setup owner cannot load setup code');
 }],
 ['expired credential preparation cannot authorize continuation',async check=>{
  const f=authStageFixture();await f.startup.start();const gate=authStageGate();let current=true;
  f.behavior.script=url=>url==='credentials.js'?gate.promise:Promise.resolve();
  const request=f.startup.ensureAuthReady('credentials',()=>current);await authStageFlush();current=false;gate.resolve();
  check(await request===false,'Changed owner rejected after code readiness');
  check(!f.calls.includes('setup.js'),'No setup side effect');
  check(await f.startup.ensureAuthReady('credentials')===true&&f.calls.filter(value=>value==='credentials.js').length===1,'Safe loaded code reused by new explicit owner');
 }],
 ['credential download failure allows explicit retry without repeating accepted dependencies',async check=>{
  const f=authStageFixture();await f.startup.start();let fail=true;
  f.behavior.script=async url=>{if(url==='credentials.js'&&fail)throw Error('credential download offline');};
  let error;try{await f.startup.ensureAuthReady('credentials');}catch(caught){error=caught;}
  check(error?.message==='credential download offline','Readiness error propagates to submission view');
  check(f.calls.filter(value=>value==='credentials.js').length===1,'No automatic retry');
  fail=false;check(await f.startup.ensureAuthReady('credentials')===true,'Explicit retry succeeds');
  check(f.calls.filter(value=>value==='credentials.js').length===2&&f.calls.filter(value=>value==='credential-workflow.js').length===1,'Only failed download repeated');
  check(!f.calls.includes('setup.js'),'No accepted login or setup assumed');
 }],
 ['setup code waits for runtime and original accepted-login ownership',async check=>{
  const f=authStageFixture(),gate=authStageGate();f.behavior.script=url=>url==='runtime.js'?gate.promise:Promise.resolve();
  const running=f.startup.start();await authStageFlush();let current=true;
  const setup=f.startup.ensureAuthReady('setup',()=>current);await authStageFlush();
  check(!f.calls.includes('setup.js'),'Setup code not prepared before runtime');current=false;gate.resolve();await running;
  check(await setup===false&&!f.calls.includes('setup.js'),'Expired accepted-login intent rejected');
  check(await f.startup.ensureAuthReady('setup')===true&&f.calls.filter(value=>value==='setup.js').length===1,'Explicit current setup prepares once');
 }],
 ['real Login/Register form operates without credential or post-login functions',check=>{
  const f=authPanelFixture(),p=f.open();p.controller.open('login');
  check(typeof authenticateAuthAttempt==='undefined'&&typeof finishAuthSetup==='undefined','Credential/setup functions absent');
  check(p.root.style.display==='flex'&&p.get('authSubmitBtn').textContent==='Login','Login opens');
  p.fill();const login=p.controller.begin();check(login.input.username==='alice','Form validates/captures without processing credentials');p.controller.settled(login);
  p.controller.open('register');check(p.get('authConfirmWrap').style.display==='block','Register confirmation available');
  check(!JSON.stringify(f.state()).includes('strong-password'),'Presentation state excludes secrets');p.controller.close();
 }]
];

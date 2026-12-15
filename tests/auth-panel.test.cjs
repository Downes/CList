const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');
const index=fs.readFileSync('index.html','utf8'),shell=index.slice(index.indexOf('<div id="authModal"'),index.lastIndexOf('</body>'));
const ctx=vm.createContext({window:{CList:{ui:{}}},URL,console:{error(){}},AUTH_PANEL_HTML:shell,document:{createElement:tag=>new Element(tag)},fixtureAttach:root=>{root.isConnected=true;},fixtureDetach:root=>{root.isConnected=false;}});
for(const name of ['auth-panel-state','auth-panel-view','auth-panel'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync('tests/helpers/auth-panel-fixture.js','utf8'),ctx);
for(const [name,run] of vm.runInContext('authPanelCases',ctx))test(name,()=>run((condition,message)=>assert.ok(condition,message)));
vm.runInContext(fs.readFileSync('js/accounts/session-lifecycle-workflow.js','utf8'),ctx);
function legacyFixture(){
 const f=ctx.authPanelFixture(),p=f.open(),events=[];
 Object.assign(ctx,{KVregisterWithCredentials:async(u,p)=>events.push(['register',u,p]),KVloginWithCredentials:async(u,p)=>events.push(['login',u,p]),updateIdentityDiv:()=>events.push(['identity']),acceptLogin:()=>events.push(['accept']),seedPublicFeedAccounts:async()=>events.push(['seed']),getAccounts:async()=>[],autoRegisterCollab:async()=>{},autoRegisterAnnotations:async()=>{},autoSeedCListBin:async()=>{},updateUIVisibility(){},playRead:async()=>{},populateReadAccountList(){},showOnboardingNudge(){},showErrorModal(){}});
 ctx.authenticateAuthAttempt=async attempt=>{const {mode,username,password}=attempt.input;if(mode==='register')await ctx.KVregisterWithCredentials(username,password);await ctx.KVloginWithCredentials(username,password);};
 ctx.finishAuthSetup=async attempt=>{if(attempt.input.mode==='register')await ctx.seedPublicFeedAccounts();await ctx.getAccounts();};
 ctx.authPanelController=()=>p.controller;return{f,p,events};
}
test('real submit bridge captures registration input and preserves completion order',async()=>{
 const {f,p,events}=legacyFixture();p.controller.open('register');p.fill();await ctx.submitAuthModal();
 assert.deepEqual(events.map(event=>event[0]),['register','login','identity','accept','seed']);assert.equal(events[0][1],'alice');assert.equal(f.state().panel,'closed');assert.equal(f.state().busy,false);
});
test('real submit bridge suppresses duplicates and separates post-login failure',async()=>{
 const {f,p,events}=legacyFixture();let resolve;ctx.KVloginWithCredentials=()=>new Promise(done=>resolve=done);ctx.getAccounts=async()=>{throw Error('Account listing failed');};
 p.controller.open('login');p.fill();const running=ctx.submitAuthModal();await ctx.submitAuthModal();p.controller.openServers();resolve();await running;
 assert.equal(events.filter(event=>event[0]==='accept').length,1);assert.match(f.messages.at(-1),/Logged in, but account setup/);assert.equal(f.state().panel,'closed');assert.equal(f.state().busy,false);
});

test('early accepted login waits for tools once, clears password and rejects expired setup ownership',async t=>{
 for(const expire of [false,true]){
  const {f,p,events}=legacyFixture();let release,captured,setups=0;
  ctx.window.CList.startup={ensureGroups:(_ids,current)=>new Promise(resolve=>{release=()=>resolve(current());})};
  ctx.authenticateAuthAttempt=async attempt=>{captured=attempt;events.push(['login']);};
  ctx.finishAuthSetup=async()=>{setups++;};
  p.controller.open('login');p.fill();const running=ctx.submitAuthModal();
  await new Promise(resolve=>setImmediate(resolve));await ctx.submitAuthModal();
  assert.equal(captured.input.password,'');assert.equal(setups,0);
  assert.equal(events.filter(event=>event[0]==='login').length,1);
  if(expire)ctx.window.CList.state.authEpoch++;
  release();await running;assert.equal(setups,expire?0:1);
  delete ctx.window.CList.startup;
 }
});

function stagedFixture(){
 const f=legacyFixture(),C=ctx.window.CList,cookies=new Map();
 C.keys={ACCESS_TOKEN:'token',USERNAME:'user',TOKEN_EXPIRES:'expires'};C.isLocalMode=()=>false;
 ctx.getSiteSpecificCookie=(_site,key)=>cookies.get(key)||null;ctx.sessionStorage={getItem:()=>null};
 return{...f,C,cookies};
}
test('stage preparation preserves one credential attempt and defers setup until accepted login',async()=>{
 const {p,C,events,cookies}=stagedFixture();const stages=[];
 C.startup={ensureAuthReady:async(stage,current)=>{stages.push(stage);assert.equal(current(),true);if(stage==='setup')assert.equal(vm.runInContext('_authPanelSubmission.input.password',ctx),'');return true;}};
 ctx.authenticateAuthAttempt=async()=>{events.push(['login']);cookies.set('token','accepted');};ctx.finishAuthSetup=async()=>events.push(['setup']);
 p.controller.open('login');p.fill();await ctx.submitAuthModal();
 assert.deepEqual(stages,['credentials','setup']);assert.deepEqual(events.map(item=>item[0]),['login','identity','accept','setup']);delete C.startup;
});
test('source-session change during credential preparation prevents requests and releases pending form',async()=>{
 const {p,C,events,cookies,f}=stagedFixture();let release,preparations=0;
 C.startup={ensureAuthReady:(_stage,current)=>{preparations++;return new Promise(resolve=>{release=()=>resolve(current());});}};
 p.controller.open('login');p.fill();const pending=ctx.submitAuthModal();await ctx.submitAuthModal();
 assert.equal(preparations,1);cookies.set('token','other-session');release();await pending;
 assert.equal(events.length,0);assert.equal(f.state().busy,false);assert.match(f.state().error,/session changed/);delete C.startup;
});
test('logout during credential preparation clears secrets and prevents late authentication',async()=>{
 const {p,C,events}=stagedFixture();let release;
 C.startup={ensureAuthReady:(_stage,current)=>new Promise(resolve=>{release=()=>resolve(current());})};
 p.controller.open('login');p.fill();const pending=ctx.submitAuthModal();p.controller.cancelForLogout();C.state.authEpoch++;release();await pending;
 assert.equal(events.length,0);assert.equal(p.get('authPassword').value,'');assert.equal(p.root.style.display,'none');delete C.startup;
});
test('preparation errors do not replay credentials; post-login loading failure keeps accepted session',async()=>{
 const {p,C,events,cookies,f}=stagedFixture();let fail=true,setups=0;
 C.startup={ensureAuthReady:async stage=>{if(stage==='setup')throw Error('setup offline');if(fail)throw Error('credential code offline');return true;}};
 ctx.authenticateAuthAttempt=async()=>{events.push(['login']);cookies.set('token','accepted');};ctx.finishAuthSetup=async()=>{setups++;};
 p.controller.open('login');p.fill();await ctx.submitAuthModal();assert.match(f.state().error,/credential code offline/);assert.equal(events.length,0);
 fail=false;await ctx.submitAuthModal();assert.equal(events.filter(item=>item[0]==='login').length,1);assert.equal(setups,0);assert.equal(cookies.get('token'),'accepted');assert.match(f.messages.at(-1),/Logged in, but account setup/);delete C.startup;
});
test('accepted-session replacement during setup preparation cannot seed or overwrite the newer session',async()=>{
 const {p,C,cookies,f}=stagedFixture();let release,setups=0;
 C.startup={ensureAuthReady:(stage,current)=>stage==='credentials'?Promise.resolve(current()):new Promise(resolve=>{release=()=>resolve(current());})};
 ctx.authenticateAuthAttempt=async()=>{cookies.set('token','accepted');cookies.set('user','alice');};ctx.finishAuthSetup=async()=>{setups++;};
 p.controller.open('login');p.fill();const pending=ctx.submitAuthModal();await new Promise(resolve=>setImmediate(resolve));
 cookies.set('token','newer-session');release();await pending;
 assert.equal(setups,0);assert.equal(cookies.get('token'),'newer-session');assert.match(f.messages.at(-1),/session changed/);delete C.startup;
});

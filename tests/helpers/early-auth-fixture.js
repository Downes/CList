// Real early form/controller and submit bridge. Session reads and all credential
// operations are mocked. No storage, login or network writes.
function earlyAuthFixture() {
    const f=authPanelFixture(), p=f.open(), C=window.CList;
    const cookies=new Map(), events=[];
    C.keys={ACCESS_TOKEN:'token',USERNAME:'user',TOKEN_EXPIRES:'expires'};
    C.isLocalMode=()=>false;
    for(const id of ['loginButton','registerButton','startup-tools-status']){
        const button=document.createElement('button');button.id=id;button.disabled=true;button.style.display='none';p.root.appendChild(button);
    }
    getSiteSpecificCookie=(_site,key)=>cookies.get(key)||null;
    authenticateAuthAttempt=async attempt=>{events.push('credentials');cookies.set('token','accepted');};
    updateIdentityDiv=()=>events.push('identity');acceptLogin=()=>events.push('accept');
    finishAuthSetup=async()=>events.push('setup');
    C.startup={ensureAuthReady:async(_stage,current)=>current()};
    delete C.ui.authShellGuestReady;
    installEarlyAuthShell();
    const close=()=>{p.controller.cancelForLogout();fixtureDetach(p.root);delete C.ui.authShell;delete C.ui.authShellGuestReady;delete C.startup;};
    return {...f,p,C,cookies,events,close};
}
const earlyAuthCases=[
 ['form, validation and server picker work before the runtime is ready',async check=>{
    const f=earlyAuthFixture();try{
        check(!f.p.get('loginButton').disabled&&!f.p.get('registerButton').disabled,'guest buttons enabled');
        f.p.controller.open('register');f.p.fill('alice','short');
        check(f.p.controller.begin()===null&&f.state().error.includes('8 characters'),'registration validation works without credentials');
        f.p.controller.openServers();check(f.state().panel==='server','server picker opens');
        f.p.controller.closeServers();check(f.state().panel==='main','picker cancels');
        f.p.fill();f.C.ui.authShell.runtimeReady();
        check(f.p.get('authUsername').value===' Alice '&&f.p.get('authPassword').value==='strong-password','runtime handoff keeps typed fields');
        check(f.events.length===0,'no credential request just to display the form');
    }finally{f.close();}
 }],
 ['an early submit waits once and proceeds after core handoff',async check=>{
    const f=earlyAuthFixture();try{
        f.p.controller.open('login');f.p.fill();const pending=submitAuthModal();await Promise.resolve();
        check(f.state().busy&&f.events.length===0,'form locked while credential runtime waits');
        await submitAuthModal();check(f.events.length===0,'second submit cannot bypass pending lock');
        check(!JSON.stringify(f.C.state).includes('strong-password'),'password stays out of public state');
        f.C.ui.authShell.runtimeReady();await pending;
        check(f.events.join(',')==='credentials,identity,accept,setup','one ordered credential and setup flow');
        check(!f.state().busy&&f.p.get('authPassword').value==='','accepted submission clears secrets');
    }finally{f.close();}
 }],
 ['source replacement before core handoff blocks credentials',async check=>{
    const f=earlyAuthFixture();try{
        f.p.controller.open('login');f.p.fill();const pending=submitAuthModal();
        f.cookies.set('token','newer-session');f.C.ui.authShell.runtimeReady();await pending;
        check(f.events.length===0,'changed session cannot authenticate');
        check(f.cookies.get('token')==='newer-session','new session preserved');
        check(!f.state().busy&&f.state().error.includes('session changed'),'visible error and explicit retry');
    }finally{f.close();}
 }],
 ['logout while waiting expires the early submission',async check=>{
    const f=earlyAuthFixture();try{
        f.p.controller.open('login');f.p.fill();const pending=submitAuthModal();
        f.p.controller.cancelForLogout();f.C.state.authEpoch++;f.C.ui.authShell.runtimeReady();await pending;
        check(f.events.length===0,'logout suppresses pending credentials');
        check(f.p.get('authPassword').value===''&&!f.state().busy,'logout clears fields and lock');
    }finally{f.close();}
 }]
];

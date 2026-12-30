// Form/picker and captured submission controller. Credential processing stays demand-loaded.
let _authPanelController=null, _authPanelSequence=0, _authPanelSubmission=null;
function createAuthPanel(root, deps) {
    const id=++_authPanelSequence, view=window.CList.ui.authPanel(root);
    const allowed=view.servers();
    let viewRevision=0;
    /** @type {CListAuthPanelState} */
    let state=authPanelState(deps.server());
    const current=()=>root.isConnected&&deps.root()===root;
    const render=()=>{
        if(!current())return;
        window.CList.state.authPanel={...state};
        const generation=state.generation, revision=++viewRevision;
        view.render(state,authServerLabel(state.serverUrl,deps.localUrl),value=>{
            if(!current()||generation!==state.generation||revision!==viewRevision||state.panel!=='server'||_authPanelSubmission)return;
            if(allowed.includes(value)){state.draftServer=value;state.error=null;render();}
        },()=>{if(current()&&generation===state.generation&&revision===viewRevision&&!state.busy)return submitAuthModal(true);});
    };
    const unlocked=()=>{if(!_authPanelSubmission)return true;deps.status('Please wait for the current login or registration to finish.');return false;};
    const owns=attempt=>current()&&_authPanelSubmission===attempt&&attempt.owner===id&&attempt.generation===state.generation&&attempt.epoch===(window.CList.state.authEpoch||0)&&deps.server()===attempt.serverUrl;
    const controller={root,owns,
        cancelForLogout(){
            if(_authPanelSubmission?.owner===id){_authPanelSubmission.input.password='';_authPanelSubmission=null;}
            state={...state,generation:state.generation+1,panel:'closed',busy:false,error:null};view.clearSecrets();render();
        },
        ownsSetup:attempt=>current()&&attempt.owner===id&&attempt.generation===state.generation&&attempt.epoch===(window.CList.state.authEpoch||0)&&deps.server()===attempt.serverUrl&&attempt.authenticated,
        open(mode){
            if(!current()||!unlocked())return;
            if(!['login','register'].includes(mode))return;
            deps.beforeOpen();state={...authPanelState(deps.server()),generation:state.generation+1,mode,panel:'main'};view.reset();render();view.focus();
        },
        close(){if(!current()||!unlocked())return;state={...state,generation:state.generation+1,panel:'closed',error:null};view.clearSecrets();render();},
        openServers(){
            if(!current()||state.panel!=='main'||!unlocked())return;
            state={...state,panel:'server',draftServer:allowed.includes(deps.server())?deps.server():allowed[0]||null,error:null};render();
        },
        closeServers(){if(!current()||state.panel!=='server'||!unlocked())return;state={...state,panel:'main',draftServer:null,error:null};render();},
        selectServer(){
            if(!current()||state.panel!=='server'||!unlocked())return;
            try{
                const result=applyAuthServerSelection(state.draftServer,deps.server(),allowed,deps);
                state={...state,serverUrl:deps.server(),panel:'main',draftServer:null,error:result.warning};render();
            }catch(error){console.error('Account server selection failed:',error);state.error=error.message;render();}
        },
        toggle(inputId,icon){if(current()&&state.panel==='main'&&!state.busy)view.toggle(inputId,icon);},
        begin(retryRegistration = false){
            if(!current()||state.panel!=='main'||_authPanelSubmission)return null;
            if(retryRegistration&&!['uncertain','rejected'].includes(state.registration))return null;
            if(deps.server()!==state.serverUrl){state.error='The account server changed. Reopen Login or Register.';render();return null;}
            try{
                const input=validateAuthInput(view.input(),state.mode);
                window.CList.state.authEpoch=(window.CList.state.authEpoch||0)+1;
                const attempt=_authPanelSubmission={owner:id,generation:state.generation,epoch:window.CList.state.authEpoch||0,serverUrl:state.serverUrl,input,authenticated:false};
                state.busy=true;state.error=null;render();return attempt;
            }catch(error){state.error=error.message;render();return null;}
        },
        registration(attempt,status){if(owns(attempt)){state.registration=status;render();}},
        authenticated(attempt){if(!owns(attempt))return;attempt.authenticated=true;state.panel='closed';view.clearSecrets();render();},
        failed(attempt,error){
            if(!owns(attempt))return;
            if(attempt.authenticated)deps.status('Logged in, but account setup could not finish: '+error.message);
            else{state.error=state.registration==='created'?'Account created; login or session saving could not finish: '+error.message:(state.mode==='register'?'Registration':'Login')+' failed: '+error.message;render();}
        },
        settled(attempt){
            attempt.input.password='';if(_authPanelSubmission!==attempt)return;_authPanelSubmission=null;
            if(current()&&attempt.generation===state.generation&&attempt.epoch===(window.CList.state.authEpoch||0)){state.busy=false;render();}
        }
    };
    return controller;
}
function authPanelController(){
    const root=document.getElementById('authModal');
    if(!_authPanelController||_authPanelController.root!==root)_authPanelController=createAuthPanel(root,{
        root:()=>document.getElementById('authModal'),server:()=>window.CList.config.flaskSiteUrl,localUrl:window.CList.LOCAL_KVSTORE_URL,
        persist:url=>{localStorage.setItem(window.CList.keys.KVSTORE_URL,url);sessionStorage.setItem(window.CList.keys.KVSTORE_URL,url);},select:url=>{window.CList.config.flaskSiteUrl=url;},
        changed(){if(window.CList.state.publishing)window.CList.state.publishing.selectedAccountKeys=[];if(typeof invalidateReader==='function')invalidateReader();},
        status:message=>{if(typeof showStatusMessage==='function')showStatusMessage(message);else{const host=document.getElementById('startup-tools-status');if(host)host.textContent=message;}},beforeOpen(){if(typeof endTour==='function')endTour();}
    });
    return _authPanelController;
}
function openAuthModal(mode){return authPanelController().open(mode);}
function closeAuthModal(){return authPanelController().close();}
function openChangeServerPanel(){return authPanelController().openServers();}
function closeChangeServerPanel(){return authPanelController().closeServers();}
function selectAccountServer(){return authPanelController().selectServer();}
function toggleAuthPassword(inputId,icon){return authPanelController().toggle(inputId,icon);}

function cancelAuthForLogout(){_authPanelController?.cancelForLogout();}

        // Show the auth modal in login or register mode.
        function redirectToKVLogin()    { openAuthModal('login'); }
        function redirectToKVRegister() { openAuthModal('register'); }

        async function submitAuthModal(retryRegistration = false) {
            const panel = authPanelController(), attempt = panel.begin(retryRegistration);
            if (!attempt) return;
            try {
                const shell=window.CList.ui.authShell;
                if(shell && !await shell.prepare(()=>panel.owns(attempt)))return;
                const startup=window.CList.startup;
                const prepare=async(stage,owns)=>{
                    const C=window.CList,keys=C.keys,adapter=C._localKvStore;
                    const deps={keys,server:()=>C.config.flaskSiteUrl,local:()=>!!C.isLocalMode?.(),epoch:()=>C.state.authEpoch||0,
                        cookie:(...args)=>getSiteSpecificCookie(...args),get:key=>sessionStorage.getItem(key)};
                    const source=JSON.stringify(sessionSnapshot(deps));
                    const current=()=>owns()&&window.CList===C&&C.startup===startup&&C.keys===keys&&C._localKvStore===adapter&&JSON.stringify(sessionSnapshot(deps))===source;
                    if(!await startup.ensureAuthReady(stage,current)||!current()){
                        if(owns())throw new Error('The account session changed while preparing '+(stage==='credentials'?'Login or Register':'account setup')+'. Please reopen the account controls.');
                        return false;
                    }
                    return true;
                };
                if(startup?.ensureAuthReady&&!await prepare('credentials',()=>panel.owns(attempt)))return;
                await authenticateAuthAttempt(attempt, panel, retryRegistration);
                if (!panel.owns(attempt)) return;
                panel.authenticated(attempt);
                updateIdentityDiv();
                acceptLogin();
                // Early guest auth may finish while the normal runtime is loading.
                // Keep accepted credentials; defer setup effects, never authenticate twice.
                attempt.input.password = '';
                if(startup?.ensureAuthReady){
                    if(!await prepare('setup',()=>panel.ownsSetup(attempt)))return;
                }else if (startup?.ensureGroups) {
                    if (!await startup.ensureGroups([], () => panel.ownsSetup(attempt))) return;
                    if (!panel.ownsSetup(attempt)) return;
                }
                await finishAuthSetup(attempt, panel);
            } catch (e) {
                console.error('Authentication flow failed:', e);
                panel.failed(attempt, e);
            } finally {
                panel.settled(attempt);
            }
        }

// Only the main entry opts in. The form is usable before broad core scripts run.
// This private promise releases after session DOM binding/restoration has started.
function installEarlyAuthShell() {
    const C=window.CList, keys=C.keys;
    let resolveRuntime, ready=false;
    const runtime=new Promise(resolve=>{resolveRuntime=resolve;});
    const snapshot=()=>sessionSnapshot({keys,server:()=>C.config.flaskSiteUrl,
        local:()=>C.isLocalMode(),epoch:()=>C.state.authEpoch||0,
        cookie:(...args)=>getSiteSpecificCookie(...args),get:key=>sessionStorage.getItem(key)});
    C.ui.authShell=Object.freeze({
        runtimeReady(){if(!ready){ready=true;resolveRuntime();}},
        async prepare(owns){
            const source=JSON.stringify(snapshot());
            let timer;
            try{await Promise.race([runtime,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Account tools are still loading. Please retry Login or Register, or reload if loading has stopped.')),60000);})]);}
            finally{clearTimeout(timer);}
            if(!owns())return false;
            if(window.CList!==C||C.keys!==keys||JSON.stringify(snapshot())!==source)
                throw new Error('The account session changed while preparing Login or Register. Please reopen the account controls.');
            return true;
        }
    });
    // A local hint only: full session restoration still verifies the key/accounts.
    if(!sessionSnapshotValid(snapshot(),Date.now())){
        for(const id of ['loginButton','registerButton']){
            const button=document.getElementById(id);if(button){button.style.display='';button.disabled=false;}
        }
        C.ui.authShellGuestReady=true;
        window.performance?.mark?.('clist:guestAuthReady');
    }
}
if(document.currentScript?.hasAttribute('data-auth-shell')){
    try{installEarlyAuthShell();}
    catch(error){console.error('Early account form initialization failed:',error);const host=document.getElementById('startup-tools-status');if(host)host.textContent='Account controls could not initialize. Reload to try again.';}
}

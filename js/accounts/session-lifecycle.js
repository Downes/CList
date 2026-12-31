// Startup/storage-event restoration and logout share a captured request lifetime.
function createSessionLifecycle(deps,view) {
    let generation=0,loggingOut=false,lastCleared=null,startedAt=0,pendingRestore=null;
    let restoreChanged,changed=new Promise(resolve=>{restoreChanged=resolve;});
    const timings={};
    const summary=(phase,error=null,stage=null)=>{const elapsedMs=Math.max(0,deps.now()-startedAt);if(stage)timings[stage]=elapsedMs;window.CList.state.sessionLifecycle={generation,phase,error,stage,elapsedMs,timings:{...timings}};window.CList.ui.startupRecovery?.update(phase,stage);};
    const snapshotCurrent=snapshot=>{try{return JSON.stringify(sessionSnapshot(deps))===JSON.stringify(snapshot);}catch{return false;}};
    const runRestore=async({delay=0,navigate=false}={})=>{
        if(loggingOut)return;const request=++generation;let snapshot,validated=false,accountGuard=null;
        let discoveryNotified=false;
        const finishDiscovery=(accounts=null)=>{if(!discoveryNotified){
            discoveryNotified=true;let types=null;
            if(accounts){const parsed=accounts.map(deps.parse);if(parsed.every(data=>typeof data?.type==='string'&&data.type&&data.type!=='bad'))types=[...new Set(parsed.map(data=>data.type))];}
            deps.accountDiscoverySettled?.(types, deps.disabledTypes?.());
        }};
        try{
            snapshot=sessionSnapshot(deps);const current=()=>generation===request&&!loggingOut&&snapshotCurrent(snapshot);
            const assertCurrent=()=>{if(!current()||!sessionSnapshotValid(snapshot,deps.now()))throw new Error('Session restoration expired.');};
            const reader=deps.reader();startedAt=deps.now();for(const key of Object.keys(timings))delete timings[key];summary('restoring',null,'key');
            if(!sessionSnapshotValid(snapshot,deps.now())){
                finishDiscovery([]);view.guest();summary('guest');
                const message=deps.get(deps.keys.LOGOUT_MESSAGE);if(message){deps.remove(deps.keys.LOGOUT_MESSAGE);view.notice(message);}return;
            }
            if(delay)await deps.wait(delay);assertCurrent();
            const accounts=await readRestoredAccounts(snapshot,{...deps,current,assertCurrent,validated(){validated=true;view.authenticated();summary('restoring',null,window.CList.startup?.phase() !== 'ready' && window.CList.startup ? 'foundation' : 'accounts');},accountsStarting(){accountGuard=deps.captureReconciliation?.(current)||current;summary('restoring',null,'accounts');}});
            assertCurrent();finishDiscovery(accounts);
            if(deps.prepareAccountView){summary('restoring',null,'features');await deps.prepareAccountView();}
            assertCurrent();
            if(deps.reconcile){
                const installed=await deps.reconcile(async()=>accounts,values=>view.accounts(values),accountGuard||current,{prepareServices:window.CList.startup?.phase?.()==='ready'});
                assertCurrent();summary('ready',null,'complete');if(!installed)return;
            }else{view.accounts(accounts);summary('ready',null,'complete');}
            if(navigate&&deps.reader()===reader){await deps.navigate();assertCurrent();}
        }catch(error){
            if(generation!==request||(snapshot&&!snapshotCurrent(snapshot)))return;
            if(accountGuard&&!accountGuard()){summary('ready',null,'complete');return;}
            console.error('Session restoration failed:',error);if(!validated||!sessionSnapshotValid(snapshot,deps.now()))view.guest();summary('failed',error.message);
            view.failed(error.message,()=>{if(generation===request&&(!snapshot||snapshotCurrent(snapshot)))return restore();});
        }finally{finishDiscovery();}
    };
    const restore=options=>{
        pendingRestore=runRestore(options);restoreChanged();
        changed=new Promise(resolve=>{restoreChanged=resolve;});
        return pendingRestore;
    };
    const whenRestored=async()=>{
        while(pendingRestore){const captured=pendingRestore;await Promise.race([captured,changed]);if(captured===pendingRestore)return;}
    };
    // Logout first asks the issuer to revoke the session token (service-authentication.md
    // §10.4), waiting at most a few seconds, then clears this tab whatever the answer.
    const logout=async({preserveDrafts=false}={})=>{
        if(loggingOut||(lastCleared&&snapshotCurrent(lastCleared)))return;generation++;pendingRestore=null;restoreChanged();deps.accountDiscoverySettled?.();deps.invalidateAuth();let snapshot,cleared;
        try{
            snapshot=sessionSnapshot(deps);loggingOut=true;summary('logging-out');
            const revocation=deps.revoke&&!snapshot.local&&snapshot.token?await deps.revoke(snapshot):{confirmed:true};
            const serverNotice=revocation.confirmed?'':' The account server could not confirm the end of your session'+(revocation.reason?' ('+revocation.reason+')':'')+', so it may remain valid there until it expires.';
            if(!revocation.confirmed)console.error('Session revocation unconfirmed:',revocation.reason);
            const result=clearCapturedSession(snapshot,{...deps,preserveDrafts,serverNotice});cleared=lastCleared=sessionSnapshot(deps);view.guest();summary('logged-out');
            if(result.warnings.length){console.error('Logout cleanup incomplete:',result.warnings);view.notice(result.message);}
            deps.reload();
        }catch(error){
            console.error('Logout failed:',error);summary('failed',error.message);
            if(cleared)view.failed('Session cleared, but the page could not reload: '+error.message,()=>{if(snapshotCurrent(cleared))return deps.reload();});
            else view.failed('Logout could not finish: '+error.message,snapshot?()=>{if(snapshotCurrent(snapshot))return logout({preserveDrafts});}:null);
        }finally{loggingOut=false;}
    };
    return {restore,logout,whenRestored};
}
let _sessionLifecycle=null;
function sessionLifecycle(){
    if(!_sessionLifecycle)_sessionLifecycle=createSessionLifecycle({
        keys:window.CList.keys,server:()=>window.CList.config.flaskSiteUrl,local:()=>!!window.CList.isLocalMode(),epoch:()=>window.CList.state.authEpoch||0,
        cookie:(...args)=>getSiteSpecificCookie(...args),deleteCookie:(...args)=>deleteSiteSpecificCookie(...args),
        get:key=>sessionStorage.getItem(key),set:(key,value)=>sessionStorage.setItem(key,value),remove:key=>sessionStorage.removeItem(key),listKeys:()=>Object.keys(sessionStorage),
        captureReconciliation:current=>captureAccountReconciliation(current),
        reconcile:(...args)=>reconcileAccountRecords(...args),
        prepareAccounts:()=>window.CList.startup?.whenFoundationReady?.()||window.CList.startup?.whenFeaturesReady(),
        prepareAccountView:()=>window.CList.startup?.whenAccountViewReady?.()||window.CList.startup?.whenFeaturesReady(),
        disabledTypes:()=>typeof serviceTypeDisabledTypes === 'function' ? serviceTypeDisabledTypes() : null,
        accountDiscoverySettled:(types,disabled)=>window.CList.startup?.accountDiscoverySettled?.(types,disabled),
        getKey:site=>getEncKey(site),load:session=>loadAccountRecords(session),parse:account=>parseAccountValue(account),now:()=>Date.now(),wait:ms=>new Promise(resolve=>setTimeout(resolve,ms)),
        reader:()=>window.CList.state.reader?.requestId??0,navigate:()=>playRead(),reload:()=>window.location.reload(),
        revoke:snapshot=>window.CList.serviceTokens?window.CList.serviceTokens.revokeSessionToken(snapshot):Promise.resolve({confirmed:false,reason:'service authentication is not loaded'}),
        invalidateAuth(){window.CList.state.authEpoch=(window.CList.state.authEpoch||0)+1;window.CList.serviceTokens?.discardServiceTokens();if(typeof cancelAuthForLogout==='function')cancelAuthForLogout();}
    },window.CList.ui.sessionLifecycle);
    return _sessionLifecycle;
}
function KVlogout(){return sessionLifecycle().logout();}
function hasValidSession(){try{return sessionSnapshotValid(sessionSnapshot({server:()=>window.CList.config.flaskSiteUrl,local:()=>!!window.CList.isLocalMode(),epoch:()=>window.CList.state.authEpoch||0,keys:window.CList.keys,cookie:(...args)=>getSiteSpecificCookie(...args),get:key=>sessionStorage.getItem(key)}),Date.now());}catch{return false;}}
function isTokenExpired(token){return !token||!sessionExpiryValid(getSiteSpecificCookie(window.CList.config.flaskSiteUrl,window.CList.keys.TOKEN_EXPIRES),Date.now());}
// Auth is tab-scoped. A different tab's login/logout must not restore or
// navigate this tab. Explicit login and startup own session restoration.

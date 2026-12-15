// Staged core delivery reuses the feature planner/loader and classic transport.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
// Two frames in active views; a bounded timer avoids an off-screen frame stall.
// This offers a paint opportunity, not proof that pixels were painted.
function waitForCorePaintOpportunity(deps) {
    return new Promise(resolve => {
        let done = false, first = null, second = null;
        const finish = reason => {
            if (done) return;
            done = true; deps.clearTimer(timer);
            if (first !== null) deps.cancelFrame?.(first);
            if (second !== null) deps.cancelFrame?.(second);
            deps.mark?.(reason); resolve();
        };
        const timer = deps.setTimer(() => finish('Fallback'), deps.requestFrame ? 100 : 0);
        if (deps.requestFrame) first = deps.requestFrame(() => {
            if (!done) second = deps.requestFrame(() => finish('Frames'));
        });
    });
}
function createCoreBootstrap(deps) {
    let loader=null,running=null,complete=false,unsafe=false,paintOffered=false;
    async function start(){
        if(complete)return true;if(running)return running;if(unsafe)return false;
        running=(async()=>{
            try{
                deps.view.loading();
                deps.mark('corePaintGateStart');
                await deps.paint();paintOffered=true;
                deps.mark('corePaintGateReady');
                loader ||= createFeatureLoader([{id:'core',scripts:deps.scripts(),requires:[]}],{loadScript:deps.loadScript,preloadScript:deps.preloadScript});
                deps.mark('coreDownloadStart');
                await loader.loadGroups(['core']);
                deps.mark('coreDownloadReady');
                // Installing the full startup controller cannot safely be replayed.
                try{deps.complete();}catch(error){error.reloadRequired=true;throw error;}
                complete=true;return true;
            }catch(error){
                unsafe=!!error.reloadRequired;console.error('Core loading failed:',error);
                deps.view.failure(error,unsafe?null:start);return false;
            }finally{running=null;}
        })();
        return running;
    }
    return Object.freeze({start,hasPaintOpportunity:()=>paintOffered});
}
function installCoreBootstrap(){
    const C=window.CList,view=createCoreLoadingView(document.getElementById('startup-tools-status'));
    const bootstrap=createCoreBootstrap({
        view,
        scripts(){
            const value=JSON.parse(document.getElementById('app-core-scripts').textContent);
            if(!Array.isArray(value)||!value.length)throw new Error('The core script manifest is invalid. Reload to try again.');
            return value;
        },
        loadScript:loadStartupScript,
        // The shared adapter appears when the first core script registers it.
        preloadScript:url=>typeof preloadStartupScript === 'function' ? preloadStartupScript(url) : null,
        paint:()=>waitForCorePaintOpportunity({
            requestFrame:typeof requestAnimationFrame==='function' ? callback=>requestAnimationFrame(callback) : null,
            cancelFrame:id=>window.cancelAnimationFrame?.(id),
            setTimer:(callback,delay)=>setTimeout(callback,delay),clearTimer:id=>clearTimeout(id),
            mark:reason=>window.performance?.mark?.('clist:corePaintGate'+reason)
        }),
        mark:name=>window.performance?.mark?.('clist:'+name),
        complete(){
            if(!C.startup)throw new Error('Application startup could not initialize. Reload to try again.');
            C.startup.start().catch(error=>{console.error('Application startup failed:',error);view.failure(error,null);});
        }
    });
    C.ui.coreBootstrap=bootstrap;
    void bootstrap.start();
}
if(document.currentScript?.hasAttribute('data-core-shell')){
    try{installCoreBootstrap();}
    catch(error){
        console.error('Core loading could not initialize:',error);
        const host=document.getElementById('startup-tools-status');
        if(typeof createCoreLoadingView==='function')createCoreLoadingView(host).failure(error,null);
        else if(host)host.textContent='Application tools could not initialize. Reload to try again.';
    }
}

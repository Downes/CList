/// <reference path="./clist-types.js" />
// Serialized script effects with foreground priority at script boundaries.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
/** @param {CListFeatureGroup[]|string[]} groups @param {Object} deps @returns {CListFeatureLoader} */
function createFeatureLoader(groups, deps) {
    const plan=createFeaturePlan(groups),loaded=new Set(),pending=new Map(),tasks=[];
    const hints=new Map();
    const releaseHint=url=>{const release=hints.get(url);hints.delete(url);release?.();};
    const lookAhead=task=>{
        if(!deps.preloadScript)return;
        const remaining=task.selection.scripts.filter(url=>!loaded.has(url));
        const keep=new Set(remaining.slice(0,3));
        for(const url of hints.keys())if(!keep.has(url))releaseHint(url);
        for(const url of remaining.slice(1,3)){
            if(hints.has(url))continue;
            const release=deps.preloadScript(url, { priority: task.background ? 'low' : 'high' });if(release)hints.set(url,release);
        }
    };
    let running=false,unsafe=null,wakeForeground=null;
    const finish=(task,error=null)=>{
        const index=tasks.indexOf(task);if(index<0)return;
        tasks.splice(index,1);pending.delete(task.key);
        if(error)task.reject(error);else task.resolve(true);
    };
    const accepted=()=>{for(const task of [...tasks])if(task.selection.scripts.every(url=>loaded.has(url)))finish(task);};
    const next=()=>tasks.find(task=>!task.background)||tasks[0];
    async function pump(){
        if(running)return;running=true;
        try{
            while(tasks.length){
                let task=next(),url=null;
                try{
                    if(task.background&&deps.backgroundYield){
                        const foreground=new Promise(resolve=>{wakeForeground=resolve;});
                        try{await Promise.race([Promise.resolve().then(()=>deps.backgroundYield()),foreground]);}
                        finally{wakeForeground=null;}
                        task=next();if(!task)continue;
                    }
                    url=task.selection.scripts.find(value=>!loaded.has(value));
                    if(!url){finish(task);continue;}
                    lookAhead(task);
                    await deps.loadScript(url);loaded.add(url);releaseHint(url);
                    await deps.onLoaded?.(url,loaded.size);
                    accepted();
                }catch(error){
                    for(const value of task.selection.scripts)releaseHint(value);
                    if(error.reloadRequired)unsafe=error;
                    for(const candidate of [...tasks]){
                        if(unsafe||candidate===task||(url&&candidate.selection.scripts.includes(url)))finish(candidate,error);
                    }
                }
            }
        }finally{running=false;}
    }
    const loadGroups=(ids,{background=false}={})=>{
        let selection;
        try{selection=plan.resolve(ids);}catch(error){return Promise.reject(error);}
        if(unsafe)return Promise.reject(unsafe);
        if(selection.scripts.every(url=>loaded.has(url)))return Promise.resolve(true);
        const key=JSON.stringify(selection.ids),existing=pending.get(key);
        if(existing){if(!background){existing.background=false;wakeForeground?.();}return existing.promise;}
        const task={key,selection,background};
        task.promise=new Promise((resolve,reject)=>{task.resolve=resolve;task.reject=reject;});
        tasks.push(task);pending.set(key,task);
        if(!background)wakeForeground?.();
        Promise.resolve().then(pump).catch(error=>{for(const candidate of [...tasks])finish(candidate,error);});
        return task.promise;
    };
    const loadAccountTypes = (types, disabledTypes = [], options = {}) => {
        try { return loadGroups(plan.forAccountTypes(types, disabledTypes, options).ids, options); }
        catch (error) { return Promise.reject(error); }
    };
    return Object.freeze({loadGroups, loadAccountTypes, loadAll: () => loadGroups(plan.ids),
        loadFoundation: (options = {}) => loadGroups(plan.foundation.ids, options), foundationCount: plan.foundation.scripts.length,
        total: plan.scripts.length, loadedCount: () => loaded.size});
}

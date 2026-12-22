// Real production graph/loader and deferred module definitions. Captured entry
// coordination uses controlled preparation/mounts; no identity or server writes.
window.CList = {state:{}, ui:{}, schemas:{}, config:{flaskSiteUrl:'https://store.invalid'},
    defaults:{SERVER_STATUS:'https://status.invalid'}, keys:{}, storage:{mode:'remote'}, isLocalMode:()=>false};
function getSiteSpecificCookie(url,key){return key==='username'?'alice':'synthetic-session';}
async function derivePublicKeyJwkAndDidKey(){return {didKey:'did:key:fixture'};}
async function decryptWithKey(key,value){return value;}
async function managementDemandFlush(){for(let i=0;i<8;i++)await Promise.resolve();}
async function runManagementDemandChecks(check){
    const groups=managementDemandGroups,plan=createFeaturePlan(groups),C=window.CList;
    const ids=['identity','migration','admin-settings'];
    const optional=groups.filter(group=>ids.includes(group.id)),files=new Set(optional.flatMap(group=>group.scripts));
    check(optional.length===3&&optional.every(group=>group.onDemand),'all three management groups demand-only');
    check(optional.reduce((sum,group)=>sum+group.scripts.length,0)===32,'32 management scripts deferred');
    check(plan.scripts.length===406&&plan.foundation.scripts.length===8,'total and foundation retained');
    check(plan.forAccountTypes([]).scripts.length===165&&plan.forAccountTypes(null).scripts.length===256,'common and all-account selections reduced');
    check(groups.filter(group=>group.onDemand).length===28&&groups.filter(group=>group.onDemand).reduce((sum,group)=>sum+group.scripts.length,0)===150,'28 groups and 150 demand scripts');
    for(const types of [[],null,['Mastodon'],['Collab','Calendar']]){
        check(!plan.forAccountTypes(types).scripts.some(url=>files.has(url)),'normal account profile omits management implementations');
    }
    for(const id of ['following','chat'])check(!plan.resolve([id]).scripts.some(url=>files.has(url)),id+' does not pull in identity management');
    check(plan.resolve(['migration']).ids.includes('identity'),'migration retains identity operation coordination');
    const delivered=[],loader=createFeatureLoader(groups,{loadScript:async url=>{
        delivered.push(url);if(files.has(url))await deliverManagementDemandScript(url);
    }});
    await loader.loadAccountTypes(null);
    check(!delivered.some(url=>files.has(url)),'actual common delivery omits all management files');
    check(typeof createManagementEntry==='function'&&typeof kvstoreDidPanel==='function','common guarded entry available without implementation');
    for(const id of ['identity','migration','admin-settings']){
        const before=delivered.length;
        await loader.loadGroups([id]);
        check(delivered.length===before+groups.find(group=>group.id===id).scripts.length,id+' evaluates its real deferred module definitions once');
    }
    check(typeof createDidIdentityRead==='function'&&typeof createDidFirstGenerator==='function'&&typeof createDidKeyRotator==='function'&&typeof createDidRemover==='function','identity read and mutation implementations registered');
    check(typeof createMigrationPreparation==='function'&&typeof createMigrationExecution==='function','migration preview and execution registered');
    check(typeof createAdminSettings==='function'&&typeof createAdminSettingsPicker==='function','administration implementation registered');
    const count=delivered.length;await loader.loadGroups(ids);
    check(delivered.length===count&&new Set(delivered).size===delivered.length,'shared loader never re-evaluates delivered scripts');
    check(didIdentityMutationBusy({})===false,'late mutation coordination registered without starting writes');

    let session=0,finish,preparations=0,mounts=0;
    const messages=[],errors=[],root=document.createElement('div');document.body.appendChild(root);
    const entry=createManagementEntry({
        capture:node=>{const captured=session;return()=>session===captured&&node.isConnected;},
        prepare:async(group,current)=>{preparations++;await new Promise(resolve=>{finish=resolve;});if(!current())return false;await loader.loadGroups([group]);return current();},
        mount:()=>{mounts++;return true;},feedback:(node,message,retry)=>messages.push({node,message,retry}),log:error=>errors.push(error)
    });
    const first=entry.open('identity',root),duplicate=entry.open('identity',root);
    check(first===duplicate,'same waiting panel coalesces repeated opening');
    await managementDemandFlush();check(preparations===1&&mounts===0,'no mount before preparation completes');
    finish(true);check(await first===true&&mounts===1,'first owned opening mounts exactly once');
    check(await entry.open('identity',root)===true&&preparations===1&&mounts===1,'already mounted panel is not initialized twice');
    const staleRoot=document.createElement('div');document.body.appendChild(staleRoot);
    const stale=entry.open('identity',staleRoot);await managementDemandFlush();session++;finish(true);
    check(await stale===false&&mounts===1,'changed session expires pending opening');
    const detachedRoot=document.createElement('div');document.body.appendChild(detachedRoot);
    const detached=entry.open('admin-settings',detachedRoot);await managementDemandFlush();detachedRoot.remove();finish(true);
    check(await detached===false&&mounts===1,'closed panel cannot be reopened by delayed preparation');
    check(errors.length===0,'stale preparation does not report an unrelated failure');

    const retryRoot=document.createElement('div');document.body.appendChild(retryRoot);
    let attempts=0,retryMounts=0,retryAction=null;
    const retryEntry=createManagementEntry({capture:node=>()=>node.isConnected,
        prepare:async()=>{if(++attempts===1)throw Error('Synthetic unavailable code');return true;},
        mount:()=>{retryMounts++;return true;},
        feedback:(node,message,retry)=>{if(retry)retryAction=retry;},log:error=>errors.push(error)
    });
    check(await retryEntry.open('migration',retryRoot)===false&&retryMounts===0&&attempts===1,'failed code preparation cannot start migration');
    check(typeof retryAction==='function'&&errors.length===1,'owned loading failure offers explicit retry');
    check(await retryAction()===true&&attempts===2&&retryMounts===1,'explicit retry prepares and mounts once');
    check(Object.keys(C.state).length===0,'entry captures do not expose credentials or plans in public state');
    root.remove();staleRoot.remove();retryRoot.remove();

    // Actual common entry, identity panel/read controllers and separate migration
    // controls. Only HTTP/storage/crypto source values are synthetic.
    const savedFetch=globalThis.fetch;let reads=0,writes=0,local=false;
    const prepared=[];
    C.state.username='alice';C.keys={ACCESS_TOKEN:'access_token',USERNAME:'username',DID_IDENTITY_KEY:'_did_identity_key'};
    C.storage.kv={get:async()=>null,list:async()=>[],put:async()=>{writes++;throw Error('Unexpected write');},remove:async()=>{writes++;throw Error('Unexpected delete');}};
    C.isLocalMode=()=>local;
    getEncKey=async()=> 'synthetic-encryption-key';
    globalThis.fetch=async()=>{reads++;return{ok:true,json:async()=>({id:'did:web:store.invalid:users:alice',alsoKnownAs:[]})};};
    C.ui.managementLoading=(node,text)=>{node.textContent='';if(text){const message=document.createElement('p');message.textContent=text;node.appendChild(message);}};
    C.startup={ensureGroups:async(selected,current)=>{prepared.push(...selected);if(!current())return false;await loader.loadGroups(selected);return current();}};
    let hosted,localPanel,admin;
    try{
        hosted=kvstoreDidPanel();document.body.appendChild(hosted);
        check(await openManagementTools('identity',hosted)===true,'actual common Identity entry mounts registered panel');
        for(let i=0;i<30;i++)await Promise.resolve();
        check(hosted.querySelector('#did-status').textContent.includes('did:web:store.invalid:users:alice'),'actual hosted Identity read renders returned identity');
        check(prepared.join()==='identity'&&!hosted.querySelector('#migrate-new-url'),'opening Identity does not initialize migration');
        await hosted.querySelector('#migrate-open-btn').onclick();
        check(prepared.join()==='identity,migration'&&!!hosted.querySelector('#migrate-new-url'),'migration explicit opening mounts real controls separately');
        check(C.state.migrationPreparation.phase==='idle'&&typeof hosted.querySelector('#migrate-prepare-btn').onclick==='function','migration starts idle with preview bound, not dispatched');
        check(writes===0&&reads===1,'opening management/migration performs no mutation or destination request');
        hosted.remove();local=true;C.storage.mode='local';
        localPanel=kvstoreDidPanel();document.body.appendChild(localPanel);
        await openManagementTools('identity',localPanel);for(let i=0;i<30;i++)await Promise.resolve();
        check(localPanel.querySelector('#did-status').textContent.includes('No identity key yet'),'actual local Identity panel works without a server identity');
        check(reads===1&&!localPanel.querySelector('#migrate-new-url'),'local Identity does not fetch hosted identity or initialize migration');
        admin=document.createElement('div');document.body.appendChild(admin);
        check(await openManagementTools('admin-settings',admin)===true&&admin.textContent.includes('App Settings'),'actual administration picker mounts on explicit opening');
        check(reads===1&&writes===0,'administration picker alone sends no settings request or write');
        // Desktop opens the sectioned Admin modal; only the Server section reads (summary + history), never settings.
        local=false;C.storage.mode='remote';
        admin.remove();admin=document.createElement('div');document.body.appendChild(admin);admin._managementDesktop=true;
        let modalOptions=null;globalThis.showModal=(node,options)=>{modalOptions=options;};
        check(await openManagementTools('admin-settings',admin)===true&&modalOptions?.title==='Admin'&&modalOptions.sections[0].label==='Server',
            'desktop administration opens the Admin modal with Server first');
        for(let i=0;i<30;i++)await Promise.resolve();
        check(reads===3&&writes===0,'desktop Admin reads only server status until an app section is chosen');
    }finally{globalThis.fetch=savedFetch;hosted?.remove();localPanel?.remove();admin?.remove();}
}

// Explicit transport and normalization. No controls, navigation or global session reads.
/** @returns {CListAdminSettingsData} */
function normalizeAdminSettings(schema,values) {
    if(!Array.isArray(schema)||!values||typeof values!=='object'||Array.isArray(values))throw new Error('Invalid settings response.');
    const keys=new Set();
    const fields=schema.map(field=>{
        if(!field||typeof field.key!=='string'||!field.key||keys.has(field.key)||typeof field.label!=='string')throw new Error('Invalid settings schema.');
        keys.add(field.key);return {key:field.key,label:field.label,type:typeof field.type==='string'?field.type:'text',sensitive:!!field.sensitive,help:typeof field.help==='string'?field.help:''};
    });
    const normalized=Object.fromEntries(fields.map(field=>{
        const value=Object.prototype.hasOwnProperty.call(values,field.key)?values[field.key]:undefined;
        if(value!==undefined&&value!==null&&!['string','number','boolean'].includes(typeof value))throw new Error('Invalid settings value.');
        return [field.key,value==null?(field.type==='boolean'?'true':''):String(value)];
    }));
    return {schema:fields,values:normalized};
}
function adminSettingsHeaders(app,session) {
    if(session.local||!session.token)throw new Error('Administrative settings require a hosted account.');
    let url;try{url=new URL(app.baseUrl);}catch{throw new Error('Invalid settings server URL.');}
    if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash)throw new Error('Invalid settings server URL.');
    if(app.requiredKvstoreOrigin){
        let store;try{store=new URL(session.storeUrl);}catch{throw new Error('Invalid issuing KVStore URL.');}
        if(url.protocol!=='https:'||store.origin!==app.requiredKvstoreOrigin)throw new Error('This service requires an administrator session from '+app.requiredKvstoreOrigin+'.');
    }
    return {Authorization:'Bearer '+session.token,...(app.requiresKvstoreUrlHeader?{'X-Kvstore-Url':session.storeUrl}:{})};
}
/** @param {CListAdminApp} app @param {CListAdminSession} session @param {Object} deps @returns {Promise<CListAdminSettingsData>} */
async function readAdminSettings(app,session,deps) {
    deps.assertCurrent();const headers=adminSettingsHeaders(app,session);
    const response=await deps.fetch(app.baseUrl.replace(/\/$/,'')+'/admin/settings',{headers,cache:'no-store',...(app.requiredKvstoreOrigin?{redirect:'error'}:{})});deps.assertCurrent();
    if(!response.ok)throw new Error('Could not load settings (HTTP '+response.status+').');
    const body=await response.json();deps.assertCurrent();return normalizeAdminSettings(body.schema,body.values);
}
/** @param {CListAdminApp} app @param {CListAdminSession} session @param {CListAdminWrite} operation @param {Object} deps @returns {Promise<CListAdminSettingsData>} */
async function writeAdminSettings(app,session,operation,deps) {
    deps.assertCurrent();const headers=adminSettingsHeaders(app,session);operation.pending=true;
    let response;
    try{response=await deps.fetch(app.baseUrl.replace(/\/$/,'')+'/admin/settings',{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(operation.payload),...(app.requiredKvstoreOrigin?{redirect:'error'}:{})});}
    catch{operation.uncertain=true;throw new Error('Save could not be confirmed. Check current settings before saving again.');}
    if(!response.ok){operation.uncertain=response.status>=500;operation.rejected=!operation.uncertain;throw new Error('Save returned HTTP '+response.status+'.');}
    operation.accepted=true; // Retain HTTP acceptance before reading a body or checking a replaced panel.
    let body;
    try{body=await response.json();}catch{throw new Error('Save was accepted, but its response could not be read. Check current settings.');}
    deps.assertCurrent();
    if(!body||!body.values||Object.keys(operation.payload).some(key=>!Object.prototype.hasOwnProperty.call(body.values,key)))throw new Error('Save was accepted, but its returned values were incomplete. Check current settings.');
    return normalizeAdminSettings(operation.schema,body.values);
}
function adminBooleanLabel(label,on) {return on||!/enabled$/i.test(label)?label:label.replace(/enabled$/i,word=>word[0]==='E'?'Disabled':'disabled');}
// Server view transport: the admin summary plus chart series from a server_status app.
// Remote values are untrusted: numbers are coerced, everything else stays plain strings for textContent.
const SERVER_STATUS_RANGES=['1h','24h'];
function serverStatusNumber(value){const n=Number(value);return value===null||value===undefined||value===''||!Number.isFinite(n)?null:n;}
function normalizeServerHistory(body){
    if(!body||!Array.isArray(body.systems))return null;
    return body.systems.map(system=>({name:String(system?.name??''),points:(Array.isArray(system?.points)?system.points:[]).map(point=>({
        t:String(point?.t??''),cpu:serverStatusNumber(point?.cpu),mem:serverStatusNumber(point?.mem),disk:serverStatusNumber(point?.disk),
        load1:serverStatusNumber(point?.load1),sent:serverStatusNumber(point?.sent),recv:serverStatusNumber(point?.recv)
    }))}));
}
/** Reads /admin/server and /admin/server/history; a failed history read only drops the charts. */
async function readServerStatus(app,session,range,deps){
    deps.assertCurrent();if(!SERVER_STATUS_RANGES.includes(range))throw new Error('Unknown chart range.');
    const headers=adminSettingsHeaders(app,session),base=app.baseUrl.replace(/\/$/,'');
    const get=async path=>{
        const response=await deps.fetch(base+path,{headers,cache:'no-store'});
        let body=null;try{body=await response.json();}catch{}
        return {ok:response.ok,status:response.status,body};
    };
    const [summary,history]=await Promise.all([get('/admin/server'),get('/admin/server/history?range='+range).catch(error=>({ok:false,status:0,body:{message:error.message}}))]);
    deps.assertCurrent();
    if(!summary.ok){
        const error=new Error(typeof summary.body?.message==='string'?summary.body.message:'Could not load server status (HTTP '+summary.status+').');
        error.code=summary.status===409?'not_configured':summary.status===502?'beszel_unavailable':null;throw error;
    }
    if(!summary.body||!Array.isArray(summary.body.systems))throw new Error('Invalid server status response.');
    const series=history.ok?normalizeServerHistory(history.body):null;
    return {summary:summary.body,history:series,historyError:series?null:(typeof history.body?.message==='string'?history.body.message:'Chart history unavailable (HTTP '+history.status+').')};
}

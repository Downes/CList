// Host agreements admin transport (draft docs/host-agreements.md §5.3.3) for the
// signed-in KVStore. No controls or global session reads: callers pass the app/session.
// Every value from the server, and everything another host wrote (names, messages,
// services), is untrusted: strings are coerced, origins must be canonical https.

/** Canonical https origin, or null. A bare host name gets https:// in front. */
function adminHostOrigin(value){
    if(typeof value!=='string')return null;let text=value.trim();
    if(text&&!/^[a-z][a-z0-9+.-]*:/i.test(text))text='https://'+text;
    let url;try{url=new URL(text);}catch{return null;}
    if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/')return null;
    // Reject input the URL parser rewrote (e.g. trailing dots or odd spellings) beyond a final slash.
    return text.replace(/\/$/,'').toLowerCase()===url.origin?url.origin:null;
}
const adminHostText=(value,max=500)=>typeof value==='string'?value.slice(0,max):'';
const adminHostTime=value=>{const n=Number(value);return value!==null&&value!==''&&Number.isFinite(n)&&n>0?n:null;};
function adminHostServices(list){
    return (Array.isArray(list)?list:[]).map(service=>({origin:adminHostOrigin(service?.origin),type:adminHostText(service?.type,50)})).filter(service=>service.origin);
}
/** Normalizes GET /admin/hosts; entries without a valid issuer origin are dropped. */
function normalizeAdminHosts(body){
    if(!body||typeof body!=='object'||!adminHostOrigin(body.issuer))throw new Error('Invalid host agreements response.');
    const rows=(list,map)=>(Array.isArray(list)?list:[]).map(row=>{const issuer=adminHostOrigin(row?.issuer);return issuer?{issuer,...map(row)}:null;}).filter(Boolean);
    return {
        issuer:adminHostOrigin(body.issuer),lastRecheck:adminHostTime(body.lastRecheck),
        accepts:rows(body.accepts,row=>({addedAt:adminHostTime(row.added_at),addedBy:adminHostText(row.added_by,100)})),
        pending:rows(body.pending,row=>({name:adminHostText(row.name,100),message:adminHostText(row.message),receivedAt:adminHostTime(row.received_at),expiresAt:adminHostTime(row.expires_at)})),
        declined:rows(body.declined,row=>({declinedAt:adminHostTime(row.declined_at)})),
        outgoing:rows(body.outgoing,row=>({sentAt:adminHostTime(row.sent_at),httpStatus:adminHostTime(row.http_status),result:adminHostText(row.result,100)})),
        acceptedBy:rows(body.acceptedBy,row=>({name:adminHostText(row.name,100),services:adminHostServices(row.services)})),
    };
}
/** Normalizes GET /admin/hosts/inspect for one issuer. */
function normalizeAdminHostInspection(body,issuer){
    if(!body||adminHostOrigin(body.issuer)!==issuer)throw new Error('Invalid host inspection response.');
    const host=body.host&&typeof body.host==='object'?{name:adminHostText(body.host.name,100),services:adminHostServices(body.host.services),acceptsUs:body.host.acceptsUs===true}:null;
    return {issuer,metadataValid:body.metadataValid===true,metadataError:adminHostText(body.metadataError),host,hostError:adminHostText(body.hostError)};
}
// One admin call to the KVStore; failures carry the server's error text when it sent one.
async function adminHostsCall(app,session,method,path,payload,deps){
    deps.assertCurrent();const headers=adminSettingsHeaders(app,session);
    const options={method,headers,cache:'no-store',redirect:'error'};
    if(payload!==undefined){options.headers={...headers,'Content-Type':'application/json'};options.body=JSON.stringify(payload);}
    const response=await deps.fetch(app.baseUrl.replace(/\/$/,'')+path,options);
    let body=null;try{body=await response.json();}catch{}
    deps.assertCurrent();
    if(!response.ok){const text=adminHostText(body?.error_description||body?.error,300);throw new Error(text||('Host request failed (HTTP '+response.status+').'));}
    return body||{};
}
function readAdminHosts(app,session,deps){return adminHostsCall(app,session,'GET','/admin/hosts',undefined,deps).then(normalizeAdminHosts);}
function inspectAdminHost(app,session,issuer,deps){
    return adminHostsCall(app,session,'GET','/admin/hosts/inspect?issuer='+encodeURIComponent(issuer),undefined,deps).then(body=>normalizeAdminHostInspection(body,issuer));
}
/** Approve, decline, accept directly, remove, send or recheck; the issuer must already be canonical. */
async function adminHostAction(app,session,action,issuer,deps,message=''){
    const routes={approve:['POST','/admin/hosts/approve'],decline:['POST','/admin/hosts/decline'],add:['POST','/admin/hosts/accepts'],send:['POST','/admin/hosts/send'],recheck:['POST','/admin/hosts/recheck']};
    if(action==='remove'){
        if(!adminHostOrigin(issuer))throw new Error('Not a host address.');
        return adminHostsCall(app,session,'DELETE','/admin/hosts/accepts?issuer='+encodeURIComponent(issuer),undefined,deps);
    }
    const route=routes[action];if(!route)throw new Error('Unknown host action.');
    if(action==='recheck')return adminHostsCall(app,session,...route,{},deps);
    if(!adminHostOrigin(issuer))throw new Error('Not a host address.');
    const payload={issuer};if(action==='send'&&message)payload.message=String(message).slice(0,500);
    const body=await adminHostsCall(app,session,...route,payload,deps);
    const offer=body.offerRequest&&typeof body.offerRequest==='object'?{alreadyAcceptsUs:body.offerRequest.alreadyAcceptsUs===true,alreadyAsked:body.offerRequest.alreadyAsked===true}:null;
    return {status:adminHostText(body.status,50),offer,httpStatus:adminHostTime(body.httpStatus),result:adminHostText(body.result,100)};
}
/** How an origin is shown: hosts are always https, so the scheme is left off. */
function adminHostLabel(origin){return String(origin||'').replace(/^https:\/\//,'');}
/** The draft host agreements document, from this CList's own docs/ folder; returns {text, url}. */
async function readHostAgreementsDocument(deps){
    const url=new URL('docs/host-agreements.md',document.baseURI||window.location?.href).href;
    const response=await deps.fetch(url,{cache:'no-store',redirect:'error'});
    if(!response.ok)throw new Error('The host agreements document could not be read (HTTP '+response.status+').');
    return {text:await response.text(),url};
}
/** Suggested hosts from defaults.js (optional): canonical origins only, never this issuer. */
function adminSuggestedHosts(list,ownIssuer){
    return [...new Set((Array.isArray(list)?list:[]).map(adminHostOrigin).filter(origin=>origin&&origin!==ownIssuer))];
}

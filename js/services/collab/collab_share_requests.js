function collabShareSettingsUrl(target, restBase) {
    return restBase(target.server) + '/api/documents/' + encodeURIComponent(target.docId);
}
async function readCollabAccess(target, deps) {
    deps.assertCurrent();
    const response = await deps.fetch(collabShareSettingsUrl(target, deps.restBase), { headers: target.token ? { Authorization: 'Bearer ' + target.token } : {}, cache: 'no-store' });
    deps.assertCurrent(); if (!response.ok) throw Error('Could not read sharing settings (HTTP ' + response.status + ').');
    const body = await response.json(); deps.assertCurrent();
    if (!body || typeof body !== 'object' || Array.isArray(body) || (body.allow_anonymous != null && typeof body.allow_anonymous !== 'boolean')) throw Error('Invalid sharing settings response.');
    return body.allow_anonymous || false;
}
async function writeCollabAccess(target, value, operation, deps) {
    deps.assertCurrent();
    if (!target.token) throw Error('Log in before changing sharing settings.');
    operation.receipt = 'uncertain'; // From dispatch onward, loss of a response does not prove failure.
    let response;
    try { response = await deps.fetch(collabShareSettingsUrl(target, deps.restBase), { method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + target.token }, body: JSON.stringify({ allow_anonymous: value }) }); }
    catch (error) { throw new Error('Sharing update could not be confirmed. Check current settings before trying again.', { cause: error }); }
    if (!response.ok) {
        operation.receipt = response.status >= 500 || [408,429].includes(response.status) ? 'uncertain' : 'rejected';
        throw Error('Sharing update returned HTTP ' + response.status + '.' + (operation.receipt === 'uncertain' ? ' Check current settings before trying again.' : ''));
    }
    operation.receipt = 'accepted'; // Retain acceptance even if the panel/session expired.
}

/**
 * Validate descriptive server support, not document permissions. Returned values
 * are detached; unknown version/schema must never activate a permissive fallback.
 * @param {*} body
 * @returns {CListCollabSharingCapabilities}
 */
function normalizeCollabSharingCapabilities(body) {
    const invalid = () => { throw Error('Invalid collaboration capabilities response.'); };
    if (!body || typeof body !== 'object' || Array.isArray(body)) return invalid();
    if (body.contractVersion !== 1) throw Error('Unsupported collaboration sharing contract.');
    const list = (value, empty = true) => {
        if (!Array.isArray(value) || value.length > 64 || (!empty && !value.length) || value.some(item =>
            typeof item !== 'string' || !item.trim() || item.length > 128 || /[\u0000-\u001f\u007f]/.test(item)) ||
            new Set(value).size !== value.length) return invalid();
        return value.slice();
    };
    const formats = list(body.formats, false);
    const invitation = body.invitation;
    if (!invitation || typeof invitation !== 'object' || Array.isArray(invitation) ||
        typeof invitation.supported !== 'boolean') return invalid();
    const roles = list(invitation.roles, !invitation.supported);
    if (roles.some(role => !['read','edit'].includes(role)) || (!invitation.supported && roles.length)) return invalid();
    for (const field of ['groupGrants','hostedEditingPolicy','revocationExpiry'])
        if (typeof body[field] !== 'boolean') return invalid();
    const hostedReaders = list(body.hostedReaders), hostedEditors = list(body.hostedEditors);
    if ([...hostedReaders,...hostedEditors].some(format => !formats.includes(format))) return invalid();
    let latexProjectVersions;
    if(body.latexProjectVersions!==undefined){
        if(!Array.isArray(body.latexProjectVersions)||body.latexProjectVersions.length>64||body.latexProjectVersions.some(value=>!Number.isSafeInteger(value)||value<1)||new Set(body.latexProjectVersions).size!==body.latexProjectVersions.length)return invalid();
        latexProjectVersions=body.latexProjectVersions.slice();
    }
    return {...(latexProjectVersions ? {latexProjectVersions} : {}),contractVersion:1, formats, invitation:{supported:invitation.supported,roles},
        groupGrants:body.groupGrants,hostedEditingPolicy:body.hostedEditingPolicy,
        revocationExpiry:body.revocationExpiry,hostedReaders,hostedEditors};
}

/**
 * Public discovery only. No owner token or invitation proof is sent. An explicit
 * 404 describes a legacy server; malformed/failed/newer-contract responses throw.
 * Callers must not use legacy discovery to downgrade an invitation-v1 document.
 * @param {string} server
 * @param {{assertCurrent:function():void,restBase:function(string):string,fetch:Function,signal?:AbortSignal}} deps
 * @returns {Promise<CListCollabSharingCapabilities>}
 */
async function readCollabSharingCapabilities(server, deps) {
    deps.assertCurrent();
    let base;
    try { base = new URL(deps.restBase(server)); } catch { throw Error('Invalid collaboration server.'); }
    if (!['http:','https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash)
        throw Error('Invalid collaboration server.');
    const response = await deps.fetch(base.href.replace(/\/$/,'')+'/api/capabilities', {
        method:'GET',headers:{Accept:'application/json'},cache:'no-store',redirect:'error',
        ...(deps.signal ? {signal:deps.signal} : {})
    });
    deps.assertCurrent();
    if (response.status === 404) return {contractVersion:0,formats:[],invitation:{supported:false,roles:[]},
        groupGrants:false,hostedEditingPolicy:false,revocationExpiry:false,hostedReaders:[],hostedEditors:[]};
    if (!response.ok) throw Error('Could not read collaboration capabilities (HTTP '+response.status+').');
    const body = await response.json();
    deps.assertCurrent();
    return normalizeCollabSharingCapabilities(body);
}

// V1 transport is deliberately separate from legacy anonymous/account access.
function collabV1Error(message, code, status) {
    const error = new Error(message); error.code = code;
    if (status !== undefined) error.status = status;
    return error;
}
function collabV1Object(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
}
function collabV1String(value, maximum = 4096) {
    return typeof value === 'string' && !!value.trim() && value.length <= maximum && !/[\u0000-\u001f\u007f]/.test(value);
}
function collabV1Time(value) { return value === null || (Number.isSafeInteger(value) && value >= 0); }
function collabV1Invalid() { throw collabV1Error('Invalid collaboration response.', 'CollabV1ResponseError'); }

/** @param {*} body @param {string} [expectedId] @returns {CListCollabV1Document} */
function normalizeCollabV1Document(body, expectedId) {
    if (!collabV1Object(body) || !collabV1String(body.id) || (expectedId !== undefined && body.id !== expectedId) ||
        !collabV1String(body.format,128) || typeof body.title !== 'string' || body.accessPolicy !== 'invitation-v1' ||
        typeof body.hostedEditingEnabled !== 'boolean' || !collabV1Time(body.expiresAt) ||
        !Number.isSafeInteger(body.createdAt) || body.createdAt < 0 || !Number.isSafeInteger(body.updatedAt) || body.updatedAt < 0)
        return collabV1Invalid();
    return {id:body.id,format:body.format,title:body.title,accessPolicy:'invitation-v1',
        hostedEditingEnabled:body.hostedEditingEnabled,expiresAt:body.expiresAt,createdAt:body.createdAt,updatedAt:body.updatedAt};
}

/** @param {*} body @param {string} documentId @param {{role?:string,operationId?:string}} [expected] @returns {CListCollabV1Invitation} */
function normalizeCollabV1Invitation(body, documentId, expected = {}) {
    if (!collabV1Object(body) || !collabV1String(body.id,128) || body.documentId !== documentId ||
        !['read','edit'].includes(body.role) || !collabV1Object(body.subject) || body.subject.type !== 'link' ||
        !collabV1String(body.operationId,256) || !Number.isSafeInteger(body.createdAt) || body.createdAt < 0 ||
        !collabV1Time(body.expiresAt) || !collabV1Time(body.revokedAt) ||
        (expected.role !== undefined && expected.role !== body.role) ||
        (expected.operationId !== undefined && expected.operationId !== body.operationId) ||
        'secret' in body || 'secretHash' in body) return collabV1Invalid();
    return {id:body.id,documentId:body.documentId,role:body.role,subject:{type:'link'},createdAt:body.createdAt,
        expiresAt:body.expiresAt,revokedAt:body.revokedAt,operationId:body.operationId};
}

function collabV1Base(server, deps) {
    let url;
    try { url = new URL(deps.restBase(server)); } catch { throw collabV1Error('Invalid collaboration server.', 'CollabV1InputError'); }
    if (!['http:','https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash)
        throw collabV1Error('Invalid collaboration server.', 'CollabV1InputError');
    return url.href.replace(/\/$/,'');
}
function collabV1Owner(target, deps) {
    deps.assertCurrent();
    if (!collabV1Object(target) || !collabV1String(target.docId) || !collabV1String(target.token,32768) ||
        /^(?:clist-invite-v1:|CListInvitation\s)/i.test(target.token))
        throw collabV1Error('Owner authorization is required.', 'CollabV1OwnerRequired');
    return {base:collabV1Base(target.server,deps),docId:target.docId,token:target.token};
}
function collabV1OwnerHeaders(owner) { return {Accept:'application/json',Authorization:'Bearer '+owner.token}; }

// Data operations propagate sanitized errors; captured controllers own feedback.
async function collabV1Request(url, options, deps, receipt = null, json = true) {
    deps.assertCurrent();
    const init = {...options,cache:'no-store',redirect:'error',...(deps.signal ? {signal:deps.signal} : {})};
    if (receipt) receipt.receipt = 'uncertain';
    let response;
    try { response = await deps.fetch(url,init); }
    catch { throw collabV1Error(receipt ? 'Collaboration update could not be confirmed. Check its result before retrying.' :
        'Could not read collaboration data.', 'CollabV1NetworkError'); }
    if (receipt) receipt.receipt = response.ok ? 'accepted' :
        (response.status >= 500 || [408,429].includes(response.status) ? 'uncertain' : 'rejected');
    deps.assertCurrent();
    if (!response.ok) throw collabV1Error('Collaboration request returned HTTP '+response.status+'.',
        'CollabV1HTTP'+response.status,response.status);
    if (!json || response.status === 204) return null;
    let body;
    try { body = await response.json(); } catch { throw collabV1Error('Invalid collaboration response.', 'CollabV1ResponseError'); }
    deps.assertCurrent();
    return body;
}

/** @param {CListCollabV1OwnerTarget} target @param {CListCollabV1TransportDependencies} deps @returns {Promise<CListCollabV1Document>} */
async function readCollabV1Document(target, deps) {
    const owner = collabV1Owner(target,deps);
    const body = await collabV1Request(owner.base+'/api/v1/documents/'+encodeURIComponent(owner.docId),
        {method:'GET',headers:collabV1OwnerHeaders(owner)},deps);
    return normalizeCollabV1Document(body,owner.docId);
}

/** @returns {Promise<Object>} Existing legacy metadata, only for guarded owner preflight. */
async function readCollabLegacyDocument(target, deps) {
    const owner=collabV1Owner(target,deps);
    const body=await collabV1Request(owner.base+'/api/documents/'+encodeURIComponent(owner.docId),
        {method:'GET',headers:collabV1OwnerHeaders(owner)},deps);
    if (!collabV1Object(body) || body.id !== owner.docId) return collabV1Invalid();
    return {...body};
}

/** @param {CListCollabV1OwnerTarget} target @param {Object} payload @param {Object} receipt @param {CListCollabV1TransportDependencies} deps @returns {Promise<CListCollabV1Document>} */
async function createCollabV1Document(target, payload, receipt, deps) {
    const owner = collabV1Owner(target,deps);
    if (!collabV1Object(payload) || payload.id !== owner.docId || !collabV1String(payload.operationId,256))
        throw collabV1Error('Invalid document creation request.', 'CollabV1InputError');
    const captured = {id:owner.docId,operationId:payload.operationId};
    if (payload.format !== undefined) { if (!collabV1String(payload.format,128)) throw collabV1Error('Invalid document format.','CollabV1InputError'); captured.format=payload.format; }
    if (payload.title !== undefined) { if (typeof payload.title !== 'string') throw collabV1Error('Invalid document title.','CollabV1InputError'); captured.title=payload.title; }
    if (payload.hostedEditingEnabled !== undefined) { if (typeof payload.hostedEditingEnabled !== 'boolean') throw collabV1Error('Invalid hosted editor setting.','CollabV1InputError'); captured.hostedEditingEnabled=payload.hostedEditingEnabled; }
    if (payload.expiresAt !== undefined) { if (!collabV1Time(payload.expiresAt)) throw collabV1Error('Invalid document expiry.','CollabV1InputError'); captured.expiresAt=payload.expiresAt; }
    if(payload.seed!==undefined){
        if(captured.format!=='latex'||typeof deps.validateLatexProject!=='function')throw collabV1Error('A validated LaTeX project seed is required.','CollabV1InputError');
        captured.seed=deps.validateLatexProject(payload.seed);
    }
    const body = await collabV1Request(owner.base+'/api/v1/documents',
        {method:'POST',headers:{...collabV1OwnerHeaders(owner),'Content-Type':'application/json'},body:JSON.stringify(captured)},deps,receipt);
    const result = normalizeCollabV1Document(body,owner.docId);
    if ((captured.format !== undefined && result.format !== captured.format) ||
        (captured.hostedEditingEnabled !== undefined && result.hostedEditingEnabled !== captured.hostedEditingEnabled)) return collabV1Invalid();
    return result;
}

/** @returns {Promise<null>} Accepted PATCH returns no assumed metadata; caller may read its original target. */
async function updateCollabV1Document(target, patch, receipt, deps) {
    const owner = collabV1Owner(target,deps), captured = {};
    if (!collabV1Object(patch) || Object.keys(patch).some(key=>!['title','hostedEditingEnabled','expiresAt'].includes(key)))
        throw collabV1Error('Invalid document update.','CollabV1InputError');
    if ('title' in patch) { if (typeof patch.title !== 'string') throw collabV1Error('Invalid document title.','CollabV1InputError'); captured.title=patch.title; }
    if ('hostedEditingEnabled' in patch) { if (typeof patch.hostedEditingEnabled !== 'boolean') throw collabV1Error('Invalid hosted editor setting.','CollabV1InputError'); captured.hostedEditingEnabled=patch.hostedEditingEnabled; }
    if ('expiresAt' in patch) { if (!collabV1Time(patch.expiresAt)) throw collabV1Error('Invalid document expiry.','CollabV1InputError'); captured.expiresAt=patch.expiresAt; }
    if (!Object.keys(captured).length) throw collabV1Error('No document changes supplied.','CollabV1InputError');
    return collabV1Request(owner.base+'/api/v1/documents/'+encodeURIComponent(owner.docId),
        {method:'PATCH',headers:{...collabV1OwnerHeaders(owner),'Content-Type':'application/json'},body:JSON.stringify(captured)},deps,receipt,false);
}

/** @returns {Promise<CListCollabV1Invitation[]>} */
async function listCollabInvitations(target, operationId, deps) {
    const owner = collabV1Owner(target,deps);
    if (operationId != null && !collabV1String(operationId,256)) throw collabV1Error('Invalid invitation operation.','CollabV1InputError');
    const query = operationId == null ? '' : '?operationId='+encodeURIComponent(operationId);
    const body = await collabV1Request(owner.base+'/api/v1/documents/'+encodeURIComponent(owner.docId)+'/invitations'+query,
        {method:'GET',headers:collabV1OwnerHeaders(owner)},deps);
    if (!Array.isArray(body)) return collabV1Invalid();
    const result=body.map(item=>normalizeCollabV1Invitation(item,owner.docId,operationId == null ? {} : {operationId}));
    if (new Set(result.map(item=>item.id)).size !== result.length || (operationId != null && result.length > 1)) return collabV1Invalid();
    return result;
}

/** @returns {Promise<CListCollabV1Invitation>} */
async function createCollabInvitation(target, payload, receipt, deps) {
    const owner = collabV1Owner(target,deps);
    if (!collabV1Object(payload) || !collabV1String(payload.operationId,256) || !['read','edit'].includes(payload.role) ||
        (payload.subjectType !== undefined && payload.subjectType !== 'link') || !/^[A-Za-z0-9_-]{43}$/.test(payload.secretHash) ||
        (payload.expiresAt !== undefined && !collabV1Time(payload.expiresAt)) || 'secret' in payload)
        throw collabV1Error('Invalid invitation creation request.','CollabV1InputError');
    const captured={operationId:payload.operationId,role:payload.role,subjectType:'link',secretHash:payload.secretHash,
        ...(payload.expiresAt !== undefined ? {expiresAt:payload.expiresAt} : {})};
    const body = await collabV1Request(owner.base+'/api/v1/documents/'+encodeURIComponent(owner.docId)+'/invitations',
        {method:'POST',headers:{...collabV1OwnerHeaders(owner),'Content-Type':'application/json'},body:JSON.stringify(captured)},deps,receipt);
    return normalizeCollabV1Invitation(body,owner.docId,captured);
}

/** @returns {Promise<null>} */
async function revokeCollabInvitation(target, invitationId, receipt, deps) {
    const owner=collabV1Owner(target,deps);
    if (!collabV1String(invitationId,128)) throw collabV1Error('Invalid invitation identifier.','CollabV1InputError');
    return collabV1Request(owner.base+'/api/v1/invitations/'+encodeURIComponent(invitationId),
        {method:'DELETE',headers:collabV1OwnerHeaders(owner)},deps,receipt,false);
}

/** @returns {Promise<CListCollabV1Resolution>} Private invitation request never falls back to Bearer/account auth. */
async function resolveCollabInvitation(locator, deps) {
    deps.assertCurrent();
    if (!collabV1Object(locator) || !/^[A-Za-z0-9_-]{1,128}$/.test(locator.invitationId) ||
        !/^[A-Za-z0-9_-]{43}$/.test(locator.secret)) throw collabV1Error('Invalid invitation.','CollabV1InputError');
    const base=collabV1Base(locator.origin,deps),id=locator.invitationId;
    const envelope={version:1,invitationId:id,secret:locator.secret};
    const body=await collabV1Request(base+'/api/v1/invitations/'+encodeURIComponent(id)+'/resolve',
        {method:'GET',headers:{Accept:'application/json',Authorization:'CListInvitation '+base64UrlEncode(JSON.stringify(envelope))}},deps);
    if (!collabV1Object(body) || body.contractVersion !== 1 || !['read','edit'].includes(body.role) ||
        typeof body.hostedEditingEnabled !== 'boolean' || 'secret' in body || 'secretHash' in body) return collabV1Invalid();
    const document=normalizeCollabV1Document(body.document);
    let ws;
    try {ws=new URL(body.wsUrl);}catch{return collabV1Invalid();}
    if (!['ws:','wss:'].includes(ws.protocol) || ws.username || ws.password || ws.search || ws.hash ||
        document.hostedEditingEnabled !== body.hostedEditingEnabled) return collabV1Invalid();
    // The service may advertise another socket path/host; authority is established
    // by the explicitly selected service, never an account-token-bearing request.
    return {contractVersion:1,document,role:body.role,wsUrl:ws.href.replace(/\/$/,''),hostedEditingEnabled:body.hostedEditingEnabled};
}

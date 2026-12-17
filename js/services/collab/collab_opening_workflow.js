/// <reference path="../../core/clist-types.js" />
// Normalize public link/invite input before switching editors or connecting.
function normalizeCollabOpening(kind, input) {
    const socket = value => {
        const url = new URL(value);
        if (!['ws:', 'wss:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw Error('Invalid collaboration server.');
        return url.href.replace(/\/$/, '');
    };
    let docId, mode, server, title = '';
    if (kind === 'url') {
        const url = new URL(input);
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || !url.pathname.startsWith('/doc/')) throw Error('Invalid collaboration link.');
        const parts = url.pathname.slice(5).split('/').filter(Boolean).map(decodeURIComponent);
        mode = ['read', 'edit'].includes(parts.at(-1)) ? parts.pop() : 'edit';
        docId = parts.join('/'); server = socket(url.origin.replace(/^http/, 'ws'));
    } else if (kind === 'invite') {
        if (!input || typeof input !== 'object') throw Error('Invalid collaboration invite.');
        docId = input.docId; mode = input.mode || 'edit';
        server = input.server ? socket(input.server) : null;
        title = typeof input.title === 'string' ? input.title : '';
    } else throw Error('Unknown collaboration opening request.');
    if (typeof docId !== 'string' || !docId.trim() || /[\u0000-\u001f\u007f]/.test(docId)) throw Error('Missing or invalid collaboration document ID.');
    if (!['edit', 'read'].includes(mode)) throw Error('Invalid collaboration access mode.');
    return { docId, mode, server, title, label: docId.slice(docId.lastIndexOf('/') + 1) };
}

/**
 * Prepare a detached descriptive identity from an existing editor capability.
 * This is not server metadata or authorization; links and private editor/chat
 * handles deliberately remain outside the descriptive document object.
 * @param {CListEditorShareResource} resource
 * @param {string} editorType
 * @returns {CListSharedDocumentCapture}
 */
function captureSharedDocumentDescriptor(resource, editorType) {
    if (!resource || typeof resource !== 'object' || Array.isArray(resource) ||
        typeof resource.current !== 'function' || typeof resource.docId !== 'string' ||
        !resource.docId.trim() || /[\u0000-\u001f\u007f]/.test(resource.docId) ||
        typeof resource.server !== 'string') throw Error('Invalid shared document description.');
    let server;
    try { server = new URL(resource.server); } catch { throw Error('Invalid shared document server.'); }
    if (!['https:', 'http:', 'wss:', 'ws:'].includes(server.protocol) || server.username || server.password ||
        server.search || server.hash) throw Error('Invalid shared document server.');
    const inferred = new Map([['collab','richtext'], ['slides','slides'], ['latex','latex']]).get(editorType);
    const format = resource.format === undefined ? inferred || null : resource.format;
    if (format !== null && (typeof format !== 'string' || !format.trim() || /[\u0000-\u001f\u007f]/.test(format)))
        throw Error('Invalid shared document format.');
    return {
        document: {id:resource.docId, server:server.href.replace(/\/$/, ''), format,
            title:typeof resource.title === 'string' ? resource.title : resource.docId},
        current:resource.current
    };
}

/**
 * Split the adopted invitation-link shape without resolving or trusting it.
 * Returned proof is private; errors never echo the credential-bearing input.
 * This helper is not wired into link interception until SH03's protocol is known.
 * @param {string} value
 * @returns {CListSharedInvitationLocator}
 */
function parseSharedInvitationLink(value) {
    if (typeof value !== 'string') throw Error('Invalid document invitation link.');
    let url;
    try { url = new URL(value); } catch { throw Error('Invalid document invitation link.'); }
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:')) || url.username || url.password || url.search)
        throw Error('Invalid document invitation link.');
    const match = /^\/share\/([^/]+)\/?$/.exec(url.pathname);
    const proof = new URLSearchParams(url.hash.slice(1));
    const keys = Array.from(proof.keys());
    if (!match || keys.length !== 1 || keys[0] !== 'key') throw Error('Invalid document invitation link.');
    let invitationId;
    try { invitationId = decodeURIComponent(match[1]); } catch { throw Error('Invalid document invitation link.'); }
    const secret = proof.get('key');
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(invitationId) || !secret || secret.length > 2048 ||
        !/^[A-Za-z0-9_-]+$/.test(secret)) throw Error('Invalid document invitation link.');
    return {origin:url.origin, invitationId, secret};
}

/**
 * Generate one private proof before a future owner-authorized create operation.
 * Reuse the result for recovery; do not call this again to retry an uncertain
 * creation. No HTTP/storage/UI work or server credential-envelope assumptions.
 * @param {Crypto} cryptoApi Explicit Web Crypto dependency.
 * @returns {Promise<CListSharedInvitationProof>}
 */
async function prepareSharedInvitationProof(cryptoApi) {
    const bytes = cryptoApi.getRandomValues(new Uint8Array(32));
    const operationId = cryptoApi.randomUUID();
    const hash = await cryptoApi.subtle.digest('SHA-256', bytes);
    return Object.freeze({operationId, secret:base64UrlEncode(bytes), secretHash:base64UrlEncode(hash)});
}

// Private creation receipts survive a failed connection without replaying writes.
const _collabOwnedDocumentOperations = new Map();
const _collabLocalDraftDocuments = new WeakMap();
async function prepareCollabOwnedDocument(target, format, overrides = {}) {
    const assertCurrent = target.assertCurrent;
    assertCurrent();
    const localDraft=overrides.localDraft;
    const seed=overrides.seed===undefined?undefined:structuredClone(overrides.seed);
    if (!target.token || target.token === 'anonymous') {if(localDraft)throw Error('Log in before sharing this local draft. Its content was kept.');return null;}
    if (target.authentication === 'invitation' || target.token.startsWith('clist-invite-v1:'))
        throw Error('Invitation access cannot create owner documents.');
    const owner = {server:target.wsUrl,docId:target.docId,token:target.token};
    const storeUrl = target.storeUrl, title = target.title;
    const key = JSON.stringify([owner.server,owner.docId,storeUrl,owner.token]);
    const deps = {assertCurrent,restBase:wsUrlToRestBase,fetch:(...args)=>fetch(...args),...overrides};
    const capabilities = await readCollabSharingCapabilities(owner.server,deps); assertCurrent();
    if (capabilities.contractVersion === 0) {if(localDraft)throw Error('This server does not support safe local-draft sharing. The draft was kept.');return null;}
    try {
        const document = await readCollabV1Document(owner,deps); assertCurrent();
        if (document.format !== format) throw Error('This document uses a different editor. Open its shared link or document entry.');
        if(localDraft&&_collabLocalDraftDocuments.get(localDraft)!==key)throw Error('A remote document already uses this name and was not confirmed as this draft’s new document. The local draft was kept; save it before opening that document.');
        return document;
    } catch (error) { if (![404,409].includes(error.status)) throw error; }
    try { await readCollabLegacyDocument(owner,deps); assertCurrent();if(localDraft)throw Error('A legacy remote document already uses this name. The local draft was kept.');return null; }
    catch (error) { if (error.status !== 404) throw error; }
    if(seed!==undefined && (format!=='latex'||!capabilities.latexProjectVersions?.includes(1)))throw Error('This server does not yet support multi-file LaTeX project creation. Please try again after the server update.');
    const previous = _collabOwnedDocumentOperations.get(key);
    if (previous && ['uncertain','accepted'].includes(previous.receipt.receipt))
        throw Error('Document creation needs review. Its response was not confirmed; no new creation was attempted.');
    const operation = {receipt:{receipt:'none'},payload:{id:owner.docId,format,...(seed===undefined?{}:{seed}),
        title:title || owner.docId.slice(owner.docId.lastIndexOf('/')+1),hostedEditingEnabled:true,
        expiresAt:null,operationId:(overrides.crypto || window.crypto).randomUUID()}};
    _collabOwnedDocumentOperations.set(key,operation);
    const document = await createCollabV1Document(owner,operation.payload,operation.receipt,deps); assertCurrent();
    _collabOwnedDocumentOperations.delete(key);
    if(localDraft)_collabLocalDraftDocuments.set(localDraft,key);
    return document;
}

function sharedInvitationWebSocketAuthorization(locator, role) {
    if (!['read','edit'].includes(role) || typeof locator?.invitationId !== 'string' || typeof locator?.secret !== 'string')
        throw Error('Invalid document invitation.');
    return {kind:'invitation',invitationId:locator.invitationId,role,
        token:'clist-invite-v1:'+JSON.stringify({version:1,invitationId:locator.invitationId,secret:locator.secret})};
}


/** @param {*} input @returns {CListDocumentAnnouncement} Public projection of explicitly selected authority only. */
function normalizeDocumentAnnouncement(input) {
    const invalid=()=>{throw Error('Invalid shared-document announcement.');};
    const text=(value,max)=>typeof value==='string'&&value.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value);
    if(!input||input.version!==1||!text(input.id,512)||!input.id||!input.document||!input.invitation)return invalid();
    const d=input.document,grant=input.invitation;
    if(!text(d.id,4096)||!d.id||!text(d.title,4096)||!text(d.format,128)||!d.format||!['read','edit'].includes(grant.role)||!text(input.message,20000)||!text(input.publishedAt,64)||!Number.isFinite(Date.parse(input.publishedAt)))return invalid();
    let server;try{server=new URL(d.server);}catch{return invalid();}
    if(!['https:','http:','wss:','ws:'].includes(server.protocol)||server.username||server.password||server.search||server.hash)return invalid();
    parseSharedInvitationLink(grant.link);
    const result={version:1,id:input.id,document:{id:d.id,server:server.href.replace(/\/$/,''),title:d.title,format:d.format},invitation:{link:grant.link,role:grant.role},message:input.message,publishedAt:new Date(input.publishedAt).toISOString()};
    if(input.author!=null){if(!text(input.author.did,4096)||!input.author.did.startsWith('did:')||!text(input.author.name||'',1024))return invalid();result.author={did:input.author.did,name:input.author.name||''};}
    return result;
}
/** @param {CListDocumentAnnouncement} input */
function documentAnnouncementActivity(input) {
    const a=normalizeDocumentAnnouncement(input);
    return {id:a.id,type:'Create',published:a.publishedAt,...(a.author?{attributedTo:a.author.did}:{}),object:{id:a.document.id,type:'Document',name:a.document.title,url:a.invitation.link,clistAnnouncement:a}};
}


// One explicit public disclosure. The encrypted source and remote catalog have
// separate receipts; a repeated button/callback cannot repeat either write.
/** @param {{announcement:CListDocumentAnnouncement,accountInstance:string,started?:boolean,recordReceipt?:string,catalogReceipt?:Object}} operation @returns {Promise<CListPagesCatalogReceipt>} */
async function publishDocumentAnnouncement(operation,deps) {
    deps.assertCurrent();
    if(operation.started)throw Error('This publication was already attempted. Check its result; it was not repeated.');
    const announcement=normalizeDocumentAnnouncement(operation.announcement);
    await deps.validate();deps.assertCurrent();
    operation.started=true;operation.recordReceipt='uncertain';
    await deps.save({version:1,announcement,accountInstance:operation.accountInstance});
    operation.recordReceipt='accepted';deps.assertCurrent();
    operation.catalogReceipt={phase:'uncertain'};
    try {const receipt=await deps.catalog();operation.catalogReceipt=receipt;deps.assertCurrent();return receipt;}
    catch(error){if(error.catalogReceipt)operation.catalogReceipt=error.catalogReceipt;throw error;}
}

// Detached control-packet validation; no DOM, PeerJS, cookies or storage.
function normalizeP2pControlPacket(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value) || typeof value.type !== 'string') throw Error('Received an invalid chat control packet.');
    if (!['peer-list', 'username-update', 'request-username', 'service-announce'].includes(value.type)) return null;
    const packet = structuredClone(value);
    if (packet.type === 'peer-list') {
        if (typeof packet.id !== 'string' || !packet.id || !Array.isArray(packet.peers)
            || packet.peers.some(id => typeof id !== 'string' || !id.trim())) throw Error('Received an invalid peer list.');
        packet.peers = [...new Set(packet.peers)];
    } else if (packet.type === 'username-update') {
        if (typeof packet.username !== 'string' || !packet.username.trim() || packet.username.length > 80) throw Error('Received an invalid peer username.');
        for (const field of ['did', 'didWeb']) {
            if (packet[field] != null && typeof packet[field] !== 'string') throw Error('Received an invalid peer identity.');
            packet[field] ||= null;
        }
        if (packet.publicKeyJwk != null && (typeof packet.publicKeyJwk !== 'object' || Array.isArray(packet.publicKeyJwk))) throw Error('Received an invalid peer public key.');
        packet.publicKeyJwk ||= null;
    } else if (packet.type === 'service-announce') {
        if (packet.annotationStore == null || packet.annotationStore === '') packet.annotationStore = null;
        else {
            if (typeof packet.annotationStore !== 'string') throw Error('Received an invalid annotation service URL.');
            let url; try { url = new URL(packet.annotationStore); } catch (_) { throw Error('Received an invalid annotation service URL.'); }
            if (!['http:', 'https:'].includes(url.protocol)) throw Error('Received an invalid annotation service URL.');
        }
    }
    return packet;
}
function makeP2pIdentityPacket(identity) {
    return { type: 'username-update', username: identity.username || 'Anonymous' };
}


// The offer/challenge contains no account identity. The proof binds the
// deliberately disclosed public profile to this exact direct connection.
const P2P_PUBLIC_IDENTITY_TYPES = ['identity-offer','identity-challenge','identity-proof'];
function p2pPublicProfileUrl(did) {
    const match = typeof did === 'string' && did.length <= 512 && /^did:web:([a-z0-9.-]+):users:([^:]+)$/i.exec(did);
    if (!match) throw Error('A published CList did:web identity is required.');
    let name;
    try { name = decodeURIComponent(match[2]); } catch { throw Error('Invalid public identity.'); }
    if (!name || /[\/\\\u0000-\u001f]/.test(name) || ['.','..'].includes(name)) throw Error('Invalid public identity.');
    const url = new URL('https://' + match[1] + '/users/' + encodeURIComponent(name) + '/did.json');
    if (url.username || url.password || url.port || url.hostname !== match[1].toLowerCase()) throw Error('Invalid public identity host.');
    return url.href;
}
function p2pIdentityProofText(packet) {
    return JSON.stringify([packet.type === 'admission-proof' ? 'clist-chat-admission-v1' : 'clist-public-identity-v1', packet.sender, packet.recipient, packet.offer, packet.challenge, packet.did]);
}
function normalizeP2pPublicIdentityPacket(value) {
    if (!value || !P2P_PUBLIC_IDENTITY_TYPES.includes(value.type)) return null;
    const fields = ['sender','recipient','offer', ...(value.type === 'identity-offer' ? [] : ['challenge'])];
    if (fields.some(k => typeof value[k] !== 'string' || !value[k] || value[k].length > 256)) return null;
    const packet = {type:value.type};
    for (const key of fields) packet[key] = value[key];
    if (value.type === 'identity-proof') {
        try { p2pPublicProfileUrl(value.did); } catch { return null; }
        if (typeof value.signature !== 'string' || !/^[A-Za-z0-9_-]{86}$/.test(value.signature)) return null;
        packet.did = value.did; packet.signature = value.signature;
    }
    return packet;
}
async function verifyP2pPublicIdentity(packet, deps, current) {
    if (!current()) return false;
    const response = await deps.fetch(p2pPublicProfileUrl(packet.did), {
        method:'GET', headers:{Accept:'application/json'}, credentials:'omit',
        referrerPolicy:'no-referrer', redirect:'error', cache:'no-store'
    });
    if (!current()) return false;
    if (!response.ok) throw Error('Could not read the public identity (HTTP ' + response.status + ').');
    const doc = await response.json();
    if (!current()) return false;
    if (doc?.id !== packet.did || !Array.isArray(doc.verificationMethod) || !Array.isArray(doc.authentication)) return false;
    for (const method of doc.verificationMethod.slice(0, 16)) {
        const key = didMethodPublicKeyJwk(method);
        if (method?.controller !== packet.did || typeof method.id !== 'string' ||
            !doc.authentication.includes(method.id) || key?.kty !== 'OKP' || key.crv !== 'Ed25519' ||
            typeof key.x !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(key.x) || key.d != null) continue;
        const verified = await deps.verify({kty:'OKP',crv:'Ed25519',x:key.x}, p2pIdentityProofText(packet), packet.signature);
        if (!current()) return false;
        if (verified === true) return true;
    }
    return false;
}


// Admission messages are distinct from post-admission control. Never apply
// identity assertions or arbitrary payloads to an unadmitted channel.
function p2pAdmissionProof(value, sender, recipient, offer, challenge) {
    if (!value || value.type !== 'admission-proof') return null;
    const proof = normalizeP2pPublicIdentityPacket({type:'identity-proof',sender:value.sender,recipient:value.recipient,offer:value.offer,challenge:value.challenge,did:value.did,signature:value.signature});
    if (!proof || proof.sender !== sender || proof.recipient !== recipient ||
        proof.offer !== offer || proof.challenge !== challenge) return null;
    return {...proof,type:'admission-proof'};
}

// Synthetic private-sharing invitation and explicitly issued test grant.
const P2P_PWS_CONSENT_TYPES = ['pws-share-invite','pws-share-decline','pws-share-proof','pws-share-grant'];
function normalizeP2pPwsConsent(value) {
    if (!value || !P2P_PWS_CONSENT_TYPES.includes(value.type)) return null;
    const fields=['sender','recipient','invite','challenge'];
    if (fields.some(k=>typeof value[k]!=='string'||!value[k]||value[k].length>256)) return null;
    const packet={type:value.type};
    if(value.encrypted!==undefined&&value.encrypted!==true)return null;
    if(value.encrypted===true)packet.encrypted=true;
    for(const key of fields)packet[key]=value[key];
    if(value.type==='pws-share-proof'){
        if(typeof value.did!=='string'||!/^did:key:z6Mk[1-9A-HJ-NP-Za-km-z]{44}$/.test(value.did)||
            typeof value.signature!=='string'||!(/^[A-Za-z0-9+/]{86}==$/.test(value.signature)))return null;
        packet.did=value.did;packet.signature=value.signature;
        if(packet.encrypted){if(typeof value.exchangeKey!=='string'||!(/^[A-Za-z0-9+/]{87}=$/.test(value.exchangeKey)))return null;packet.exchangeKey=value.exchangeKey;}
    }
    if(value.type==='pws-share-grant'){
        // Bound the peer-controlled payload before retaining it. No service
        // code or network operation is triggered by receipt.
        try {
            const raw=JSON.stringify(value.receipt);
            if(!raw||raw.length>4096)return null;
            const receipt=JSON.parse(raw);
            if(!receipt||typeof receipt.capability?.invocationTarget!=='string')return null;
            if(packet.encrypted){if(receipt.encrypted!==true||Object.keys(receipt).sort().join(',')!=='capability,digest,encrypted,recipientKey,salt,senderKey,signature,wrapIv,wrappedKey')return null;}
            else if(Object.keys(receipt).sort().join()!=='capability,neighbor'||typeof receipt.neighbor!=='string')return null;
            packet.receipt=receipt;
            if(packet.encrypted&&typeof value.documentTitle==='string'&&value.documentTitle.length<=255)packet.documentTitle=value.documentTitle;
        }catch{return null;}
    }
    return packet;
}
function p2pPwsConsentText(p) {
    return JSON.stringify(p.encrypted?['clist-pws-encrypted-consent-v1',p.sender,p.recipient,p.invite,p.challenge,p.did,p.exchangeKey]:['clist-pws-share-consent-v1',p.sender,p.recipient,p.invite,p.challenge,p.did]);
}
function createP2pPwsConsentController(deps,view) {
    const incoming=new Map(),outgoing=new Map(),seen=new Set(),completed=new Set();
    let disposed=false;
    const owned=c=>!disposed&&deps.current(c);
    const current=(table,c,r)=>owned(c)&&(table.get(c)===r||completed.has(r))&&deps.now()<r.deadline;
    const finish=(table,c,r)=>{
        if(table.get(c)===r)table.delete(c);
        else if(!completed.delete(r))return;
        r.cleanup?.();if(r.timer!=null)deps.clearTimer(r.timer);
    };
    const start=(table,c,p)=>{
        const r={table,channel:c,packet:p,deadline:deps.now()+120000,phase:'pending',cleanup:null};
        table.set(c,r);
        r.timer=deps.timer(()=>{if(table.get(c)===r&&owned(c))view.notice(p.encrypted?'Document invitation expired.':'Private sharing test invitation expired.');finish(table,c,r);},120000);
        return r;
    };
    const complete=(table,c,r)=>{if(table.get(c)===r){table.delete(c);completed.add(r);}};
    const extend=(table,c,r)=>{
        deps.clearTimer(r.timer);r.deadline=deps.now()+20*60*1000;
        r.timer=deps.timer(()=>finish(table,c,r),20*60*1000);
    };
    const send=(c,p)=>{if(!owned(c))return false;return deps.send(c,p)===true;};
    const reply=(c,p,type)=>({type,sender:deps.local(),recipient:c.peer,invite:p.invite,challenge:p.challenge,...(p.encrypted?{encrypted:true}:{})});
    return {
        async invite(c,localConsent,encrypted=false,selection=null) {
            if(disposed)return;
            if(!owned(c)||!localConsent()||!deps.local()){
                view.notice('Private sharing unavailable: this peer connection is no longer current. Reconnect and try again.');
                return;
            }
            if(outgoing.has(c)||completed.size>=128){
                view.notice(encrypted?'A document invitation is already pending, or the chat sharing limit has been reached.':'A private sharing test is already active with this peer.');
                return;
            }
            const packet={type:'pws-share-invite',sender:deps.local(),recipient:c.peer,invite:deps.id(),challenge:deps.id(),...(encrypted?{encrypted:true}:{})};
            const r=start(outgoing,c,packet);
            r.selection=selection;
            r.localConsent=localConsent;
            const valid=()=>current(outgoing,c,r)&&localConsent();
            view.notice(encrypted?'Preparing document invitation...':'Preparing private sharing test invitation...');
            try {
                // The explicit local invite action prepares the verifier. An
                // incoming packet must never initiate the feature loader.
                if(!await deps.prepare(valid,!!packet.encrypted)){
                    if(valid())throw Error('PWS identity support could not be loaded.');
                    if(owned(c))view.notice('Private sharing invitation cancelled: the selected peer or session changed.');
                    finish(outgoing,c,r);return;
                }
                if(!valid()){
                    if(owned(c))view.notice('Private sharing invitation cancelled: the selected peer or session changed.');
                    finish(outgoing,c,r);return;
                }
                r.phase='sent';
                if(!send(c,packet))throw Error('The invitation could not be sent.');
                view.notice((encrypted?'Private document sharing':'Private sharing test')+' invitation sent. No document uploaded.');
            }catch(e){if(owned(c))view.error(e);finish(outgoing,c,r);}
        },
        async receive(c,value) {
            if(!owned(c))return;
            const p=normalizeP2pPwsConsent(value);
            if(!p||p.sender!==c.peer||p.recipient!==deps.local())return;
            if(p.type==='pws-share-invite'){
                // Retain consumed IDs across channel replacement within the
                // session. Bound memory and fail closed instead of evicting.
                const replayKey=JSON.stringify([p.sender,p.invite]);
                if(seen.has(replayKey)||seen.size>=1024||incoming.has(c)||completed.size>=128)return;
                seen.add(replayKey);
                const r=start(incoming,c,p);
                let consentCurrent=()=>true;
                const valid=()=>current(incoming,c,r)&&consentCurrent();
                const decide=async (accepted,uiCurrent=()=>true)=>{
                    if(!valid()||r.phase!=='pending')return;
                    r.phase='decided';consentCurrent=uiCurrent;
                    if(!accepted){send(c,reply(c,p,'pws-share-decline'));finish(incoming,c,r);return;}
                    try{
                        // Only an explicit local acceptance reaches this boundary.
                        if(!await deps.prepare(valid,!!p.encrypted)){if(valid())throw Error('PWS identity support could not be loaded.');return;}
                        if(!valid())return;
                        const proofPacket=reply(c,p,'pws-share-proof');
                        if(p.encrypted){r.exchange=await deps.exchange(valid);if(!valid())return;proofPacket.exchangeKey=r.exchange.publicKey;}
                        const proof=await deps.prove(proofPacket,valid);
                        if(!valid())return;
                        const normalized=normalizeP2pPwsConsent(proof);
                        if(!normalized||normalized.type!=='pws-share-proof'||normalized.sender!==deps.local()||normalized.recipient!==c.peer||
                            normalized.invite!==p.invite||normalized.challenge!==p.challenge||normalized.encrypted!==p.encrypted||(p.encrypted&&normalized.exchangeKey!==r.exchange.publicKey))throw Error('Could not produce the PWS identity proof.');
                        if(!send(c,normalized))throw Error('The identity proof could not be sent.');
                        view.notice('Your PWS identity was shared with this peer for the '+(p.encrypted?'encrypted document':'test')+' invitation.');
                        if(p.encrypted?(deps.openEncrypted||deps.saveEncrypted):deps.checkGrant){
                            r.did=normalized.did;r.phase='await-grant';
                            r.cleanup?.();r.cleanup=null;consentCurrent=()=>true;
                        }
                    }catch(e){if(valid()){view.error(e);send(c,reply(c,p,'pws-share-decline'));}}
                    finally{if(r.phase!=='await-grant')finish(incoming,c,r);}
                };
                r.cleanup=view.prompt(c,decide,valid,!!p.encrypted,!!deps.persistAccepted);
                if(!r.cleanup){
                    view.notice('A private sharing invitation could not be displayed. Close any open dialog and ask the sender to try again after the current invitation expires.');
                    finish(incoming,c,r);
                }
                return;
            }
            if(p.type==='pws-share-grant'){
                const r=incoming.get(c);
                if(!r||!current(incoming,c,r)||r.phase!=='await-grant'||p.invite!==r.packet.invite||p.challenge!==r.packet.challenge||p.encrypted!==r.packet.encrypted)return;
                r.phase='grant-received';extend(incoming,c,r);
                const valid=()=>current(incoming,c,r);
                let busy=false,accessSaved=false;
                r.documentTitle=p.documentTitle;
                // Accepting the production invitation explicitly authorizes one
                // verified, recipient-bound saved access record, not a fetch.
                if(p.encrypted&&deps.persistAccepted&&deps.saveEncrypted){
                    try{
                        await deps.saveEncrypted(p.receipt,r.did,r.exchange,valid,r.documentTitle);
                        if(!valid())return;
                        accessSaved=true;view.notice('Document access saved in Read > Shared with me.');
                    }catch(error){if(valid())view.notice('Access could not be saved: '+error.message+'. You can retry Save access explicitly.');}
                    if(!valid())return;
                }
                const cleanupCheck=!p.encrypted&&view.checkGrant?.(async uiCurrent=>{
                    const active=()=>valid()&&uiCurrent();
                    if(busy||!active())return;busy=true;
                    try{
                        const result=await deps.checkGrant(p.receipt,r.did,active);
                        if(active())view.notice(result.allowed?'PASS: delegated synthetic read; root, neighbor, collection and write access denied.':'Delegated read denied (HTTP 404).');
                    }catch(e){if(active())view.error(e);}
                    finally{busy=false;}
                },valid);
                const cleanupOpen=(p.encrypted?deps.openEncrypted:deps.openGrant)&&view.openGrant?.(async uiCurrent=>{
                    const active=()=>valid()&&uiCurrent();
                    if(busy||!active())return;busy=true;
                    try{
                        if(p.encrypted){const title=await deps.openEncrypted(p.receipt,r.did,r.exchange,active);if(active()&&typeof title==='string'&&title.length<=255)r.documentTitle=title;}
                        else await deps.openGrant(p.receipt,r.did,active);
                    }catch(e){if(active())view.error(e);}
                    finally{busy=false;}
                },valid,!!p.encrypted);
                const cleanupSave=p.encrypted&&!accessSaved&&deps.saveEncrypted&&view.saveGrant?.(async uiCurrent=>{
                    const active=()=>valid()&&uiCurrent();
                    if(busy||!active())return;busy=true;
                    try{
                        await deps.saveEncrypted(p.receipt,r.did,r.exchange,active,r.documentTitle);
                        if(active())view.notice('Access saved. Open Read > Shared with me; the grant expiry is unchanged.');
                    }catch(e){if(active())view.error(e);}
                    finally{busy=false;}
                },valid);
                complete(incoming,c,r);
                r.cleanup=()=>{if(typeof cleanupCheck==='function')cleanupCheck();cleanupOpen?.();if(typeof cleanupSave==='function')cleanupSave();r.exchange=null;r.documentTitle=null;};
                return;
            }
            const r=outgoing.get(c);
            if(!r||!current(outgoing,c,r)||r.phase!=='sent'||p.invite!==r.packet.invite||p.challenge!==r.packet.challenge||p.encrypted!==r.packet.encrypted)return;
            r.phase='received';
            try{
                if(p.type==='pws-share-decline'){view.notice(p.encrypted?'Document invitation declined.':'Private sharing test declined.');return;}
                const valid=()=>current(outgoing,c,r)&&(!r.selection||r.localConsent());
                if(await deps.verify(p,valid)&&valid()){
                    view.verified(p.did,!!p.encrypted);
                    if(p.encrypted?deps.issueEncrypted:deps.issueGrant){
                        r.phase='verified';
                        const issue=async (account,uiCurrent,document,ttl,sourceId)=>{
                            const active=()=>valid()&&uiCurrent();
                            if(!active()||r.phase!=='verified')return;
                            r.phase='issuing';
                            try{
                                const receipt=p.encrypted?await deps.issueEncrypted(account,p.did,p.exchangeKey,document,active,ttl,sourceId):await deps.issueGrant(account,p.did,active);
                                if(!active())return;
                                r.phase='issued';extend(outgoing,c,r);complete(outgoing,c,r);
                                r.cleanup?.();
                                r.cleanup=view.revokeGrant?.(receipt.capability.expires,async revokeCurrent=>{
                                    const allowed=()=>current(outgoing,c,r)&&revokeCurrent();
                                    if(!allowed()||r.phase!=='issued')return;
                                    r.phase='revoking';
                                    try{await deps.revokeGrant(account,receipt,allowed);if(allowed())view.notice(p.encrypted?'Encrypted document grant revoked.':'PASS: test grant revoked. Ask recipient to check access again.');}
                                    catch(e){if(allowed())view.error(e);}
                                    finally{r.phase='revocation-attempted';}
                                },()=>current(outgoing,c,r),!!p.encrypted);
                                if(!send(c,{...reply(c,r.packet,'pws-share-grant'),receipt,...(p.encrypted&&typeof r.selection?.title==='string'&&r.selection.title.length<=255?{documentTitle:r.selection.title}:{})}))throw Error('Grant delivery uncertain. Revoke the grant or wait for expiry; no automatic retry.');
                                view.notice(p.encrypted?'Read access granted. The document remains in your Space.':'Synthetic read-only grant sent. Ask the recipient to check access.');
                            }catch(e){if(owned(c))view.error(e);if(r.phase!=='issued')finish(outgoing,c,r);}
                        };
                        if(r.selection){
                            const {account,sourceId,ttl}=r.selection;
                            if(!deps.grantAccounts(p.did).some(a=>a.instance===account.instance&&a.pwsOwnerDid===account.pwsOwnerDid&&a.title===account.title))throw Error('The selected Space or recipient is no longer available.');
                            await issue(account,valid,undefined,ttl,sourceId);
                        }else r.cleanup=view.offerGrant?.(deps.grantAccounts(p.did),p.did,issue,valid,!!p.encrypted,p.encrypted&&deps.listOwned?async(account,uiCurrent)=>{
                            const active=()=>current(outgoing,c,r)&&r.phase==='verified'&&uiCurrent();
                            if(!active())return [];
                            return deps.listOwned(account,active);
                        }:null);
                        if(!r.cleanup&&r.phase!=='issued')finish(outgoing,c,r);
                    }
                }
                else if(valid())view.error(Error('The PWS identity proof could not be verified.'));
            }catch(e){if(current(outgoing,c,r))view.error(e);}
            finally{if(r.phase!=='issued'&&(r.selection||r.phase!=='verified'))finish(outgoing,c,r);}
        },
        closed(c){for(const table of [incoming,outgoing]){const r=table.get(c);if(r)finish(table,c,r);}for(const r of [...completed])if(r.channel===c)finish(r.table,c,r);},
        dispose(){disposed=true;for(const table of [incoming,outgoing])for(const [c,r] of table)finish(table,c,r);for(const r of [...completed])finish(r.table,r.channel,r);seen.clear();}
    };
}

// A copy invitation contains no document metadata or identity. The accepted
// transfer is bound to one admitted channel and one recipient challenge.
const P2P_DOCUMENT_COPY_TYPES=['document-copy-invite','document-copy-accept','document-copy-decline','document-copy-data'];
function createP2pDocumentCopyController(deps,view){
    const outgoing=new Map(),incoming=new Map(),seen=new Map();
    let disposed=false;
    const open=c=>!disposed&&deps.current(c)&&!!deps.local();
    const fresh=r=>r&&deps.now()<r.deadline;
    const fields=['sender','recipient','invite'];
    const token=v=>typeof v==='string'&&v.length>0&&v.length<=256;
    const send=(c,type,r,extra={})=>open(c)&&deps.send(c,{type,sender:deps.local(),recipient:c.peer,invite:r.invite,...extra});
    function finish(map,c,r){if(map.get(c)!==r)return;map.delete(c);r.close?.();deps.clearTimer(r.timer);}
    function retain(map,c,r){const previous=map.get(c);if(previous)finish(map,c,previous);map.set(c,r);r.timer=deps.timer(()=>{if(map.get(c)===r){finish(map,c,r);if(open(c))view.notice('Copy invitation expired. No copy was received or confirmed.');}},120000);return r;}
    return {
        invite(c,input,current){
            if(!open(c)||!current())return false;if(fresh(outgoing.get(c))){view.notice('A copy invitation is already pending for this peer.');return false;}
            const copy=normalizeDocumentCopy(input);
            const r=retain(outgoing,c,{invite:deps.id(),copy,current,deadline:deps.now()+120000});
            if(!send(c,'document-copy-invite',r)){finish(outgoing,c,r);return false;}
            view.notice('Copy invitation sent. No document has been sent yet.');return true;
        },
        receive(c,value){
            if(!open(c)||!value||!P2P_DOCUMENT_COPY_TYPES.includes(value.type)||fields.some(k=>!token(value[k]))||value.sender!==c.peer||value.recipient!==deps.local())return;
            if(value.type==='document-copy-invite'){
                if(fresh(incoming.get(c))||Object.keys(value).sort().join(',')!=='invite,recipient,sender,type')return;
                let prior=seen.get(c);if(!prior){prior=new Set();seen.set(c,prior);}
                if(prior.has(value.invite)||prior.size>=128)return;
                prior.add(value.invite);
                const r=retain(incoming,c,{invite:value.invite,phase:'prompt',deadline:deps.now()+120000});
                const valid=()=>open(c)&&incoming.get(c)===r&&fresh(r)&&r.phase==='prompt';
                r.close=view.prompt(c.peer,yes=>{
                    if(!valid())return;
                    if(!yes){send(c,'document-copy-decline',r);finish(incoming,c,r);return;}
                    r.phase='accepted';r.challenge=deps.id();r.close?.();r.close=null;
                    if(!send(c,'document-copy-accept',r,{challenge:r.challenge}))finish(incoming,c,r);
                },valid);
                if(!r.close)finish(incoming,c,r);
                return;
            }
            if(value.type==='document-copy-data'){
                const r=incoming.get(c);
                if(!fresh(r)||r.phase!=='accepted'||r.invite!==value.invite||r.challenge!==value.challenge)return;
                finish(incoming,c,r); // Consume before validation or presentation.
                if(value.document?.version!==1)throw Error('Unsupported document copy version.');
                const copy=normalizeDocumentCopy(value.document);
                if(open(c))view.received(copy);return;
            }
            const r=outgoing.get(c);
            if(!fresh(r)||r.invite!==value.invite)return;
            if(value.type==='document-copy-accept'&&(!token(value.challenge)||Object.keys(value).sort().join(',')!=='challenge,invite,recipient,sender,type'))return;
            if(value.type==='document-copy-decline'&&Object.keys(value).sort().join(',')!=='invite,recipient,sender,type')return;
            finish(outgoing,c,r); // A matching acceptance is single use.
            if(value.type==='document-copy-decline'){view.notice('Copy invitation declined.');return;}
            if(!token(value.challenge)||!r.current()||!open(c))return;
            if(send(c,'document-copy-data',r,{challenge:value.challenge,document:r.copy}))view.notice('Document copy sent.');
        },
        closed(c){for(const m of [incoming,outgoing]){const r=m.get(c);if(r)finish(m,c,r);}seen.delete(c);},
        dispose(){disposed=true;for(const m of [incoming,outgoing])for(const [c,r] of m)finish(m,c,r);seen.clear();}
    };
}

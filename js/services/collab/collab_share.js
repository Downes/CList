const _collabShareWrites = new Map(); // Transient per-target locks/uncertainty, including rebuilt panels.
function createCollabShareActions(target, deps, feedback) {
    const copies = new Set(), valid = mode => ['edit','read'].includes(mode) && deps.current() && typeof deps.link(mode) === 'string' && !!deps.link(mode);
    return {
        async copy(mode) {
            if (!valid(mode) || copies.has(mode)) return false; copies.add(mode);
            try { const copied=await deps.copy(deps.link(mode), deps.current); return copied!==false && deps.current(); }
            catch (error) { if (deps.current()) feedback.error(error); return false; }
            finally { copies.delete(mode); }
        },
        chat(mode) {
            if (target.forwardOnly || !valid(mode)) return false;
            try {
                if (!deps.chatCurrent()) throw Error('The chat discussion changed. Reopen Share to send an invite.');
                const sent = deps.chat({ type:'collab-invite',docId:target.docId,server:target.server,mode,title:target.inviteTitle || target.title,link:deps.link(mode),...(target.format?{format:target.format}:{}) });
                if (sent && typeof sent === 'object') {
                    if (!sent.sent && !sent.local) throw Error('The invitation could not be added to this chat.');
                    feedback.status(sent.sent
                        ? sent.sent + ' peer connection(s) accepted the invitation.' + (sent.local ? ' Added to Chat locally.' : ' Local card unavailable.') + (sent.failed ? ' Some deliveries are uncertain; nothing was retried.' : '')
                        : sent.failed ? 'Invitation added to Chat locally. Peer delivery is uncertain; nothing was retried.' : 'Invitation added to Chat locally. No connected peers received it.');
                    return true;
                }
                if (!sent) throw Error('No connected peers to send to.');
                feedback.status('Invite sent to chat discussion.'); return true;
            } catch (error) { if (deps.current()) feedback.error(error); return false; }
        },
        async activity(mode) {
            if(target.forwardOnly||target.invitationHolder||!valid(mode)||typeof deps.activity!=='function')return false;
            try{return await deps.activity({docId:target.docId,server:target.server,title:target.title,format:target.format,mode,link:deps.link(mode),current:deps.contextCurrent});}
            catch(error){if(deps.current())feedback.error(error);return false;}
        },
        post(mode) {
            if (target.forwardOnly || !valid(mode)) return false;
            try { deps.post({ docId:target.docId,server:target.server,title:target.title,...(target.editorType?{editorType:target.editorType}:{}),mode,link:deps.link(mode),current:deps.contextCurrent }); return true; }
            catch (error) { if (deps.current()) feedback.error(error); return false; }
        }
    };
}
function createCollabShareController(target, deps, view) {
    const writes = deps.writes || _collabShareWrites, key = deps.writeKey;
    let disposed = false, confirmed = null, busy = false, blocked = false, phase = 'loading', receipt = 'none', readJob = null;
    const owned = () => !disposed && deps.current() && view.alive();
    const render = () => {
        if (!owned()) return;
        /** @type {CListCollabShareState} */
        const value = { phase, busy, receipt }; deps.state(value);
        view.render({ confirmed, busy, blocked });
    };
    const assertCurrent = () => { if (!owned()) throw Error('The sharing panel expired.'); };
    const actions = createCollabShareActions(target, { ...deps, current: owned }, view.feedback);
    function load() {
        if (deps.accessSettings === false) { phase='ready';render();return Promise.resolve(owned()); }
        if (!owned()) return Promise.resolve(false); if (readJob) return readJob;
        if (busy) return Promise.resolve(false);
        if (writes.get(key)?.pending) { blocked = true; receipt = 'pending'; phase = 'pending'; render(); view.message('A sharing update is still pending. Check current settings when it completes.', true); return Promise.resolve(false); }
        busy = true; phase = 'loading'; render(); view.message('Loading sharing settings…');
        readJob = Promise.resolve().then(async () => {
            const value = await deps.read(target, assertCurrent); assertCurrent();
            if (writes.get(key)?.pending) { blocked = true; receipt = 'pending'; phase = 'pending'; view.message('A sharing update is still pending. Check current settings when it completes.', true); return false; }
            writes.delete(key); confirmed = value; blocked = false; receipt = 'none'; phase = 'ready'; view.message(''); return true;
        }).catch(error => { if (owned()) { phase = 'error'; blocked = true; view.error(error); } return false; })
            .finally(() => { readJob = null; busy = false; render(); });
        return readJob;
    }
    async function save(value) {
        if (deps.accessSettings === false) return false;
        if (!owned() || busy) return false;
        if (blocked || confirmed === null || writes.has(key)) { blocked = true; render(); view.message('Check current settings before changing access.', true); return false; }
        if (value === confirmed) return true;
        const operation = { pending:true, receipt:'pending' }; writes.set(key, operation); busy = true; phase = 'writing'; receipt = 'pending'; render(); view.message('Updating sharing settings…');
        try {
            await deps.write(target, !!value, operation, assertCurrent);
            if (owned()) { confirmed = !!value; blocked = false; phase = 'ready'; receipt = operation.receipt; view.message('Sharing update accepted.'); }
            return true;
        } catch (error) {
            if (operation.receipt === 'pending') operation.receipt = 'rejected'; // Failure before dispatch.
            if (owned()) { receipt = operation.receipt; blocked = receipt === 'uncertain'; phase = blocked ? 'uncertain' : 'error'; view.error(error); }
            return false;
        } finally {
            operation.pending = false;
            if (writes.get(key) === operation && operation.receipt !== 'uncertain') writes.delete(key);
            busy = false; render();
        }
    }
    view.mount(target, { ...actions, load, save }); render();
    return { load, save, actions, owned, dispose() { disposed = true; view.close(); } };
}
let _collabSharePanel = null;
function openCollabSharePanel(target, deps) {
    _collabSharePanel?.dispose();
    _collabSharePanel = createCollabShareController(target, deps, createCollabShareView());
    return _collabSharePanel.load();
}

// Private original-session receipts and link material. Nothing here is copied to
// CList.state, server metadata, references or an unselected announcement.
const _collabInvitationPanels = new Map();
function createCollabInvitationController(target, deps, view) {
    const records = deps.records || _collabInvitationPanels, key = deps.writeKey;
    if (!records.has(key)) records.set(key, {operation:null, links:new Map(), rows:[], revoked:new Set(), revision:0});
    const retained = records.get(key);
    let disposed = false, opening = false, document = target.document || null, reading = null, phase = 'loading', receipt = 'none';
    const owned = () => !disposed && deps.current() && view.alive();
    const current = () => { if (!owned()) throw Error('The sharing panel expired.'); };
    const active = record => !retained.revoked.has(record.id) && record.revokedAt == null &&
        (record.expiresAt == null || record.expiresAt > Date.now()/1000) &&
        (document?.expiresAt == null || document.expiresAt > Date.now()/1000);
    function rows() {
        const values = new Map(retained.rows.map(record => [record.id, record]));
        for (const {record} of retained.links.values()) if (!values.has(record.id)) values.set(record.id,record);
        return [...values.values()].map(record => ({record, active:active(record), link:active(record) ? retained.links.get(record.id)?.link || null : null}));
    }
    function render() {
        if (!owned()) return;
        const op = retained.operation, busy = !!reading || !!op?.pending;
        const blocked = !!op && (op.pending || ['uncertain','accepted'].includes(op.receipt));
        deps.state?.({phase,busy,receipt:op?.receipt || receipt});
        view.render({document,busy,blocked,rows:rows()});
    }
    function notify() { retained.changed?.(); }
    retained.changed = () => { if (owned()) render(); };
    function remember(record, proof, role) {
        if (!record || !['read','edit'].includes(record.role) || record.documentId !== target.docId ||
            record.operationId !== proof.operationId || record.role !== role) throw Error('The invitation result does not match this document operation.');
        const link = deps.invitationLink(record, proof);
        retained.links.set(record.id,{record,link});
        retained.rows = retained.rows.filter(row => row.id !== record.id).concat(record);
    }
    function load() {
        if (!owned()) return Promise.resolve(false);
        if (reading) return reading;
        const revision = retained.revision, op = retained.operation;
        phase = 'loading';
        reading = Promise.resolve().then(async () => {
            current();
            const model = await deps.readDocument(target,current); current();
            const list = await deps.list(target,undefined,current); current();
            if (revision !== retained.revision) return false;
            document = model; retained.rows = list;
            if (op && op === retained.operation && !op.pending) {
                if (op.kind === 'create' && op.proof) {
                    const matches = await deps.list(target,op.proof.operationId,current); current();
                    if (revision !== retained.revision) return false;
                    if (matches.length === 1) { remember(matches[0],op.proof,op.role); retained.operation=null; }
                    else if (matches.length > 1) throw Error('The server returned more than one invitation for this operation.');
                } else if (op.kind === 'policy' && model.hostedEditingEnabled === op.value) retained.operation=null;
                else if (op.kind === 'revoke' && list.some(record => record.id === op.id && record.revokedAt != null)) {
                    retained.revoked.add(op.id);retained.operation=null;
                }
            }
            phase = retained.operation ? 'uncertain' : 'ready';
            view.message(retained.operation
                ? 'The earlier change is not confirmed. No write was repeated. Check current settings again before taking another action.'
                : 'Current sharing settings loaded.', !!retained.operation);
            return true;
        }).catch(error => { if (owned()) { phase='error';view.error(error); } return false; })
            .finally(() => {reading=null;render();});
        render();return reading;
    }
    async function create(role) {
        if (!owned() || reading || retained.operation || !document || !['read','edit'].includes(role)) return false;
        if (!target.capabilities?.invitation?.roles.includes(role)) return false;
        const op = {kind:'create',pending:true,receipt:'pending',role,proof:null};
        retained.operation=op;retained.revision++;phase='writing';render();
        try {
            op.proof = await deps.proof(); current();
            const payload = {operationId:op.proof.operationId,role,subjectType:'link',secretHash:op.proof.secretHash,expiresAt:null};
            const result = await deps.create(target,payload,op,current);
            // Keep accepted receipts privately even after navigation. Only the
            // original document/session key can access this retained link later.
            remember(result,op.proof,op.role);retained.operation=null;receipt='accepted';
            if (owned()) {phase='ready';view.message(role==='edit'?'Editing link created. Anyone holding this link can edit.':'Reading link created.');}
            return true;
        } catch(error) {
            if(op.receipt==='pending')op.receipt='rejected';
            if(op.receipt==='rejected'&&retained.operation===op)retained.operation=null;
            if(owned()){phase=op.receipt==='uncertain'?'uncertain':'error';receipt=op.receipt;view.error(error);}
            return false;
        } finally {op.pending=false;retained.revision++;notify();render();}
    }
    async function change(kind,value) {
        if (!owned() || reading || retained.operation || !document) return false;
        if (kind==='policy' && (typeof value!=='boolean' || !target.capabilities?.hostedEditingPolicy)) return false;
        if (kind==='revoke' && !rows().some(row=>row.record.id===value&&row.active)) return false;
        const op={kind,pending:true,receipt:'pending',...(kind==='policy'?{value}:{id:value})};
        retained.operation=op;retained.revision++;phase='writing';render();let accepted=false;
        try {
            if(kind==='policy')await deps.policy(target,value,op,current);
            else {await deps.revoke(target,value,op,current);retained.revoked.add(value);}
            accepted=true;receipt='accepted';retained.operation=null;
            if(owned())view.message(kind==='policy'?'Hosted-editor setting accepted.':'Invitation revoked.');
        }catch(error){
            if(op.receipt==='pending')op.receipt='rejected';
            if(op.receipt==='rejected'&&retained.operation===op)retained.operation=null;
            if(owned()){phase=op.receipt==='uncertain'?'uncertain':'error';receipt=op.receipt;view.error(error);}
        }finally{op.pending=false;retained.revision++;notify();render();}
        if(accepted&&owned()) {
            const refreshed=await load();
            if(!refreshed&&owned())view.message('The change was accepted, but the settings could not be refreshed. Check current settings; do not repeat the change.',true);
        }
        return accepted;
    }
    function act(id,action) {
        const item=retained.links.get(id),record=rows().find(row=>row.record.id===id)?.record;
        if(!item||!record||record.role!==item.record.role||!active(record)||!owned()||retained.operation||reading)return false;
        const stillValid=()=>{
            const latest=rows().find(row=>row.record.id===id);
            return retained.links.get(id)===item&&!!latest?.active&&latest.record.role===record.role&&deps.contextCurrent();
        };
        if (action === 'open') {
            if (opening || record.role !== 'read' || !['richtext','slides','latex'].includes(document?.format || target.format) || typeof deps.open !== 'function') return false;
            opening = true;
            const canOpen = () => owned() && stillValid();
            return Promise.resolve().then(() => canOpen() ? deps.open(item.link,canOpen) : false)
                .then(result => { if (result && owned()) view.close(); return !!result; })
                .catch(error => { if (owned()) view.feedback.error(error); return false; })
                .finally(() => { opening = false; });
        }
        const actions=createCollabShareActions({...target,title:document?.title||target.title,format:document?.format||target.format}, {
            ...deps,current:()=>owned()&&stillValid(),contextCurrent:stillValid,link:()=>item.link
        },view.feedback);
        return actions[action]?.(record.role) || false;
    }
    view.mount(target,{load,create,policy:value=>change('policy',value),revoke:id=>change('revoke',id),
        open:id=>act(id,'open'),copy:id=>act(id,'copy'),chat:id=>act(id,'chat'),post:id=>act(id,'post'),activity:id=>act(id,'activity')});
    render();
    return {load,create,policy:value=>change('policy',value),revoke:id=>change('revoke',id),owned,
        dispose(){disposed=true;view.close();}};
}
function openCollabInvitationPanel(target,deps) {
    _collabSharePanel?.dispose();
    _collabSharePanel=createCollabInvitationController(target,deps,createCollabInvitationView());
    return _collabSharePanel.load();
}

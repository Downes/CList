/// <reference path="../core/clist-types.js" />
// Existing panel dispatch; the common entry supplies the original private capture.
async function openCapturedEditorSharing(target, {current, contextCurrent}) {
    const {links, source} = target;
    if (!current()) return Promise.resolve(false);
    const common = {
        current, contextCurrent, accessSettings:target.accessSettings !== false,
        writeKey:JSON.stringify([source,target.server,target.docId]),
        read:(captured,assertCurrent)=>readCollabAccess(captured,{assertCurrent,restBase:wsUrlToRestBase,fetch:(...args)=>fetch(...args)}),
        write:(captured,value,operation,assertCurrent)=>writeCollabAccess(captured,value,operation,{assertCurrent,restBase:wsUrlToRestBase,fetch:(...args)=>fetch(...args)}),
        link:mode=>links[mode],
        open:(link,isCurrent)=>window.openCollabUrl(link,isCurrent),
        copy:(link,isCurrent)=>copyToClipboard(link,{successMsg:'Link copied to clipboard.',isCurrent}),
        chatCurrent:()=>!!target.discussion && target.discussion===(typeof activeDiscussionName!=='undefined'?activeDiscussionName:null) && target.chatOwner===(typeof _p2pSession!=='undefined'?_p2pSession:null),
        chat:invite=>typeof window.sendCollabInviteReceipt==='function'?window.sendCollabInviteReceipt(invite):typeof window.sendCollabInvite==='function'&&window.sendCollabInvite(invite),
        post:captured=>window.openCollabSharePost(captured.mode,captured),
        activity:captured=>openDocumentAnnouncementPublication(captured),
        state:value=>{window.CList.state.collabSharing=value},
    };
    if(target.accessSettings === false)return openCollabSharePanel(target,common);
    const assertCurrent=()=>{if(!current())throw Error('The original document or session changed. Reopen Share.');};
    const transport=guard=>({assertCurrent:guard,restBase:wsUrlToRestBase,fetch:(...args)=>fetch(...args)});
    const capabilities=await readCollabSharingCapabilities(target.server,transport(assertCurrent));assertCurrent();
    if(capabilities.contractVersion===0){
        if(target.document?.accessPolicy==='invitation-v1'||target.accessPolicy==='invitation-v1')throw Error('This document requires invitation-based sharing, which this server no longer advertises.');
        return openCollabSharePanel(target,common);
    }
    let document;
    try{document=await readCollabV1Document(target,transport(assertCurrent));assertCurrent();}
    catch(error){
        if(![404,409].includes(error.status))throw error;
        const legacy=await readCollabLegacyDocument(target,transport(assertCurrent));assertCurrent();
        if(legacy.accessPolicy==='invitation-v1'||target.document?.accessPolicy==='invitation-v1'||target.accessPolicy==='invitation-v1')throw Error('Invitation-based sharing could not be read. No legacy access controls were opened.');
        return openCollabSharePanel(target,common);
    }
    if(!capabilities.invitation.supported)throw Error('This server does not currently support invitation links.');
    return openCollabInvitationPanel({...target,document,capabilities},{...common,
        readDocument:(captured,guard)=>readCollabV1Document(captured,transport(guard)),
        list:(captured,operationId,guard)=>listCollabInvitations(captured,operationId,transport(guard)),
        proof:()=>prepareSharedInvitationProof(window.crypto),
        create:(captured,payload,operation,guard)=>createCollabInvitation(captured,payload,operation,transport(guard)),
        revoke:(captured,id,operation,guard)=>revokeCollabInvitation(captured,id,operation,transport(guard)),
        policy:(captured,enabled,operation,guard)=>updateCollabV1Document(captured,{hostedEditingEnabled:enabled},operation,transport(guard)),
        invitationLink:(record,proof)=>wsUrlToRestBase(target.server).replace(/\/$/,'')+'/share/'+encodeURIComponent(record.id)+'#key='+proof.secret,
    });
}
window.CList.editorSharingHandler = openCapturedEditorSharing;


const _documentAnnouncementAttempts=new Map();
async function openDocumentAnnouncementPublication(target) {
    const C=window.CList,session=readerSession(),source=JSON.stringify([session,C.state.authEpoch||0,C.accounts||[]]);
    const current=()=>window.CList===C&&target.current()&&source===JSON.stringify([readerSession(),C.state.authEpoch||0,C.accounts||[]]);
    if(!current())return false;
    if(!await C.startup.ensureGroups(['clistbin'],current)||!current())return false;
    const accounts=(typeof availableServiceAccounts==='function'?availableServiceAccounts(C.accounts||[]):C.accounts||[]).map(record=>({record,data:parseAccountValue(record)}))
        .filter(({data})=>data?.type==='CListBin'&&(data.permissions||'').includes('b'));
    const operationKey=JSON.stringify([source,target.server,target.docId,target.link]);
    const operation=_documentAnnouncementAttempts.get(operationKey)||{};
    const view=createDocumentAnnouncementView();
    const assertCurrent=()=>{if(!current()||!view.alive())throw Error('The original document, publication panel or session changed. No further operation was started.');};
    const fail=error=>{console.error('Public document announcement failed:',error);if(view.alive())view.message(error.message,true);};
    let busy=false,encKey=null;
    const transport={assertCurrent,restBase:wsUrlToRestBase,fetch:(...args)=>fetch(...args)};
    const readKey=async()=>{assertCurrent();encKey ||= await getEncKey(session.storeUrl);assertCurrent();if(!encKey)throw Error('Log in before publishing a public stream.');return encKey;};
    const check=async()=>{
        if(busy)return;busy=true;view.busy(true,!!operation.started);
        try{
            assertCurrent();const key=await readKey();
            const metaRecord=await C.storage.kv.get(C.keys.PAGES_CATALOG);assertCurrent();
            const meta=metaRecord?await decryptKVJson(key,metaRecord.value):null;assertCurrent();
            const url=operation.catalogReceipt?.activityPub?.url||meta?.apUrl;
            if(!url)throw Error('No public stream URL is confirmed. No publication was repeated. Review the stored catalog before publishing again.');
            const parsed=new URL(url);if(!['https:','http:'].includes(parsed.protocol)||parsed.username||parsed.password)throw Error('The public stream URL is invalid.');
            const response=await fetch(parsed.href,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'});assertCurrent();
            if(!response.ok)throw Error('The public stream could not be checked (HTTP '+response.status+').');
            const body=await response.json();assertCurrent();
            const match=body.type==='OrderedCollection'&&Array.isArray(body.orderedItems)&&body.orderedItems.find(item=>item.id===operation.announcement?.id&&item.object?.clistAnnouncement?.invitation?.link===target.link);
            if(!match)throw Error('This announcement is not confirmed in the public stream. No write was repeated.');
            view.result({...operation.catalogReceipt,activityPub:{url},metadataSaved:meta?.apUrl===url});
        }catch(error){fail(error);}finally{busy=false;view.busy(false,!!operation.started);}
    };
    const update=async()=>{
        if(busy||!operation.started||!operation.account)return;
        busy=true;view.busy(true,true);
        try{
            assertCurrent();const serviceUse=C.serviceAccess?.capture('CListBin');
            const owned=()=>{assertCurrent();serviceUse?.assert();if(!C.accounts.some(record=>record.key===operation.accountKey&&record.value===operation.accountSourceValue))throw Error('The original stream account changed.');};
            const key=await readKey(),record=await C.storage.kv.get(C.keys.DOCUMENT_ANNOUNCEMENT_PREFIX+operation.announcement.id);owned();
            if(!record)throw Error('The saved announcement source is not confirmed. No stream update was started.');
            const stored=await decryptKVJson(key,record.value);owned();
            if(JSON.stringify(normalizeDocumentAnnouncement(stored.announcement))!==JSON.stringify(operation.announcement)||stored.accountInstance!==operation.accountInstance)throw Error('The saved announcement changed.');
            const receipt=await _updatePagesCatalog(session.token,key,operation.account,{assertSession:owned,throwOnError:true,existingOnly:true});
            operation.catalogReceipt=receipt;owned();view.result(receipt);
        }catch(error){if(error.catalogReceipt)operation.catalogReceipt=error.catalogReceipt;fail(error);view.recovery(operation.catalogReceipt);}
        finally{busy=false;view.busy(false,true);}
    };
    const repair=async()=>{
        if(busy||!operation.catalogReceipt?.catalogMetadata)return;
        busy=true;view.busy(true,true);
        try{
            assertCurrent();const key=await readKey(),desired=operation.catalogReceipt.catalogMetadata;
            const existing=await C.storage.kv.get(C.keys.PAGES_CATALOG);assertCurrent();
            const currentValue=existing?await decryptKVJson(key,existing.value):null;assertCurrent();
            if(JSON.stringify(currentValue)!==JSON.stringify(desired)) {
                if(operation.metadataReceipt==='uncertain'||(existing?.value??null)!==operation.catalogReceipt.originalMetadataValue)throw Error('The saved catalog settings changed or an earlier save is still unconfirmed. No settings write was repeated.');
                const encrypted=await encryptWithKey(key,JSON.stringify(desired));assertCurrent();
                const latest=await C.storage.kv.get(C.keys.PAGES_CATALOG);assertCurrent();
                if((latest?.value??null)!==(existing?.value??null))throw Error('Catalog settings changed while preparing recovery.');
                operation.metadataReceipt='uncertain';await C.storage.kv.put(C.keys.PAGES_CATALOG,encrypted);
            }
            operation.metadataReceipt='accepted';operation.catalogReceipt.metadataSaved=true;
            assertCurrent();view.result(operation.catalogReceipt);
        }catch(error){fail(error);}finally{busy=false;view.busy(false,true);}
    };
    const publish=async(accountKey,message)=>{
        if(busy||operation.started)return;busy=true;view.busy(true);
        try{
            assertCurrent();if(!session.token||!session.username||C.storage.mode==='local')throw Error('Log in to a hosted CList account before publishing a discoverable stream.');
            const selected=accounts.find(value=>value.record.key===accountKey);if(!selected)throw Error('Choose a CListBin destination.');
            const account=structuredClone(selected.data),serviceUse=C.serviceAccess?.capture('CListBin');
            const ownerAssert=()=>{assertCurrent();serviceUse?.assert();if(!C.accounts.some(record=>record.key===selected.record.key&&record.value===selected.record.value))throw Error('The selected publication account changed.');};
            ownerAssert();const key=await readKey();
            const announcement=normalizeDocumentAnnouncement({version:1,id:'urn:uuid:'+window.crypto.randomUUID(),
                document:{id:target.docId,server:target.server,title:target.title,format:target.format},invitation:{link:target.link,role:target.mode},
                message:String(message||''),publishedAt:new Date().toISOString(),author:{did:_currentAuthorDid(),name:session.username}});
            operation.announcement=announcement;operation.accountInstance=account.instance;operation.account=account;operation.accountKey=selected.record.key;operation.accountSourceValue=selected.record.value;
            _documentAnnouncementAttempts.set(operationKey,operation);
            const receipt=await publishDocumentAnnouncement(operation,{
                assertCurrent:ownerAssert,
                validate:async()=>{const model=await readCollabV1Document({server:target.server,docId:target.docId,token:session.token},transport);ownerAssert();if(model.format!==target.format||(model.expiresAt!=null&&model.expiresAt<=Date.now()/1000))throw Error('The shared document format or expiry no longer permits this announcement.');const records=await listCollabInvitations({server:target.server,docId:target.docId,token:session.token},undefined,transport);ownerAssert();const locator=parseSharedInvitationLink(target.link);if(!records.some(record=>record.id===locator.invitationId&&record.role===target.mode&&record.revokedAt==null&&(record.expiresAt==null||record.expiresAt>Date.now()/1000)))throw Error('The selected invitation is no longer active. Reopen Share.');},
                save:async record=>{const encrypted=await encryptWithKey(key,JSON.stringify(record));ownerAssert();await C.storage.kv.put(C.keys.DOCUMENT_ANNOUNCEMENT_PREFIX+announcement.id,encrypted);},
                catalog:()=>_updatePagesCatalog(session.token,key,account,{assertSession:ownerAssert,throwOnError:true})
            });
            if(view.alive())view.result(receipt);
        }catch(error){if(operation.started)fail(Error('The announcement may already be public. Its saved source and any accepted publication were kept. Use Check published stream; do not repeat the write. '+error.message));else fail(error);view.recovery(operation.catalogReceipt);}
        finally{busy=false;view.busy(false,!!operation.started);}
    };
    view.mount(target,accounts.map(({record,data})=>({key:record.key,label:data.title||data.instance})),{publish,check,repair,update});
    if(operation.started){view.busy(false,true);view.message('This selected link already has a publication attempt in this session. Check the public stream; no write was repeated.');view.recovery(operation.catalogReceipt);}
    return true;
}

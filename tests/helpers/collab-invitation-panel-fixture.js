function invitationPanelFixture(options={}) {
    const remote=options.remote||{hosted:true,rows:[]},records=options.records||new Map(),calls=[],states=[],copied=[],sent=[],posted=[],behavior={};
    let valid=true,chatValid=true,sequence=0;
    const target={docId:'owner/document',server:'wss://collab.invalid',title:'<literal> document',editorName:'Collab',editorType:'collab',format:'richtext',discussion:'Discussion',
        document:{id:'owner/document',format:'richtext',title:'<literal> document',accessPolicy:'invitation-v1',hostedEditingEnabled:true,expiresAt:null},
        capabilities:{invitation:{supported:true,roles:['read','edit']},hostedEditingPolicy:true,hostedReaders:['richtext'],hostedEditors:['richtext']}};
    if(options.format){target.format=options.format;target.document.format=options.format;}
    const show=root=>{document.getElementById('generic-modal')?.remove();const modal=document.createElement('div');modal.id='generic-modal';modal.appendChild(root);document.body.appendChild(modal);};
    const controller=createCollabInvitationController(target,{
        records,writeKey:'original-session-document',current:()=>valid,contextCurrent:()=>valid,
        readDocument:async(value,current)=>{current();calls.push(['read']);if(behavior.read)await behavior.read();current();return{...target.document,hostedEditingEnabled:remote.hosted};},
        list:async(value,operationId,current)=>{current();calls.push(['list',operationId]);return structuredClone(operationId?remote.rows.filter(row=>row.operationId===operationId):remote.rows);},
        proof:async()=>{calls.push(['proof']);if(behavior.proof)await behavior.proof();return{operationId:'operation-'+(++sequence),secret:'private-secret-'+sequence,secretHash:'private-hash-'+sequence};},
        create:async(value,payload,op,current)=>{current();calls.push(['create',structuredClone(payload)]);op.receipt='uncertain';
            const record={id:'invite-'+(remote.rows.length+1),documentId:target.docId,role:payload.role,subject:{type:'link'},operationId:payload.operationId,createdAt:1,expiresAt:null,revokedAt:null};
            remote.rows.push(record);if(behavior.createLost)throw Error('Creation result unconfirmed. Check current settings.');
            if(behavior.create)await behavior.create();op.receipt='accepted';return structuredClone(record);},
        invitationLink:(record,proof)=>'https://collab.invalid/share/'+record.id+'#key='+proof.secret,
        revoke:async(value,id,op,current)=>{current();calls.push(['revoke',id]);op.receipt='uncertain';remote.rows.find(row=>row.id===id).revokedAt=10;if(behavior.revokeLost)throw Error('Revocation result unconfirmed.');op.receipt='accepted';},
        policy:async(value,enabled,op,current)=>{current();calls.push(['policy',enabled]);op.receipt='uncertain';remote.hosted=enabled;if(behavior.policyLost)throw Error('Setting result unconfirmed.');op.receipt='accepted';return null;},
        open:async(link,current)=>{if(!current())return false;calls.push(['open',link]);if(behavior.open)return behavior.open();return true;},
        copy:async(link,current)=>{if(current())copied.push(link);},chatCurrent:()=>chatValid,chat:invite=>{sent.push(invite);return behavior.chatReceipt || true;},post:invite=>posted.push(invite),state:value=>states.push(structuredClone(value))
    },createCollabInvitationView(document,show));
    const modal=()=>document.getElementById('generic-modal');
    const buttons=label=>Array.from(modal().querySelectorAll('button')).filter(button=>button.textContent===label);
    return{controller,target,remote,records,calls,states,copied,sent,posted,behavior,buttons,modal,
        expire:()=>{valid=false;},changeChat:()=>{chatValid=false;},dispose:()=>controller.dispose()};
}
async function runInvitationPanelChecks(check) {
    const f=invitationPanelFixture();
    await f.controller.load();
    check(f.calls.map(call=>call[0]).join()==='read,list','opening only reads metadata/list');
    check(!f.modal().querySelector('code')&&f.modal().textContent.includes('No invitation links'),'opening creates no invitation or secret');
    check(f.modal().textContent.includes('<literal>')&&!f.modal().querySelector('literal'),'document title rendered literally');
    await f.controller.create('read');
    check(f.calls.filter(call=>call[0]==='create').length===1&&f.remote.rows[0].role==='read','explicit reading-link action creates one reading grant');
    check(f.modal().querySelector('code').textContent.includes('#key=private-secret-1'),'accepted link contains original retained proof');
    const create=f.calls.find(call=>call[0]==='create')[1];
    check(create.subjectType==='link'&&create.secretHash==='private-hash-1'&&!('secret'in create),'create sends hash and role, never secret');
    await f.buttons('Copy')[0].onclick();f.buttons('Chat')[0].onclick();f.buttons('Post')[0].onclick();
    check(f.copied.length===1&&f.sent.length===1&&f.posted.length===1,'accepted link reuses Copy/Chat/Post handoffs');
    check(f.sent[0].mode==='read'&&f.posted[0].mode==='read'&&f.sent[0].link===f.copied[0],'announcement receives only chosen reading authority');
    check(!JSON.stringify(f.states).includes('private-secret')&&!JSON.stringify(f.states).includes('private-hash'),'public progress excludes invitation secret/hash');
    f.changeChat();f.buttons('Chat')[0].onclick();check(f.sent.length===1,'changed discussion cannot receive old invite');
    const copy=f.buttons('Copy')[0];f.expire();await copy.onclick();check(f.copied.length===1,'expired original document cannot copy from old controls');f.dispose();

    const lost=invitationPanelFixture();await lost.controller.load();lost.behavior.createLost=true;
    check(await lost.controller.create('edit')===false,'lost create response reports uncertainty');
    check(lost.remote.rows.length===1&&lost.buttons('Create editing link')[0].disabled,'uncertain result blocks another create');
    await lost.controller.create('edit');check(lost.calls.filter(call=>call[0]==='create').length===1,'uncertain create never automatically repeats');
    const remote=lost.remote,records=lost.records;lost.dispose();
    const rebuilt=invitationPanelFixture({remote,records});await rebuilt.controller.load();
    check(rebuilt.calls.every(call=>call[0]!=='proof'&&call[0]!=='create'),'rebuilt panel reconciles using reads, not another proof/write');
    check(rebuilt.modal().querySelector('code').textContent.endsWith('#key=private-secret-1'),'operation lookup recovers original link from private retained proof');
    rebuilt.behavior.revokeLost=true;const id=remote.rows[0].id;await rebuilt.controller.revoke(id);
    check(rebuilt.buttons('Copy')[0].disabled&&remote.rows[0].revokedAt===10,'uncertain revoke blocks announcing a possibly revoked link');
    const revokeCount=rebuilt.calls.filter(call=>call[0]==='revoke').length;await rebuilt.controller.load();
    check(rebuilt.calls.filter(call=>call[0]==='revoke').length===revokeCount&&!rebuilt.modal().querySelector('code'),'settings check confirms revocation without another delete');rebuilt.dispose();

    const existing=invitationPanelFixture({remote:{hosted:true,rows:[{id:'old',documentId:'owner/document',role:'edit',operationId:'old-op',createdAt:1,expiresAt:null,revokedAt:null}]}});
    await existing.controller.load();
    check(!existing.modal().querySelector('code')&&existing.buttons('Revoke link').length===1,'server-listed invitation without retained secret is revocable but not copied');
    existing.behavior.policyLost=true;await existing.controller.policy(false);
    check(existing.remote.hosted===false&&existing.buttons('Create reading link')[0].disabled,'uncertain policy change holds controls');
    const policies=existing.calls.filter(call=>call[0]==='policy').length;await existing.controller.load();
    check(existing.calls.filter(call=>call[0]==='policy').length===policies&&!existing.buttons('Create reading link')[0].disabled,'policy observation recovers without replay');existing.dispose();

    const opener=invitationPanelFixture({format:'slides'});await opener.controller.load();await opener.controller.create('read');
    check(opener.buttons('Read in CList').length===1,'reading invitation offers Read in CList');
    await opener.buttons('Read in CList')[0].onclick();
    check(opener.calls.filter(call=>call[0]==='open')[0][1].includes('#key=private-secret-1')&&!opener.modal(),'Open passes exact reading invitation and closes after accepted opening');opener.dispose();
    const failed=invitationPanelFixture();await failed.controller.load();await failed.controller.create('read');failed.behavior.open=()=>{throw Error('Test opening failure')};
    await failed.buttons('Read in CList')[0].onclick();check(failed.modal().textContent.includes('Test opening failure'),'opening failure remains visible in panel');
    const retired=failed.buttons('Read in CList')[0];failed.expire();await retired.onclick();check(failed.calls.filter(call=>call[0]==='open').length===1,'expired reading controls cannot open');failed.dispose();
    const editing=invitationPanelFixture();await editing.controller.load();await editing.controller.create('edit');check(editing.buttons('Read in CList').length===0,'editing invitation has no read-only opening action');editing.dispose();

    const gate={};gate.promise=new Promise(resolve=>gate.resolve=resolve);
    const waiting=invitationPanelFixture();await waiting.controller.load();waiting.behavior.proof=()=>gate.promise;
    const first=waiting.controller.create('edit'),second=waiting.controller.create('edit');
    check(await second===false&&waiting.calls.filter(call=>call[0]==='proof').length===1,'duplicate clicks share one pending preparation');
    waiting.expire();gate.resolve();await first;
    check(waiting.calls.every(call=>call[0]!=='create'),'expired proof preparation dispatches no write');waiting.dispose();
}

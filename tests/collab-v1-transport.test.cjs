const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const plain=value=>JSON.parse(JSON.stringify(value));
const doc=(id='did:key:owner/notes & symbols')=>({id,format:'richtext',title:'Notes',accessPolicy:'invitation-v1',
    hostedEditingEnabled:true,expiresAt:null,createdAt:1,updatedAt:2});
const invitation=(documentId=doc().id)=>({id:'invitation-one',documentId,role:'edit',subject:{type:'link'},
    createdAt:1,expiresAt:null,revokedAt:null,operationId:'operation-one'});
const response=(body,status=200)=>({ok:status>=200&&status<300,status,json:async()=>body});
const gate=()=>{let resolve;const promise=new Promise(done=>{resolve=done;});return{promise,resolve};};
function setup(){
    let current=true;
    const requests=[],context=vm.createContext({URL,Uint8Array,btoa,atob});
    const utilities=fs.readFileSync('js/core/utilities.js','utf8'),start=utilities.indexOf('function base64UrlEncode('),end=utilities.indexOf('// ============================================================================',start);
    vm.runInContext(utilities.slice(start,end),context);
    vm.runInContext(fs.readFileSync('js/services/collab/collab_share_requests.js','utf8'),context);
    const target={server:'wss://selected.invalid',docId:doc().id,token:'captured-owner-token'};
    const deps={assertCurrent(){if(!current)throw Error('Expired target');},restBase:server=>server.replace(/^wss:/,'https:'),
        fetch:async(url,init)=>{requests.push({url,init});return response(doc());}};
    return{context,target,deps,requests,expire(){current=false;}};
}

test('owner metadata and legacy preflight capture exact encoded target and never fall back on failure',async()=>{
    const f=setup(),pending=gate();f.deps.signal=new AbortController().signal;
    f.deps.fetch=async(url,init)=>{f.requests.push({url,init});return pending.promise;};
    const original=f.target.docId,read=f.context.readCollabV1Document(f.target,f.deps);
    f.target.docId='replacement';f.target.token='replacement-token';pending.resolve(response(doc(original)));
    assert.equal((await read).id,original);assert.equal(f.requests.length,1);
    assert.equal(f.requests[0].url,'https://selected.invalid/api/v1/documents/'+encodeURIComponent(original));
    assert.equal(f.requests[0].init.headers.Authorization,'Bearer captured-owner-token');
    assert.equal(f.requests[0].init.cache,'no-store');assert.equal(f.requests[0].init.redirect,'error');assert.equal(f.requests[0].init.signal,f.deps.signal);
    f.deps.fetch=async(url,init)=>{f.requests.push({url,init});return response({},401);};
    await assert.rejects(f.context.readCollabV1Document(f.target,f.deps),error=>error.status===401&&error.code==='CollabV1HTTP401');
    assert.equal(f.requests.length,2,'401 dispatches no legacy request or retry');
    f.deps.fetch=async(url,init)=>{f.requests.push({url,init});return response({id:f.target.docId,allow_anonymous:false});};
    assert.equal((await f.context.readCollabLegacyDocument(f.target,f.deps)).id,'replacement');
    assert.match(f.requests.at(-1).url,/\/api\/documents\/replacement$/);
});

test('owner operations reject invocation with an invitation credential before any request',async()=>{
    const f=setup();f.target.token='clist-invite-v1:{"secret":"must-not-send"}';
    await assert.rejects(f.context.readCollabV1Document(f.target,f.deps),/Owner authorization/);
    assert.equal(f.requests.length,0);
    f.target.token='owner';f.target.server='https://user:password@selected.invalid';
    await assert.rejects(f.context.readCollabV1Document(f.target,f.deps),/Invalid collaboration server/);
    assert.equal(f.requests.length,0);
});

test('document creation captures whitelisted parameters and acceptance survives a stale owner',async()=>{
    const f=setup(),pending=gate(),receipt={};
    const payload={id:f.target.docId,operationId:'create-document',format:'richtext',title:'Notes',hostedEditingEnabled:true,expiresAt:null,secret:'not-in-body'};
    f.deps.fetch=async(url,init)=>{f.requests.push({url,init});return pending.promise;};
    const operation=f.context.createCollabV1Document(f.target,payload,receipt,f.deps);
    assert.equal(receipt.receipt,'uncertain');payload.title='newer';f.expire();pending.resolve(response(doc(),201));
    await assert.rejects(operation,/Expired target/);assert.equal(receipt.receipt,'accepted');
    const sent=JSON.parse(f.requests[0].init.body);assert.equal(sent.title,'Notes');assert.equal(sent.operationId,'create-document');assert.equal('secret'in sent,false);
    assert.equal(f.requests.length,1);
});

test('accepted document creation with an invalid result is not reported as a rejected write',async()=>{
    const f=setup(),receipt={};f.deps.fetch=async()=>response({...doc(),id:'other'},201);
    await assert.rejects(f.context.createCollabV1Document(f.target,{id:f.target.docId,operationId:'create'},receipt,f.deps),/Invalid collaboration response/);
    assert.equal(receipt.receipt,'accepted');
});

test('uncertain transport, server error and definite rejection retain distinct write receipts without replay',async()=>{
    for(const [kind,expected,status]of [['network','uncertain',0],['server','uncertain',503],['rejected','rejected',403]]){
        const f=setup(),receipt={};let calls=0;
        f.deps.fetch=async()=>{calls++;if(kind==='network')throw Error('secret-url-must-not-echo');return response({error:'secret-url-must-not-echo'},status);};
        await assert.rejects(f.context.updateCollabV1Document(f.target,{hostedEditingEnabled:false},receipt,f.deps),error=>{
            assert.equal(error.message.includes('secret-url-must-not-echo'),false);return true;
        });
        assert.equal(receipt.receipt,expected);assert.equal(calls,1);
    }
});

test('patch and revoke accept empty successful responses and cannot alter format or issue groups',async()=>{
    const f=setup(),receipt={};
    f.deps.fetch=async(url,init)=>{f.requests.push({url,init});return{ok:true,status:204,json(){throw Error('must-not-read-empty-response');}};};
    assert.equal(await f.context.updateCollabV1Document(f.target,{hostedEditingEnabled:false},receipt,f.deps),null);
    assert.equal(receipt.receipt,'accepted');assert.deepEqual(JSON.parse(f.requests[0].init.body),{hostedEditingEnabled:false});
    assert.equal(await f.context.revokeCollabInvitation(f.target,'invitation/one',receipt,f.deps),null);
    assert.equal(f.requests[1].init.method,'DELETE');assert.match(f.requests[1].url,/invitations\/invitation%2Fone$/);
    await assert.rejects(f.context.updateCollabV1Document(f.target,{format:'latex'},receipt,f.deps),/Invalid document update/);
    await assert.rejects(f.context.createCollabInvitation(f.target,{operationId:'x',role:'edit',subjectType:'group',secretHash:'A'.repeat(43)},receipt,f.deps),/Invalid invitation creation/);
    assert.equal(f.requests.length,2);
});

test('invitation creation never sends the secret and validates document role and operation binding',async()=>{
    const f=setup(),receipt={};
    f.deps.fetch=async(url,init)=>{f.requests.push({url,init});return response(invitation(),201);};
    const payload={operationId:'operation-one',role:'edit',subjectType:'link',secretHash:'A'.repeat(43),expiresAt:null};
    assert.deepEqual(plain(await f.context.createCollabInvitation(f.target,payload,receipt,f.deps)),invitation());
    assert.equal(receipt.receipt,'accepted');assert.equal(JSON.parse(f.requests[0].init.body).secretHash,'A'.repeat(43));
    f.deps.fetch=async()=>response({...invitation(),role:'read'},201);
    await assert.rejects(f.context.createCollabInvitation(f.target,payload,receipt,f.deps),/Invalid collaboration response/);
    assert.equal(receipt.receipt,'accepted');
    f.deps.fetch=async()=>response({...invitation(),secretHash:'leaked'},201);
    await assert.rejects(f.context.createCollabInvitation(f.target,payload,receipt,f.deps),/Invalid collaboration response/);
});

test('operation lookup filters and validates the exact original invitation without another write',async()=>{
    const f=setup();f.deps.fetch=async(url,init)=>{f.requests.push({url,init});return response([invitation()]);};
    const list=await f.context.listCollabInvitations(f.target,'operation-one',f.deps);
    assert.equal(list.length,1);assert.match(f.requests[0].url,/\?operationId=operation-one$/);assert.equal(f.requests[0].init.method,'GET');
    f.deps.fetch=async()=>response([{...invitation(),operationId:'another'}]);
    await assert.rejects(f.context.listCollabInvitations(f.target,'operation-one',f.deps),/Invalid collaboration response/);
    f.deps.fetch=async()=>response([invitation(),invitation()]);
    await assert.rejects(f.context.listCollabInvitations(f.target,null,f.deps),/Invalid collaboration response/);
});

test('invitation resolve uses the exact encoded HTTP envelope and never ambient owner authorization',async()=>{
    const f=setup(),locator={origin:'https://selected.invalid',invitationId:'invitation-one',secret:'A'.repeat(43),token:'ambient-owner'};
    f.deps.token='ambient-owner';
    f.deps.fetch=async(url,init)=>{f.requests.push({url,init});return response({contractVersion:1,document:doc(),role:'read',wsUrl:'wss://selected.invalid',hostedEditingEnabled:true});};
    const resolved=await f.context.resolveCollabInvitation(locator,f.deps);
    assert.equal(resolved.role,'read');assert.equal(resolved.document.id,doc().id);
    const header=f.requests[0].init.headers.Authorization;assert.ok(header.startsWith('CListInvitation '));
    assert.deepEqual(JSON.parse(Buffer.from(header.slice('CListInvitation '.length),'base64url').toString('utf8')),
        {version:1,invitationId:'invitation-one',secret:'A'.repeat(43)});
    assert.equal(JSON.stringify(f.requests[0].init).includes('ambient-owner'),false);assert.equal(f.requests[0].url.includes(locator.secret),false);
    assert.equal(JSON.stringify(resolved).includes(locator.secret),false);assert.equal(f.requests[0].init.redirect,'error');
});

test('invitation resolve never retries expiry/auth failures and rejects mismatched hosted metadata or unsafe socket URLs',async()=>{
    const f=setup(),locator={origin:'https://selected.invalid',invitationId:'invitation-one',secret:'A'.repeat(43)};
    f.deps.fetch=async(url,init)=>{f.requests.push({url,init});return response({error:locator.secret},410);};
    await assert.rejects(f.context.resolveCollabInvitation(locator,f.deps),error=>error.status===410&&!error.message.includes(locator.secret));
    assert.equal(f.requests.length,1);
    for(const body of [
        {contractVersion:1,document:doc(),role:'admin',wsUrl:'wss://selected.invalid',hostedEditingEnabled:true},
        {contractVersion:1,document:doc(),role:'read',wsUrl:'wss://user:password@selected.invalid',hostedEditingEnabled:true},
        {contractVersion:1,document:doc(),role:'read',wsUrl:'wss://selected.invalid',hostedEditingEnabled:false}
    ]){f.deps.fetch=async()=>response(body);await assert.rejects(f.context.resolveCollabInvitation(locator,f.deps),/Invalid collaboration response/);}
});

test('stale read guards stop JSON processing and malformed JSON never leaks server data',async()=>{
    const f=setup();let jsonCalls=0;
    f.deps.fetch=async()=>{f.expire();return{ok:true,status:200,json:async()=>{jsonCalls++;return doc();}};};
    await assert.rejects(f.context.readCollabV1Document(f.target,f.deps),/Expired target/);assert.equal(jsonCalls,0);
    const g=setup();g.deps.fetch=async()=>({ok:true,status:200,json:async()=>{throw Error('secret-raw-response');}});
    await assert.rejects(g.context.readCollabV1Document(g.target,g.deps),error=>error.code==='CollabV1ResponseError'&&!error.message.includes('secret-raw-response'));
});

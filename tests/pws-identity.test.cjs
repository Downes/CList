const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const {webcrypto: crypto} = require('node:crypto');
const {scriptPath} = require('./helpers/script-paths.cjs');
const recordKey = '_pws_identity_key';

async function fixture() {
    const key = await crypto.subtle.generateKey({name:'AES-GCM',length:256}, false, ['encrypt','decrypt']);
    const rows = new Map();
    let token = 'alice-token', cookieUser = 'alice', encKey = key;
    const writes = [];
    const CList = {config:{flaskSiteUrl:'https://store.invalid'}, defaults:{PWS:'https://spaces.fixture.invalid',KVSTORE:'https://store.invalid'}, state:{username:'alice', authEpoch:1},
        keys:{ACCESS_TOKEN:'token',USERNAME:'user'}, storage:{mode:'remote',kv:{
            get: async name => rows.has(name) ? {key:name,value:rows.get(name)} : null,
            add: async (name,value) => {
                writes.push(name);
                if (rows.has(name)) throw Object.assign(new Error('Exists'),{code:'AlreadyExists'});
                rows.set(name,value);
            },
        }}};
    const c = vm.createContext({window:{CList,crypto},crypto,TextEncoder,TextDecoder,URL,atob,btoa,
        getSiteSpecificCookie:(_site,name)=>name==='token'?token:cookieUser, getEncKey:async()=>encKey});
    const utilities = readFileSync(scriptPath('utilities.js'),'utf8');
    vm.runInContext(utilities.match(/function base64UrlDecodeToBytes\(str\) \{[\s\S]*?\n\}/)[0],c);
    for(const script of ['crypto_utils.js','pws_identity.js']) vm.runInContext(readFileSync(scriptPath(script),'utf8'),c);
    return {c,key,rows,writes,CList,token:v=>token=v,cookieUser:v=>cookieUser=v,encKey:v=>encKey=v,
        storage:()=>c.capturePwsIdentityStorage(),ensure:()=>c.ensurePwsIdentity(c.capturePwsIdentityStorage()),read:()=>c.readPwsIdentity(c.capturePwsIdentityStorage())};
}

test('explicit setup stores one encrypted dedicated key and recovers the same DID and signing authority',async()=>{
    const f=await fixture();
    f.rows.set('_did_identity_key','unrelated primary identity ciphertext');
    assert.equal(await f.read(),null);
    assert.deepEqual(f.writes,[]);
    const first=await f.ensure(), saved=f.rows.get(recordKey);
    assert.match(first.did,/^did:key:z6Mk[1-9A-HJ-NP-Za-km-z]+$/);
    assert.equal(first.keyId,first.did+'#'+first.did.slice(8));
    assert.deepEqual(Object.keys(first).sort(),['did','keyId','sign','signProofBytes']);
    assert.ok(!saved.includes('"d"')&&!saved.includes(first.did));
    const recovered=await f.read();
    const again=await f.ensure();
    assert.equal(recovered.did,first.did);assert.equal(again.did,first.did);
    assert.deepEqual(f.writes,[recordKey]);
    const jwk=JSON.parse(await f.c.decryptWithKey(f.key,saved));
    const publicKey=await crypto.subtle.importKey('jwk',{kty:'OKP',crv:'Ed25519',x:jwk.x},'Ed25519',false,['verify']);
    const signature=await recovered.sign('signed PWS request');
    assert.equal(await crypto.subtle.verify('Ed25519',publicKey,Buffer.from(signature,'base64'),new TextEncoder().encode('signed PWS request')),true);
    assert.equal(f.rows.get('_did_identity_key'),'unrelated primary identity ciphertext');
});

test('concurrent add-if-absent never replaces the winning identity',async()=>{
    const f=await fixture();
    const [a,b]=await Promise.all([f.ensure(),f.ensure()]);
    assert.equal(a.did,b.did);
    assert.equal((await f.read()).did,a.did);
    assert.equal(f.rows.size,1);
});

test('wrong encryption key, corrupt ciphertext and storage read failures do not generate a replacement',async()=>{
    const f=await fixture();await f.ensure();const saved=f.rows.get(recordKey);
    f.encKey(await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']));
    await assert.rejects(f.ensure());assert.equal(f.rows.get(recordKey),saved);
    f.encKey(f.key);f.rows.set(recordKey,'not valid ciphertext');await assert.rejects(f.ensure());
    f.CList.storage.kv.get=async()=>{throw new Error('Store unavailable');};
    await assert.rejects(f.ensure(),/Store unavailable/);
    assert.deepEqual(f.writes,[recordKey]);
});

test('uncertain write stops; an explicit subsequent read recovers accepted key without retry',async()=>{
    const f=await fixture();const add=f.CList.storage.kv.add;
    f.CList.storage.kv.add=async(...args)=>{await add(...args);throw new Error('connection lost');};
    await assert.rejects(f.ensure(),/storage was not confirmed/);
    assert.equal(f.writes.length,1);
    const recovered=await f.read();assert.match(recovered.did,/^did:key:/);
    assert.equal((await f.ensure()).did,recovered.did);assert.equal(f.writes.length,1);
});

test('stale session or account changes stop generation and invalidate retained signer',async()=>{
    const f=await fixture();const storage=f.storage();
    const generate=f.c.generateIdentityKeyPair;let release,started;
    const gate=new Promise(resolve=>release=resolve), ready=new Promise(resolve=>started=resolve);
    f.c.generateIdentityKeyPair=async()=>{started();await gate;return generate();};
    const attempt=f.c.ensurePwsIdentity(storage);await ready;f.CList.state.authEpoch++;release();
    await assert.rejects(attempt,/session changed/);assert.equal(f.writes.length,0);
    f.c.generateIdentityKeyPair=generate;const signer=await f.ensure();
    f.cookieUser('bob');await assert.rejects(signer.sign('request'),/session changed/);
    await assert.rejects(async()=>f.storage(),/session changed/);
});

test('old signer cannot sign after key removal or account scope changes',async()=>{
    for(const change of ['key','mode','token','server','user']){
        const f=await fixture(), signer=await f.ensure();
        if(change==='key')f.rows.delete(recordKey);
        if(change==='mode')f.CList.storage.mode='local';
        if(change==='token')f.token('changed');
        if(change==='server')f.CList.config.flaskSiteUrl='https://other.invalid';
        if(change==='user')f.CList.state.username='bob';
        await assert.rejects(signer.sign('request'),/changed/);
    }
});

test('real dedicated PWS did:key verifies a consent proof without any resolver',async()=>{
    const f=await fixture(),signer=await f.ensure();
    const other=await fixture(),otherSigner=await other.ensure();
    const text=JSON.stringify(['clist-pws-share-consent-v1','recipient','sender','invitation','challenge',signer.did]);
    const signature=await signer.sign(text);
    assert.equal(await f.c.verifyPwsIdentityProof(signer.did,text,signature),true);
    assert.equal(await f.c.verifyPwsIdentityProof(otherSigner.did,text,signature),false);
    assert.equal(await f.c.verifyPwsIdentityProof(signer.did,text+'changed',signature),false);
    assert.equal(await f.c.verifyPwsIdentityProof('did:web:hostile.invalid',text,signature),false);
    assert.equal(await f.c.verifyPwsIdentityProof(signer.did,text,'bad'),false);
});


test('synthetic grant proof is independently verifiable, exact and tamper resistant',async()=>{
    const a=await fixture(),b=await fixture(),owner=await a.ensure(),recipient=await b.ensure();
    for(const name of ['pws_transport.js','pws_delegation.js'])vm.runInContext(readFileSync(scriptPath(name),'utf8'),a.c);
    const space='https://spaces.fixture.invalid/space/example/';
    const url=space+'clist-shared/private-test-12345678-1234-4123-8123-123456789abc.html';
    const grant=await a.c.pwsBuildTestGrant(owner,recipient.did,url);
    const result=await a.c.pwsValidateTestGrant(grant,recipient.did);
    assert.equal(result.owner,owner.did);assert.equal(result.space,space);
    assert.equal(grant.allowedAction.join(),'GET');
    await assert.rejects(a.c.pwsBuildTestGrant(owner,owner.did,url),/different/);
    await assert.rejects(a.c.pwsBuildTestGrant(owner,recipient.did,url.replace('spaces.fixture.invalid','evil.invalid')),/target/);
    await assert.rejects(a.c.pwsValidateTestGrant({...grant,allowedAction:['PUT']},recipient.did),/scope/);
    await assert.rejects(a.c.pwsValidateTestGrant({...grant,invocationTarget:url.replace('12345678','12345679')},recipient.did),/signature/);
    await assert.rejects(a.c.pwsValidateTestGrant(grant,owner.did),/scope/);
    await assert.rejects(a.c.pwsValidateTestGrant({...grant,extra:'bad'},recipient.did),/Malformed/);
    const data=await a.c.pwsGrantHash(Object.fromEntries(Object.entries(grant).filter(([k])=>k!=='proof')),Object.fromEntries(Object.entries(grant.proof).filter(([k])=>k!=='proofValue')));
    const key=JSON.parse(await a.c.decryptWithKey(a.key,a.rows.get(recordKey)));
    const publicKey=await crypto.subtle.importKey('jwk',{kty:'OKP',crv:'Ed25519',x:key.x},'Ed25519',false,['verify']);
    const signature=a.c.pwsGrantDecode(grant.proof.proofValue.slice(1));
    assert.equal(await crypto.subtle.verify('Ed25519',publicKey,signature,data),true);
    a.token('changed');await assert.rejects(owner.signProofBytes(data),/session changed/);
});

test('grant invocation explicitly checks root, neighbor, collection and conditional write; invalid grant cannot fetch',async()=>{
    const a=await fixture(),b=await fixture(),owner=await a.ensure(),recipient=await b.ensure();
    for(const name of ['pws_transport.js','pws_private_storage.js','pws_delegation.js'])vm.runInContext(readFileSync(scriptPath(name),'utf8'),b.c);
    for(const name of ['URL','Response','Blob','CompressionStream'])b.c[name]=globalThis[name];
    // Build within the owner's realm (its bytes cannot be passed as a signer input from another realm).
    for(const name of ['pws_transport.js','pws_delegation.js'])vm.runInContext(readFileSync(scriptPath(name),'utf8'),a.c);
    const space='https://spaces.fixture.invalid/space/example/',prefix=space+'clist-shared/private-test-';
    const url=prefix+'12345678-1234-4123-8123-123456789abc.html',neighbor=prefix+'12345679-1234-4123-8123-123456789abc.html';
    const capability=await a.c.pwsBuildTestGrant(owner,recipient.did,url);
    b.c.pwsRequireOwner=async(_deps,did)=>{assert.equal(did,recipient.did);return recipient;};
    const calls=[],body=vm.runInContext('PWS_PRIVATE_TEST_BODY',b.c);
    let deny=false;
    const deps={assert(){},fetch:async(target,init)=>{
        calls.push({target,init});assert.equal(init.credentials,'omit');assert.equal(init.redirect,'error');assert.equal(init.referrerPolicy,'no-referrer');assert.ok(!init.headers['X-CList-Authorization']);
        return init.method==='GET'&&target===url&&init.headers['Capability-Invocation'].startsWith('zcap capability=')&&!deny?new Response(body,{status:200,headers:{'Content-Type':'text/html'}}):new Response('',{status:404});
    }};
    await assert.rejects(b.c.pwsCheckTestGrant({capability,neighbor:'https://evil.invalid/'},recipient.did,deps),/target/);
    await assert.rejects(b.c.pwsCheckTestGrant({capability:{...capability,allowedAction:['PUT']},neighbor},recipient.did,deps),/scope/);
    assert.equal(calls.length,0);
    assert.equal((await b.c.pwsCheckTestGrant({capability,neighbor},recipient.did,deps)).allowed,true);
    assert.deepEqual(calls.map(c=>[c.init.method,c.target]),[['GET',url],['GET',url],['GET',neighbor],['GET',space+'clist-shared/'],['PUT',url]]);
    assert.equal(calls[4].init.headers['If-None-Match'],'*');
    const encoded=calls[1].init.headers['Capability-Invocation'].match(/capability="([^"]+)"/)[1];
    assert.deepEqual(JSON.parse(require('node:zlib').gunzipSync(Buffer.from(encoded,'base64url'))),JSON.parse(JSON.stringify(capability)));
    deny=true;calls.length=0;assert.equal((await b.c.pwsCheckTestGrant({capability,neighbor},recipient.did,deps)).allowed,false);assert.equal(calls.length,2);
});

test('revocation is signed only for the selected grant and mismatched owner or recipient cannot write',async()=>{
    const a=await fixture(),b=await fixture(),owner=await a.ensure(),recipient=await b.ensure();
    a.c.URL=URL;
    for(const name of ['pws_transport.js','pws_private_storage.js','pws_delegation.js'])vm.runInContext(readFileSync(scriptPath(name),'utf8'),a.c);
    const space='https://spaces.fixture.invalid/space/example/',url=space+'clist-shared/private-test-12345678-1234-4123-8123-123456789abc.html';
    const capability=await a.c.pwsBuildTestGrant(owner,recipient.did,url),receipt={capability};
    const account={instance:space,pwsOwnerDid:owner.did,pwsStage:'connected'};
    a.c.pwsReadSavedAccount=async()=>({data:account});a.c.pwsRequireOwner=async()=>owner;
    const calls=[],deps={assert(){},fetch:async(target,init)=>{calls.push({target,init});return {status:204};}};
    await assert.rejects(a.c.pwsIssueTestGrant(account,owner.did,deps),/different/);
    await assert.rejects(a.c.pwsRevokeTestGrant({...account,pwsOwnerDid:recipient.did},receipt,deps),/belong/);
    assert.equal(calls.length,0);
    await a.c.pwsRevokeTestGrant(account,receipt,deps);
    assert.equal(calls.length,1);assert.equal(calls[0].target,space+'zcaps/revocations/'+encodeURIComponent(capability.id));
    assert.equal(calls[0].init.method,'POST');assert.equal(calls[0].init.headers['Capability-Invocation'],'zcap id="urn:zcap:root:'+encodeURIComponent(space)+'",action="POST"');
    assert.deepEqual(JSON.parse(calls[0].init.body),JSON.parse(JSON.stringify(capability)));
});


test('Open uses one exact delegated GET, rejects altered response and local expiry, never invokes diagnostics',async()=>{
    const a=await fixture(),b=await fixture(),owner=await a.ensure(),recipient=await b.ensure();
    for(const c of [a.c,b.c]){
        for(const name of ['URL','Response','Blob','CompressionStream'])c[name]=globalThis[name];
        for(const name of ['pws_transport.js','pws_private_storage.js','pws_delegation.js'])vm.runInContext(readFileSync(scriptPath(name),'utf8'),c);
    }
    const url='https://spaces.fixture.invalid/space/example/clist-shared/private-test-12345678-1234-4123-8123-123456789abc.html';
    const capability=await a.c.pwsBuildTestGrant(owner,recipient.did,url);
    b.c.pwsRequireOwner=async(_deps,did)=>{assert.equal(did,recipient.did);return recipient;};
    const calls=[],body=vm.runInContext('PWS_PRIVATE_TEST_BODY',b.c);
    let status=200,content=body,type='text/html',current=true;
    const deps={assert(){if(!current)throw Error('stale operation');},fetch:async(target,init)=>{
        calls.push({target,init});assert.equal(target,url);assert.equal(init.method,'GET');assert.equal(init.credentials,'omit');assert.equal(init.redirect,'error');assert.equal(init.referrerPolicy,'no-referrer');
        assert.match(init.headers['Capability-Invocation'],/^zcap capability=/);assert.equal(init.body,undefined);
        return new Response(content,{status,headers:{'Content-Type':type}});
    }};
    const opened=await b.c.pwsOpenTestGrant({capability},recipient.did,deps);
    assert.deepEqual(JSON.parse(JSON.stringify(opened)),{allowed:true,status:200,document:{title:'CList private storage test',text:'Synthetic test content. No personal data.'}});
    assert.equal(calls.length,1);
    content=body.replace('Synthetic','<img src="https://evil.invalid/">');await assert.rejects(b.c.pwsOpenTestGrant({capability},recipient.did,deps),/Unexpected synthetic document/);
    content=body.replace('Synthetic','Malicious!');await assert.rejects(b.c.pwsOpenTestGrant({capability},recipient.did,deps),/Unexpected synthetic document/);
    content=body;type='text/plain';await assert.rejects(b.c.pwsOpenTestGrant({capability},recipient.did,deps),/media type/);
    type='text/html';status=404;assert.equal((await b.c.pwsOpenTestGrant({capability},recipient.did,deps)).allowed,false);
    const count=calls.length;
    const expired=await a.c.pwsBuildTestGrant(owner,recipient.did,url,Date.now()-360000);
    assert.equal((await b.c.pwsOpenTestGrant({capability:expired},recipient.did,deps)).reason,'expired');
    await assert.rejects(b.c.pwsOpenTestGrant({capability},owner.did,deps),/scope/);
    assert.equal(calls.length,count);
    current=false;await assert.rejects(b.c.pwsOpenTestGrant({capability},recipient.did,deps),/stale/);assert.equal(calls.length,count);
});

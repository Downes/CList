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
    const CList = {config:{flaskSiteUrl:'https://store.invalid'}, state:{username:'alice', authEpoch:1},
        keys:{ACCESS_TOKEN:'token',USERNAME:'user'}, storage:{mode:'remote',kv:{
            get: async name => rows.has(name) ? {key:name,value:rows.get(name)} : null,
            add: async (name,value) => {
                writes.push(name);
                if (rows.has(name)) throw Object.assign(new Error('Exists'),{code:'AlreadyExists'});
                rows.set(name,value);
            },
        }}};
    const c = vm.createContext({window:{CList,crypto},crypto,TextEncoder,TextDecoder,atob,btoa,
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
    assert.deepEqual(Object.keys(first).sort(),['did','keyId','sign']);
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

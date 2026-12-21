const {scriptPath}=require('./helpers/script-paths.cjs');
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const { menuShellDocument } = require('./helpers/menu-shell-dom.cjs');
const ctx = vm.createContext({ document: menuShellDocument(), window: { CList: { state: {}, config: { flaskSiteUrl: 'https://store.invalid' }, keys: { ACCESS_TOKEN: 'fixture-token' } } }, URL, structuredClone, crypto: { randomUUID: () => 'control-fixture' }, console: { error() {}, warn() {} } });
for (const name of ['dynamicp2p_session_bridge', 'dynamicp2p_share_workflow', 'dynamicp2p_control_workflow', 'dynamicp2p_control_view', 'dynamicp2p_control', 'dynamicp2p']) vm.runInContext(fs.readFileSync(scriptPath(name + '.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync('tests/helpers/p2p-control-fixture.js', 'utf8'), ctx);
for (const [name, run] of vm.runInContext('p2pControlCases', ctx)) test(name, () => run((condition, message) => assert.ok(condition, message)));

test('public DID verification checks real Ed25519 proof, profile authority and request privacy', async()=>{
    const {generateKeyPairSync, sign, verify} = require('node:crypto');
    const {privateKey,publicKey}=generateKeyPairSync('ed25519'), jwk=publicKey.export({format:'jwk'});
    const did='did:web:peer.invalid:users:alice', method=did+'#key-1';
    ctx.packet={type:'identity-proof',sender:'peer',recipient:'self',offer:'offer',challenge:'nonce',did};
    const text=vm.runInContext('p2pIdentityProofText(packet)',ctx);
    ctx.packet.signature=sign(null,Buffer.from(text),privateKey).toString('base64url');
    let requests=[], profile={id:did,authentication:[method],verificationMethod:[{id:method,controller:did,publicKeyJwk:jwk}]};
    ctx.deps={fetch:async(url,options)=>{requests.push({url,options});return {ok:true,json:async()=>profile};},
        verify:(key,message,signature)=>verify(null,Buffer.from(message),require('node:crypto').createPublicKey({key,format:'jwk'}),Buffer.from(signature,'base64url'))};
    assert.equal(await vm.runInContext('verifyP2pPublicIdentity(packet,deps,()=>true)',ctx),true);
    assert.equal(requests[0].url,'https://peer.invalid/users/alice/did.json');
    assert.equal(requests[0].options.credentials,'omit');assert.equal(requests[0].options.referrerPolicy,'no-referrer');assert.equal(requests[0].options.redirect,'error');
    ctx.packet.type='admission-proof';
    assert.equal(await vm.runInContext('verifyP2pPublicIdentity(packet,deps,()=>true)',ctx),false);
    ctx.packet.signature=sign(null,Buffer.from(vm.runInContext('p2pIdentityProofText(packet)',ctx)),privateKey).toString('base64url');
    assert.equal(await vm.runInContext('verifyP2pPublicIdentity(packet,deps,()=>true)',ctx),true);
    assert.ok(vm.runInContext("p2pAdmissionProof(packet,'peer','self','offer','nonce')",ctx));
    assert.equal(vm.runInContext("p2pAdmissionProof(packet,'peer','self','other','nonce')",ctx),null);
    ctx.packet.recipient='other';
    assert.equal(await vm.runInContext('verifyP2pPublicIdentity(packet,deps,()=>true)',ctx),false);
    ctx.packet.recipient='self';profile={...profile,authentication:[]};
    assert.equal(await vm.runInContext('verifyP2pPublicIdentity(packet,deps,()=>true)',ctx),false);
    profile={...profile,id:'did:web:other.invalid:users:alice',authentication:[method]};
    assert.equal(await vm.runInContext('verifyP2pPublicIdentity(packet,deps,()=>true)',ctx),false);
});

test('two controllers exchange a real signed disclosure and Follow only after local decisions',async()=>{
    const {generateKeyPairSync,sign,verify,createPublicKey,randomUUID}=require('node:crypto');
    const create=vm.runInContext('createP2pControlController',ctx);
    const actualVerify=vm.runInContext('verifyP2pPublicIdentity',ctx);
    const {privateKey,publicKey}=generateKeyPairSync('ed25519'),did='did:web:alice.invalid:users:alice',method=did+'#key-1';
    const wire=[],requests=[],following=[],views={};
    function client(id,other,identity){
        const channel={peer:other,open:true};
        const resources={peer:{id},connections:{[other]:channel},knownPeers:new Set([other]),usernames:{},peerDids:{},peerPublicKeyJwks:{}};
        let claim, follow;
        const view={alive:()=>true,current:()=>true,event(){},error(error){throw error;},expire(){},busy(){},
            join(model,cb,share){return {text:model.username,share};},
            identityClaim(value,alias,action){claim={did:value,verify:action};return claim;},
            verified(handle,action){follow=action;},followed(){}};
        views[id]={claim:()=>claim,follow:()=>follow};
        const controller=create({current:()=>true,channelCurrent:c=>c===channel,resources:()=>resources,
            id:randomUUID,identity:()=>({username:id}),setName(){},state(){},escape:s=>s,relay(){},
            broadcast(packet,channels){for(const ch of channels)wire.push({from:id,to:ch.peer,packet});return {sent:channels.length,failed:0,errors:[]};},
            readIdentity:async()=>identity,signIdentity:async(key,text)=>sign(null,Buffer.from(text),key).toString('base64url'),
            verifyIdentity:(packet,current)=>actualVerify(packet,{fetch:async(url,options)=>{requests.push({url,options});return {ok:true,json:async()=>({id:did,authentication:[method],verificationMethod:[{id:method,controller:did,publicKeyJwk:publicKey.export({format:'jwk'})}]})};},
              verify:(key,text,sig)=>verify(null,Buffer.from(text),createPublicKey({key,format:'jwk'}),Buffer.from(sig,'base64url'))},current),
            auth:()=>({token:'local-only'}),follow:async(value)=>{following.push(value);return true;}},view);
        return {controller,channel};
    }
    const alice=client('alice','bob',{did,key:privateKey}),bob=client('bob','alice',null),clients={alice,bob};
    const drain=async()=>{let n=0;while(wire.length){assert.ok(++n<20);const msg=wire.shift(),target=clients[msg.to];await target.controller.receive(target.channel,msg.packet);}};
    alice.controller.handshake(alice.channel,false,true);bob.controller.handshake(bob.channel,true);await drain();
    assert.equal(views.bob.claim().did,did);assert.equal(views.alice.claim(),undefined);
    assert.equal(requests.length,0);assert.equal(following.length,0);
    await views.bob.claim().verify();assert.equal(requests.length,1);assert.equal(following.length,0);
    await views.bob.follow()({});assert.deepEqual(following,[did]);
});

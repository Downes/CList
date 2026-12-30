const {scriptPath}=require('./helpers/script-paths.cjs');const {didMethodPublicKeyJwk}=require('./helpers/did-method-key.cjs');
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const { menuShellDocument } = require('./helpers/menu-shell-dom.cjs');
const ctx = vm.createContext({ didMethodPublicKeyJwk, document: menuShellDocument(), window: { CList: { state: {}, config: { flaskSiteUrl: 'https://store.invalid' }, keys: { ACCESS_TOKEN: 'fixture-token' } } }, URL, structuredClone, crypto: { randomUUID: () => 'control-fixture' }, console: { error() {}, warn() {} } });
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

test('encrypted invitation requires recipient consent and separate sender selection; exchange and document are never forwarded in plaintext',async()=>{
    const create=vm.runInContext('createP2pPwsConsentController',ctx);
    const peer={peer:'bob'},reverse={peer:'alice'},wire=[],offers=[],sourceChoosers=[],prompts=[],opens=[],saves=[],errors=[];
    const did='did:key:z6Mk'+'A'.repeat(44),publicKey='A'.repeat(87)+'=',sig='A'.repeat(86)+'==';
    let exchangeCalls=0,issued=0,opened=0,prepared=0,saved=0,listed=0;
    const grant={encrypted:true,capability:{invocationTarget:'https://pws.mooc.ca/space/foo/clist-shared/encrypted-example.json',expires:'later'},recipientKey:publicKey,senderKey:publicKey,salt:'salt',wrapIv:'iv',wrappedKey:'wrapped',digest:'digest',signature:sig};
    function make(id,channel){
        return create({current:c=>c===channel,local:()=>id,id:()=>id+'-nonce',now:()=>0,timer:()=>1,clearTimer(){},
            send:(c,p)=>{wire.push(p);return true;},prepare:async(_valid,encrypted)=>{assert.equal(encrypted,true);prepared++;return true;},
            exchange:async()=>{exchangeCalls++;return {publicKey,key:'private-exchange-key'};},prove:async p=>({...p,did,signature:sig}),
            verify:async(p)=>p.signature===sig&&p.exchangeKey===publicKey,grantAccounts:()=>[{}],
            issueGrant:async()=>assert.fail('synthetic issue'),checkGrant:async()=>assert.fail('synthetic check'),openGrant:async()=>assert.fail('synthetic open'),
            listOwned:async(_a,valid)=>{listed++;assert.equal(valid(),true);return [{id:'existing-grant'}];},
            issueEncrypted:async(_a,d,key,document,valid,ttl,sourceId)=>{issued++;assert.equal(d,did);assert.equal(key,publicKey);assert.equal(document,undefined);assert.equal(valid(),true);assert.equal(ttl,3600000);assert.equal(sourceId,'existing-grant');return grant;},
            openEncrypted:async(receipt,d,exchange)=>{opened++;assert.equal(d,did);assert.equal(exchange.key,'private-exchange-key');assert.equal(receipt.encrypted,true);return 'test.txt';},
            saveEncrypted:async(receipt,d,exchange,valid,title)=>{saved++;assert.equal(title,'test.txt');assert.equal(exchange.key,'private-exchange-key');assert.equal(receipt.encrypted,true);assert.equal(d,did);assert.equal(valid(),true);},
            revokeGrant:async()=>{}},
            {notice(){},verified(){},error:e=>errors.push(e),prompt:(_c,decide,_valid,encrypted)=>{assert.equal(encrypted,true);prompts.push(decide);return ()=>{};},
            offerGrant:(_a,_d,action,_valid,encrypted,list)=>{assert.equal(encrypted,true);offers.push(action);sourceChoosers.push(list);return ()=>{};},
            openGrant:(action,_valid,encrypted)=>{assert.equal(encrypted,true);opens.push(action);return ()=>{};},
            saveGrant:(action)=>{saves.push(action);return ()=>{};},checkGrant:()=>assert.fail('diagnostic controls'),revokeGrant:()=>()=>{}});
    }
    const a=make('alice',peer),b=make('bob',reverse);
    await a.invite(peer,()=>true,true);assert.equal(wire.length,1);
    await b.receive(reverse,wire.shift());assert.equal(prepared,1);assert.equal(exchangeCalls,0);assert.equal(wire.length,0);
    await prompts[0](true);assert.equal(exchangeCalls,1);assert.equal(wire[0].exchangeKey,publicKey);assert.equal(JSON.stringify(wire).includes('private-exchange-key'),false);
    const proof=wire.shift();
    await a.receive(peer,{...proof,encrypted:undefined});assert.equal(offers.length,0);
    await a.receive(peer,proof);assert.equal(offers.length,1);assert.equal(issued,0);assert.equal(listed,0);
    assert.equal((await sourceChoosers[0]({},()=>false)).length,0);assert.equal(listed,0);
    assert.equal((await sourceChoosers[0]({},()=>true))[0].id,'existing-grant');assert.equal(listed,1);assert.equal(issued,0);
    await offers[0]({},()=>true,undefined,3600000,'existing-grant');assert.equal(issued,1);
    assert.equal((await sourceChoosers[0]({},()=>true)).length,0);assert.equal(listed,1);
    assert.equal(JSON.stringify(wire).includes('private content'),false);
    await b.receive(reverse,wire.shift());assert.equal(opened,0);assert.equal(opens.length,1);assert.equal(saves.length,1);assert.equal(saved,0);
    await opens[0](()=>true);assert.equal(opened,1);
    await saves[0](()=>true);assert.equal(saved,1);
    b.closed(reverse);await opens[0](()=>true);await saves[0](()=>true);assert.equal(opened,1);assert.equal(saved,1);
    assert.deepEqual(errors,[]);a.dispose();b.dispose();
});

test('encrypted sharing file chooser reads only after local confirmation and rejects stale selection',async()=>{
    const doc=menuShellDocument(),root=doc.createElement('div');root.id='chat-messages';doc.body.appendChild(root);
    const view=vm.runInContext('createP2pControlView',ctx)(doc);
    let consent=false,valid=true,reads=0;const actions=[],messages=[];
    ctx.window.confirm=message=>{messages.push(message);return consent;};ctx.TextDecoder=TextDecoder;
    const account={title:'Private Space',instance:'https://pws.mooc.ca/space/test/'};
    const cleanup=view.pwsOfferGrant([account],'did:key:recipient',(...args)=>actions.push(args),()=>valid,true);
    const file=root.querySelector('input'),button=root.querySelector('button');
    root.querySelector('select').value='0';
    file.files=[{name:'test.txt',size:4,arrayBuffer:async()=>{reads++;return new TextEncoder().encode('test').buffer;}}];
    await button.onclick();assert.equal(reads,0);assert.equal(actions.length,0);
    assert.match(messages[0],/test.txt.*did:key:recipient.*pws.mooc.ca/);
    consent=true;await button.onclick();assert.equal(reads,1);assert.equal(actions.length,1);
    assert.equal(actions[0][0],account);assert.equal(actions[0][2].text,'test');
    valid=false;await button.onclick();assert.equal(reads,1);cleanup();
});


test('saved-source chooser is local action only and confirmation binds selected document and lifetime',async()=>{
    const doc=menuShellDocument(),root=doc.createElement('div');root.id='chat-messages';doc.body.appendChild(root);
    const view=vm.runInContext('createP2pControlView',ctx)(doc);
    const account={title:'Private Space',instance:'https://pws.mooc.ca/space/test/'};
    const item={id:'grant-id',title:'original.txt',url:account.instance+'clist-shared/encrypted-original.json'};
    let consent=false,valid=true,read=0;const actions=[],messages=[],lists=[];
    ctx.window.confirm=message=>{messages.push(message);return consent;};
    const cleanup=view.pwsOfferGrant([account],'did:key:recipient',(...args)=>actions.push(args),()=>valid,true,async(a,current)=>{lists.push(a);assert.equal(current(),true);return [item];});
    const [share,load]=root.querySelectorAll('button'),[space,ttl,source]=root.querySelectorAll('select'),file=root.querySelector('input');
    file.files=[{name:'other.txt',size:4,arrayBuffer:async()=>{read++;throw Error('must not read file');}}];
    assert.equal(lists.length,0);assert.equal(space.value,'0');await load.onclick();
    assert.equal(lists.length,1);assert.equal(source.value,'1');assert.equal(file.hidden,true);
    ttl.value='3600000';await share.onclick();
    assert.equal(actions.length,0);assert.equal(read,0);assert.match(messages[0],/original.txt.*encrypted-original.json.*did:key:recipient.*one hour/);
    consent=true;await share.onclick();assert.equal(actions.length,1);
    assert.equal(actions[0][2],undefined);assert.equal(actions[0][3],3600000);assert.equal(actions[0][4],item.id);
    valid=false;await load.onclick();assert.equal(lists.length,1);cleanup();
});

test('selected document invitation grants only after a valid proof, without a second sender action',async()=>{
    const create=vm.runInContext('createP2pPwsConsentController',ctx),peer={peer:'bob'},wire=[],issues=[],errors=[],revokes=[];
    const did='did:key:z6Mk'+'A'.repeat(44),key='A'.repeat(87)+'=',signature='A'.repeat(86)+'==';
    const account={title:'Space',instance:'https://pws.mooc.ca/space/test/',pwsOwnerDid:'did:key:owner'};
    let valid=true,verify=true,sequence=0,accounts=[account];
    const controller=create({current:c=>c===peer,local:()=> 'alice',id:()=>String(++sequence),now:()=>0,timer:()=>1,clearTimer(){},
        send:(_c,p)=>{wire.push(p);return true;},prepare:async()=>true,verify:async()=>verify,grantAccounts:()=>accounts,
        issueGrant:async()=>assert.fail('synthetic grant'),issueEncrypted:async(a,d,k,body,current,ttl,sourceId)=>{
            assert.equal(current(),true);assert.equal(d,did);assert.equal(k,key);assert.equal(body,undefined);
            issues.push({a,ttl,sourceId});return {capability:{expires:'later'}};
        },revokeGrant:async()=>{}},{notice(){},verified(){},error:e=>errors.push(e),offerGrant:()=>assert.fail('no second chooser'),revokeGrant:action=>{revokes.push(action);return ()=>{};}});
    const select={account,sourceId:'local-private-record',title:'Private title',ttl:3600000};
    const invite=async()=>{await controller.invite(peer,()=>valid,true,select);return wire.at(-1);};
    const proof=p=>({...p,type:'pws-share-proof',sender:'bob',recipient:'alice',did,exchangeKey:key,signature});
    const first=await invite();assert.equal(issues.length,0);assert.equal(JSON.stringify(first).includes(select.sourceId),false);assert.equal(JSON.stringify(first).includes(account.instance),false);assert.equal(JSON.stringify(first).includes(select.title),false);
    await controller.receive(peer,{...first,type:'pws-share-decline',sender:'bob',recipient:'alice'});assert.equal(issues.length,0);
    const second=await invite();await controller.receive(peer,proof(second));assert.deepEqual(issues,[{a:account,ttl:3600000,sourceId:select.sourceId}]);assert.equal(wire.at(-1).type,'pws-share-grant');assert.equal(wire.at(-1).documentTitle,select.title);
    await controller.receive(peer,proof(second));assert.equal(issues.length,1);
    const third=await invite();assert.notEqual(third.invite,second.invite);valid=false;await controller.receive(peer,proof(third));assert.equal(issues.length,1);
    valid=true;const fourth=await invite();accounts=[];await controller.receive(peer,proof(fourth));assert.equal(issues.length,1);assert.equal(errors.length,1);
    accounts=[account];const fifth=await invite();verify=false;await controller.receive(peer,proof(fifth));assert.equal(issues.length,1);
    assert.equal(revokes.length,1);controller.dispose();
});

test('share modal lists named Spaces before invitation and only returns a selected saved resource',async()=>{
    const doc=menuShellDocument(),root=doc.createElement('div');root.id='chat-messages';doc.body.appendChild(root);
    const view=vm.runInContext('createP2pControlView',ctx)(doc);
    ctx.showModal=box=>{const modal=doc.createElement('div');modal.id='generic-modal';modal.appendChild(box);doc.body.appendChild(modal);};
    const a={title:'Space A',instance:'https://pws.mooc.ca/space/a/'},b={title:'Space B',instance:'https://pws.mooc.ca/space/b/'};
    const calls=[];let valid=true;
    const list=async(account,current)=>{assert.equal(current(),true);calls.push(account);return [{id:account.title+'-doc',title:'Saved '+account.title}];};
    const pending=view.pwsChooseDocument([a,b],list,()=>valid,'Alice');
    await Promise.resolve();const modal=doc.getElementById('generic-modal');
    assert.ok(modal);assert.match(modal.textContent,/Alice/);assert.equal(modal.querySelectorAll('input').length,0);
    const [space,documents,ttl]=modal.querySelectorAll('select');
    space.value='1';await space.onchange();assert.deepEqual(calls,[a,b]);
    assert.match(documents.textContent,/Saved Space B/);ttl.value='86400000';
    modal.querySelectorAll('button').find(b=>b.textContent==='Send invitation').onclick();
    const choice=await pending;assert.equal(choice.account,b);assert.equal(choice.sourceId,'Space B-doc');assert.equal(choice.ttl,86400000);
    const stale=view.pwsChooseDocument([a],list,()=>valid);await Promise.resolve();
    const second=doc.getElementById('generic-modal');valid=false;second.querySelectorAll('button').find(b=>b.textContent==='Cancel').onclick();assert.equal(await stale,null);
});

test('accepted production invitation saves verified access once and never opens the document automatically',async()=>{
    const create=vm.runInContext('createP2pPwsConsentController',ctx),peer={peer:'alice'},wire=[],prompts=[],saved=[],opens=[],errors=[];
    const did='did:key:z6Mk'+'A'.repeat(44),publicKey='A'.repeat(87)+'=',signature='A'.repeat(86)+'==';
    const controller=create({current:c=>c===peer,local:()=> 'bob',id:()=> 'local',now:()=>0,timer:()=>1,clearTimer(){},persistAccepted:true,
        send:(_c,p)=>{wire.push(p);return true;},prepare:async()=>true,exchange:async()=>({publicKey,key:'ephemeral'}),prove:async p=>({...p,did,signature}),
        checkGrant:()=>assert.fail('no diagnostic reads'),openEncrypted:()=>assert.fail('no automatic document fetch'),
        saveEncrypted:async(receipt,d,exchange,valid,title)=>{assert.equal(valid(),true);assert.equal(exchange.key,'ephemeral');assert.equal(d,did);saved.push({receipt,title});}},
        {notice(){},error:e=>errors.push(e),prompt:(_p,decide,_valid,encrypted,persist)=>{assert.equal(encrypted,true);assert.equal(persist,true);prompts.push(decide);return ()=>{};},openGrant:action=>{opens.push(action);return ()=>{};},saveGrant:()=>assert.fail('successful automatic save does not offer a duplicate action')});
    const invite={type:'pws-share-invite',sender:'alice',recipient:'bob',invite:'first',challenge:'nonce',encrypted:true};
    const grant={...invite,type:'pws-share-grant',receipt:{encrypted:true,capability:{invocationTarget:'https://pws.mooc.ca/space/test/clist-shared/encrypted-example.json'},recipientKey:publicKey,senderKey:publicKey,salt:'salt',wrapIv:'iv',wrappedKey:'wrapped',digest:'digest',signature},documentTitle:'Claimed title'};
    await controller.receive(peer,grant);assert.equal(saved.length,0);
    await controller.receive(peer,invite);await prompts[0](false);await controller.receive(peer,grant);assert.equal(saved.length,0);
    const next={...invite,invite:'second'};await controller.receive(peer,next);await prompts[1](true);assert.equal(saved.length,0);
    await controller.receive(peer,{...grant,invite:'second'});assert.equal(saved.length,1);assert.equal(saved[0].title,'Claimed title');assert.equal(opens.length,1);
    await controller.receive(peer,{...grant,invite:'second'});assert.equal(saved.length,1);assert.deepEqual(errors,[]);
    controller.dispose();
});


test('one toolbar action selects an admitted peer and opens shared editor only after local choice', async()=>{
    const result=await vm.runInContext(`(async()=>{
        const a={peer:'alice',open:true},b={peer:'bob',open:true},resources={peer:{id:'self'},connections:{alice:a,bob:b},usernames:{},knownPeers:new Set(),peerDids:{},peerPublicKeyJwks:{}};
        let action=null,visible=false,selected=null,started=0,invited=0,choices=0;
        const view={alive:()=>true,current:()=>true,join:()=>({text:'joined'}),expire(){},error(e){throw e;},pwsScroll(){},
            bindShare(fn,show){action=fn;visible=show;},choosePeer:async peers=>{choices++;return peers.find(p=>p.channel===b)?.channel||null;},
            documentCopyChoose:async(sources,valid,name,formats)=>{selected={name,formats};return {mode:'editor',format:'latex',title:'Shared',current:valid};}};
        const controller=createP2pControlController({current:()=>true,resources:()=>resources,channelCurrent:c=>resources.connections[c.peer]===c,id:()=> 'id',state(){},escape:x=>x,relay(){},
            copySources:async()=>[],sharedEditors:()=>[{value:'latex',label:'LaTeX'}],startEditor:(selection,valid)=>{if(valid()&&selection.format==='latex')started++;},
            broadcast(){invited++;return {sent:1,failed:0};}},view);
        controller.receive(a,{type:'username-update',username:'Alice'});controller.receive(b,{type:'username-update',username:'Bob'});
        const before=visible&&started===0&&invited===0;await action();
        delete resources.connections.bob;controller.closed(b);await action(); // selector cannot return a departed peer
        delete resources.connections.alice;controller.closed(a);
        const after=!visible&&started===1&&invited===0&&choices===2&&selected.name==='Bob (unverified)'&&selected.formats[0].value==='latex';
        controller.dispose();return before&&after;
    })()`,ctx);
    assert.equal(result,true);
});

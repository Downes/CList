const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {webcrypto:crypto}=require('node:crypto');
const {scriptPath}=require('./helpers/script-paths.cjs');
const {fixture:accountFixture,Element}=require('./helpers/account-fixture.cjs');
const origin='https://pws.mooc.ca',issuer='https://kvstore.mooc.ca',identityKey='_pws_identity_key';
const url=origin+'/space/12345678-1234-4123-8123-123456789abc/';
const response=(status,data)=>({status,ok:status>=200&&status<300,json:async()=>data});
const source=name=>fs.readFileSync(scriptPath(name+'.js'),'utf8');

async function fixture(accountKey){
    const key=accountKey??await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    const rows=new Map(), spaces=new Map(), calls=[], writes=[];
    let enabled=true,token='admin-session',postOutcome=201;
    const CList={config:{flaskSiteUrl:issuer},defaults:{PWS:origin,KVSTORE:issuer},state:{username:'alice',authEpoch:1},keys:{USERNAME:'user',ACCESS_TOKEN:'token'},
        serviceAccess:{capture:()=>({current:()=>enabled})},storage:{mode:'remote',kv:{
            list:async()=>[...rows].map(([key,value])=>({key,value})),
            get:async name=>rows.has(name)?{key:name,value:rows.get(name)}:null,
            add:async(name,value)=>{if(rows.has(name))throw Object.assign(Error('Exists'),{code:'AlreadyExists'});writes.push(['add',name]);rows.set(name,value);},
            update:async(name,value)=>{assert.ok(rows.has(name));writes.push(['update',name]);rows.set(name,value);},
            remove:async name=>{assert.ok(rows.has(name));writes.push(['remove',name]);rows.delete(name);},
        }}};
    const ctx=vm.createContext({window:{CList,crypto},crypto,TextEncoder,TextDecoder,URL,atob,btoa,structuredClone,Response,Blob,CompressionStream,
        getSiteSpecificCookie:(_site,name)=>name==='user'?'alice':token,getEncKey:async()=>key,
        fetch:async(target,init)=>{
            calls.push({target,init});assert.equal(init.redirect,'error');assert.equal(init.credentials,'omit');
            if(target.endsWith('/service')){
                assert.equal(init.headers.Authorization,undefined);assert.equal(init.headers['X-CList-Authorization'],undefined);
                const base=new URL(target).origin;return response(200,{specs:{'https://w3id.org/pws':[{version:'0.5',spaces:base+'/spaces/',features:['metadata']}],'https://w3id.org/pws/authz-profile':[{version:'0.2',signatureAlgorithms:['EdDSA']}]}});
            }
            assert.match(init.headers.Authorization,/^Signature /);assert.match(init.headers['Capability-Invocation'],/^zcap id=/);
            if(init.method==='POST'){
                assert.equal(target,origin+'/spaces/');assert.equal(init.headers['X-CList-Authorization'],'Bearer admin-session');
                const body=JSON.parse(init.body),location=origin+'/space/'+body.id+'/';
                const saved=JSON.parse(await ctx.decryptWithKey(key,rows.get(location)));
                assert.equal(saved.pwsStage,'attempted');assert.equal(saved.pwsOwnerDid,body.controller);assert.ok(rows.has(identityKey));
                if(postOutcome===201||postOutcome==='lost')spaces.set(location,body);
                if(postOutcome==='lost')throw Error('lost response');
                return response(postOutcome);
            }
            assert.equal(init.headers['X-CList-Authorization'],undefined);
            const space=spaces.get(target.slice(0,-4));return space?response(200,space):response(404);
        }});
    vm.runInContext(source('utilities').match(/function base64UrlDecodeToBytes\(str\) \{[\s\S]*?\n\}/)[0],ctx);
    for(const name of ['crypto_utils','pws_identity','pws_transport','pws_setup'])vm.runInContext(source(name),ctx);
    const deps=()=>ctx.pwsCaptureSetup(),save=async data=>{const result=await ctx.pwsPrepareAccountData(data,deps());rows.set(result.instance,await ctx.encryptWithKey(key,JSON.stringify(result)));return result;};
    const prepare=async()=>{const intent=await ctx.pwsPrepareNewSpace(deps());return save({type:'PWS',title:'Test Space',instance:intent.url,pwsPreparedUrl:intent.url,pwsOwnerDid:intent.did,pwsStage:'prepared'});};
    return {ctx,key,rows,spaces,calls,writes,CList,deps,prepare,save,enabled:v=>enabled=v,postOutcome:v=>postOutcome=v,token:v=>token=v,
        saved:async address=>JSON.parse(await ctx.decryptWithKey(key,rows.get(address)))};
}

test('PWS account preparation saves key and locator before any remote call; provisioning signs and checks same Space',async()=>{
    const f=await fixture(),account=await f.prepare();assert.equal(f.calls.length,0);assert.equal(account.permissions,'');assert.equal(account.pwsStage,'prepared');
    const connected=await f.ctx.pwsProvisionSavedSpace(account.instance,account.pwsOwnerDid,f.deps());assert.equal(connected.pwsStage,'connected');
    assert.equal((await f.saved(account.instance)).pwsStage,'connected');assert.deepEqual(f.calls.map(c=>c.init.method),['GET','POST','GET']);
    const {target,init}=f.calls[1],header=init.headers.Authorization;
    const parts=Object.fromEntries([...header.matchAll(/(\w+)="([^"]+)"/g)].map(m=>[m[1],m[2]]));
    const payload=JSON.parse(init.body),jwk=JSON.parse(await f.ctx.decryptWithKey(f.key,f.rows.get(identityKey)));
    const publicKey=await crypto.subtle.importKey('jwk',{kty:'OKP',crv:'Ed25519',x:jwk.x},'Ed25519',false,['verify']);
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(init.body));
    assert.equal(init.headers.Digest,'mh=u'+Buffer.concat([Buffer.from([0x12,0x20]),Buffer.from(digest)]).toString('base64url'));
    const signed=`(key-id): ${parts.keyId}\n(created): ${parts.created}\n(expires): ${parts.expires}\n(request-target): post /spaces/\nhost: ${new URL(target).host}\ncapability-invocation: ${init.headers['Capability-Invocation']}\ncontent-type: application/json\ndigest: ${init.headers.Digest}`;
    assert.equal(await crypto.subtle.verify('Ed25519',publicKey,Buffer.from(parts.signature,'base64'),new TextEncoder().encode(signed)),true);
    assert.equal(payload.controller,account.pwsOwnerDid);assert.equal(payload.id,new URL(account.instance).pathname.split('/')[2]);
    assert.equal(JSON.stringify(payload).includes(jwk.d),false);
    await assert.rejects(f.ctx.pwsProvisionSavedSpace(account.instance,account.pwsOwnerDid,f.deps()),/already attempted/);
    assert.equal(f.calls.filter(c=>c.init.method==='POST').length,1);
});

test('uncertain creation cannot POST again after reload; signed check recovers accepted Space',async()=>{
    const f=await fixture(),account=await f.prepare();f.postOutcome('lost');
    await assert.rejects(f.ctx.pwsProvisionSavedSpace(account.instance,account.pwsOwnerDid,f.deps()),/outcome unknown/);
    assert.equal((await f.saved(account.instance)).pwsStage,'attempted');
    await assert.rejects(f.ctx.pwsProvisionSavedSpace(account.instance,account.pwsOwnerDid,f.deps()),/already attempted/);
    assert.equal((await f.ctx.pwsCheckConnection(account.instance,account.pwsOwnerDid,f.deps())).pwsStage,'connected');
    assert.equal(f.calls.filter(c=>c.init.method==='POST').length,1);
});

test('explicitly rejected 403 can retry only the same saved locator; wrong issuer/owner/service deny before POST',async()=>{
    const f=await fixture(),account=await f.prepare();f.postOutcome(403);
    await assert.rejects(f.ctx.pwsProvisionSavedSpace(account.instance,account.pwsOwnerDid,f.deps()),/403/);
    assert.equal((await f.saved(account.instance)).pwsStage,'denied');
    await assert.rejects(f.ctx.pwsProvisionSavedSpace(account.instance,'did:key:other',f.deps()),/not ready/);
    f.CList.config.flaskSiteUrl='https://other.test';await assert.rejects(f.ctx.pwsProvisionSavedSpace(account.instance,account.pwsOwnerDid,f.deps()),/administrator/);f.CList.config.flaskSiteUrl=issuer;
    const deps=f.deps();f.enabled(false);await assert.rejects(f.ctx.pwsProvisionSavedSpace(account.instance,account.pwsOwnerDid,deps),/session changed/);f.enabled(true);
    f.postOutcome(201);await f.ctx.pwsProvisionSavedSpace(account.instance,account.pwsOwnerDid,f.deps());
    const posts=f.calls.filter(c=>c.init.method==='POST');assert.equal(posts.length,2);assert.equal(posts[0].init.body,posts[1].init.body);
});

test('connect to a third-party HTTPS provider needs existing key and signed owner metadata, never administrator token',async()=>{
    const f=await fixture(),intent=await f.ctx.pwsPrepareNewSpace(f.deps()),third='https://other.test/space/existing/';
    f.spaces.set(third,{id:'existing',type:['Space'],controller:intent.did});
    const linked=await f.save({type:'PWS',title:'Existing',instance:third});assert.equal(linked.pwsStage,'connected');
    assert.equal(f.calls.every(c=>c.init.method==='GET'&&!c.init.headers['X-CList-Authorization']),true);
    f.spaces.set(url,{id:new URL(url).pathname.split('/')[2],type:['Space'],controller:'did:key:wrong'});
    await assert.rejects(f.save({type:'PWS',title:'Wrong',instance:url}),/not controlled/);
    f.rows.delete(identityKey);await assert.rejects(f.ctx.pwsPrepareNewSpace(f.deps()),/key is missing/);
    await assert.rejects(f.save({type:'PWS',title:'No key',instance:url}),/No PWS key/);
    assert.equal(f.rows.has(identityKey),false);
});

test('unsafe/mismatched targets are rejected; existing attempted state cannot be reset by normal account save',async()=>{
    const f=await fixture(),account=await f.prepare();f.postOutcome('lost');await assert.rejects(f.ctx.pwsProvisionSavedSpace(account.instance,account.pwsOwnerDid,f.deps()));
    const updated=await f.save({...account,title:'New title',pwsStage:'prepared'});assert.equal(updated.pwsStage,'attempted');
    for(const value of ['http://pws.mooc.ca/space/a/','https://user@pws.mooc.ca/space/a/','https://pws.mooc.ca/space/a/?x=1','https://pws.mooc.ca/space/%2e%2e/','https://pws.mooc.ca/space/a/meta'])assert.throws(()=>f.ctx.pwsSpaceLocator(value));
    assert.equal(f.calls.filter(c=>c.init.method==='POST').length,1);
});

test('PWS identity is never an ordinary account or editable/deletable through account manager',async()=>{
    const f=accountFixture();f.cList.keys.PWS_IDENTITY_KEY=identityKey;f.records.set(identityKey,'corrupt ciphertext');f.records.set('_pws_grant:opaque:issued','corrupt ciphertext');f.add('pws',{type:'PWS',title:'PWS'});
    const accounts=await f.ctx.loadAccountRecords(f.session);assert.deepEqual(Array.from(accounts,a=>a.key),['pws']);
    await assert.rejects(f.ctx.saveAccount({key:identityKey,data:{type:'PWS',title:'Overwrite'}},f.session),/reserved/);
    await assert.rejects(f.ctx.deleteAccount(identityKey,f.session),/reserved/);await assert.rejects(f.ctx.deleteAccount('_pws_grant:opaque:issued',f.session),/reserved/);await assert.rejects(f.ctx.saveAccount({key:'_pws_grant:opaque:issued',data:{type:'PWS',title:'Overwrite'}},f.session),/reserved/);assert.equal(f.records.get(identityKey),'corrupt ciphertext');
});

test('PWS registration has no startup I/O; setup group is excluded from guests, unrelated and configured-account plans',()=>{
    const c=vm.createContext({window:{CList:{}},document:{getElementById:()=>null}});for(const name of ['pws_account_view','pws_account','pws_save','feature-plan'])vm.runInContext(source(name),c);
    assert.equal(c.window.CList.schemas.PWS.type,'PWS');
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=c.createFeaturePlan(groups);
    const pws=profile=>Array.from(profile.scripts).filter(s=>s.includes('/pws/'));
    assert.deepEqual(pws(plan.foundation),[]);assert.deepEqual(pws(plan.forAccountTypes([])),[]);assert.deepEqual(pws(plan.forAccountTypes(['Mastodon'])),[]);
    assert.equal(pws(plan.forAccountTypes(['PWS'])).length,3);assert.deepEqual(pws(plan.forAccountTypes(['PWS'],['PWS'])),[]);
    const demand=plan.resolve(['pws-setup']);assert.equal(pws(demand).length,6);assert.equal(demand.scripts.some(s=>s.includes('/editors/')),false);
    const publication=plan.resolve(['pws-publication']);assert.equal(pws(publication).length,7);assert.equal(publication.scripts.some(s=>s.includes('/editors/')),false);
    const privateStorage=plan.resolve(['pws-private-storage']);assert.equal(pws(privateStorage).length,7);assert.equal(privateStorage.scripts.some(s=>s.includes('/editors/')||s.includes('pws_publication')),false);
    const delegation=plan.resolve(['pws-delegation']);assert.equal(pws(delegation).length,9);assert.equal(delegation.scripts.some(s=>s.includes('/editors/')||s.includes('pws_publication')),false);
});

async function publicationFixture(){
    const f=await fixture(),account=await f.prepare();
    const connected=await f.ctx.pwsProvisionSavedSpace(account.instance,account.pwsOwnerDid,f.deps());
    vm.runInContext(source('pws_publication'),f.ctx);
    const collection=account.instance+'clist-published/',requests=[],pages=new Map();
    let exists=false,publicRead=false,conflict=false,lost=false;
    const deps=f.deps(),nativeFetch=deps.fetch;
    deps.fetch=async(target,init)=>{
        requests.push({target,init});assert.equal(init.credentials,'omit');assert.equal(init.redirect,'error');assert.equal(init.headers['X-CList-Authorization'],undefined);
        const signed=!!init.headers.Authorization;
        if(target.endsWith('/service'))return response(200,{specs:{'https://w3id.org/pws':[{version:'0.5',spaces:origin+'/spaces/',features:['metadata','collection-management','policy','listing']}],'https://w3id.org/pws/authz-profile':[{version:'0.2',signatureAlgorithms:['EdDSA']}]}});
        if(target===account.instance+'meta')return nativeFetch(target,init);
        if(init.method==='POST'){
            assert.equal(target,account.instance);assert.ok(signed);assert.equal(JSON.parse(init.body).id,'clist-published');exists=true;return response(201);
        }
        if(target===collection+'policy'){
            assert.ok(signed);assert.equal(init.method,'PUT');assert.equal(JSON.parse(init.body).type,'PublicCanRead');publicRead=true;return response(201);
        }
        if(target===collection)return response(exists&&(signed||publicRead)?200:404,{items:[...pages.keys()]});
        assert.ok(target.startsWith(collection));
        if(init.method==='PUT'){
            assert.ok(signed);assert.equal(init.headers['Content-Type'],target.endsWith('.txt')?'text/plain':'text/html');assert.match(init.headers.Authorization,/digest if-(?:none-)?match/);
            if(conflict)return response(412);
            if(init.headers['If-None-Match'])assert.equal(init.headers['If-None-Match'],'*');
            else assert.equal(init.headers['If-Match'],'"previous"');
            const status=pages.has(target)?204:201;pages.set(target,init.body);
            if(lost)throw Error('lost response');
            return response(status);
        }
        return {...response(pages.has(target)&&(signed||publicRead)?200:404),headers:new Headers({'Content-Type':target.endsWith('.txt')?'text/plain':'text/html','ETag':'"previous"'}),text:async()=>pages.get(target)};
    };
    return {f,connected,collection,requests,pages,deps,existing:isPublic=>{exists=true;publicRead=isPublic;},conflict:()=>conflict=true,lost:()=>lost=true};
}

test('PWS HTML publication creates a fresh public collection and verifies bytes; repeat and overwrite never modify policy again',async()=>{
    const x=await publicationFixture(),publish=(html,serviceId=null)=>x.f.ctx.pwsWritePublicPage(html,'text/html',x.connected,{serviceId,deps:x.deps});
    const first=await publish('<h1>One</h1>');
    assert.equal(x.pages.get(first.url),'<h1>One</h1>');assert.match(first.serviceId,/^page-.*\.html$/);
    const {init}=x.requests.find(r=>r.target===first.url&&r.init.method==='PUT');
    const parts=Object.fromEntries([...init.headers.Authorization.matchAll(/(\w+)="([^"]+)"/g)].map(m=>[m[1],m[2]]));
    const jwk=JSON.parse(await x.f.ctx.decryptWithKey(x.f.key,x.f.rows.get(identityKey)));
    const publicKey=await crypto.subtle.importKey('jwk',{kty:'OKP',crv:'Ed25519',x:jwk.x},'Ed25519',false,['verify']);
    const signing=`(key-id): ${parts.keyId}\n(created): ${parts.created}\n(expires): ${parts.expires}\n(request-target): put ${new URL(first.url).pathname}\nhost: ${new URL(first.url).host}\ncapability-invocation: ${init.headers['Capability-Invocation']}\ncontent-type: text/html\ndigest: ${init.headers.Digest}\nif-none-match: *`;
    assert.equal(await crypto.subtle.verify('Ed25519',publicKey,Buffer.from(parts.signature,'base64'),new TextEncoder().encode(signing)),true);
    assert.equal(x.requests.filter(r=>r.target.endsWith('/policy')).length,1);
    const second=await publish('<h1>Two</h1>');assert.notEqual(second.url,first.url);
    const updated=await publish('<h1>Updated</h1>',first.serviceId);assert.equal(updated.url,first.url);assert.equal(x.pages.get(first.url),'<h1>Updated</h1>');
    assert.equal(x.requests.filter(r=>r.target.endsWith('/policy')).length,1);
    x.conflict();await assert.rejects(publish('<h1>Conflict</h1>',first.serviceId),/412/);assert.equal(x.pages.get(first.url),'<h1>Updated</h1>');
});

test('PWS refuses private existing collection, unsupported formats and unsafe targets; uncertain PUT reports exact URL without replay',async()=>{
    const x=await publicationFixture(),publish=(content,type='text/html',serviceId=null)=>x.f.ctx.pwsWritePublicPage(content,type,x.connected,{serviceId,deps:x.deps});
    x.existing(false);await assert.rejects(publish('<h1>Private</h1>'),/will not change its policy/);
    assert.equal(x.requests.some(r=>r.init.method==='PUT'),false);
    const before=x.requests.length;
    await assert.rejects(publish('{}','application/json'),/HTML and plain text only/);
    await assert.rejects(publish('<p>Unsafe</p>','text/html','../private'),/Invalid/);assert.equal(x.requests.length,before);
    x.existing(true);x.lost();await assert.rejects(publish('<p>Uncertain</p>'),/outcome unknown: https:\/\/pws\.mooc\.ca\/space\/.+\/clist-published\/page-/);
    assert.equal(x.requests.filter(r=>r.init.method==='PUT').length,1);
});

test('PWS publishes native plain text with a .txt resource and rejects cross-media overwrite',async()=>{
    const x=await publicationFixture(),publish=(content,type='text/plain',serviceId=null)=>x.f.ctx.pwsWritePublicPage(content,type,x.connected,{serviceId,deps:x.deps});
    const first=await publish('Novel <text> & data\n');assert.match(first.serviceId,/\.txt$/);assert.equal(x.pages.get(first.url),'Novel <text> & data\n');
    const second=await publish('Edited','text/plain',first.serviceId);assert.equal(second.url,first.url);
    await assert.rejects(publish('<p>HTML</p>','text/html',first.serviceId),/changed media type/);
});

test('a newly created PWS collection with unexpected contents is never made public',async()=>{
    const x=await publicationFixture();x.pages.set(x.collection+'existing.html','private');
    await assert.rejects(x.f.ctx.pwsWritePublicPage('<h1>One</h1>','text/html',x.connected,{deps:x.deps}),/not confirmed empty/);
    assert.equal(x.requests.some(r=>r.init.method==='PUT'),false);
});

test('account form actions load on demand, fill the saved intent and do not provision on opening or preparing',async()=>{
    const root=new Element(),fields=new Element(),controls=[];root.appendChild(fields);
    for(const name of ['_key','title','pwsOwnerDid','pwsStage','pwsPreparedUrl']){const node=new Element('input');node.id=name+'Input';node.dispatchEvent=()=>{};fields.appendChild(node);}
    for(const id of ['submitBtn','deleteBtn']){const node=new Element('button');node.id=id;root.appendChild(node);controls.push(node);}
    const calls=[];let current=true;
    const CList={serviceAccess:{capture:()=>({current:()=>true})},startup:{ensureGroups:async(ids)=>{
        calls.push(Array.from(ids));
        // Setup symbols are genuinely absent until the demand loader resolves.
        ctx.pwsCaptureSetup=()=>({});ctx.pwsPrepareNewSpace=async()=>({url,did:'did:key:test'});
        return true;
    }}};
    const ctx=vm.createContext({window:{CList,confirm:()=>true},document:{createElement:tag=>new Element(tag)},Event:class{}});
    for(const name of ['pws_account_view','pws_account'])vm.runInContext(source(name),ctx);
    assert.equal(vm.runInContext('typeof pwsPrepareNewSpace',ctx),'undefined');
    CList.accountHooks.PWS.decorateForm({root,container:fields,mode:'create',data:{},isCurrent:()=>current});
    assert.match(fields.children[0].textContent,/click Prepare new hosted Space first/);
    assert.match(fields.children[0].textContent,/Already own a Space\?/);
    assert.deepEqual(calls,[]);const prepare=fields.querySelectorAll('button').find(b=>b.textContent==='Prepare new hosted Space');
    await prepare.onclick();assert.deepEqual(calls,[['pws-setup']]);assert.equal(root.querySelector('#_keyInput').value,url);assert.equal(root.querySelector('#pwsStageInput').value,'prepared');assert.ok(controls.every(control=>!control.disabled));
    assert.match(fields.children[0].textContent,/click Add Account/);
    current=false;await prepare.onclick();assert.equal(calls.length,1);
    const accountPanel=accountFixture({panel:true});for(const name of ['pws_account_view.js','pws_account.js'])accountPanel.load(name);
    const help=accountPanel.ctx.createAccountHelpView('PWS',root,true);
    assert.equal(help.className,'account-help-content');
    assert.match(help.children[0].textContent,/unique PWS identity for each user/);
    assert.match(help.children[0].textContent,/Export Account Data.*Import Account Data/);
    assert.match(help.textContent,/Prepare or access a Space/);
    assert.match(help.textContent,/Click Prepare new hosted Space first/);
    assert.match(help.textContent,/Reopen the saved account and click Create Space/);
    assert.match(accountPanel.ctx.createAccountHelpView('PWS',root,false).textContent,/Check connection/);
});

test('account export and import recover the PWS identity and saved Space with a different encryption key',async()=>{
    const initial=await fixture(),password='synthetic recovery password';
    const f=await fixture(await initial.ctx.deriveEncKey(password,'alice'));
    const account=await f.prepare();
    await f.ctx.pwsProvisionSavedSpace(account.instance,account.pwsOwnerDid,f.deps());
    const dest=await fixture(await initial.ctx.deriveEncKey('different synthetic password','alice'));
    const ctx=f.ctx;
    for(const name of ['account-transfer-workflow','account-transfer'])vm.runInContext(source(name),ctx);
    const deps={assert(){},auth:ctx.deriveAuthHash,digest:ctx.sha256Hex,now:()=>new Date().toISOString(),
        key:async()=>dest.key,derive:ctx.deriveEncKey,decrypt:ctx.decryptWithKey,encrypt:ctx.encryptWithKey};
    const exported=await ctx.prepareAccountExport({username:'alice',list:f.CList.storage.kv.list},password,deps);
    const payload=ctx.validateAccountExport(JSON.parse(JSON.stringify(exported)));
    assert.equal(payload.kv.find(row=>row.key===identityKey).value,f.rows.get(identityKey));
    const originalJwk=JSON.parse(await ctx.decryptWithKey(f.key,f.rows.get(identityKey)));
    assert.equal(JSON.stringify(payload).includes(originalJwk.d),false);
    const destination={storeUrl:issuer,...dest.CList.storage.kv};
    await assert.rejects(ctx.prepareAccountImport(payload,'wrong password',destination,deps),/password is incorrect/);
    assert.equal(dest.rows.size,0);
    const plan=await ctx.prepareAccountImport(payload,password,destination,deps);
    await ctx.runAccountImport(plan,deps);
    assert.notEqual(dest.rows.get(identityKey),f.rows.get(identityKey));
    assert.equal((await dest.saved(account.instance)).pwsStage,'connected');
    const recovered=await dest.ctx.readPwsIdentity(dest.ctx.capturePwsIdentityStorage());
    assert.equal(recovered.did,account.pwsOwnerDid);
    const sig=await recovered.sign('recovered identity');
    assert.equal(await ctx.verifyIdentitySignature({kty:'OKP',crv:'Ed25519',x:originalJwk.x},'recovered identity',sig),true);
});

test('PWS Help backup link loads the existing export workflow only on click and requires password confirmation',async()=>{
    const f=accountFixture({panel:true}),groups=[],exports=[],confirmations=[];
    for(const name of ['pws_account_view.js','pws_account.js'])f.load(name);
    f.cList.startup={ensureGroups:async(ids,current,options)=>{
        groups.push(Array.from(ids));assert.equal(current(),true);assert.equal(options.partial,true);
        f.load('personal-options-transfer.js');
        f.ctx.personalOptionsTransferDependencies=()=>({logged:()=>true,capture:()=>({}),current:()=>true,
            confirm:(message,callback,opts)=>confirmations.push({message,callback,opts}),
            export:async(password)=>exports.push(password),log:()=>{}});
        return true;
    }};
    const help=f.ctx.createAccountHelpView('PWS',f.body,true);f.body.appendChild(help);
    const link=help.querySelector('a');assert.equal(link.textContent,'keep an encrypted account backup');
    assert.deepEqual(groups,[]);assert.deepEqual(exports,[]);
    await link.click();assert.deepEqual(groups,[['personal-options','password-confirmation']]);assert.equal(confirmations.length,1);
    assert.equal(confirmations[0].opts.preserveDialog,true);assert.equal(confirmations[0].opts.confirmLabel,'Export');
    await link.click();assert.equal(confirmations.length,1);assert.deepEqual(exports,[]);
    await confirmations[0].callback('synthetic password');assert.deepEqual(exports,['synthetic password']);
    assert.match(help.textContent,/Account exported/);
});

test('account import rejects a different destination PWS identity before copying other records',async()=>{
    const ctx=vm.createContext({structuredClone});vm.runInContext(source('account-transfer-workflow'),ctx);
    const payload={username:'alice',authHashDigest:'digest',kv:[{key:'other',value:'incoming account'},{key:identityKey,value:'new-key'}]};
    const sourceStore={storeUrl:issuer,list:async()=>[{key:identityKey,value:'old-key'}]};
    const deps={assert(){},auth:async()=>'',digest:async()=>'digest',key:async()=> 'dest',derive:async()=> 'source',decrypt:async(_key,value)=>value};
    await assert.rejects(ctx.prepareAccountImport(payload,'password',sourceStore,deps),/different PWS identity/);
    sourceStore.list=async()=>[{key:identityKey,value:'new-key'}];const plan=await ctx.prepareAccountImport(payload,'password',sourceStore,deps);
    assert.equal(plan.steps[0].key,identityKey);assert.equal(plan.steps[0].status,'existing');
});

test('migration refuses different existing PWS key and retains matching key without rewriting it',async()=>{
    const ctx=vm.createContext({checkMigrationPreview:async()=>{},prepareMigrationIdentity:async()=>[]});vm.runInContext(source('migration-execution-workflow'),ctx);
    const plan={destinationFingerprint:JSON.stringify([[identityKey,'old-key']]),kvs:[{key:identityKey,value:'new-key'}],oldEncKey:'old',newEncKey:'new',newUrl:'https://other.test'};
    const deps={assertCurrent(){},decrypt:async(_key,value)=>value,encrypt:async()=>{throw Error('must not encrypt matching existing key');}};
    await assert.rejects(ctx.prepareMigrationExecution(ctx.createMigrationExecutionPlan(plan,{}),deps),/different PWS identity/);
    plan.destinationFingerprint=JSON.stringify([[identityKey,'new-key']]);const operation=ctx.createMigrationExecutionPlan(plan,{});await ctx.prepareMigrationExecution(operation,deps);
    assert.equal(operation.rows[0].status,'accepted');assert.equal(operation.rows[0].value,'new-key');
});

async function privateStorageFixture(){
    const f=await fixture(),prepared=await f.prepare();
    const account=await f.ctx.pwsProvisionSavedSpace(prepared.instance,prepared.pwsOwnerDid,f.deps());
    vm.runInContext(source('pws_private_storage'),f.ctx);
    const collection=account.instance+'clist-shared/',requests=[],pages=new Map();
    const state={exists:false,spacePolicy:false,collectionPolicy:false,resourcePolicy:false,publicCollection:false,publicResource:false,conflict:false,lost:false,wrongContent:false};
    const deps=f.deps(),nativeFetch=deps.fetch;
    deps.fetch=async(target,init)=>{
        requests.push({target,init});
        assert.equal(init.credentials,'omit');assert.equal(init.redirect,'error');
        if(!target.endsWith('/service')&&!target.endsWith('/meta'))assert.equal(init.referrerPolicy,'no-referrer');
        assert.equal(init.headers['X-CList-Authorization'],undefined);
        const signed=!!init.headers.Authorization;
        if(target.endsWith('/service'))return response(200,{specs:{'https://w3id.org/pws':[{version:'0.5',spaces:origin+'/spaces/',features:['metadata','collection-management','policy','listing']}],'https://w3id.org/pws/authz-profile':[{version:'0.2',signatureAlgorithms:['EdDSA']}]}});
        if(target===account.instance+'meta')return nativeFetch(target,init);
        if(target===account.instance+'policy'||target===collection+'policy'||(target.endsWith('.html/policy')||target.endsWith('.json/policy'))){
            assert.equal(init.method,'GET');assert.ok(signed);
            const policy=target===account.instance+'policy'?state.spacePolicy:target===collection+'policy'?state.collectionPolicy:state.resourcePolicy;
            return response(policy?200:404,policy?{type:'PublicCanRead'}:undefined);
        }
        if(init.method==='POST'){
            assert.equal(target,account.instance);assert.ok(signed);assert.equal(JSON.parse(init.body).id,'clist-shared');
            if(state.exists)return response(409);
            state.exists=true;return response(201);
        }
        if(target===collection)return response(state.exists&&(signed||state.publicCollection)?200:404,{items:[]});
        assert.match(target,new RegExp('^'+collection+'(?:private-test-[a-f0-9-]+\\.html|encrypted-[a-f0-9-]+\\.json)$'));
        if(init.method==='PUT'){
            assert.ok(signed);assert.equal(init.headers['Content-Type'],target.endsWith('.json')?'application/json':'text/html');
            assert.equal(init.headers['If-None-Match'],'*');assert.match(init.headers.Authorization,/digest if-none-match/);
            if(state.conflict||pages.has(target))return response(412);
            pages.set(target,init.body);if(state.lost)throw Error('lost response');
            return response(201);
        }
        if(target.endsWith('.json'))return new Response(pages.has(target)&&(signed||state.publicResource)?pages.get(target):null,{status:pages.has(target)&&(signed||state.publicResource)?200:404,headers:{'Content-Type':'application/json'}});
        return {...response(pages.has(target)&&(signed||state.publicResource)?200:404),headers:new Headers({'Content-Type':'text/html'}),text:async()=>state.wrongContent?'different content':pages.get(target)};
    };
    return {f,account,collection,requests,pages,state,deps,run:()=>f.ctx.pwsRunPrivateStoragePilot(account,deps)};
}
test('private storage pilot uses a dedicated private collection with conditional synthetic creation and owner/anonymous checks',async()=>{
    const x=await privateStorageFixture();const receipt=await x.run();
    assert.equal(receipt.ownerRead,true);assert.equal(receipt.anonymousDenied,true);
    assert.equal(x.pages.get(receipt.url),vm.runInContext('PWS_PRIVATE_TEST_BODY',x.f.ctx));
    assert.match(receipt.url,/clist-shared\/private-test-.*\.html$/);
    assert.equal(x.requests.filter(r=>r.init.method==='POST').length,1);
    assert.equal(x.requests.filter(r=>r.init.method==='PUT').length,1);
    assert.ok(x.requests.some(r=>r.target===receipt.url&&r.init.method==='GET'&&r.init.headers.Authorization));
    assert.ok(x.requests.some(r=>r.target===receipt.url&&r.init.method==='GET'&&!r.init.headers.Authorization));
    assert.ok(x.requests.every(r=>!r.target.includes('clist-published')&&!r.target.includes('zcaps')));
    const second=await x.run();assert.notEqual(second.url,receipt.url);
    assert.equal(x.requests.filter(r=>r.init.method==='POST').length,1);
    assert.equal(x.pages.size,2);
});
test('private storage refuses inherited or explicit policy, anonymous listing, and resource policy without writes or policy changes',async()=>{
    for(const flag of ['spacePolicy','collectionPolicy','resourcePolicy','publicCollection']){
        const x=await privateStorageFixture();x.state.exists=true;x.state[flag]=true;
        await assert.rejects(x.run(),/policy|denial/);
        assert.ok(x.requests.every(r=>r.init.method==='GET'));assert.equal(x.pages.size,0);
    }
    const inherited=await privateStorageFixture();inherited.state.spacePolicy=true;
    await assert.rejects(inherited.run(),/Space has an explicit/);
    assert.ok(inherited.requests.every(r=>r.init.method==='GET'));
});
test('private storage reports exact uncertain write and verification failures, never retries or changes public policy',async()=>{
    for(const flag of ['conflict','lost','wrongContent','publicResource']){
        const x=await privateStorageFixture();x.state[flag]=true;
        await assert.rejects(x.run(),/private-test-.*\.html/);
        assert.equal(x.requests.filter(r=>r.init.method==='PUT').length,1);
        assert.ok(x.requests.every(r=>!r.target.endsWith('/policy')||r.init.method==='GET'));
    }
});
test('private storage rejects changed account, service policy and wrong owner before dispatching content',async()=>{
    const x=await privateStorageFixture(),before=x.requests.length;
    await assert.rejects(x.f.ctx.pwsRunPrivateStoragePilot({...x.account,pwsStage:'prepared'},x.deps),/connected/);
    await assert.rejects(x.f.ctx.pwsRunPrivateStoragePilot({...x.account,pwsOwnerDid:'did:key:wrong'},x.deps),/changed/);
    assert.equal(x.requests.length,before);
    x.f.enabled(false);await assert.rejects(x.run(),/session changed/);
    assert.equal(x.requests.length,before);
});

test('private storage account pilot requires confirmation, connected state and current form; action-only loader leaves account unchanged',async()=>{
    const root=new Element(),fields=new Element();root.appendChild(fields);
    for(const [name,value] of Object.entries({_key:url,title:'Test Space',pwsOwnerDid:'did:key:test',pwsStage:'connected'})){
        const node=new Element('input');node.id=name+'Input';node.value=value;fields.appendChild(node);
    }
    const loads=[],writes=[];let confirmed=false,current=true,dirty=false;
    const CList={serviceAccess:{capture:()=>({current:()=>true})},startup:{ensureGroups:async(ids,valid,options)=>{
        loads.push(Array.from(ids));assert.equal(options.partial,true);assert.equal(valid(),true);
        ctx.pwsCaptureSetup=()=>({});ctx.pwsRunPrivateStoragePilot=async(account)=>{writes.push(account);return {url:url+'clist-shared/private-test.html'};};
        return true;
    }}};
    const ctx=vm.createContext({window:{CList,confirm:message=>{assert.match(message,/synthetic, unencrypted/);return confirmed;}},document:{createElement:tag=>new Element(tag)}});
    for(const name of ['pws_account_view','pws_account'])vm.runInContext(source(name),ctx);
    CList.accountHooks.PWS.decorateForm({root,container:fields,mode:'edit',key:url,data:{pwsStage:'connected',pwsOwnerDid:'did:key:test'},isCurrent:()=>current,isDirty:()=>dirty,updateAccount:()=>assert.fail('pilot must not update account')});
    const button=fields.querySelectorAll('button').find(b=>b.textContent==='Test private storage');
    assert.equal(button.disabled,false);assert.deepEqual(loads,[]);
    await button.onclick();assert.deepEqual(loads,[]);
    confirmed=true;dirty=true;await button.onclick();assert.deepEqual(loads,[]);
    dirty=false;await button.onclick();assert.deepEqual(loads,[['pws-private-storage']]);assert.equal(writes.length,1);
    assert.equal(writes[0].instance,url);assert.equal(writes[0].pwsOwnerDid,'did:key:test');
    assert.match(fields.textContent,/PASS: synthetic private document stored/);
    assert.equal(root.querySelector('#pwsStageInput').value,'connected');
    current=false;await button.onclick();assert.equal(writes.length,1);
});

async function grantFixture(){
    const x=await privateStorageFixture(),r=await fixture(),recipient=(await r.prepare()).pwsOwnerDid;
    for(const name of ['pws_delegation','pws_grants','document-copy','pws_encrypted_document','pws_owned_document'])vm.runInContext(source(name),x.f.ctx);
    const native=x.deps.fetch,revocations=[];let lost=false;
    x.deps.fetch=async(target,init)=>{
        if(!target.includes('/zcaps/revocations/'))return native(target,init);
        revocations.push({target,init});assert.equal(init.method,'POST');assert.match(init.headers.Authorization,/^Signature /);
        assert.equal(init.headers['X-CList-Authorization'],undefined);
        if(lost)throw Error('response lost');
        return response(204);
    };
    return {...x,r,recipient,revocations,lost:()=>lost=true,issue:()=>x.f.ctx.pwsIssueTestGrant(x.account,recipient,x.deps),
        list:()=>x.f.ctx.pwsListTestGrants(x.account,x.f.deps()),
        revoke:id=>x.f.ctx.pwsRevokeStoredTestGrant(x.account,id,x.deps)};
}
test('owner grant history persists as ciphertext, lists without PWS traffic, and revokes only the selected capability',async()=>{
    const x=await grantFixture(),a=await x.issue(),b=await x.issue(),before=x.requests.length;
    const rows=[...x.f.rows].filter(([key])=>key.startsWith('_pws_grant:'));
    assert.equal(rows.length,2);
    for(const [key,value] of rows){assert.equal(key.includes(x.recipient),false);assert.equal(value.includes(x.recipient),false);assert.equal(value.includes(a.capability.invocationTarget),false);}
    const list=await x.list();assert.equal(list.length,2);assert.equal(x.requests.length,before);
    assert.equal(list.every(row=>row.state==='issued'&&row.canRevoke&&!row.capability),true);
    await x.revoke(a.capability.id);
    assert.equal(x.revocations.length,1);assert.equal(JSON.parse(x.revocations[0].init.body).id,a.capability.id);
    const after=await x.list();assert.equal(after.find(row=>row.id===a.capability.id).state,'revoked');
    assert.equal(after.find(row=>row.id===b.capability.id).state,'issued');
    await x.revoke(a.capability.id);assert.equal(x.revocations.length,1);
});
test('owner grant revocation is serialized by durable intent; lost response is not retried',async()=>{
    const x=await grantFixture(),a=await x.issue(),b=await x.issue();
    await Promise.allSettled([x.revoke(a.capability.id),x.revoke(a.capability.id)]);
    assert.equal(x.revocations.length,1);assert.equal((await x.list()).find(row=>row.id===a.capability.id).state,'revoked');
    x.lost();await assert.rejects(x.revoke(b.capability.id),/not confirmed/);
    const uncertain=(await x.list()).find(row=>row.id===b.capability.id);assert.equal(uncertain.state,'uncertain');assert.equal(uncertain.canRevoke,false);
    await assert.rejects(x.revoke(b.capability.id),/already attempted/);assert.equal(x.revocations.length,2);
});
test('grant issuance fails closed if encrypted persistence cannot be confirmed',async()=>{
    const x=await grantFixture(),add=x.deps.kv.add;
    x.deps.kv.add=async(key,value)=>{await add(key,value);if(key.startsWith('_pws_grant:'))throw Error('lost response');};
    await assert.rejects(x.issue(),/not confirmed/);
    assert.equal((await x.list()).length,1);assert.equal(x.revocations.length,0);
});

test('grant manager loads only on explicit action and asks before revoking; closed or dirty forms do nothing',async()=>{
    const root=new Element(),section=new Element();root.appendChild(section);
    const account={type:'PWS',instance:url,pwsOwnerDid:'did:key:test',pwsStage:'connected'};
    let current=true,dirty=false,consent=false,revoked=false;const loads=[],calls=[];
    const ctx=vm.createContext({document:{createElement:tag=>new Element(tag)},window:{confirm:()=>consent,CList:{
        serviceAccess:{capture:()=>({current:()=>true})},startup:{ensureGroups:async ids=>{loads.push(Array.from(ids));return true;}}
    }},pwsCaptureSetup:()=>({}),pwsListTestGrants:async()=>[{id:'grant-id',recipient:'did:key:recipient',url:url+'test.html',expires:'2026-12-22T15:00:00Z',state:revoked?'revoked':'issued',canRevoke:!revoked}],
    pwsRevokeStoredTestGrant:async(_account,id)=>{calls.push(id);revoked=true;}});
    vm.runInContext(source('pws_account_view'),ctx);
    const button=ctx.pwsRenderGrantManager({root,key:url,isCurrent:()=>current,isDirty:()=>dirty},section,()=>account,()=>false);
    assert.equal(loads.length,0);dirty=true;await button.onclick();assert.equal(loads.length,0);
    dirty=false;await button.onclick();assert.deepEqual(loads,[['pws-delegation']]);
    const revoke=section.querySelectorAll('button').find(b=>b.textContent==='Revoke');assert.ok(revoke);
    await revoke.onclick();assert.equal(calls.length,0);
    consent=true;await revoke.onclick();assert.deepEqual(calls,['grant-id']);assert.ok(section.textContent.includes('did:key:recipient \u2014 Revocation confirmed \u2014 expires 2026-12-22T15:00:00Z \u2014 '+url+'test.html'));
    current=false;await button.onclick();assert.equal(loads.length,2);
});

test('encrypted document: real recipient exchange, encrypted upload and owner key persistence; only signed receipt decrypts',async()=>{
    const x=await grantFixture(),context=x.f.ctx;
    for(const name of ['pws_private_storage','pws_delegation','document-copy','pws_encrypted_document','pws_owned_document'])vm.runInContext(source(name),x.r.ctx);
    const exchange=await x.r.ctx.pwsDocExchange(),document={title:'private-note.txt',text:'Confidential test text\n<img src="https://evil.invalid"> Unicode \u03bb'};
    const receipt=await context.pwsIssueEncryptedDocument(x.account,x.recipient,exchange.publicKey,document,x.deps);
    const body=x.pages.get(receipt.capability.invocationTarget);
    assert.ok(body);assert.equal(body.includes(document.title),false);assert.equal(body.includes('Confidential'),false);
    assert.equal(JSON.stringify(receipt).includes('Confidential'),false);assert.equal(receipt.encrypted,true);
    assert.equal(exchange.key.extractable,false);assert.equal((await context.pwsVerifyDocumentReceipt(receipt,x.recipient,exchange)).url,receipt.capability.invocationTarget);
    assert.deepEqual({...await context.pwsDecryptDocument(receipt,exchange,body)},document);
    const row=x.f.rows.get(context.pwsGrantRecordKey(receipt.capability.id));
    const saved=JSON.parse(await context.decryptWithKey(x.f.key,row));
    assert.equal(row.includes(saved.ownerKey),false);assert.equal(row.includes(document.title),false);
    assert.equal(saved.documentReceipt.digest,receipt.digest);
    let reads=0,denied=false;const receiverDeps=x.r.deps();
    receiverDeps.fetch=async(target,init)=>{reads++;assert.equal(target,receipt.capability.invocationTarget);assert.equal(init.method,'GET');assert.equal(init.credentials,'omit');assert.equal(init.referrerPolicy,'no-referrer');assert.match(init.headers['Capability-Invocation'],/^zcap capability=/);return new Response(denied?null:body,{status:denied?404:200,headers:{'Content-Type':'application/json'}});};
    const opened=await x.r.ctx.pwsOpenEncryptedDocument(receipt,x.recipient,exchange,receiverDeps);
    assert.equal(opened.allowed,true);assert.deepEqual({...opened.document},document);assert.equal(reads,1);
    await assert.rejects(x.r.ctx.pwsOpenEncryptedDocument({...receipt,digest:'A'.repeat(43)+'='},x.recipient,exchange,receiverDeps),/signature/);assert.equal(reads,1);
    denied=true;assert.equal((await x.r.ctx.pwsOpenEncryptedDocument(receipt,x.recipient,exchange,receiverDeps)).allowed,false);assert.equal(reads,2);
    const other=await context.pwsDocExchange();
    await assert.rejects(context.pwsVerifyDocumentReceipt(receipt,x.recipient,other),/receipt/);
    await assert.rejects(context.pwsDecryptDocument(receipt,other,body));
    const bad={...receipt,senderKey:other.publicKey};
    await assert.rejects(context.pwsVerifyDocumentReceipt(bad,x.recipient,exchange),/signature/);
    const tampered=JSON.parse(body);tampered.iv=other.publicKey.slice(0,16);
    await assert.rejects(context.pwsDecryptDocument(receipt,exchange,JSON.stringify(tampered)),/digest/);
    assert.equal((await x.list())[0].state,'issued');
    await x.revoke(receipt.capability.id);assert.equal((await x.list())[0].state,'revoked');
});
test('encrypted document does not upload when owner key persistence is uncertain',async()=>{
    const x=await grantFixture(),exchange=await x.f.ctx.pwsDocExchange();
    const add=x.deps.kv.add;x.deps.kv.add=async(key,value)=>{await add(key,value);if(key.startsWith('_pws_grant:'))throw Error('lost response');};
    await assert.rejects(x.f.ctx.pwsIssueEncryptedDocument(x.account,x.recipient,exchange.publicKey,{title:'secret.txt',text:'secret'},x.deps),/not confirmed/);
    assert.equal(x.requests.filter(r=>r.init.method==='PUT').length,0);
});

test('saved encrypted access survives a new capture without the recipient exchange private key; owner can reopen after revocation',async()=>{
    const x=await grantFixture(),sender=x.f.ctx,receiver=x.r.ctx;
    for(const name of ['pws_private_storage','pws_delegation','pws_grants','document-copy','pws_encrypted_document','pws_owned_document','pws_document_library'])vm.runInContext(source(name),receiver);
    vm.runInContext(source('pws_document_library'),sender);
    const exchange=await receiver.pwsDocExchange(),document={title:'library-test.txt',text:'saved encrypted test'};
    const receipt=await sender.pwsIssueEncryptedDocument(x.account,x.recipient,exchange.publicKey,document,x.deps),id=receipt.capability.id;
    const data=x.pages.get(receipt.capability.invocationTarget),before=x.r.calls.length;
    const persisted=await receiver.pwsSaveReceivedDocument(receipt,x.recipient,exchange,x.r.deps(),document.title),localId=persisted.id;
    assert.notEqual(localId,id);assert.equal(x.r.rows.has(receiver.pwsGrantRecordKey(id,'received')),false);
    assert.equal(x.r.calls.length,before);
    const saved=x.r.rows.get(receiver.pwsGrantRecordKey(localId,'received'));
    const plaintext=JSON.parse(await receiver.decryptWithKey(x.r.key,saved));
    assert.equal(saved.includes(plaintext.contentKey),false);assert.equal(saved.includes('library-test.txt'),false);
    assert.equal(plaintext.documentReceipt.capability.id,id);assert.equal(plaintext.exchange,undefined);
    const recipientList=await receiver.pwsListSavedDocuments(x.r.deps()),ownerList=await sender.pwsListSavedDocuments(x.f.deps());
    assert.equal(recipientList.length,1);assert.equal(recipientList[0].role,'recipient');assert.equal(recipientList[0].title,document.title);assert.equal(recipientList[0].contentKey,undefined);
    assert.equal(ownerList[0].title,document.title);assert.equal(ownerList[0].ownerKey,undefined);
    let denied=false,reads=0;
    function recipientDeps(){const deps=x.r.deps();deps.fetch=async(target,init)=>{reads++;assert.equal(target,receipt.capability.invocationTarget);assert.equal(init.method,'GET');assert.match(init.headers['Capability-Invocation'],/^zcap capability=/);return new Response(denied?null:data,{status:denied?404:200,headers:{'Content-Type':'application/json'}});};return deps;}
    const opened=await receiver.pwsOpenSavedDocument(localId,'recipient',recipientDeps());assert.deepEqual({...opened.document},document);
    assert.equal(reads,1);
    await sender.pwsRevokeLibraryDocument(id,x.deps);denied=true;
    assert.equal((await receiver.pwsOpenSavedDocument(localId,'recipient',recipientDeps())).allowed,false);assert.equal(reads,2);
    const owner=await sender.pwsOpenSavedDocument(id,'owner',x.deps);assert.deepEqual({...owner.document},document);
    assert.equal((await sender.pwsListSavedDocuments(x.f.deps()))[0].state,'revoked');
    await assert.rejects(receiver.pwsOpenSavedDocument(localId,'owner',recipientDeps()),/Invalid saved/);assert.equal(reads,2);
    await receiver.pwsForgetReceivedDocument(localId,x.r.deps());
    assert.equal((await receiver.pwsListSavedDocuments(x.r.deps())).length,0);
    assert.equal((await sender.pwsListSavedDocuments(x.f.deps())).length,1);
});
test('persistent recipient access cannot save an expired, tampered or wrong-exchange receipt or request PWS on failure',async()=>{
    const x=await grantFixture(),sender=x.f.ctx,receiver=x.r.ctx;
    for(const name of ['pws_private_storage','pws_delegation','pws_grants','document-copy','pws_encrypted_document','pws_owned_document','pws_document_library'])vm.runInContext(source(name),receiver);
    const exchange=await receiver.pwsDocExchange(),other=await receiver.pwsDocExchange(),document={title:'test.txt',text:'safe'};
    const receipt=await sender.pwsIssueEncryptedDocument(x.account,x.recipient,exchange.publicKey,document,x.deps),before=x.r.calls.length;
    await assert.rejects(receiver.pwsSaveReceivedDocument(receipt,x.recipient,other,x.r.deps()),/receipt/);
    await assert.rejects(receiver.pwsSaveReceivedDocument({...receipt,digest:'A'.repeat(43)+'='},x.recipient,exchange,x.r.deps()),/signature/);
    assert.equal((await receiver.pwsListSavedDocuments(x.r.deps())).length,0);assert.equal(x.r.calls.length,before);
    const persisted=await receiver.pwsSaveReceivedDocument(receipt,x.recipient,exchange,x.r.deps());
    assert.equal((await receiver.pwsSaveReceivedDocument(receipt,x.recipient,exchange,x.r.deps())).id,persisted.id);
    assert.equal((await receiver.pwsListSavedDocuments(x.r.deps())).length,1);
    const clock=vm.runInContext('Date',receiver),oldClock=clock.now;
    try{
        clock.now=()=>Date.parse(receipt.capability.expires)+1000;
        assert.equal((await receiver.pwsListSavedDocuments(x.r.deps()))[0].canOpen,false);
        assert.equal((await receiver.pwsOpenSavedDocument(persisted.id,'recipient',x.r.deps())).allowed,false);
        await assert.rejects(receiver.pwsSaveReceivedDocument(receipt,x.recipient,exchange,x.r.deps()),/expired/);
        assert.equal(x.r.calls.length,before);
    }finally{clock.now=oldClock;}
});

test('Read lists scoped documents once, expands on demand and manages independent grants',async()=>{
    const container=new Element(),calls=[];let consent=false,current=true;const loads=[];
    const owned={id:'owner-id',role:'owner',title:'Owned.txt',owner:'did:key:owner',recipient:'did:key:recipient',url,expires:'2026-12-22T16:00:00Z',state:'saved',canOpen:true,canRevoke:true};
    const privateRow={...owned,id:'private-id',state:'private',recipient:null,canRevoke:false};
    const received={...owned,id:'recipient-id',role:'recipient',title:'Received.txt',canRevoke:false};
    const another={...owned,id:'another-space',url:origin+'/space/elsewhere/clist-shared/encrypted-test.json'};
    let list=[owned,privateRow,received,another];
    const account={instance:origin+'/space/test/',pwsOwnerDid:'did:key:owner'};
    // use the actual Space corresponding to the fixture resource
    account.instance=url.split('/').slice(0,5).join('/')+'/';
    const ctx=vm.createContext({document:{createElement:tag=>new Element(tag)},window:{confirm:()=>consent,CList:{serviceAccess:{capture:()=>({current:()=>true})},startup:{ensureGroups:async()=>true},ui:{view:{feedContainer:container}}}},
        openRightInterface: name=>assert.equal(name,'load-instructions'),loadSavedPage:async(content,page)=>loads.push({content,page}),pwsCaptureSetup:()=>({fetch(){},storage:{}}),readPwsIdentity:async()=>({}),pwsGrantTarget:u=>u.split('/').slice(0,5).join('/')+'/',pwsListSavedDocuments:async()=>list,
        pwsOpenSavedDocument:async(id,role)=>{calls.push(['open',id,role]);return {allowed:true,document:{title:'Opened',text:'Literal <script> text',references:[{title:'Citation',url:'https://example.invalid/source'}]}};},
        pwsRevokeLibraryDocument:async id=>{calls.push(['revoke',id]);owned.canRevoke=false;owned.state='revoked';},
        pwsForgetReceivedDocument:async id=>{calls.push(['forget',id]);list=list.filter(r=>r.id!==id);}});
    vm.runInContext(source('pws_document_library'),ctx);ctx.pwsListSavedDocuments=async()=>list;ctx.pwsOpenSavedDocument=async(id,role)=>{calls.push(['open',id,role]);return {allowed:true,document:{title:'Opened',text:'Literal <script> text',references:[{title:'Citation',url:'https://example.invalid/source'}]}};};
    ctx.pwsRevokeLibraryDocument=async id=>{calls.push(['revoke',id]);owned.canRevoke=false;owned.state='revoked';};ctx.pwsForgetReceivedDocument=async id=>{calls.push(['forget',id]);list=list.filter(r=>r.id!==id);};
    vm.runInContext(source('pws_document_library_view'),ctx);
    const abort=new AbortController(),context={isCurrent:()=>current,signal:abort.signal};
    await ctx.pwsReadDocumentList(account,context);
    assert.equal(calls.length,0);assert.equal(container.querySelectorAll('article').length,1);
    const button=label=>container.querySelectorAll('button').find(b=>b.title===label||b.textContent===label);
    await button('Expand').onclick();assert.deepEqual(calls,[['open','private-id','owner']]);assert.match(container.textContent,/Literal <script> text/);assert.match(container.textContent,/Citation/);assert.equal(button('Collapse').querySelector('span').textContent,'zoom_in_map');
    await button('Collapse').onclick();assert.doesNotMatch(container.textContent,/Literal/);
    await button('Sharing permissions').onclick();
    await button('Revoke').onclick();assert.equal(calls.length,1);
    consent=true;await button('Revoke').onclick();assert.deepEqual(calls.at(-1),['revoke','owner-id']);
    assert.equal(container.querySelectorAll('article').length,1);
    await ctx.pwsReadDocumentList(null,context);assert.match(container.textContent,/Received.txt/);assert.doesNotMatch(container.textContent,/Owned.txt/);
    await button('Forget').onclick();assert.deepEqual(calls.at(-1),['forget','recipient-id']);
    assert.equal(container.querySelectorAll('article').length,0);
    await ctx.pwsReadDocumentList(account,context);await button('Load into editor').onclick();assert.equal(loads.length,1);assert.equal(loads[0].content.chosenEditor,'texteditor');assert.equal(loads[0].page.references[0].title,'Citation');
    current=false;abort.abort();assert.equal(container.children.length,0);
});


test('resharing an owned document uses one immutable resource with distinct recipient keys, grants and expiration',async()=>{
    const x=await grantFixture(),sender=x.f.ctx,first=x.r.ctx,third=await fixture(),second=third.ctx;
    const recipient2=(await third.prepare()).pwsOwnerDid;
    for(const ctx of [first,second])for(const name of ['pws_private_storage','pws_delegation','pws_grants','document-copy','pws_encrypted_document','pws_owned_document','pws_document_library'])vm.runInContext(source(name),ctx);
    vm.runInContext(source('pws_document_library'),sender);
    const document={title:'one-copy.txt',text:'same immutable content',references:[{title:'Shared citation',url:'https://example.invalid/shared',author_name:'Author'}]},e1=await first.pwsDocExchange(),e2=await second.pwsDocExchange();
    const a=await sender.pwsIssueEncryptedDocument(x.account,x.recipient,e1.publicKey,document,x.deps,3600000);
    const target=a.capability.invocationTarget,original=x.pages.get(target),before=x.requests.length;
    assert.equal(Date.parse(a.capability.expires)-Date.parse(a.capability.proof.created),3600000);
    const sources=await sender.pwsListOwnedShareSources(x.account,x.deps);
    assert.equal(sources.length,1);assert.equal(sources[0].title,document.title);assert.equal(x.requests.length,before);
    const b=await sender.pwsReshareEncryptedDocument(x.account,sources[0].id,recipient2,e2.publicKey,x.deps,86400000);
    assert.notEqual(a.capability.id,b.capability.id);assert.notEqual(a.wrappedKey,b.wrappedKey);
    assert.equal(b.capability.controller,recipient2);assert.equal(b.capability.invocationTarget,target);
    assert.equal(b.digest,a.digest);assert.equal(x.pages.size,1);assert.equal(x.pages.get(target),original);
    assert.equal(Date.parse(b.capability.expires)-Date.parse(b.capability.proof.created),86400000);
    assert.ok(x.requests.slice(before).every(r=>r.init.method==='GET'));
    await first.pwsVerifyDocumentReceipt(a,x.recipient,e1);
    await second.pwsVerifyDocumentReceipt(b,recipient2,e2);
    for(const [recipient,receipt,exchange] of [[first,a,e1],[second,b,e2]]){const opened=await recipient.pwsDecryptDocument(receipt,exchange,original);assert.equal(opened.text,document.text);assert.equal(opened.title,document.title);assert.equal(opened.references[0].title,'Shared citation');assert.equal(opened.references[0].url,document.references[0].url);}
    await assert.rejects(first.pwsVerifyDocumentReceipt(b,x.recipient,e1));
    await assert.rejects(second.pwsDecryptDocument(a,e2,original));
    assert.equal((await sender.pwsListOwnedShareSources(x.account,x.deps)).length,1);
    await sender.pwsRevokeLibraryDocument(a.capability.id,x.deps);
    assert.equal(x.revocations.length,1);assert.equal(JSON.parse(x.revocations[0].init.body).id,a.capability.id);
    const rows=await sender.pwsListSavedDocuments(x.deps);
    assert.equal(rows.find(r=>r.id===a.capability.id).state,'revoked');
    assert.equal(rows.find(r=>r.id===b.capability.id).state,'saved');
    const key=await second.pwsSaveReceivedDocument(b,recipient2,e2,third.deps(),document.title);
    assert.equal((await second.pwsListSavedDocuments(third.deps())).find(r=>r.id===key.id).canOpen,true);
    const clock=vm.runInContext('Date',second),oldClock=clock.now;
    try{
        clock.now=()=>Date.parse(b.capability.expires)+1000;
        assert.equal((await second.pwsOpenSavedDocument(key.id,'recipient',third.deps())).allowed,false);
    }finally{clock.now=oldClock;}
});

test('resharing fails closed for invalid duration, wrong owner, changed ciphertext, or unconfirmed grant persistence',async()=>{
    const x=await grantFixture(),sender=x.f.ctx,third=await fixture(),recipient=(await third.prepare()).pwsOwnerDid;
    vm.runInContext(source('pws_document_library'),sender);
    const e1=await sender.pwsDocExchange(),e2=await sender.pwsDocExchange();
    const a=await sender.pwsIssueEncryptedDocument(x.account,x.recipient,e1.publicKey,{title:'test.txt',text:'safe'},x.deps);
    const share=(account=x.account,ttl=300000,id=a.capability.id)=>sender.pwsReshareEncryptedDocument(account,id,recipient,e2.publicKey,x.deps,ttl);
    const before=x.requests.length;
    await assert.rejects(share(x.account,99999999),/lifetime/);
    await assert.rejects(share({...x.account,pwsOwnerDid:recipient}),/Invalid owned/);
    await assert.rejects(share(x.account,300000,'urn:uuid:'+crypto.randomUUID()),/Invalid saved/);
    await assert.rejects(sender.pwsIssueEncryptedDocument(x.account,x.recipient,e1.publicKey,{title:'test.txt',text:'safe'},x.deps,0),/lifetime/);
    assert.equal(x.requests.length,before);
    const target=a.capability.invocationTarget,body=x.pages.get(target),bad=JSON.parse(body);
    bad.iv=bad.iv.replace(/^./,bad.iv[0]==='A'?'B':'A');x.pages.set(target,JSON.stringify(bad));
    await assert.rejects(share(),/digest/);
    x.pages.set(target,body);x.state.publicResource=true;
    await assert.rejects(share(),/denial/);x.state.publicResource=false;
    const add=x.deps.kv.add;
    x.deps.kv.add=async(key,value)=>{await add(key,value);if(key.startsWith('_pws_grant:'))throw Error('lost response');};
    await assert.rejects(share(),/not confirmed/);
    assert.ok(x.requests.slice(before).every(r=>r.init.method==='GET'));
    assert.equal(x.pages.size,1);assert.equal(x.pages.get(target),body);
});

test('private editor document saves with no recipient grant, opens using owner key, and can be shared later without rewriting',async()=>{
    const x=await grantFixture(),sender=x.f.ctx,receiver=x.r.ctx;
    for(const name of ['pws_private_storage','pws_delegation','pws_grants','document-copy','pws_encrypted_document','pws_owned_document','pws_document_library'])vm.runInContext(source(name),receiver);
    vm.runInContext(source('pws_document_library'),sender);
    const document={title:'personal.txt',text:'my private note <img src="https://invalid.example">'};
    const receipt=await sender.pwsSavePrivateDocument(x.account,document,x.deps);
    const body=x.pages.get(receipt.url);assert.ok(body);assert.equal(body.includes(document.text),false);
    assert.equal((await x.list()).length,0);assert.equal(x.revocations.length,0);
    const rows=[...x.f.rows].filter(([k])=>k.startsWith('_pws_grant:'));
    assert.equal(rows.length,2);assert.ok(rows.some(([k])=>k.endsWith(':document')));assert.ok(rows.some(([k])=>k.endsWith(':stored')));
    const stored=JSON.parse(await sender.decryptWithKey(x.f.key,rows.find(([k])=>k.endsWith(':document'))[1]));
    assert.equal(stored.capability,undefined);assert.equal(stored.documentReceipt,undefined);assert.equal(stored.descriptor.url,receipt.url);
    assert.ok(rows.every(([,v])=>!v.includes(document.title)&&!v.includes(stored.ownerKey)));
    const before=x.requests.length,library=await sender.pwsListSavedDocuments(x.deps);
    assert.equal(library.length,1);assert.equal(library[0].recipient,null);assert.equal(library[0].expires,null);assert.equal(library[0].state,'private');assert.equal(library[0].canRevoke,false);
    assert.equal(x.requests.length,before);
    assert.deepEqual({...((await sender.pwsOpenSavedDocument(receipt.id,'owner',x.deps)).document)},document);
    await assert.rejects(sender.pwsRevokeLibraryDocument(receipt.id,x.deps),/no grant/);
    const sources=await sender.pwsListOwnedShareSources(x.account,x.deps);assert.equal(sources[0].id,receipt.id);
    const exchange=await receiver.pwsDocExchange(),grant=await sender.pwsReshareEncryptedDocument(x.account,receipt.id,x.recipient,exchange.publicKey,x.deps,3600000);
    assert.equal(grant.capability.invocationTarget,receipt.url);assert.equal(x.pages.size,1);assert.equal(x.pages.get(receipt.url),body);
    assert.deepEqual({...await receiver.pwsDecryptDocument(grant,exchange,body)},document);
    assert.equal((await sender.pwsListOwnedShareSources(x.account,x.deps))[0].id,receipt.id);
    await sender.pwsRevokeLibraryDocument(grant.capability.id,x.deps);
    assert.deepEqual({...((await sender.pwsOpenSavedDocument(receipt.id,'owner',x.deps)).document)},document);
});
test('private save fails closed before upload on uncertain metadata; failed PUT remains unconfirmed, no grant or overwrite',async()=>{
    for(const lostBefore of [true,false]){
        const x=await grantFixture(),ctx=x.f.ctx;vm.runInContext(source('pws_document_library'),ctx);
        if(lostBefore){const add=x.deps.kv.add;x.deps.kv.add=async(k,v)=>{await add(k,v);if(k.endsWith(':document'))throw Error('lost');};}
        else x.state.conflict=true;
        await assert.rejects(ctx.pwsSavePrivateDocument(x.account,{title:'private',text:'test'},x.deps));
        assert.equal(x.requests.filter(r=>r.init.method==='PUT').length,lostBefore?0:1);
        assert.equal((await x.list()).length,0);
        const rows=await ctx.pwsListSavedDocuments(x.deps);assert.equal(rows.length,1);assert.equal(rows[0].state,'storage-unconfirmed');
        assert.equal((await ctx.pwsListOwnedShareSources(x.account,x.deps)).length,0);
    }
});
test('PWS Save names each account, prompts only for a missing title and guards the selected Space',async()=>{
    let enabled=true,logged=true,current=true,chosen=null,token='session',reads=0,loads=0,prompts=0;const saves=[],messages=[];
    const account={type:'PWS',title:'Space A',instance:url,pwsOwnerDid:'did:key:owner',pwsStage:'connected'},second={...account,title:'Space B',instance:origin+'/space/second/'};
    const CList={defaults:{PWS:origin},state:{authEpoch:1,editorControls:{id:1}},keys:{ACCESS_TOKEN:'token'},storage:{kv:{}},serviceAccess:{capture:()=>({current:()=>enabled})},
        accounts:[{value:JSON.stringify(account)},{value:JSON.stringify(second)}],ui:{saving:{isOpen:()=>current},view:{writeTitle:{textContent:''}}},
        startup:{ensureGroups:async(ids,guard,options)=>{loads++;assert.equal(guard(),true);assert.deepEqual(Array.from(ids),['pws-encrypted-document']);assert.equal(options.partial,true);return true;}}};
    const ctx=vm.createContext({window:{CList},URL,currentEditor:'texteditor',currentLoadedPage:null,_savePanel:{},isRegistered:()=>logged,parseAccountValue:r=>JSON.parse(r.value),
        captureSavePanelOwner:()=>({storeUrl:issuer}),ownsSavePanel:()=>current,getSiteSpecificCookie:()=>token,
        structuredClone,getReferences:()=>[{title:'Reference',url:'https://example.invalid/source'}],editorHandlers:{texteditor:{getContent:async()=>{reads++;return 'private body';}}},pwsCaptureSetup:guard=>({assert:()=>assert.equal(guard(),true)}),
        pwsSavePrivateDocument:async(a,d,deps)=>{deps.assert();saves.push({a,d});return {id:'doc',url};},showStatusMessage:m=>messages.push(m)});
    vm.runInContext(source('service-catalog'),ctx);
    vm.runInContext(source('pws_save'),ctx);
    ctx.pwsChoosePrivateSave=async()=>{prompts++;return chosen;};
    const saver=CList.savers[0];assert.equal(saver.visible(),true);assert.deepEqual(Array.from(saver.destinations(),d=>d.label),['Space A','Space B']);
    const target=saver.destinations()[1];assert.equal(reads,0);assert.equal(loads,0);
    ctx.currentEditor='html';assert.equal(saver.visible(),false);ctx.currentEditor='texteditor';
    logged=false;assert.equal(saver.visible(),false);logged=true;enabled=false;assert.equal(saver.visible(),false);enabled=true;
    await saver.save(target);assert.equal(prompts,1);assert.equal(loads,0);assert.equal(saves.length,0);
    CList.ui.view.writeTitle.textContent='Already titled';await saver.save(target);
    assert.equal(prompts,1);assert.equal(saves[0].a.instance,second.instance);assert.equal(saves[0].d.title,'Already titled');assert.equal(saves[0].d.references[0].title,'Reference');
    CList.ui.view.writeTitle.textContent='';chosen='Chosen title';await saver.save(target);
    assert.equal(prompts,2);assert.equal(saves[1].d.title,chosen);
    ctx.pwsChoosePrivateSave=async()=>{token='other';return chosen;};await saver.save(target);assert.equal(loads,2);assert.equal(saves.length,2);
    CList.accounts.pop();await assert.rejects(saver.save(target),/connected/);assert.equal(saves.length,2);
});

test('cold PWS copy source loads the actual library before resolving list function and preserves references',async()=>{
    const x=await grantFixture(),ctx=x.f.ctx,CList=x.f.CList;
    const document={title:'Cold share',text:'Private body',references:[{title:'Reference',url:'https://example.invalid/ref'}]};
    const receipt=await ctx.pwsSavePrivateDocument(x.account,document,x.deps);
    assert.equal(typeof ctx.pwsListOwnedShareSources,'undefined');
    CList.accounts=[x.account];ctx.parseAccountValue=a=>a;
    const capture=ctx.pwsCaptureSetup;ctx.pwsCaptureSetup=valid=>({...capture(valid),fetch:x.deps.fetch});
    const loads=[];let active=true,retireOnLoad=false;
    CList.startup={ensureGroups:async(ids,current,options)=>{
        loads.push(Array.from(ids));assert.equal(options.partial,true);assert.equal(current(),true);
        await Promise.resolve();
        if(retireOnLoad){active=false;return false;}
        if(typeof ctx.pwsListOwnedShareSources==='undefined')vm.runInContext(source('pws_document_library'),ctx);
        return current();
    }};
    vm.runInContext(source('service-catalog'),ctx);
    vm.runInContext(source('pws_account'),ctx);
    const provider=ctx.documentCopySources(()=>active).at(-1);
    assert.equal(provider.label,x.account.title);assert.equal(loads.length,0);
    const before=x.requests.length,writes=x.f.writes.length;
    const rows=await provider.list(()=>active);
    assert.deepEqual(loads,[['pws-document-library']]);assert.equal(rows.length,1);assert.equal(rows[0].id,receipt.id);
    assert.equal(x.requests.length,before);assert.equal(x.f.writes.length,writes);
    const copy=await provider.read(rows[0],()=>active);
    assert.equal(copy.content,document.text);assert.equal(copy.references[0].url,document.references[0].url);
    assert.equal(x.f.writes.length,writes);
    retireOnLoad=true;await assert.rejects(provider.list(()=>active),/library unavailable/);
    assert.equal(x.f.writes.length,writes);
});
test('private owner descriptor signature binds resource before any network access',async()=>{
    const x=await grantFixture(),ctx=x.f.ctx;vm.runInContext(source('pws_document_library'),ctx);
    const saved=await ctx.pwsSavePrivateDocument(x.account,{title:'test',text:'test private'},x.deps),before=x.requests.length;
    const key=ctx.pwsGrantRecordKey(saved.id,'document'),row=JSON.parse(await ctx.decryptWithKey(x.f.key,x.f.rows.get(key)));
    row.descriptor.url=x.account.instance+'clist-shared/encrypted-'+crypto.randomUUID()+'.json';
    x.f.rows.set(key,await ctx.encryptWithKey(x.f.key,JSON.stringify(row)));
    await assert.rejects(ctx.pwsOpenSavedDocument(saved.id,'owner',x.deps),/signature/);
    assert.equal(x.requests.length,before);
});
test('missing title dialog has no Space selector and cannot close a replacement modal',async()=>{
    let modal=null,specs=[],active=true;
    const document={createElement:tag=>new Element(tag),getElementById:()=>modal};
    const ctx=vm.createContext({window:{CList:{}},document,buildDialogModal:(_title,body,buttons)=>{
        modal=new Element();modal.appendChild(body);modal.contains=node=>node.parentNode===modal;
        modal.remove=()=>{modal=null;};specs=buttons;
    }});
    vm.runInContext(source('pws_save'),ctx);
    const account={title:'A',instance:url};
    const pending=ctx.pwsChoosePrivateSave(account,()=>active);
    assert.equal(modal.querySelectorAll('select').length,0);
    modal.querySelector('input').value='Chosen title';
    specs[0].onClick();assert.equal(await pending,'Chosen title');assert.equal(modal,null);
    const cancel=ctx.pwsChoosePrivateSave(account,()=>active);specs[1].onClick();assert.equal(await cancel,null);
    const stale=ctx.pwsChoosePrivateSave(account,()=>active);const old=specs[0];modal=new Element();active=false;
    old.onClick();assert.equal(await stale,null);assert.ok(modal,'stale action must not close replacement modal');
});

test('private document round trip preserves portable references without local action metadata',async()=>{
    const x=await grantFixture(),ctx=x.f.ctx;vm.runInContext(source('pws_document_library'),ctx);
    const reference={title:'Source',url:'https://example.invalid/ref',author_name:'Author',summary:'A citation',id:'local-dom',replyToken:{type:'Mastodon',statusId:'local'},token:'private'};
    const saved=await ctx.pwsSavePrivateDocument(x.account,{title:'Reference test',text:'body',references:[reference]},x.deps);
    const opened=await ctx.pwsOpenSavedDocument(saved.id,'owner',x.deps);
    assert.equal(opened.allowed,true);const ref=opened.document.references[0];
    assert.equal(ref.title,'Source');assert.equal(ref.url,reference.url);assert.equal(ref.author_name,'Author');assert.equal(ref.summary,'A citation');
    assert.equal(ref.id,null);assert.equal(ref.replyToken,null);assert.equal(ref.token,undefined);
    assert.equal(ctx.pwsDocValidateContent({title:'legacy',text:'body'}).references,undefined);
    assert.throws(()=>ctx.pwsDocValidateContent({title:'invalid',text:'body',references:[{title:{secret:true}}]}),/Invalid reference/);
});

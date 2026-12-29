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
        }}};
    const ctx=vm.createContext({window:{CList,crypto},crypto,TextEncoder,TextDecoder,URL,atob,btoa,structuredClone,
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
    const f=accountFixture();f.cList.keys.PWS_IDENTITY_KEY=identityKey;f.records.set(identityKey,'corrupt ciphertext');f.add('pws',{type:'PWS',title:'PWS'});
    const accounts=await f.ctx.loadAccountRecords(f.session);assert.deepEqual(Array.from(accounts,a=>a.key),['pws']);
    await assert.rejects(f.ctx.saveAccount({key:identityKey,data:{type:'PWS',title:'Overwrite'}},f.session),/reserved/);
    await assert.rejects(f.ctx.deleteAccount(identityKey,f.session),/reserved/);assert.equal(f.records.get(identityKey),'corrupt ciphertext');
});

test('PWS registration has no startup I/O; setup group is excluded from guests, unrelated and configured-account plans',()=>{
    const c=vm.createContext({window:{CList:{}},document:{getElementById:()=>null}});for(const name of ['pws_account_view','pws_account','feature-plan'])vm.runInContext(source(name),c);
    assert.equal(c.window.CList.schemas.PWS.type,'PWS');
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=c.createFeaturePlan(groups);
    const pws=profile=>Array.from(profile.scripts).filter(s=>s.includes('/pws/'));
    assert.deepEqual(pws(plan.foundation),[]);assert.deepEqual(pws(plan.forAccountTypes([])),[]);assert.deepEqual(pws(plan.forAccountTypes(['Mastodon'])),[]);
    assert.equal(pws(plan.forAccountTypes(['PWS'])).length,2);assert.deepEqual(pws(plan.forAccountTypes(['PWS'],['PWS'])),[]);
    const demand=plan.resolve(['pws-setup']);assert.equal(pws(demand).length,5);assert.equal(demand.scripts.some(s=>s.includes('/editors/')),false);
    const publication=plan.resolve(['pws-publication']);assert.equal(pws(publication).length,6);assert.equal(publication.scripts.some(s=>s.includes('/editors/')),false);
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

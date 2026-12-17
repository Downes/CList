const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const document=()=>({id:'owner/document',format:'richtext',title:'Original',accessPolicy:'invitation-v1',hostedEditingEnabled:true,expiresAt:null,createdAt:1,updatedAt:2});
const response=(body,status=200)=>({ok:status>=200&&status<300,status,json:async()=>body});
function fixture(sequence){
    let current=true;const requests=[];
    const context=vm.createContext({URL,structuredClone,Uint8Array,btoa,atob,window:{crypto:{randomUUID:()=> 'operation-one'}},
        wsUrlToRestBase:value=>value.replace(/^wss:/,'https:'),fetch:async(url,init)=>{
            requests.push({url,init});const next=sequence.shift();if(next instanceof Error)throw next;
            return typeof next==='function'?next():next;
        }});
    for(const file of ['collab_share_requests.js','collab_opening_workflow.js'])
        vm.runInContext(fs.readFileSync('js/services/collab/'+file,'utf8'),context);
    const target={wsUrl:'wss://selected.invalid',docId:'owner/document',token:'owner-token',storeUrl:'store',title:'Original',
        assertCurrent(){if(!current)throw Error('Expired ownership');}};
    return {context,target,requests,expire(){current=false;},run:()=>context.prepareCollabOwnedDocument(target,'richtext')};
}
const capabilities=()=>response({contractVersion:1,formats:['richtext'],invitation:{supported:true,roles:['read','edit']},groupGrants:false,
    hostedEditingPolicy:true,revocationExpiry:true,hostedReaders:['richtext'],hostedEditors:['richtext']});

test('owned preparation returns existing v1 document and rejects a different editor without fallback',async()=>{
    const f=fixture([capabilities(),response(document())]);assert.equal((await f.run()).id,'owner/document');assert.equal(f.requests.length,2);
    const other=fixture([capabilities(),response({...document(),format:'latex'})]);
    await assert.rejects(other.run(),/different editor/);assert.equal(other.requests.length,2);
});
test('owned preparation preserves confirmed legacy and unsupported servers without creating',async()=>{
    for(const status of [404,409]){
        const f=fixture([capabilities(),response({},status),response({id:'owner/document',allow_anonymous:true})]);
        assert.equal(await f.run(),null);assert.equal(f.requests.length,3);assert.ok(f.requests.every(row=>row.init.method==='GET'));
    }
    const unsupported=fixture([response({},404)]);assert.equal(await unsupported.run(),null);assert.equal(unsupported.requests.length,1);
});
test('owned preparation creates only after both explicit metadata misses and captures original title',async()=>{
    let release;const pending=new Promise(resolve=>{release=resolve;});
    const f=fixture([()=>pending,response({},404),response({},404),response(document(),201)]);
    const operation=f.run();f.target.title='Replacement';f.target.docId='replacement';f.target.token='replacement-token';release(capabilities());
    assert.equal((await operation).id,'owner/document');assert.equal(f.requests.length,4);
    const write=f.requests[3];assert.equal(write.init.method,'POST');assert.equal(write.init.headers.Authorization,'Bearer owner-token');
    assert.equal(JSON.parse(write.init.body).title,'Original');assert.equal(JSON.parse(write.init.body).id,'owner/document');
});
test('403 on either metadata endpoint never falls back or creates',async()=>{
    for(const sequence of [[capabilities(),response({},403)],[capabilities(),response({},404),response({},403)]]){
        const count=sequence.length,f=fixture(sequence);await assert.rejects(f.run(),error=>error.status===403);
        assert.equal(f.requests.length,count);assert.ok(f.requests.every(row=>row.init.method==='GET'));
    }
});
test('uncertain creation cannot be replayed; a later confirmed document can be recovered by reading',async()=>{
    const f=fixture([capabilities(),response({},404),response({},404),Error('private network detail'),
        capabilities(),response({},404),response({},404),capabilities(),response(document())]);
    await assert.rejects(f.run(),/could not be confirmed/);await assert.rejects(f.run(),/needs review/);
    assert.equal(f.requests.filter(row=>row.init.method==='POST').length,1);
    assert.equal((await f.run()).id,'owner/document');assert.equal(f.requests.filter(row=>row.init.method==='POST').length,1);
});
test('stale ownership blocks subsequent metadata reads and retains an accepted create without replay',async()=>{
    let f=fixture([()=>{f.expire();return capabilities();}]);await assert.rejects(f.run(),/Expired ownership/);assert.equal(f.requests.length,1);
    let release;const pending=new Promise(resolve=>{release=resolve;});
    f=fixture([capabilities(),response({},404),response({},404),()=>pending]);
    const operation=f.run();
    while(f.requests.length<4)await new Promise(resolve=>setImmediate(resolve));
    f.expire();release(response(document(),201));await assert.rejects(operation,/Expired ownership/);
    assert.equal(f.requests.filter(row=>row.init.method==='POST').length,1);
});


test('local promotion requires new owner metadata and never falls back to legacy or anonymous sharing',async()=>{
 const draft={};
 for(const responses of [[capabilities(),response(document())],[capabilities(),response({},404),response({id:'owner/document'})],[response({},404)]]){
  const f=fixture(responses);await assert.rejects(f.context.prepareCollabOwnedDocument(f.target,'richtext',{localDraft:draft}),/draft|already|support/i);assert.ok(f.requests.every(row=>row.init.method==='GET'));
 }
 const anon=fixture([]);anon.target.token='anonymous';await assert.rejects(anon.context.prepareCollabOwnedDocument(anon.target,'richtext',{localDraft:draft}),/Log in/);assert.equal(anon.requests.length,0);
});
test('confirmed local promotion creation can be reused after setup failure without another POST',async()=>{
 const draft={},f=fixture([capabilities(),response({},404),response({},404),response(document(),201),capabilities(),response(document())]);
 const create=()=>f.context.prepareCollabOwnedDocument(f.target,'richtext',{localDraft:draft});
 assert.equal((await create()).id,'owner/document');assert.equal((await create()).id,'owner/document');assert.equal(f.requests.filter(row=>row.init.method==='POST').length,1);
 const other=f.context.prepareCollabOwnedDocument(f.target,'richtext',{localDraft:{},fetch:async url=>url.endsWith('/api/capabilities')?capabilities():response(document())});await assert.rejects(other,/remote document/);
});

test('new LaTeX project creation requires explicit capability and sends a detached validated full seed',async()=>{
 const {validateLatexProject,seedDefaultProject}=await import('../js/editors/shared/latex-project-contract.js');
 const seed=seedDefaultProject();seed.files.push({id:'chapter',path:'chapter.tex',source:'Existing local content'});
 const enabled=capabilities();const body=await enabled.json();body.latexProjectVersions=[1];body.formats.push('latex');
 const f=fixture([response(body),response({},404),response({},404),response({...document(),format:'latex'},201)]);
 await f.context.prepareCollabOwnedDocument(f.target,'latex',{seed,validateLatexProject});const payload=JSON.parse(f.requests.at(-1).init.body);assert.equal(payload.seed.files.length,2);assert.equal(payload.seed.files[1].source,'Existing local content');
 const blocked=fixture([capabilities(),response({},404),response({},404)]);await assert.rejects(blocked.context.prepareCollabOwnedDocument(blocked.target,'latex',{seed,validateLatexProject}),/does not yet support/);assert.ok(blocked.requests.every(row=>row.init.method==='GET'));
});

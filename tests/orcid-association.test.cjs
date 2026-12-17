const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function context(){const ctx=vm.createContext({window:{CList:{}},URL,location:{origin:'https://localhost:51888'},structuredClone,console,AbortController});
for(const file of ['orcid_account','orcid_association_workflow','orcid_profile','orcid_association'])vm.runInContext(fs.readFileSync('js/services/orcid/'+file+'.js','utf8'),ctx);return ctx;}
test('static public profile, exports and id-only account contract',async()=>{const ctx=context();vm.runInContext(fs.readFileSync('tests/helpers/orcid-association-fixture.js','utf8'),ctx);let count=0;await ctx.runOrcidStaticChecks((value,label)=>{assert.ok(value,label);count++;});assert.equal(count,12);});
test('stale public response cannot replace another account',async()=>{
const ctx=context();let resolve,rendered=0,source='original',error='';const row={key:'mine',value:source};
const view={current:()=>true,selected:()=>row.key,accounts(){},bind(){},render(p){if(p)rendered++;},message(v){error=v;}};
const api=ctx.createOrcidAssociationController(view,{current:()=>true,accounts:()=>[row],parse:()=>({type:'ORCID',orcidId:'0000-0002-1825-0097'}),log(){},fetch:()=>new Promise(r=>resolve=r)});
const pending=api.refresh();row.value='replacement';resolve({ok:true,json:async()=>({})});await pending;assert.equal(rendered,0);assert.match(error,/changed/);api.destroy();});
test('identity-only module and callback are on demand, not code exchange',()=>{const html=fs.readFileSync('index.html','utf8'),callback=fs.readFileSync('callback.html','utf8');assert.ok(html.includes('"id": "orcid-openid"'));assert.ok(callback.includes('orcid_callback.js'));const code=fs.readFileSync('js/services/orcid/orcid_openid.js','utf8');assert.ok(code.includes("response_type:'id_token',scope:'openid'"));assert.ok(!code.includes('/oauth/token'));});

test('ORCID website actions open the relevant dialogue without background popup polling',async()=>{
 const ctx=context();let reads=0;const calls=[],row={key:'mine',value:'original'};
 const view={current:()=>true,selected:()=>row.key,accounts(){},bind(){},render(){},message(){},external:(url,mode)=>calls.push([url,mode])};
 const api=ctx.createOrcidAssociationController(view,{current:()=>true,accounts:()=>[row],parse:()=>({type:'ORCID',orcidId:'0000-0002-1825-0097'}),log(){},editAccounts:(key,mode)=>calls.push([key,mode]),fetch:async()=>{reads++;return {ok:true,json:async()=>({})};}});
 await api.refresh();api.open('edit');assert.deepEqual(calls[0],['mine','tools']);
 api.open('register');assert.deepEqual(calls[1],['https://orcid.org/register','register']);assert.equal(reads,1);api.destroy();
});

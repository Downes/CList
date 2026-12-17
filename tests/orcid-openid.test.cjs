const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{webcrypto}=require('node:crypto');
function context(){const ctx=vm.createContext({window:{CList:{}},URL,location:{origin:'https://localhost:51888'},URLSearchParams,Uint8Array,TextDecoder,TextEncoder,atob,btoa,AbortController,console,structuredClone});for(const name of ['orcid_account','orcid_openid','orcid_callback'])vm.runInContext(fs.readFileSync('js/services/orcid/'+name+'.js','utf8'),ctx);return ctx;}
test('OpenID real signature, claims, single-use popup and callback checks',async()=>{const ctx=context();vm.runInContext(fs.readFileSync('tests/helpers/orcid-openid-fixture.js','utf8'),ctx);let count=0;await ctx.runOrcidOpenIdChecks((v,l)=>{assert.ok(v,l);count++;},webcrypto);assert.ok(count>=25);});
test('denial, timeout and blocked popup reject without a token exchange',async()=>{
for(const kind of ['denial','timeout','blocked']){const ctx=context();let listener,timeout;const popup={closed:false,close(){},location:{replace(){}}};
const flow=ctx.startOrcidOpenId({clientId:'APP-test-client',popup:kind==='blocked'?null:popup,origin:'https://localhost:51888',isCurrent:()=>true},{random:()=> 'state',listen:f=>listener=f,unlisten(){},timer:f=>{timeout=f;return 1;},clearTimer(){},interval:()=>1,clearInterval(){}});
const result=assert.rejects(flow.promise);if(kind==='denial')await listener({origin:'https://localhost:51888',source:popup,data:{kind:'clist-orcid-openid',state:'state',error:'denied'}});if(kind==='timeout')timeout();await result;}
});

test('standard client autofill is domain-scoped and explicit instance override wins',()=>{
 const ctx=context();vm.runInContext(fs.readFileSync('defaults.js','utf8'),ctx);
 assert.equal(ctx.orcidInstanceClientId(),'APP-NUH7R6B99S9SWU27');
 ctx.location.origin='https://clist.mooc.ca';assert.equal(ctx.orcidInstanceClientId(),'APP-NUH7R6B99S9SWU27');
 ctx.location.origin='https://other.example';assert.equal(ctx.orcidInstanceClientId(),'');
 ctx.window.CList.config={orcidClientId:'APP-other-client'};assert.equal(ctx.orcidInstanceClientId(),'APP-other-client');
 ctx.window.CList.config.orcidClientId='';assert.equal(ctx.orcidInstanceClientId(),'');
});

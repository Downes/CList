const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('redirect.html','utf8');
const source=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(s=>s.trim()).join('\n');
function fixture(hash='',search='',fail=false){
 const location=new URL('https://localhost.mooc.ca:51888/redirect.html'+search+hash),writes=[],cookies=[],imports=[],history=[],message={textContent:''};let closed=0;
 const ctx=vm.createContext({URL,URLSearchParams,window:{location,close:()=>closed++},document:{referrer:'',title:'Redirect',getElementById:()=>message},history:{replaceState:(...args)=>history.push(args)},console:{error(){}},localStorage:{setItem:(...args)=>writes.push(args)},setSiteSpecificCookie:(...args)=>cookies.push(args),loadOrcidRedirect:async path=>{imports.push(path);if(fail)throw Error('fixture load failure');}});
 vm.runInContext(source.replace("import('./js/services/orcid/orcid_callback.js?v=2026-12-16.5')","loadOrcidRedirect('./js/services/orcid/orcid_callback.js?v=2026-12-16.5')"),ctx);
 return {ctx,writes,cookies,imports,history,message,closed:()=>closed};
}
test('registered redirect.html routes ORCID fragments without touching kvstore cookies',async()=>{
 for(const hash of ['#id_token=fixture&state=fixture','#error=access_denied&state=fixture']){
 const f=fixture(hash,'?username=fixture&token=fixture');await f.ctx.window.onload();assert.equal(f.imports.length,1);assert.equal(f.cookies.length,0);assert.equal(f.writes.length,0);
 }
});
test('legacy query login is rejected without installing or broadcasting a partial session',async()=>{
 const f=fixture('','?username=fixture&token=fixture&passphrase=fixture&next=https%3A%2F%2Fstore.invalid%2F');await f.ctx.window.onload();assert.equal(f.imports.length,0);assert.equal(f.cookies.length,0);assert.equal(f.writes.length,0);assert.equal(f.closed(),0);assert.equal(f.history[0][2],'/redirect.html');assert.match(f.message.textContent,/sign in using Login/);
});
test('ORCID redirect import failure clears fragment and shows feedback without login writes',async()=>{
 const f=fixture('#id_token=fixture&state=fixture','',true);await f.ctx.window.onload();assert.equal(f.history[0][2],'/redirect.html');assert.match(f.message.textContent,/Could not complete ORCID/);assert.equal(f.cookies.length,0);assert.equal(f.writes.length,0);
});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');
const html=fs.readFileSync('index.html','utf8');let attached=null;
const ctx=vm.createContext({window:{CList:{ui:{}}},URL,console:{error(){}},setTimeout,clearTimeout,
 document:{getElementById:id=>attached?.id===id?attached:attached?.querySelector('#'+id),createElement:tag=>new Element(tag)},
 sessionStorage:{getItem:()=>null},AUTH_PANEL_HTML:html.slice(html.indexOf('<div id="authModal"'),html.lastIndexOf('</body>')),
 fixtureAttach:root=>{root.isConnected=true;attached=root;},fixtureDetach:root=>{root.isConnected=false;if(attached===root)attached=null;}});
for(const name of ['core/session-source','accounts/session-lifecycle-workflow','accounts/auth-panel-state','accounts/auth-panel-view','accounts/auth-panel'])vm.runInContext(fs.readFileSync('js/'+name+'.js','utf8'),ctx);
for(const name of ['auth-panel-fixture','early-auth-fixture'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'.js','utf8'),ctx);
let count=0;
for(const[name,run]of vm.runInContext('earlyAuthCases',ctx))test(name,()=>run((ok,label)=>{assert.ok(ok,label);count++;}));
test.after(()=>console.log('Early auth shared checks:',count));
test('main entry runs form and shared session reads before storage, utilities and startup',()=>{
 const scripts=[...html.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*>/g)].map(match=>match[1].split('?')[0]);
 const form=scripts.indexOf('js/accounts/auth-panel.js');
 for(const name of ['session-source','../accounts/session-lifecycle-workflow']){
  const path=name==='session-source'?'js/core/session-source.js':'js/accounts/session-lifecycle-workflow.js';assert.ok(scripts.indexOf(path)<form);
 }
 const late=JSON.parse(html.match(/id="app-core-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]).map(url=>url.split('?')[0]);
 for(const path of ['js/accounts/local-kvstore.js','js/core/utilities.js','js/core/app-startup.js','js/accounts/kvstore.js']){assert.ok(late.includes(path));assert.equal(scripts.includes(path),false);}
 assert.equal(scripts.filter(path=>path==='js/accounts/auth-panel.js').length,1);
 assert.match(html,/<script src="js\/accounts\/auth-panel.js[^>]+defer data-auth-shell>/);
 const groups=JSON.parse(html.match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 assert.equal(groups.find(group=>group.id==='auth-form').scripts.length,0);
});
test('auth storage uses the tab rather than shared cookies or localStorage in every mode',()=>{
 const local=new Map(),tab=new Map(),doc={cookie:'access_token_store_invalid=remote'};
 const C={config:{flaskSiteUrl:'https://store.invalid'}},window={CList:C,location:{protocol:'https:'}};
 const storage=map=>({getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)});
 const context=vm.createContext({window,document:doc,URL,Date,console,localStorage:storage(local),sessionStorage:storage(tab)});
 vm.runInContext(fs.readFileSync('js/core/session-source.js','utf8'),context);
 assert.equal(context.getSiteSpecificCookie(C.config.flaskSiteUrl,'access_token'),null);
 context.setSiteSpecificCookie(C.config.flaskSiteUrl,'access_token','remote-tab');
 C.config.flaskSiteUrl=C.LOCAL_KVSTORE_URL;
 context.setSiteSpecificCookie(C.config.flaskSiteUrl,'access_token','local');
 assert.equal(context.getSiteSpecificCookie(C.config.flaskSiteUrl,'access_token'),'local');
 C.config.flaskSiteUrl='https://store.invalid';window.location.protocol='file:';
 assert.equal(context.getSiteSpecificCookie(C.config.flaskSiteUrl,'access_token'),'remote-tab');
 context.deleteSiteSpecificCookie(C.config.flaskSiteUrl,'access_token');
 assert.equal(context.getSiteSpecificCookie(C.config.flaskSiteUrl,'access_token'),null);
 assert.equal(local.size,0);
 // The pre-2026-12-30 shared login cookie is never read
 // (line 32) and is expired when the script loads.
 assert.match(doc.cookie,/^access_token_store_invalid=; expires=[^;]+; path=\/; Secure; SameSite=None$/);
});
test('a valid local session hint keeps Login/Register hidden until real restoration',()=>{
 const f=ctx.earlyAuthFixture();try{
  f.cookies.set('token','existing');f.cookies.set('user','alice');f.cookies.set('expires',new Date(Date.now()+60000).toISOString());
  ctx.sessionStorage={getItem:()=> 'key-present'};
  for(const id of ['loginButton','registerButton'])f.p.get(id).style.display='none';
  delete f.C.ui.authShellGuestReady;ctx.installEarlyAuthShell();
  assert.equal(f.C.ui.authShellGuestReady,undefined);assert.equal(f.p.get('loginButton').style.display,'none');
  assert.equal(f.events.length,0);
 }finally{ctx.sessionStorage={getItem:()=>null};f.close();}
});
test('core loading timeout reports a retryable form failure without credential requests',async()=>{
 const f=ctx.earlyAuthFixture();let expire;ctx.setTimeout=callback=>{expire=callback;return 1;};ctx.clearTimeout=()=>{};
 try{
  f.p.controller.open('login');f.p.fill();const pending=ctx.submitAuthModal();expire();await pending;
  assert.equal(f.events.length,0);assert.equal(f.state().busy,false);assert.match(f.state().error,/still loading/);
 }finally{ctx.setTimeout=setTimeout;ctx.clearTimeout=clearTimeout;f.close();}
});

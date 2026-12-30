const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('js/core/session-source.js', 'utf8');
const workflow = fs.readFileSync('js/accounts/auth-session-workflow.js', 'utf8');
const lifecycle = fs.readFileSync('js/accounts/session-lifecycle-workflow.js', 'utf8');
const keys = {USERNAME:'username', ACCESS_TOKEN:'access_token', TOKEN_EXPIRES:'token_expires', EDITOR_DRAFT_PREFIX:'draft_', LOGOUT_MESSAGE:'logout'};
const store = 'https://store.invalid';
function storage() {
    const data = new Map();
    return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
}
function browser() {
    const cookies = new Map(), localStorage = storage();
    const document = {get cookie(){return [...cookies].map(([k,v])=>`${k}=${v}`).join('; ');},set cookie(value){const [pair,...attributes]=value.split('; ');const at=pair.indexOf('=');if(attributes.some(x=>x.startsWith('expires=')&&Date.parse(x.slice(8))<Date.now()))cookies.delete(pair.slice(0,at));else cookies.set(pair.slice(0,at),pair.slice(at+1));}};
    function tab(serverUrl=store, protocol='https:', sessionStorage=storage()) {
        const context=vm.createContext({window:{CList:{config:{flaskSiteUrl:serverUrl}},location:{protocol}},document,localStorage,sessionStorage,URL,Date,console});
        for(const code of [source,workflow,lifecycle]) vm.runInContext(code,context);
        const deps={keys,server:()=>serverUrl,local:()=>serverUrl==='http://local.clist',epoch:()=>0,
            assertCurrent(){},exportKey:async key=>key,getKey:k=>sessionStorage.getItem(k),setKey:(k,v)=>sessionStorage.setItem(k,v),removeKey:k=>sessionStorage.removeItem(k),
            getCookie:context.getSiteSpecificCookie,cookie:context.getSiteSpecificCookie,setCookie:context.setSiteSpecificCookie,deleteCookie:context.deleteSiteSpecificCookie,
            get:k=>sessionStorage.getItem(k),set:(k,v)=>sessionStorage.setItem(k,v),remove:k=>sessionStorage.removeItem(k),listKeys:()=>[]};
        const snapshot=()=>context.sessionSnapshot(deps);
        return {context,sessionStorage,snapshot,valid:()=>context.sessionSnapshotValid(snapshot(),Date.now()),login:username=>context.installAuthSession({serverUrl},{username,token:'token-'+username,expires:'2099-01-01'},'key-'+username,deps),logout:()=>context.clearCapturedSession(snapshot(),deps)};
    }
    return {tab,document,localStorage};
}
for(const [mode,server,protocol] of [['remote',store,'https:'],['Local','http://local.clist','https:'],['file',store,'file:']]) {
    test(`${mode}: separate tabs retain their own complete login across login, reload and logout`,async()=>{
        const b=browser(),a=b.tab(server,protocol),c=b.tab(server,protocol);
        await a.login('alice'); await c.login('bob');
        assert.equal(a.snapshot().username,'alice'); assert.equal(a.snapshot().token,'token-alice'); assert.equal(a.snapshot().key,'key-alice'); assert.ok(a.valid());
        assert.equal(c.snapshot().username,'bob'); assert.ok(c.valid());
        assert.ok(!b.tab(server,protocol).valid());
        const reloaded=b.tab(server,protocol,a.sessionStorage);assert.ok(reloaded.valid());assert.equal(reloaded.snapshot().username,'alice');
        c.logout();assert.ok(!c.valid());assert.ok(a.valid());assert.equal(a.snapshot().token,'token-alice');
    });
}
test('legacy shared auth cannot silently establish or resurrect a tab login',async()=>{
    const b=browser(),a=b.tab();b.document.cookie='access_token_store_invalid=old-token';b.document.cookie='username_store_invalid=alice';b.document.cookie='token_expires_store_invalid=2099-01-01';
    a.sessionStorage.setItem(store+'_alice_encKey','old-key');assert.ok(!a.valid());
    await a.login('alice');a.logout();assert.ok(!a.valid());assert.equal(a.snapshot().token,null);
});
test('site-specific sessions distinguish ports on the same hostname',()=>{
    const b=browser(),a=b.tab();a.context.setSiteSpecificCookie(store,'access_token','one');a.context.setSiteSpecificCookie(store+':8443','access_token','two');assert.equal(a.context.getSiteSpecificCookie(store,'access_token'),'one');
});

test('selected account server stays per tab across reload while new tabs use the shared default',()=>{
    const html=fs.readFileSync('index.html','utf8');
    const selection=html.slice(html.indexOf('        if (window._launcherConfig'),html.indexOf('</script>',html.indexOf('        if (window._launcherConfig')));
    const localStorage=storage(),a=storage(),b=storage(),key='clist_kvstore_url';
    const boot=sessionStorage=>{
        const CList={config:{flaskSiteUrl:'http://local.clist'},keys:{KVSTORE_URL:key}};
        vm.runInNewContext(selection,{window:{CList},localStorage,sessionStorage});return CList.config.flaskSiteUrl;
    };
    localStorage.setItem(key,store);assert.equal(boot(a),store);
    localStorage.setItem(key,'https://other.invalid');assert.equal(boot(b),'https://other.invalid');
    assert.equal(boot(a),store);
});
test('pane pre-paint uses the same tab auth key, never a legacy cookie',async()=>{
    const html=fs.readFileSync('index.html','utf8');
    const prepaint=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(match=>match[1].includes('pane-boot-style'))[1];
    const b=browser(),a=b.tab();b.document.cookie='access_token_store_invalid=old-token';
    const C=a.context.window.CList;C.keys={...keys,PANE_STATE_LOGGED_IN:'in',PANE_STATE_LOGGED_OUT:'out'};
    let style;Object.assign(b.document,{createElement:()=>({dataset:{}}),head:{appendChild:el=>{style=el;}}});
    vm.runInContext(prepaint,a.context);assert.equal(style.dataset.loggedIn,'false');
    await a.login('alice');vm.runInContext(prepaint,a.context);assert.equal(style.dataset.loggedIn,'true');
});

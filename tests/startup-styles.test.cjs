const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const {buildShellCss}=require('../tools/build-shell-css.cjs');
test('loading overlay stays out of the initial body flex layout before deferred CSS',()=>{
    const postcss=require('../slides/clist-slides-poc/node_modules/postcss');
    const root=postcss.parse(fs.readFileSync('css/shell.css','utf8'));
    const values={};root.walkRules('#loading-indicator',rule=>rule.walkDecls(decl=>{values[decl.prop]=decl.value;}));
    assert.equal(values.display,'none');
    assert.equal(values.position,'fixed');
});
test('critical stylesheet stays synchronized with canonical full styles',()=>{
    assert.equal(fs.readFileSync('css/shell.css','utf8'),buildShellCss());
});
test('only shell CSS blocks initial rendering; deferred styles retain their order',()=>{
    const html=fs.readFileSync('index.html','utf8');
    const links=[...html.matchAll(/<link\b[^>]*>/g)].map(m=>m[0]).filter(tag=>/rel="stylesheet"/.test(tag));
    assert.equal(links.length,1); assert.match(links[0],/css\/shell.css/);
    const urls=JSON.parse(html.match(/id="app-feature-styles"[^>]*>([\s\S]*?)<\/script>/)[1]);
    assert.deepEqual(urls.map(url=>url.split('?')[0]),['css/interface.css','css/reader.css','css/kvlist.css','css/sidebar.css','css/material-icons.css']);
    for(const url of urls) assert.ok(fs.existsSync(url.split('?')[0]));
    assert.equal((html.match(/<svg class="shell-icon"/g)||[]).length,3);
    const css=fs.readFileSync('css/shell.css','utf8');
    for(const selector of ['#feed-container','#main-content','#divider','#generic-modal','@media (max-width: 768px)']) assert.ok(css.includes(selector),selector);
    assert.ok(fs.statSync('css/shell.css').size<30000);
});
test('stylesheet retry preserves successful sheets and coalesces concurrent downloads',async()=>{
    const context=vm.createContext({document:{getElementById:()=>null}});
    vm.runInContext(fs.readFileSync('js/core/app-startup.js','utf8'),context);
    const calls=[]; let fail=true;
    const load=context.createStartupStyleLoader(['a','b'],async url=>{calls.push(url);if(url==='b'&&fail)throw Error('network');});
    await assert.rejects(load(),/network/); fail=false;
    await Promise.all([load(),load()]);
    assert.deepEqual(calls,['a','b','b']);
});
test('style subsets defer tool sheets and share successful files across stages',async()=>{
    const context=vm.createContext({document:{getElementById:()=>null}});
    vm.runInContext(fs.readFileSync('js/core/app-startup.js','utf8'),context);
    const calls=[],load=context.createStartupStyleLoader(['account.css','tools.css'],async url=>calls.push(url));
    await load([]);assert.deepEqual(calls,[]);
    await load(['account.css']);assert.deepEqual(calls,['account.css']);
    await load();assert.deepEqual(calls,['account.css','tools.css']);
});
test('real stylesheet loader accepts load, removes failed links and times out visibly',async()=>{
    let link,timeout,removed=0;
    const context=vm.createContext({document:{getElementById:()=>null,createElement:()=>({remove(){removed++;}}),head:{appendChild(node){link=node;}}},setTimeout(callback){timeout=callback;return 1;},clearTimeout(){}});
    vm.runInContext(fs.readFileSync('js/core/app-startup.js','utf8'),context);
    const accepted=context.loadStartupStyle('css/a.css');assert.equal(link.rel,'stylesheet');assert.equal(link.href,'css/a.css');
    link.onload();await accepted;assert.equal(removed,0);assert.equal(link.onload,null);
    const failed=context.loadStartupStyle('css/b.css');link.onerror();await assert.rejects(failed,/Interface styles could not load/);
    const stalled=context.loadStartupStyle('css/c.css');timeout();await assert.rejects(stalled,/Interface styles could not load/);
    assert.equal(removed,2);
});

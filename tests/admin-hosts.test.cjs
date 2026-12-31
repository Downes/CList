// Admin "Host agreements" (draft): real workflow/view/controller with a fake KVStore.
// Hostile inputs: HTML in names/messages, non-https or odd origins, invalid issuers, stale replies.
const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');
const textNode=text=>{const node=new Element('#text');node.text=String(text);return node;};
const ctx=vm.createContext({window:{CList:{ui:{}}},document:{createElement:tag=>new Element(tag),createTextNode:textNode,baseURI:'https://clist.invalid/'},URL,setTimeout,Date,console:{error(){}}});
for(const name of ['admin-settings-apps','admin-settings-workflow','admin-settings-view','admin-settings','admin-hosts-workflow','admin-hosts-view','admin-hosts'])vm.runInContext(fs.readFileSync(scriptPath(name+'.js'),'utf8'),ctx,{filename:name+'.js'});
const run=code=>vm.runInContext(code,ctx);
const STORE='https://store.invalid',OTHER='https://kvstore.other.invalid';
let sequence=0;
const flush=()=>new Promise(resolve=>setTimeout(resolve,0));
function fixture({pending=[]}={}){
    const C=ctx.window.CList;C.config={flaskSiteUrl:STORE};C.defaults={SUGGESTED_HOSTS:[OTHER,'http://plain.invalid',STORE,'https://x.invalid/path',OTHER]};
    C.state={authEpoch:++sequence};C.keys={ACCESS_TOKEN:'token',USERNAME:'user'};
    const state={token:'private-token',local:false,requests:[],gate:null,offer:{alreadyAcceptsUs:false,alreadyAsked:false},
        hosts:{issuer:STORE,accepts:[],pending,declined:[],outgoing:[],acceptedBy:[],lastRecheck:null}};
    ctx.getSiteSpecificCookie=(url,key)=>key==='user'?'alice':state.token;C.isLocalMode=()=>state.local;
    const reply=body=>({ok:true,status:200,json:async()=>body});
    ctx.fetch=async(url,options={})=>{
        state.requests.push({url,options});if(state.gate)await state.gate;
        const path=url.slice(STORE.length),body=options.body?JSON.parse(options.body):{};
        if(path==='/admin/hosts')return reply(state.hosts);
        if(path.startsWith('/admin/hosts/inspect'))return reply({issuer:new URL(url).searchParams.get('issuer'),metadataValid:true,host:{name:'<img src=x onerror=1>',services:[{origin:'https://bin.other.invalid',type:'CListBin'},{origin:'javascript:alert(1)',type:'x'}],acceptsUs:false}});
        if(path==='/admin/hosts/approve'||path==='/admin/hosts/accepts'&&options.method==='POST'){
            state.hosts.pending=state.hosts.pending.filter(row=>row.issuer!==body.issuer);state.hosts.accepts.push({issuer:body.issuer,added_at:1,added_by:'alice'});
            return reply({status:'accepted',offerRequest:{issuer:body.issuer,...state.offer}});
        }
        if(path.startsWith('/admin/hosts/accepts')&&options.method==='DELETE'){state.hosts.accepts=[];return reply({status:'removed'});}
        if(path==='/admin/hosts/send'){state.hosts.outgoing.push({issuer:body.issuer,sent_at:2,http_status:202,result:'received'});return reply({issuer:body.issuer,httpStatus:202,result:'received'});}
        if(path==='/admin/hosts/recheck'){state.rechecks=(state.rechecks||0)+1;state.hosts.lastRecheck=(state.hosts.lastRecheck||0)+1;state.hosts.acceptedBy=state.recheckResult||[];return reply({status:'started'});}
        if(url==='https://clist.invalid/docs/host-agreements.md')return {ok:true,status:200,text:async()=>'# Host agreements\n\nSee [the spec](service-authentication.md).'};
        return {ok:false,status:404,json:async()=>({error:'not_found'})};
    };
    const panel=new Element('div');
    // Opening also starts the automatic recheck; let it settle before the test looks.
    const open=async()=>{await run('createAdminHosts')(panel,run('adminHostsApp()')).load();await flush();await flush();return panel;};
    const buttons=label=>panel.querySelectorAll('button').filter(button=>button.textContent===label);
    const click=async label=>{const button=buttons(label)[0];if(!button)throw Error('Missing button '+label);await button.onclick();};
    const sent=path=>state.requests.filter(row=>row.url===STORE+path);
    return {state,panel,open,buttons,click,sent};
}

test('host origins must be canonical https; bare hosts get https', ()=>{
    const origin=run('adminHostOrigin');
    assert.equal(origin('kvstore.example.org'),'https://kvstore.example.org');
    assert.equal(origin('https://Kvstore.Example.org/'),'https://kvstore.example.org');
    for(const bad of ['http://a.example','https://a.example/x','https://u:p@a.example','https://a.example?x=1','https://a.example#x','javascript:alert(1)','',null,42])assert.equal(origin(bad),null,String(bad));
});

test('normalization drops invalid issuers and services and refuses a bad own issuer', ()=>{
    const data=run('normalizeAdminHosts')({issuer:STORE,pending:[{issuer:'http://evil.invalid'},{issuer:OTHER,name:'x'.repeat(500),message:7}],acceptedBy:[{issuer:OTHER,services:[{origin:'http://s.invalid'},{origin:'https://s.invalid',type:'Survey'}]}]});
    assert.equal(data.pending.length,1);assert.equal(data.pending[0].name.length,100);assert.equal(data.pending[0].message,'');
    assert.deepEqual(JSON.parse(JSON.stringify(data.acceptedBy[0].services)),[{origin:'https://s.invalid',type:'Survey'}]);
    assert.throws(()=>run('normalizeAdminHosts')({issuer:'http://store.invalid'}),/Invalid host agreements/);
    assert.deepEqual(JSON.parse(JSON.stringify(run('adminSuggestedHosts')([OTHER,'http://a.invalid',STORE,OTHER],STORE))),[OTHER]);
});

test('Host agreements needs a hosted session and appears in the mobile picker only then', ()=>{
    const f=fixture();assert.equal(run('adminHostsApp()').baseUrl,STORE);
    const labels=()=>run('createAdminSettingsPicker')({back(){}}).querySelectorAll('button').map(button=>button.textContent);
    assert.ok(labels().includes('Host agreements'));
    f.state.local=true;assert.equal(run('adminHostsApp()'),null);assert.ok(!labels().includes('Host agreements'));
    f.state.local=false;f.state.token='';assert.equal(run('adminHostsApp()'),null);
});

test('hostile pending text stays literal; approve sends nothing to the other host', async()=>{
    const f=fixture({pending:[{issuer:OTHER,name:'<b>Trusted Host</b>',message:'<script>x</script>',received_at:1,expires_at:2}]});
    await f.open();
    assert.ok(f.panel.textContent.includes('<b>Trusted Host</b>')&&f.panel.textContent.includes('unverified'));
    assert.equal(f.panel.querySelectorAll('b').length+f.panel.querySelectorAll('script').length,0);
    assert.equal(f.state.requests[0].options.headers.Authorization,'Bearer private-token');assert.equal(f.state.requests[0].options.redirect,'error');
    await f.click('Approve');
    assert.equal(f.sent('/admin/hosts/approve').length,1);assert.equal(f.sent('/admin/hosts/send').length,0,'no automatic return request');
    assert.ok(f.panel.textContent.includes('accept your users in return'));
    const area=f.panel.querySelector('.admin-hosts-message');area.value='Hello <i>there</i>';area.oninput();
    await f.click('Ask them in return');
    const send=f.sent('/admin/hosts/send');assert.equal(send.length,1);
    assert.deepEqual(JSON.parse(send[0].options.body),{issuer:OTHER,message:'Hello <i>there</i>'});
    assert.ok(f.panel.textContent.includes('Requests you sent')&&f.panel.textContent.includes('received'));
});

test('no return offer when the other host already accepts us', async()=>{
    const f=fixture({pending:[{issuer:OTHER,received_at:1,expires_at:2}]});f.state.offer={alreadyAcceptsUs:true,alreadyAsked:false};
    await f.open();await f.click('Approve');
    assert.equal(f.buttons('Ask them in return').length,0);assert.ok(f.panel.textContent.includes('already accepts your users'));
});

test('Remove needs a second confirmation', async()=>{
    const f=fixture();f.state.hosts.accepts=[{issuer:OTHER,added_at:1,added_by:'alice'}];await f.open();
    await f.click('Remove…');assert.equal(f.state.requests.filter(row=>row.options.method==='DELETE').length,0);
    await f.click('Cancel');assert.equal(f.buttons('Remove').length,0);
    await f.click('Remove…');await f.click('Remove');
    const del=f.state.requests.filter(row=>row.options.method==='DELETE');assert.equal(del.length,1);assert.equal(del[0].url,STORE+'/admin/hosts/accepts?issuer='+encodeURIComponent(OTHER));
});

test('Add a host: suggestions only fill the box; bad addresses are never sent; inspect then accept', async()=>{
    const f=fixture();await f.open();const before=f.state.requests.length;
    assert.deepEqual(f.panel.querySelectorAll('.admin-hosts-suggestions')[0].querySelectorAll('button').map(button=>button.textContent),['kvstore.other.invalid']);
    await f.click('kvstore.other.invalid');assert.equal(f.state.requests.length,before,'a suggestion sends nothing');
    assert.equal(f.panel.querySelector('#admin-hosts-address').value,'kvstore.other.invalid');
    // Each render replaces the box, so type into the one currently shown.
    const type=value=>{const input=f.panel.querySelector('#admin-hosts-address');input.value=value;input.oninput();};
    for(const bad of ['http://plain.invalid',STORE,'https://x.invalid/path']){type(bad);await f.click('Inspect');}
    assert.equal(f.state.requests.length,before,'invalid or own addresses are not sent');
    type('kvstore.other.invalid');await f.click('Inspect');
    assert.equal(f.sent('/admin/hosts/inspect?issuer='+encodeURIComponent(OTHER)).length,1);
    assert.ok(f.panel.textContent.includes('<img src=x onerror=1>')&&!f.panel.querySelector('img'));
    assert.ok(f.panel.textContent.includes('bin.other.invalid (CListBin)')&&!f.panel.textContent.includes('javascript:'));
    await f.click('Accept their users');assert.equal(f.sent('/admin/hosts/accepts').length,1);assert.equal(f.sent('/admin/hosts/send').length,0);
});

test('items keep their parts on one row; Help stacks over Admin and renders the sanitized document', async()=>{
    const f=fixture({pending:[{issuer:OTHER,name:'Other',received_at:1,expires_at:2}]});f.state.hosts.accepts=[{issuer:OTHER,added_at:1,added_by:'alice'}];
    await f.open();
    // Each row is host · details · buttons, with the scheme left off the host.
    for(const item of f.panel.querySelectorAll('.admin-hosts-item').slice(0,2)){
        assert.deepEqual(item.children.map(child=>child.className),['admin-hosts-origin','admin-hosts-details','admin-hosts-actions']);
        assert.equal(item.children[0].textContent,'kvstore.other.invalid');assert.equal(item.children[0].tagName,'span');
    }
    const stacked=[];ctx.showStackedModal=(content,opts)=>stacked.push({content,opts});
    const parsed=[];ctx.window.ensureMarkdownParser=async()=>{};ctx.window.marked={parse:(text,opts)=>{parsed.push(opts);return '<h1>Host agreements</h1><p>See <a href="service-authentication.md">the spec</a>.</p>';}};
    let sanitized=0;ctx.window.sanitizeHtml=html=>{sanitized++;return html;};
    assert.equal(f.buttons('Help').length,1);await f.click('Help');
    assert.equal(stacked.length,1);assert.equal(stacked[0].opts.wide,true);
    const help=stacked[0].content;assert.ok(help.textContent.includes('Safety rules')&&help.textContent.includes('not verified'));
    const read=help.querySelectorAll('button').find(button=>button.textContent.startsWith('Read the draft'));
    await read.onclick();
    assert.equal(sanitized,1,'document passes through the shared sanitizer');assert.equal(parsed[0].async,false);
    const link=help.querySelector('.admin-hosts-document').querySelector('a');
    assert.equal(link.href,'https://clist.invalid/docs/service-authentication.md');assert.equal(link.target,'_blank');
    assert.equal(f.state.requests.filter(row=>row.url.endsWith('host-agreements.md'))[0].options.redirect,'error');
});

test('opening rechecks automatically and shows the result; no Refresh/Recheck controls', async()=>{
    const f=fixture();f.state.recheckResult=[{issuer:OTHER,name:'Other',services:[{origin:'https://bin.other.invalid',type:'CListBin'}]}];
    await f.open();
    assert.equal(f.state.rechecks,1);assert.equal(f.buttons('Refresh').length+f.buttons('Recheck now').length,0);
    assert.ok(f.panel.textContent.includes('You are store.invalid'));
    assert.ok(f.panel.textContent.includes('Services: bin.other.invalid (CListBin)'),'recheck result shown without a manual refresh');
});

test('a reply for a changed account or closed panel is dropped', async()=>{
    const f=fixture({pending:[{issuer:OTHER,name:'Late'}]});let release;f.state.gate=new Promise(resolve=>release=resolve);
    const loading=f.open();await flush();f.state.token='replacement';release();await loading;
    assert.ok(!f.panel.textContent.includes('Late'),'old-session reply not rendered');
    const g=fixture({pending:[{issuer:OTHER}]});await g.open();const approve=g.buttons('Approve')[0].onclick;g.panel.isConnected=false;
    const count=g.state.requests.length;await approve();assert.equal(g.state.requests.length,count,'closed panel sends nothing');
});

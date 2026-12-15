const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const context=vm.createContext({document:menuShellDocument(),structuredClone,URL,URLSearchParams,queueMicrotask,console:{error(){}},window:{CList:{state:{},config:{},ui:{},savers:[],loaders:[]},addEventListener(){}}});
const files=['session-source','utilities','feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle',
    'service-preferences','service-preferences-view','oauth_callback','oauth-client'];
for(const name of files)vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context,{filename:name+'.js'});
vm.runInContext('OAuthClient.onCallback=()=>{};',context);
for(const name of ['dropbox','dropbox_session','dropbox_save_workflow','dropbox_save_view','dropbox_save','dropbox_picker_view','dropbox_picker','dropbox_setup','dropbox_setup_view','dropbox_account'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context,{filename:name+'.js'});
for(const name of ['startup-foundation','service-settings','discord-loading','dropbox-enablement'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('dropboxEnablementCases',context))test(name,{timeout:3000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Dropbox enablement shared assertions:',count));
test('shared OAuth client automatically schedules pickup before any provider registers',async()=>{
    const queued=[],handlers=[],controller={register:type=>handlers.push(type),pickup:async()=>{controller.picked=true;}};
    const isolated=vm.createContext({window:{CList:{startup:{afterFeatures:fn=>queued.push(fn)}}},oauthCallbackController:()=>controller});
    vm.runInContext(fs.readFileSync('js/accounts/oauth-client.js','utf8'),isolated);
    assert.equal(queued.length,1);assert.equal(handlers.length,0);await queued[0]();assert.equal(controller.picked,true);
    vm.runInContext("OAuthClient.onCallback('Dropbox',()=>{});",isolated);assert.equal(queued.length,1);assert.deepEqual(handlers,['Dropbox']);
});
test('all sixty-four production profiles preserve order and Dropbox late registration has no effects',()=>{
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups),all=Array.from(plan.scripts);
    const types=['Mastodon','Bluesky','Discord','Blogger','WordPress','Dropbox'],counts=[9,5,9,3,6,10];
    for(let mask=0;mask<64;mask++){
        const enabled=['LOCALRSS','Etherpad','gRSShopper','Hypothesis','AI','JSONBin','Gist','0x0','CListBin','Calendar','Collab','Annotate',...types.filter((_type,i)=>mask&(1<<i))],omitted=new Set(groups.filter(g=>g.onDemand||(g.accountType&&!enabled.includes(g.accountType))).flatMap(g=>g.scripts));
        assert.deepEqual(Array.from(plan.forAccountTypes(enabled).scripts),all.filter(url=>!omitted.has(url)));
        assert.equal(plan.forAccountTypes(enabled).scripts.length,210+counts.reduce((n,count,i)=>n+(mask&(1<<i)?count:0),0));
    }
    assert.ok(plan.forAccountTypes([]).scripts.some(url=>url.startsWith('js/accounts/oauth-client.js')));
    const files=groups.find(g=>g.id==='dropbox').scripts,C={schemas:{},ui:{},state:{}},callbacks=[];
    const late=vm.createContext({window:{CList:C},OAuthClient:{onCallback:type=>callbacks.push(type)},fetch:()=>{throw Error('Unexpected service effect');}});
    for(const file of files)vm.runInContext(fs.readFileSync(file.split('?')[0],'utf8'),late);
    assert.equal(files.length,10);assert.ok(C.schemas.Dropbox);assert.equal(C.savers[0].label,'Save to Dropbox');assert.equal(C.loaders[0].label,'Load from Dropbox');assert.deepEqual(callbacks,['Dropbox']);
});

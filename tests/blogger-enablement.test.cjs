const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');const body=new Element('body');
const document={body,addEventListener(){},getElementById:id=>body.querySelector('#'+id),createElement(tag){const node=new Element(tag);Object.defineProperty(node,'isConnected',{get(){return !!this.parentNode?.isConnected;}});node.contains=target=>{for(let n=target;n;n=n.parentNode)if(n===node)return true;return false;};return node;}};
const context=vm.createContext({document,structuredClone,URL,history:{pushState(){}},console:{error(){}},window:{CList:{state:{},config:{},ui:{},publishers:{},readers:{}},location:{origin:'https://fixture.invalid'},addEventListener(){}}});
const files=['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state',
    'session-lifecycle-workflow','session-lifecycle','service-preferences','service-preferences-view','ui','oauth_account_workflow','oauth_account','oauth_account_view','oauth-client',
    'account-reauthorization','account-form','account-panel','account-setup','account-setup-view','blogger_setup','blogger_setup_view','blogger'];
for(const name of files)vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context,{filename:name+'.js'});
context.buildDialogModal=context.window.CList.ui.buildDialogModal;
for(const name of ['startup-foundation','service-settings','oauth-account','blogger-setup','discord-loading','blogger-enablement'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('bloggerEnablementCases',context))test(name,{timeout:3000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Blogger enablement shared assertions:',count));
test('all sixteen production profiles retain exact order and Blogger registration has no effects',()=>{
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups);
    const types=['Mastodon','Bluesky','Discord','Blogger'],counts=[9,5,9,3],all=Array.from(plan.scripts);
    for(let mask=0;mask<16;mask++){
        const enabled=['WordPress','Dropbox','LOCALRSS','Etherpad','gRSShopper','Hypothesis','AI','JSONBin','Gist','0x0','CListBin','Calendar','Collab','Annotate',...types.filter((_type,index)=>mask&(1<<index))],omit=new Set(groups.filter(g=>g.onDemand||(g.accountType&&!enabled.includes(g.accountType))).flatMap(g=>g.scripts));
        assert.deepEqual(Array.from(plan.forAccountTypes(enabled).scripts),all.filter(url=>!omit.has(url)));
        assert.equal(plan.forAccountTypes(enabled).scripts.length,235+counts.reduce((sum,n,index)=>sum+(mask&(1<<index)?n:0),0));
    }
    const files=groups.find(g=>g.id==='blogger').scripts;assert.equal(files.length,3);
    const C={schemas:{},publishers:{}},late=vm.createContext({window:{CList:C},fetch:()=>{throw Error('Unexpected service effect');}});
    for(const file of files)vm.runInContext(fs.readFileSync(file.split('?')[0],'utf8'),late);
    assert.ok(C.schemas.Blogger);assert.equal(typeof C.publishers.Blogger.publish,'function');assert.equal(typeof C.accountFlows.Blogger,'function');
});

const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');const body=new Element('body');
const document={body,getElementById:()=>null,createElement(tag){const node=new Element(tag);Object.defineProperty(node,'isConnected',{get(){return !!this.parentNode?.isConnected;}});return node;}};
const context=vm.createContext({URL,history:{pushState(){}},window:{CList:{ui:{},readers:{},defaults:{DISCORD_BRIDGE:'https://discord.mooc.ca'}},addEventListener(){}},document,structuredClone,AbortController,setTimeout:()=>0,escapeHtml:value=>String(value),console:{error(){}}});
for(const file of ['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle','oauth_callback','account-reauthorization','account-form','account-panel','reader-state','reader'])vm.runInContext(fs.readFileSync(scriptPath(file + '.js'),'utf8'),context,{filename:file+'.js'});
for(const file of ['startup-foundation','discord-loading'])vm.runInContext(fs.readFileSync('tests/helpers/'+file+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('discordLoadingCases',context))test(name,{timeout:2000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Discord loading shared assertions:',count));
test('production three-service matrix preserves exact order and registers Discord without effects',()=>{
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups);
    const types=['Mastodon','Bluesky','Discord'],all=Array.from(plan.scripts);
    assert.equal(all.length,418);
    for(let mask=0;mask<8;mask++){
        const enabled=['Blogger','WordPress','Dropbox','LOCALRSS','Etherpad','gRSShopper','Hypothesis','AI','JSONBin','Gist','0x0','CListBin','Calendar','Collab','Annotate',...types.filter((_type,index)=>mask&(1<<index))];
        const omitted=new Set(groups.filter(group=>group.onDemand||(group.accountType&&!enabled.includes(group.accountType))).flatMap(group=>group.scripts));
        assert.deepEqual(Array.from(plan.forAccountTypes(enabled).scripts),all.filter(url=>!omitted.has(url)));
        assert.equal(plan.forAccountTypes(enabled).scripts.length,229+(enabled.includes('Mastodon')?9:0)+(enabled.includes('Bluesky')?5:0)+(enabled.includes('Discord')?9:0));
    }
    assert.deepEqual(Array.from(plan.forAccountTypes(null).scripts),all.filter(url=>!groups.some(group=>group.onDemand&&group.scripts.includes(url))));
    const files=groups.find(group=>group.id==='discord').scripts;assert.equal(files.length,9);
    const C={schemas:{},publishers:{},readers:{},ui:{},state:{}},late=vm.createContext({window:{CList:C},fetch:()=>{throw Error('Unexpected service request during registration');}});
    for(const url of files)vm.runInContext(fs.readFileSync(url.split('?')[0],'utf8'),late,{filename:url});
    assert.ok(C.schemas.Discord);assert.equal(typeof C.readers.Discord.initialize,'function');assert.equal(typeof C.publishers.Discord.publish,'function');assert.equal(typeof C.accountFlows.Discord,'function');
});

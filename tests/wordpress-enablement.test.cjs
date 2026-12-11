const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const {Element}=require('./helpers/account-fixture.cjs'),{NavigationElement}=require('./helpers/navigation-dom.cjs');Element.prototype.matches=NavigationElement.prototype.matches;
class ParsedHtml {
    parseFromString(html){const images=[...html.matchAll(/<img[^>]*src="([^"]*)"[^>]*>/g)].map(match=>({source:match[1],src:match[1],getAttribute(){return this.src;},setAttribute(_key,value){this.src=value;}}));
        return {querySelectorAll:()=>images,body:{textContent:html.replace(/<[^>]*>/g,''),get innerHTML(){let result=html;for(const image of images)result=result.replace(image.source,image.src);return result;}}};}
}
const context=vm.createContext({document:menuShellDocument(),structuredClone,URL,URLSearchParams,Headers,FormData,Blob,AbortController,atob,btoa,setTimeout,clearTimeout,DOMParser:ParsedHtml,
    console:{error(){},log(){}},window:{CList:{state:{},config:{},ui:{},publishers:{},readers:{}},addEventListener(){}}});
const files=['feature-plan','feature-loader','app-startup','service-catalog','service-preferences-state','service-preferences-workflow','account-state','session-lifecycle-workflow','session-lifecycle',
    'service-preferences','service-preferences-view','ui','oauth_account_workflow','oauth_account','oauth_account_view','oauth_callback','oauth_callback_view','oauth-client',
    'wordpress_auth_workflow','wordpress_auth','wordpress_auth_view','wordpress_setup','wordpress_setup_view'];
for(const name of files)vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context,{filename:name+'.js'});
context.buildDialogModal=context.window.CList.ui.buildDialogModal;
vm.runInContext('let wordPressAuthHandler;OAuthClient.onCallback=(_type,handler)=>{wordPressAuthHandler=handler;};',context);
vm.runInContext(fs.readFileSync('js/services/wordpress/wordpress.js','utf8'),context);
for(const name of ['startup-foundation','service-settings','oauth-account','wordpress-auth','wordpress-setup','discord-loading','wordpress-enablement'])vm.runInContext(fs.readFileSync('tests/helpers/'+name+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('wordPressEnablementCases',context))test(name,{timeout:3000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('WordPress enablement shared assertions:',count));
test('all thirty-two production profiles preserve order and WordPress late registration has no effects',()=>{
    const groups=JSON.parse(fs.readFileSync('index.html','utf8').match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]),plan=context.createFeaturePlan(groups),all=Array.from(plan.scripts);
    const types=['Mastodon','Bluesky','Discord','Blogger','WordPress'],counts=[9,5,9,3,6];
    for(let mask=0;mask<32;mask++){
        const enabled=['Dropbox','LOCALRSS','Etherpad','gRSShopper','Hypothesis','AI','JSONBin','Gist','0x0','CListBin','Calendar','Collab','Annotate',...types.filter((_type,i)=>mask&(1<<i))],omitted=new Set(groups.filter(g=>g.onDemand||(g.accountType&&!enabled.includes(g.accountType))).flatMap(g=>g.scripts));
        assert.deepEqual(Array.from(plan.forAccountTypes(enabled).scripts),all.filter(url=>!omitted.has(url)));
        assert.equal(plan.forAccountTypes(enabled).scripts.length,229+counts.reduce((n,count,i)=>n+(mask&(1<<i)?count:0),0));
    }
    const files=groups.find(g=>g.id==='wordpress').scripts,C={schemas:{},publishers:{}},callbacks=[];
    const late=vm.createContext({window:{CList:C},OAuthClient:{onCallback:(type,handler)=>callbacks.push([type,handler])},fetch:()=>{throw Error('Unexpected service effect');}});
    for(const file of files)vm.runInContext(fs.readFileSync(file.split('?')[0],'utf8'),late);
    assert.equal(files.length,6);assert.ok(C.schemas.WordPress);assert.equal(typeof C.publishers.WordPress.publish,'function');assert.equal(typeof C.accountFlows.WordPress,'function');assert.equal(callbacks[0][0],'WordPress');
});

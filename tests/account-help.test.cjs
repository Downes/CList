const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {fixture}=require('./helpers/account-fixture.cjs');
function sources(directory='js') {
 return fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry=>entry.name==='vendor'?[]:entry.isDirectory()?sources(directory+'/'+entry.name):entry.name.endsWith('.js')?[directory+'/'+entry.name]:[]);
}
test('every built-in account owns its help in the schema producer',()=>{
 const found=new Map();
 for(const file of sources()){
  const source=fs.readFileSync(file,'utf8');
  const match=source.match(/window\.CList\.schemas(?:\[['"]([^'"]+)['"]\]|\.([\w]+))\s*=\s*\{/);if(!match)continue;
  const type=match[1]||match[2],definition=source.match(/accountHelp:\s*(\{[\s\S]*?\n    \}),/);
  assert.ok(definition,type+' has local modal help');
  const help=vm.runInNewContext('('+definition[1]+')');
  for(const mode of ['fields','create','edit']){
   assert.ok(help[mode].length,type+' '+mode);
   for(const entry of help[mode]){assert.equal(typeof entry.label,'string');assert.equal(typeof entry.text,'string');assert.ok(entry.text.length>10);}
  }
  assert.ok(help.onboarding.create.text.length>40,type+' remote setup guidance');
  assert.ok(help.onboarding.connect.text.length>40,type+' connection guidance');
  for(const stage of [help.onboarding.create,help.onboarding.connect])for(const link of stage.links){
   assert.ok(link.label);assert.equal(('url' in link)!==('path' in link),true,type+' has an unambiguous destination');
   if(link.url)assert.ok(['https:','http:'].includes(new URL(link.url).protocol));
   if(link.path!==undefined)assert.ok(help.onboarding.instance,type+' relative link needs an instance prompt');
  }
  found.set(type,file);
 }
 const ctx=vm.createContext({window:{CList:{}}});vm.runInContext(fs.readFileSync('js/core/service-catalog.js','utf8'),ctx);
 assert.deepEqual([...found.keys()].sort(),Array.from(ctx.window.CList.serviceCatalog.listAccountTypes(),entry=>entry.type).sort());
 assert.equal(found.get('Proxyp'),'js/services/proxyp/proxyp_account.js');
 assert.equal(fs.readFileSync('js/accounts/account-form.js','utf8').includes('orcidId:'),false);
});
test('common help renderer uses only registered strings and does not inspect account inputs',()=>{
 const f=fixture({panel:true});f.schema('Example');
 f.cList.schemas.Example.accountHelp={fields:[{label:'<script>',text:'Literal service instructions'}],create:[{label:'Connect',text:'Create instructions'}],edit:[{label:'Reconnect',text:'Edit instructions'}]};
 const inputs={querySelector(){throw Error('Must not read account fields');},querySelectorAll(){throw Error('Must not read account fields');}};
 const creating=f.ctx.createAccountHelpView('Example',inputs,true);
 assert.equal(creating.textContent,'<script>: Literal service instructionsConnect: Create instructions');assert.equal(creating.querySelector('script'),null);
 assert.equal(f.ctx.createAccountHelpView('Example',inputs,false).textContent.includes('Edit instructions'),true);
 assert.equal(f.ctx.createAccountHelpView('Unknown',inputs,false).children.length,0);
});
test('Proxyp schema/help are registered only when its type group is loaded',()=>{
 const html=fs.readFileSync('index.html','utf8'),manifest=JSON.parse(html.match(/id="app-feature-scripts"[^>]*>([\s\S]*?)<\/script>/)[1]);
 const ctx=vm.createContext({window:{CList:{}}});vm.runInContext(fs.readFileSync('js/core/feature-plan.js','utf8'),ctx);const plan=ctx.createFeaturePlan(manifest);
 const includes=group=>group.scripts.some(url=>url.split('?')[0]==='js/services/proxyp/proxyp_account.js');
 assert.equal(includes(plan.foundation),false);assert.equal(includes(plan.forAccountTypes([])),false);assert.equal(includes(plan.forAccountTypes(['Proxyp'])),true);
 const eager=JSON.parse(html.match(/id="app-core-scripts"[^>]*>([\s\S]*?)<\/script>/)?.[1]||'[]');assert.equal(eager.some(url=>url.includes('proxyp_account')),false);
 vm.runInContext(fs.readFileSync('js/services/proxyp/proxyp_account.js','utf8'),ctx);assert.equal(ctx.window.CList.schemas.Proxyp.accountHelp.fields[0].label,'Proxy URL');
});


test('instance guide requires selection, rebuilds links for that instance and expires old destinations on edits',()=>{
 const f=fixture({panel:true});const guide=f.ctx.createAccountOnboardingView({
  instance:{label:'Server',placeholder:'https://server.example',suggestions:[{label:'Example',value:'https://server.example'}]},
  create:{label:'Create account',text:'Sign up at the selected server.',links:[{label:'Register',path:'/signup'}]},
  connect:{label:'Connect',text:'Get credentials from its settings.',links:[{label:'Settings',path:'/settings'}]}
 });
 f.body.appendChild(guide);assert.equal(guide.querySelectorAll('a').length,0);
 const input=guide.querySelector('input'),use=guide.querySelector('button');input.value='https://first.example';use.click();
 assert.deepEqual(guide.querySelectorAll('a').map(node=>node.href),['https://first.example/signup','https://first.example/settings']);
 input.value='https://second.example';input.oninput();assert.equal(guide.querySelectorAll('a').length,0);use.click();
 assert.equal(guide.querySelector('a').href,'https://second.example/signup');
 input.value='javascript:alert(1)';input.oninput();use.click();assert.equal(guide.querySelectorAll('a').length,0);
});
test('guide link preparation rejects credentials and cross-instance routes; registration does not submit CList forms',()=>{
 const f=fixture({panel:true});
 for(const value of ['','javascript:alert(1)','https://user:secret@server.example','https://server.example/?token=secret'])assert.throws(()=>f.ctx.normalizeAccountGuideInstance(value));
 assert.throws(()=>f.ctx.resolveAccountGuideLink({path:'//other.example/signup'},'https://server.example'));
 assert.equal(f.ctx.resolveAccountGuideLink({path:'wp-admin/profile.php'},'https://site.example/blog'),'https://site.example/blog/wp-admin/profile.php');
 const guide=f.ctx.createAccountOnboardingView({create:{label:'Create',text:'Create a remote account.',links:[{label:'Register',url:'https://service.example/signup'}]},connect:{label:'Connect',text:'Use service settings.',links:[]}});
 const link=guide.querySelector('a');assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener noreferrer');assert.equal(link.onclick,undefined);assert.equal(f.writes.length,0);
});


test('Blogger new-account Help owns the seven setup steps and renders the current origin',()=>{
 const source=fs.readFileSync('js/services/blogger/blogger.js','utf8');
 const definition=vm.runInNewContext('('+source.match(/accountHelp:\s*(\{[\s\S]*?\n    \}),/)[1]+')');
 assert.equal(definition.onboarding.connect.steps.length,7);
 const f=fixture({panel:true});f.ctx.location={origin:'https://current.example:1234'};
 const help=f.ctx.createAccountOnboardingView(definition.onboarding);
 assert.ok(help.textContent.includes('https://current.example:1234'));assert.ok(help.textContent.includes('Test users'));
 const urls=help.querySelectorAll('a').map(node=>node.href);
 for(const url of ['https://console.cloud.google.com/projectcreate','https://console.cloud.google.com/apis/library/blogger.googleapis.com','https://console.cloud.google.com/apis/credentials','https://console.cloud.google.com/auth/audience'])assert.ok(urls.includes(url));
 assert.equal(fs.readFileSync('js/services/blogger/blogger_setup_view.js','utf8').includes("createElement('details')"),false);
});


test('moved service setup instructions retain steps and links while functional advanced controls remain',()=>{
 const readHelp=file=>vm.runInNewContext('('+fs.readFileSync(file,'utf8').match(/accountHelp:\s*(\{[\s\S]*?\n    \}),/)[1]+')');
 const dropbox=readHelp('js/services/dropbox/dropbox.js').onboarding.connect;
 assert.equal(dropbox.steps.length,4);assert.ok(dropbox.steps.some(step=>step.text.includes('{appOrigin}/callback.html')));
 assert.ok(dropbox.links.some(link=>link.url.includes('/wiki/B8-')));
 const mastodon=readHelp('js/services/mastodon/mastodon.js').onboarding.connect;
 assert.ok(mastodon.steps.some(step=>step.text.includes('Grant read and write scopes')));
 const mastodonView=fs.readFileSync('js/services/mastodon/mastodon_setup_view.js','utf8');
 assert.ok(mastodonView.includes('Advanced: enter access token manually'));assert.ok(mastodonView.includes('mastodon-manual-token'));
 assert.equal(mastodonView.includes('Get a token from your instance'),false);
 const wordpress=readHelp('js/services/wordpress/wordpress.js').onboarding.connect;
 assert.ok(wordpress.steps.some(step=>step.text.includes('approve an application password')));
 assert.equal(fs.readFileSync('js/services/wordpress/wordpress_setup_view.js','utf8').includes('Enter your WordPress installation URL.'),false);
 const dropboxView=fs.readFileSync('js/services/dropbox/dropbox_setup_view.js','utf8');assert.equal(dropboxView.includes('Full setup instructions'),false);assert.ok(dropboxView.includes('dropbox-app-key'));
 assert.ok(fs.readFileSync('js/services/discord/discord_setup_view.js','utf8').includes('Manage channels (admin)'));
});

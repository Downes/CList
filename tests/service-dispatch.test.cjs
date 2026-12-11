const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({window:{CList:{schemas:{},publishers:{}}},structuredClone,URL,URLSearchParams,Intl,
    removeHtml:value=>value,extractBaseUrl:value=>value,console});
for(const file of ['service-preferences-state','mastodon_publish','mastodon_requests','bluesky','bluesky_publish','bluesky_requests',
    'publishing-workflow','collection-publishing-workflow','oauth_callback','oauth_start_workflow','oauth-client'])
    vm.runInContext(fs.readFileSync(scriptPath(file + '.js'),'utf8'),context,{filename:file+'.js'});
vm.runInContext(fs.readFileSync('tests/helpers/service-dispatch-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('serviceDispatchCases',context))test(name,{timeout:3000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Service dispatch shared assertions:',count));

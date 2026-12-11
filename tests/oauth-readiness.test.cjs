const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');const body=new Element('body');
const document={body,createElement(tag){const node=new Element(tag);Object.defineProperty(node,'isConnected',{get(){return !!this.parentNode?.isConnected;}});return node;}};
const context=vm.createContext({window:{CList:{}},document,console:{error(){}},structuredClone,URL,history:{pushState(){}},confirm:()=>true});
for(const file of ['service-catalog','service-preferences-state','service-preferences-workflow','account-state','oauth_callback','oauth_callback_workflow','oauth_callback_view','account-reauthorization','account-form','account-panel'])vm.runInContext(fs.readFileSync('js/'+file+'.js','utf8'),context,{filename:file+'.js'});
for(const file of ['oauth-callback','account-readiness','oauth-readiness'])vm.runInContext(fs.readFileSync('tests/helpers/'+file+'-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('oauthReadinessCases',context))test(name,{timeout:2000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('OAuth readiness shared assertions:',count));

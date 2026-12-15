const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {menuShellDocument}=require('./helpers/menu-shell-dom.cjs');
const context=vm.createContext({document:menuShellDocument(),structuredClone,URL,URLSearchParams,console:{error(){},log(){}},window:{addEventListener(){},CList:{ui:{},state:{},config:{},defaults:{},keys:{}}}});
for(const name of ['session-source','utilities', 'service-preferences-state', 'oauth_callback', 'ics', 'calendar-subscriptions', 'collections', 'file-recognition', 'files'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),"utf8"),context,{filename:name+".js"});
vm.runInContext(fs.readFileSync('tests/helpers/proxy-relay-fixture.js','utf8'),context);
let count=0;for(const [name,run] of vm.runInContext('proxyRelayCases',context))test(name,{timeout:3000},()=>run((value,message)=>{assert.ok(value,message);count++;}));
test.after(()=>console.log('Proxy relay shared assertions:',count));

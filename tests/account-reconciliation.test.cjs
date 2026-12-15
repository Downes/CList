const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({window:{CList:{},addEventListener(){}},structuredClone,console:{error(){}}});
for(const file of ['session-source','utilities','service-preferences-state','service-preferences-workflow','account-state','oauth_account_workflow','oauth_account','personal-options-transfer','discord_setup'])vm.runInContext(fs.readFileSync(scriptPath(file + '.js'),'utf8'),context,{filename:file+'.js'});
vm.runInContext(fs.readFileSync('tests/helpers/account-reconciliation-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('accountReconciliationCases',context))test(name,{timeout:2000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Account reconciliation shared assertions:',count));

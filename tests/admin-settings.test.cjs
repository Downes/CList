const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {Element}=require('./helpers/account-fixture.cjs');
const ctx=vm.createContext({window:{CList:{ui:{}}},document:{createElement:tag=>new Element(tag)},URL,setTimeout,console:{error(){}},fixtureAttach:r=>{r.isConnected=true;},fixtureDetach:r=>{r.isConnected=false;}});
for(const name of ['admin-settings-apps','admin-settings-workflow','admin-settings-view','admin-settings','admin-hosts-workflow','admin-hosts-view','admin-hosts'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),ctx,{filename:name+'.js'});
vm.runInContext(fs.readFileSync('tests/helpers/admin-settings-fixture.js','utf8'),ctx);
for(const [name,run] of vm.runInContext('adminSettingsCases',ctx))test(name,()=>run((condition,message)=>assert.ok(condition,message)));
test('PWS admin entry refuses a token from another KVStore and disables redirects', async()=>{
 const app=vm.runInContext(`window.CList.defaults.PWS='https://pws.mooc.ca';adminSettingsApps().find(x=>x.label==='Portable Web Spaces')`,ctx);
 assert.equal(app.requiredKvstoreOrigin,'https://kvstore.mooc.ca');
 const session={storeUrl:'https://kvstore2.mooc.ca',token:'fake-token',local:false};
 const read=vm.runInContext('readAdminSettings',ctx);let calls=0;
 const deps={assertCurrent(){},fetch:async(url,options)=>{calls++;assert.equal(url,'https://pws.mooc.ca/admin/settings');assert.equal(options.redirect,'error');return {ok:true,json:async()=>({schema:[],values:{}})};}};
 await assert.rejects(read(app,session,deps),/requires an administrator session/);assert.equal(calls,0);
 await read(app,{...session,storeUrl:'https://kvstore.mooc.ca'},deps);assert.equal(calls,1);
});

const {scriptPath}=require('./helpers/script-paths.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({window:{CList:{keys:{SERVICE_TYPE_PREFERENCES:'fixture-service-type-preferences',UNRELATED_TEST_RECORD:'fixture-unrelated-record'}}},structuredClone});
for(const name of ['service-preferences-state','service-preferences-workflow'])vm.runInContext(fs.readFileSync(scriptPath(name + '.js'),'utf8'),context,{filename:name+'.js'});
vm.runInContext(fs.readFileSync('tests/helpers/service-preferences-fixture.js','utf8'),context);
let count=0;
for(const [name,run] of vm.runInContext('servicePreferenceCases',context))test(name,{timeout:2000},()=>run((condition,message)=>{assert.ok(condition,message);count++;}));
test.after(()=>console.log('Service preference shared assertions:',count));
test('audited service controls have one entry per type',()=>{
    const types=Array.from(context.servicePreferenceTypes());
    assert.equal(types.length,new Set(types).size);
    assert.equal(types.filter(type=>type==='Etherpad').length,1);
});
test('pure policy requires no browser globals',()=>{
    const pure=vm.createContext({structuredClone});vm.runInContext(fs.readFileSync('js/accounts/service-preferences-state.js','utf8'),pure);
    assert.equal(pure.serviceTypeEnabled(pure.createServiceTypePreferences(),'Mastodon'),true);assert.equal('window' in pure,false);
});
test('encrypted preference metadata travels through existing account bundle operations',async()=>{
    vm.runInContext(fs.readFileSync('js/accounts/account-transfer-workflow.js','utf8'),context);
    const key=context.window.CList.keys.SERVICE_TYPE_PREFERENCES,prefs={clistServiceTypePreferences:1,disabledTypes:['Bluesky'],future:{keep:true}},rows=new Map([[key,'cipher:'+JSON.stringify(prefs)]]),destination=new Map();
    const deps={assert(){},auth:async()=> 'hash',digest:async()=> 'digest',now:()=> 'test',key:async()=> 'destination-key',derive:async()=> 'source-key',
        decrypt:async(_key,value)=>value.slice(7),encrypt:async(_key,value)=>'destination:'+value};
    const payload=await context.prepareAccountExport({username:'alice',list:async()=>[...rows].map(([key,value])=>({key,value}))},'password',deps);
    const source={storeUrl:'https://destination.invalid',list:async()=>[],get:async key=>destination.has(key)?{key,value:destination.get(key)}:null,add:async(key,value)=>destination.set(key,value)};
    const plan=await context.prepareAccountImport(payload,'password',source,deps);await context.runAccountImport(plan,deps);
    assert.deepEqual(JSON.parse(destination.get(key).slice(12)),prefs);
    const again=await context.prepareAccountImport(payload,'password',{...source,list:async()=>[...destination].map(([key,value])=>({key,value}))},deps);
    assert.equal(again.steps[0].status,'existing');
});

test('the preference body is not recognized as a service account',async()=>{
    const site='https://account-fixture.invalid',recordKey=context.window.CList.keys.SERVICE_TYPE_PREFERENCES;
    const C={config:{flaskSiteUrl:site},keys:{SERVICE_TYPE_PREFERENCES:'clist:service-type-preferences', ACCESS_TOKEN:'token'},storage:{kv:{list:async()=>[
        {key:recordKey,value:'cipher:'+JSON.stringify({clistServiceTypePreferences:1,disabledTypes:['Bluesky']})},
        {key:'account',value:'cipher:'+JSON.stringify({type:'Mastodon',title:'Account'})}
    ]}}};
    const accounts=vm.createContext({window:{CList:C},structuredClone,getSiteSpecificCookie:()=> 'token',decryptWithKey:async(_key,value)=>value.slice(7)});
    for(const file of ['service-catalog','service-preferences-state','service-preferences-workflow','account-state'])vm.runInContext(fs.readFileSync(scriptPath(file + '.js'),'utf8'),accounts);
    const result=await accounts.loadAccountRecords({storeUrl:site,token:'token',encKey:'mock-key'});
    assert.equal(result.length,1);assert.equal(result[0].key,'account');
});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({document:{getElementById:()=>null}});
for(const name of ['feature-plan','feature-loader','script-loading','app-startup'])vm.runInContext(fs.readFileSync('js/core/'+name+'.js','utf8'),context);
vm.runInContext(fs.readFileSync('tests/helpers/guest-startup-fixture.js','utf8'),context);
for(const [name,run]of vm.runInContext('guestStartupCases',context))test(name,()=>run((ok,label)=>assert.ok(ok,label)));

test('production guest checkpoint enables auth and guarded navigation during background loading',async()=>{
 const controls=['loginButton','registerButton','openFindButton'].map(id=>({id,disabled:false,isConnected:true,getAttribute:()=>null}));
 controls[2].disabled=true;controls[2].startupDisabled=true;
 for(const node of controls){node.hasAttribute=()=>!!node.startupDisabled;node.removeAttribute=()=>{node.startupDisabled=false;};}
 const status={style:{}},marks=[];let background;
 const groups=[{id:'base',foundation:true,requires:[],scripts:['storage.js']},{id:'tools',requires:['base'],scripts:['background.js']},{id:'auth-form',requires:['base'],scripts:['auth.js']}];
 const window={scheduler:{postTask:async()=>{}},CList:{state:{}},addEventListener(){},removeEventListener(){}};
 const ctx=vm.createContext({window,URL,location:{href:'https://fixture.invalid/'},console,queueMicrotask,setTimeout,clearTimeout,
  performance:{mark:name=>marks.push(name)},
  document:{readyState:'complete',getElementById:id=>id==='app-feature-scripts'?{textContent:JSON.stringify(groups)}:id==='app-feature-styles'?null:controls.find(node=>node.id===id)||status,
   querySelectorAll:()=>controls,createElement:()=>({remove(){}}),head:{appendChild(script){if(script.src==='background.js')background=script;else queueMicrotask(()=>script.onload());}}},
  initializeSessionControls(){window.CList.startup.sessionKnown();window.CList.startup.accountDiscoverySettled([]);return Promise.resolve();},
  sessionLifecycle:()=>({whenRestored:()=>Promise.resolve()}),hasValidSession:()=>false,isRegistered:()=>false,setLoggedOutUI(){},serviceTypeDisabledTypes:()=>[],
  paneController:()=>({restore(){}}),requestAnimationFrame:callback=>queueMicrotask(callback)
 });
 for(const name of ['feature-plan','feature-loader','script-loading','app-startup'])vm.runInContext(fs.readFileSync('js/core/'+name+'.js','utf8'),ctx);
 await new Promise(resolve=>setImmediate(resolve));
 assert.ok(background);assert.deepEqual(controls.map(node=>node.disabled),[false,false,false]);
 assert.equal(controls[2].startupDisabled,false,'startup appearance marker removed when tool control is enabled');
 assert.ok(marks.includes('clist:guestAuthReady'));assert.notEqual(window.CList.state.appStartup.phase,'ready');
 background.onload();await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(controls.map(node=>node.disabled),[false,false,false]);assert.equal(window.CList.state.appStartup.phase,'ready');
});

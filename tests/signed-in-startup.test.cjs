const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
for(const owned of [true,false])test('production saved-account readiness precedes independent views; registry owned='+owned,async()=>{
 const controls=['accountButton','openLeftButton','openFindButton'].map(id=>({id,disabled:false,isConnected:true,getAttribute:()=>null}));
 const status={style:{}},marks=[],requested=[];let background,restored;
 const groups=[{id:'base',foundation:true,requires:[],scripts:['base.js']},
  {id:'tools',requires:['base'],scripts:['background.js']},
  {id:'account-management',requires:['base'],scripts:['accounts.js']},
  {id:'reader-menus',requires:['base'],scripts:['reader-ui.js']},{id:'publishing-save',requires:['base'],scripts:['publishing-ui.js']},
  {id:'mastodon',accountType:'Mastodon',requires:['reader-menus'],scripts:['mastodon.js']}];
 const presented=[];
 const window={scheduler:{postTask:async()=>{}},CList:{state:{},accounts:[],ui:{}},addEventListener(){},removeEventListener(){}};
 const ctx=vm.createContext({window,URL,location:{href:'https://fixture.invalid/'},console,queueMicrotask,setTimeout,clearTimeout,
  performance:{mark:name=>marks.push(name)},
  document:{readyState:'complete',getElementById:id=>id==='app-feature-scripts'?{textContent:JSON.stringify(groups)}:id==='app-feature-styles'?null:controls.find(node=>node.id===id)||status,
   querySelectorAll:()=>controls,createElement:()=>({remove(){}}),head:{appendChild(script){requested.push(script.src);if(script.src==='background.js')background=script;else queueMicrotask(()=>{if(script.src==='reader-ui.js')ctx.populateReadAccountList=accounts=>presented.push(['read',accounts[0]?.key]);if(script.src==='publishing-ui.js')ctx.populatePostOptions=accounts=>presented.push(['post',accounts[0]?.key]);script.onload();});}}},
  initializeSessionControls(){
   window.CList.startup.accountDiscoverySettled(['Mastodon']);
   restored=window.CList.startup.whenAccountViewReady().then(async()=>{
    // Restoration installs presentation before service preparation.
    window.CList.ui.sessionLifecycle.accounts([{key:'restored'}]);window.CList.state.sessionLifecycle={phase:'ready'};
   });return restored;
  },sessionLifecycle:()=>({whenRestored:()=>restored}),hasValidSession:()=>true,isRegistered:()=>true,serviceTypeDisabledTypes:()=>[],accountRecordTypes:()=>['Mastodon'],
  updateUIVisibility(){},accountRegistryCurrent:()=>owned,
  paneController:()=>({restore(){}}),requestAnimationFrame:callback=>queueMicrotask(callback)
 });
 vm.runInContext(fs.readFileSync('js/accounts/session-lifecycle-view.js','utf8'),ctx);
 for(const name of ['feature-plan','feature-loader','script-loading','app-startup'])vm.runInContext(fs.readFileSync('js/core/'+name+'.js','utf8'),ctx);
 await new Promise(resolve=>setImmediate(resolve));
 assert.ok(background);assert.ok(!requested.includes('reader-ui.js')&&!requested.includes('publishing-ui.js'),'Accounts do not wait for reader or publication presentation');assert.equal(presented.length,0);assert.ok(!requested.includes('mastodon.js'),'service implementation has not loaded before accounts');assert.equal(window.CList.accounts[0].key,'restored');
 assert.deepEqual(controls.map(node=>node.disabled),[false,false,false]);assert.ok(marks.includes('clist:accountControlsReady'));
 let selectionReady=false;const selected=window.CList.startup.ensureAccountTypes(['Mastodon']).then(()=>{selectionReady=true;});
 await new Promise(resolve=>setImmediate(resolve));assert.equal(selectionReady,false);
 window.CList.accounts=[{key:'latest'}];background.onload();await selected;await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(controls.map(node=>node.disabled),[false,false,false]);assert.equal(window.CList.state.appStartup.phase,'ready');assert.deepEqual(presented,owned?[['read','latest'],['post','latest']]:[],'Final tool views receive only the latest owned registry');
});

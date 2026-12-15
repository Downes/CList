function loadMenuFixture(){return readMenuFixture('local-pages-files','files.js',[{id:'oauth-shared',onDemand:true,requires:['menu'],scripts:['oauth.js']}]);}
// Shared readiness with synthetic script delivery; Load implementation verified
// separately against the production dependency closure in Node and normal CList.
const loadMenuLoadingCases=[
 ['Load choices prepare only their declared framework',async check=>{
  const f=loadMenuFixture();await f.startup.start();let opened=0;
  check(await f.startup.runAction(()=>{opened++;},()=>true,{groups:['local-pages-files']})===true,'Load action completes');
  check(f.calls.join(',')==='reader.js,files.js'&&opened===1,'only Load prerequisites');
  check(f.startup.phase()==='guest-ready','common runtime remains deferred');
  await f.startup.runAction(()=>{opened++;},()=>true,{groups:['local-pages-files']});
  check(opened===2&&f.calls.filter(value=>value==='files.js').length===1,'repeat uses accepted code');
 }],
 ['changed caller during style preparation cannot open Load',async check=>{
  const f=loadMenuFixture();await f.startup.start();const gate=readMenuGate();let current=true,opened=0;
  f.behavior.style=()=>gate.promise;
  const run=f.startup.runAction(()=>{opened++;},()=>current,{groups:['local-pages-files']});await readMenuFlush();current=false;gate.resolve();
  check(await run===false&&opened===0&&f.calls.length===0,'expired request stops before script delivery');
  check(f.errors.length===0,'no stale feedback');
 }],
 ['Load preparation failure is explicit and retry does not repeat accepted code',async check=>{
  const f=loadMenuFixture();await f.startup.start();let fail=true,opened=0;
  f.behavior.script=url=>{if(url==='files.js'&&fail)throw Error('Load offline');};
  check(await f.startup.runAction(()=>{opened++;},()=>true,{groups:['local-pages-files']})===false&&opened===0,'failure cannot open Load');
  check(f.errors[0].message==='Load offline'&&f.calls.length===2,'visible failure with no automatic retry');
  fail=false;await f.startup.runAction(()=>{opened++;},()=>true,{groups:['local-pages-files']});
  check(opened===1&&f.calls.filter(value=>value==='reader.js').length===1,'explicit request reuses accepted prerequisite');
 }]
];

function saveMenuFixture(){return readMenuFixture('publishing-save','save.js');}
// Shared readiness with synthetic script delivery; Save implementation verified
// separately against the production dependency closure in Node and normal CList.
const saveMenuLoadingCases=[
 ['Save choices prepare only their declared framework',async check=>{
  const f=saveMenuFixture();await f.startup.start();let opened=0;
  check(await f.startup.runAction(()=>{opened++;},()=>true,{groups:['publishing-save']})===true,'Save action completes');
  check(f.calls.join(',')==='reader.js,save.js'&&opened===1,'only Save prerequisites');
  check(f.startup.phase()==='guest-ready','common runtime remains deferred');
  await f.startup.runAction(()=>{opened++;},()=>true,{groups:['publishing-save']});
  check(opened===2&&f.calls.filter(value=>value==='save.js').length===1,'repeat uses accepted code');
 }],
 ['changed caller during style preparation cannot open Save',async check=>{
  const f=saveMenuFixture();await f.startup.start();const gate=readMenuGate();let current=true,opened=0;
  f.behavior.style=()=>gate.promise;
  const run=f.startup.runAction(()=>{opened++;},()=>current,{groups:['publishing-save']});await readMenuFlush();current=false;gate.resolve();
  check(await run===false&&opened===0&&f.calls.length===0,'expired request stops before script delivery');
  check(f.errors.length===0,'no stale feedback');
 }],
 ['Save preparation failure is explicit and retry does not repeat accepted code',async check=>{
  const f=saveMenuFixture();await f.startup.start();let fail=true,opened=0;
  f.behavior.script=url=>{if(url==='save.js'&&fail)throw Error('Save offline');};
  check(await f.startup.runAction(()=>{opened++;},()=>true,{groups:['publishing-save']})===false&&opened===0,'failure cannot open Save');
  check(f.errors[0].message==='Save offline'&&f.calls.length===2,'visible failure with no automatic retry');
  fail=false;await f.startup.runAction(()=>{opened++;},()=>true,{groups:['publishing-save']});
  check(opened===1&&f.calls.filter(value=>value==='reader.js').length===1,'explicit request reuses accepted prerequisite');
 }]
];

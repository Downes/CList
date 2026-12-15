// Shared readiness with synthetic script delivery; Find implementation verified
// separately against the production dependency closure in Node and normal CList.
const findMenuLoadingCases=[
 ['Find choices prepare only their declared framework',async check=>{
  const f=readMenuFixture();await f.startup.start();let opened=0;
  check(await f.startup.runAction(()=>{opened++;},()=>true,{groups:['find-framework']})===true,'Find action completes');
  check(f.calls.join(',')==='reader.js,find.js'&&opened===1,'only Find prerequisites');
  check(f.startup.phase()==='guest-ready','common runtime remains deferred');
  await f.startup.runAction(()=>{opened++;},()=>true,{groups:['find-framework']});
  check(opened===2&&f.calls.filter(value=>value==='find.js').length===1,'repeat uses accepted code');
 }],
 ['changed caller during style preparation cannot open Find',async check=>{
  const f=readMenuFixture();await f.startup.start();const gate=readMenuGate();let current=true,opened=0;
  f.behavior.style=()=>gate.promise;
  const run=f.startup.runAction(()=>{opened++;},()=>current,{groups:['find-framework']});await readMenuFlush();current=false;gate.resolve();
  check(await run===false&&opened===0&&f.calls.length===0,'expired request stops before script delivery');
  check(f.errors.length===0,'no stale feedback');
 }],
 ['Find preparation failure is explicit and retry does not repeat accepted code',async check=>{
  const f=readMenuFixture();await f.startup.start();let fail=true,opened=0;
  f.behavior.script=url=>{if(url==='find.js'&&fail)throw Error('Find offline');};
  check(await f.startup.runAction(()=>{opened++;},()=>true,{groups:['find-framework']})===false&&opened===0,'failure cannot open Find');
  check(f.errors[0].message==='Find offline'&&f.calls.length===2,'visible failure with no automatic retry');
  fail=false;await f.startup.runAction(()=>{opened++;},()=>true,{groups:['find-framework']});
  check(opened===1&&f.calls.filter(value=>value==='reader.js').length===1,'explicit request reuses accepted prerequisite');
 }]
];

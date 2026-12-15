// Real planner/loader; synthetic fetch hints and execution to inspect ordering and scope.
function lookaheadGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return{promise,resolve};}
async function lookaheadFlush(){for(let i=0;i<50;i++)await Promise.resolve();}
const scriptLookaheadCases=[
 ['lookahead fetches at most two upcoming selected scripts without executing them',async check=>{
  const gate=lookaheadGate(),hints=[],active=new Set(),effects=[];
  const loader=createFeatureLoader([{id:'chosen',requires:[],scripts:['a.js','b.js','c.js','d.js']},{id:'other',onDemand:true,requires:[],scripts:['other.js']}],{
   preloadScript:url=>{hints.push(url);active.add(url);return()=>active.delete(url);},
   loadScript:async url=>{if(url==='a.js')await gate.promise;effects.push(url);}
  });
  const running=loader.loadGroups(['chosen']);await lookaheadFlush();
  check(hints.join(',')==='b.js,c.js','Exactly next two scripts requested');
  check(effects.length===0,'Hints never execute code');gate.resolve();await running;
  check(effects.join(',')==='a.js,b.js,c.js,d.js','Original execution order retained');
  check(hints.join(',')==='b.js,c.js,d.js','No duplicate or unrelated hint');
  check(active.size===0,'Hints cleaned after consumption');
 }],
 ['background lookahead stays bounded, low priority and ordered',async check=>{
  const gate=lookaheadGate(),hints=[],active=new Set(),effects=[];
  const loader=createFeatureLoader([{id:'tools',requires:[],scripts:['a.js','b.js','c.js','d.js']},{id:'unused',onDemand:true,requires:[],scripts:['unused.js']}],{
   preloadScript:(url,options)=>{hints.push([url,options.priority]);active.add(url);return()=>active.delete(url);},
   backgroundYield:async()=>{},loadScript:async url=>{if(url==='a.js')await gate.promise;effects.push(url);}
  });
  const running=loader.loadGroups(['tools'],{background:true});await lookaheadFlush();
  check(hints.map(row=>row[0]).join(',')==='b.js,c.js','Only next two selected background scripts hinted');
  check(hints.every(row=>row[1]==='low'),'Background fetch hints request low priority');
  check(effects.length===0,'Background hints do not execute code');
  gate.resolve();await running;
  check(effects.join(',')==='a.js,b.js,c.js,d.js','Background execution order retained');
  check(hints.map(row=>row[0]).join(',')==='b.js,c.js,d.js'&&active.size===0,'No duplicate/unselected hints; consumed hints released');
 }],
 ['foreground promotion hints only its own dependency closure',async check=>{
  const gate=lookaheadGate(),hints=[],effects=[];
  const loader=createFeatureLoader([{id:'base',requires:[],scripts:['base.js']},{id:'background',requires:['base'],scripts:['background.js']},{id:'chosen',requires:['base'],scripts:['f1.js','f2.js','f3.js']}],{
   preloadScript:url=>{hints.push(url);return()=>{};},backgroundYield:async()=>{},loadScript:async url=>{if(url==='base.js')await gate.promise;effects.push(url);}
  });
  const background=loader.loadGroups(['background'],{background:true});await lookaheadFlush();check(hints.join(',')==='background.js','Background hints stay inside its selected closure');
  const foreground=loader.loadGroups(['chosen']);gate.resolve();await Promise.all([background,foreground]);
  check(hints.join(',')==='background.js,f2.js,f3.js','Foreground hints follow its selected closure');
  check(effects.join(',')==='base.js,f1.js,f2.js,f3.js,background.js','Dependency and priority order retained');
 }],
 ['download retry cleans hints and never replays accepted scripts',async check=>{
  const active=new Set(),effects=[];let fail=true;
  const loader=createFeatureLoader([{id:'tools',requires:[],scripts:['a.js','b.js','c.js']}],{preloadScript:url=>{active.add(url);return()=>active.delete(url);},loadScript:async url=>{if(url==='b.js'&&fail)throw Error('offline');effects.push(url);}});
  let error;try{await loader.loadGroups(['tools']);}catch(caught){error=caught;}
  check(error?.message==='offline','Normal execution failure propagates');check(active.size===0,'Failure releases all hints');
  fail=false;await loader.loadGroups(['tools']);check(effects.join(',')==='a.js,b.js,c.js','Accepted script not replayed');check(active.size===0,'Retry leaves no hints');
 }],
 ['unsafe evaluation failure blocks later execution and lookahead',async check=>{
  let hints=0;const error=Error('unsafe');error.reloadRequired=true;
  const loader=createFeatureLoader([{id:'tools',requires:[],scripts:['a.js','b.js']}],{preloadScript:()=>{hints++;return()=>{};},loadScript:async()=>{throw error;}});
  try{await loader.loadGroups(['tools']);}catch{}
  const count=hints;let later;try{await loader.loadGroups(['tools']);}catch(caught){later=caught;}
  check(later===error,'Reload requirement retained');check(hints===count,'No later hints after unsafe error');
 }]
];

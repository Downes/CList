// Real plan/serialized loader/startup; scripts, sessions and KV are mocked.
function demandGroupDefinitions(){return[
 {id:'catalog',foundation:true,requires:[],scripts:['catalog.js']},
 {id:'storage',foundation:true,requires:['catalog'],scripts:['storage.js']},
 {id:'runtime',requires:['storage'],scripts:['runtime.js']},
 {id:'tool-shared',onDemand:true,requires:['runtime'],scripts:['tool-shared.js']},
 {id:'slides',onDemand:true,requires:['tool-shared'],scripts:['slides.js']},
 {id:'latex',onDemand:true,requires:['tool-shared'],scripts:['latex.js']},
 {id:'mastodon',accountType:'Mastodon',requires:['runtime'],scripts:['mastodon.js']},
];}
const demandLoadingCases=[
 ['ordinary selection excludes demand roots for empty unknown configured and failed discovery',async check=>{
   const plan=createFeaturePlan(demandGroupDefinitions());
   for(const [types,disabled] of [[[],[]],[null,[]],[['Mastodon'],[]],[['Mastodon'],['Mastodon']],[null,null]]){
     const selected=plan.forAccountTypes(types,disabled);
     check(!selected.scripts.some(url=>url.includes('tool-shared')||url==='slides.js'||url==='latex.js'),'No independent demand roots selected');
   }
   check(plan.forAccountTypes(['Mastodon']).scripts.includes('mastodon.js'),'Configured account selection unchanged');
   check(!plan.forAccountTypes(['Mastodon'],['Mastodon']).scripts.includes('mastodon.js'),'Disabled account selection unchanged');
   check(plan.resolve(['slides']).scripts.join()==='catalog.js,storage.js,runtime.js,tool-shared.js,slides.js','Explicit feature resolves full ordered dependency closure');
   check(plan.scripts.includes('slides.js')&&plan.scripts.includes('latex.js'),'Full inventory still describes omitted demand groups');
 }],
 ['a required demand dependency still loads and invalid flags fail before delivery',async check=>{
   const groups=demandGroupDefinitions();groups.push({id:'common-consumer',requires:['slides'],scripts:['consumer.js']});
   check(createFeaturePlan(groups).forAccountTypes([]).scripts.includes('slides.js'),'Explicit dependency reason overrides omission as a root');
   const invalid=[
     [{id:'bad',requires:[],scripts:[],onDemand:'yes'}],
     [{id:'bad',foundation:true,requires:[],scripts:[],onDemand:true}],
     [{id:'bad',accountType:'Service',requires:[],scripts:[],onDemand:true}],
     [{id:'demand',onDemand:true,requires:[],scripts:[]},{id:'foundation',foundation:true,requires:['demand'],scripts:[]}],
     [{id:'unused',onDemand:true,requires:['missing'],scripts:[]}],
   ];
   for(const definitions of invalid){let error;try{createFeaturePlan(definitions);}catch(value){error=value;}check(error?.reloadRequired,'Invalid demand metadata/closure rejected');}
 }],
 ['startup and ordinary readiness leave demand tools unloaded for guests and authenticated users',async check=>{
   for(const guest of [false,true]){
     const f=foundationFixture({guest,groups:demandGroupDefinitions()});check(await f.start(),'Startup completes');
     await f.startup.ensureGroups();await f.startup.ensureAccountTypes(null);
     check(!f.calls.some(call=>/script:(slides|latex|tool-shared)\.js/.test(call)),'No ordinary readiness back-loading');
     await f.startup.ensureGroups(['slides']);await f.startup.ensureGroups();
     check(f.calls.filter(call=>call==='script:slides.js').length===1&&!f.calls.includes('script:latex.js'),'Explicit selection loads only requested tool');
   }
 }],
 ['overlapping explicit requests share dependencies and reject retired callers without mounting',async check=>{
   const f=foundationFixture({groups:demandGroupDefinitions()}),gate=foundationGate();await f.start();let current=true;
   f.behavior.script=async url=>{if(url==='tool-shared.js')await gate.promise;};
   const first=f.startup.ensureGroups(['slides'],()=>current),second=f.startup.ensureGroups(['latex']);await foundationFlush();
   current=false;gate.resolve();const results=await Promise.all([first,second]);
   check(results[0]===false&&results[1]===true,'Original caller expires while independent request succeeds');
   check(f.calls.filter(call=>call==='script:tool-shared.js').length===1,'Shared dependency evaluated once');
   const before=f.calls.length;check(await f.startup.ensureGroups(['slides'],()=>false)===false&&f.calls.length===before,'Already retired request has no script effects');
 }],
 ['download failure is isolated and explicit retry never replays accepted dependencies',async check=>{
   const f=foundationFixture({groups:demandGroupDefinitions()});await f.start();let fail=true;
   f.behavior.script=async url=>{if(url==='slides.js'&&fail)throw Error('Download failed');};
   let error;try{await f.startup.ensureGroups(['slides']);}catch(value){error=value;}
   check(error?.message==='Download failed'&&f.startup.phase()==='ready','Optional download failure leaves startup ready');
   await f.startup.ensureGroups();check(f.calls.filter(call=>call==='script:slides.js').length===1,'Ordinary readiness does not retry demand failure');
   fail=false;await f.startup.ensureGroups(['slides']);
   check(f.calls.filter(call=>call==='script:slides.js').length===2&&f.calls.filter(call=>call==='script:tool-shared.js').length===1,'Explicit retry reattempts failed download only');
 }],
 ['unsafe evaluation blocks later demands until reload and flat legacy manifests still work',async check=>{
   const calls=[],loader=createFeatureLoader(demandGroupDefinitions(),{loadScript:async url=>{calls.push(url);if(url==='slides.js')throw Object.assign(Error('Evaluation failed'),{reloadRequired:true});}});
   let first,later;try{await loader.loadGroups(['slides']);}catch(error){first=error;}try{await loader.loadGroups(['latex']);}catch(error){later=error;}
   check(first?.reloadRequired&&later===first&&!calls.includes('latex.js'),'Unsafe page cannot evaluate another requested tool');
   const legacy=createFeaturePlan(['one.js','two.js']);check(legacy.forAccountTypes([]).scripts.join()==='one.js,two.js','Legacy flat behavior preserved');
   const all=[],explicit=createFeatureLoader(demandGroupDefinitions(),{loadScript:async url=>all.push(url)});await explicit.loadAll();
   check(all.includes('slides.js')&&all.includes('latex.js'),'Explicit loadAll retains its full-load meaning');
 }],
];

// Real entry and readiness controller; code delivery, credentials and transport mocked.
function isRegistered(){return false;}
let partialNavigation=0;
function navigationController(){partialNavigation++;}
async function partialEntryChecks(check){
 const C=window.CList,handler={load(...args){readingCalls.push(args);return Promise.resolve('loaded');}};
 delete C.publicFeedReading;readingToken='';readingCalls=[];readingErrors=[];partialNavigation=0;
 C.startup={phase:()=> 'guest-ready',ensureGroups:async(ids,current,options)=>{
  check(ids.join(',')==='navigation,public-feeds'&&options.partial===true,'guest feed requests audited partial groups');
  check(current(),'original reader scope current before delivery');C.publicFeedReading=handler;return true;
 }};
 check(await loadPublicFeed('news','News')==='loaded','guest read dispatched');
 check(partialNavigation===1&&readingCalls.length===1,'navigation activated before reading');
 delete C.publicFeedReading;readingToken='legacy-token';readingCalls=[];
 C.startup={phase:()=> 'guest-ready',ensureGroups:async(ids,current,options)=>{
  check(ids.join(',')==='public-feeds'&&!options,'retained token keeps existing full readiness path');C.publicFeedReading=handler;return true;
 }};
 await loadPublicFeed('news','News');check(readingCalls.length===1,'legacy token dispatch preserved');
 delete C.publicFeedReading;readingToken='';readingCalls=[];let release;
 C.startup={phase:()=> 'guest-ready',ensureGroups:()=>new Promise(resolve=>{release=()=>{C.publicFeedReading=handler;resolve(true);};})};
 const old=loadPublicFeed('old','Old');await readingFlush();readingToken='replacement';release();await old;
 check(readingCalls.length===0,'changed session suppresses late partial dispatch');
 check(readingErrors.length===0,'old scope cannot show preparation feedback');
}
const publicFeedPartialCases=[
 ['partial readiness prepares requested feed groups only',async check=>{
  const f=readMenuFixture();await f.startup.start();
  check(await f.startup.ensureGroups(['navigation','public-feeds'],()=>true,{partial:true})===true,'explicit groups prepared');
  check(f.calls.includes('navigation.js')&&f.calls.includes('items.js')&&!f.calls.includes('tools.js'),'unrelated tools remain deferred');
  check(f.startup.phase()==='guest-ready','full-runtime barrier not claimed');
 }],
 ['expired partial readiness cannot authorize a read',async check=>{
  const f=readMenuFixture();await f.startup.start();const gate=readMenuGate();let current=true;
  f.behavior.script=url=>url==='items.js'?gate.promise:undefined;
  const run=f.startup.ensureGroups(['public-feeds'],()=>current,{partial:true});await readMenuFlush();current=false;gate.resolve();
  check(await run===false,'retired caller rejected');check(!f.calls.includes('tools.js'),'no full runtime side effect');
 }],
 ['partial selection requires explicit group IDs',async check=>{
  const f=readMenuFixture();await f.startup.start();let error;
  try{await f.startup.ensureGroups(null,()=>true,{partial:true});}catch(caught){error=caught;}
  check(error?.message.includes('explicit'),'ambiguous partial selection rejected');check(f.calls.length===0,'rejection before downloads');
 }],
 ['guest entry, compatibility and session replacement',partialEntryChecks]
];

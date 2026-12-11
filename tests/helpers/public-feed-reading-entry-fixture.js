// Actual common controller/view; synthetic transport, contexts and implementation.
var readingToken='original',readingGeneration=0,readingCaptures=0,readingCalls=[],readingErrors=[];
window.CList={defaults:{LOCALRSS:'https://feeds.invalid'},config:{flaskSiteUrl:'https://store.invalid'},state:{},accounts:[]};
function readerSession(){return {token:readingToken};}
function captureReaderSurface(mode){readingCaptures++;const id=++readingGeneration,token=readingToken;return {isCurrent:()=>readingGeneration===id&&readingToken===token,commit:callback=>callback()};}
function showServiceError(container,title,message){readingErrors.push({container,title,message});}
async function fetch(){return {ok:true,json:async()=>[{slug:'news',title:'News'}]};}
async function readingFlush(){for(let i=0;i<6;i++)await Promise.resolve();}
async function runPublicFeedReadingEntryChecks(check){
 const C=window.CList;let loads=0,release;const handler={load(...args){readingCalls.push(args);return Promise.resolve('loaded');}};
 const reset=()=>{window.CList=C;delete C.publicFeedReading;readingToken='original';readingGeneration++;readingCalls=[];readingErrors=[];};
 const root=document.createElement('div');document.body.appendChild(root);
 if(typeof root.replaceChildren!=='function')root.replaceChildren=(...nodes)=>{root.innerHTML='';root.append(...nodes);};
 C.startup={ensureGroups:async()=>{loads++;throw Error('Discovery must not demand implementation');}};
 await renderPublicFeedsList(root);
 check(root.querySelectorAll('button').length===2&&root.textContent.includes('CList Changelog')&&root.textContent.includes('News'),'visitor discovery still renders built-in and server choices');
 check(loads===0&&!C.publicFeedReading,'visitor discovery needs no feed loading implementation');root.remove();
 reset();const before=readingCaptures;C.startup={ensureGroups:async(groups,current)=>{check(groups.join()==='public-feeds'&&current(),'shared loader receives captured reader guard');C.publicFeedReading=handler;return true;}};
 const job=loadPublicFeed('original','Original','https://captured.invalid','database');
 check(readingCaptures===before+1,'accountless context captured before waiting');check(await job==='loaded'&&readingCalls.length===1,'first action dispatches after readiness');
 check(readingCalls[0][0]==='original'&&readingCalls[0][2]==='https://captured.invalid'&&readingCalls[0][3]==='database','original slug server and database preserved');
 const context=captureReaderSurface('account'),captures=readingCaptures;
 await C.readers.PublicFeed.initialize({collectionSlug:'account',title:'Account',serviceUrl:'https://account.invalid',database:'personal'},context);
 check(readingCalls[1][4]===context&&readingCaptures===captures,'account dispatcher passes original request context without recapturing');
 reset();C.publicFeedReading=handler;await loadPublicFeed('defaults','Defaults');
 check(readingCalls[0][2]==='https://feeds.invalid'&&readingCalls[0][3]==='','legacy optional public defaults preserved');
 reset();let calls=0;C.startup={ensureGroups:async()=>{calls++;return true;}};
 await loadPublicFeed('expired','Expired',undefined,undefined,{isCurrent:()=>false});check(calls===0&&readingCalls.length===0,'obsolete initial context cannot request implementation');
 reset();C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.publicFeedReading=handler;resolve(true);};})};
 const old=loadPublicFeed('old','Old');await readingFlush();readingToken='replacement';release();await old;
 check(!readingCalls.length&&!readingErrors.length,'session change during loading suppresses dispatch and old feedback');
 reset();C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.publicFeedReading=handler;resolve(true);};})};
 const replaced=loadPublicFeed('old','Old');await readingFlush();window.CList={...C};release();await replaced;
 check(!readingCalls.length&&!readingErrors.length,'application replacement rejects old entry');
 reset();let attempts=0;C.startup={ensureGroups:async()=>{if(++attempts===1)throw Error('synthetic code failure');C.publicFeedReading=handler;return true;}};
 await loadPublicFeed('retry','Retry');check(readingErrors.length===1&&readingErrors[0].message==='synthetic code failure'&&!readingCalls.length&&attempts===1,'owned loading failure uses existing feed feedback without replay');
 await loadPublicFeed('retry','Retry');check(readingCalls.length===1&&attempts===2,'explicit retry starts one owned read');
 reset();C.startup={ensureGroups:async()=>true};await loadPublicFeed('missing','Missing');
 check(readingErrors.length===1&&readingErrors[0].message.includes('could not be prepared'),'missing registration displays preparation error');
 reset();let finish;C.startup={ensureGroups:()=>new Promise(resolve=>{finish=resolve;})};const earlier=loadPublicFeed('old','Old');await readingFlush();C.publicFeedReading=handler;await loadPublicFeed('new','New');finish(true);await earlier;
 check(readingCalls.length===1&&readingCalls[0][0]==='new','new reader intent expires waiting old read');
 check(Object.keys(C.state).length===0,'reader entry does not place credentials or private callbacks in state');
}

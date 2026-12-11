// Actual common API/readiness; view, account/session, loading and AI handoff mocked.
var summaryEntryText='<p>Original</p>',summaryEntryAlive=true,summaryEntryReader=1,summaryEntryToken='original',summaryEntryAccount={apiUrl:'https://ai.invalid',apiKey:'synthetic-key'},summaryEntryCalls=[],summaryEntryErrors=[];
window.CList={state:{authEpoch:1}};
function readerSession(){return {token:summaryEntryToken};}
function readerState(){return {requestId:summaryEntryReader};}
function requireAccountWithPermission(permission){if(permission!=='z')throw Error('Wrong permission');return summaryEntryAccount;}
function createSummaryView(){return {alive:()=>summaryEntryAlive,capture:()=>summaryEntryText,pending(){},error:error=>summaryEntryErrors.push(error.message)};}
async function summaryEntryFlush(){for(let i=0;i<6;i++)await Promise.resolve();}
async function runSummaryEntryChecks(check){
 const C=window.CList;let release,loads=0;
 const registry={show(input,output,type){summaryEntryCalls.push({input,output,type});return Promise.resolve(true);},request(text,type,account,deps){summaryEntryCalls.push({text,type,account,deps});return Promise.resolve('summary');}};
 const reset=()=>{window.CList=C;delete C.summaryImplementation;delete C.serviceAccess;C.state={authEpoch:1};_summaryEntryOperation=null;summaryEntryText='<p>Original</p>';summaryEntryAlive=true;summaryEntryReader=1;summaryEntryToken='original';summaryEntryAccount={apiUrl:'https://ai.invalid',apiKey:'synthetic-key'};summaryEntryCalls=[];summaryEntryErrors=[];};
 reset();C.summaryImplementation=registry;C.startup={ensureGroups:async()=>{loads++;return true;}};
 check(await handleSummarize('input','output','thread')&&loads===0&&summaryEntryCalls.length===1,'loaded UI delegates without readiness');
 check(await summarizeText('Explicit text','post')==='summary'&&summaryEntryCalls[1].text==='Explicit text'&&summaryEntryCalls[1].account.apiKey==='synthetic-key','loaded direct text API preserves request inputs');
 reset();C.startup={ensureGroups:(groups,current)=>{check(groups.join()==='summarization'&&current(),'shared summary group uses captured guard');return new Promise(resolve=>{release=()=>{C.summaryImplementation=registry;resolve(true);};});}};
 const first=handleSummarize('input','output','thread'),duplicate=handleSummarize('input','output','thread');
 check(first===duplicate,'identical waiting clicks share promise');await summaryEntryFlush();release();await first;
 check(summaryEntryCalls.length===1&&summaryEntryCalls[0].type==='thread','one UI handoff for waiting duplicate');
 for(const [label,mutate]of [
 ['input',()=>{summaryEntryText='Newer';}],['account',()=>{summaryEntryAccount.apiKey='changed';}],['session',()=>{summaryEntryToken='changed';}],['reader',()=>{summaryEntryReader++;}],['surface',()=>{summaryEntryAlive=false;}],['application',()=>{window.CList={...C};}],
 ]){reset();C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.summaryImplementation=registry;resolve(true);};})};const old=handleSummarize('input','output','thread');await summaryEntryFlush();mutate();release();
 check(await old===false&&!summaryEntryCalls.length&&!summaryEntryErrors.length,'waiting '+label+' replacement suppresses request and stale feedback');}
 reset();let enabled=true;C.serviceAccess={capture:()=>({current:()=>enabled})};C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.summaryImplementation=registry;resolve(true);};})};const disabled=handleSummarize('input','output','thread');await summaryEntryFlush();enabled=false;release();check(await disabled===false&&!summaryEntryCalls.length,'shared AI access guard rejects disable during loading');
 reset();let attempts=0;C.startup={ensureGroups:async()=>{if(++attempts===1)throw Error('synthetic load failure');C.summaryImplementation=registry;return true;}};
 check(await handleSummarize('input','output','thread')===false&&summaryEntryErrors[0]==='synthetic load failure'&&attempts===1&&!summaryEntryCalls.length,'failed readiness is visible without AI retry');
 check(await handleSummarize('input','output','thread')&&attempts===2&&summaryEntryCalls.length===1,'explicit retry can dispatch once');
 reset();C.startup={ensureGroups:async()=>true};await handleSummarize('input','output','thread');check(summaryEntryErrors[0].includes('could not be prepared'),'missing registration has visible feedback');
 reset();C.startup={ensureGroups:async()=>{C.summaryImplementation=registry;return true;}};
 check(await summarizeText('Captured text','post')==='summary'&&summaryEntryCalls[0].account.apiKey==='synthetic-key'&&summaryEntryCalls[0].text==='Captured text','cold explicit text API uses original account and input');
 reset();C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.summaryImplementation=registry;resolve(true);};})};const raw=summarizeText('Private text','post');await summaryEntryFlush();summaryEntryToken='changed';release();let rejected=false;try{await raw;}catch{rejected=true;}check(rejected&&!summaryEntryCalls.length,'expired explicit text request rejects without handoff');
 reset();let finish;C.startup={ensureGroups:()=>new Promise(resolve=>{finish=resolve;})};const older=handleSummarize('input','output','thread');await summaryEntryFlush();C.summaryImplementation=registry;await handleSummarize('new','other','post');finish(true);
 check(await older===false&&summaryEntryCalls.length===1&&summaryEntryCalls[0].input==='new','new loaded intent supersedes waiting UI intent');
 reset();C.startup={ensureGroups:async()=>false};check(await handleSummarize('input','output','thread')===false&&!summaryEntryCalls.length,'obsolete loader result does not request summary');
 check(Object.keys(C.state).join()==='authEpoch','credentials text and callbacks stay outside presentation state');
}

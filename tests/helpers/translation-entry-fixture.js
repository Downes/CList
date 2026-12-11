// Actual common preference/controller/API/view with mocked transport/readiness/storage.
var translationEntryKey='original-key',translationEntryToken='original',translationEntryReader=1,translationEntryAccess=true,translationEntryCalls=[],translationEntryErrors=[],translationEntryTimedOut=false;
window.CList={state:{},keys:{TRANSLATION_ENABLED:'synthetic-translation-preference'},serviceAccess:{capture:()=>({current:()=>translationEntryAccess,assert(){if(!translationEntryAccess)throw Error('disabled');}})}};
const localStorage={getItem:()=> 'true',setItem(){}};
function readerSession(){return {token:translationEntryToken};}
function readerState(){return {requestId:translationEntryReader};}
function findAccountByPermission(){return translationEntryKey?{parsedValue:{id:translationEntryKey}}:null;}
function showStatusMessage(message){translationEntryErrors.push(message);}
function withTimeout(work,ms){if(ms!==5000)throw Error('Changed timeout');return translationEntryTimedOut?Promise.reject(Error('synthetic timeout')):work;}
async function fetch(){throw Error('Unexpected live transport');}
async function translationEntryFlush(){for(let i=0;i<8;i++)await Promise.resolve();}
async function runTranslationEntryChecks(check){
 const C=window.CList;let release,loads=0;const registry={run(text,key,deps){deps.assertCurrent();translationEntryCalls.push({text,key});return Promise.resolve('Translated');},step(text,language,key,deps){deps.assertCurrent?.();translationEntryCalls.push({text,language,key});return Promise.resolve(language==null?'fr':'English');}};
 const reset=()=>{delete C.translationImplementation;translationEntryKey='original-key';translationEntryToken='original';translationEntryReader=1;translationEntryAccess=true;translationEntryTimedOut=false;if(!translationEnabled)toggleTranslation();translationEntryCalls=[];translationEntryErrors=[];};
 check(translationEnabled&&document.getElementById('translation-toggle-btn').textContent==='Translate: ON','stored preference restored without transport');
 C.startup={ensureGroups:async()=>{loads++;return true;}};check(toggleTranslation()===false,'toggle stays synchronous');
 check(await processTranslationWithTimeout('Original')==='Original'&&loads===0,'disabled automatic path requests no workflow');
 reset();C.translationImplementation=registry;check(await processTranslation('Original')==='Translated'&&loads===0,'loaded path delegates without code readiness');
 reset();C.startup={ensureGroups:(groups,current)=>{check(groups.join()==='translation'&&current(),'shared loader uses controller guard');return new Promise(resolve=>{release=()=>{C.translationImplementation=registry;resolve(true);};});}};
 const cold=processTranslation('Captured');await translationEntryFlush();release();check(await cold==='Translated'&&translationEntryCalls[0].text==='Captured'&&translationEntryCalls[0].key==='original-key','first workflow uses captured text/key');
 for(const [label,mutate]of [['key',()=>{translationEntryKey='changed';}],['reader',()=>{translationEntryReader++;}],['session',()=>{translationEntryToken='changed';}],['toggle',()=>{toggleTranslation();}],['access',()=>{translationEntryAccess=false;}]]){
  reset();C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.translationImplementation=registry;resolve(true);};})};const old=processTranslation('Original');await translationEntryFlush();mutate();release();
  check(await old==='Original'&&!translationEntryCalls.length,'waiting '+label+' change retains original without transport');
 }
 reset();let attempts=0;C.startup={ensureGroups:async()=>{if(++attempts===1)throw Error('synthetic code failure');C.translationImplementation=registry;return true;}};
 check(await processTranslation('Original')==='Original'&&translationEntryErrors.length===1&&attempts===1&&!translationEntryCalls.length,'failed preparation retains original and reports once without retry');
 check(await processTranslation('Original')==='Translated'&&attempts===2&&translationEntryCalls.length===1,'explicit retry dispatches once');
 reset();C.startup={ensureGroups:async()=>{C.translationImplementation=registry;return true;}};check(await detectLanguage('Direct')==='fr'&&translationEntryCalls[0].key==='original-key','direct detection uses captured key after readiness');
 check(await translateToEnglish('Direct','fr')==='English'&&translationEntryCalls[1].language==='fr','legacy explicit translation preserved');
 reset();C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.translationImplementation=registry;resolve(true);};})};const direct=detectLanguage('Direct');await translationEntryFlush();translationEntryKey='changed';release();let failed=false;try{await direct;}catch{failed=true;}check(failed&&!translationEntryCalls.length,'expired direct request rejects before transport');
 reset();translationEntryTimedOut=true;C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.translationImplementation=registry;resolve(true);};})};failed=false;try{await processTranslationWithTimeout('Original');}catch{failed=true;}await translationEntryFlush();release();await translationEntryFlush();
 check(failed&&!translationEntryCalls.length&&C.state.translation.pending===0,'existing timeout covers code wait and prevents late transport');
 reset();C.startup={ensureGroups:()=>new Promise(resolve=>{release=()=>{C.translationImplementation=registry;resolve(true);};})};
 const input=document.getElementById('inputText'),output=document.getElementById('translated-text');input.value='Original';output.textContent='Previous';const form=handleTranslation();await translationEntryFlush();input.value='Newer';release();
 check(await form===false&&output.textContent==='Previous'&&!translationEntryCalls.length,'changed form expires during loading without replacing output');
 check(Object.keys(C.state.translation).sort().join()==='enabled,pending'&&!JSON.stringify(C.state).includes('original-key'),'preference/progress state excludes keys and content');
}

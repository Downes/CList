// Actual calendar/Event registration and loader. Storage/session and editor mounting mocked.
var currentEditor='texteditor',currentEditorAccount=null,editorHandlers={},calendarDemandMounts=[];
window.CList={state:{},ui:{},savers:[],config:{flaskSiteUrl:'https://store.invalid'}};
function readerSession(){return {storeUrl:'https://store.invalid',token:'synthetic-session'};}
function assertCollectionSession(session){if(session.token!=='synthetic-session')throw Error('Expired session');}
function switchToEditor(type){calendarDemandMounts.push(type);currentEditor=type;return Promise.resolve(true);}
function isRegistered(){return false;}
function showStatusMessage(message){throw Error('Unexpected Event feedback: '+message);}
async function calendarDemandFlush(){for(let i=0;i<6;i++)await Promise.resolve();}
async function runCalendarDemandChecks(check){
 const C=window.CList,plan=createFeaturePlan(calendarDemandGroups),tools=calendarDemandGroups.find(g=>g.id==='calendar-tools'),events=calendarDemandGroups.find(g=>g.id==='calendar-events'),publishing=calendarDemandGroups.find(g=>g.id==='calendar-publishing');
 check(tools.onDemand&&tools.scripts.length===1&&!publishing.onDemand,'Event implementation demand-only; publishing helpers retained');
 check(!events.onDemand&&events.scripts.length===4&&calendarDemandGroups.find(g=>g.id==='calendar-subscriptions').accountType==='Calendar','shared data/browser/ICS and configured subscriptions preserved');
 check(plan.scripts.length===389&&plan.forAccountTypes([]).scripts.length===174&&plan.forAccountTypes(null).scripts.length===261,'production counts');
 for(const types of [[],null,['Calendar']])check(!plan.forAccountTypes(types).scripts.includes(tools.scripts[0]),'ordinary profile omits Event implementation');
 check(C.editorFeatures.get('event').group==='calendar-tools'&&!C.editorFeatures.get('event').requiresRegistration,'guest Event choice remains discoverable');
 const files=new Set([...events.scripts,...publishing.scripts,...tools.scripts]),delivered=[];const loader=createFeatureLoader(calendarDemandGroups,{loadScript:async url=>{delivered.push(url);if(files.has(url))await deliverCalendarDemandScript(url);}});
 await loader.loadAccountTypes(null);
 check(!editorHandlers.event&&typeof window.openEventEditor==='function','common calendar entry without fake editor handler');
 check(typeof buildIcsCalendar==='function'&&typeof listCalendarEvents==='function'&&!C.savers.length,'shared calendar APIs remain without Event saver registration');
 C.startup={ensureGroups:async(groups,current)=>{if(!current())return false;await loader.loadGroups(groups);return current();}};
 const owner={session:{token:'synthetic-session'},collection:{id:'collection'}},event={id:'event',title:'Original'};const before=delivered.length;
 check(await window.openEventEditor(owner,event)===true&&calendarDemandMounts.join()==='event','first calendar edit hands off after readiness');
 check(typeof editorHandlers.event.initialize==='function'&&typeof C.calendarEventEditor.open==='function','actual editor implementation registered');
 check(_eventEditorOriginal===event&&_eventEditorOwner===owner,'original durable event/owner identities preserved');
 check(C.savers.length===2&&C.savers.some(saver=>saver.label==='Download as .ics file'&&saver.visible()),'late savers include guest ICS export');
 await loader.loadGroups(['calendar-tools']);check(delivered.length===before+1&&C.savers.length===2,'no repeated script or saver registration');
 for(const mode of ['event','caller','collection']){
  delete C.calendarEventEditor;let finish,called=0,alive=true;C.startup={ensureGroups:()=>new Promise(resolve=>{finish=()=>{C.calendarEventEditor={open:()=>{called++;}};resolve(true);};})};
  const target={id:'original',title:'Original'},parent={collection:{id:'original'}};const old=window.openEventEditor(parent,target,()=>alive);await calendarDemandFlush();
  if(mode==='event')target.title='Changed';else if(mode==='caller')alive=false;else parent.collection={id:'different'};finish();
  check(await old===false&&called===0,'waiting '+mode+' change rejects old Event opening');
 }
 let ready=null,resolve,live=true,calls=0,errors=[];
 const entry=createCalendarEventEntry({handler:()=>ready,capture:(owner,event,caller)=>()=>live&&caller(),prepare:()=>new Promise(done=>{resolve=()=>{ready={open:()=>{calls++;return true;}};done(true);};}),error:error=>errors.push(error)});
 const first=entry.open(owner,event),duplicate=entry.open(owner,event);check(first===duplicate,'duplicate waiting edit coalesces');await calendarDemandFlush();resolve();check(await first===true&&calls===1,'one opening for duplicate intent');
 ready=null;live=true;const stale=entry.open(owner,event);await calendarDemandFlush();live=false;resolve();check(await stale===false&&calls===1&&!errors.length,'stale owner suppresses dispatch and feedback');
 let attempts=0,retries=0,failures=[];ready=null;
 const retry=createCalendarEventEntry({handler:()=>ready,capture:()=>()=>true,prepare:async()=>{if(++attempts===1)throw Error('synthetic code failure');ready={open:()=>{retries++;return true;}};return true;},error:error=>failures.push(error)});
 check(await retry.open(owner,event)===false&&attempts===1&&failures.length===1&&!retries,'failed Event readiness reports without retry');
 check(await retry.open(owner,event)===true&&attempts===2&&retries===1,'explicit Event retry opens once');
 check(Object.keys(C.state).length===0,'event/session captures stay outside public state');
}

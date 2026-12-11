// Production policy, account filtering, Calendar controller and transport; mocked HTTP/view/session.
function calendarEnablementGate() { let resolve; const promise = new Promise(done => { resolve = done; }); return {promise,resolve}; }
function calendarEnablementFixture() {
    clearSubscriptionCache();
    const C=window.CList, requests=[], behavior={}; let preferences=createServiceTypePreferences();
    C.config={flaskSiteUrl:'https://store.invalid'}; C.keys={USERNAME:'user',ACCESS_TOKEN:'token'};
    C.state={username:'Alice',reader:{requestId:1,mode:'calendar'}}; C.defaults={PROXYP:'https://relay.invalid'};
    C.accounts=[{key:'sub',value:JSON.stringify({type:'Calendar',title:'Remote',url:'https://feed.invalid'})}];
    C.serviceAccess=createServiceAccessController({types:servicePreferenceTypes(),policy:()=>({phase:'ready',preferences}),captureOwner:()=>()=>true});
    globalThis.getSiteSpecificCookie=(_url,key)=>key==='user'?'Alice':'token';
    globalThis.beginCollectionSession=()=>({storeUrl:C.config.flaskSiteUrl,username:'Alice',token:'token'});
    globalThis.proxypAccessKeyHeader=async()=>behavior.key?behavior.key():{};
    globalThis.kvstoreAuthHeader=()=>({});
    globalThis.fetch=async(url,options)=>{requests.push({url,options});if(behavior.fetch)return behavior.fetch(url,options);
        return {ok:true,headers:{get:()=> 'text/calendar'},text:async()=>`BEGIN:VEVENT\r\nUID:remote\r\nSUMMARY:Remote\r\nDTSTART:${new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}\r\nEND:VEVENT`};};
    C.startup={ensureAccountTypes:async(types,current)=>behavior.ready?behavior.ready(types,current):current()};
    C.ui.calendarBrowser={mount:()=>({root:{isConnected:true}}),list:(view,model,actions)=>Object.assign(view,{model,actions}),
        sources:(view,accounts,keys,actions)=>Object.assign(view,{accounts,keys,sourceActions:actions})};
    const owner=calendarBrowserOwner(beginCollectionSession(),{title:'Own'});
    owner.events=[{id:'own',title:'Own',start:new Date().toISOString()}];owner.state.phase='list';recomputeMerged(owner);
    return {C,owner,requests,behavior,toggle(enabled){preferences=setServiceTypeEnabled(preferences,'Calendar',enabled);C.serviceAccess.refresh();refreshCalendarServiceAvailability();}};
}
const calendarEnablementCases=[
    ['shared policy hides subscriptions and immediately refreshes the active view',async check=>{
        const f=calendarEnablementFixture();await refreshCalendarSources(f.owner);renderCalendarBrowser(f.owner);
        check(f.owner.merged.length===2,'Own and subscription events merged');
        const old=f.C.serviceAccess.capture('Calendar'),records=JSON.stringify(f.C.accounts),requests=f.requests.length;
        f.toggle(false);
        check(f.owner.view.accounts.length===1&&f.owner.view.accounts[0].key==='__own__','Only local source remains');
        check(f.owner.view.model.events.length===1&&f.owner.view.model.events[0].id==='own','Remote events removed immediately');
        check(JSON.stringify(f.C.accounts)===records,'Saved subscription retained');
        check(availableServiceAccounts(f.C.accounts).length===0,'Shared action choices exclude disabled type');
        let error;try{await fetchSubscriptionEvents('sub',JSON.parse(f.C.accounts[0].value));}catch(value){error=value;}
        check(error?.code==='ServiceUseExpired','Cached transport denied when disabled');
        f.toggle(true);
        check(!old.current()&&f.C.serviceAccess.capture('Calendar').current(),'Old operation cannot revive');
        check(f.owner.view.accounts.length===2&&f.requests.length===requests,'Enable restores source without automatic request');
        check(typeof buildIcsCalendar==='function'&&typeof parseIcsCalendar==='function','Local ICS remains available');
    }],
    ['disable and re-enable expire public-key preparation and late feed responses',async check=>{
        for(const stage of ['key','feed']){
            const f=calendarEnablementFixture(),gate=calendarEnablementGate();
            if(stage==='key')f.behavior.key=()=>gate.promise;else f.behavior.fetch=()=>gate.promise;
            const pending=fetchSubscriptionEvents('sub',JSON.parse(f.C.accounts[0].value));
            await Promise.resolve();await Promise.resolve();f.toggle(false);f.toggle(true);
            gate.resolve(stage==='key'?{}:{ok:true,headers:{get:()=> 'text/calendar'},text:async()=>''});
            let error;try{await pending;}catch(value){error=value;}
            check(error?.code==='ServiceUseExpired',stage+' operation expired');
            check(f.requests.length===(stage==='key'?0:1),'No extra request');
            check(!Array.from(_icsSubscriptionCache.values()).some(entry=>entry.events),'Late response never cached');
        }
    }],
    ['optional readiness does not revive an expired Calendar load',async check=>{
        const f=calendarEnablementFixture(),gate=calendarEnablementGate();f.behavior.ready=()=>gate.promise;
        const pending=refreshCalendarSources(f.owner);f.toggle(false);f.toggle(true);gate.resolve(true);await pending;
        check(f.requests.length===0,'Expired readiness starts no request');
        f.behavior.ready=null;await refreshCalendarSources(f.owner);
        check(f.owner.merged.length===2&&f.requests.length===1,'Explicit fresh load succeeds');
    }],
    ['changed account cannot send a prepared request or retain old events',async check=>{
        const f=calendarEnablementFixture();await refreshCalendarSources(f.owner);
        const gate=calendarEnablementGate();f.behavior.key=()=>gate.promise;
        const pending=refreshCalendarSources(f.owner,{force:true});await Promise.resolve();await Promise.resolve();
        f.C.accounts[0].value=JSON.stringify({type:'Calendar',url:'https://replacement.invalid'});gate.resolve({});await pending;
        check(f.requests.length===1,'Changed account prevents second request');
        recomputeMerged(f.owner);check(f.owner.merged.length===1,'Old source values cannot contribute');
    }],
    ['source failure and optional delivery failure preserve local events',async check=>{
        const f=calendarEnablementFixture();f.behavior.fetch=async()=>{throw Error('Feed unavailable');};await refreshCalendarSources(f.owner);
        check(f.owner.merged.length===1&&f.owner.state.sourceErrors.sub==='Feed unavailable','Source error remains visible alongside own events');
        f.behavior.ready=async()=>{throw Error('Script unavailable');};await refreshCalendarSources(f.owner);
        check(f.owner.state.sourceErrors.sub==='Script unavailable','Delivery error returned to owned view');
        f.toggle(false);await refreshCalendarSources(f.owner);
        check(f.owner.merged.length===1,'Disabled optional files do not block local calendar');
    }],
];

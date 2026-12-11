function proxyRelayGate(){let resolve;const promise=new Promise(done=>{resolve=done;});return{promise,resolve};}
async function proxyRelayFlush(){for(let i=0;i<60;i++)await Promise.resolve();}
async function proxyRelayError(run){try{await run();}catch(error){return error;}return null;}
function proxyRelayFixture(){
    _proxypAccessKeyCache.clear();clearSubscriptionCache();
    const C=window.CList,requests=[],behavior={};let token='token-a';
    C.config={flaskSiteUrl:'https://store.invalid'};C.state={username:'Alice',authEpoch:1};C.keys={ACCESS_TOKEN:'token',USERNAME:'username'};
    C.defaults={PROXYP:'https://relay-a.invalid/path'};
    globalThis.getSiteSpecificCookie=(_store,key)=>key===C.keys.ACCESS_TOKEN?token:'Alice';
    globalThis.fetch=async(url,options)=>{requests.push({url,options});return behavior.fetch?behavior.fetch(url,options):{ok:true,json:async()=>({enabled:true,key:'public-key'})};};
    globalThis.requestAnimationFrame=callback=>callback();
    return{C,requests,behavior,token:value=>{token=value;}};
}
function proxyRelayLoadForm(f){
    const host=document.createElement('div');document.body.appendChild(host);f.C.ui.view={loadOptions:host};
    const loaded=[];globalThis.loadSavedPage=async value=>loaded.push(value);globalThis.populateLoadOptions=()=>{};
    const done=f.C.loaders.find(loader=>loader.label==='From URL').load();
    host.querySelector('input').value='https://source.invalid/feed';
    const button=Array.from(host.querySelectorAll('button')).find(node=>node.textContent==='Load');
    if(button.dispatch)button.dispatch('click');else button.click();
    return{done,loaded,host,cancel(){Array.from(host.querySelectorAll('button')).find(node=>node.textContent==='Cancel').onclick();host.remove();}};
}
const proxyRelayCases=[
    ['removed relay flag cannot block requests or change existing service flags',async check=>{
        const f=proxyRelayFixture(),original=f.C.serviceAccess;
        const preferences={clistServiceTypePreferences:1,disabledTypes:['Bluesky'],disabledCapabilities:['web-relay']};
        f.C.serviceAccess=createServiceAccessController({types:servicePreferenceTypes(),policy:()=>({phase:'ready',preferences}),captureOwner:()=>()=>true});
        try{
            check(f.C.serviceAccess.capture('Etherpad').current()&&!f.C.serviceAccess.capture('Bluesky').current(),'Only existing type flags govern service access');
            check((await proxypAccessKeyHeader())['X-Access-Key']==='public-key'&&f.requests.length===1,'Old saved relay-off field no longer blocks discovery');
        }finally{f.C.serviceAccess=original;}
    }],
    ['same normalized endpoint coalesces discovery and returns detached headers',async check=>{
        const f=proxyRelayFixture(),gate=proxyRelayGate();f.behavior.fetch=()=>gate.promise;
        const first=proxypAccessKeyHeader('https://RELAY-A.invalid:443/path/'),second=proxypAccessKeyHeader('https://relay-a.invalid/path');
        check(f.requests.length===1&&f.requests[0].url==='https://relay-a.invalid/path/public-key','One normalized discovery');
        gate.resolve({ok:true,json:async()=>({enabled:true,key:'A'})});const [a,b]=await Promise.all([first,second]);
        check(a['X-Access-Key']==='A'&&b['X-Access-Key']==='A','Both waiters receive key');a['X-Access-Key']='changed';
        check((await proxypAccessKeyHeader('https://relay-a.invalid/path'))['X-Access-Key']==='A','Header mutation cannot change cache');
    }],
    ['out-of-order endpoint completions cannot contaminate another endpoint',async check=>{
        const f=proxyRelayFixture(),a=proxyRelayGate(),b=proxyRelayGate();f.behavior.fetch=url=>url.includes('relay-a')?a.promise:b.promise;
        const first=proxypAccessKeyHeader(),second=proxypAccessKeyHeader('https://relay-b.invalid');
        check(f.requests.length===2,'Separate endpoint requests');b.resolve({ok:true,json:async()=>({enabled:true,key:'B'})});
        check((await second)['X-Access-Key']==='B','Second endpoint completes first');a.resolve({ok:true,json:async()=>({enabled:true,key:'A'})});
        check((await first)['X-Access-Key']==='A'&&(await proxypAccessKeyHeader('https://relay-b.invalid/'))['X-Access-Key']==='B','Late result remains scoped');
    }],
    ['default endpoint changes require their own key while old requests stay captured',async check=>{
        const f=proxyRelayFixture(),gate=proxyRelayGate();f.behavior.fetch=url=>url.includes('relay-a')?gate.promise:Promise.resolve({ok:true,json:async()=>({enabled:true,key:'B'})});
        const old=proxypAccessKeyHeader();f.C.defaults.PROXYP='https://relay-b.invalid';
        check((await proxypAccessKeyHeader())['X-Access-Key']==='B'&&f.requests.length===2,'New default has independent discovery');
        gate.resolve({ok:true,json:async()=>({enabled:true,key:'A'})});check((await old)['X-Access-Key']==='A','Original default remains captured');
    }],
    ['disabled missing malformed HTTP and network discovery retain no-key fallback',async check=>{
        for(const mode of ['disabled','missing','null','http','network']){
            const f=proxyRelayFixture();f.behavior.fetch=async()=>{if(mode==='network')throw Error('offline');return{ok:mode!=='http',json:async()=>mode==='null'?null:mode==='disabled'?{enabled:false,key:'ignored'}:{enabled:true}};};
            check(Object.keys(await proxypAccessKeyHeader()).length===0,'Fallback for '+mode);
            await proxypAccessKeyHeader();check(f.requests.length===1,'No automatic retry for '+mode);
        }
    }],
    ['invalid relay does not start discovery',async check=>{
        const f=proxyRelayFixture();for(const relay of ['not a URL','file:///private','https://user:password@relay.invalid'])check(Object.keys(await proxypAccessKeyHeader(relay)).length===0,'Invalid relay fallback');
        check(f.requests.length===0,'No invalid endpoint request');
    }],
    ['Calendar rejects changed relay during key discovery and fresh source recovers',async check=>{
        const f=proxyRelayFixture(),gate=proxyRelayGate();f.behavior.fetch=()=>gate.promise;
        const pending=proxyRelayError(()=>fetchSubscriptionEvents('calendar',{url:'https://source.invalid/calendar.ics'}));
        f.C.defaults.PROXYP='https://relay-b.invalid';gate.resolve({ok:true,json:async()=>({enabled:true,key:'A'})});
        check((await pending)?.message.includes('expired')&&f.requests.length===1,'No feed request after relay change');
        f.behavior.fetch=async url=>url.includes('public-key')?{ok:true,json:async()=>({enabled:true,key:'B'})}:{ok:true,headers:{get:()=> 'text/calendar'},text:async()=> 'BEGIN:VCALENDAR\nEND:VCALENDAR'};
        check(Array.isArray(await fetchSubscriptionEvents('calendar',{url:'https://source.invalid/calendar.ics'})),'Fresh Calendar source succeeds');
        const request=f.requests.at(-1);check(request.url.startsWith('https://relay-b.invalid?')&&request.options.headers['X-Access-Key']==='B'&&request.options.headers.Authorization==='Bearer token-a','Captured destination and compatible Bearer/public headers');
    }],
    ['Calendar rejects changed issuer while key discovery waits',async check=>{
        const f=proxyRelayFixture(),gate=proxyRelayGate();f.behavior.fetch=()=>gate.promise;
        const pending=proxyRelayError(()=>fetchSubscriptionEvents('calendar',{url:'https://source.invalid/calendar.ics'}));f.token('token-b');gate.resolve({ok:true,json:async()=>({enabled:true,key:'A'})});
        check((await pending)?.message.includes('expired')&&f.requests.length===1,'No feed request with retired Bearer');
    }],
    ['URL loader pairs original destination key and Bearer header',async check=>{
        const f=proxyRelayFixture();f.behavior.fetch=async url=>url.includes('public-key')?{ok:true,json:async()=>({enabled:true,key:'A'})}:{ok:true,headers:{get:()=> 'text/plain'},text:async()=> 'Body'};
        const form=proxyRelayLoadForm(f);await form.done;
        const request=f.requests.at(-1);check(request.url.startsWith('https://relay-a.invalid/path?')&&request.options.headers['X-Access-Key']==='A'&&request.options.headers.Authorization==='Bearer token-a','One captured relay/header pair');
        check(form.loaded[0].value==='Body','Existing content-first loader handoff');form.host.remove();
    }],
    ['URL loader does not send a retired relay or issuer header after discovery',async check=>{
        for(const change of ['relay','session']){
            const f=proxyRelayFixture(),gate=proxyRelayGate();f.behavior.fetch=()=>gate.promise;const form=proxyRelayLoadForm(f);
            if(change==='relay')f.C.defaults.PROXYP='https://relay-b.invalid';else f.token('token-b');
            gate.resolve({ok:true,json:async()=>({enabled:true,key:'A'})});await proxyRelayFlush();
            check(f.requests.length===1&&form.loaded.length===0,'No source fetch after '+change+' change');
            check(form.host.textContent.includes('changed'),'Existing visible error for '+change+' change');form.cancel();await form.done;
        }
    }],
];

// Readiness is mocked; real callback validation and form/reauthorization controllers run.
const oauthReadinessCases=[
    ['validated callback waits for a late handler and consumes once',async check=>{
        const f=oauthCallbackFixture(),gate=accountReadyGate();f.authorize();let dispatched=0,prepared=0;
        f.deps.prepare=async()=>{prepared++;return gate.promise;};
        const controller=createOAuthCallbackController(f.deps,createOAuthCallbackView());
        const run=controller.pickup();check(run===controller.pickup(),'Pending pickups coalesce');await accountReadyFlush();
        check(prepared===1&&f.result()&&f.flows.size===1,'Receipt validated but not consumed while loading');
        controller.register('Dropbox',async(data,context)=>{check(data.accessToken===f.data.accessToken&&context.isCurrent(),'Original callback and session passed');dispatched++;});
        gate.resolve(true);check((await run).status==='dispatched','Late handler dispatched');await controller.pickup();
        check(dispatched===1&&!f.result()&&!f.flows.size,'Single consumption and dispatch');f.dispose();
    }],
    ['unbound or expired callbacks cannot request code',async check=>{
        for(const mode of ['missing','expired','issuer']){
            const f=oauthCallbackFixture();f.authorize();let prepared=0;f.deps.prepare=async()=>{prepared++;return true;};
            if(mode==='missing')f.flows.clear();if(mode==='expired')f.time(3000000);if(mode==='issuer')f.session('Bob');
            check((await f.controller.pickup()).status==='failed'&&prepared===0,'Invalid '+mode+' rejected before readiness');f.dispose();
        }
    }],
    ['callback session expiry during readiness preserves unconsumed data',async check=>{
        const f=oauthCallbackFixture(),gate=accountReadyGate();f.authorize();f.deps.prepare=()=>gate.promise;
        const run=f.controller.pickup();await accountReadyFlush();f.session('Bob');gate.resolve(true);
        check((await run).status==='expired'&&f.result()&&f.flows.size===1,'Old session cannot consume');
        check(!f.calls.some(call=>call[0]==='dispatch'||call[0]==='feedback'),'No old dispatch or visible error');f.dispose();
    }],
    ['new result, replaced receipt and elapsed expiry are rechecked after code wait',async check=>{
        for(const mode of ['result','receipt','time']){
            const f=oauthCallbackFixture(),gate=accountReadyGate();f.authorize();f.deps.prepare=()=>gate.promise;
            const run=f.controller.pickup();await accountReadyFlush();
            if(mode==='result')f.put({...f.data,accessToken:'newer'});
            if(mode==='receipt')f.flows.set(f.data.flowState,JSON.stringify({...f.receipt,createdAt:f.receipt.createdAt+1}));
            if(mode==='time')f.time(3000000);gate.resolve(true);
            check((await run).status==='failed'&&!f.calls.some(call=>call[0]==='dispatch'),'Changed '+mode+' prevents dispatch');
            check(!!f.result()&&f.flows.size===1,'No consumption after '+mode+' changes');f.dispose();
        }
    }],
    ['callback download failure supports explicit pickup retry without consuming twice',async check=>{
        const f=oauthCallbackFixture();f.authorize();f.deps.prepare=async()=>{throw Error('tools offline');};
        check((await f.controller.pickup()).status==='failed'&&f.result()&&f.flows.size===1,'Load failure keeps receipt/result');
        f.deps.prepare=async()=>true;check((await f.controller.pickup()).status==='dispatched','Explicit pickup retries readiness');
        check(f.calls.filter(call=>call[0]==='dispatch').length===1,'No repeated callback');f.dispose();
    }],
    ['reauthorization resolves its current hook after readiness',async check=>{
        const f=await oauthReadinessForm(),gate=accountReadyGate();f.C.startup={ensureGroups:()=>gate.promise};
        const run=accountReadyClick(f.button);check(f.button.disabled,'Button busy while waiting');await accountReadyFlush();
        check(f.hooks.length===0,'No hook before readiness');
        f.C.accountHooks.Bluesky.reauthorize=async(request,options)=>{check(request.data.title==='Original'&&options.isCurrent()&&options.feedback===false,'Captured form and owner passed');f.hooks.push('new');};
        gate.resolve(true);check(await run===true&&f.hooks.join(',')==='new','Registered hook resolved after readiness');f.close();
    }],
    ['reauthorization rejects changed input, session and detached forms',async check=>{
        for(const change of ['input','session','detached']){
            const f=await oauthReadinessForm(),gate=accountReadyGate();f.C.startup={ensureGroups:()=>gate.promise};
            const run=accountReadyClick(f.button);await accountReadyFlush();
            if(change==='input')f.root.querySelector('#titleInput').value='New draft';if(change==='session')f.setToken('new');if(change==='detached')f.close();
            gate.resolve(true);check(await run===false&&f.hooks.length===0&&f.writes.length===0,'Changed '+change+' cannot authorize or write');f.close();
        }
    }],
    ['reauthorization load failure stays inline and explicit retry invokes once',async check=>{
        const f=await oauthReadinessForm();f.C.startup={ensureGroups:async()=>{throw Error('auth tools offline');}};
        check(await accountReadyClick(f.button)===false&&!f.button.disabled,'Failure releases lock');
        check(f.root.textContent.includes('auth tools offline')&&f.hooks.length===0,'Inline feedback without hook');
        f.C.startup={ensureGroups:async()=>true};check(await accountReadyClick(f.button)===true&&f.hooks.length===1,'Explicit retry starts once');f.close();
    }]
];
async function oauthReadinessForm(){
    const f=await accountReadinessFixture();
    f.C.schemas.Bluesky.fields.push({key:'id',label:'Token',inputType:'oauth'});
    f.C.accountHooks.Bluesky={reauthorize:async()=>{f.hooks.push('old');}};await f.edit();
    f.button=Array.from(f.root.querySelectorAll('button')).find(button=>button.textContent==='Re-authorize');
    return f;
}

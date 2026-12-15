// Real reconciliation + OAuth/import/Discord controllers; all I/O and views mocked.
function reconciliationGate(){let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};}
async function reconciliationFlush(){for(let i=0;i<70;i++)await Promise.resolve();}
function reconciliationFixture(){
    const C=window.CList;let token='token';const rows=[{key:'a',value:'{"type":"Test","title":"Captured"}'}];
    C.config={flaskSiteUrl:'https://reconciliation.invalid'};C.keys={SERVICE_TYPE_PREFERENCES:'clist:service-type-preferences', ACCESS_TOKEN:'token'};
    C.state={username:'alice',authEpoch:0};C.accounts=[];C.storage={kv:{}};C.startup=null;C.isLocalMode=()=>false;
    globalThis.getSiteSpecificCookie=()=>token;
    return {C,rows,install:accounts=>{C.accounts=accounts;},setToken:value=>{token=value;}};
}
const accountReconciliationCases=[
    ['presentation-only reconciliation skips services but retains session guards',async check=>{
        for(const stale of [false,true]){
            const f=reconciliationFixture(),gate=reconciliationGate();let preparations=0;
            f.C.startup={ensureAccountTypes:async()=>{preparations++;return true;}};
            const run=reconcileAccountRecords(()=>gate.promise,f.install,()=>true,{prepareServices:false});
            await reconciliationFlush();if(stale)f.setToken('replacement');gate.resolve(f.rows);
            check(await run===!stale,'Presentation installation respects captured session');
            check(preparations===0,'Presentation does not prepare service code');
            check(stale?f.C.accounts.length===0:accountRegistryCurrent(),'Registry ownership preserved');
        }
    }],
    ['registration readiness precedes detached installation',async check=>{
        const f=reconciliationFixture(),gate=reconciliationGate();let installs=0;
        f.C.startup={ensureGroups:()=>gate.promise};const run=reconcileAccountRecords(async()=>f.rows,accounts=>{installs++;f.install(accounts);});
        await reconciliationFlush();check(installs===0,'No install before readiness');f.rows[0].value='Changed input';gate.resolve(true);
        check(await run===true&&JSON.parse(f.C.accounts[0].value).title==='Captured','Detached snapshot installed');
        check(accountRegistryCurrent(),'Installed registry has private ownership metadata');
    }],
    ['session, adapter and registry changes suppress pending reconciliation',async check=>{
        for(const change of ['token','epoch','server','adapter','replacement','mutation']){
            const f=reconciliationFixture(),gate=reconciliationGate();f.C.startup={ensureGroups:()=>gate.promise};let installs=0;
            const run=reconcileAccountRecords(async()=>f.rows,()=>installs++);await reconciliationFlush();
            if(change==='token')f.setToken('new');if(change==='epoch')f.C.state.authEpoch++;
            if(change==='server')f.C.config.flaskSiteUrl='https://new.invalid';if(change==='adapter')f.C.storage.kv={};
            if(change==='replacement')f.C.accounts=[{key:'newer'}];if(change==='mutation')f.C.accounts.push({key:'newer'});
            gate.resolve(true);check(await run===false&&installs===0,'Changed '+change+' cannot install');
        }
    }],
    ['newer install wins over an unfinished read',async check=>{
        const f=reconciliationFixture(),gate=reconciliationGate();const old=reconcileAccountRecords(()=>gate.promise,f.install);await reconciliationFlush();
        await reconcileAccountRecords(async()=>[{key:'newer',value:'{}'}],f.install);gate.resolve(f.rows);
        check(await old===false&&f.C.accounts[0].key==='newer','Older read cannot overwrite newer installed list');
    }],
    ['current errors propagate, stale errors disappear, install errors remain visible',async check=>{
        const f=reconciliationFixture();let error;
        try{await reconcileAccountRecords(async()=>{throw Error('read offline');},f.install);}catch(caught){error=caught;}
        check(error?.message==='read offline','Current read error propagates');
        const gate=reconciliationGate(),run=reconcileAccountRecords(()=>gate.promise,f.install);await reconciliationFlush();f.setToken('new');gate.reject(Error('old error'));
        check(await run===false,'Stale read error suppressed');
        try{await reconcileAccountRecords(async()=>f.rows,accounts=>{f.install(accounts);throw Error('view failed');});}catch(caught){error=caught;}
        check(error?.message==='view failed','Partial installation error is not misclassified as stale');
    }],
    ['general account loading does not reuse another session registry',async check=>{
        const f=reconciliationFixture();let reads=0;globalThis.getAccounts=async()=>{reads++;return f.rows;};
        await ensureAccountsLoaded();await ensureAccountsLoaded();check(reads===1,'Current nonempty cache reused');
        f.setToken('new');await ensureAccountsLoaded();check(reads===2,'Changed session reloads instead of reusing old registry');
    }],
    ['concurrent general reads coalesce and a known empty registry is cached',async check=>{
        const f=reconciliationFixture(),gate=reconciliationGate();let reads=0;
        globalThis.getAccounts=()=>{reads++;return gate.promise;};
        const first=ensureAccountsLoaded(),second=ensureAccountsLoaded();await reconciliationFlush();
        check(reads===1,'Same-source callers share one read');gate.resolve([]);await first;await second;await ensureAccountsLoaded();
        check(reads===1&&f.C.accounts.length===0,'An accepted empty registry does not trigger another read');
    }],
    ['OAuth accepted write offers refresh-only recovery after registry replacement',async check=>{
        const f=reconciliationFixture(),gate=reconciliationGate(),states=[],failures=[];let writes=0;
        const source={storeUrl:f.C.config.flaskSiteUrl,token:'token',username:'alice',epoch:0,put:async()=>writes++};
        f.C.startup={ensureGroups:()=>gate.promise};
        const controller=createOAuthAccountSaveController({reconcile:reconcileAccountRecords,capture:()=>source,current:()=>true,surfaceCurrent:()=>true,
            state:value=>states.push(value),key:async()=> 'key',save:async(request,session)=>{await session.put(request.key,'encrypted');return request;},
            accounts:async()=>f.rows,install:f.install,visibility(){},navigate:async()=>{},log(){}},
            {success(){},failure:(_label,_error,receipt,actions)=>failures.push({receipt,actions})});
        const run=controller.save('Test','a',{type:'Test',title:'Saved'});await reconciliationFlush();f.C.accounts=[{key:'newer',value:'{}'}];gate.resolve(true);
        check((await run).status==='saved'&&writes===1&&f.C.accounts[0].key==='newer','Accepted write retained without old install');
        check(states.at(-1).busy===false&&failures[0]?.receipt==='accepted','Owned UI settles with accepted receipt');
        f.C.startup={ensureGroups:async()=>true};await failures[0].actions.refresh();check(writes===1&&f.C.accounts[0].key==='a','Recovery reads/installs without rewriting');
    }],
    ['import completion retains refresh-only recovery on supersession',async check=>{
        const f=reconciliationFixture(),gate=reconciliationGate(),reports=[];let confirm,imports=0;
        f.C.startup={ensureGroups:()=>gate.promise};const controller=createPersonalOptionsTransfer(()=>true,{report:(text,actions=[])=>reports.push({text,actions})},
            {reconcile:reconcileAccountRecords,capture:()=>({}),current:()=>true,logged:()=>true,parse:async()=>({username:'alice'}),escape:value=>value,
                confirm:(_text,callback)=>{confirm=callback;},verify:async()=>true,import:async()=>{imports++;return {imported:1};},
                accounts:async()=>f.rows,install:f.install,log(){}});
        await controller.import({});const run=confirm('password');await reconciliationFlush();f.C.accounts=[{key:'newer'}];gate.resolve(true);await run;
        check(imports===1&&reports.at(-1).text.includes('imported, but')&&reports.at(-1).actions[0][0]==='Retry account refresh','Accepted import reports refresh-only recovery');
        f.C.startup={ensureGroups:async()=>true};await reports.at(-1).actions[0][1]();check(imports===1&&f.C.accounts[0].key==='a','Refresh does not repeat import');
    }],
    ['Discord accepted subscription keeps refresh-only recovery',async check=>{
        const f=reconciliationFixture(),gate=reconciliationGate(),recoveries=[];let writes=0,toggle;
        const source={storeUrl:f.C.config.flaskSiteUrl,token:'token',add:async()=>writes++};
        f.C.startup={ensureGroups:()=>gate.promise};const controller=createDiscordSetupController({reconcile:reconcileAccountRecords,capture:()=>source,current:()=>true,
            accounts:()=>f.C.accounts,parse:row=>JSON.parse(row.value),read:async()=>[{name:'News'}],key:async()=> 'key',
            save:async(request,session)=>session.put(request.key,'encrypted'),reload:async()=>[{key:'News',value:'{"type":"Discord","channel":"News"}'}],
            install:f.install,refresh:async()=>{},state(){},log(){} });
        await controller.mount({current:()=>true,bind(){},message(){},channels:(rows,action)=>{toggle=()=>action(rows[0]);},recovery:(text,actions)=>recoveries.push({text,actions})});
        const run=toggle();await reconciliationFlush();f.C.accounts=[{key:'newer',value:'{}'}];gate.resolve(true);await run;
        check(writes===1&&recoveries.at(-1).text.includes('Subscription saved, but refresh failed'),'Accepted subscription shows recovery');
        f.C.startup={ensureGroups:async()=>true};await recoveries.at(-1).actions[0][1]();check(writes===1&&f.C.accounts[0].key==='News','Subscription recovery never repeats write');
    }]
];

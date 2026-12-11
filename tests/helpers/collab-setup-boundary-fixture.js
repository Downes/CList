// Production graph and real setup scripts; common dependency delivery is mocked.
const collabSetupBoundaryCases=[
    ['account setup resolves independently of editor core',async check=>{
        const plan=createFeaturePlan(collabSetupBoundaryGroups),setup=collabSetupBoundaryGroups.find(group=>group.id==='collab-setup'),core=collabSetupBoundaryGroups.find(group=>group.id==='collab-core');
        check(setup.accountType==='Collab'&&setup.scripts.length===4,'all four setup files follow account selection');
        check(core.scripts.length===28&&core.onDemand,'editor core is demand-only');
        const closure=plan.resolve(['collab-setup']).scripts;
        check(core.scripts.every(url=>!closure.includes(url)),'setup closure does not force editor implementation');
        check(plan.forAccountTypes([]).scripts.every(url=>!setup.scripts.includes(url)),'unconfigured setup omitted');
        check(plan.forAccountTypes(['Collab']).scripts.filter(url=>setup.scripts.includes(url)).length===4,'configured account gets complete setup');
        check(plan.forAccountTypes(['Collab'],['Collab']).scripts.every(url=>!setup.scripts.includes(url)),'disabled account does not load setup');
        check(plan.scripts.length===389&&plan.forAccountTypes([]).scripts.length===206&&plan.forAccountTypes(null).scripts.length===293,'production inventory and selection counts');
    }],
    ['late setup registration needs no editor, library or service request',async check=>{
        const C=window.CList={...window.CList,state:{},accountFlows:{}},delivered=[],requests=[];
        const originalFetch=window.fetch;window.fetch=(...args)=>{requests.push(args);throw Error('Unexpected registration request');};
        const setup=collabSetupBoundaryGroups.find(group=>group.id==='collab-setup'),files=new Set(setup.scripts);
        const loader=createFeatureLoader(collabSetupBoundaryGroups,{loadScript:async url=>{delivered.push(url);if(files.has(url))await deliverCollabSetupScript(url);}});
        try{
            check(!C.accountFlows.Collab,'no fake setup implementation');await loader.loadGroups(['collab-setup']);
            check(typeof C.accountFlows.Collab==='function','actual custom setup factory registered');
            check(C.schemas.Collab.type==='Collab'&&C.schemas.Collab.instanceFromKey===true,'real account edit schema registered without core');
            check(C.schemas.Collab.kvKey.label==='WebSocket URL'&&C.schemas.Collab.fields.map(field=>field.key).join()==='title,permissions'&&C.schemas.Collab.fields[1].default==='e','existing account fields and permission defaults retained');
            check(delivered.filter(url=>files.has(url)).join()===setup.scripts.join(),'workflow precedes controller/view/account entry');
            check(typeof editorHandlers==='undefined'&&typeof window.openCollabInvite==='undefined','no editor/core implementation needed');
            const flow=C.accountFlows.Collab({});check(typeof flow.open==='function','existing account-flow interface retained');
            const request=collabSetupRequest(' wss://collab.invalid/ ');
            check(request.key==='wss://collab.invalid/'&&request.data.instance===request.key&&request.data.type==='Collab'&&request.data.permissions==='e','existing server/key/account format retained');
            for(const value of ['', 'https://collab.invalid','wss://name:secret@collab.invalid','wss://collab.invalid?query=x','wss://collab.invalid#fragment']){
                let failed=false;try{collabSetupRequest(value);}catch{failed=true;}check(failed,'existing invalid URL rejection');
            }
            check(requests.length===0&&Object.keys(C.state).length===0,'registration requires explicit action; no credentials/public state or requests');
        }finally{window.fetch=originalFetch;}
    }],
];

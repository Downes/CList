// Real editor state/switch controller; registration waits, handlers and views mocked.
function editorReadyGate(){let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};}
async function editorReadyFlush(){for(let i=0;i<60;i++)await Promise.resolve();}
function editorReadinessFixture(){
    const C=window.CList,events=[],errors=[],bodies={texteditor:'Source draft'};let refs=[{url:'source'}],token='token';
    C.config={flaskSiteUrl:'https://editor-fixture.invalid'};C.state={username:'alice',authEpoch:0};C.keys={ACCESS_TOKEN:'token'};C.accounts=[];C.startup=null;
    globalThis.currentEditor='texteditor';globalThis.currentEditorAccount=null;globalThis.currentLoadedPage={title:'Source page'};
    globalThis.pendingContent=null;globalThis.editorHandlers={};globalThis.EDITOR_TEST_VERSION='fixture';
    _editorMountQueue=Promise.resolve();_editorPickerGeneration=0;_editorDraftGeneration=0;_pendingEditorTarget=null;_editorContentLoad=null;
    globalThis.getSiteSpecificCookie=()=>token;
    globalThis.getReferences=()=>refs;globalThis.setReferences=value=>{refs=value;};
    globalThis.setLoadedPage=value=>{globalThis.currentLoadedPage=value;};
    globalThis.closeReferencesPanel=()=>events.push('close-references');
    globalThis.parseAccountValue=record=>JSON.parse(record.value);
    globalThis.isRegistered=()=>false;globalThis.ensureAccountsLoaded=async()=>C.accounts;
    C.ui={editorSwitch:{choices:(options,account=false)=>events.push({kind:'choices',options,account}),
        open:()=>events.push('open'),close:()=>events.push('close'),indicator:()=>events.push('indicator'),
        prepare:()=>{events.push('prepare');return ()=>events.push('undo');},
        error:error=>errors.push(error.message),transfer:(_source,_target,actions)=>events.push({kind:'transfer',actions})}};
    const handler=(key,extra={})=>{
        bodies[key]??='';
        return editorHandlers[key]={label:key,contentTypes:['text/plain'],getContent:()=>bodies[key],
            initialize:async()=>{events.push('initialize:'+key);globalThis.currentEditor=key;await loadPredefinedContent(key);},
            loadContent:async content=>{bodies[key]+=content.value;},setContent:async value=>{bodies[key]=value;},...extra};
    };
    handler('texteditor');
    return {C,events,errors,bodies,handler,refs:()=>refs,setToken:value=>{token=value;}};
}
const editorReadinessCases=[
    ['guest accountless editor choices wait for registration',async check=>{
        const f=editorReadinessFixture(),gate=editorReadyGate();f.C.startup={ensureGroups:()=>gate.promise};
        const run=playEditorSwitch();check(f.events.includes('open')&&!f.events.some(event=>event.kind==='choices'),'Open picker waits for registrations');
        f.handler('plain');gate.resolve(true);await run;
        check(f.events.some(event=>event.kind==='choices'&&!event.account&&event.options.some(option=>option.label==='plain')),'Late accountless editor remains discoverable');
    }],
    ['closed or session-expired picker cannot render late choices/errors',async check=>{
        for(const change of ['close','session','error']){
            const f=editorReadinessFixture(),gate=editorReadyGate();f.C.startup={ensureGroups:()=>gate.promise};const run=playEditorSwitch();
            if(change==='close')closeEditorSwitchOverlay();else f.setToken('new');
            if(change==='error')gate.reject(Error('old error'));else gate.resolve(true);await run;
            check(!f.events.some(event=>event.kind==='choices')&&f.errors.length===0,'Expired '+change+' cannot repaint');
        }
    }],
    ['mount waits before disturbing source and captures carried content',async check=>{
        const f=editorReadinessFixture(),gate=editorReadyGate(),content={type:'text/plain',value:'Captured'};f.C.startup={ensureGroups:()=>gate.promise};
        const run=switchToEditor('late',content);await editorReadyFlush();content.value='Changed';
        check(currentEditor==='texteditor'&&currentLoadedPage.title==='Source page'&&f.refs()[0].url==='source'&&!f.events.includes('prepare'),'Source untouched while waiting');
        f.bodies.texteditor='New source edits';f.handler('late');gate.resolve(true);check(await run===true,'Late registered handler mounts');
        check(f.bodies.late==='Captured'&&f.bodies.texteditor==='New source edits','Detached transfer and newer source body retained');
        check(!JSON.stringify(f.C.state).includes('Captured'),'Carried body remains outside state');
    }],
    ['newer queued choice prevents an older waiting mount',async check=>{
        const f=editorReadinessFixture(),gate=editorReadyGate();f.handler('old');f.handler('new');f.C.startup={ensureGroups:()=>gate.promise};
        const old=switchToEditor('old',{type:'text/plain',value:'Old'});await editorReadyFlush();
        const newer=switchToEditor('new',{type:'text/plain',value:'New'});gate.resolve(true);
        check(await old===false&&await newer===true,'Latest request wins');
        check(!f.events.includes('initialize:old')&&f.bodies.new==='New','Old handler/body never dispatched');
    }],
    ['session and registered-account changes expire code waits before mounting',async check=>{
        for(const change of ['token','epoch','account']){
            const f=editorReadinessFixture(),gate=editorReadyGate();f.handler('service',{requiresAccount:true});
            const account={key:'a',value:JSON.stringify({type:'Service',permissions:'e',id:'private-token'})};f.C.accounts=[account];f.C.startup={ensureGroups:()=>gate.promise};
            const run=switchToEditor('service',null,account);await editorReadyFlush();
            if(change==='token')f.setToken('new');if(change==='epoch')f.C.state.authEpoch++;if(change==='account')f.C.accounts=[];
            gate.resolve(true);check(await run===false&&!f.events.includes('prepare')&&f.errors.length===0,'Expired '+change+' cannot mount');
            check(f.C.state.editorSwitching.phase==='idle'&&currentEditor==='texteditor'&&f.refs()[0].url==='source','No pending state or source mutation after '+change);
        }
    }],
    ['initializeEditor retains mount-only semantics after readiness',async check=>{
        const f=editorReadinessFixture(),gate=editorReadyGate();f.C.startup={ensureGroups:()=>gate.promise};const run=initializeEditor('late');
        await editorReadyFlush();f.handler('late');gate.resolve(true);check(await run===true,'Mount-only initializes registered handler');
        check(currentLoadedPage.title==='Source page'&&f.refs()[0].url==='source'&&!f.events.includes('close-references'),'No switch/park-restore effects');
    }],
    ['current readiness failure keeps source and permits explicit retry',async check=>{
        const f=editorReadinessFixture();f.handler('late');f.C.startup={ensureGroups:async()=>{throw Error('editor tools offline');}};
        check(await switchToEditor('late')===false&&f.errors[0]==='editor tools offline','Current failure visible');
        check(currentEditor==='texteditor'&&f.bodies.texteditor==='Source draft'&&currentLoadedPage.title==='Source page','Draft/page retained');
        f.C.startup={ensureGroups:async()=>true};check(await switchToEditor('late')===true&&f.events.filter(event=>event==='initialize:late').length===1,'Explicit retry mounts once');
    }],
    ['new request during library loading prevents retired initialization',async check=>{
        const f=editorReadinessFixture(),gate=editorReadyGate();f.C.startup={ensureGroups:async()=>true};f.handler('slow',{loadDependencies:()=>gate.promise});f.handler('last');
        const slow=switchToEditor('slow');await editorReadyFlush();const last=switchToEditor('last');gate.resolve(true);
        check(await slow===false&&await last===true,'Queued mounts remain serialized');
        check(!f.events.includes('initialize:slow')&&f.events.includes('initialize:last'),'Retired library completion cannot initialize');
    }],
    ['direct mount checks session around registration and dependency waits',async check=>{
        for(const phase of ['registration','library']){
            const f=editorReadinessFixture(),gate=editorReadyGate();
            f.C.startup={ensureGroups:()=>phase==='registration'?gate.promise:Promise.resolve(true)};
            f.handler('direct',{loadDependencies:()=>phase==='library'?gate.promise:Promise.resolve()});
            const run=mountEditor('direct',null);await editorReadyFlush();f.setToken('new');gate.resolve(true);
            check(await run===false&&currentEditor==='texteditor'&&f.errors.length===0,'Direct '+phase+' wait rejects stale owner');
        }
    }],
    ['old account-picker choices cannot become ad-hoc mounts after removal',async check=>{
        const f=editorReadinessFixture();f.C.startup={ensureGroups:async()=>true};f.handler('service',{requiresAccount:true});
        f.C.accounts=[{key:'a',value:JSON.stringify({type:'Service',permissions:'e',title:'Account'})}];await playEditorSwitch();
        const choice=f.events.find(event=>event.kind==='choices'&&event.account).options[0];f.C.accounts=[];await choice.select();
        check(!f.events.includes('initialize:service'),'Removed account invalidates its existing picker choice');
    }],
    ['session changes while accounts load cannot populate picker choices',async check=>{
        const f=editorReadinessFixture(),gate=editorReadyGate();f.C.startup={ensureGroups:async()=>true};
        globalThis.isRegistered=()=>true;globalThis.ensureAccountsLoaded=()=>gate.promise;
        const run=playEditorSwitch();await editorReadyFlush();f.setToken('new');gate.resolve([]);await run;
        check(!f.events.some(event=>event.kind==='choices'&&event.account),'Late account choices suppressed');
    }]
];

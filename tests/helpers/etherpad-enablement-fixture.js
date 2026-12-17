async function etherpadEnableError(run) { try { await run(); } catch(error) { return error; } return null; }
const etherpadEntryHandler = editorHandlers.etherpad;
const etherpadEnablementCases = [
    ['account loading reuses shared selection and duplicate suppression', async check => {
        for (const types of [[], ['Etherpad'], ['Etherpad','Etherpad'], ['Etherpad','Bluesky']]) {
            const f=accountLoadingFixture('Etherpad',types); await f.start();
            check(f.loads().length===(types.includes('Etherpad')?1:0),'Configured account code only, once');
            check(f.C.accounts.length===types.length,'Account records preserved');
        }
    }],
    ['shared settings and direct API policy leave guest transport independent', async check => {
        const f=await serviceSettingsFixture(),guard=f.C.serviceAccess.capture('Etherpad');let calls=0;
        const deps={fetch:async()=>{calls++;return {ok:true,json:async()=>({code:0,data:{padIDs:[]}}),text:async()=>'<body>Guest</body>'};}};
        const target={instance:'https://pad.invalid/api/1',apiKey:'key',proxy:'https://relay.invalid',headers:{},webBase:'https://pad.invalid',pad:'one'};
        check(Array.from(f.root().querySelectorAll('button')).filter(node=>node.title==='Enable Etherpad'||node.title==='Disable Etherpad').length===1,'Exactly one shared Etherpad control');await f.click('Etherpad');
        check(f.saved().disabledTypes.includes('Etherpad')&&!guard.current(),'Encrypted setting expires old captures');
        for(const run of [()=>readEtherpadPads(target,deps),()=>requestEtherpadDocument(target,'createPad',{},deps)]) {
            const error=await etherpadEnableError(run);check(error?.code==='ServiceUseExpired'&&error.definite,'Definite pre-dispatch rejection');
            check(calls===0,'No account request');
        }
        check(await readEtherpadGuestDocument(target,deps)==='<body>Guest</body>','Explicit guest read still available');
        await f.click('Etherpad');check(f.writes.length===2&&!guard.current()&&f.C.serviceAccess.capture('Etherpad').current(),'Fresh use after re-enable');f.dispose();
    }],
    ['entry readiness retains original session and account policy', async check => {
        const f=await serviceSettingsFixture(),gate=foundationGate();let mounted=0,groups;
        const mount=mountEtherpadConnection;
        globalThis.mountEtherpadConnection=async()=>{mounted++;return true;};
        f.C.startup.ensureGroups=async ids=>{if(ids===null)return true;groups=ids;await gate.promise;return true;};
        const pending=etherpadEntryHandler.initialize({type:'Etherpad'});
        await f.click('Etherpad');await f.click('Etherpad');gate.resolve();
        check(await pending===false&&mounted===0,'Retired account intent cannot mount');
        check(groups[0]==='etherpad','Existing group loader used');
        check(await etherpadEntryHandler.initialize(null)===true&&mounted===1,'Explicit guest entry loads without account');
        const second=foundationGate();f.C.startup.ensureGroups=async()=>{await second.promise;return true;};
        const stale=etherpadEntryHandler.initialize(null);f.C.state.authEpoch++;second.resolve();
        check(await stale===false&&mounted===1,'Changed session prevents guest mount');
        globalThis.mountEtherpadConnection=mount;f.dispose();
    }],
    ['account editor choices follow shared policy and old choices stay expired', async check => {
        const f=await serviceSettingsFixture(),rows=[];let mounts=0;
        const account={key:'pad',value:JSON.stringify({type:'Etherpad',title:'My pad',permissions:'e'})};
        f.C.accounts=[account];globalThis.currentEditor='texteditor';globalThis.isRegistered=()=>false;
        f.C.ui.editorSwitch={canRefreshChoices:()=>true,choices:options=>rows.push(options),error:error=>{throw error;}};
        const original=_switchToEditorFromPicker;globalThis._switchToEditorFromPicker=async()=>{mounts++;};
        await _populateAccountEditors();const choice=rows.at(-1)[0];
        check(rows.at(-1).length===1,'Enabled Etherpad account offered');
        await f.click('Etherpad');
        check(rows.at(-1).length===0&&f.C.accounts.length===1,'Disabled editor hidden; account retained');
        await f.click('Etherpad');await choice.select();
        check(mounts===0&&rows.at(-1).length===1,'Old choice expired, fresh enabled choice offered');
        f.C.ui.editorSwitch.canRefreshChoices=()=>false;const count=rows.length;
        await f.click('Etherpad');check(rows.length===count,'Transfer or draft controls are not replaced');
        globalThis._switchToEditorFromPicker=original;f.dispose();
    }],
    ['shared links keep only the latest loading intent and report load failure', async check => {
        const f=await serviceSettingsFixture(),gates=[foundationGate(),foundationGate()];let index=0;const opened=[],errors=[];
        const original=openLoadedEtherpadShare;
        globalThis.currentEditor='texteditor';globalThis.openLoadedEtherpadShare=async link=>{opened.push(link);return true;};
        globalThis.showErrorModal=message=>errors.push(message);
        f.C.startup.ensureGroups=async()=>{const gate=gates[index++];await gate.promise;return true;};
        const first=showPadShare('https://guest.invalid/p/First'),second=showPadShare('https://guest.invalid/p/Second');
        gates[1].resolve();check(await second,'Latest guest link opens');gates[0].resolve();
        check(await first===false&&opened.join(',')==='https://guest.invalid/p/Second','Older loading intent cannot replace it');
        f.C.startup.ensureGroups=async()=>{throw Error('Delivery failed');};
        check(await showPadShare('https://guest.invalid/p/Third')===false&&errors[0]==='Delivery failed','Visible load failure without automatic retry');
        globalThis.openLoadedEtherpadShare=original;f.dispose();
    }],
    ['real connection expiry cannot revive after disable and re-enable', async check => {
        const f=await serviceSettingsFixture(),gate=foundationGate();let pads=0;
        const originalView=createEtherpadConnectionView, originalBind=bindEtherpadDocuments,originalDocumentView=createEtherpadDocumentView;
        globalThis.createEtherpadDocumentView=()=>({});
        globalThis.createEtherpadConnectionView=()=>({current:()=>true,loading(){},pads(){pads++;},noAccount(){},bind(){},dispose(){},error(){},guest(){},reveal(){}});
        globalThis.bindEtherpadDocuments=owner=>{owner.documents={dispose(){},invalidate(){}};};
        f.C.ui.view={writePaneContent:document.body};globalThis.kvstoreAuthHeader=()=>({});
        globalThis.fetch=async()=>gate.promise;
        const pending=mountEtherpadConnection({type:'Etherpad',instance:'https://pad.invalid/api/1',id:'key'});
        const owner=_etherpadConnection;
        await f.click('Etherpad');gate.resolve({ok:true,json:async()=>({code:0,data:{padIDs:['One']}})});
        check(await pending===false&&pads===0,'Expired list never paints');
        await f.click('Etherpad');check(!owner.controller.active(),'Re-enable cannot revive original connection');
        await f.click('Etherpad');check(await mountEtherpadConnection(null),'Fresh guest mount works while account use disabled');
        check(_etherpadConnection.controller.guest('https://guest.invalid','One'),'Guest pad selection works');
        check(currentEtherpadAccount===null&&currentEtherpadGuestBase==='https://guest.invalid','Guest has independent target');
        _etherpadConnection.controller.dispose();_etherpadConnection=null;
        globalThis.createEtherpadConnectionView=originalView;globalThis.bindEtherpadDocuments=originalBind;globalThis.createEtherpadDocumentView=originalDocumentView;f.dispose();
    }],
    ['accepted creation stops later welcome writes while retaining receipt', async check => {
        const f=await serviceSettingsFixture(),guard=f.C.serviceAccess.capture('Etherpad');let receipt=false;const methods=[];
        const error=await etherpadEnableError(()=>prepareEtherpadDocument({pad:'One',username:'Alice',create:true},{
            assert:guard.assert,creating(){},created:result=>{receipt=result.created;},
            api:async method=>{methods.push(method);if(method==='createPad'){await f.click('Etherpad');return {created:true};}return {authorID:'author'};},
        }));
        check(receipt&&error?.code==='ServiceUseExpired','Creation receipt retained before owner check');
        check(methods.join(',')==='createAuthorIfNotExistsFor,createPad','No welcome seed or repeat Create');f.dispose();
    }],
    ['accepted account write is retained without replay after disablement', async check => {
        const f=await serviceSettingsFixture(),gate=foundationGate();let calls=0;
        const target={instance:'https://pad.invalid/api/1',apiKey:'key',proxy:'https://relay.invalid',headers:{}};
        const pending=requestEtherpadDocument(target,'createPad',{padID:'one'},{fetch:async()=>{calls++;return gate.promise;}});
        await f.click('Etherpad');gate.resolve({ok:true,json:async()=>({code:0})});
        check((await pending).created&&calls===1,'Accepted creation retained once');f.dispose();
    }],
];

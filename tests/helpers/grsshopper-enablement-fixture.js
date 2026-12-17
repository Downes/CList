async function grsshopperEnableError(run){try{await run();}catch(error){return error;}return null;}
const grsshopperEnablementCases=[
    ['configured account loading uses shared omission and duplicate suppression',async check=>{
        for(const types of [[],['gRSShopper'],['gRSShopper','gRSShopper'],['gRSShopper','Bluesky']]){
            const f=accountLoadingFixture('gRSShopper',types);await f.start();
            check(f.loads().length===(types.includes('gRSShopper')?1:0),'Load configured service once');
            check(f.C.accounts.length===types.length,'Retain account records');
        }
    }],
    ['shared switch filters accounts and expires original guards',async check=>{
        const f=await serviceSettingsFixture(),guard=f.C.serviceAccess.capture('gRSShopper');
        f.C.accounts.push({key:'site',value:JSON.stringify({type:'gRSShopper',title:'Site',permissions:'w'})});
        check(Array.from(f.root().querySelectorAll('button')).filter(node=>node.title==='Enable gRSShopper'||node.title==='Disable gRSShopper').length===1,'One shared switch');
        await f.click('gRSShopper');
        check(f.saved().disabledTypes.includes('gRSShopper')&&!guard.current(),'Encrypted policy and original capture');
        check(availableServiceAccounts(f.C.accounts).length===1&&f.C.accounts.length===2,'Action filter retains management records');
        check(writableAnnotationEditorAccounts(f.C.accounts,parseAccountValue).length===0,'Annotation Send filters disabled account');
        await f.click('gRSShopper');check(!guard.current()&&f.C.serviceAccess.capture('gRSShopper').current(),'Re-enable requires new capture');f.dispose();
    }],
    ['direct publishing and upload reject before transport when disabled',async check=>{
        const f=await serviceSettingsFixture();await f.click('gRSShopper');let calls=0;
        globalThis.fetch=async()=>{calls++;throw Error('Unexpected transport');};
        const account={type:'gRSShopper',instance:'https://site.invalid',apiToken:'secret'};
        for(const run of [()=>window.grsshopperSavePost(account,{title:'Title'}),()=>window.CList.uploaders.gRSShopper.uploadFromUrl(account,'https://image.invalid'),()=>window.CList.uploaders.gRSShopper.uploadForPost(account,{postId:'1',sourceUrl:'https://image.invalid'}),()=>editorHandlers['grsshopper-post'].initialize()]){
            const error=await grsshopperEnableError(run);check(error?.code==='ServiceUseExpired'&&error.definite,'Definite policy rejection');
        }
        check(calls===0,'No transport or file read');f.dispose();
    }],
    ['file preparation cannot resume after disable and re-enable',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();let calls=0;
        const original=_grsshopperFileToBase64;globalThis._grsshopperFileToBase64=()=>gate.promise;
        globalThis.fetch=async()=>{calls++;throw Error('Unexpected write');};
        const pending=grsshopperEnableError(()=>window.CList.uploaders.gRSShopper.uploadForPost({instance:'https://site.invalid',apiToken:'secret'},{postId:'1',file:{name:'image.png'}}));
        await f.click('gRSShopper');await f.click('gRSShopper');gate.resolve('base64');
        const error=await pending;check(error?.code==='ServiceUseExpired'&&error.outcome!=='uncertain','File wait expires definitely before write');
        check(calls===0,'No upload after file read');globalThis._grsshopperFileToBase64=original;f.dispose();
    }],
    ['caller-owned publication guard cannot revive',async check=>{
        const f=await serviceSettingsFixture(),guard=f.C.serviceAccess.capture('gRSShopper');let calls=0;
        await f.click('gRSShopper');await f.click('gRSShopper');globalThis.fetch=async()=>{calls++;};
        const error=await grsshopperEnableError(()=>window.grsshopperSavePost({instance:'https://site.invalid',apiToken:'secret'},{title:'Title'},{assertCurrent:guard.assert}));
        check(error?.code==='ServiceUseExpired'&&calls===0,'Original caller guard enforced');f.dispose();
    }],
    ['accepted post and upload results survive disablement without replay',async check=>{
        for(const upload of [false,true]){
            const f=await serviceSettingsFixture(),gate=foundationGate();let calls=0;globalThis.fetch=async()=>{calls++;return gate.promise;};
            const account={instance:'https://site.invalid',apiToken:'secret'};
            const pending=upload?window.CList.uploaders.gRSShopper.uploadFromUrl(account,'https://image.invalid'):window.grsshopperSavePost(account,{title:'Title'});
            await f.click('gRSShopper');gate.resolve({ok:true,json:async()=>({status:'OK',post_id:42,file_id:12,url:'https://site.invalid/accepted'})});
            check((await pending).url==='https://site.invalid/accepted'&&calls===1,'Accepted result returned once');f.dispose();
        }
    }],
    ['convergent annotations retain accepted target and stop later targets',async check=>{
        const f=await serviceSettingsFixture();let calls=0;
        globalThis.fetch=async()=>{calls++;await f.click('gRSShopper');await f.click('gRSShopper');return {ok:true,json:async()=>({status:'OK',post_id:42,url:'https://site.invalid/42'})};};
        const result=await runAnnotationOperation({type:'gRSShopper',instance:'https://site.invalid',apiToken:'secret'},
            {body:'Note',targets:[{url:'https://target.invalid/1'},{url:'https://target.invalid/2'}],tags:[]},captureAnnotationSession());
        check(result.created===1&&result.failed===1&&calls===1,'Accepted first target, expired second target');
        check(result.results[0].annotationUrl==='https://site.invalid/42','Accepted publication receipt retained');f.dispose();
    }],
    ['shared upload controls expire before transport and suppress stale completion',async check=>{
        const f=await serviceSettingsFixture();let controls,accepted=0,calls=0;
        f.C.ui.editorPanes={renderUpload:(_pane,_candidates,actions)=>{controls=actions;return{setStatus(){},setUrl(){}};}};
        globalThis.showErrorModal=()=>{};
        renderUploadPane({}, {type:'gRSShopper',instance:'https://site.invalid',apiToken:'secret'},[],()=>accepted++);
        await f.click('gRSShopper');await f.click('gRSShopper');globalThis.fetch=async()=>{calls++;};
        await controls.onSubmit('https://image.invalid');check(calls===0&&accepted===0,'Retired upload controls cannot resume');
        const gate=foundationGate();globalThis.fetch=async()=>{calls++;return gate.promise;};
        renderUploadPane({}, {type:'gRSShopper',instance:'https://site.invalid',apiToken:'secret'},[],()=>accepted++);
        const pending=controls.onSubmit('https://image.invalid');await f.click('gRSShopper');gate.resolve({ok:true,json:async()=>({status:'OK',file_id:12,url:'https://site.invalid/image'})});
        await pending;check(calls===1&&accepted===0,'Accepted write does not update expired upload UI');f.dispose();
    }],
];

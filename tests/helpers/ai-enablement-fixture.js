async function aiEnableError(run){try{await run();}catch(error){return error;}return null;}
async function aiEnabledFixture(){
    const f=await serviceSettingsFixture();_chatGptTemplateRequests=null;
    const ensure=f.C.startup.ensureGroups;
    f.C.startup.ensureGroups=(ids,current=()=>true)=>ids?.includes('ai-assistant')?Promise.resolve(current()):ensure(ids,current);
    f.C.accounts.push({key:'ai',value:JSON.stringify({type:'AI',title:'AI',permissions:'gzt',instance:'https://ai.invalid/chat',id:'secret'})});
    globalThis.ensureAccountsLoaded=async()=>f.C.accounts;globalThis.readerSession=()=> 'reader';
    globalThis.captureEditorReadiness=()=>{const epoch=f.C.state.authEpoch;return()=>epoch===f.C.state.authEpoch;};
    return {...f,account:{apiUrl:'https://ai.invalid/chat',apiKey:'secret'}};
}
function aiTemplateResponse(reason='stop'){return{ok:true,json:async()=>({choices:[{message:{content:'Template'},finish_reason:reason}]})};}
const aiEnablementCases=[
    ['configured code uses shared selection and duplicate suppression',async check=>{
        for(const types of [[],['AI'],['AI','AI'],['AI','Bluesky']]){
            const f=accountLoadingFixture('AI',types);await f.start();
            check(f.loads().length===(types.includes('AI')?1:0),'Configured code loads once');
            check(f.C.accounts.length===types.length,'Retain management records');
        }
    }],
    ['shared switch filters permission lookup and requires fresh use',async check=>{
        const f=await aiEnabledFixture(),guard=f.C.serviceAccess.capture('AI');
        check(Array.from(f.root().querySelectorAll('button')).filter(node=>node.title==='Enable AI'||node.title==='Disable AI').length===1,'One AI switch');
        await f.click('AI');check(f.saved().disabledTypes.includes('AI')&&!guard.current(),'Encrypted disable and original lifetime');
        check(!findAccountByPermission('g')&&!findAccountByPermission('z')&&!findAccountByPermission('t')&&f.C.accounts.length===2,'Disabled permission choices hidden, records retained');
        await f.click('AI');check(!!findAccountByPermission('g')&&!guard.current(),'Fresh enabled permission lookup');f.dispose();
    }],
    ['disabled template summary and translation requests do not send content',async check=>{
        const f=await aiEnabledFixture();await f.click('AI');let calls=0;const deps={fetch:async()=>{calls++;},assertCurrent(){}};
        for(const run of [()=>requestChatGptTemplate('Report','text',f.account,deps),()=>generateNewTemplateFromChatGPT('Report','text'),()=>generateTemplateContent(),()=>requestSummary('Private text','post',f.account,deps),()=>requestTranslationStep('Private text',null,'secret',deps),()=>runTranslationWorkflow('Private text','secret',deps)]){
            const error=await aiEnableError(run);check(error?.code==='ServiceUseExpired'&&error.definite,'Definite pre-dispatch rejection');
        }
        check(calls===0,'No content transmitted');f.dispose();
    }],
    ['on-demand template loading preserves source and service lifetime',async check=>{
        const f=await aiEnabledFixture(),gate=foundationGate();let groups,calls=0;
        f.C.startup.ensureGroups=async ids=>{if(ids===null)return true;groups=ids;await gate.promise;return true;};
        globalThis.fetch=async()=>{calls++;return aiTemplateResponse();};
        const pending=aiEnableError(()=>generateNewTemplateFromChatGPT('Report','text'));
        await f.click('AI');await f.click('AI');gate.resolve();
        check((await pending)?.code==='ServiceUseExpired'&&calls===0&&groups[0]==='ai-assistant','Expired intent cannot resume after loading');
        check(await generateNewTemplateFromChatGPT('Report','text')==='Template'&&calls===1,'Fresh request uses shared loader');f.dispose();
    }],
    ['template continuation stops after disable and re-enable',async check=>{
        const f=await aiEnabledFixture();let calls=0;
        const error=await aiEnableError(()=>requestChatGptTemplate('Report','text',f.account,{assertCurrent(){},fetch:async()=>{calls++;await f.click('AI');await f.click('AI');return aiTemplateResponse('length');}}));
        check(error?.code==='ServiceUseExpired'&&calls===1,'No continuation or replay');f.dispose();
    }],
    ['summary completion cannot return expired service data',async check=>{
        const f=await aiEnabledFixture(),gate=foundationGate();let calls=0;
        const pending=aiEnableError(()=>requestSummary('Private text','post',f.account,{fetch:async()=>{calls++;return gate.promise;}}));
        await f.click('AI');await f.click('AI');gate.resolve(aiTemplateResponse());
        check((await pending)?.code==='ServiceUseExpired'&&calls===1,'Expired summary rejected');f.dispose();
    }],
    ['translation detection cannot start a later translation after disablement',async check=>{
        const f=await aiEnabledFixture();let calls=0;
        const error=await aiEnableError(()=>runTranslationWorkflow('Private text','secret',{assertCurrent(){},fetch:async()=>{calls++;await f.click('AI');await f.click('AI');return {ok:true,json:async()=>({data:{detections:[[{language:'fr'}]]}})};}}));
        check(error?.code==='ServiceUseExpired'&&calls===1,'No second translation step');f.dispose();
    }],
    ['translation controller retains newer form after service expiry',async check=>{
        const f=await aiEnabledFixture(),gate=foundationGate();let shown=0;
        const controller=createTranslationController({read:()=> 'false',write(){},key:()=> 'secret',source:()=> 'source',captureUse:()=>f.C.serviceAccess.capture('AI'),
            run:()=>gate.promise,state(){}},{enabled(){},error(){},form:()=>({text:'Text',output:{},current:()=>true,show:()=>shown++})});
        const pending=controller.handle();await foundationFlush();await f.click('AI');await f.click('AI');gate.resolve('Translated');
        check(await pending===false&&shown===0,'Retired translation form not updated');f.dispose();
    }],
    ['permission selection remains open to explicitly configured non-AI account types',async check=>{
        const f=await aiEnabledFixture();f.C.accounts=[{key:'other',value:JSON.stringify({type:'Proxyp',permissions:'gzt',instance:'https://other.invalid',id:'other-key'})}];
        check(requireAccountWithPermission('g','Missing').apiUrl==='https://other.invalid','Existing permission-based selection preserved');
        let calls=0;globalThis.fetch=async url=>{calls++;check(url==='https://other.invalid','Captured alternative destination');return aiTemplateResponse();};
        check(await generateNewTemplateFromChatGPT('Report','text')==='Template'&&calls===1,'Explicit non-AI template path loads on demand');f.dispose();
    }],
];

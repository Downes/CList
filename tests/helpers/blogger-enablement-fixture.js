const bloggerImplementation={flow:window.CList.accountFlows.Blogger,publisher:window.CList.publishers.Blogger};
function bloggerEnabledFixture() {
    window.CList.accountFlows.Blogger=bloggerImplementation.flow;window.CList.publishers.Blogger=bloggerImplementation.publisher;
    window.CList.startup=null;
    const f=bloggerSetupFixture(),clients=[],posts=[],behavior={};let libraries=0,popups=0;
    window.ensureGoogleIdentity=async()=>{libraries++;if(behavior.library)await behavior.library();};
    globalThis.derivePlainTitle=value=>value;
    globalThis.google={accounts:{oauth2:{initTokenClient(config){clients.push(config);return {requestAccessToken(){popups++;if(!behavior.waitToken)config.callback({access_token:'transient-token'});}};}}}};
    globalThis.fetch=async(url,options)=>{posts.push({url,options});if(behavior.post)return behavior.post();return {ok:true,json:async()=>({url:'https://blog.invalid/post'})};};
    return {...f,clients,posts,behavior,libraries:()=>libraries,popups:()=>popups,
        publish:options=>publishBloggerPost('123','client','Title','<p>Body</p>',options)};
}
async function bloggerEnableError(operation) {try{await operation();return null;}catch(error){return error;}}
const bloggerEnablementCases=[
    ['shared startup selects configured Blogger accounts and loads each group once',async check=>{
        for(const types of [[],['Discord'],['Blogger'],['Blogger','Blogger'],['Blogger','Bluesky']]){
            const f=accountLoadingFixture('Blogger',types);await f.start();
            check(f.loads().length===(types.includes('Blogger')?1:0),'Configured Blogger selection');
            await f.startup.ensureGroups();check(f.loads().length===(types.includes('Blogger')?1:0),'Load-once default readiness');
        }
        const guest=accountLoadingFixture('Blogger',[],true);await guest.start();check(guest.loads().length===0,'Guest omits Blogger');
    }],
    ['first-account selection uses shared readiness and custom flow without Google authorization',async check=>{
        const f=accountLoadingFixture('Blogger');await f.start();const opened=[];
        globalThis.getEncKey=async()=> 'key';globalThis.showErrorModal=error=>{throw Error(error);};globalThis.showServiceError=()=>{};
        globalThis.populateReadAccountList=()=>{};globalThis.populatePostOptions=()=>{};globalThis.updateUIVisibility=()=>{};
        globalThis.showModal=(content,options)=>{const modal=document.createElement('div');modal.id='generic-modal';modal.appendChild(content);document.body.appendChild(modal);};globalThis.showStackedModal=globalThis.showModal;
        const root=kvstoreAccountsPanel();document.body.appendChild(root);await foundationFlush();await root.querySelector('#add-account-btn').onclick();
        const button=Array.from(root.querySelectorAll('.account-button')).find(node=>node.textContent.endsWith('Blogger'));
        check(!!button&&f.loads().length===0,'Unloaded setup remains discoverable');
        f.behavior.script=async url=>{if(url==='blogger.js')f.C.accountFlows.Blogger=context=>({open(){opened.push(context);}});};
        await button.onclick();check(opened.length===1&&f.loads().length===1,'Shared dispatcher loads before custom setup');root.remove();
    }],
    ['Blogger switch uses shared encrypted preferences and preserves manageable accounts',async check=>{
        const f=await serviceSettingsFixture();f.records.set('blog','test:'+JSON.stringify({type:'Blogger',permissions:'w',id:'client'}));
        f.C.accounts=await loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key'});
        const old=f.C.serviceAccess.capture('Blogger');check(!!f.button('Blogger'),'Shared settings expose Blogger');
        await f.click('Blogger');check(f.saved().disabledTypes.includes('Blogger')&&!old.current(),'Core flag and guard disabled');
        check(f.C.accounts.length===2&&availableServiceAccounts(f.C.accounts).every(row=>JSON.parse(row.value).type!=='Blogger'),'Account retained; action choices filtered');
        await f.click('Blogger');check(f.C.serviceAccess.capture('Blogger').current()&&!old.current(),'Fresh operation after core re-enable');f.dispose();
    }],
    ['disabled direct entry points cannot load Google, open popups or post',async check=>{
        const f=bloggerEnabledFixture();f.enable(false);
        for(const run of [()=>requestBloggerAccessToken('client'),()=>f.publish(),()=>bloggerImplementation.publisher.publish({instance:'123',id:'client'},'Title','Body')])
            check((await bloggerEnableError(run))?.code==='ServiceUseExpired','Definite pre-dispatch failure');
        check(f.libraries()===0&&f.popups()===0&&f.posts.length===0,'No Google or publishing effects');f.dispose();
    }],
    ['disable/re-enable during the Google library wait cannot open an old popup',async check=>{
        const f=bloggerEnabledFixture(),gate=bloggerSetupGate();f.behavior.library=()=>gate.promise;
        const pending=bloggerEnableError(()=>f.publish());await oauthAccountFlush();f.enable(false);f.enable(true);gate.resolve();
        check((await pending)?.code==='ServiceUseExpired','Original library owner expires');
        check(f.popups()===0&&f.posts.length===0,'No popup or POST after old library wait');f.dispose();
    }],
    ['old Google token callbacks reject safely without publishing or storing tokens',async check=>{
        for(const callback of ['callback','error_callback']){
            const f=bloggerEnabledFixture();f.behavior.waitToken=true;const pending=bloggerEnableError(()=>f.publish());await oauthAccountFlush();
            check(f.popups()===1,'Original popup requested');f.enable(false);f.enable(true);
            f.clients[0][callback](callback==='callback'?{access_token:'private-returned-token'}:{type:'popup_closed'});
            check((await pending)?.code==='ServiceUseExpired'&&f.posts.length===0,'Expired callback settles without POST');
            check(!JSON.stringify(window.CList.state).includes('private-returned-token')&&f.account.writes.length===0,'Token never persisted or placed in state');f.dispose();
        }
    }],
    ['accepted Blogger POST keeps its receipt after later disablement',async check=>{
        const f=bloggerEnabledFixture(),gate=bloggerSetupGate();f.behavior.post=()=>gate.promise;
        const pending=f.publish();await oauthAccountFlush();check(f.posts.length===1,'POST dispatched once');
        f.enable(false);gate.resolve({ok:true,json:async()=>({url:'https://blog.invalid/accepted'})});
        check(await pending==='https://blog.invalid/accepted'&&f.posts.length===1,'Accepted URL retained without replay');f.dispose();
    }],
    ['generic setup guard rejects old preparation and a new setup lifetime works',async check=>{
        const f=bloggerEnabledFixture(),gate=bloggerSetupGate();f.account.behavior.key=()=>gate.promise;
        const pending=f.save();await oauthAccountFlush();f.enable(false);f.enable(true);gate.resolve('key');await pending;
        check(f.account.writes.length===0,'Old setup preparation cannot save');
        f.account.behavior.key=null;f.panel.open();f.input('blog-id','123456');f.input('client-id','client');await f.save();
        check(f.account.writes.length===1&&f.popups()===0,'Fresh shared setup saves configuration without authorization');f.dispose();
    }],
    ['captured publishing dependencies stay expired while a fresh post succeeds',async check=>{
        const f=bloggerEnabledFixture(),guard=window.CList.serviceAccess.capture('Blogger');f.enable(false);f.enable(true);
        const error=await bloggerEnableError(()=>bloggerImplementation.publisher.publish({instance:'123',id:'client'},'Title','Body',[],{assertCurrent:guard.assert}));
        check(error?.code==='ServiceUseExpired'&&f.popups()===0,'Workflow guard spans the Google flow');
        check(await f.publish()==='https://blog.invalid/post'&&f.posts.length===1,'Fresh enabled publication succeeds');f.dispose();
    }],
    ['a queued setup click cannot recapture a newly enabled service lifetime',async check=>{
        const f=bloggerEnabledFixture(),pending=f.save();f.enable(false);f.enable(true);await pending;
        check(f.account.writes.length===0,'Queued old setup action expires before capturing new save dependencies');f.dispose();
    }],
];

// Real setting controller/view, policy cache, storage workflows and startup.
// All KV/crypto/session/script effects are mocked; never calls a live service.
async function serviceSettingsFixture({local=false,disabledTypes=[]}={}) {
    const f=foundationFixture({local}), writes=[], reads=[], choices=[], behavior={};
    _servicePreferencesController=null;
    f.C.isLocalMode=()=>local;
    f.records.set('original','test:'+JSON.stringify({type:'Mastodon',title:'Original',permissions:'rw'}));
    f.records.set(f.C.keys.SERVICE_TYPE_PREFERENCES,'test:'+JSON.stringify({clistServiceTypePreferences:1,disabledTypes,future:{keep:true}}));
    const kv=f.C.storage.kv;
    kv.get=async function(key){if(this!==kv)throw Error('Lost KV binding');reads.push(key);if(behavior.get)await behavior.get();return f.records.has(key)?{key,value:f.records.get(key)}:null;};
    const write=async(kind,key,value)=>{writes.push({kind,key,value});if(behavior.write)await behavior.write(key,value);f.records.set(key,value);};
    kv.add=async function(key,value){if(this!==kv)throw Error('Lost KV binding');return write('add',key,value);};
    kv.update=async function(key,value){if(this!==kv)throw Error('Lost KV binding');return write('update',key,value);};
    globalThis.getEncKey=async()=>{if(behavior.key)await behavior.key();return 'mock-key';};
    globalThis.encryptWithKey=async(_key,text)=>{if(behavior.encrypt)await behavior.encrypt();return 'test:'+text;};
    globalThis.populateReadAccountList=accounts=>{choices.push(['read',accounts]);if(behavior.refresh)throw Error('Choice refresh failed');};
    globalThis.populatePostOptions=accounts=>choices.push(['post',accounts]);
    await f.start();
    function panel(){
        const root=document.createElement('div');document.body.appendChild(root);
        root.appendChild(createServicePreferencesPanel(()=>root.isConnected));return root;
    }
    let root=panel();await foundationFlush();
    const button=label=>Array.from(root.querySelectorAll('button')).find(node=>node.title==='Enable '+label||node.title==='Disable '+label||node.title===label+': Unavailable'||node.textContent.startsWith(label));
    return {...f,writes,reads,choices,behavior,button,
        root:()=>root,text:()=>root.textContent,
        click:label=>button(label)?.onclick(),
        async rebuild(){root.remove();root=panel();await foundationFlush();return root;},
        saved:()=>JSON.parse(f.records.get(f.C.keys.SERVICE_TYPE_PREFERENCES).slice(5)),
        dispose(){root.remove();},
    };
}
const serviceSettingsCases=[
    ['initial controls render restored flags without writes in either store mode',async check=>{
        for(const local of [false,true]){
            const f=await serviceSettingsFixture({local,disabledTypes:['Bluesky']});
            check(f.button('Mastodon').getAttribute('aria-pressed')==='true'&&f.button('Bluesky').getAttribute('aria-pressed')==='false','Restored flags');
            check(f.writes.length===0&&!f.button('Mastodon').disabled,'No initialization write');
            check(f.button('Mastodon').className==='btn-small account-button','Shared text button pattern');f.dispose();
        }
    }],
    ['disable saves one encrypted flag, adopts policy and preserves account data',async check=>{
        const f=await serviceSettingsFixture(),account=JSON.stringify(f.C.accounts),old=f.C.serviceAccess.capture('Mastodon');
        await f.click('Mastodon');
        check(f.writes.length===1&&f.writes[0].kind==='update','One accepted update');
        check(f.saved().disabledTypes.includes('Mastodon')&&f.saved().future.keep,'Unknown stored extensions retained');
        check(!old.current()&&!f.C.serviceAccess.capture('Mastodon').current(),'Runtime authorization disabled');
        check(JSON.stringify(f.C.accounts)===account,'All accounts retained');
        check(availableServiceAccounts(f.C.accounts).length===0,'Action choices omit disabled account');
        check(f.button('Mastodon').getAttribute('aria-pressed')==='false'&&f.choices.length===2,'View and existing choice controllers refreshed');
        check(!JSON.stringify(f.C.state.servicePreferences).includes('test:')&&!JSON.stringify(f.C.state.servicePreferences).includes('mock-key'),'Presentation state excludes ciphertext and key');f.dispose();
    }],
    ['missing metadata uses add-if-absent and never stores an account record',async check=>{
        const f=await serviceSettingsFixture();f.records.delete(f.C.keys.SERVICE_TYPE_PREFERENCES);
        await f.click('Bluesky');check(f.writes.length===1&&f.writes[0].kind==='add','Missing metadata added');
        check(f.C.accounts.length===1&&f.saved().clistServiceTypePreferences===1,'System preference stays separate from accounts');f.dispose();
    }],
    ['enabling prepares configured code first and failures do not change saved policy',async check=>{
        const f=await serviceSettingsFixture({disabledTypes:['Mastodon']});let attempts=0;
        f.C.startup.ensureAccountTypes=async types=>{attempts++;check(types[0]==='Mastodon','Captured type only');throw Error('Code download failed');};
        await f.click('Mastodon');
        check(attempts===1&&f.writes.length===0&&f.saved().disabledTypes.includes('Mastodon'),'No saved enable on load failure');
        check(f.text().includes('Code download failed')&&f.button('Read services'),'Explicit read recovery offered');
        f.C.startup.ensureAccountTypes=async()=>true;await f.click('Read services');await f.click('Mastodon');
        check(f.writes.length===1&&!f.saved().disabledTypes.includes('Mastodon'),'Fresh explicit enable succeeds');f.dispose();
    }],
    ['pending lock survives rebuild and expires retired pre-write controls',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate();f.behavior.encrypt=()=>gate.promise;
        const old=f.button('Mastodon'),pending=f.click('Mastodon');await foundationFlush();
        check(f.click('Bluesky')===false,'Busy replacement controls cannot submit another operation');
        await f.rebuild();check(f.button('Mastodon').disabled,'Rebuilt panel inherits pending lock');
        check(old.onclick()===false,'Retired controls are inert');gate.resolve();await pending;
        check(f.writes.length===0&&!f.button('Mastodon').disabled,'Retired preparation cannot write; fresh controls released');f.dispose();
    }],
    ['accepted completion applies after navigation and re-enable never revives old guards',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate(),old=f.C.serviceAccess.capture('Mastodon');
        f.behavior.write=()=>gate.promise;const pending=f.click('Mastodon');await foundationFlush();
        check(f.writes.length===1,'Write dispatched once');await f.rebuild();gate.resolve();await pending;
        check(f.button('Mastodon').getAttribute('aria-pressed')==='false'&&!old.current(),'Original scope adopts accepted policy into replacement view');
        f.behavior.write=null;await f.click('Mastodon');
        check(!old.current()&&f.C.serviceAccess.capture('Mastodon').current(),'Only a new operation is authorized after re-enable');f.dispose();
    }],
    ['accepted save refresh recovery never repeats the write',async check=>{
        const f=await serviceSettingsFixture();f.behavior.refresh=true;await f.click('Mastodon');
        check(f.writes.length===1&&f.button('Retry choices')&&f.button('Bluesky').disabled,'Accepted save remains locked for refresh recovery');
        await f.rebuild();f.behavior.refresh=false;await f.click('Retry choices');
        check(f.writes.length===1&&!f.button('Bluesky').disabled&&f.text().includes('saved'),'Readiness/choice retry only');f.dispose();
    }],
    ['uncertain accepted write uses exact read-only verification, including after rebuild',async check=>{
        const f=await serviceSettingsFixture();f.behavior.write=async(key,value)=>{f.records.set(key,value);throw Error('Connection lost');};
        await f.click('Mastodon');
        check(f.button('Check saved change')&&f.button('Bluesky').disabled,'Uncertainty locks further changes');
        check(serviceTypePreferenceSnapshot().phase==='failed'&&!f.C.serviceAccess.capture('Bluesky').current(),'Unknown saved policy fails closed');
        await f.rebuild();await f.click('Check saved change');
        check(f.writes.length===1&&f.button('Mastodon').getAttribute('aria-pressed')==='false','Read-only verification adopts accepted record');
        check(!f.button('Bluesky').disabled,'Confirmed receipt releases lock');f.dispose();
    }],
    ['ciphertext mismatch never becomes permission to repeat an uncertain write',async check=>{
        const f=await serviceSettingsFixture();f.behavior.write=async()=>{throw Error('Uncertain transport');};await f.click('Mastodon');
        await f.click('Check saved change');check(f.writes.length===1&&f.button('Bluesky').disabled,'Unconfirmed mismatch stays locked');
        check(f.text().includes('still unconfirmed'),'Mismatch explained without claiming rejection');
        await loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key'});
        check(serviceTypePreferenceSnapshot().phase==='failed','Ordinary account refresh cannot clear uncertainty');f.dispose();
    }],
    ['old account-read completions cannot overwrite accepted policy',async check=>{
        const f=await serviceSettingsFixture(),gate=foundationGate(),rows=[...f.records].map(([key,value])=>({key,value}));
        f.behavior.list=()=>gate.promise;
        const read=loadAccountRecords({storeUrl:f.C.config.flaskSiteUrl,token:'token-a',encKey:'key'});
        await f.click('Mastodon');gate.resolve(rows);await read;
        check(serviceTypeDisabledTypes().includes('Mastodon'),'Accepted mutation invalidates old cache reads');f.dispose();
    }],
    ['store/session changes during key loading cannot retarget preference writes',async check=>{
        for(const change of ['store','token']){
            const f=await serviceSettingsFixture(),gate=foundationGate();f.behavior.key=()=>gate.promise;
            const pending=f.click('Mastodon');await foundationFlush();
            if(change==='store')f.C.config.flaskSiteUrl='https://other.invalid';else f.cookies.set('token','other-token');
            gate.resolve();await pending;
            check(f.writes.length===0&&serviceTypePreferenceSnapshot().phase==='unknown','Changed '+change+' rejects original write and policy');f.dispose();
        }
    }],
    ['unreadable preferences have explicit read recovery and are never reset',async check=>{
        const f=await serviceSettingsFixture();f.records.set(f.C.keys.SERVICE_TYPE_PREFERENCES,'test:{broken');
        publishServicePreferencePolicy(null,()=>true,'Unreadable preferences');await f.rebuild();await f.click('Read services');
        check(f.writes.length===0&&f.button('Mastodon').disabled&&f.text().includes('unreadable'),'Invalid policy is not repaired or enabled');
        f.records.delete(f.C.keys.SERVICE_TYPE_PREFERENCES);await f.click('Read services');
        check(f.writes.length===0&&!f.button('Mastodon').disabled,'Missing record defaults only after successful read');f.dispose();
    }],
    ['failed explicit read invalidates an earlier ready runtime policy',async check=>{
        const f=await serviceSettingsFixture({disabledTypes:['Mastodon']});
        f.C.startup.ensureAccountTypes=async()=>{throw Error('Code unavailable');};await f.click('Mastodon');
        f.records.set(f.C.keys.SERVICE_TYPE_PREFERENCES,'test:{broken');await f.click('Read services');
        check(serviceTypePreferenceSnapshot().phase==='failed','Failed explicit read replaces stale ready policy');
        check(!f.C.serviceAccess.capture('Bluesky').current(),'Previously enabled audited services fail closed');f.dispose();
    }],
];

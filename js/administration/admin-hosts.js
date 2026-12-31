// Admin "Host agreements" controller (draft docs/host-agreements.md §5.3.3). Same captured-session
// ownership as createServerStatus: a reply for a closed panel or a changed account is dropped.
// Nothing is sent to another host without the admin pressing a send button; approving
// only offers the return request.
function createAdminHosts(panel,app){
    const session=adminSettingsSession(),sessionKey=JSON.stringify(session),owner={id:++_adminSettingsSequence};_adminPanels.set(panel,owner);
    const view=window.CList.ui.adminHosts;let request=0;
    const current=()=>panel.isConnected&&_adminPanels.get(panel)===owner&&JSON.stringify(adminSettingsSession())===sessionKey;
    const deps={fetch:(...args)=>fetch(...args),assertCurrent(){if(!current())throw new Error('The Admin panel or account changed.');}};
    const model={data:null,busy:false,text:'',error:false,offer:null,inspections:new Map(),messages:new Map(),inspected:null,address:'',confirmRemove:null,suggestions:[]};
    const show=()=>{if(current()&&model.data)view.render(panel,model,actions);};
    const note=(text,error=false)=>{model.text=text;model.error=error;};
    // Load (or reload) the lists; a newer load supersedes an older one.
    const load=async()=>{
        if(!current())return;const id=++request;
        if(!model.data)view.message(panel,'Loading host agreements…');
        try{
            const data=await readAdminHosts(app,session,{...deps,assertCurrent(){deps.assertCurrent();if(request!==id)throw new Error('Replaced host agreements request.');}});
            if(!current()||request!==id)return;
            model.data=data;model.suggestions=adminSuggestedHosts(window.CList.defaults?.SUGGESTED_HOSTS,data.issuer);show();
        }catch(error){
            if(!current()||request!==id)return;console.error('Host agreements read failed:',error);
            if(model.data){note(error.message,true);show();}else view.message(panel,error.message,{error:true,retry:()=>load()});
        }
    };
    // Run one action with the panel locked; reload afterwards so every list reflects the server.
    const run=async(label,work)=>{
        if(!current()||model.busy)return;model.busy=true;note(label);show();
        try{const text=await work();if(current())note(text||'Done.');}
        catch(error){if(current()){console.error('Host agreements action failed:',error);note(error.message,true);}}
        finally{model.busy=false;if(current()){show();await load();}}
    };
    // Opening the panel also asks the KVStore to recheck which hosts accept us, then picks up
    // the result quietly: no lock, and nothing re-rendered while an action is running.
    const recheck=async()=>{
        try{
            const before=model.data.lastRecheck||0;
            await adminHostAction(app,session,'recheck',null,deps);
            for(let attempt=0;attempt<10;attempt++){
                if(attempt)await new Promise(resolve=>setTimeout(resolve,3000));
                if(!current())return;
                const data=await readAdminHosts(app,session,deps);
                if((data.lastRecheck||0)>before){if(current()&&!model.busy){model.data=data;show();}return;}
            }
        }catch(error){
            if(!current())return;console.error('Host recheck failed:',error);
            if(!model.busy){note('Could not check which hosts accept your users: '+error.message,true);show();}
        }
    };
    const open=async()=>{await load();if(current()&&model.data)recheck();};
    const label=adminHostLabel;
    const offerFor=(issuer,result)=>{model.offer=result.offer?{issuer,...result.offer}:null;};
    const actions={
        address:(value,fill=false)=>{model.address=String(value).slice(0,300);if(fill)show();},
        message:(issuer,value)=>{model.messages.set(issuer,String(value).slice(0,500));},
        confirmRemove:issuer=>{model.confirmRemove=issuer;show();},
        dismissOffer:()=>{model.offer=null;show();},
        inspect:value=>{
            const issuer=adminHostOrigin(value);
            if(!issuer||issuer===model.data.issuer){note('Enter another host\'s address, such as kvstore.example.org.',true);show();return;}
            model.address=label(issuer);model.inspected=issuer;
            return run('Inspecting '+label(issuer)+'…',async()=>{const result=await inspectAdminHost(app,session,issuer,deps);model.inspections.set(issuer,result);return 'Inspected '+label(issuer)+'.';});
        },
        approve:issuer=>run('Approving…',async()=>{const result=await adminHostAction(app,session,'approve',issuer,deps);offerFor(issuer,result);return 'You now accept users from '+label(issuer)+'.';}),
        decline:issuer=>run('Declining…',async()=>{await adminHostAction(app,session,'decline',issuer,deps);return 'Declined '+label(issuer)+'.';}),
        add:issuer=>run('Accepting…',async()=>{const result=await adminHostAction(app,session,'add',issuer,deps);offerFor(issuer,result);return 'You now accept users from '+label(issuer)+'.';}),
        remove:issuer=>run('Removing…',async()=>{
            const result=await adminHostAction(app,session,'remove',issuer,deps);model.confirmRemove=null;
            return result.status==='not_accepted'?label(issuer)+' was not accepted.':'You no longer accept users from '+label(issuer)+'.';
        }),
        send:issuer=>run('Sending request…',async()=>{
            const result=await adminHostAction(app,session,'send',issuer,deps,model.messages.get(issuer)||'');
            model.messages.delete(issuer);if(model.offer?.issuer===issuer)model.offer=null;
            return 'Request sent to '+label(issuer)+'; its answer: '+(result.result||'none')+'.';
        }),
        help:()=>{view.help(actions);},
        // Render the draft document as HTML in the Help popup: shared Markdown parser, then the shared sanitizer.
        document:async target=>{
            view.documentMessage(target,'Loading the document…');
            try{
                if(typeof window.ensureMarkdownParser!=='function'){
                    if(!window.CList.startup?.ensureGroups)throw new Error('The Markdown converter is unavailable.');
                    if(!await window.CList.startup.ensureGroups(['external-libraries'],current,{partial:true}))return;
                }
                await window.ensureMarkdownParser();
                if(typeof window.sanitizeHtml!=='function')throw new Error('The HTML sanitizer is unavailable.');
                const {text,url}=await readHostAgreementsDocument(deps);
                if(!target.isConnected)return;
                view.document(target,String(window.sanitizeHtml(window.marked.parse(text,{async:false}))),url);
            }catch(error){
                console.error('Host agreements document failed:',error);
                if(target.isConnected)view.documentMessage(target,error.message,true);
            }
        },
    };
    // Late callbacks from an old render or a changed account do nothing.
    for(const key of Object.keys(actions)){const fn=actions[key];actions[key]=(...args)=>{if(current())return fn(...args);};}
    return {load:open};
}
// The hosts API lives on the signed-in KVStore; null when this is not a hosted session.
function adminHostsApp(){
    const session=adminSettingsSession();if(session.local||!session.token)return null;
    return adminSettingsApps().find(app=>app.baseUrl&&app.baseUrl===session.storeUrl)||null;
}

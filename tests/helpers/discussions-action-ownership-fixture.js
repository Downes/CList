// Real resolver, Create/Leave bridge/controller/workflow/view; no directory writes.
let actionOwnershipPrevious=null,activeDiscussionName=null;
function ownedDirectoryActionFixture(kind='create'){
    actionOwnershipPrevious?.dispose();
    const f=directoryAccountFixture(),waits=[],requests=[],effects=[],behavior={};
    const root=document.createElement('div');root.id='chat-section';document.body.appendChild(root);
    const add=(tag,id)=>{const node=document.createElement(tag);node.id=id;root.appendChild(node);return node;};
    const input=add('input','discussionNameInput');input.value='Original';
    const visibility=add('input','discussionPublicCheckbox');visibility.checked=false;
    const create=add('button','advertiseDiscussionButton'),leave=add('button','endDiscussionButton');
    const channels={},session={isCurrent:()=>behavior.session!==false,resources:{peer:{id:'original-peer'},connections:channels}};
    activeDiscussionName=kind==='leave'?'Active room':null;
    window.getAccounts=()=>new Promise(resolve=>waits.push(resolve));
    window.ensureP2pSession=()=>session;
    window.stopHeartbeat=()=>effects.push('stop');window.startHeartbeat=()=>effects.push('start');
    window.appendMessage=()=>effects.push('notice');window.refreshDiscussions=async()=>effects.push('refresh');
    window.fetch=async(url,options)=>{requests.push({url,options});if(options.method==='GET')return{ok:true,status:200,json:async()=>[]};
        return behavior.write?behavior.write():{ok:true,status:201};};
    const controller=getP2pDiscussionActions();
    const result={...f,root,input,visibility,session,channels,waits,requests,effects,behavior,controller,
        begin:()=>controller.begin(kind,kind==='create'?create:leave),
        finish:()=>waits[0]([f.record('https://original-directory.invalid')]),
        active:()=>activeDiscussionName,
        button:label=>Array.from(root.querySelectorAll('button')).find(node=>node.textContent===label),
        dispose(){controller.dispose();root.remove();}};
    actionOwnershipPrevious=result;return result;
}
const discussionsActionOwnershipCases=[
    ['same connected controls rebound during capture expire preparation and release the lock',async check=>{
        const f=ownedDirectoryActionFixture(),pending=f.begin();f.controller.attach(createP2pDiscussionActionView());
        f.finish();await pending;
        check(f.requests.length===0,'rebound controls cannot dispatch an old preparation');
        check(f.C.state.chatDiscussionAction.phase==='idle','replacement controls are released');
    }],
    ['uncertain write can be explicitly reviewed and retried with original values after view rebuild',async check=>{
        const f=ownedDirectoryActionFixture();f.behavior.write=()=>{throw Error('response lost');};
        const pending=f.begin();f.finish();await pending;
        f.input.value='New draft';f.visibility.checked=true;f.controller.attach(createP2pDiscussionActionView());
        await f.button('Check discussion list').onclick();f.behavior.write=()=>({ok:true,status:201});
        await f.button('Retry original request').onclick();
        const writes=f.requests.filter(request=>request.options.method==='POST');
        check(writes.length===2&&writes[0].url===writes[1].url&&writes[0].options.body===writes[1].options.body,'explicit retry retains original endpoint/name/visibility');
        check(f.input.value==='New draft'&&f.visibility.checked===true,'newer visible draft retained');
        check(f.C.state.chatDiscussionAction.receipt==='accepted','explicit retry receipt accepted');
    }],
    ...['create','leave'].map(kind=>['real delayed '+kind+' captures destination/token and original intent',async check=>{
        const f=ownedDirectoryActionFixture(kind),pending=f.begin();
        check(f.requests.length===0&&f.waits.length===1,'no write before endpoint resolves');f.finish();await pending;
        const request=f.requests[0],body=JSON.parse(request.options.body);
        check(request.url==='https://original-directory.invalid/api/discussions'&&request.options.headers.Authorization==='Bearer captured-token','captured server/token');
        check(request.options.method===(kind==='create'?'POST':'DELETE')&&body.name===(kind==='create'?'Original':'Active room'),'original operation and name');
        check(kind==='leave'||(body.public===false&&body.joinInfo.peerId==='original-peer'),'original visibility/peer');
        check(f.C.state.chatDiscussionAction.receipt==='accepted','accepted receipt retained');
        check(!JSON.stringify(f.C.state).includes('captured-token'),'credentials outside presentation state');
    }]),
    ...['create','leave'].flatMap(kind=>['token','accounts','default','session','peer','conversation','channels','input','visibility','panel'].map(change=>[kind+' rejects '+change+' changes during resolution',async check=>{
        const f=ownedDirectoryActionFixture(kind),pending=f.begin();
        if(change==='token')f.token('new-token');if(change==='accounts')f.C.accounts=[f.record('https://new-directory.invalid')];
        if(change==='default')f.C.defaults.DISCUSSIONS='https://new-default.invalid';if(change==='session')f.behavior.session=false;
        if(change==='peer')f.session.resources.peer.id='new-peer';if(change==='conversation')activeDiscussionName='Another room';
        if(change==='channels')f.channels.new={};if(change==='input')f.input.value='New input';
        if(change==='visibility')f.visibility.checked=true;if(change==='panel')f.root.remove();
        f.finish();await pending;
        check(f.requests.length===0,'no stale write');check(f.effects.length===0,'no stale heartbeat/channel/notice effects');
    }])),
    ['accepted original write remains accepted without changing replacement directory/chat',async check=>{
        const f=ownedDirectoryActionFixture();let complete,started;
        const writing=new Promise(resolve=>started=resolve);
        f.behavior.write=()=>{started();return new Promise(resolve=>complete=resolve);};
        const pending=f.begin();f.finish();await writing;
        f.C.accounts=[f.record('https://new-directory.invalid')];complete({ok:true,status:201});await pending;
        check(f.C.state.chatDiscussionAction.receipt==='accepted'&&f.C.state.chatDiscussionAction.phase==='stale','accepted receipt survives target change');
        check(f.effects.length===0&&f.active()===null,'no replacement chat effects');
        check(f.requests.length===1,'accepted write never replayed');
    }],
    ['uncertain original write review keeps captured destination and cannot retry a changed account',async check=>{
        const f=ownedDirectoryActionFixture();f.behavior.write=()=>{throw Error('response lost');};
        const pending=f.begin();f.finish();await pending;f.C.accounts=[f.record('https://new-directory.invalid')];
        await f.begin();check(f.requests.length===1,'uncertainty blocks another write');
        await f.button('Check discussion list').onclick();const review=f.requests[1];
        check(review.options.method==='GET'&&review.url==='https://original-directory.invalid/api/discussions','explicit review uses captured original destination');
        check(review.options.headers.Authorization==='Bearer captured-token','review retains captured original credentials');
        check(!f.button('Retry original request')&&f.C.state.chatDiscussionAction.receipt==='uncertain','changed account prevents retry and preserves uncertain receipt');
    }],
];

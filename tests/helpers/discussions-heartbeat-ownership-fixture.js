// Real resolver/heartbeat bridge/controller/workflow, mocked KV/timers/transport.
let peer=null,activeDiscussionName=null,heartbeatInterval=null;
function ownedDirectoryHeartbeatFixture(){
    if(_p2pHeartbeat)stopP2pHeartbeat();_p2pHeartbeat=null;
    const f=directoryAccountFixture(),waits=[],timers=[],cleared=[],requests=[],messages=[];let valid=true;
    peer={id:'original-peer'};activeDiscussionName='Original room';
    window.captureP2pSessionGuard=()=>()=>valid;
    window.getAccounts=()=>new Promise(resolve=>waits.push(resolve));
    window.setInterval=(callback,delay)=>{timers.push({callback,delay});return timers.length;};window.clearInterval=id=>cleared.push(id);
    window.fetch=async(url,options)=>{requests.push({url,options});return{ok:true,status:204};};
    window.appendMessage=text=>messages.push(text);window.showErrorModal=text=>messages.push(text);
    return{...f,waits,timers,cleared,requests,messages,expire:()=>valid=false,
        finish:index=>waits[index||0]([f.record('https://original-directory.invalid')]),
        tick:index=>timers[index||0].callback()};
}
const discussionsHeartbeatOwnershipCases=[
    ['invalid timer replacement leaves the current timer running',async check=>{
        const f=ownedDirectoryHeartbeatFixture(),pending=startP2pHeartbeat();f.finish();await pending;
        getP2pHeartbeat().start({current:()=>false});
        check(heartbeatInterval===1&&f.cleared.length===0,'invalid start does not stop current timer');
        await f.tick();check(f.requests.length===1,'current timer still sends');
    }],
    ['new empty start invalidates pending setup even if the old name returns',async check=>{
        const f=ownedDirectoryHeartbeatFixture(),old=startP2pHeartbeat();
        activeDiscussionName=null;await startP2pHeartbeat();activeDiscussionName='Original room';f.finish();await old;
        check(f.timers.length===0,'superseded setup cannot revive after matching state returns');
    }],
    ['real delayed lookup retains heartbeat endpoint/token/name/peer',async check=>{
        const f=ownedDirectoryHeartbeatFixture(),pending=startP2pHeartbeat();
        check(f.timers.length===0&&f.waits.length===1,'no timer before resolver completes');f.finish();await pending;
        check(f.timers.length===1&&f.timers[0].delay===60000,'existing interval retained');await f.tick();
        const request=f.requests[0],body=JSON.parse(request.options.body);
        check(request.url==='https://original-directory.invalid/api/discussions'&&request.options.headers.Authorization==='Bearer captured-token','captured endpoint/token');
        check(body.name==='Original room'&&body.joinInfo.peerId==='original-peer'&&body.application==='p2p-chat','original wire payload');
        check(!JSON.stringify(f.C.state).includes('captured-token'),'credentials stay outside presentation state');
    }],
    ...['stop','session','token','store','account','default','peer','peer-id','discussion'].map(change=>['pending heartbeat rejects '+change+' replacement',async check=>{
        const f=ownedDirectoryHeartbeatFixture(),pending=startP2pHeartbeat();
        if(change==='stop')stopP2pHeartbeat();if(change==='session')f.expire();if(change==='token')f.token('new-token');
        if(change==='store')f.C.config.flaskSiteUrl='https://new-store.invalid';if(change==='account')f.C.accounts=[f.record('https://new-directory.invalid')];
        if(change==='default')f.C.defaults.DISCUSSIONS='https://new-default.invalid';if(change==='peer')peer={id:'original-peer'};
        if(change==='peer-id')peer.id='new-peer';if(change==='discussion')activeDiscussionName='New room';
        f.finish();await pending;check(f.timers.length===0,'no obsolete timer');check(f.requests.length===0,'no obsolete heartbeat request');
    }]),
    ['old resolution cannot replace a newer explicitly captured timer',async check=>{
        const f=ownedDirectoryHeartbeatFixture(),old=startP2pHeartbeat();
        await startP2pHeartbeat({url:'https://accepted-directory.invalid/api/discussions',token:'accepted-token'});
        f.finish();await old;check(f.timers.length===1&&heartbeatInterval===1&&f.cleared.length===0,'late setup neither clears nor replaces current timer');
        await f.tick();check(f.requests[0].url==='https://accepted-directory.invalid/api/discussions'&&f.requests[0].options.headers.Authorization==='Bearer accepted-token','accepted target retained');
    }],
    ['newer delayed setup wins regardless of completion order',async check=>{
        const f=ownedDirectoryHeartbeatFixture(),old=startP2pHeartbeat(),next=startP2pHeartbeat();
        f.waits[1]([f.record('https://newer.invalid')]);await next;f.finish();await old;
        check(f.timers.length===1&&f.cleared.length===0,'only newest setup installs a timer');
        await f.tick();check(f.requests[0].url==='https://newer.invalid/api/discussions','newer result owns destination');
    }],
    ['running heartbeat expires after directory change without affecting replacement',async check=>{
        const f=ownedDirectoryHeartbeatFixture(),first=startP2pHeartbeat();f.finish();await first;
        f.C.accounts=[f.record('https://new.invalid')];await f.tick();
        check(f.requests.length===0&&heartbeatInterval===null,'changed directory stops old timer before transport');
        await startP2pHeartbeat({url:'https://new.invalid/api/discussions',token:'new-token'});
        const cleared=f.cleared.length;await f.tick();
        check(heartbeatInterval===2&&f.cleared.length===cleared,'retired callback cannot stop replacement');
        await f.tick(1);check(f.requests.length===1&&f.requests[0].url==='https://new.invalid/api/discussions','new timer still sends');
    }],
    ['a new participant does not invalidate a running room heartbeat',async check=>{
        const f=ownedDirectoryHeartbeatFixture();peer.connections={};const pending=startP2pHeartbeat();f.finish();await pending;
        peer.connections.new={peer:'new-participant'};await f.tick();
        check(f.requests.length===1&&heartbeatInterval===1,'channel growth keeps the existing room heartbeat');
    }],
];

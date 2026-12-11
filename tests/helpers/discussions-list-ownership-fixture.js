// Real generic resolver and list controller; storage, view and directory read mocked.
function ownedDirectoryListFixture(){
    const f=directoryAccountFixture(),waits=[],reads=[],shown=[];let alive=true;
    window.getAccounts=()=>new Promise(resolve=>waits.push(resolve));
    const controller=createP2pDiscussionsController({source:discussionsAccountSource,
        capture:current=>captureDiscussionsRequest(current),
        read:async request=>{reads.push(request);return{kind:'ready',items:[{name:'Room',peerId:'peer'}]};},
        state(){},join(){throw Error('Unexpected join');}},
        {alive:()=>alive,loading(){},show:items=>shown.push(items),empty(){},login(){},failed(){throw Error('Unexpected visible error');},dispose(){alive=false;}});
    return{...f,waits,reads,shown,controller,detach:()=>alive=false};
}
const discussionsListOwnershipCases=[
    ['real asynchronous directory lookup retains original endpoint and token',async check=>{
        const f=ownedDirectoryListFixture(),pending=f.controller.refresh();
        check(f.reads.length===0&&f.waits.length===1,'directory request waits for account lookup');
        f.waits[0]([f.record('https://configured.invalid')]);await pending;
        check(f.reads.length===1&&f.reads[0].url==='https://configured.invalid/api/discussions','actual resolver supplies original configured endpoint');
        check(f.reads[0].token==='captured-token'&&f.shown.length===1,'original token and owned result');
        check(Object.keys(f.C.state).length===0,'captures remain outside presentation state');
    }],
    ...['token','store','epoch','user','accounts','default','detach','dispose'].map(kind=>['expired '+kind+' lookup cannot dispatch a directory request',async check=>{
        const f=ownedDirectoryListFixture(),pending=f.controller.refresh();
        if(kind==='token')f.token('new-token');if(kind==='store')f.C.config.flaskSiteUrl='https://new-store.invalid';
        if(kind==='epoch')f.C.state.authEpoch=1;if(kind==='user')f.C.state.username='new-user';
        if(kind==='accounts')f.C.accounts=[f.record('https://new-directory.invalid')];
        if(kind==='default')f.C.defaults.DISCUSSIONS='https://new-default.invalid';
        if(kind==='detach')f.detach();if(kind==='dispose')f.controller.dispose();
        f.waits[0]([f.record('https://old-directory.invalid')]);await pending;
        check(f.reads.length===0,'no obsolete network dispatch');check(f.shown.length===0,'no obsolete rendering');
    }]),
    ['superseded lookup cannot dispatch ahead of the newer refresh',async check=>{
        const f=ownedDirectoryListFixture(),old=f.controller.refresh(),next=f.controller.refresh();
        f.waits[0]([f.record('https://old.invalid')]);await old;
        check(f.reads.length===0,'older generation expires before transport');
        f.waits[1]([f.record('https://new.invalid')]);await next;
        check(f.reads.length===1&&f.reads[0].url==='https://new.invalid/api/discussions','newest refresh owns transport');
    }],
];

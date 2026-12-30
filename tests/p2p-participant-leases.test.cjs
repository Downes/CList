const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {webcrypto}=require('node:crypto');
const room='12345678-1234-4234-8234-123456789abc', other='12345678-1234-4234-8234-123456789abd', ticket='a'.repeat(64);
const directory='https://directory.invalid/api/discussions/p2p';
function fixture(){
    const requests=[],ctx=vm.createContext({crypto:webcrypto,console,URL,structuredClone,Date,window:{CList:{}},
        discussionsAccountSource:()=>ctx.source,source:'account-a',fetch:async(url,options)=>{
            const body=options.body?JSON.parse(options.body):null;requests.push({url,options,body});
            return ctx.respond?ctx.respond(body):{ok:true,status:201,json:async()=>({roomId:room,ticket})};
        }});
    vm.runInContext(fs.readFileSync('js/services/discussions/discussions-account.js','utf8'),ctx);
    ctx.discussionsAccountSource=()=>ctx.source;
    for(const name of ['dynamicp2p_discussions_requests','dynamicp2p_discussion_workflow','dynamicp2p_heartbeat_workflow','dynamicp2p_heartbeat','dynamicp2p_session'])
        vm.runInContext(fs.readFileSync('js/chat/'+name+'.js','utf8'),ctx);
    const api=vm.runInContext('({fetchP2pDiscussions,makeP2pMembership,postP2pLease,releaseP2pMembership,issueP2pAdmissionTicket,redeemP2pAdmissionTicket,writeP2pDiscussion,sendP2pHeartbeat,createP2pHeartbeatController,createP2pSessionController,setMember:m=>_p2pRoomMembership=m,getMember:()=>_p2pRoomMembership})',ctx);
    const request={url:directory,token:'LOCAL-ACCOUNT-SECRET',current:()=>ctx.source==='account-a'};
    const session={isCurrent:()=>true,resources:{peer:{id:'local-peer'}}};
    return {ctx,api,request,session,requests};
}
test('versioned list excludes expired rooms, ignores opaque joinInfo and retains viable alternatives',async()=>{
    const {api,request}=fixture(),now=Date.now()/1000;
    const items=await api.fetchP2pDiscussions(request,{fetch:async()=>({ok:true,status:200,json:async()=>({protocol:'clist-p2p-leases-v1',rooms:[
        {roomId:room,name:'Live',application:'p2p-chat',joinInfo:{peerId:'departed'},participants:[{peerId:'departed',expiresAt:now-2},{peerId:'guest',expiresAt:now+60},{peerId:'next',expiresAt:now+70}]},
        {roomId:other,name:'Expired',application:'p2p-chat',participants:[{peerId:'expired',expiresAt:now-5}]}
    ]})})});
    assert.equal(items.items.length,1);assert.equal(items.items[0].peerId,'guest');assert.equal(items.items[0].participants.length,2);
    await assert.rejects(api.fetchP2pDiscussions(request,{fetch:async()=>({ok:true,status:200,json:async()=>[]})}),/Unsupported/);
});
test('create, heartbeat, admission and leave use private participant credentials and the captured URL',async()=>{
    const {api,ctx,request,session,requests}=fixture(),member=api.makeP2pMembership(request,session,room,'Room','local-peer');
    assert.match(member.lease,/^[0-9a-f]{64}$/);
    assert.equal((await api.writeP2pDiscussion({kind:'create',member,name:'Room',public:false},{fetch:ctx.fetch})).status,'accepted');
    api.setMember(member);
    assert.equal(await api.sendP2pHeartbeat({member},{fetch:ctx.fetch}),'accepted');
    assert.equal(await api.issueP2pAdmissionTicket(member,room,'guest-peer',()=>true),ticket);
    assert.equal((await api.writeP2pDiscussion({kind:'leave',member},{fetch:ctx.fetch})).status,'accepted');
    assert.deepEqual(requests.map(r=>r.body.action),['create','heartbeat','admit','leave']);
    assert.ok(requests.every(r=>r.url===directory&&r.options.redirect==='error'&&r.body.lease===member.lease&&r.body.peerId==='local-peer'));
    assert.equal(requests[2].body.targetPeerId,'guest-peer');
    assert.equal(requests[3].options.method,'POST');
});
test('declined/stale/incorrect room cannot issue tickets or trigger authenticated requests',async()=>{
    const {api,ctx,request,session,requests}=fixture(),member=api.makeP2pMembership(request,session,room,'Room','local-peer');
    api.setMember(member);
    await assert.rejects(api.issueP2pAdmissionTicket(member,other,'guest',()=>true),/no longer/);
    await assert.rejects(api.issueP2pAdmissionTicket(member,room,'guest',()=>false),/no longer/);
    member.leaving=true;await assert.rejects(api.issueP2pAdmissionTicket(member,room,'guest',()=>true),/no longer/);
    api.setMember(null);
    const detail={roomId:room,name:'Room',request};
    await assert.rejects(api.redeemP2pAdmissionTicket(detail,session,other,ticket,()=>true),/Invalid/);
    await assert.rejects(api.redeemP2pAdmissionTicket(detail,session,room,'bad',()=>true),/Invalid/);
    ctx.source='changed';await assert.rejects(api.redeemP2pAdmissionTicket(detail,session,room,ticket,()=>true),/Invalid/);
    assert.equal(requests.length,0);
});
test('accepted guest uses fresh own lease; duplicate registration blocked and stale result cleaned up',async()=>{
    const {api,ctx,request,session,requests}=fixture(),detail={roomId:room,name:'Room',request};
    const member=await api.redeemP2pAdmissionTicket(detail,session,room,ticket,()=>true);
    assert.equal(api.getMember(),member);assert.notEqual(member.lease,ticket);
    assert.equal(requests[0].body.ticket,ticket);
    await assert.rejects(api.redeemP2pAdmissionTicket(detail,session,room,ticket,()=>true),/Invalid/);
    await api.releaseP2pMembership(member);assert.equal(api.getMember(),null);
    let current=true;ctx.respond=async()=>{current=false;return {ok:true,status:201};};
    await assert.rejects(api.redeemP2pAdmissionTicket(detail,session,room,ticket,()=>current),/changed/);
    assert.deepEqual(requests.map(r=>r.body.action),['join','leave','join','leave']);
    assert.equal(api.getMember(),null);
});
test('leased heartbeat interval 30 seconds; expired membership not renewed',async()=>{
    const {api,ctx,request,session}=fixture(),member=api.makeP2pMembership(request,session,room,'Room','local-peer');
    let tick,delay,expired=0;
    const controller=api.createP2pHeartbeatController({current:()=>true,send:target=>api.sendP2pHeartbeat(target,{fetch:ctx.fetch}),
        every:(cb,ms)=>{tick=cb;delay=ms;return 1;},clear(){},timer(){},state(){}},{expired(){expired++;},error:assert.fail});
    controller.start({member});assert.equal(delay,30000);
    ctx.respond=async()=>({ok:false,status:404});await tick();assert.equal(expired,1);
});
class Emitter {
    constructor(id){this.id=id;this.handlers=new Map();this.sent=[];this.open=true;}
    on(event,cb){if(!this.handlers.has(event))this.handlers.set(event,new Set());this.handlers.get(event).add(cb);}
    off(event,cb){this.handlers.get(event)?.delete(cb);}
    async emit(event,data){for(const cb of [...(this.handlers.get(event)||[])])await cb(data);}
    send(data){this.sent.push(data);}
    close(){this.open=false;void this.emit('close');}
    destroy(){}
    connect(id){this.channel=new Emitter();this.channel.peer=id;return this.channel;}
}
function admissionFixture(isHost){
    const {api,ctx,request,session,requests}=fixture();
    const local=new Emitter(isHost?'host-peer':'guest-peer'),events=[];
    let sequence=0,decide;
    const member=api.makeP2pMembership(request,{isCurrent:()=>true,resources:{peer:local}},room,'Room',local.id);
    if(isHost)api.setMember(member);
    const controller=api.createP2pSessionController({
        id:()=>String(++sequence),source:()=>1,createPeer:()=>local,activate(){},state(){},ready(){},
        connecting(){},open(){events.push('opened');},receive(){},closed(){},connectionError(){},peerError(){},dispose(){},
        captureMembership:()=>api.getMember(),issueTicket:(...args)=>api.issueP2pAdmissionTicket(...args),
        redeemTicket:(detail,id,secret,current)=>api.redeemP2pAdmissionTicket(detail,{isCurrent:()=>true,resources:{peer:local}},id,secret,current),
        releaseMembership:m=>api.releaseP2pMembership(m)
    },{alive:()=>true,bind:()=>()=>{},peerId(){},error:e=>events.push(e.message),admissionStatus(){},
        requestConnection(_peer,fn){decide=fn;return ()=>{};}});
    controller.start();
    return {api,ctx,request,local,requests,controller,events,choose:(...args)=>decide(...args)};
}
test('host sends ticket only after local Accept and matching remote confirmation',async()=>{
    const f=admissionFixture(true),channel=new Emitter();channel.peer='guest-peer';
    await f.local.emit('connection',channel);
    const offer=channel.sent[0].offer,base={sender:'guest-peer',recipient:'host-peer',offer,challenge:'challenge'};
    await channel.emit('data',{...base,type:'admission-request',roomId:room});
    assert.equal(f.requests.length,0);
    await channel.emit('data',{...base,type:'admission-confirm'});assert.equal(f.requests.length,0);
    await f.choose(true,false);assert.equal(f.requests.length,0);
    await channel.emit('data',{...base,type:'admission-confirm'});
    assert.equal(f.requests.length,1);assert.equal(f.requests[0].body.action,'admit');
    const packet=channel.sent.at(-1);assert.equal(packet.ticket,ticket);assert.equal(packet.roomId,room);
    assert.ok(!JSON.stringify(packet).includes('LOCAL-ACCOUNT-SECRET'));assert.deepEqual(f.events,['opened']);
    f.controller.dispose();
});
test('guest only redeems ticket for selected room on admitted channel; no peer-selected URL',async()=>{
    const f=admissionFixture(false),ch=f.controller.connect('host-peer',{name:'Room',roomId:room,request:f.request,current:()=>true});
    const initial={sender:'host-peer',recipient:'guest-peer',offer:'host-offer'};
    await ch.emit('data',{...initial,type:'admission-challenge'});
    const challenge=ch.sent.at(-1).challenge,base={...initial,challenge};
    await ch.emit('data',{...base,type:'admission-ready',roomId:room,ticket});
    assert.equal(f.requests.length,0);
    await ch.emit('data',{...base,type:'admission-accept',proof:null});
    await ch.emit('data',{...base,type:'admission-ready',roomId:room,ticket,url:'https://evil.invalid'});
    assert.equal(f.requests.length,1);assert.equal(f.requests[0].url,directory);assert.equal(f.requests[0].body.action,'join');
    assert.deepEqual(f.events,['opened']);f.controller.dispose();
});
test('guest rejects substituted room after acceptance without posting credentials',async()=>{
    const f=admissionFixture(false),ch=f.controller.connect('host-peer',{name:'Room',roomId:room,request:f.request,current:()=>true});
    const initial={sender:'host-peer',recipient:'guest-peer',offer:'host-offer'};
    await ch.emit('data',{...initial,type:'admission-challenge'});
    const base={...initial,challenge:ch.sent.at(-1).challenge};
    await ch.emit('data',{...base,type:'admission-accept',proof:null});
    await ch.emit('data',{...base,type:'admission-ready',roomId:other,ticket});
    assert.equal(f.requests.length,0);assert.equal(ch.open,false);assert.deepEqual(f.events,[]);f.controller.dispose();
});

test('kvstore room limit is a rejected create with a safe, actionable message',async()=>{
    const {api,ctx,request,session,requests}=fixture(),member=api.makeP2pMembership(request,session,room,'Room','local-peer');
    const op={kind:'create',member,name:'Room',public:false};
    ctx.respond=async()=>({ok:false,status:429,json:async()=>({error:'Discussion limit reached for this kvstore'})});
    const result=await api.writeP2pDiscussion(op,{fetch:ctx.fetch});
    assert.equal(result.status,'rejected');assert.equal(result.message,'Discussion limit reached for this kvstore.');
    assert.equal(requests.length,1);assert.equal(api.getMember(),null);
    ctx.respond=async()=>({ok:false,status:429,json:async()=>({error:'arbitrary untrusted server text'})});
    assert.equal((await api.writeP2pDiscussion(op,{fetch:ctx.fetch})).message,'Discussion limit reached.');
    ctx.respond=async()=>({ok:false,status:429,json:async()=>{throw Error('Not JSON');}});
    assert.equal((await api.writeP2pDiscussion(op,{fetch:ctx.fetch})).status,'rejected');
});


test('all directory transports reject insecure and ambiguous URLs before fetch',async()=>{
    const {api,ctx,session,request,requests}=fixture();
    for(const url of ['http://directory.invalid/api/discussions','http://directory.invalid/api/discussions/p2p','https://user:secret@directory.invalid/api/discussions','https://directory.invalid/api/discussions?x=1','https://directory.invalid/api/discussions#fragment']){
        const invalid={...request,url},member=api.makeP2pMembership(invalid,session,room,'Room','local-peer');
        await assert.rejects(api.fetchP2pDiscussions(invalid,{fetch:ctx.fetch}),/HTTPS/);
        await assert.rejects(api.postP2pLease(member,'heartbeat',{},ctx.fetch),/HTTPS/);
        await assert.rejects(api.sendP2pHeartbeat(invalid,{fetch:ctx.fetch}),/HTTPS/);
        for(const kind of ['create','leave'])assert.match((await api.writeP2pDiscussion({...invalid,kind},{fetch:ctx.fetch})).message,/HTTPS/);
    }
    assert.equal(requests.length,0);
});
test('both legacy and participant directory requests prohibit redirects, cookies and referrers',async()=>{
    const {api,ctx,request,session,requests}=fixture();
    const legacy={...request,url:directory.replace('/p2p',''),name:'Room',peerId:'local-peer'};
    ctx.respond=()=>({ok:true,status:200,json:async()=>[]});
    await api.fetchP2pDiscussions(legacy,{fetch:ctx.fetch});
    await api.writeP2pDiscussion({...legacy,kind:'create'},{fetch:ctx.fetch});
    await api.writeP2pDiscussion({...legacy,kind:'leave'},{fetch:ctx.fetch});
    await api.sendP2pHeartbeat(legacy,{fetch:ctx.fetch});
    await api.postP2pLease(api.makeP2pMembership(request,session,room,'Room','local-peer'),'heartbeat',{},ctx.fetch);
    assert.equal(requests.length,5);
    for(const {options} of requests){assert.equal(options.redirect,'error');assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');assert.equal(options.cache,'no-store');assert.equal(options.headers.Authorization,'Bearer LOCAL-ACCOUNT-SECRET');}
});

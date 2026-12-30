const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({TextEncoder,TextDecoder,structuredClone,window:{CList:{}}});
for(const path of ['js/files/document-copy.js','js/chat/dynamicp2p_control_workflow.js'])vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
const plain=value=>JSON.parse(JSON.stringify(value));
const source={title:'Source document',content:'Hello',contentType:'text/plain',references:[{title:'Source',url:'https://example.invalid/ref',id:'dom',replyToken:{type:'Mastodon',statusId:'1'},token:'secret'}],id:'local-page',credentials:'secret'};
function pair(){
    let clock=1000,seq=0;const wire=[],clients={};
    for(const [id,peer] of [['a','b'],['b','a']]){
        const channel={peer,open:true},other={peer:'stranger',open:true},notices=[],received=[];let prompt=null,sourceCurrent=true;
        const ctl=ctx.createP2pDocumentCopyController({current:c=>c===channel&&c.open,local:()=>id,id:()=>String(++seq),now:()=>clock,
            send:(c,p)=>{wire.push({from:id,packet:plain(p)});return true;},timer:()=>null,clearTimer:()=>{}},
            {notice:m=>notices.push(m),prompt:(_peer,decide,valid)=>{prompt={decide,valid};return ()=>{};},received:d=>received.push(plain(d))});
        clients[id]={ctl,channel,other,notices,received,prompt:()=>prompt,valid:()=>sourceCurrent,stale:()=>{sourceCurrent=false;}};
    }
    const deliver=()=>{const {from,packet}=wire.shift();const target=clients[from==='a'?'b':'a'];target.ctl.receive(target.channel,packet);return packet;};
    return {...clients,wire,deliver,advance:()=>{clock+=121000;}};
}
test('copy shape preserves body, MIME and citation; excludes credential and local action fields',()=>{
    const copy=plain(ctx.normalizeDocumentCopy(source));assert.equal(copy.content,source.content);assert.equal(copy.contentType,source.contentType);assert.equal(copy.references[0].title,'Source');
    assert.equal(copy.references[0].replyToken,null);assert.equal(copy.references[0].id,null);assert.equal(copy.credentials,undefined);assert.equal(copy.id,undefined);assert.equal(copy.references[0].token,undefined);
    assert.throws(()=>ctx.normalizeDocumentCopy({...source,content:'x'.repeat(200000)}),/limit/);assert.throws(()=>ctx.normalizeDocumentCopy({...source,version:5}),/Invalid/);assert.throws(()=>ctx.normalizeDocumentCopy({...source,references:[{url:{secret:true}}]}),/Invalid/);
});
test('a copy invitation discloses nothing, accept transfers only to exact channel once',()=>{
    const p=pair();assert.equal(p.a.ctl.invite(p.a.channel,source,p.a.valid),true);
    const invite=p.deliver();assert.deepEqual(Object.keys(invite).sort(),['invite','recipient','sender','type']);assert.equal(p.b.received.length,0);assert.equal(p.wire.length,0);
    p.b.ctl.receive(p.b.channel,{...invite,type:'document-copy-data',challenge:'forged',document:source});assert.equal(p.b.received.length,0);
    p.b.prompt().decide(true);const accept=p.deliver();assert.equal(p.wire.length,1);p.a.ctl.receive(p.a.channel,accept);assert.equal(p.wire.length,1);
    const data=p.deliver();assert.equal(p.b.received.length,1);assert.equal(p.b.received[0].content,'Hello');assert.equal(p.b.received[0].references[0].url,source.references[0].url);
    p.b.ctl.receive(p.b.channel,data);p.b.ctl.receive(p.b.channel,invite);assert.equal(p.b.received.length,1);assert.equal(p.wire.length,0);
});
test('decline, expiry, sender selection change, and forged channel cannot disclose',()=>{
    for(const reason of ['decline','expiry','stale','other']){
        const p=pair();p.a.ctl.invite(p.a.channel,source,p.a.valid);p.deliver();
        if(reason==='decline'){p.b.prompt().decide(false);p.deliver();}
        else {p.b.prompt().decide(true);if(reason==='expiry')p.advance();if(reason==='stale')p.a.stale();if(reason==='other'){const packet=p.wire.shift().packet;p.a.ctl.receive(p.a.other,packet);}else p.deliver();}
        assert.equal(p.wire.length,0,reason);assert.equal(p.b.received.length,0,reason);
    }
});
test('unsolicited payloads and late acceptance after disconnect do nothing',()=>{
    const p=pair();p.b.ctl.receive(p.b.channel,{type:'document-copy-data',sender:'a',recipient:'b',invite:'none',challenge:'none',document:source});assert.equal(p.b.received.length,0);
    p.a.ctl.invite(p.a.channel,source,p.a.valid);p.deliver();p.a.ctl.closed(p.a.channel);p.a.channel.open=false;p.b.prompt().decide(true);p.deliver();assert.equal(p.wire.length,0);
});
test('local sources are enumerated without reading documents; chosen row is guarded',async()=>{
    let reads=0,lists=0,loads=0,current=true;const record={...source,id:'page',updatedAt:'today'};
    ctx.window.CList={startup:{ensureGroups:async()=>{loads++;return true;}},pageStore:{list:async()=>{lists++;return [{id:'page',title:'Source',updatedAt:'today'}];},get:async()=>{reads++;return record;}}};
    const [local,file]=ctx.documentCopySources(()=>current);assert.equal(loads+reads+lists,0);
    const rows=await local.list(()=>current);assert.equal(reads,0);const copy=await local.read(rows[0],()=>current);assert.equal(copy.content,'Hello');assert.equal(reads,1);
    record.updatedAt='tomorrow';await assert.rejects(local.read(rows[0],()=>current),/changed/);
    const text=await file.read({name:'test.txt',size:4,type:'text/plain',arrayBuffer:async()=>new TextEncoder().encode('test').buffer},()=>current);assert.equal(text.content,'test');
    current=false;await assert.rejects(file.read({name:'test.txt',size:4,arrayBuffer:async()=>new ArrayBuffer(4)},()=>current),/changed/);
});

test('Dropbox source uses captured account and reads only explicitly selected supported files',async()=>{
    let current=true,lists=0,reads=0,captures=0;
    const account={key:'dropbox1',value:'captured'},data={type:'Dropbox',title:'My Dropbox',id:'secret',folder:'/CList'};
    const c=vm.createContext({TextEncoder,TextDecoder,window:{CList:{loaders:[],accounts:[account],serviceAccess:{capture:()=>({current:()=>true})}}},
        parseAccountValue:()=>data,captureDropboxSession:found=>{captures++;assert.equal(found.account,account);return {data};},assertDropboxSession:()=>current,
        createDropboxRequestClient:()=>({call:op=>op('secret')}),_dropboxListFolder:async(token,folder)=>{lists++;assert.equal(token,'secret');assert.equal(folder,'/CList');return {entries:[{'.tag':'file',name:'doc.md',size:5,path_display:'/CList/doc.md'},{'.tag':'file',name:'photo.jpg',size:100,path_display:'/CList/photo.jpg'}]};},
        _dropboxDownloadFile:async(token,path,limit)=>{reads++;assert.equal(token,'secret');assert.equal(path,'/CList/doc.md');assert.equal(limit,192*1024);return '# doc';}});
    for(const path of ['js/files/document-copy.js','js/services/dropbox/dropbox_picker.js'])vm.runInContext(fs.readFileSync(path,'utf8'),c);
    const source=c.documentCopySources(()=>current).at(-1);assert.equal(source.label,'My Dropbox');assert.equal(captures+lists+reads,0);
    const rows=await source.list(()=>current);assert.equal(rows.length,1);assert.equal(reads,0);const copy=await source.read(rows[0],()=>current);
    assert.equal(copy.contentType,'text/markdown');assert.equal(copy.content,'# doc');assert.equal(copy.path,undefined);assert.equal(copy.id,undefined);
    current=false;await assert.rejects(source.read(rows[0],()=>current),/changed/);assert.equal(reads,1);
});

test('normal admitted peer Share document action routes copy without the PWS identity path',async()=>{
    const c=vm.createContext({TextEncoder,TextDecoder,structuredClone,setTimeout,clearTimeout,console:{error(){}},window:{CList:{}}});
    for(const path of ['js/files/document-copy.js','js/chat/dynamicp2p_control_workflow.js','js/chat/dynamicp2p_control.js'])vm.runInContext(fs.readFileSync(path,'utf8'),c);
    const channel={peer:'peer',open:true},wire=[],notices=[],resources={peer:{id:'local'},knownPeers:new Set(),connections:{peer:channel},usernames:{},peerDids:{},peerPublicKeyJwks:{}};
    let action,loaded=0,prepared=0,seq=0,peerName;const did='did:web:peer.invalid:users:alice';
    const ctl=c.createP2pControlController({current:()=>true,channelCurrent:c=>c===channel,resources:()=>resources,id:()=>String(++seq),identity:()=>({username:'Owner'}),escape:x=>x,relay:()=>{},state:()=>{},
        broadcast:(packet,channels)=>{assert.equal(channels.length,1);assert.equal(channels[0],channel);wire.push(plain(packet));return {sent:1,failed:false};},copySources:async()=>{loaded++;return [];},preparePws:()=>{prepared++;throw Error('PWS must not be used');}},
        {alive:()=>true,current:()=>true,join:(model,_follow,_share,_test,shareDocument)=>{assert.equal(model.canEncryptedPws,true);action=shareDocument;return {text:'Joined'};},
            identityClaim:()=>({}),verified:()=>{},busy:()=>{},documentCopyChoose:async(_sources,_valid,name)=>{peerName=name;return {mode:'copy',copy:source,current:()=>true};},pwsNotice:text=>notices.push(text),error:error=>{throw error;},expire:()=>{}});
    try{
        ctl.handshake(channel,true);ctl.admittedIdentity(channel,{did},true);await ctl.receive(channel,{type:'username-update',username:'Anonymous'});await action();assert.equal(peerName,did);
        assert.equal(loaded,1);assert.equal(prepared,0);const invite=wire.find(p=>p.type==='document-copy-invite');assert.ok(invite);
        await ctl.receive(channel,{type:'document-copy-accept',sender:'peer',recipient:'local',invite:invite.invite,challenge:'recipient-challenge'});
        assert.equal(wire.filter(p=>p.type==='document-copy-data').length,1);assert.equal(prepared,0);assert.equal(wire.at(-1).document.content,'Hello');
    }finally{ctl.dispose();}
});

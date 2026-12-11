// Real annotation aggregation and invite controller; no Chat session or service loading.
function passiveChatFixture(){
    window.CList={state:{},accounts:[]};delete window.getPeerAnnotationStores;
    globalThis.parseAccountValue=record=>JSON.parse(record.value);
    globalThis._getFederatedAnnotationAccounts=async()=>[];
    return window.CList;
}
const chatPassiveConsumerCases=[
    ['annotation discovery works with the Chat API entirely absent',async check=>{
        const C=passiveChatFixture();C.accounts=[{value:JSON.stringify({type:'Annotate',instance:'https://local.invalid',extension:'keep'})}];
        const rows=await _allAnnotationAccounts();
        check(rows.length===1&&rows[0].extension==='keep','normal accounts retain extensions without Chat');
        check(typeof window.getPeerAnnotationStores==='undefined'&&typeof Peer==='undefined','discovery does not create Chat APIs or PeerJS');
        check(!C.state.chatSession,'no Chat lifecycle state created');
    }],
    ['annotation discovery consumes only announced stores and preserves deduplication',async check=>{
        const C=passiveChatFixture();C.accounts=[{value:JSON.stringify({type:'Annotate',instance:'https://local.invalid'})}];let live=true,reads=0;
        window.getPeerAnnotationStores=()=>{reads++;return live?['https://local.invalid','https://peer.invalid','https://peer.invalid']:[];};
        let rows=await _allAnnotationAccounts();
        check(rows.length===2&&rows[1].instance==='https://peer.invalid'&&rows[1]._peer===true,'existing and duplicate peer stores deduplicated');
        live=false;rows=await _allAnnotationAccounts();check(rows.length===1&&reads===2,'expired peer stores disappear without creating a session');
        check(!C.state.chatSession,'read-only aggregation never opens Chat');
    }],
    ['inactive collaboration invite returns synchronous false without opening Chat',async check=>{
        passiveChatFixture();const calls=[];
        const controller=createP2pShareController({source:()=> 'source',session:open=>{calls.push(open);return null;}},
            {error(){throw Error('Unexpected invite error');},notice(){}});
        const result=controller.invite({docId:'document',mode:'edit'});
        check(result===false&&typeof result==='boolean','inactive result is a synchronous boolean');
        check(calls.length===1&&calls[0]===false,'invite inspects existing session without requesting an open');
    }],
    ['active invite retains boolean result and rejects expired sessions',async check=>{
        passiveChatFixture();const packets=[],calls=[];let live=true;
        const session={isCurrent:()=>live,resources:{peer:{id:'local'},connections:{remote:{peer:'remote',open:true,send:packet=>packets.push(packet)}}}};
        const controller=createP2pShareController({source:()=> 'source',session:open=>{calls.push(open);return session;},preview(){},
            username:()=> 'Alice',id:()=> 'id',state(){}},{error(){throw Error('Unexpected invite error');},notice(){}});
        check(controller.invite({docId:'document',mode:'read',extension:{keep:true}})===true,'active send remains synchronous true');
        check(packets.length===1&&packets[0].type==='collab-invite'&&packets[0].extension.keep===true,'existing invite payload/extensions preserved');
        live=false;check(controller.invite({docId:'other'})===false&&packets.length===1,'expired session dispatches nothing');
        check(calls.every(open=>open===false),'active-only API never asks to initialize a session');
    }],
];

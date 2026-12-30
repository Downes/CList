// Real production graph and all31 Chat scripts; common delivery, PeerJS and HTTP mocked.
const chatDemandCases=[
    ['production automatic modes omit Chat but retain common entries',async check=>{
        const plan=createFeaturePlan(chatDemandGroups),chat=chatDemandGroups.find(group=>group.id==='chat');
        check(chat.onDemand&&chat.scripts.length===31,'exact implementation group is demand-only');
        for(const [types,disabled] of [[[],[]],[null,[]],[null,null],[['Mastodon'],[]],[['Mastodon'],['Mastodon']]]){
            const selected=plan.forAccountTypes(types,disabled).scripts;
            check(chat.scripts.every(url=>!selected.includes(url)),'automatic selection excludes Chat');
        }
        const common=plan.forAccountTypes([]).scripts;
        check(common.some(url=>url.startsWith('js/chat/chat-entry.js'))&&common.some(url=>url.startsWith('js/chat/dynamicp2p_share_view.js')),'menu/captured item entry stays common');
        check(common.some(url=>url.startsWith('js/services/discussions/discussions-account.js')),'directory account remains discoverable');
    }],
    ['fresh menu delivers actual Chat once and owns replacement sessions',async check=>{
        const C=window.CList={...window.CList,state:{username:'Alice',authEpoch:1},accounts:[],config:{flaskSiteUrl:'https://store.invalid'},
            keys:{USERNAME:'user',ACCESS_TOKEN:'token'},defaults:{DISCUSSIONS:'https://directory.invalid'},ui:{},isLocalMode:()=>false};
        const root=document.createElement('div');root.id='chat-section';root.style.display='none';document.body.appendChild(root);
        for(const [tag,id] of [['input','messageInput'],['button','sendButton'],['button','connectButton'],['input','peerIdInput'],['span','my-peer-id'],['div','chat-messages'],['input','discussionNameInput'],['input','discussionPublicCheckbox'],['button','advertiseDiscussionButton'],['button','endDiscussionButton']]){
            const node=document.createElement(tag);node.id=id;root.appendChild(node);
        }
        const peers=[],errors=[],delivered=[],api=[],evaluationCounts=[];
        const originals={fetch:window.fetch,Peer:window.Peer,getSiteSpecificCookie:window.getSiteSpecificCookie,
            showErrorModal:window.showErrorModal,showStatusMessage:window.showStatusMessage,sanitizeHTML:window.sanitizeHTML,
            showLeftOverlaySection:window.showLeftOverlaySection,openLeftPane:window.openLeftPane,toggleLeftOverlaySection:window.toggleLeftOverlaySection};
        window.getSiteSpecificCookie=(_url,key)=>key==='user'?'Alice':'fixture-token';
        window.fetch=async url=>{api.push(String(url));return{ok:false,status:404};};
        window.showErrorModal=message=>errors.push(message);window.showStatusMessage=message=>errors.push(message);
        window.sanitizeHTML=value=>value;window.showLeftOverlaySection=()=>root.style.display='block';window.openLeftPane=()=>{};
        window.toggleLeftOverlaySection=()=>root.style.display=root.style.display==='none'?'block':'none';
        window.Peer=class{
            constructor(){this.id=null;this.events=new Map();this.destroyed=0;peers.push(this);}
            on(name,fn){if(!this.events.has(name))this.events.set(name,new Set());this.events.get(name).add(fn);}
            off(name,fn){this.events.get(name)?.delete(fn);}
            destroy(){this.destroyed++;}connect(){throw Error('Unexpected connection');}
            async emit(name,value){for(const fn of this.events.get(name)||[])await fn(value);}
        };
        window._getFederatedAnnotationAccounts=async()=>[];
        const plan=createFeaturePlan(chatDemandGroups),chat=chatDemandGroups.find(group=>group.id==='chat'),files=new Set(chat.scripts);
        const loader=createFeatureLoader(chatDemandGroups,{loadScript:async url=>{
            delivered.push(url);if(files.has(url)){await deliverChatDemandScript(url);evaluationCounts.push(peers.length);}
        }});
        C.startup={ensureGroups:async(ids,current=()=>true)=>{if(!current())return false;await loader.loadGroups(ids);return current();}};
        try{
            await loader.loadGroups(plan.forAccountTypes([]).ids);
            check(chat.scripts.every(url=>!delivered.includes(url))&&peers.length===0,'cold automatic startup creates no Chat implementation/session');
            check(!C.chatEntryHandlers&&typeof window.getPeerAnnotationStores==='undefined','Chat APIs absent before selection');
            const annotations=await _allAnnotationAccounts();
            check(annotations.length===0&&peers.length===0,'passive discovery does not initialize Chat');
            const first=openChatFromMenu(),duplicate=openChatFromMenu();
            check(first===duplicate,'first open coalesces through common wrapper');
            const session=await first;
            check(chat.scripts.every(url=>delivered.includes(url))&&delivered.filter(url=>files.has(url)).length===31,'actual implementation delivered once');
            check(evaluationCounts.every(count=>count===0),'evaluation/registration itself never constructs PeerJS');
            check(session?.isCurrent()&&peers.length===1,'explicit opening creates one owned session');
            check(typeof C.chatEntryHandlers.share==='function'&&typeof window.sendCollabInvite==='function','real share/invite implementations register');
            check(window.sendCollabInvite({docId:'doc'})===false,'no peers still gives synchronous false');
            peers[0].id='local-peer';await peers[0].emit('open','local-peer');
            check(document.getElementById('my-peer-id').textContent==='local-peer','actual ready callback renders the advanced PeerID: '+errors.join(' / '));
            check(!document.getElementById('chat-messages').textContent.includes('local-peer'),'local PeerID is not printed in chat history');
            check(myUsername==='Anonymous','account username not disclosed after demand loading');
            const packets=[];session.resources.connections.remote={peer:'remote',open:true,send:packet=>packets.push(packet),close(){}};
            activeDiscussionName='Existing room';
            const row=document.createElement('div');row.className='status-box';row.isCListRowCurrent=()=>true;root.appendChild(row);
            const item=document.createElement('div');item.id='late-chat-share-item';item.reference={title:'Captured feed item',url:'https://item.invalid'};item.textContent='Captured excerpt';row.appendChild(item);
            await shareItemToChat(item.id);
            const shared=packets.filter(packet=>packet.type==='share');
            check(shared.length===1&&shared[0].title==='Captured feed item'&&shared[0].excerpt==='Captured excerpt','actual registered share handler dispatches captured feed item');
            check(delivered.filter(url=>files.has(url)).length===31,'feed share reuses delivered implementation');
            check(openChatFromMenu()===session&&peers.length===1,'loaded opening retains synchronous session reuse');
            toggleChatFromMenu();check(root.style.display==='none','loaded toggle hides');toggleChatFromMenu();check(root.style.display==='block','loaded toggle reopens');
            C.state.authEpoch++;const next=openChatFromMenu();
            check(next!==session&&peers.length===2&&peers[0].destroyed===1,'new auth source disposes original session before replacement');
            check(delivered.filter(url=>files.has(url)).length===31,'session replacement does not redeliver scripts');
            next.dispose();check(peers[1].destroyed===1&&window.getPeerAnnotationStores().length===0,'owned cleanup clears passive stores without reinitialization');
            check(api.every(url=>url.endsWith('/did.json'))&&!JSON.stringify(C.state).includes('fixture-token'),'only mocked identity reads; no credentials in public state');
            check(errors.length===0,'no runtime readiness errors');
        }finally{if(typeof _p2pSession!=='undefined')_p2pSession?.dispose();root.remove();Object.assign(window,originals);}
    }],
];

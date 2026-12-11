// Actual common item capture/readiness, mocked implementation and script delivery.
let previousChatItemRoot=null;
function chatItemFixture(){
    previousChatItemRoot?.remove();const root=document.createElement('div');document.body.appendChild(root);previousChatItemRoot=root;
    const row=document.createElement('div');row.className='status-box';root.appendChild(row);let rowCurrent=true,epoch=0,handler=null;
    row.isCListRowCurrent=()=>rowCurrent;
    const item=document.createElement('div');item.id='chat-entry-item';item.reference={title:'Original',url:'https://original.invalid',extension:{reply:true}};item.textContent='Original text';row.appendChild(item);
    const checkbox=document.createElement('input');checkbox.id='discussionPublicCheckbox';checkbox.checked=true;root.appendChild(checkbox);
    const pending=[],sent=[],errors=[];
    const controller=createChatItemEntry({captureItem:id=>createP2pShareView().capture(id),captureOwner:()=>{const captured=epoch;return()=>epoch===captured;},
        handler:()=>handler,prepare:current=>new Promise((resolve,reject)=>pending.push({current,resolve,reject})),error:error=>errors.push(error.message)});
    return{root,row,item,checkbox,controller,pending,sent,errors,ready:()=>handler={share:captured=>sent.push(captured)},
        change:()=>epoch++,retire:()=>rowCurrent=false};
}
const chatShareEntryCases=[
    ['unloaded hidden-chat toggle prepares through the real menu entry wrapper',async check=>{
        const pane=document.createElement('div');pane.id='chat-section';pane.style.display='none';document.body.appendChild(pane);
        const previousC=window.CList,previousSource=window.discussionsAccountSource;let prepared=0,opened=0;
        window.discussionsAccountSource=()=> 'fixture-source';
        window.CList={startup:{ensureGroups:async(groups,current)=>{prepared++;if(!current())return false;
            window.CList.chatEntryHandlers={open(){opened++;}};return groups.join()==='chat';}}};
        try{const pending=toggleChatFromMenu();check(opened===0,'no opening before readiness');await pending;
            check(prepared===1&&opened===1,'hidden unloaded toggle uses shared startup/menu readiness');}
        finally{_chatMenuEntry=null;window.CList=previousC;window.discussionsAccountSource=previousSource;pane.remove();}
    }],
    ['ready share captures detached data before handing off',async check=>{
        const f=chatItemFixture();f.ready();const pending=f.controller.share(f.item.id);
        f.item.reference.title='New title';f.item.reference.extension.reply=false;f.item.textContent='New text';f.checkbox.checked=false;await pending;
        check(f.sent.length===1&&f.pending.length===0,'loaded path dispatches once without loading');
        check(f.sent[0].reference.title==='Original'&&f.sent[0].reference.extension.reply===true,'detached reference/extensions retained');
        check(f.sent[0].text==='Original text'&&f.sent[0].public===true,'original text and visibility retained');
        f.change();check(!f.sent[0].current(),'source guard survives queued handoff');
    }],
    ['first share coalesces preparation without recapturing after delivery',async check=>{
        const f=chatItemFixture(),first=f.controller.share(f.item.id),second=f.controller.share(f.item.id);await Promise.resolve();
        check(first===second&&f.pending.length===1&&f.sent.length===0,'same pending item coalesces');
        f.item.reference={title:'Replacement',url:'https://new.invalid'};f.item.textContent='Replacement text';f.ready();f.pending[0].resolve(true);await first;
        check(f.sent.length===1&&f.sent[0].reference.url==='https://original.invalid'&&f.sent[0].text==='Original text','delivery uses original capture');
    }],
    ...['source','row','binding','detached','replaced'].map(change=>['share preparation expires on '+change,async check=>{
        const f=chatItemFixture(),pending=f.controller.share(f.item.id);await Promise.resolve();
        if(change==='source')f.change();if(change==='row')f.retire();if(change==='detached')f.row.remove();
        if(change==='binding')f.row.isCListRowCurrent=()=>true;
        if(change==='replaced'){f.item.remove();const replacement=document.createElement('div');replacement.id=f.item.id;f.row.appendChild(replacement);}
        f.ready();f.pending[0].resolve(true);await pending;
        check(f.sent.length===0&&f.errors.length===0,'obsolete item neither dispatches nor reports stale errors');
    }]),
    ['download/missing registration failures need explicit retry',async check=>{
        const f=chatItemFixture();let pending=f.controller.share(f.item.id);await Promise.resolve();f.pending[0].reject(Error('download failed'));await pending;
        check(f.errors[0]==='download failed'&&f.sent.length===0,'visible download failure');
        pending=f.controller.share(f.item.id);await Promise.resolve();f.pending[1].resolve(true);await pending;
        check(f.errors[1].includes('could not be prepared'),'missing share registration visible');
        pending=f.controller.share(f.item.id);await Promise.resolve();f.ready();f.pending[2].resolve(true);await pending;
        check(f.sent.length===1&&f.pending.length===3,'explicit retry only');
    }],
    ['selecting a different item expires the older pending selection',async check=>{
        const f=chatItemFixture(),first=f.controller.share(f.item.id);await Promise.resolve();
        const next=document.createElement('div');next.id='next-chat-item';next.reference={url:'https://next.invalid'};next.textContent='Next';f.row.appendChild(next);
        const second=f.controller.share(next.id);await Promise.resolve();f.ready();f.pending[0].resolve(true);await first;f.pending[1].resolve(true);await second;
        check(f.sent.length===1&&f.sent[0].itemId===next.id,'latest explicit item owns delivery');
    }],
    ['existing-chat menu toggle preserves its loaded hide/show path',async check=>{
        const pane=document.createElement('div');pane.id='chat-section';pane.style.display='none';document.body.appendChild(pane);
        const C=window.CList;window.CList={chatEntryHandlers:{open(){throw Error('Unexpected session initialization');}}};let toggled=0;
        const previous=window.toggleLeftOverlaySection;window.toggleLeftOverlaySection=id=>{if(id==='chat-section')toggled++;};
        try{toggleChatFromMenu();check(toggled===1,'loaded toggle does not initialize another session');}
        finally{window.CList=C;window.toggleLeftOverlaySection=previous;pane.remove();}
    }],
];

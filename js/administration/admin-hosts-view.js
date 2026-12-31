// Admin "Host agreements" view (draft host agreements §5.3.3). Renders a model; every action
// goes back through the callbacks. Remote text (names, messages, services) only via
// textContent, and always beside the host's address, because a name proves nothing.
// Explanations live in Help, not in the panel.
window.CList.ui=window.CList.ui||{};
window.CList.ui.adminHosts=(()=>{
    const TITLE='Host agreements';
    const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
    const when=seconds=>seconds?new Date(seconds*1000).toLocaleString():'unknown';
    const host=origin=>adminHostLabel(origin);
    const button=(label,action,{secondary=false,disabled=false,title=''}={})=>{const b=el('button','btn-small'+(secondary?' btn-secondary':''),label);b.disabled=disabled;if(title)b.title=title;b.onclick=action;return b;};
    // Each item is one row of three columns (host · details · buttons) that stacks only when narrow.
    const row=(node,origin)=>{node.appendChild(el('span','admin-hosts-origin',host(origin)));const details=el('span','admin-hosts-details'),actions=el('span','admin-hosts-actions');node.append(details,actions);return {details,actions};};
    const section=(panel,title,empty,items,render)=>{
        panel.appendChild(el('h4','admin-hosts-heading',title));
        if(!items.length){panel.appendChild(el('p','feed-status-message',empty));return;}
        const list=el('ul','admin-hosts-list');for(const item of items){const li=el('li','admin-hosts-item');render(li,row(li,item.issuer),item);list.appendChild(li);}panel.appendChild(list);
    };
    const note=text=>el('span','server-status-note',text);
    const servicesText=list=>list.length?list.map(s=>host(s.origin)+(s.type?' ('+s.type+')':'')).join(', '):'none listed';
    // Untrusted text a remote host supplied, marked as such.
    const claimed=(node,label,text)=>{if(!text)return;const part=el('span','admin-hosts-claimed');part.append(el('span','admin-hosts-label',label+': '),el('span','',text),el('span','admin-hosts-label',' (unverified)'));node.appendChild(part);};
    // Inspection results take a full row under the item they belong to.
    function inspection(node,result){
        if(!result)return;const box=el('div','admin-hosts-inspection');
        box.appendChild(el('div',result.metadataValid?'feed-status-message':'error-message',result.metadataValid?'Issuer metadata validates.':'Issuer metadata does not validate'+(result.metadataError?': '+result.metadataError:'.')));
        if(result.host){
            const name=el('div');claimed(name,'Name',result.host.name);if(name.children.length)box.appendChild(name);
            box.appendChild(el('div','',result.host.acceptsUs?'Already accepts your users.':'Does not accept your users yet.'));
            box.appendChild(el('div','','Services: '+servicesText(result.host.services)));
        }else box.appendChild(el('div','feed-status-message','Host document could not be read'+(result.hostError?': '+result.hostError:'.')));
        node.appendChild(box);
    }
    function sendForm(node,issuer,model,actions,label){
        const box=el('div','admin-hosts-send'),area=el('textarea','admin-hosts-message');area.maxLength=500;area.placeholder='Optional message (500 characters at most)';
        area.value=model.messages.get(issuer)||'';area.oninput=()=>actions.message(issuer,area.value);
        box.append(area,button(label,()=>actions.send(issuer),{disabled:model.busy}));node.appendChild(box);
    }
    function addForm(panel,model,actions){
        panel.appendChild(el('h4','admin-hosts-heading','Add a host'));
        const line=el('div','admin-hosts-add'),label=el('label','','Address'),input=el('input');input.id='admin-hosts-address';input.type='text';input.placeholder='kvstore.example.org';
        label.setAttribute('for',input.id);input.value=model.address;input.oninput=()=>actions.address(input.value);
        line.append(label,input,button('Inspect',()=>actions.inspect(input.value),{disabled:model.busy}));panel.appendChild(line);
        if(model.suggestions.length){
            const hints=el('div','admin-hosts-add admin-hosts-suggestions');hints.appendChild(el('span','admin-hosts-label','Suggested: '));
            for(const origin of model.suggestions)hints.appendChild(button(host(origin),()=>actions.address(host(origin),true),{secondary:true,title:'Put this address in the box'}));
            panel.appendChild(hints);
        }
        const issuer=model.inspected,result=issuer&&model.inspections.get(issuer);
        if(!result||model.data.pending.some(item=>item.issuer===issuer))return;
        const list=el('ul','admin-hosts-list'),li=el('li','admin-hosts-item'),{details,actions:buttons}=row(li,issuer);
        if(model.data.accepts.some(item=>item.issuer===issuer))details.appendChild(note('Already accepted.'));
        else buttons.appendChild(button('Accept their users',()=>actions.add(issuer),{disabled:model.busy||!result.metadataValid,title:'Let this host\'s users use your services'}));
        inspection(li,result);
        if(result.host&&!result.host.acceptsUs)sendForm(li,issuer,model,actions,'Send a request');
        list.appendChild(li);panel.appendChild(list);
    }
    // Help text: what each part of the panel holds, then the rules it keeps.
    const HELP=[
        ['What hosts are','A host is a CList installation with its own KVStore. Accepting another host lets its users use all of your services. Accepting is one-way: they accept your users only if they agree too, so after you accept a host you are offered the chance to ask them in return.'],
        ['Opening this panel','Each time it opens, the panel reloads the lists and asks your KVStore to check again which hosts accept your users; the result appears a few seconds later.'],
        ['Requests waiting for you','Hosts that asked you to accept their users. Inspect checks its metadata and services now. Approve accepts it. Decline ignores it (they are not told), and its new requests are ignored for a while; you can still accept it directly.'],
        ['Hosts you accept','Hosts whose users can use your services. Remove asks once more before it acts.'],
        ['Hosts that accept your users','Hosts that list your host, with the services each has confirmed for your users.'],
        ['Requests you sent','Where you asked, when, and the answer received.'],
        ['Add a host','Type a KVStore address and press Inspect. Nothing is contacted before that. You can then accept its users and/or send it a request with an optional message. Suggested hosts only fill in the address box.'],
    ];
    const RULES=[
        'The address is what identifies a host. Names and messages are written by the other host and are not verified.',
        'Nothing is sent to another host until you press a send button. Approving or accepting only offers the return request.',
        'Addresses must be plain https origins (https:// is assumed and not shown), and never this host.',
        'Text from other hosts is shown as plain text, never as markup.',
        'A reply that arrives after you close this panel or change account is ignored.',
        'Until stage 5, services still accept sign-ins from any KVStore; these agreements are recorded and exchanged, not yet enforced.',
    ];
    return {
        message(panel,text,{error=false,retry}={}){
            panel.textContent='';panel.appendChild(el('h3','',TITLE));panel.appendChild(el('p',error?'error-message':'feed-status-message',text));
            if(retry)panel.appendChild(button('Retry',retry));
        },
        // Stacked over the Admin modal, which stays open underneath.
        help(actions){
            const root=el('div','admin-hosts-help');root.appendChild(el('h3','',TITLE+' — Help'));
            for(const [title,text] of HELP){const p=el('p');p.append(el('strong','',title+'. '),document.createTextNode(text));root.appendChild(p);}
            root.appendChild(el('h4','','Safety rules'));
            const rules=el('ul');for(const text of RULES)rules.appendChild(el('li','',text));root.appendChild(rules);
            const doc=el('div','admin-hosts-document');
            root.append(button('Read the draft host agreements document',()=>actions.document(doc),{secondary:true}),doc);
            showStackedModal(root,{wide:true});return root;
        },
        documentMessage(node,text,error=false){node.textContent='';node.appendChild(el('p',error?'error-message':'feed-status-message',text));},
        // Content HTML, already sanitized by the caller; its relative links resolve against the document's URL.
        document(node,html,base){
            node.innerHTML=html;
            for(const link of node.querySelectorAll('a')){
                const href=link.getAttribute('href');if(!href)continue;
                try{link.href=new URL(href,base).href;}catch{link.removeAttribute('href');continue;}
                link.target='_blank';link.rel='noopener noreferrer';
            }
        },
        render(panel,model,actions){
            // A background refresh must not take the cursor out of the address box.
            const typing=document.activeElement?.id==='admin-hosts-address';
            const data=model.data;panel.textContent='';panel.appendChild(el('h3','',TITLE));
            panel.appendChild(el('p','admin-hosts-self','You are '+host(data.issuer)));
            if(model.text)panel.appendChild(el('p',model.error?'error-message':'feed-status-message',model.text));
            if(model.offer){
                const box=el('div','admin-hosts-offer'),issuer=model.offer.issuer;
                if(model.offer.alreadyAcceptsUs)box.appendChild(el('span','','Accepted. '+host(issuer)+' already accepts your users.'));
                else{
                    box.appendChild(el('span','','Accepted. Ask '+host(issuer)+' to accept your users in return?'+(model.offer.alreadyAsked?' You have asked before.':'')));
                    sendForm(box,issuer,model,actions,'Ask them in return');
                }
                box.appendChild(button('Not now',actions.dismissOffer,{secondary:true}));panel.appendChild(box);
            }
            section(panel,'Requests waiting for you','None.',data.pending,(li,{details,actions:buttons},item)=>{
                claimed(details,'Name',item.name);claimed(details,'Message',item.message);
                details.appendChild(note('Received '+when(item.receivedAt)+' · expires '+when(item.expiresAt)));
                buttons.append(button('Inspect',()=>actions.inspect(item.issuer),{disabled:model.busy,title:'Check its metadata and what it lists now'}),
                    button('Approve',()=>actions.approve(item.issuer),{disabled:model.busy}),button('Decline',()=>actions.decline(item.issuer),{secondary:true,disabled:model.busy,title:'They are not told'}));
                inspection(li,model.inspections.get(item.issuer));
            });
            section(panel,'Hosts you accept','None yet.',data.accepts,(li,{details,actions:buttons},item)=>{
                details.appendChild(note('Added '+when(item.addedAt)+(item.addedBy?' by '+item.addedBy:'')));
                if(model.confirmRemove===item.issuer){
                    details.appendChild(el('span','admin-hosts-confirm','Stop accepting its users?'));
                    buttons.append(button('Remove',()=>actions.remove(item.issuer),{disabled:model.busy}),button('Cancel',()=>actions.confirmRemove(null),{secondary:true}));
                }else buttons.appendChild(button('Remove…',()=>actions.confirmRemove(item.issuer),{secondary:true,disabled:model.busy}));
            });
            section(panel,'Hosts that accept your users','None yet.',data.acceptedBy,(li,{details},item)=>{
                claimed(details,'Name',item.name);details.appendChild(note('Services: '+servicesText(item.services)));
            });
            section(panel,'Requests you sent','None.',data.outgoing,(li,{details},item)=>{
                details.appendChild(note('Sent '+when(item.sentAt)+' · answer: '+(item.result||'none')+(item.httpStatus?' (HTTP '+item.httpStatus+')':'')));
            });
            if(data.declined.length)section(panel,'Recently declined','',data.declined,(li,{details},item)=>{
                details.appendChild(note('Declined '+when(item.declinedAt)));
            });
            addForm(panel,model,actions);
            const foot=el('div','admin-hosts-footer');foot.appendChild(button('Help',actions.help));panel.appendChild(foot);
            if(typing){const input=panel.querySelector('#admin-hosts-address');input?.focus();}
        }
    };
})();

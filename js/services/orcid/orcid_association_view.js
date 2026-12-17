// Public dashboard view. External ORCID edits happen in ORCID's own window.
function createOrcidAssociationView(container){
    const doc=container.ownerDocument||document,root=doc.createElement('section');container.appendChild(root);
    const text=(tag,value)=>{const node=doc.createElement(tag);node.textContent=value;root.appendChild(node);return node;};
    const select=doc.createElement('select');select.setAttribute('aria-label','ORCID account');root.appendChild(select);
    const sections=[];
    const summary=text('p',''),message=text('p',''),body=doc.createElement('div'),dialogue=doc.createElement('div');dialogue.hidden=true;body.hidden=true;root.append(dialogue);
    const current=()=>root.parentNode===container&&container.isConnected;
    const button=(label,run)=>{sections.push({label,content:root,onSelect:()=>{if(current()){return run();}}});};
    return {current,selected:()=>select.value,
        bind(api){select.onchange=()=>api.refresh();button('ORCID account',api.edit);
            button('Sign in / edit on ORCID',()=>api.open('edit'));button('Create an ORCID iD',()=>api.open('register'));
            button('Export ORCID Profile',()=>this.exportChoices(api.export));
            button('Display',api.display);
            button('Help',()=>this.help());
            showModal(container,{wide:true,title:'ORCID',sections});},
        accounts(rows){select.hidden=rows.length<=1;const previous=select.value;select.replaceChildren();for(const row of rows){const option=doc.createElement('option');option.value=row.key;option.textContent=row.title;select.appendChild(option);}if(rows.some(r=>r.key===previous))select.value=previous;},
        showProfile(){dialogue.hidden=true;body.hidden=true;},
        accountForm(panel,mode){panel.dataset.orcidFormMode=mode;this.dialogue(panel);},
        dialogue(node){body.hidden=true;dialogue.hidden=false;dialogue.replaceChildren(node);},
        display(){const target=window.CList.ui.view.feedContainer;const context=captureReaderSurface('orcid-profile');context.commit(()=>target.replaceChildren(...Array.from(body.childNodes,node=>node.cloneNode(true))));revealReaderPane({preserveLeft:true});container.closest('#generic-modal')?.remove();},
        help(){
            const help=doc.createElement('div'),intro=doc.createElement('p');intro.textContent='Manage your ORCID account and public researcher profile.';help.appendChild(intro);
            for(const [label,description] of [
                ['ORCID account','Add or edit your ORCID iD and CList settings, including OpenID sign-in.'],
                ['Sign in / edit on ORCID','Use ORCID sign-in and registration controls, callback guidance and developer links. Save after connecting to retain your iD.'],
                ['Create an ORCID iD','Open ORCID registration, then save the new iD in CList.'],
                ['Export ORCID Profile','Choose JSON, BibTeX summaries or a Markdown CV.'],
                ['Display','Show the loaded public profile in the Read pane.'],
                ['Help','Show these explanations.']]){
                const p=doc.createElement('p'),title=doc.createElement('strong');title.textContent=label+': ';p.append(title,doc.createTextNode(description));help.appendChild(p);
            }
            help.appendChild(createAccountHelpView('ORCID',dialogue,false));
            this.dialogue(help);
        },
        exportChoices(run){
            const content=doc.createElement('div'),heading=doc.createElement('p');heading.textContent='Export ORCID Profile';content.appendChild(heading);
            for(const [label,format] of [['JSON','json'],['BibTeX','bib'],['Markdown CV','md']]){
                const button=doc.createElement('button');button.className='btn-small btn-interior';button.textContent=label;button.onclick=()=>{if(current()&&content.isConnected)run(format);};content.appendChild(button);
            }
            this.dialogue(content);
        },
        external(url,mode){const content=doc.createElement('div'),p=doc.createElement('p'),link=doc.createElement('a');p.textContent=mode==='register'?'Register your new iD on ORCID, then enter it in your CList account.':'Sign in and update your record on the ORCID website.';link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.className='btn-small btn-interior';link.textContent=mode==='register'?'Continue to ORCID registration':'Continue to ORCID';content.append(p,link);this.dialogue(content);},
        message(value){message.textContent=value;message.hidden=!value;},
        render(profile,uri){body.replaceChildren();summary.replaceChildren();if(!profile)return;summary.append(doc.createTextNode(profile.name||''),doc.createElement('br'),doc.createTextNode(uri.replace('https://orcid.org/','')),doc.createElement('br'),doc.createElement('br'));const heading=doc.createElement('h4');heading.textContent=profile.name||uri;body.appendChild(heading);
            const link=doc.createElement('a');link.href=uri;link.textContent=uri;link.target='_blank';link.rel='noopener noreferrer';body.appendChild(link);
            const bio=doc.createElement('p');bio.textContent=profile.bio;body.appendChild(bio);
            for(const section of ['employment','education','funding','works']){const h=doc.createElement('h4');h.textContent=section;body.appendChild(h);const ul=doc.createElement('ul');body.appendChild(ul);
                for(const item of profile[section]){const li=doc.createElement('li');li.textContent=[item.title||item.role,item.organization||item.funder,item.year||item.startYear,item.endYear].filter(Boolean).join(' — ');ul.appendChild(li);}}
        }
    };
}

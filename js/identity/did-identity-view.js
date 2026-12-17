// Persistent identity inspection control, separate from mutable operation feedback.
function renderDidDocumentLink(root,url){
    const status=root.querySelector('#did-status');let links=root.querySelector('#did-document-links');
    if(!links){links=document.createElement('div');links.id='did-document-links';links.className='me-status';status.parentNode.insertBefore(links,status.nextSibling);}
    links.textContent='';links.hidden=!url;if(!url)return;
    const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='View DID document';links.appendChild(link);
}
// Identity read presentation. Legacy write controllers keep their existing handlers.
window.CList.ui.didIdentity={
    status(root,model){
        const status=root.querySelector('#did-status');status.textContent='';status.className='me-status';
        renderDidDocumentLink(root,model.kind==='published'?model.url:null);
        const line=(label,value)=>{const text=document.createElement('span');text.textContent=label;const code=document.createElement('code');code.textContent=value;status.append(text,code,document.createElement('br'));};
        if(model.kind==='published'){
            line('DID: ',model.id);if(model.alsoKnownAs.length)line('also known as: ',model.alsoKnownAs.join(', '));
        }else if(model.kind==='local'){
            line('did:key: ',model.didKey);const note=document.createElement('span');note.textContent='Stored locally only — no public DID document, since this account has no server to publish one to.';status.appendChild(note);
        }else status.textContent=model.kind==='unpublished'?'An identity key is already stored on this account (likely copied in via import) but not published on this server yet.':model.local?'No identity key yet.':'No DID registered yet.';
    },
    accounts(root,items,warnings,options={}){
        const list=root.querySelector('#account-list');list.textContent='';list.className='me-status';
        if(warnings.length){const message=document.createElement('p');message.className='error-message';message.textContent=warnings.join(' ');list.appendChild(message);}
        if(!items.length){const empty=document.createElement('p');empty.textContent='No social or blog accounts found. Add ORCID, Mastodon, Bluesky, WordPress, or Blogger accounts via the Accounts panel.';list.appendChild(empty);}
        items.forEach((item,index)=>{
            const row=document.createElement('div');row.className='account-row';const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.id='did-public-'+index;checkbox.dataset.key=item.key;checkbox.checked=options.selection?.has(item.key)?options.selection.get(item.key):item.public;checkbox.disabled=!!options.busy;checkbox.onchange=()=>options.onChange?.(item.key,checkbox.checked);
            const label=document.createElement('label');label.htmlFor=checkbox.id;const title=document.createElement('strong');title.textContent=item.title;
            const type=document.createElement('span');type.className='account-type';type.textContent=item.type;label.append(title,type);row.append(checkbox,label);list.appendChild(row);
        });
    },
    message(root,lane,text,error=false){const target=root.querySelector(lane==='identity'?'#did-status':'#account-list');target.textContent=text;target.className=error?'error-message':'me-status';},
    retry(root,lane,load){const target=root.querySelector(lane==='identity'?'#did-status':'#account-list');const button=document.createElement('button');button.className='btn btn-small';button.textContent='Retry';button.onclick=load;target.appendChild(button);},
    sections(root,active,local){
        const ids=['did-regen-help','did-remove-help','prove-identity-section','migrate-section'];if(!local)ids.push('public-accounts-section');
        ids.forEach(id=>root.querySelector('#'+id).style.display=active?'':'none');if(local){root.querySelector('#public-accounts-section').style.display='none';root.querySelector('#migrate-section').style.display='none';}
        if(!active)root.querySelector('#did-remove-help').removeAttribute('open');
    },
};

function createDidManagementView() {
    const div = document.createElement('div');
    div.className = 'kvcontainer';

    // A did:key is self-certifying — no server needed — so Local accounts can still generate and
    // hold one. What they can't have is a did:web document (no server to publish it at), so the
    // "Public Accounts" and "Migrate to New Account Server" sections (which both operate on that
    // document) are suppressed below, and the status/help text here is worded accordingly.
    const localMode = !!(window.CList.isLocalMode && window.CList.isLocalMode());

    const didExplainerHtml = localMode
        ? `A DID (Decentralized Identifier) is a unique address for your online identity that you control — not a platform. This account has no server of its own, so there's no public DID document to publish — but you can still generate a self-certifying <code>did:key</code>: an identifier fully derived from its own public key. The private key stays encrypted on this device; the <code>did:key</code> can be used to prove to accounts on real servers that they share the same identity as this one.`
        : `A DID (Decentralized Identifier) is a unique address for your online identity that you control — not a platform. It links your accounts (Mastodon, Bluesky, WordPress) into a single verifiable identity, published at a public URL others can check. Generating a key creates a cryptographic keypair: the private key stays encrypted in your account here; the public key is published so others can confirm content or connections really come from you.`;
    const regenHelpHtml = localMode
        ? `Regenerating creates a brand-new keypair, replacing your old one. There's no public DID document to update, but any "Prove Same Identity" link to other accounts made using the old key will stop working, since the key itself has changed.`
        : `Regenerating creates a brand-new keypair, replacing your old one. Your DID address stays the same and your linked accounts are preserved, but your public key changes. Anyone who cached your old key will need to re-fetch your DID document. Do this only if you suspect your private key has been compromised.`;
    const removeHelpHtml = localMode
        ? `This will permanently delete your locally-stored identity key. There is no public DID document to remove — this account has no server. You can generate a new identity key at any time, but it will be a completely different key with no relationship to the old one.`
        : `This will permanently delete your identity key and remove your DID document from its public URL. Anyone who has linked to your DID will get a 404. You can generate a new DID at any time, but it will have a new key and a fresh identity. If you do, anyone who linked to your DID will get your new public key automatically the next time they resolve it — DID resolution always fetches fresh from the URL.`;

    div.innerHTML = `
        <button class="btn-small back-btn" id="did-back-btn">&#8592; Back</button>

        <div class="me-section">
            <button class="btn-small" id="orcid-open-btn">ORCID</button>
            <div id="orcid-tools"></div>
        </div>

        <div class="me-section" id="public-accounts-section" style="display:none;">
            <h3>Also Known As</h3>
            <p>ORCID is included as a profile link in alsoKnownAs. Checked accounts are listed in your public DID document and discoverable by others. Click 'Update DID' to register your list in your DID document. Other existing public links are retained.</p>
            <div id="account-list" class="me-status">Loading…</div>
            <div class="kv-action-buttons">
                <button class="btn-small kv-action-btn kv-save-btn" id="did-update-btn">Update DID</button>
            </div>
        </div>

        <div class="me-section">
            <h3>Decentralized Identity (DID)</h3>
            <details class="did-help">
                <summary>What is this?</summary>
                <p>${didExplainerHtml}</p>
            </details>
            <div id="did-status" class="me-status">Checking…</div>
            <div id="did-document-links" class="me-status" hidden></div>
            <div class="kv-action-buttons">
                <button class="btn-small kv-action-btn kv-save-btn" id="did-btn">Generate Identity Key</button>
            </div>
            <details class="did-help" id="did-regen-help" style="display:none;">
                <summary>What does regenerating do?</summary>
                <p>${regenHelpHtml}</p>
            </details>
            <details class="did-help did-remove" id="did-remove-help" style="display:none;">
                <summary>Remove DID…</summary>
                <p>${removeHelpHtml}</p>
                <div class="kv-action-buttons">
                    <button class="btn-small kv-action-btn kv-delete-btn" id="did-remove-btn">Yes, remove my DID</button>
                </div>
            </details>
        </div>

        <div class="me-section" id="prove-identity-section" style="display:none;">
            <h3>Prove Same Identity</h3>
            <details class="did-help">
                <summary>What is this?</summary>
                <p>A did:key is self-certifying: the public key is the identifier. If an account on another server publishes the same did:key as this one, you can prove it's the same identity by signing a challenge with this account's private key and checking the signature against that account's publicly-published key. Nothing is sent anywhere except the signature and the challenge text — your private key never leaves this device.</p>
            </details>
            <div style="margin:0.6em 0;">
                <label>Other account's server URL</label>
                <input type="text" id="prove-other-url" placeholder="https://kvstore.downes.ca"
                    style="width:100%; box-sizing:border-box; padding:0.35em 0.5em; font-size:0.9em; border:1px solid #ccc; border-radius:4px;">
            </div>
            <div style="margin:0.6em 0;">
                <label>Username on that server</label>
                <input type="text" id="prove-other-username" placeholder="username"
                    style="width:100%; box-sizing:border-box; padding:0.35em 0.5em; font-size:0.9em; border:1px solid #ccc; border-radius:4px;">
            </div>
            <div class="kv-action-buttons">
                <button class="btn-small kv-action-btn kv-save-btn" id="prove-identity-btn">Prove Same Identity</button>
            </div>
            <div id="prove-identity-result" class="me-status"></div>
        </div>


        <div class="me-section" id="migrate-section" style="display:none;">
            <h3>Migrate to New Account Server</h3>
            <details class="did-help">
                <summary>What is this?</summary>
                <p>Move your accounts and DID identity to a different Account Server. All your credentials are exported, re-encrypted with your new server's key, and uploaded securely. Your old account is not deleted — both will exist until you delete the old one.</p>
                <p><strong>Note:</strong> The destination server must allow connections from this app's origin. Any kvstore server configured to accept requests from <code>clist.mooc.ca</code> will work.</p>
            </details>

            <button class="btn btn-small" id="migrate-open-btn">Open migration tools</button>
            <div id="migrate-tools"></div>
        </div>
    `;

    return div;
}


// Reuse the same mounted controls and controller captures in the shared modal shell.
window.CList.ui.didIdentity.dialog = function(panel) {
    if (!panel) return;
    panel.classList.remove('kvcontainer');
    panel.querySelector('#did-back-btn').hidden = true;
    panel.querySelector('#orcid-open-btn').parentElement.hidden = true;
    panel.querySelector('#migrate-section').hidden = true;
    const identity = panel.querySelector('#did-status').closest('.me-section');
    const aliases = panel.querySelector('#public-accounts-section');
    const proof = panel.querySelector('#prove-identity-section');
    const sections = [{label:'DID',content:identity}];
    if (!window.CList.isLocalMode?.()) sections.push({label:'Also Known As',content:aliases});
    sections.push({label:'Prove Same Identity',content:proof});
    showModal(panel,{wide:true,title:'DID',sections});
};

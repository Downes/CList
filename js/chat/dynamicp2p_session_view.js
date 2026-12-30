// Chat control bindings and lifecycle feedback; hiding the panel keeps its session alive.
function createP2pSessionView(doc = document) {
    const root = doc.getElementById('chat-section'), input = doc.getElementById('messageInput');
    const send = doc.getElementById('sendButton'), connect = doc.getElementById('connectButton');
    const peerInput = doc.getElementById('peerIdInput'), id = doc.getElementById('my-peer-id');
    const advanced = doc.getElementById('chat-advanced'), advancedButton = doc.getElementById('chat-advanced-button');
    const advancedClose = doc.getElementById('chat-advanced-close'), shareIdentity = doc.getElementById('chat-share-identity-on-connect'), requireSigned = doc.getElementById('chat-require-signed');
    const advancedHome = advanced?.parentNode;
    let advancedModal = null, advancedObserver = null;
    const ownsAdvancedModal = () => !!advancedModal?.isConnected
        && doc.getElementById('generic-modal') === advancedModal && advancedModal.contains(advanced);
    const alive = () => !!root?.isConnected && doc.getElementById('chat-section') === root
        && [input, send].every(node => node && root.contains(node))
        && [connect, peerInput].every(node => node && (root.contains(node) || (ownsAdvancedModal() && advanced.contains(node))));
    const closeAdvanced = () => {
        if (!advancedModal) return;
        const modal = advancedModal, owned = ownsAdvancedModal();
        const restoreFocus = owned && modal.contains(doc.activeElement);
        advancedModal = null; advancedObserver?.disconnect(); advancedObserver = null;
        advanced.hidden = true; if (shareIdentity) shareIdentity.checked = false;
        if (advancedHome && root.contains(advancedHome)) advancedHome.appendChild(advanced);
        if (owned) modal.remove();
        if (restoreFocus && advancedButton?.isConnected) advancedButton.focus();
    };
    const openAdvanced = () => {
        if (!alive() || !advanced || advancedModal || doc.getElementById('generic-modal')
            || doc.getElementById('generic-modal-stacked') || doc.getElementById('password-confirmation-modal')) return;
        advanced.hidden = false;
        showModal(advanced, { hideDefaultClose: true });
        advancedModal = doc.getElementById('generic-modal');
        if (!ownsAdvancedModal()) {
            advanced.hidden = true; advancedHome.appendChild(advanced); advancedModal = null; return;
        }
        advancedModal.setAttribute('role', 'dialog'); advancedModal.setAttribute('aria-modal', 'true');
        advancedModal.setAttribute('aria-label', 'Advanced chat');
        advancedModal.addEventListener('keydown', event => {
            if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeAdvanced(); }
            if (event.key === 'Tab') {
                const controls = [peerInput, connect, shareIdentity, requireSigned, advancedClose].filter(Boolean);
                const current = controls.indexOf(doc.activeElement);
                event.preventDefault(); controls[(current + (event.shiftKey ? controls.length - 1 : 1)) % controls.length].focus();
            }
        });
        advancedObserver = typeof MutationObserver === 'function' ? new MutationObserver(() => {
            if (!ownsAdvancedModal() || !root.isConnected) closeAdvanced();
        }) : null;
        advancedObserver?.observe(doc.body, {childList: true, subtree: true});
        peerInput.focus();
    };
    return {
        alive,
        show() { showLeftOverlaySection('chat-section'); openLeftPane(); },
        peerId(value) { if (id?.isConnected) id.textContent = value; if (!value && doc.getElementById('chat-alias')) doc.getElementById('chat-alias').value = ''; },
        error(error) { console.error('Chat session failed:', error); showErrorModal(error.message || String(error), { title: 'Chat connection failed' }); },
        clearMessage(value) { if (input.value.trim() === value) input.value = ''; },
        admissionStatus(message) { showStatusMessage(message); },
        requestConnection(peerId, decide, options = {}) {
            // One incoming consent prompt at a time; never replace another dialog.
            if (doc.getElementById('chat-connection-request') || doc.getElementById('generic-modal-stacked')
                || doc.getElementById('password-confirmation-modal')) return null;
            const stacked = !!doc.getElementById('generic-modal');
            const modalId = stacked ? 'generic-modal-stacked' : 'generic-modal';
            const previousFocus = doc.activeElement;
            const content = doc.createElement('div'); content.id = 'chat-connection-request';
            const title = doc.createElement('h3'); title.textContent = options.outgoing ? 'Host accepted your request' : 'Incoming chat request';
            const text = doc.createElement('p'); text.style.overflowWrap = 'anywhere'; text.textContent = options.proof ? 'Unverified public identity: ' + options.proof.did : 'Anonymous peer ' + peerId + ' requests to join.';
            const accept = doc.createElement('button'), decline = doc.createElement('button');
            accept.type = decline.type = 'button';
            accept.className = decline.className = 'btn-small btn-interior';
            accept.textContent = options.outgoing ? 'Continue' : 'Accept'; decline.textContent = 'Decline';
            const choice = doc.createElement('label'), checkbox = doc.createElement('input');
            checkbox.type='checkbox'; checkbox.checked=false;
            choice.className='chat-identity-choice';
            choice.append(checkbox,doc.createTextNode(' Share my public CList identity with this peer'));
            const verify = doc.createElement('button');
            verify.type='button';verify.className='btn-small btn-interior';verify.textContent='Verify identity';
            verify.title='Read the public DID profile without credentials';
            const verification = doc.createElement('p'); verification.setAttribute('role','status');verification.hidden=true;
            // Do not render a blank status box; verification is an explicit local action.
            content.append(title,text);
            if(options.proof) content.append(verify,verification);
            if(!options.outgoing)content.appendChild(choice);
            content.append(accept,decline);
            accept.disabled=options.required===true;
            (stacked ? showStackedModal : showModal)(content, { hideDefaultClose: true });
            const modal = doc.getElementById(modalId);
            if (!modal?.contains(content)) return null;
            modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
            modal.setAttribute('aria-label', title.textContent);
            let active = true;
            const owned = () => modal.isConnected && doc.getElementById(modalId) === modal && modal.contains(content);
            let verified=false, busy=false;
            const choose = yes => {
                if (!active || (yes && (busy || (options.required && !verified)))) return;
                if(yes){accept.disabled=true;verify.disabled=true;checkbox.disabled=true;}
                return decide(yes && owned() && alive(), yes && !options.outgoing && checkbox.checked === true);
            };
            verify.onclick=async()=>{
                if(!active||!owned()||busy||verified)return;
                // Show the status line from the first click, so the result or failure reason is visible.
                busy=true;verify.disabled=true;accept.disabled=true;verification.hidden=false;verification.textContent='Verifying…';
                try {
                    const result=await options.verify();
                    if(!active||!owned())return;
                    verified=result===true;
                    verification.textContent=verified?'Verified public identity.':'Signature could not be verified.';
                    if(verified)text.textContent='Verified public identity: '+options.proof.did;
                } catch(error){if(active&&owned())verification.textContent=error.message||'Verification failed.';}
                finally{busy=false;if(active&&owned()){verify.disabled=verified;accept.disabled=!!options.required&&!verified;}}
            };
            accept.onclick = () => choose(true); decline.onclick = () => choose(false);
            modal.addEventListener('keydown', event => {
                if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); choose(false); }
                if (event.key === 'Tab') {
                    const controls=[...(options.proof?[verify]:[]),...(!options.outgoing?[checkbox]:[]),accept,decline].filter(button=>!button.disabled), index=controls.indexOf(doc.activeElement);
                    event.preventDefault(); controls[(index+(event.shiftKey?controls.length-1:1))%controls.length].focus();
                }
            });
            // Replacement/removal by another local workflow is a refusal, never consent.
            const observer = typeof MutationObserver === 'function' ? new MutationObserver(() => { if (!owned()) choose(false); }) : null;
            observer?.observe(doc.body, { childList: true, subtree: true });
            decline.focus();
            return () => {
                active = false; observer?.disconnect(); accept.onclick = decline.onclick = verify.onclick = null;
                const restoreFocus = owned() && modal.contains(doc.activeElement);
                if (owned()) modal.remove();
                if (restoreFocus && previousFocus?.isConnected) previousFocus.focus?.();
            };
        },
        bind(actions) {
            const submit = () => { const text = input.value.trim(); if (text) return actions.send(text); };
            const key = event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); return submit(); } };
            const join = () => {
                const target = peerInput.value.trim();
                if (!target) return;
                const result = actions.connect(target, undefined, shareIdentity?.checked === true);
                if (result) closeAdvanced();
                return result;
            };
            send.addEventListener('click', submit); input.addEventListener('keydown', key); connect.addEventListener('click', join);
            const policy=()=>actions.setRequireSigned(requireSigned?.checked===true);
            requireSigned?.addEventListener('change',policy);
            advancedButton?.addEventListener('click', openAdvanced); advancedClose?.addEventListener('click', closeAdvanced);
            return () => {
                send.removeEventListener('click', submit); input.removeEventListener('keydown', key); connect.removeEventListener('click', join);
                advancedButton?.removeEventListener('click', openAdvanced); advancedClose?.removeEventListener('click', closeAdvanced);
                requireSigned?.removeEventListener('change',policy);if(requireSigned)requireSigned.checked=false;
                closeAdvanced();
            };
        }
    };
}

// Own one CodeMirror/Yjs/provider set. Hidden documents remain connected.
function createLatexResourceLifecycle(deps) {
    let active = null;
    function state(phase) {
        /** @type {CListLatexResourceState} */
        const value = { phase }; deps.state(value);
    }
    function publish(op, phase) { if (active === op && deps.current(op.target)) state(phase); }
    function cleanup(op) {
        const errors = [], attempt = action => { try { action(); } catch (error) { errors.push(error); } };
        if (op.timer != null) { const timer = op.timer; op.timer = null; attempt(() => deps.clear(timer)); }
        if (op.mapObserver) { const observer = op.mapObserver; op.mapObserver = null; attempt(() => op.map.unobserve(observer)); }
        if (op.awarenessObserver) { const observer = op.awarenessObserver; op.awarenessObserver = null; attempt(() => op.provider.awareness.off('update', observer)); }
        for (const key of ['editor', 'provider', 'ydoc']) { const value = op[key]; op[key] = null; if (value) attempt(() => value.destroy()); }
        if(op.previous){const previous=op.previous;op.previous=null;attempt(()=>cleanup(previous));}
        if (errors.length) {
            const error = new AggregateError(errors, 'Could not release all LaTeX resources.');
            if (deps.current(op.target)) op.view.error('cleanup', error); else deps.log(error);
        }
    }
    function dispose() {
        if (!active) return;
        const op = active; active = null; op.closed = true; op.cancelReady?.(); deps.install(null); cleanup(op);
        if (!active && deps.current(op.target)) state('closed');
    }
    function owned(op) {
        if (!op || active !== op || op.closed) return false;
        if (!deps.current(op.target)) { dispose(); return false; }
        return true;
    }
    function presence(op) {
        if (!owned(op) || !op.provider || !deps.visible()) return;
        try { op.view.presence([...op.provider.awareness.getStates().values()]); }
        catch (error) { if (owned(op)) op.view.error('presence', error); }
    }
    return {
        start(target) {
            target.assertCurrent();const previous=(target.local||active?.target.local)?active:null,previousReferences=previous?structuredClone(deps.references?.()||[]):null;
            if(!previous)dispose();target.assertCurrent();previous?.editor?.suspend?.(true);
            const op = active = { target, previous, view: deps.view(target), closed: false, status: target.local?'local':'connecting…' };
            const { Y, HocuspocusProvider, EditorView, EditorState, keymap, lineNumbers, highlightActiveLine,
                syntaxHighlighting, defaultHighlightStyle, StreamLanguage, stex, defaultKeymap, yUndoManagerKeymap, yCollab } = target.modules;
            try {
                op.view.status(op.status); publish(op, 'connecting'); deps.clearReferences();
                op.ydoc = target.local?target.modules.createLatexProjectDocument(Y,target.seed,{allowNameConflicts:true}):new Y.Doc(); op.map = op.ydoc.getMap('clist_refs');
                const deferredMount=typeof target.modules.mountLatexProjectEditor==='function';
                let resolveReady,rejectReady;
                op.ready=new Promise((resolve,reject)=>{resolveReady=resolve;rejectReady=reject;});
                op.ready.catch(()=>{}); // Replacement may dispose a resource before its caller starts awaiting it.
                op.cancelReady=()=>rejectReady(new Error('The LaTeX document connection expired.'));
                const fail=error=>{rejectReady(error);if(active===op){const previous=op.previous;op.previous=null;active=previous;op.closed=true;previous?.editor?.suspend?.(false);deps.install(previous);cleanup(op);if(previousReferences){deps.clearReferences();previousReferences.forEach(ref=>deps.pushReference(ref));}if(deps.current(target)){state('error');op.view.error('project',error);}}};
                const mount=async()=>{
                    if(!owned(op)||op.mounted)return;op.mounted=true;
                    try{
                        if(deferredMount)op.editor=target.modules.mountLatexProjectEditor({document:op.ydoc,modules:target.modules,element:target.element,awareness:op.provider?.awareness||null,readOnly:target.mode==='read',isCurrent:()=>owned(op),onContentChanged:()=>deps.contentChanged?.(op),onNativeChanged:()=>deps.nativeChanged?.(op)});
                        if(!op.editor){const text=op.ydoc.getText('latex-source');
                            op.editor = new EditorView({ parent: target.element, state: EditorState.create({ doc: text.toString(), extensions: [
                                lineNumbers(), highlightActiveLine(), syntaxHighlighting(defaultHighlightStyle), StreamLanguage.define(stex),
                                keymap.of([...yUndoManagerKeymap, ...defaultKeymap]), yCollab(text, op.provider.awareness),
                                EditorView.editable.of(target.mode !== 'read'), EditorView.lineWrapping,
                            ] }) });
                        }
                        if(op.editor.ready)await op.editor.ready;
                        if(!owned(op)||target.acceptCurrent?.()===false)throw new Error('LaTeX editor expired during construction.');
                        if(target.references){for(const ref of target.references||[]){if(ref.url)op.map.set(ref.url,JSON.stringify(ref));deps.pushReference(ref);}}
                        deps.install(op);
                        if(op.previous){const previous=op.previous;op.previous=null;previous.closed=true;cleanup(previous);}op.timer=deps.schedule(()=>presence(op),200);resolveReady(op);
                    }catch(error){fail(error);}
                };
                op.mapObserver = event => {
                    if (!owned(op) || !deps.visible()) return;
                    for (const url of event.keysChanged) {
                        if (!owned(op) || !deps.visible()) return;
                        try { const json = op.map.get(url); if (json) deps.pushReference(JSON.parse(json)); }
                        catch (error) { if (owned(op)) op.view.error('reference update', error); }
                    }
                };
                op.map.observe(op.mapObserver);
                if(target.local){mount().catch(error=>deps.log(error));return op;}
                op.provider = new HocuspocusProvider({ url: target.wsUrl, name: target.docId, document: op.ydoc, token: target.token,
                    parameters: { ...(target.authentication === 'invitation' ? {} : {kvstoreUrl: target.storeUrl}),
                        ...(target.mode === 'read' ? { mode: 'read' } : {}) },
                    onStatus: ({ status }) => {
                        if (!owned(op) || typeof status !== 'string') return;
                        op.status = status; if (deps.visible()) op.view.status(status);
                        publish(op, ['connected', 'connecting', 'disconnected'].includes(status) ? status : 'connecting');
                    },
                    onSynced: ({state:synced}) => {if(synced&&deferredMount)Promise.resolve().then(mount).catch(error=>deps.log(error));},
                    onAuthenticationFailed: () => { if (owned(op)) {const error=new Error('LaTeX authentication failed. Check your login and reopen the document.');fail(error);} },
                });
                target.assertCurrent(); if (!owned(op)) throw new Error('LaTeX connection expired during construction.');
                op.provider.awareness.setLocalStateField('user', { name: target.username, color: target.color });
                op.awarenessObserver = () => presence(op); op.provider.awareness.on('update', op.awarenessObserver);
                if(!deferredMount){mount();if(!owned(op))throw new Error('LaTeX editor failed to initialize.');}
                return op;
            } catch (error) {
                if (active === op) {active=op.previous;op.previous=null;op.closed=true;active?.editor?.suspend?.(false);deps.install(active);if(previousReferences){deps.clearReferences();previousReferences.forEach(ref=>deps.pushReference(ref));}}
                cleanup(op);
                if (!active && deps.current(target)) state('error');
                throw error;
            }
        },
        owned: () => owned(active), dispose,
        snapshot() { return owned(active) ? active : null; },
        refresh() { presence(active); },
        rebind() {
            if (!owned(active) || !deps.visible()) return;
            active.view = deps.view(active.target); active.view.status(active.status); presence(active);
        },
    };
}
function currentLatexResourceTarget(target) {
    const state = window.CList.state;
    return target.storeUrl === window.CList.config.flaskSiteUrl && target.username === (state.username && state.username !== 'none' ? state.username : 'Anonymous')
        && target.epoch === state.authEpoch && (target.authentication === 'invitation' ? target.accountToken : target.token) === (getSiteSpecificCookie(target.storeUrl, window.CList.keys.ACCESS_TOKEN) || 'anonymous')
        && target.root?.isConnected && target.element?.isConnected && target.root.contains(target.element)
        && target.root === document.getElementById('latexDiv') && target.element === document.getElementById('cm-editor');
}

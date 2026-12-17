function createCollabOpeningController(deps, view) {
    let version = 0, active = null;
    return {
        open(kind, input, callerCurrent = () => true) {
            let target;
            try { target = normalizeCollabOpening(kind, input); }
            catch (error) { view.error(error); return Promise.resolve(false); }
            const key = JSON.stringify(target);
            if (active?.key === key && active.current()) return active.promise;
            const id = ++version, source = deps.capture();
            const current = () => id === version && callerCurrent() && deps.current(source);
            const phase = value => {
                /** @type {CListCollabOpeningState} */
                const state = { phase: value, busy: value === 'opening' }; if (current()) deps.state(state);
            };
            const operation = { key, current, promise: null }; active = operation;
            // Defer effects until the duplicate lock owns its promise.
            operation.promise = Promise.resolve().then(async () => {
                if (!current()) return false;
                phase('opening');
                let feedbackCurrent = current;
                try {
                    const selected = await deps.select(current);
                    const owned = () => current() && selected && selected();
                    if (!owned()) { phase('cancelled'); return false; }
                    feedbackCurrent = owned;
                    await deps.connect(target, owned);
                    if (!owned()) { phase('cancelled'); return false; }
                    view.title(target); phase('ready'); return true;
                } catch (error) {
                    if (feedbackCurrent() && error.code !== 'ExpiredCollabPreparation') { phase('error'); view.error(error); }
                    else phase('cancelled');
                    return false;
                } finally { if (active === operation) active = null; }
            });
            return operation.promise;
        },
        dispose() { version++; active = null; }
    };
}

// One accountless reader connection. Keep document/provider/proof captures private.
let sharedRichtextReader = null;
async function openSharedRichtextReader(target, deps) {
    if (!deps.current()) return false;
    if (target.mode !== 'read' || !['richtext', 'slides', 'latex'].includes(target.document?.format) ||
        !['read', 'edit'].includes(target.authorization?.role) ||
        typeof target.authorization?.token !== 'string' || !target.authorization.token.startsWith('clist-invite-v1:'))
        throw new Error('This invitation cannot open a shared document reader.');
    const source = { docId: target.docId, wsUrl: target.wsUrl, token: target.authorization.token,
        document: { ...target.document } };
    sharedRichtextReader?.dispose();
    const context = deps.capture();
    const op = { closed: false, editor: null, provider: null, document: null, view: null };
    const current = () => !op.closed && sharedRichtextReader === op && deps.current() &&
        !context.signal?.aborted && context.isCurrent() && (!op.view || op.view.current());
    op.dispose = () => {
        if (op.closed) return;
        const feedbackCurrent = current();
        op.closed = true; op.view?.linkBusy(true); op.view?.shareBusy(true); context.signal?.removeEventListener('abort', op.dispose);
        if (sharedRichtextReader === op) sharedRichtextReader = null;
        for (const name of ['editor', 'provider', 'document']) {
            const resource = op[name]; op[name] = null;
            try { resource?.destroy(); }
            catch (error) {
                console.error('Could not release shared document reader resource:', error);
                if (feedbackCurrent) op.view?.error('Some shared document reader resources could not close. Reload CList if the connection remains active.');
            }
        }
    };
    sharedRichtextReader = op; context.signal?.addEventListener('abort', op.dispose, { once: true });
    try {
        if (!current()) { op.dispose(); return false; }
        op.view = createSharedRichtextReaderView(window.CList.ui.view.feedContainer, source.document);
        op.view.status('Opening shared document…');
        if (typeof deps.copy === 'function') op.view.link(createSharedReadingLinkAction({
            current,copy:deps.copy,busy:op.view.linkBusy,status:op.view.status,error:op.view.error
        }));
        if (typeof deps.share === 'function') op.view.sharing(() => {
            if (!current()) return Promise.resolve(false);
            if (op.sharing) return op.sharing;
            op.view.shareBusy(true);
            op.sharing=Promise.resolve().then(()=>current()?deps.share(current):false)
                .catch(error=>{console.error('Could not share reading invitation:',error);if(current())op.view.error('Could not open reading-link sharing. Please try again.');return false;})
                .finally(()=>{op.sharing=null;if(current())op.view.shareBusy(false);});
            return op.sharing;
        });
        const { Editor, StarterKit, Collaboration, Link, HocuspocusProvider, Y } = await deps.load();
        const slides = source.document.format === 'slides' ? await deps.loadSlides() : null;
        const latex = source.document.format === 'latex' ? await deps.loadLatex(current) : null;
        if (!current()) { op.dispose(); return false; }
        op.document = new Y.Doc();
        const provider = new HocuspocusProvider({ url: source.wsUrl, name: source.docId, document: op.document,
            token: source.token, parameters: { mode: 'read' },
            onStatus: ({ status }) => { if (current()) op.view.status(status === 'connected' ? 'Synchronizing…' : 'Connecting…'); },
            onSynced: ({ state } = {}) => { if (current() && state !== false) {op.synced=true;op.view.status('Read-only shared document');if(latex?.waitForSync)Promise.resolve().then(()=>op.mountReader?.()).catch(error=>{console.error('Could not mount shared LaTeX project:',error);if(current())op.view.error(error.message||'Could not open the LaTeX project.');op.dispose();});} },
            onAuthenticationFailed: () => {
                if (!current()) return;
                op.view.error('Access to this shared document was refused. The invitation may have expired or been revoked.');
                op.dispose();
            } });
        if (!current()) { provider.destroy(); op.dispose(); return false; }
        op.provider = provider;
        op.mountReader=()=>{
            if(!current()||op.editor)return;
            const editor = latex ? latex.createReader(op.view.element, { document:op.document,current,Y }) : slides ? slides.createSlideReader(op.view.element, { document: op.document, Y,
            onError: text => { if (current()) op.view.error(text); } }) : new Editor({ element: op.view.element, editable: false,
            extensions: [StarterKit.configure({ history: false }), Collaboration.configure({ document: op.document }),
                Link.configure({ openOnClick: true, validate: href => /^https?:\/\//i.test(href) })] });
        if (!current()) { editor.destroy(); op.dispose(); return false; }
        op.editor = editor;
        };
        if(!latex?.waitForSync || op.synced)op.mountReader();
        deps.reveal?.();
        return true;
    } catch (error) {
        if (current()) {
            console.error('Could not open shared document reader:', error);
            op.view?.error('The shared document could not be opened. Please try the invitation again.');
        }
        op.dispose(); return false;
    }
}

// Forward only the original reading invitation. No grant or owner API is involved.
function createSharedReadingLinkAction(deps) {
    let pending = null;
    return () => {
        if (!deps.current()) return Promise.resolve(false);
        if (pending) return pending;
        deps.busy(true);
        pending = Promise.resolve().then(async () => {
            if (!deps.current()) return false;
            const copied = await deps.copy(deps.current);
            if (copied === false) { if (deps.current()) deps.error('Could not copy the reading link. Please try again.'); return false; }
            if (!deps.current()) return false;
            deps.status('Reading link copied. Anyone holding it can read this document.'); return true;
        }).catch(error => {
            console.error('Could not copy shared reading link:',error);
            if (deps.current()) deps.error('Could not copy the reading link. Please try again.');
            return false;
        }).finally(() => { pending = null; if (deps.current()) deps.busy(false); });
        return pending;
    };
}

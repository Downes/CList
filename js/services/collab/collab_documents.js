function createCollabDocumentsController(deps, view) {
    let disposed = false, version = 0, opening = false;
    const owned = () => !disposed && deps.current() && view.alive();
    const state = (phase, count = 0) => {
        /** @type {CListCollabDocumentsState} */
        const value = { phase, count, opening }; if (owned()) deps.state(value);
    };
    const controller = {
        async load() {
            if (!owned()) return null;
            const id = ++version; opening = false; view.loading(); state('loading');
            const current = () => !disposed && version === id && deps.current();
            const assertCurrent = () => { if (!current() || !view.alive()) throw Error('The collaboration document list expired.'); };
            try {
                const result = await deps.read(deps.capture(), assertCurrent); assertCurrent();
                view.show(result.documents, async (record, rowCurrent) => {
                    if (!current() || !view.alive() || !rowCurrent() || opening) return false;
                    opening = true; view.busy(true); state('ready', result.documents.length);
                    try { const accepted=await deps.open({ ...record }, result.wsUrl, current); return accepted!==false && current(); }
                    catch (error) { if (current()) view.openError(error); return false; }
                    finally { if (current()) { opening = false; if (view.alive()) { view.busy(false); state('ready', result.documents.length); } } }
                }, deps.title);
                state(result.documents.length ? 'ready' : 'empty', result.documents.length);
            } catch (error) { if (owned() && version === id) { state('error'); view.error(error, () => controller.load()); } }
            return null;
        },
        dispose() { disposed = true; version++; }
    };
    return controller;
}
let _collabDocuments = null;
function collabDocumentsSource() {
    return JSON.stringify([readerSession(), window.CList.state.authEpoch || 0, window.CList.accounts || [], window.CList.defaults.COLLAB]);
}
function openCollabDocuments(actions) {
    _collabDocuments?.dispose(); const source = collabDocumentsSource();
    const controller = createCollabDocumentsController({ current: () => collabDocumentsSource() === source,
        capture() { const session = readerSession(); return { ...session, accounts: structuredClone(window.CList.accounts || []), defaultServer: window.CList.defaults.COLLAB.replace(/^http/, 'ws') }; },
        read: (snapshot, assertCurrent) => readCollabDocuments(snapshot, { assertCurrent,
            accounts: url => getAccounts(url), server: accounts => findAccountByType('Collab', { accounts })?.parsedValue.instance,
            restBase: wsUrlToRestBase, fetch: (...args) => fetch(...args) }),
        open: actions.open, title: actions.title,
        state: value => { window.CList.state.collabDocuments = value; }
    }, createCollabDocumentsView());
    _collabDocuments = controller; return controller.load();
}

async function openOwnedCollabDocument(record, server, deps) {
    const current=deps.current,assertCurrent=()=>{if(!current())throw Error('The selected document opening expired.');};
    assertCurrent();
    const selected=await deps.inspect(record,server,assertCurrent);assertCurrent();
    const format=selected.format || await deps.choose(selected,current);
    if(!format || !current())return false;
    const type={richtext:'collab',slides:'slides',latex:'latex'}[format];
    if(!type)throw Error('This document format is not supported in CList.');
    if(!await deps.prepare(type,current)||!current())return false;
    if(!await deps.mount(type)||!current())return false;
    const owned=deps.capture(type,current);
    if(!owned.current()||!await deps.review(owned.handler,owned.current,type)||!owned.current())return false;
    const target={docId:selected.id,wsUrl:server,title:selected.title,mode:'edit',owner:true,
        document:selected.document || {id:selected.id,format,title:selected.title,accessPolicy:'legacy'}};
    const accepted=await owned.handler.openSharedDocument(target,owned.current);
    if(accepted===false||!owned.current())return false;
    deps.close();return true;
}

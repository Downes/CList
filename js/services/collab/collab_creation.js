function createCollabCreationController(deps, view) {
    let version = 0, pending = null, release = null;
    const cleanup = () => { const stop = release; release = null; if (stop) stop(); };
    const controller = {
        create(kind, input, callerCurrent = () => true) {
            let model;
            try { model = deps.prepare(kind, input); }
            catch (error) { view.error(error); return Promise.resolve(false); }
            const key = JSON.stringify(model);
            if (pending?.key === key && pending.current()) return pending.promise;
            cleanup(); deps.before();
            const id = ++version, source = deps.capture(kind);
            const current = () => id === version && callerCurrent() && deps.current(source, kind);
            const state = phase => {
                /** @type {CListCollabCreationState} */
                const value = { phase, busy: phase === 'opening' }; if (current()) deps.state(value);
            };
            const job = { key, current, promise: null }; pending = job;
            job.promise = Promise.resolve().then(async () => {
                let feedbackCurrent = current;
                try {
                    if (!current()) return false;
                    view.begin?.();state('opening');
                    const selected = await deps.select(current), owned = () => current() && selected && selected();
                    if (!owned()) { state('cancelled'); return false; }
                    feedbackCurrent = owned;
                    const intent = deps.intent(), docId = await deps.expand(model.slug);
                    if (!owned() || intent !== deps.intent()) { state('cancelled'); return false; }
                    const resource = await deps.connect(docId, owned);
                    const live = () => owned() && deps.resourceCurrent(resource);
                    feedbackCurrent = live;
                    if (!live()) { state('cancelled'); return false; }
                    view.title(model);view.created?.();
                    const hasSeed = model.kind === 'chat' ? !!model.html : !!model.items.length;
                    if (hasSeed) {
                        let dirty = false, timer = null, stopped = false;
                        const changed = () => { if (!stopped) dirty = true; };
                        const stop = () => {
                            if (stopped) return; stopped = true;
                            const errors = [];
                            try { if (timer != null) deps.clear(timer); } catch (error) { errors.push(error); }
                            try { resource.editor.off('update', changed); } catch (error) { errors.push(error); }
                            if (errors.length) {
                                const error = new AggregateError(errors, 'Could not release collaboration seed controls.');
                                if (live()) view.error(error); else console.error(error);
                            }
                        };
                        resource.editor.on('update', changed); release = stop;
                        timer = deps.schedule(() => {
                            try {
                                if (stopped) return;
                                timer = null; stop(); if (release === stop) release = null;
                                if (!live()) { state('cancelled'); return; }
                                if (dirty || !resource.editor.isEmpty) { state('skipped'); return; }
                                view.seed(resource.editor, model); state('ready');
                            } catch (error) { if (live()) { state('error'); view.error(error); } }
                            finally { if (pending === job) pending = null; }
                        }, 800);
                        state('waiting');
                    } else state('ready');
                    // Capture invite dispatch separately; failure must not undo the document.
                    try { if (live()) deps.invite(source, { docId, title: model.title, mode: 'edit', server: resource.server }); }
                    catch (error) { if (live()) view.error(error); }
                    return true;
                } catch (error) {
                    if (feedbackCurrent() && error.code !== 'ExpiredCollabPreparation') { cleanup(); state('error'); view.error(error); }
                    else state('cancelled');
                    return false;
                } finally { if (pending === job && !release) pending = null; }
            });
            return job.promise;
        },
        dispose() { version++; pending = null; cleanup(); }
    };
    return controller;
}

// Review the actual Collab resource before its connection can be replaced.
async function reviewCollabCreation(deps, view) {
    const target = deps.capture();
    if (!deps.current(target)) return false;
    if (target.editor.isEmpty) return true;
    let changed = false;
    const updated = () => { changed = true; };
    const current = () => !changed && deps.current(target);
    target.editor.on('update', updated);
    try {
        const choice = await view.review(current);
        if (!current()) return false;
        if (choice === 'save') {
            const result = await deps.save(current);
            if (!current() || result?.metadataError || !['saved','downloaded'].includes(result?.status)) return false;
            view.saved(result);
            return true;
        }
        return choice === 'start';
    } finally { target.editor.off('update', updated); }
}


function createChatDocumentCreator(resolveServer) {
    return async (operation,current) => {
        const source=JSON.stringify([readerSession(),window.CList.state.authEpoch||0,window.CList.accounts||[]]);
        if(operation.source && operation.source!==source)throw Error('The original account or session changed. Review the created document before starting another operation.');
        operation.source=source;
        const initialEditor=currentEditor,initialAccount=currentEditorAccount,initialSwitch=window.CList.state.editorSwitching?.id,initialHandler=editorHandlers[currentEditor];
        const waiting=()=>current()&&currentEditor===initialEditor&&currentEditorAccount===initialAccount&&window.CList.state.editorSwitching?.id===initialSwitch&&editorHandlers[initialEditor]===initialHandler;
        let selectedGuard = null, openedResource = null;
        const assertCurrent = () => {
            if(!current() || (selectedGuard && !selectedGuard()) || (openedResource && !openedResource.current()))
                throw Error('The original Chat, editor or session changed. The operation was stopped; accepted changes were retained.');
        };
        const transport = {assertCurrent,restBase:wsUrlToRestBase,fetch:(...args)=>fetch(...args)};
        return runChatSharedDocument(operation,{
            assertCurrent,
            owner:async()=>{const session=readerSession();if(!session.token||session.token==='anonymous')throw Error('Log in before creating a shared document.');const server=await resolveServer();assertCurrent();return {server,token:session.token};},
            capabilities:server=>readCollabSharingCapabilities(server,transport),
            async select(format){
                const type={richtext:'collab',slides:'slides',latex:'latex'}[format];
                if(!await ensureEditorImplementation(type,waiting)||!waiting())return null;
                if(!await initializeEditor(type)||!current())return null;
                const handler=editorHandlers[type],account=currentEditorAccount,switchId=window.CList.state.editorSwitching?.id;
                selectedGuard=()=>currentEditor===type&&editorHandlers[type]===handler&&currentEditorAccount===account&&window.CList.state.editorSwitching?.id===switchId;
                return {type,handler};
            },
            review:async selected=>{
                const resource=selected.handler.getSharing?.();
                if(operation.document && resource?.docId===operation.docId && resource.current())return true;
                return reviewSharedInvitationDraft(selected.handler,()=>current()&&selectedGuard(),selected.type);
            },
            documentId:format=>expandDocId('chat-'+window.crypto.randomUUID(),{namespace:format==='richtext'?'':format}),id:()=>window.crypto.randomUUID(),
            async captureDraft(selected){
                const body=JSON.stringify(await selected.handler.getContent?.());assertCurrent();
                return async()=>{const latest=JSON.stringify(await selected.handler.getContent?.());assertCurrent();if(latest!==body)throw Error('The editor content changed while preparing the document. Review it before continuing.');};
            },
            readDocument:target=>readCollabV1Document(target,transport),
            createDocument:(target,payload,receipt)=>createCollabV1Document(target,payload,receipt,transport),
            async open(selected,target){
                const existing=selected.handler.getSharing?.();
                if(existing?.docId!==target.docId||!existing.current()){
                    if(!await selected.handler.openSharedDocument(target,()=>current()&&selectedGuard()))return false;
                }
                openedResource=selected.handler.getSharing?.();assertCurrent();
                if(!openedResource||openedResource.docId!==target.docId)throw Error('The shared document connection could not be confirmed.');
                return true;
            },
            proof:()=>prepareSharedInvitationProof(window.crypto),list:(target,id)=>listCollabInvitations(target,id,transport),
            createInvitation:(target,payload,receipt)=>createCollabInvitation(target,payload,receipt,transport),
            link:(server,id,secret)=>wsUrlToRestBase(server).replace(/\/$/,'')+'/share/'+encodeURIComponent(id)+'#key='+secret,
            announce:packet=>typeof window.sendCollabInvite==='function'&&window.sendCollabInvite(packet),
            unsent:packet=>{assertCurrent();if(typeof appendCollabInviteCard==='function')appendCollabInviteCard(packet,'You');showChatDocumentCreatedNotice(packet,()=>current()&&selectedGuard()&&!!openedResource?.current());},
            success:showStatusMessage
        });
    }
}

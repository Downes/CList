function createCollabCreationView(setTitle) {
    return {
        begin: () => document.getElementById('collab-creation-notice')?.remove(),
        saved(result) {
            const text = result.status === 'downloaded'
                ? 'Download started. Creating the new document…'
                : 'Document saved. Creating the new document…';
            showStatusMessage(text);
            const root = document.getElementById('collabDiv');
            if (!root) return;
            document.getElementById('collab-creation-notice')?.remove();
            const notice = document.createElement('div');notice.id = 'collab-creation-notice';
            notice.className = 'feed-status-message';notice.setAttribute('role', 'status');
            const message = document.createElement('p');message.textContent = text;
            const dismiss = document.createElement('button');dismiss.className = 'btn-small btn-secondary';
            dismiss.textContent = 'Dismiss';dismiss.onclick = () => notice.remove();
            notice.append(message, dismiss);root.insertBefore(notice, root.firstChild || null);
        },
        created() {
            const message = document.getElementById('collab-creation-notice')?.querySelector('p');
            if (message) message.textContent = message.textContent.replace('Creating the new document…', 'New document created.');
        },
        review: current => chooseCollabCreationAction(current),
        title: model => setTitle(model.slug, model.title),
        seed(editor, model) {
            const heading = '<h2>' + escapeHtml(model.title) + '</h2>';
            const body = model.kind === 'chat' ? '<blockquote>' + model.html + '</blockquote><p></p>' :
                model.items.map(item => '<p><a href="' + escapeHtml(item.url) + '">' + escapeHtml(item.title || item.url) + '</a></p>').join('');
            editor.commands.setContent(sanitizeHtml(heading + body));
            if (model.kind === 'chat') editor.commands.focus('end');
        },
        error(error) {
            document.getElementById('collab-creation-notice')?.remove();
            console.error('Collaboration document creation failed:', error);
            showErrorModal(error.message || String(error), { title: 'Could not complete collaboration document' });
        }
    };
}

function chooseCollabCreationAction(current, doc = document) {
    return new Promise(resolve => {
        const message = doc.createElement('p');
        message.textContent = 'This document has content. Start a new document, save this one first, or cancel?';
        let finished = false, observer, dialog, modal;
        const finish = choice => {
            if (finished) return; finished = true; observer?.disconnect();
            modal?.removeEventListener('keydown', onKey);
            if (doc.getElementById('generic-modal') === modal) dialog.close();
            resolve(current() ? choice : 'cancel');
        };
        dialog = buildDialogModal('Start document', message, [
            {label:'Start', onClick:() => finish('start')},
            {label:'Save', onClick:() => finish('save')},
            {label:'Cancel', secondary:true, onClick:() => finish('cancel')},
        ]);
        modal = doc.getElementById('generic-modal');
        const onKey = event => { if (event.key === 'Escape') { event.preventDefault(); finish('cancel'); } };
        modal?.addEventListener('keydown', onKey);
        if (typeof MutationObserver === 'function') {
            observer = new MutationObserver(() => { if (doc.getElementById('generic-modal') !== modal) finish('cancel'); });
            observer.observe(doc.body, {childList:true, subtree:true});
        }
        modal?.querySelectorAll('button')[2]?.focus();
    });
}

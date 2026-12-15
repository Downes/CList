// Shared annotation helpers; no native service registration or eager requests.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.

// ── Insert a source quote into the active editor ─────────────────────────────────────────

// Builds the {content, feedTitle} pair for a quote-insert action: the current text
// selection if there is one, else the reference's own summary, attributed via
// referenceDisplayName. HTML-capable editors get the quote escaped and wrapped for HTML;
// plain-text editors keep the quote-only behavior. The bracket citation itself is appended
// by handler.insertLink/insertLinkVia, per editor type. Shared by the arrow button
// (clistAnnotate, below) and the Alt+A "open Annotate editor" shortcut (navigation.js) so
// both quote the same way.
function _buildQuoteContent(reference, handler, capturedSelection) {
    const selectedText = capturedSelection === undefined ? (window.getSelection()?.toString().trim() || '') : capturedSelection;
    const textToQuote = selectedText || reference.summary || '';
    const attribution = referenceDisplayName(reference);
    const feedTitle = attribution;

    const supportsHtml = (handler.contentTypes || []).includes('text/html');
    const content = textToQuote
        ? (supportsHtml
            ? { type: 'text/html', value: `${escapeHtml(attribution)} wrote: "${escapeHtml(textToQuote)}"` }
            : { type: 'text/plain', value: `${attribution} wrote: "${textToQuote}"` })
        : { type: supportsHtml ? 'text/html' : 'text/plain', value: '' };

    return { content, feedTitle };
}

// Keyboard routing reuses the editor switch queue and quote formatter.
async function annotateNavigationReference(reference, selectedText, isCurrent) {
    if (!isCurrent()) return false;
    if (typeof switchToEditor !== 'function') {
        if (!window.CList.startup?.ensureGroups) throw Error('The annotation editor could not be prepared.');
        if (!await window.CList.startup.ensureGroups(['editor-framework'], isCurrent, {partial:true}) || !isCurrent()) return false;
    }
    const returnTo = currentEditor === 'annotate-edit' ? null : currentEditor;
    const switching = switchToEditor('annotate-edit');
    const switchId = window.CList.state.editorSwitching?.id;
    const success = await switching;
    if(success === false || !isCurrent() || currentEditor !== 'annotate-edit' || window.CList.state.editorSwitching?.id !== switchId) return false;
    const handler = editorHandlers['annotate-edit'];
    if(typeof handler?.insertLink !== 'function') throw new Error('The annotation editor cannot insert a source quote.');
    const {content,feedTitle} = _buildQuoteContent(reference,handler,selectedText);
    if(returnTo) _annotateReturnEditor = returnTo;
    await handler.insertLink({content,entryUrl:reference.url,feedTitle,reference:{...reference}});
    return true;
}

window.clistAnnotate = async function(itemId) {
    const el = document.getElementById(itemId);
    if (!el || !el.reference) {
        showErrorModal('No reference found for this item.', { title: 'No reference' });
        return;
    }
    const reference = el.reference;
    const handler = editorHandlers[currentEditor];
    if (typeof handler?.insertLink !== 'function') {
        showErrorModal('The active editor cannot insert a source quote.', { title: 'Cannot add text' });
        return;
    }
    const { content, feedTitle } = _buildQuoteContent(reference, handler);
    try {
        await handler.insertLink({ content, entryUrl: reference.url, feedTitle, reference: { ...reference } });
    } catch (error) {
        console.error('Could not add text to active editor:', error);
        showErrorModal('Could not add text: ' + error.message, { title: 'Cannot add text' });
        return;
    }

    if (window.innerWidth <= 768) {
        if (typeof mobShowWrite === 'function') mobShowWrite();
    } else if (typeof snapPanes === 'function' && typeof mainContent !== 'undefined' && typeof readPane !== 'undefined') {
        const ratio = readPane.getBoundingClientRect().width / mainContent.getBoundingClientRect().width;
        if (ratio > 0.65) snapPanes('left');
    }
};

window.openAnnotationEditor = function(itemId) {
    const el = document.getElementById(itemId);
    if (!el || !el.reference) {
        showErrorModal('No reference found for this item.', { title: 'No reference' });
        return;
    }
    if (typeof currentEditor !== 'undefined' && currentEditor === 'collection') {
        if (typeof window.addItemToCollectionEditor === 'function') {
            window.addItemToCollectionEditor(el.reference);
        }
        return;
    }
    pushReference({ ...el.reference });

    // Clear the active editor content
    const textarea = window.CList.ui.view.textColumn;
    if (textarea) {
        textarea.value = '';
        textarea.setSelectionRange(0, 0);
    }
    if (window.tinymce && tinymce.activeEditor) {
        tinymce.activeEditor.setContent('');
    }

    // Load empty content so the reference system registers this item
    const handler = typeof editorHandlers !== 'undefined' && editorHandlers[currentEditor];
    if (handler && typeof handler.loadContent === 'function') {
        handler.loadContent({ type: 'text/html', value: '' }, itemId);
    }

    // Show write pane if the divider is at the far right (read pane taking >65% of width)
    if (window.innerWidth <= 768) {
        if (typeof mobShowWrite === 'function') mobShowWrite();
    } else if (typeof snapPanes === 'function' && typeof mainContent !== 'undefined' && typeof readPane !== 'undefined') {
        const ratio = readPane.getBoundingClientRect().width / mainContent.getBoundingClientRect().width;
        if (ratio > 0.65) snapPanes('left');
    }
};

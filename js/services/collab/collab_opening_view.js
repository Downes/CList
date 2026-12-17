function createCollabOpeningView(setTitle) {
    return {
        title: target => setTitle(target.label, target.title),
        error(error) {
            console.error('Could not open collaboration document:', error);
            showErrorModal('Could not open collab document: ' + error.message, { title: 'Could not open collab document' });
        }
    };
}

// Reader chrome owns only text and DOM; connection credentials never enter it.
function createSharedRichtextReaderView(container, metadata) {
    const root = document.createElement('section');
    const title = document.createElement('h2'); title.textContent = metadata.title || 'Shared document';
    const status = document.createElement('p'); status.className = 'feed-status-message';
    const element = document.createElement('div'); element.className = metadata.format === 'richtext' ? 'ProseMirror' : 'shared-document-content';
    root.appendChild(title); root.appendChild(status); root.appendChild(element);
    container.replaceChildren(root);
    let linkButton = null, shareButton = null;
    return { element,
        link(action) {
            linkButton = document.createElement('button'); linkButton.className = 'btn-small btn-interior';
            linkButton.textContent = 'Copy reading link'; linkButton.title = 'Copy the invitation used to read this document';
            linkButton.onclick = action; root.insertBefore(linkButton,element);
        },
        sharing(action) {
            shareButton=document.createElement('button');shareButton.className='btn-small btn-interior';
            shareButton.textContent='Share reading link';shareButton.title='Copy or announce the reading invitation';
            shareButton.onclick=action;root.insertBefore(shareButton,element);
        },
        shareBusy: value => {if(shareButton)shareButton.disabled=value;},
        linkBusy: value => { if (linkButton) linkButton.disabled = value; },
        current: () => root.isConnected && root.parentNode === container,
        status: text => { status.className = 'feed-status-message'; status.textContent = text; },
        error: text => { status.className = 'error-message'; status.textContent = text; } };
}

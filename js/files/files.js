//  files.js  -  helper and utility functions for file management
//  Part of CList, the next generation of learning and connecting with your community
//
//  Version version 0.1 created by Stephen Downes on January 27, 2025
//
//  Copyright Stephen Downes 2025
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.
// 



// Both pickers read bytes; recognition inspects content before extension/MIME hints.
function _decideFileLoad(content, mimeType, filename) {
    return restorePostContent(content, mimeType, filename);
}
async function readLocalFileContent(file) {
    return _decideFileLoad(await file.arrayBuffer(), file.type || '', file.name);
}

async function loadFile() {
    if (window.showOpenFilePicker) {
        try {
            const [fileHandle] = await window.showOpenFilePicker();
            const file = await fileHandle.getFile();

            return await readLocalFileContent(file);
        } catch (err) {
            if (err.name === 'AbortError') return null;
            console.error("File load failed:", err);
            showErrorModal('Could not open file: ' + err.message, { title: 'File load failed' });
            return null;
        }
    } else {
       // document.getElementById('fallbackMessage').style.display = 'block';
        const fileInput = document.getElementById('fileInput');

        return new Promise(resolve => {
            fileInput.onchange = async () => {
                const file = fileInput.files[0];
                if (file) {
                    try {
                        resolve(await readLocalFileContent(file));
                    } catch (err) {
                        console.error("Fallback file load failed:", err);
                        showErrorModal('Could not open file: ' + err.message, { title: 'File load failed' });
                        resolve(null);
                    }
                } else {
                    resolve(null);
                }
            };
            fileInput.oncancel = () => resolve(null);
            fileInput.value = '';
            fileInput.click(); // Trigger the file input
        });

    }
}

function restorePostContent(content, mimeType, filename) {
    const detected = recognizeSavedContent(content, mimeType, filename);
    const metadata = detected.page || {};
    const page = { ...metadata, ...(filename ? { kind: 'file', title: filename } : {}),
        ...(metadata.title ? { documentTitle: metadata.title } : {}) };
    return { ...detected, page, recognized: true };
}

// Save

// Collects data from Write pane and packages it to save as a file or post

async function packagePost({
    forPublishing = false,
    title,
    referenceHtml,
    fileMetadata = null,
    editorHandler = null,
    content
} = {}) {
    // Get title

    const titleValue = title ?? window.CList.ui.view.writeTitle.innerText;

    // Get editor content
    const handler = editorHandler || editorHandlers[currentEditor];
    let contentValue;
    try {
        if (content !== undefined) contentValue = content;
        else if (forPublishing && typeof handler?.getPostContent === 'function') contentValue = await handler.getPostContent();
        else if (typeof handler?.getContent === 'function') contentValue = await handler.getContent();
        else throw new Error('The editor content is unavailable.');
        if (typeof contentValue !== 'string') throw new Error('The editor did not return text content.');
    } catch (error) {
        console.error('Could not prepare editor content:',error);
        showErrorModal('Could not prepare the post: '+error.message,{title:'Post preparation failed'});
        return null;
    }


    // Retrieve references HTML content
    const referenceValue = referenceHtml ??
        (document.getElementById('writeReferences')?.innerHTML || '');

    // Create the parent post div
    const postDiv = document.createElement('div');
    postDiv.id = 'post';

    // Append the title div
    const titleDiv = document.createElement('div');
    titleDiv.id = 'post-title';
    titleDiv.textContent = titleValue;
    postDiv.appendChild(titleDiv);

    // Append the content div
    const contentDiv = document.createElement('div');
    contentDiv.id = 'post-content';
    if (fileMetadata && handler?.contentTypes?.[0] === 'text/plain') contentDiv.textContent = contentValue;
    else contentDiv.innerHTML = contentValue;
    postDiv.appendChild(contentDiv);

    // Append the references div
    const referencesDiv = document.createElement('div');
    referencesDiv.id = 'post-references';
    referencesDiv.innerHTML = referenceValue; // Retrieve HTML from the target div
    postDiv.appendChild(referencesDiv);

    if (fileMetadata) {
        const metadata = document.createElement('script');
        metadata.id = 'clist-file-metadata'; metadata.type = 'application/json';
        const nativeType = (handler?.contentTypes || [])[0] === 'text/plain' ? 'text/plain' : 'text/html';
        metadata.textContent = JSON.stringify({ ...fileMetadata, content: { type: nativeType, value: contentValue } }).replace(/</g, '\\u003c');
        postDiv.appendChild(metadata);
    }

    // Return the outerHTML of the constructed post div
    return postDiv.outerHTML;
}


// Creates a status shorter than 'length'
// Uses title and/or URL if available
// Uses data from divs id = write-title and write-column

function packageStatus(charlimit, input, publishedURL) {

    let saveStatus;

    let post = processHtml(input).trim(); // No formatting

    // Combine post and publishedURL with a space if publishedURL exists
    saveStatus = post + (publishedURL ? ` ${publishedURL}` : "");

    // Check if the result exceeds the character limit
    if (saveStatus.length > charlimit) {
        // Calculate the maximum allowed length for the post
        const maxPostLength = charlimit - (publishedURL ? publishedURL.length + 1 : 0); // +1 for the space
        if (maxPostLength > 3) {
            // Shorten the post and add ellipsis
            post = post.substring(0, maxPostLength - 3) + "...";
        } else {
            // If not enough space for ellipsis, truncate without ellipsis
            post = post.substring(0, maxPostLength);
        }

        // Remove 'undefined' from the beginning of the post
        post = post.startsWith('undefined') ? post.slice('undefined'.length) : post;

        // Recombine shortened post with publishedURL
        saveStatus = post + (publishedURL ? ` ${publishedURL}` : "");
    }

    return saveStatus;

}



(function () {
    window.CList.loaders = window.CList.loaders || [];
    window.CList.loaders.push({
        label: 'Load from file',
        icon:  'upload_file',
        requiresLogin:   false,
        requiresAccount: false,
        load:  async () => await loadFile()
    });
})();

(function () {
    window.CList.savers = window.CList.savers || [];
    window.CList.savers.push({
        label: 'Save to local file',
        icon:  'save',
        requiresLogin:   false,
        requiresAccount: false,
        // Mirrors prepareLocalFile()'s (file-save-workflow.js) own raw/packaged conditions --
        // hidden for editors like 'event'/'collection' that declare contentTypes: [] and have
        // no getFileContent/fileExtension raw path, since getContent() always returns '' for
        // them and there is nothing exportable as a file.
        visible: () => {
            const handler = editorHandlers[currentEditor];
            return !!(handler && (
                typeof handler.getFileContent === 'function' ||
                handler.fileExtension ||
                (Array.isArray(handler.contentTypes) && handler.contentTypes.length)
            ));
        },
        save:  async () => await saveContent()
    });
})();


// Session-only cache of FileSystemFileHandle, keyed by the page's own urn:uuid
// id — lets a second "Save to local file" of the same resource write straight
// back to the file the user already picked instead of prompting again (which,
// on Chromium, the OS would otherwise save as a numbered copy). Only possible
// when there's a stable id to key off; an anonymous (not logged in, never
// indexed) save always goes through the picker. Lost on page reload — browsers
// don't persist file handles across reloads without IndexedDB-backed permission
// storage, which isn't implemented here.
const _localFileHandles = {};


// ── From URL loader ──────────────────────────────────────────────────────────
(function () {
    window.CList.loaders = window.CList.loaders || [];
    window.CList.loaders.push({
        label: 'From URL',
        icon:  'link',
        requiresLogin:   false,
        requiresAccount: false,
        load: async () => {
            const C = window.CList, controls = C.state?.editorControls?.id;
            const loadId = C.state?.editorLoading?.id;
            const root = C.ui.view.loadOptions;
            const owned = typeof captureEditorReadiness === 'function' ? captureEditorReadiness() : () => true;
            const current = () => window.CList === C && owned() && root === C.ui.view.loadOptions
                && root.isConnected !== false && C.state?.editorControls?.id === controls
                && C.state?.editorLoading?.id === loadId
                && !['cancelled','complete'].includes(C.state?.editorControls?.phase);
            if (typeof captureOAuthIssuerSource !== 'function') {
                if (!C.startup?.ensureGroups) throw new Error('URL loading helpers are unavailable.');
                const partial = C.startup.phase?.() === 'guest-ready';
                if (!await C.startup.ensureGroups(['oauth-shared'], current, partial ? {partial:true} : undefined) || !current()) return null;
            }
            if (!current()) return null;
            return new Promise(resolve => {
            const optionsDiv = window.CList.ui.view.loadOptions;
            optionsDiv.innerHTML = '';

            const form = document.createElement('div');
            form.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:8px 0';

            const urlInput = document.createElement('input');
            urlInput.type        = 'text';
            urlInput.placeholder = 'https://example.com/feed.rss';
            urlInput.className   = 'collection-editor-input';
            urlInput.style.width = '100%';
            form.appendChild(urlInput);

            const status = document.createElement('p');
            status.className = 'feed-status-message';
            status.style.display = 'none';
            form.appendChild(status);

            const btnRow = document.createElement('div');
            btnRow.style.cssText = 'display:flex;gap:6px';

            const loadBtn = document.createElement('button');
            loadBtn.className   = 'btn';
            loadBtn.textContent = 'Load';

            const cancelBtn = document.createElement('button');
            cancelBtn.className   = 'btn btn-secondary';
            cancelBtn.textContent = 'Cancel';
            cancelBtn.onclick     = () => {
                resolve(null);
                if (typeof populateLoadOptions === 'function') populateLoadOptions();
            };

            btnRow.appendChild(loadBtn);
            btnRow.appendChild(cancelBtn);
            form.appendChild(btnRow);
            optionsDiv.appendChild(form);
            requestAnimationFrame(() => urlInput.focus());

            async function doLoad() {
                const url = urlInput.value.trim();
                if (!url) return;

                loadBtn.disabled    = true;
                loadBtn.textContent = 'Loading…';
                status.style.display = 'block';
                status.textContent   = 'Fetching…';

                try {

                    // Routed through proxyp, not a direct fetch(url) — the target site's
                    // CORS policy blocks a raw cross-origin fetch from the browser (see
                    // /srv/apps/proxyp/CLAUDE.md). A Bearer token (logged in) or the
                    // admin-declared access key (logged out, if enabled) authorizes it.
                    const proxy = window.CList.defaults.PROXYP, source = captureOAuthIssuerSource();
                    const headers = { ...kvstoreAuthHeader(), ...(await proxypAccessKeyHeader(proxy)) };

                    if (!currentOAuthIssuerSource(source) || window.CList.defaults.PROXYP !== proxy)
                        throw new Error('The relay or account session changed. Load the URL again.');
                    const resp = await fetch(`${proxy}?${new URLSearchParams({ url })}`, { headers });
                    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
                    const contentType = resp.headers.get('Content-Type') || '';
                    const text        = await resp.text();


                    // Proxyp's convention: a reachable-but-failed upstream request still
                    // returns HTTP 200, with a JSON {"error": "..."} body instead of the
                    // real content — resp.ok alone no longer means "got the real page"
                    // once proxied, so check for that shape explicitly.
                    if (contentType.includes('application/json')) {
                        let proxypError = null;
                        try {
                            const parsed = JSON.parse(text);
                            if (parsed && typeof parsed.error === 'string') proxypError = parsed.error;
                        } catch (_) { /* not JSON, or not proxyp's error shape — fall through */ }
                        if (proxypError) throw new Error(proxypError);
                    }

                    // URL discovery no longer loads Collections; content routing retains
                    // the established full-runtime contract before recognizing/opening it.
                    const current = () => currentOAuthIssuerSource(source) && window.CList.defaults.PROXYP === proxy;
                    const content = {...recognizeSavedContent(text, contentType, url), recognized:true};
                    if (typeof prepareSharedFileRouting === 'function') {
                        if (!await prepareSharedFileRouting(content, current)) return;
                    } else if (window.CList.startup?.ensureGroups && !await window.CList.startup.ensureGroups(null, current)) return;
                    if (!current()) throw new Error('The relay or account session changed. Load the URL again.');
                    await loadSavedPage(content, null, optionsDiv, () => populateLoadOptions());
                    resolve(null);
                } catch (e) {
                    console.error('[load from URL]', e);
                    status.textContent   = 'Failed: ' + e.message;
                    loadBtn.disabled     = false;
                    loadBtn.textContent  = 'Load';
                }
            }

            loadBtn.addEventListener('click', doLoad);
            urlInput.addEventListener('keydown', e => { if (e.key === 'Enter') doLoad(); });
        });
        },
    });
})();


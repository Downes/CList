// Toolbar/modal DOM only. Async operations stay in captured controllers.
// Shown instead of a bare failure when this server has no compiler address (LATEX_COMPILE).
// Admins can go straight to Admin, where the KVStore section holds that address.
function showLatexCompilerNeeded() {
    const admin = typeof clistListedAdmin === 'function' && clistListedAdmin() && typeof playAppSettings === 'function';
    const body = document.createElement('p');
    body.textContent = 'Making a PDF needs a LaTeX compiler service, and this server does not have one set up. '
        + (admin ? 'You can connect one in Admin → KVStore (Default LaTeX Compile).'
            : 'Ask this server\'s administrator to connect one. You can still edit, save and share the source.');
    const buttons = [{label: 'OK', secondary: admin, onClick: close => close()}];
    if (admin) buttons.unshift({label: 'Open Admin', onClick: close => { close(); playAppSettings(); }});
    buildDialogModal('LaTeX compiler needed', body, buttons).buttons[0].focus();
}
function createLatexControlsView(menu) {
    menu.innerHTML = ''; const root = document.createElement('div'); menu.appendChild(root); menu.style.display = '';
    const picker = document.createElement('div'); picker.id = 'latex-doc-picker'; root.appendChild(picker);
    const input = document.createElement('input'); input.id = 'latex-doc-id'; input.type = 'hidden'; picker.appendChild(input);
    const controls = {};
    for (const [id, label, title] of [['latex-invite-btn', 'Share', 'Share this document'], ['latex-insert-bib-btn', 'Insert bibliography', 'Insert bibliography from references'], ['latex-compile-btn', 'Compile', 'Compile to PDF']]) {
        const node = document.createElement('button'); node.id = id; node.className = 'btn-small btn-interior'; node.textContent = label; node.title = title; picker.appendChild(node); controls[id] = node;
    }
    const download = document.createElement('a'); download.id = 'latex-download-link'; download.className = 'btn-small btn-interior'; download.textContent = 'Download PDF'; download.title = 'Download compiled PDF'; download.target = '_blank'; download.rel = 'noopener noreferrer'; download.style.display = 'none'; picker.appendChild(download);
    const who = document.createElement('div'); who.id = 'latex-who'; root.appendChild(who);
    const status = document.createElement('div'); status.id = 'latex-status'; root.appendChild(status);
    const actionStatus = document.createElement('div'); actionStatus.id = 'latex-action-status'; root.appendChild(actionStatus);
    const feedback = document.createElement('div'); feedback.setAttribute('role', 'status'); root.appendChild(feedback);
    const current = () => currentEditor === 'latex' && root.parentNode === menu && root.isConnected;
    function error(problem) { if (current() && problem?.code === 'latex_compiler_missing') { actionStatus.textContent = 'no compiler'; showLatexCompilerNeeded(); return; }
        if (current()) { console.error('[LaTeX controls]', problem); feedback.className = 'error-message'; feedback.textContent = problem.message || String(problem); actionStatus.textContent = 'action failed'; } }
    function invoke(action) { if (!current()) return; try { const result = action(); if (result?.catch) result.catch(error); return result; } catch (problem) { error(problem); } }
    return {
        current, input,
        bind(actions) {
            for (const [id, action] of [['latex-invite-btn', actions.share], ['latex-insert-bib-btn', actions.bibliography], ['latex-compile-btn', actions.compile]]) {
                const node = controls[id]; node.onclick = () => { if (node.parentNode === picker) return invoke(action); };
            }
            input.onkeydown = event => { if (event.key === 'Enter') { event.preventDefault(); return invoke(actions.connect); } };
        },
        busy(value) { if (current()) { controls['latex-compile-btn'].disabled = value; if (value) { actionStatus.textContent = 'compiling…'; feedback.textContent = ''; } else if (actionStatus.textContent === 'compiling…') actionStatus.textContent = 'ready'; } },
        hideDownload() { download.style.display = 'none'; download.removeAttribute('href'); },
        compiled(url) { if (current()) { download.href = url; download.style.display = ''; actionStatus.textContent = 'compiled'; } },
        error,
        share(title, links, sourceCurrent, copy) {
            const card = document.createElement('div'), heading = document.createElement('h3'); heading.textContent = 'Share “' + title + '”'; card.appendChild(heading);
            links.forEach(link => {
                const row = document.createElement('div'), label = document.createElement('p'), code = document.createElement('code'), button = document.createElement('button');
                label.textContent = link.label; code.textContent = link.url; button.className = 'btn-small btn-interior'; button.textContent = 'Copy'; row.appendChild(label); row.appendChild(code); row.appendChild(button); card.appendChild(row);
                const owned = () => current() && sourceCurrent() && card.isConnected && button.parentNode === row && row.parentNode === card;
                button.onclick = () => { if (!owned() || button.disabled) return; button.disabled = true;
                    try { return Promise.resolve(copy(link.url, owned)).catch(problem => { if (owned()) error(problem); }).finally(() => { if (owned()) button.disabled = false; }); }
                    catch (problem) { if (owned()) { error(problem); button.disabled = false; } }
                };
            }); showModal(card);
        },
    };
}

function createLatexReaderView(container, {showSource=true} = {}) {
    const doc = container.ownerDocument || document, root = doc.createElement('section');
    const source = doc.createElement('pre'); source.style.whiteSpace = 'pre-wrap'; source.setAttribute('aria-label','Read-only shared LaTeX source');
    // Name the compiler host actually configured, so the disclosure notice stays true on any server.
    const compileUrl = typeof latexCompileUrl === 'function' ? latexCompileUrl(globalThis.window?.CList?.defaults) : null;
    const compileHost = compileUrl ? new URL(compileUrl).host : null;
    const notice = doc.createElement('p'); notice.textContent = compileHost
        ? 'Optional PDF export sends this source to ' + compileHost + ' using your CList sign-in. Reading the shared source does not require sign-in.'
        : 'PDF export needs a LaTeX compiler, and this server has none set up. Reading the shared source does not require sign-in.';
    const render = doc.createElement('button'); render.className = 'btn-small btn-interior'; render.textContent = 'Export PDF'; render.title = 'Generate an optional PDF export of the current source';
    const status = doc.createElement('p'); status.className = 'feed-status-message'; status.setAttribute('aria-live','polite');
    const feedback = doc.createElement('p'); feedback.className = 'error-message';
    const download = doc.createElement('a'); download.textContent = 'Download PDF'; download.className = 'btn-small btn-interior'; download.download = 'shared-document.pdf'; download.hidden = true;
    if(showSource)root.appendChild(source);root.append(notice,render,download,status,feedback); container.appendChild(root);
    const current = () => root.isConnected && root.parentNode === container;
    return { current,
        bind: actions => { render.onclick = () => { if (current()) return actions.render(); }; },
        source: text => { if (current()) source.textContent = text; },
        freshness: text => { if (current()) status.textContent = text; },
        busy: value => { if (current()) { render.disabled = value; if (value) feedback.textContent = ''; } },
        pdf: url => { if (current()) { download.href = url; download.hidden = false; } },
        error: error => { if (!current()) return; if (error?.code === 'latex_compiler_missing') { showLatexCompilerNeeded(); return; } feedback.textContent = error.message || String(error); },
        destroy() { render.onclick = null; download.removeAttribute('href'); root.remove(); }
    };
}

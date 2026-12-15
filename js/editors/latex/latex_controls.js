// Private compile lifetime, PDF URL ownership and captured Share operations.
function createLatexControlsController(deps) {
    let view = null, generation = 0, pending = null, pdf = null;
    const state = (phase, busy) => {
        /** @type {CListLatexControlsState} */
        const value = { phase, busy }; deps.state(value);
    };
    function revoke() { if (pdf) { const old = pdf; pdf = null; try { deps.revoke(old.url); } catch (error) { deps.log(error); if (view?.current()) view.error(error); } } }
    const api = {
        bind(next) { view = next; generation++; state(pending ? 'compiling' : 'ready', !!pending); next.busy(!!pending);
            if (pdf && deps.current(pdf.source, true)) next.compiled(pdf.url); else revoke();
        },
        invalidate() { generation++; revoke(); view?.hideDownload(); },
        compile() {
            if (pending) return pending.promise;
            const source = deps.capture(), panel = view, id = generation;
            const current = () => view === panel && generation === id && panel.current() && deps.current(source, true);
            const job = pending = {};
            state('compiling', true); panel.busy(true); panel.hideDownload(); revoke();
            job.promise = Promise.resolve().then(async () => {
                if (!current()) return false;
                if (!source.token) throw new Error('Log in to compile a LaTeX document.');
                const blob = await deps.compile(source);
                if (!current()) return false;
                const url = deps.url(blob);
                if (!current()) { deps.revoke(url); return false; }
                pdf = { url, source }; panel.compiled(url); return true;
            }).catch(error => { if (pdf?.source === source) revoke(); deps.log(error); if (current()) panel.error(error); return false; })
                .finally(() => { if (pending === job) pending = null; state('ready', false); if (view?.current()) view.busy(false); });
            return job.promise;
        },
        share() {
            const source = deps.capture(), panel = view, id = generation;
            const current = () => view === panel && generation === id && panel.current() && deps.current(source, false);
            try {
                if (!current() || !source.docId) throw new Error('Join a document first before sharing.');
                const links = ['edit', 'read'].map(mode => ({ label: mode === 'edit' ? 'Co-edit link' : 'Read-only link', url: deps.link(source, mode) }));
                panel.share(source.title, links, current, (url, owned) => deps.copy(url, owned)); return true;
            } catch (error) { deps.log(error); if (panel?.current()) panel.error(error); return false; }
        },
    };
    return api;
}

// Read-only source/PDF lifetime. Never mount CodeMirror or modify the shared text.
function createLatexReaderController(deps, view) {
    const text = deps.text;
    let closed = false, pending = null, revision = 0, value = text.toString(), pdf = null;
    const current = () => !closed && deps.current() && view.current();
    function freshness() { if (current()) view.freshness(!pdf ? 'No PDF exported yet.' : pdf.revision === revision ? 'PDF export matches the current source.' : 'Source changed. This PDF export is out of date; export again to update it.'); }
    const changed = () => {
        const next = text.toString(); if (next === value) return;
        value = next; revision++;
        if (current()) { view.source(value); freshness(); }
    };
    function release(url) { if (!url) return; try { deps.revoke(url); } catch (error) { deps.log(error); if (current()) view.error(error); } }
    const api = {
        render() {
            if (pending) return pending;
            if (!current()) return Promise.resolve(false);
            const captured = {text:value,revision}; view.busy(true);
            pending = Promise.resolve().then(async () => {
                if (!current()) return false;
                const blob = await deps.compile(captured.text, current);
                if (!current()) return false;
                if (blob.type !== 'application/pdf') throw new Error('The compiler did not return a PDF.');
                const url = deps.url(blob);
                if (!current()) { release(url); return false; }
                const previous = pdf;
                try { view.pdf(url); } catch (error) { release(url); throw error; }
                pdf = {url,revision:captured.revision}; release(previous?.url); freshness(); return true;
            }).catch(error => { deps.log(error); if (current()) view.error(error); return false; })
                .finally(() => { pending = null; if (current()) view.busy(false); });
            return pending;
        },
        destroy() { if (closed) return; closed = true; text.unobserve(changed); release(pdf?.url); pdf = null; view.destroy(); }
    };
    try { view.bind(api); view.source(value); freshness(); text.observe(changed); }
    catch (error) { api.destroy(); throw error; }
    return api;
}

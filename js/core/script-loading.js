// Shared ordered classic-script transport for core and feature loading.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
function loadStartupScript(url) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url; script.async = false;
        let evaluationError = null, done = false;
        const onError = event => {
            if (event.filename && new URL(event.filename, location.href).href === script.src) {
                evaluationError = new Error('A tool could not initialize. Reload to try again.');
                evaluationError.reloadRequired = true;
            }
        };
        const finish = error => {
            if (done) return; done = true;
            clearTimeout(timer); window.removeEventListener('error', onError);
            script.onload = script.onerror = null;
            if (error) { script.remove(); reject(error); } else resolve();
        };
        window.addEventListener('error', onError);
        const timer = setTimeout(() => {
            const error = new Error('A tool took too long to load. Reload to try again.');
            error.reloadRequired = true; finish(error);
        }, 30000);
        script.onload = () => finish(evaluationError);
        script.onerror = () => finish(evaluationError || new Error('A tool could not be downloaded. Check your connection and retry.'));
        try { document.head.appendChild(script); } catch (error) { finish(error); }
    });
}

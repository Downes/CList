import { runExperiment, localServer } from './pws-client.mjs';

const button = document.getElementById('run');
const input = document.getElementById('server');
const log = document.getElementById('log');
const report = message => { log.textContent += `${message}\n`; };

button.addEventListener('click', async () => {
    let server;
    try {
        server = localServer(input.value);
        if (!globalThis.crypto?.subtle) throw new Error('WebCrypto requires a secure browser context.');
    } catch (error) {
        console.error(error);
        log.textContent = error.message;
        return;
    }
    input.disabled = true;
    button.disabled = true; // One attempt per page: do not accidentally replay an uncertain write.
    log.textContent = '';
    try {
        await runExperiment(server, report);
    } catch (error) {
        console.error(error);
        report(`STOP: ${error.message}\nInspect the test server before restarting. No automatic retries.`);
    }
});

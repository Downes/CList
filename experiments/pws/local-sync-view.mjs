import { runLocalSyncExperiment } from './local-sync.mjs';
const button = document.getElementById('run');
const input = document.getElementById('server');
const log = document.getElementById('log');
button.onclick = async () => {
    button.disabled = input.disabled = true;
    log.textContent = '';
    try {
        await runLocalSyncExperiment(input.value, line => { log.textContent += `${line}\n`; }, {
            deriveEncKey: window.deriveEncKey, encryptWithKey: window.encryptWithKey, decryptWithKey: window.decryptWithKey
        });
    } catch (error) {
        console.error(error);
        log.textContent += `STOP: ${error.message}\nInspect result before retrying. No automatic retries.`;
    }
};

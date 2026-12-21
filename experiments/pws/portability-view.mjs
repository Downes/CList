import { runPortabilityExperiment } from './portability.mjs';
const button = document.getElementById('run');
const source = document.getElementById('source');
const destination = document.getElementById('destination');
const log = document.getElementById('log');
button.onclick = async () => {
    button.disabled = source.disabled = destination.disabled = true;
    log.textContent = '';
    try {
        await runPortabilityExperiment(source.value, destination.value, line => { log.textContent += `${line}\n`; }, {
            deriveEncKey: window.deriveEncKey, encryptWithKey: window.encryptWithKey, decryptWithKey: window.decryptWithKey
        });
    } catch (error) {
        console.error(error);
        log.textContent += `STOP: ${error.message}\nInspect result before retrying. No automatic retries.`;
    }
};

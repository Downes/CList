import { localServer } from './pws-client.mjs';
import { runEncryptedKvExperiment } from './encrypted-kv.mjs';

const button = document.getElementById('run');
const input = document.getElementById('server');
const log = document.getElementById('log');
button.addEventListener('click', async () => {
    try {
        const server = localServer(input.value);
        if (!globalThis.crypto?.subtle) throw new Error('WebCrypto requires a secure browser context.');
        button.disabled = true;
        input.disabled = true;
        log.textContent = '';
        await runEncryptedKvExperiment(server, message => { log.textContent += `${message}\n`; }, {
            deriveEncKey: window.deriveEncKey, encryptWithKey: window.encryptWithKey, decryptWithKey: window.decryptWithKey
        });
    } catch (error) {
        console.error(error);
        log.textContent += `\nSTOP: ${error.message}\nInspect the test server before restarting. No automatic retries.`;
    }
});

import { runContentSharingExperiment } from './content-sharing.mjs';
const button = document.getElementById('run'), input = document.getElementById('server'), log = document.getElementById('log');
button.onclick = async () => {
    button.disabled = input.disabled = true;
    log.textContent = '';
    try { await runContentSharingExperiment(input.value, line => { log.textContent += `${line}\n`; }); }
    catch (error) { console.error(error); log.textContent += `STOP: ${error.message}\nInspect result before retrying. No automatic retries.`; }
};

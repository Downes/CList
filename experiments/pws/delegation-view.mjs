import { runDelegationExperiment } from './delegation.mjs';
const button = document.getElementById('run');
const input = document.getElementById('server');
const log = document.getElementById('log');
button.onclick = async () => {
    button.disabled = true;
    input.disabled = true;
    log.textContent = '';
    try { await runDelegationExperiment(input.value, line => { log.textContent += `${line}\n`; }); }
    catch (error) { console.error(error); log.textContent += `STOP: ${error.message}\nInspect result before retrying. No automatic retries.`; }
};

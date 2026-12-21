import { createPersistentTest, recoverPersistentTest } from './persistent-identity.mjs';

// Isolated experiment; not a CList runtime storage key.
const RECOVERY_KEY = 'clist-pws-experiment:persistent-identity:v1';
const create = document.getElementById('create');
const recover = document.getElementById('recover');
const input = document.getElementById('server');
const password = document.getElementById('password');
const state = document.getElementById('state');
const log = document.getElementById('log');
const helpers = { deriveEncKey: window.deriveEncKey, encryptWithKey: window.encryptWithKey, decryptWithKey: window.decryptWithKey };
const report = text => { log.textContent += `${text}\n`; };
const read = () => JSON.parse(localStorage.getItem(RECOVERY_KEY) || 'null');
let busy = false;
function render() {
    const exists = !!read();
    create.disabled = busy || exists;
    recover.disabled = busy || !exists;
    input.disabled = busy || exists;
    state.textContent = exists ? 'Encrypted test identity found. Recover using your original test passphrase.' : 'No test identity yet.';
}
async function run(action) {
    if (busy) return;
    busy = true;
    const passphrase = password.value;
    password.value = '';
    log.textContent = '';
    try {
        render();
        await action(passphrase);
    } catch (error) {
        console.error(error);
        report(`STOP: ${error.message}\nNo automatic retry or repeated write.`);
    } finally {
        busy = false;
        try { render(); } catch (error) { console.error(error); report(`Local recovery unavailable: ${error.message}`); }
    }
}
create.onclick = () => run(async passphrase => {
    if (read()) throw new Error('A recovery record already exists.');
    await createPersistentTest(input.value, passphrase, receipt => {
        if (read()) throw new Error('A recovery record already exists.');
        localStorage.setItem(RECOVERY_KEY, JSON.stringify(receipt));
    }, report, helpers);
});
recover.onclick = () => run(passphrase => recoverPersistentTest(read(), passphrase, report, helpers));
try { render(); } catch (error) { create.disabled = recover.disabled = true; report(`Local recovery unavailable: ${error.message}`); }

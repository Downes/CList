import { openHostedReceipt, runHostedPublishing, deleteHostedTest } from './hosted-publishing.mjs';
const run = document.getElementById('run'), remove = document.getElementById('delete'), log = document.getElementById('log');
const publicLink = document.getElementById('public');
const report = line => { log.textContent += `${line}\n`; };
let busy = false;
async function action(fn) {
    if (busy) return;
    busy = run.disabled = remove.disabled = true;
    log.textContent = '';
    let receipt;
    try { receipt = await openHostedReceipt(); await fn(receipt); }
    catch (error) { report(`STOP: ${error.message}\nInspect the result before retrying. No automatic retries.`); }
    finally { receipt?.close(); busy = run.disabled = remove.disabled = false; }
}
run.onclick = () => action(async receipt => {
    const getAdminToken = () => window.getSiteSpecificCookie('https://kvstore.mooc.ca', 'username') === 'downes' ? window.getSiteSpecificCookie('https://kvstore.mooc.ca', 'access_token') : null;
    const { page } = await runHostedPublishing({ getAdminToken, receipt, report });
    const link = document.createElement('a'); link.href = page; link.textContent = 'Open published page'; link.target = '_blank'; link.rel = 'noopener noreferrer';
    publicLink.replaceChildren(link);
});
remove.onclick = () => {
    if (!confirm('Delete the test Space saved by this experiment and all its synthetic contents?')) return;
    return action(async receipt => { await deleteHostedTest({ receipt, report }); publicLink.replaceChildren(); });
};

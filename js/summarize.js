//  summarize.js  -  Summarizes text using OpenAI's GPT-4 model
//  Part of CList, the next generation of learning and connecting with your community
//
//  Version version 0.1 created by Stephen Downes on January 27, 2025
//
//  Copyright Stephen Downes 2025
//  Licensed under Creative Commons Attribution 4.0 International https://creativecommons.org/licenses/by/4.0/
//
//  This software carries NO WARRANTY OF ANY KIND.
//  This software is provided "AS IS," and you, its user, assume all risks when using it.
// 



function summaryAccount() {
    return requireAccountWithPermission('z', "No AI account found. Add an account with permission 'z' to use summarization.");
}
function summarySource() {
    return JSON.stringify([readerSession(), readerState().requestId, window.CList.state.authEpoch || 0]);
}
async function prepareSummaryImplementation(C, current) {
    if (!current()) return null;
    if (!C.summaryImplementation) {
        if (!C.startup?.ensureGroups) throw Error('Summarization could not be prepared. Try again.');
        if (!await C.startup.ensureGroups(['summarization'], current) || !current()) return null;
    }
    if (!C.summaryImplementation) throw Error('Summarization could not be prepared. Try again.');
    return C.summaryImplementation;
}
async function summarizeText(textToSummarize, type) {
    const C = window.CList, account = {...summaryAccount()};
    if (C.summaryImplementation) return C.summaryImplementation.request(textToSummarize, type, account, {fetch:(...args)=>fetch(...args)});
    const source = JSON.stringify([readerSession(), C.state.authEpoch || 0]);
    const access = C.serviceAccess?.capture('AI');
    const current = () => {
        if (window.CList !== C || access?.current() === false || source !== JSON.stringify([readerSession(), C.state.authEpoch || 0])) return false;
        try { return JSON.stringify(account) === JSON.stringify(summaryAccount()); } catch { return false; }
    };
    const ready = await prepareSummaryImplementation(C, current);
    if (!ready || !current()) throw Error('The summary request expired. Try again from the current session.');
    return ready.request(textToSummarize, type, account, {fetch:(...args)=>fetch(...args),assertCurrent(){if(!current())throw Error('The summary request expired.');}});
}
let _summaryEntryOperation = null;
function handleSummarize(input, output, type) {
    const C = window.CList;
    if (C.summaryImplementation) { _summaryEntryOperation = null; return C.summaryImplementation.show(input, output, type); }
    const view = createSummaryView(input, output);
    let text, account, source, access;
    try {
        if (!view.alive()) return Promise.resolve(false);
        text = view.capture(); account = {...summaryAccount()};
        source = summarySource();
        access = C.serviceAccess?.capture('AI');
    } catch (error) { view.error(error); return Promise.resolve(false); }
    const owned = () => {
        if (window.CList !== C || !view.alive() || access?.current() === false || source !== summarySource()) return false;
        try { return view.capture() === text && JSON.stringify(summaryAccount()) === JSON.stringify(account); } catch { return false; }
    };
    const key = JSON.stringify([input, output, type, text, account]);
    if (_summaryEntryOperation?.key === key && _summaryEntryOperation.current()) return _summaryEntryOperation.promise;
    const operation = {key,current:null,promise:null};
    const current = operation.current = () => _summaryEntryOperation === operation && owned();
    _summaryEntryOperation = operation;
    view.pending();
    operation.promise = Promise.resolve().then(async () => {
        try {
            const ready = await prepareSummaryImplementation(C, current);
            if (!ready || !current()) return false;
            if (typeof ready.show !== 'function') throw Error('Summarization could not be prepared. Try again.');
            return await ready.show(input, output, type);
        } catch (error) { if (current()) view.error(error); return false; }
        finally { if (_summaryEntryOperation === operation) _summaryEntryOperation = null; }
    });
    return operation.promise;
}
function getInputText(input) { return summaryInputHtml(document.getElementById(input)); }

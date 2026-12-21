// survey.js — Survey editor (write-pane panel, editorHandlers registration, Post panel options)
// The Survey account definition lives in services/survey/survey-account.js.
// Part of CList, the next generation of learning and connecting with your community
//
// A survey is structured data, not an account-bound document type: this editor opens and edits
// a survey (new or loaded) with no Survey account required at all — exactly like the Text or
// Slides editor. Survey accounts (one or more, each naming a survey.mooc.ca-compatible instance)
// exist only as (a) read-pane sources, browsing a survey and its questions via survey-read.js,
// and (b) Post/Save destinations: a survey account never gates whether this editor can open.
//
// Posting a survey to an instance (the top menu's Post panel, or the generic Save panel's
// "Post to Survey account" entry below) and saving a local copy (getContent/loadContent, via
// the generic "Save to local file"/"Save to CList (local)" buttons) are independent: local
// save/load just captures or restores whatever's currently in the open form — nothing on any
// instance changes until Post is used.
//
// Depends on: utilities.js/ui.js (showStatusMessage, showErrorModal, buildDialogModal,
// findAccountsByType), editors.js (currentEditor), survey-io.js, survey-view.js (this group).
// survey-read.js (also this group) calls back into surveyAddQuestionToEditor() below.

let _surveyView = null;

// The MIME type a locally-saved survey file/page is tagged with, so file-recognition and the
// generic load picker can tell a survey export apart from any other saved JSON document.
const SURVEY_CONTENT_TYPE = 'application/vnd.clist.survey+json';

// { survey, readFields, addQuestion } while the New/Edit form is open; null before anything
// has rendered yet. getContent()/loadContent()/surveyAddQuestionToEditor() below use this to
// know whether there's a live form to serialize or mutate.
let _surveyCurrentForm = null;

// Snapshot/guard pattern (same idiom as collection-editor.js's captureCollectionDraftSource):
// any async work kicked off from the open form re-checks this before touching the DOM/form.
function _captureSurveySession() {
    const state = window.CList.state, store = window.CList.config.flaskSiteUrl;
    const snapshot = () => JSON.stringify([currentEditor, state.username, state.authEpoch, store,
        getSiteSpecificCookie(store, window.CList.keys.ACCESS_TOKEN)]);
    const source = snapshot();
    return () => source === snapshot();
}

function _surveyShowForm(survey) {
    const formApi = _surveyView.renderForm(survey);
    _surveyCurrentForm = { survey, readFields: formApi.readFields, addQuestion: formApi.addQuestion, appendDescription: formApi.appendDescription };
}

// Shows a modal letting the user pick which Survey account to post a never-posted survey to.
// Resolves to the chosen { account, parsedValue } entry, or null if the user cancels.
function _surveyChooseInstance(candidates) {
    return new Promise(resolve => {
        const body = document.createElement('div');
        candidates.forEach((entry, index) => {
            const label = document.createElement('label');
            label.style.display = 'block';
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'survey-destination';
            radio.value = String(index);
            if (index === 0) radio.checked = true;
            label.appendChild(radio);
            label.appendChild(document.createTextNode(' ' + (entry.parsedValue.title || entry.parsedValue.instance)));
            body.appendChild(label);
        });
        buildDialogModal('Choose where to post this survey', body, [
            { label: 'Post', onClick: close => {
                const checked = body.querySelector('input[name="survey-destination"]:checked');
                close();
                resolve(checked ? candidates[Number(checked.value)] : null);
            } },
            { label: 'Cancel', secondary: true, onClick: close => { close(); resolve(null); } },
        ]);
    });
}

// Posts (creates, or updates if already posted) the survey to its destination instance.
// Returns true once posted, or false if the user cancelled a destination choice or posting
// failed (an error is already shown to the user in that case). chosenInstance (from the Post
// panel's account buttons) names the destination directly; a survey that already lives on an
// instance always posts back there regardless.
async function _surveyPost(survey, fields, isCurrent, chosenInstance) {
    let instance = survey?.instance || chosenInstance;
    if (!instance) {
        const candidates = typeof findAccountsByType === 'function' ? findAccountsByType('Survey') : [];
        if (!candidates.length) {
            showErrorModal('No Survey accounts are configured. Add one in New Account to post this survey.', { title: 'Cannot post' });
            return false;
        }
        if (candidates.length === 1) {
            instance = candidates[0].parsedValue.instance;
        } else {
            const chosen = await _surveyChooseInstance(candidates);
            if (!isCurrent()) return false;
            if (!chosen) return false;
            instance = chosen.parsedValue.instance;
        }
    }
    try {
        // An instance that doesn't know "Other" would drop the choice without saying so.
        if ((fields.questions || []).some(question => question.other)
            && !(await surveyServiceFeatures(instance)).includes('other')) {
            forgetSurveyServiceFeatures(instance); // look again next time: the server may have been updated
            throw new Error(`${instance} does not support "Other: please specify" choices, or could not be reached. `
                + 'Turn that choice off, or post to another survey account.');
        }
        if (!isCurrent()) return false;
        const saved = survey?.id ? await updateSurvey(instance, survey.id, fields) : await createSurvey(instance, fields);
        if (!isCurrent()) return false;
        showStatusMessage(survey?.id ? 'Survey posted (updated).' : 'Survey posted.');
        // Keep the choice codes the account assigned, so a later edit and re-post preserves them.
        const questions = (fields.questions || []).map((question, index) => (
            { ...question, codes: saved?.questions?.[index]?.codes || question.codes }));
        _surveyShowForm({ ...survey, ...fields, questions, id: saved?.id ?? survey?.id, instance });
        return true;
    } catch (error) {
        console.error('[survey editor] post failed', error);
        if (!isCurrent()) return false;
        if (error?.status === 409) {
            showErrorModal('This survey already has responses, so its questions can no longer be edited. '
                + 'Delete the existing responses, or create a new survey instead.', { title: 'Cannot edit questions' });
        } else {
            showErrorModal(error?.message || String(error), { title: 'Could not post survey' });
        }
        return false;
    }
}

window.showSurveyEditorPanel = async function showSurveyEditorPanel(container) {
    _surveyView = createSurveyEditorView(container);
    _surveyShowForm(null);
};

async function mountSurveyEditor() {
    currentEditor = 'survey';

    const writeTagsEl = document.getElementById('write-tags');
    if (writeTagsEl) writeTagsEl.style.display = 'none';
    const writeTitleRowEl = document.getElementById('write-title-row');
    if (writeTitleRowEl) writeTitleRowEl.style.display = 'none';

    const writePaneContent = window.CList.ui.view.writePaneContent;
    let div = document.getElementById('surveyEditorDiv');
    if (!div) {
        div = document.createElement('div');
        div.id = 'surveyEditorDiv';
        writePaneContent.appendChild(div);
    }
    div.style.display = 'block';

    if (typeof window.showSurveyEditorPanel === 'function') {
        await window.showSurveyEditorPanel(div);
    } else {
        div.innerHTML = '<p class="feed-status-message">Survey editor not available.</p>';
    }
    // A file load that switches into Survey (editor wasn't already open/non-empty) stashes its
    // content as pendingContent before initialize() runs; without this, that content is silently
    // dropped and the blank new-survey form from showSurveyEditorPanel() above is left showing.
    // Same pattern as slides.js/latex.js/tinymce.js.
    if (typeof loadPredefinedContent === 'function') await loadPredefinedContent('survey');
    return true;
}

// Called from survey-read.js's per-question reader action ("add this question to the editor"):
// opens the Survey editor if it isn't already the active one, then appends the question to
// whatever survey is currently open there.
async function surveyAddQuestionToEditor(question) {
    if (currentEditor !== 'survey' || !_surveyCurrentForm) {
        if (typeof switchToEditor !== 'function') { showErrorModal('Could not open the Survey editor.', { title: 'Add question' }); return; }
        const switching = switchToEditor('survey');
        const switchId = window.CList.state.editorSwitching?.id;
        const success = await switching;
        if (success === false || window.CList.state.editorSwitching?.id !== switchId) return;
    }
    if (currentEditor !== 'survey' || !_surveyCurrentForm) {
        showErrorModal('Could not open the Survey editor.', { title: 'Add question' });
        return;
    }
    _surveyCurrentForm.addQuestion({ type: question.type, prompt: question.prompt, options: question.options || [],
        required: question.required, other: question.other, codes: question.codes });
    showStatusMessage('Question added to editor.');
}
window.surveyAddQuestionToEditor = surveyAddQuestionToEditor;

// Called from survey-read.js's per-survey reader action ("load this survey into the
// editor"): opens the Survey editor if it isn't already the active one, then replaces
// whatever's open there with the selected survey (tagging it with the instance it came
// from, so a later Post updates it in place rather than prompting for a destination).
async function surveyLoadSurveyIntoEditor(survey, instance) {
    if (currentEditor !== 'survey') {
        if (typeof switchToEditor !== 'function') { showErrorModal('Could not open the Survey editor.', { title: 'Load survey' }); return; }
        const switching = switchToEditor('survey');
        const switchId = window.CList.state.editorSwitching?.id;
        const success = await switching;
        if (success === false || window.CList.state.editorSwitching?.id !== switchId) return;
    }
    if (currentEditor !== 'survey' || !_surveyView) {
        showErrorModal('Could not open the Survey editor.', { title: 'Load survey' });
        return;
    }
    _surveyShowForm({ ...survey, instance });
}
window.surveyLoadSurveyIntoEditor = surveyLoadSurveyIntoEditor;

// "Write about this" on a survey-list row while the Survey editor is active: an empty editor
// (no survey open, or a form with no title, description or questions) just loads the survey;
// anything else asks first, so work in progress is never silently replaced.
function _surveyEditorIsEmpty() {
    if (!_surveyCurrentForm) return true;
    const fields = _surveyCurrentForm.readFields();
    return !fields.title && !String(fields.description || '').trim() && !(fields.questions || []).length;
}

async function surveyOfferLoadIntoEditor(survey, instance) {
    if (currentEditor !== 'survey' || _surveyEditorIsEmpty()) return surveyLoadSurveyIntoEditor(survey, instance);
    const body = document.createElement('p');
    body.textContent = `The Survey editor already has content. Replace it with "${survey.title || '(untitled survey)'}"?`;
    buildDialogModal('Load survey', body, [
        { label: 'Load survey', onClick: close => {
            close();
            surveyLoadSurveyIntoEditor(survey, instance).catch(error => {
                console.error('[Survey] load failed', error);
                showErrorModal(error?.message || String(error), { title: 'Could not load survey' });
            });
        } },
        { label: 'Cancel', secondary: true, onClick: close => close() },
    ]);
}
window.surveyOfferLoadIntoEditor = surveyOfferLoadIntoEditor;

// Called from editorHandlers.survey.insertLink ("Write about this" on a survey-level Read-pane
// row, not a question): opens the Survey editor if it isn't already the active one, then
// appends the quoted text to the Description field of whatever survey is currently open there —
// the survey level's only free-text field besides Title.
async function surveyAppendTextToEditor(text) {
    if (currentEditor !== 'survey' || !_surveyCurrentForm) {
        if (typeof switchToEditor !== 'function') { showErrorModal('Could not open the Survey editor.', { title: 'Add text' }); return; }
        const switching = switchToEditor('survey');
        const switchId = window.CList.state.editorSwitching?.id;
        const success = await switching;
        if (success === false || window.CList.state.editorSwitching?.id !== switchId) return;
    }
    if (currentEditor !== 'survey' || !_surveyCurrentForm) {
        showErrorModal('Could not open the Survey editor.', { title: 'Add text' });
        return;
    }
    _surveyCurrentForm.appendDescription(text);
    showStatusMessage('Text added to the survey description.');
}
window.surveyAppendTextToEditor = surveyAppendTextToEditor;

// format: discriminator file-recognition.js's _recognitionNativeJSON reads back, the same
// convention as its clist-document-v1/clist-annotation-v1 cases, so a reloaded file or
// CList (local) page is recognized as a survey again.
function _surveyGetContent() {
    if (!_surveyCurrentForm) throw new Error('Open a survey (New or Edit) to save a local copy of it.');
    const fields = _surveyCurrentForm.readFields();
    const survey = _surveyCurrentForm.survey;
    // id and instance travel together: a reloaded survey must always post back to the server
    // it actually lives on, not whichever Survey account happens to be active at reload time.
    return JSON.stringify({ format: 'clist-survey-v1',
        ...survey?.id ? { id: survey.id, instance: survey.instance } : {}, ...fields });
}

function _surveyLoadContent({ value } = {}) {
    let data;
    try { data = JSON.parse(value); } catch { data = null; }
    if (data && typeof data === 'object' && Array.isArray(data.questions)) {
        if (_surveyView) _surveyShowForm(data);
        return;
    }
    _surveyImportFile(value);
}

// Opens another system's survey file as a new draft, then lists what the conversion changed.
function _surveyImportFile(value) {
    let imported;
    try { imported = readSurveyFile(value); } catch (error) {
        console.error('[survey editor] import failed', error);
        showErrorModal(`This survey file could not be read: ${error?.message || error}`, { title: 'Could not load survey' });
        return;
    }
    if (!imported) {
        showErrorModal('This file is not a recognized survey.', { title: 'Could not load survey' });
        return;
    }
    const { survey, notes, formatName } = imported;
    if (!survey.questions.length) {
        showErrorModal(`This ${formatName} file has no questions CList can use. ${notes.join(' ')}`, { title: 'Could not load survey' });
        return;
    }
    if (!_surveyView) return;
    _surveyShowForm(survey);
    buildDialogModal('Survey imported', surveyImportBody(formatName, notes), [{ label: 'OK', onClick: close => close() }]);
}

// Save panel: "Export survey". Shows what each format changes before anything is downloaded.
function _surveyExportDialog() {
    const { survey, readFields } = _surveyCurrentForm;
    const fields = { ...(survey?.id ? { id: survey.id } : {}), ...readFields() };
    if (!fields.questions.length) throw new Error('Add at least one question before exporting this survey.');
    const view = createSurveyExportView(SURVEY_FORMATS, formatId => surveyExportNotes(formatId, fields));
    buildDialogModal('Export survey', view.body, [
        { label: 'Export', onClick: close => {
            try {
                const file = writeSurveyFile(view.format(), fields);
                const name = slugify(fields.title, { maxLength: 80, fallback: 'survey' });
                downloadBlob(new Blob([file.text], { type: file.type }), `${name}.${file.suffix}`);
                close();
                showStatusMessage('File download requested — check your downloads folder.');
            } catch (error) {
                console.error('[survey editor] export failed', error);
                showErrorModal(error?.message || String(error), { title: 'Could not export survey' });
            }
        } },
        { label: 'Cancel', secondary: true, onClick: close => close() },
    ]);
}

// ── Post as poll ──

const _SURVEY_POLL_DURATIONS = [[300, '5 minutes'], [1800, '30 minutes'], [3600, '1 hour'], [21600, '6 hours'], [43200, '12 hours'],
    [86400, '1 day'], [259200, '3 days'], [604800, '7 days'], [1209600, '14 days'], [2592000, '30 days']];

// Writable accounts whose service can run a poll (its publisher has pollLimits).
function _surveyPollAccounts() {
    if (typeof findAccountsByType !== 'function') return [];
    return Object.entries(window.CList.publishers || {}).filter(([, publisher]) => typeof publisher?.pollLimits === 'function')
        .flatMap(([type, publisher]) => findAccountsByType(type, { permission: 'w' }).map(entry => ({ ...entry, publisher })));
}

async function _surveyPostPoll({ parsedValue, publisher }) {
    if (!_surveyCurrentForm) return;
    const isCurrent = _captureSurveySession();
    const fields = _surveyCurrentForm.readFields();
    const limits = await publisher.pollLimits(parsedValue);
    if (!isCurrent()) return;
    const poll = surveyToPoll(fields, limits);
    const durations = _SURVEY_POLL_DURATIONS.filter(([seconds]) => seconds >= limits.minExpiration && seconds <= limits.maxExpiration);
    if (!durations.length) throw new Error('This server does not accept any of the poll lengths CList offers.');
    const view = createSurveyPollView(poll, durations);
    let posting = false;
    buildDialogModal(`Post as poll: ${parsedValue.title || parsedValue.instance}`, view.body, [
        { label: 'Post', onClick: async close => {
            if (posting) return;
            const { text, expiresIn } = view.read();
            if (!text) { view.showError('Enter the text of the post.'); return; }
            // same count as the publisher, which would otherwise cut the text short
            if (limits.maxCharacters && text.length > limits.maxCharacters) {
                view.showError(`This server allows ${limits.maxCharacters} characters in a post, and this has ${text.length}.`);
                return;
            }
            posting = true;
            view.showError('');
            try {
                const url = await publisher.publish(parsedValue, '', escapeHtml(text), [], {
                    poll: { options: poll.options, multiple: poll.multiple, expiresIn },
                    assertCurrent: () => { if (!isCurrent()) throw new Error('The editor or account changed, so the poll was not posted.'); },
                });
                close();
                showStatusMessage('Poll posted.');
                window.CList.ui.publishing?.notice(url ? `Poll posted: ${url}`
                    : 'The server returned no link for the poll. Check your posts before trying again.');
            } catch (error) {
                console.error('[survey editor] poll failed', error);
                view.showError(error?.message || String(error)); // the dialog stays open, keeping the text
            } finally { posting = false; }
        } },
        { label: 'Cancel', secondary: true, onClick: close => close() },
    ]);
}

// Post panel, step 1: until the survey lives on a survey account, the only destinations are
// Survey accounts (only its own instance's, once it has one). After it is posted, the usual
// destinations appear as well, and publishing there places the survey as a form (step 2).
// A survey of one choice question can also be posted as a poll, which needs no survey account.
function _surveyPostOptions() {
    if (!_surveyCurrentForm) return null;
    const survey = _surveyCurrentForm.survey;
    const posted = !!(survey?.id && survey?.instance);
    const all = typeof findAccountsByType === 'function' ? findAccountsByType('Survey') : [];
    const accounts = survey?.instance ? all.filter(entry => entry.parsedValue.instance === survey.instance) : all;
    const polls = surveyCanBePoll(_surveyCurrentForm.readFields()) ? _surveyPollAccounts() : [];
    return {
        actionsTip: (posted ? 'Update the survey on its survey account' : 'Post this survey to a survey account')
            + (polls.length ? ', or post it as a poll' : ''),
        actions: accounts.map(({ account, parsedValue }) => ({
            key: account.key,
            label: parsedValue.title || parsedValue.instance,
            icon: 'poll',
            run: async () => {
                if (!_surveyCurrentForm) return;
                const isCurrent = _captureSurveySession();
                const ok = await _surveyPost(_surveyCurrentForm.survey, _surveyCurrentForm.readFields(), isCurrent, parsedValue.instance);
                // redraw the panel so the now-posted survey offers the form destinations
                if (ok && isCurrent() && typeof populatePostOptions === 'function') populatePostOptions(window.CList.accounts);
            },
        })).concat(polls.map(entry => ({
            key: `poll:${entry.account.key}`,
            label: `Post as poll: ${entry.parsedValue.title || entry.parsedValue.instance}`,
            icon: 'ballot',
            run: () => _surveyPostPoll(entry),
        }))),
        emptyMessage: survey?.instance
            ? `No Survey account for ${survey.instance} is configured. Add one in New Account to post this survey.`
            : 'No Survey accounts are configured. Add one in New Account to post this survey.',
        standard: posted,
        standardTip: 'Or publish it as a form on a page',
    };
}

// Post panel, step 2: the form HTML for a posted survey, built from the instance's public copy
// so field names and options are exactly what it will accept. Refuses when the editor holds
// unposted changes or the survey is closed, rather than publishing a form that won't work.
async function _surveyFormForPublishing() {
    const form = _surveyCurrentForm, survey = form?.survey;
    if (!survey?.id || !survey?.instance) throw new Error('Post this survey to a survey account before publishing it as a form.');
    const fields = form.readFields();
    const server = await getPublicSurvey(survey.instance, survey.id);
    if (!server.is_open) {
        throw new Error('This survey is closed on its survey account, so a form would not accept responses. Open it for responses first.');
    }
    if (!surveyFormMatchesEditor(server, fields)) {
        throw new Error('This survey has changes that haven\'t been posted to its survey account yet. '
            + 'Post it there first, so the form matches the survey server.');
    }
    return { title: server.title || 'Survey', html: buildSurveyFormHtml(server, { instance: survey.instance }) };
}

if (typeof editorHandlers === 'undefined') {
    console.error('editorHandlers is not defined — survey.js must load after editors.js');
} else {
    editorHandlers.survey = {
        label: 'Survey',
        icon: 'poll',
        contentTypes: [SURVEY_CONTENT_TYPE],
        fileExtension: 'survey.json',
        isActive: () => currentEditor === 'survey',
        initialize: () => mountSurveyEditor(),
        getContent: _surveyGetContent,
        loadContent: _surveyLoadContent,
        // editor-menu buttons. Preview shows the draft as respondents will see it, in the Read
        // pane, posted or not; nothing is sent (survey-read.js's surveyOpenRespondForm).
        editorFunctions: {
            Preview: async () => {
                if (!_surveyCurrentForm) throw new Error('Open a survey to preview it.');
                const survey = surveyPreviewFromFields(_surveyCurrentForm.readFields());
                await surveyOpenRespondForm(async () => survey, _surveyCurrentForm.survey?.instance || '', { preview: true });
            },
        },
        // "Write about this" (annotation-quotes.js's clistAnnotate) on a Read-pane row, routed by
        // the row's referenceExtra.surveyRow (ui.js passthrough; see survey-read.js):
        //   'list'     — load the survey (asking first if the editor already has content)
        //   'question' — append the question to the open survey
        //   anything else ('content' rows, other services' items) — append the quoted text and
        //   its link to the open survey's Description. Survey's contentTypes excludes
        //   'text/html', so content.value is always plain text here.
        insertLink: async ({ content, entryUrl, reference }) => {
            if (reference?.surveyRow === 'list' && reference.survey) {
                return surveyOfferLoadIntoEditor(reference.survey, reference.instance);
            }
            if (reference?.surveyRow === 'question' && reference.question) {
                return surveyAddQuestionToEditor(reference.question);
            }
            const link = entryUrl && !String(entryUrl).startsWith('(') ? ` [${entryUrl}]` : '';
            return surveyAppendTextToEditor(`${content.value}${link}`);
        },
        // Read synchronously by populatePostOptions (publish.js) whenever the Post panel redraws.
        getPostOptions: _surveyPostOptions,
        // Standard destinations publish the survey as a form, including CListBin.
        getPublicationDraft: async ({includePageOutput} = {}) => {
            const { title, html } = await _surveyFormForPublishing();
            return { title, content: html, references: [], tags: [], localPageId: null,
                ...(includePageOutput ? {pageOutput:{type:'text/html',value:html}} : {}) };
        },
        getPublishContent: async () => ({ type: 'text/html', value: (await _surveyFormForPublishing()).html }),
    };
}

// Generic Save panel entry: "save the survey to any available survey account" — the same
// underlying post as the Post panel's account buttons, offered from the Save panel for symmetry with
// Dropbox/CList(local)/etc. Only ever visible while the Survey editor is open and at least one
// Survey account exists, since a survey can only be posted to a Survey account.
window.CList.savers ||= [];
window.CList.savers.push({
    label: 'Post to Survey account',
    icon: 'poll',
    requiresLogin: false,
    requiresAccount: false,
    visible: () => currentEditor === 'survey' && !!_surveyCurrentForm
        && typeof findAccountsByType === 'function' && findAccountsByType('Survey').length > 0,
    save: async () => {
        if (!_surveyCurrentForm) return { status: 'failed', keepOpen: true };
        const isCurrent = _captureSurveySession();
        const posted = await _surveyPost(_surveyCurrentForm.survey, _surveyCurrentForm.readFields(), isCurrent);
        return posted ? { status: 'saved' } : { status: 'cancelled', keepOpen: true };
    },
});

window.CList.savers.push({
    label: 'Export survey (LimeSurvey, SurveyJS, FHIR, Qualtrics)',
    icon: 'download',
    requiresLogin: false,
    requiresAccount: false,
    visible: () => currentEditor === 'survey' && !!_surveyCurrentForm,
    save: async () => {
        try { _surveyExportDialog(); } catch (error) {
            console.error('[survey editor] export failed', error);
            showErrorModal(error?.message || String(error), { title: 'Could not export survey' });
        }
        return { keepOpen: true };
    },
});

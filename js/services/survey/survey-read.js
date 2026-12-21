// survey-read.js — Survey reader (two levels: an account's survey list, then one survey's detail)
// Part of CList, the next generation of learning and connecting with your community
//
// Reading a Survey account lists that instance's surveys, one entry each (title only, plus a
// short plain-text description when there is one). The survey's title or its Expand button
// replaces the feed pane with that survey's detail view: a "survey content" entry (title +
// description) followed by each question as its own entry. Back (on the content entry, or
// the reader's Refresh) returns to the list.
//
// The universal "Write about this" button (annotation-quotes.js's clistAnnotate) is routed by
// the row's referenceExtra.surveyRow flag, recovered in editorHandlers.survey.insertLink:
//   'list'     — survey editor: load the survey (asks first if the editor already has content)
//   'content'  — survey editor: append the quoted text + link to the survey's description
//   'question' — survey editor: append the question to the open survey
// In any other editor every row cites "survey title + link" through the shared quote path
// (referenceExtra.summary overrides the quoted text; the attribution falls back to the feed,
// i.e. the instance, because author is left blank).
//
// Depends on: survey-io.js (this group), reader.js/ui.js (context.render/navigate, makeListing,
// buildDialogModal, showModal, showErrorModal, showStatusMessage, copyToClipboard, SafeHtml,
// sanitizeHtml), survey-view.js (createSurveyEditorView, reused here only for renderResults),
// survey.js (surveyLoadSurveyIntoEditor, surveyAddQuestionToEditor).

// Survey prompts/descriptions may carry server-sanitized HTML; row text must be plain.
function _surveyPlainText(value) {
    return String(value ?? '').replace(/<\/?(?:p|div|br|li|ul|ol|h[1-6]|blockquote)\b[^>]*>/gi, ' ').replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ').trim();
}

// Content HTML for an expand panel: sanitized when the shared sanitizer is loaded, else escaped.
function _surveyContentHtml(value) {
    return typeof window.sanitizeHtml === 'function'
        ? String(window.sanitizeHtml(String(value ?? '')))
        : escapeHtml(_surveyPlainText(value));
}

function _surveyTitle(survey) { return _surveyPlainText(survey.title) || '(untitled survey)'; }

const SURVEY_DESC_LIMIT = 200;
function _surveyTruncate(text, limit = SURVEY_DESC_LIMIT) {
    return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}\u2026` : text;
}

// Level 1: one entry per survey — title (click opens the detail view) and, when present, its
// description as plain text, truncated. No questions, counts or status here.
function _surveyNormalizeItem(survey, instance) {
    const title = _surveyTitle(survey);
    return {
        service: 'Survey',
        url: surveyShareUrl(instance, survey),
        guid: `survey:${instance}:${survey.id}`,
        title,
        desc: _surveyTruncate(_surveyPlainText(survey.description)),
        // Gives the title the shared pointer/toggle span; bindSurveyRow re-points its click
        // at the detail view instead of the (absent) expand panel.
        expandOnTitleClick: true,
        feed: instance,
        author: '',
        date: survey.updated || survey.created || '',
        survey, instance, surveyRow: 'list',
        referenceExtra: { surveyRow: 'list', survey, instance, summary: title },
    };
}

// Detail view, first entry: the survey's own content (title + full description).
function _surveyContentNormalizeItem(survey, instance) {
    const title = _surveyTitle(survey);
    const description = _surveyPlainText(survey.description);
    return {
        service: 'Survey',
        url: `${surveyShareUrl(instance, survey)}#survey`,
        guid: `survey:${instance}:${survey.id}:content`,
        title,
        desc: description,
        feed: instance,
        author: '',
        date: survey.updated || survey.created || '',
        survey, instance, surveyRow: 'content',
        referenceExtra: { surveyRow: 'content', survey, instance, url: surveyShareUrl(instance, survey),
            summary: description ? `${title}: ${description}` : title },
    };
}

// The expand panel's body: the question's full prompt plus its response options (if any).
function _surveyQuestionFullContent(question) {
    const optionsHtml = Array.isArray(question.options) && question.options.length
        ? `<ul>${question.options.map(opt => `<li>${_surveyContentHtml(opt)}</li>`).join('')}</ul>` : '';
    return new SafeHtml(`<p>${_surveyContentHtml(question.prompt || '(no prompt)')}</p>${optionsHtml}`);
}

// Detail view, one entry per question: the row shows only the prompt text, truncated; the
// shared Expand action / title click shows the full prompt and its options. url/guid carry
// the question index so each row's element ID stays unique.
function _surveyQuestionNormalizeItem(survey, instance, question, index) {
    const prompt = _surveyPlainText(question.prompt) || '(no prompt)';
    return {
        service: 'Survey',
        url: `${surveyShareUrl(instance, survey)}#q${index}`,
        guid: `survey:${instance}:${survey.id}:q${index}`,
        title: `Q${index + 1}`,
        desc: _surveyTruncate(prompt),
        full_content: _surveyQuestionFullContent(question),
        expandOnTitleClick: true,
        feed: instance,
        author: '',
        date: survey.updated || survey.created || '',
        survey, instance, question, questionIndex: index, surveyRow: 'question',
        referenceExtra: { surveyRow: 'question', question, url: surveyShareUrl(instance, survey),
            summary: `${_surveyTitle(survey)} \u2014 Q${index + 1}: ${prompt}` },
    };
}

async function _surveyLoadList(context) {
    const instance = context.account.instance;
    const surveys = await listSurveys(instance);
    if (!context.isCurrent()) return;
    await context.render(surveys, { normalize: raw => _surveyNormalizeItem(raw, instance) });
}

// Replaces the feed pane with one survey's content entry followed by its questions.
async function _surveyShowDetail(survey, instance, context) {
    if (!context.isCurrent()) return;
    const questions = Array.isArray(survey.questions) ? survey.questions : [];
    const rawItems = [{ _surveyContent: true }, ...questions.map((question, index) => ({ question, index }))];
    await context.render(rawItems, {
        normalize: raw => raw._surveyContent
            ? _surveyContentNormalizeItem(survey, instance)
            : _surveyQuestionNormalizeItem(survey, instance, raw.question, raw.index),
    });
}

// Drill-down/back go through the reader's own request runner (context.navigate), so busy
// state, ownership and stale-request guards match every other reader's in-pane navigation.
function _surveyOpenDetail(survey, instance, context) {
    return context.navigate
        ? context.navigate(next => _surveyShowDetail(survey, instance, next))
        : _surveyShowDetail(survey, instance, context);
}
function _surveyBackToList(context) {
    return context.navigate ? context.navigate(next => _surveyLoadList(next)) : _surveyLoadList(context);
}

async function _surveyViewResults(instance, survey) {
    let results;
    try { results = await getSurveyResults(instance, survey.id); }
    catch (error) {
        console.error('[Survey row] results failed', error);
        showErrorModal(error?.message || String(error), { title: 'Could not load results' });
        return;
    }
    const container = document.createElement('div');
    createSurveyEditorView(container).renderResults(survey, results, {
        onBack: () => document.getElementById('generic-modal')?.remove(),
        csvUrl: surveyExportCsvUrl(instance, survey.id),
    });
    showModal(container, { wide: true });
}

function _surveyConfirmDelete(instance, survey, row, context) {
    const body = document.createElement('p');
    body.textContent = `Delete "${survey.title || '(untitled survey)'}"? This cannot be undone.`;
    buildDialogModal('Delete survey', body, [
        { label: 'Delete', onClick: close => {
            close();
            deleteSurvey(instance, survey.id).then(() => {
                if (!context.isCurrent()) return;
                row.remove();
                showStatusMessage('Survey deleted.');
            }).catch(error => {
                console.error('[Survey row] delete failed', error);
                showErrorModal(error?.message || String(error), { title: 'Could not delete survey' });
            });
        } },
        { label: 'Cancel', secondary: true, onClick: close => close() },
    ]);
}

// Same closure-button idiom as localrss_row_view.js's localrssRowButton: real actions
// wired here, never stringified onclick HTML.
function surveyRowButton(row, context, title, icon, action) {
    const root = row.querySelector('.service-status-actions') || row.querySelector('.status-actions');
    if (!root) return null;
    const button = document.createElement('button');
    button.className = 'clist-action-btn';
    button.title = title;
    button.innerHTML = `<span class="material-icons md-18 md-light">${icon}</span>`;
    button.onclick = () => {
        if (!row.isConnected || (context?.isAccountCurrent && !context.isAccountCurrent())) return;
        try { return Promise.resolve(action(button)).catch(error => { console.error('[Survey row]', error); showStatusMessage(error?.message || String(error)); }); }
        catch (error) { console.error('[Survey row]', error); showStatusMessage(error?.message || String(error)); }
    };
    root.appendChild(button);
    return button;
}

function bindSurveyRow(item, row, context) {
    const { survey, instance } = item;
    if (item.surveyRow === 'question') {
        if (item._hasExpandableContent) surveyRowButton(row, context, 'Expand', 'zoom_out_map', () => toggleEntryExpanded(row.querySelector('.statusSpecific')?.id));
        surveyRowButton(row, context, 'Add this question to the open survey editor', 'playlist_add', () => surveyAddQuestionToEditor(item.question));
        return;
    }
    if (item.surveyRow === 'content') {
        surveyRowButton(row, context, 'Back to survey list', 'arrow_back', () => _surveyBackToList(context));
        surveyRowButton(row, context, 'Load into editor', 'edit', () => surveyLoadSurveyIntoEditor(survey, instance));
        return;
    }
    // Survey list entry: the title and Expand both open the detail view (replacing the list).
    const titleToggle = row.querySelector('.entry-title-toggle');
    if (titleToggle) titleToggle.onclick = () => {
        if (!row.isConnected || (context?.isAccountCurrent && !context.isAccountCurrent())) return;
        Promise.resolve(_surveyOpenDetail(survey, instance, context)).catch(error => {
            console.error('[Survey row] open failed', error);
            showErrorModal(error?.message || String(error), { title: 'Could not open survey' });
        });
    };
    surveyRowButton(row, context, 'Expand', 'zoom_out_map', () => _surveyOpenDetail(survey, instance, context));
    surveyRowButton(row, context, 'Load into editor', 'edit', () => surveyLoadSurveyIntoEditor(survey, instance));
    surveyRowButton(row, context, 'View results', 'bar_chart', () => _surveyViewResults(instance, survey));
    surveyRowButton(row, context, 'Copy link', 'link', () => window.CList.ui.copyToClipboard(surveyShareUrl(instance, survey), { isCurrent: context.isCurrent }));
    surveyRowButton(row, context, 'Delete', 'delete', () => _surveyConfirmDelete(instance, survey, row, context));
}

window.CList.readers.Survey = {
    supportsRequestContext: true,
    initialize: (account, context) => _surveyLoadList(context),
    feedFunctions: { Refresh: context => _surveyLoadList(context) },
    onFeedClick: null,
    onAuthorClick: null,
    statusActions: () => '',
    bindRow: bindSurveyRow,
};

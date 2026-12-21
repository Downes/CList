// survey-view.js — Survey editor DOM rendering (view layer: owns markup/input, no I/O)
// Part of CList, the next generation of learning and connecting with your community
//
// Each render* function wipes and rebuilds `container`, then wires the given callbacks to
// plain DOM events. Nothing here calls survey-io.js or touches window.CList.state — all data
// comes in as arguments and all results go out via callbacks, per CLAUDE.md's
// services/controllers/views separation. Uses only the shared .btn/.btn-small/.btn-secondary/
// btn-interior/clist-action-btn/input-field/checkbox-row classes (no inline styles).

function createSurveyEditorView(container) {
    function clear() { container.innerHTML = ''; }

    function row(...children) {
        const div = document.createElement('div');
        children.forEach(child => div.appendChild(child));
        return div;
    }

    function labeled(text, input) {
        const label = document.createElement('label');
        label.textContent = text + ' ';
        label.appendChild(input);
        return label;
    }

    // ── My Surveys list ──
    function renderList(surveys, { onNew, onEdit, onResults, onDelete, onCopyLink }) {
        clear();
        const header = document.createElement('h3');
        header.textContent = 'My Surveys';
        container.appendChild(header);

        const newBtn = document.createElement('button');
        newBtn.className = 'btn-small';
        newBtn.textContent = 'New Survey';
        newBtn.onclick = onNew;
        container.appendChild(newBtn);

        if (!surveys.length) {
            const empty = document.createElement('p');
            empty.className = 'feed-status-message';
            empty.textContent = 'No surveys yet.';
            container.appendChild(empty);
            return;
        }

        const list = document.createElement('ul');
        surveys.forEach(survey => {
            const item = document.createElement('li');
            const title = document.createElement('strong');
            title.textContent = survey.title || '(untitled)';
            item.appendChild(title);

            const status = document.createElement('span');
            status.textContent = survey.is_open ? ' — open' : ' — closed';
            item.appendChild(status);

            const actions = document.createElement('div');

            const editBtn = document.createElement('button');
            editBtn.className = 'clist-action-btn';
            editBtn.title = 'Edit survey';
            editBtn.innerHTML = '<span class="material-icons md-18 md-light">edit</span>';
            editBtn.onclick = () => onEdit(survey);
            actions.appendChild(editBtn);

            const resultsBtn = document.createElement('button');
            resultsBtn.className = 'clist-action-btn';
            resultsBtn.title = 'View results';
            resultsBtn.innerHTML = '<span class="material-icons md-18 md-light">bar_chart</span>';
            resultsBtn.onclick = () => onResults(survey);
            actions.appendChild(resultsBtn);

            const copyBtn = document.createElement('button');
            copyBtn.className = 'clist-action-btn';
            copyBtn.title = 'Copy share link';
            copyBtn.innerHTML = '<span class="material-icons md-18 md-light">link</span>';
            copyBtn.onclick = () => onCopyLink(survey);
            actions.appendChild(copyBtn);

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'clist-action-btn';
            deleteBtn.title = 'Delete survey';
            deleteBtn.innerHTML = '<span class="material-icons md-18 md-light">delete</span>';
            deleteBtn.onclick = () => onDelete(survey);
            actions.appendChild(deleteBtn);

            item.appendChild(actions);
            list.appendChild(item);
        });
        container.appendChild(list);
    }

    // ── Question model (one entry per question on the form) ──
    // Choice codes are not shown: the survey account makes them from the option text. Codes a
    // survey already has are remembered with their option so that saving keeps them.
    function questionModel(source = {}) {
        const options = source.options || [];
        return {
            type: source.type || 'single', prompt: source.prompt || '', options, required: !!source.required,
            other: !!source.other,
            savedCodes: options.map((text, index) => ({ text: String(text).trim(), code: source.codes?.[index] || null })),
        };
    }

    // One code per current option, matched by option text; null (new or reworded option) asks
    // the survey account for an automatic code. undefined when no option has a code.
    function questionCodes(question) {
        const saved = [...question.savedCodes];
        const codes = question.options.map(text => {
            const at = saved.findIndex(entry => entry.text === String(text).trim());
            return at < 0 ? null : saved.splice(at, 1)[0].code;
        });
        return codes.some(Boolean) ? codes : undefined;
    }

    // The stored/posted form of a question. required, other and codes appear only when they are set.
    function questionFields(question) {
        const fields = { type: question.type, prompt: question.prompt, options: undefined };
        if (question.required) fields.required = true;
        if (question.type === 'text') return fields;
        fields.options = question.options;
        if (question.other) fields.other = true;
        const codes = questionCodes(question);
        if (codes) fields.codes = codes;
        return fields;
    }

    // ── Create/edit form ──
    // survey: null for a brand-new survey, else a survey record (with .questions); only a
    // record carrying .id is treated as an existing survey to update (a locally-loaded draft
    // that never reached survey.mooc.ca has fields but no id, and is saved as new).
    // Returns { readFields() } so the controller can pull the current form state at any time —
    // when posting, and also for a local-storage save — without the view needing to know anything
    // about the Survey API shape. The form has no Post or Save button of its own: both are in
    // the top menu, as for other editors.
    function renderForm(survey) {
        clear();
        const header = document.createElement('h3');
        header.textContent = survey?.id ? 'Edit Survey' : 'New Survey';
        container.appendChild(header);

        const titleInput = document.createElement('input');
        titleInput.className = 'input-field';
        titleInput.type = 'text';
        titleInput.value = survey?.title || '';
        container.appendChild(row(labeled('Title:', titleInput)));

        const descInput = document.createElement('textarea');
        descInput.className = 'input-field';
        descInput.value = survey?.description || '';
        container.appendChild(row(labeled('Description:', descInput)));

        const openInput = document.createElement('input');
        openInput.type = 'checkbox';
        openInput.checked = survey ? !!survey.is_open : true;
        const openLabel = labeled('Open for responses', openInput);

        const questionsDiv = document.createElement('div');
        container.appendChild(questionsDiv);

        const questions = (survey?.questions || []).map(questionModel);

        function renderQuestions() {
            questionsDiv.innerHTML = '';
            // Each question starts with a line of checkboxes. The survey's own checkbox shares
            // the first question's line, or has a line to itself when there are no questions.
            const checkboxRow = () => {
                const div = row();
                div.className = 'checkbox-row';
                return div;
            };
            if (!questions.length) {
                const openRow = checkboxRow();
                openRow.appendChild(openLabel);
                questionsDiv.appendChild(openRow);
            }
            questions.forEach((question, index) => {
                const qDiv = document.createElement('div');
                const choicesRow = checkboxRow();
                if (index === 0) choicesRow.appendChild(openLabel);
                qDiv.appendChild(choicesRow);

                const promptInput = document.createElement('input');
                promptInput.className = 'input-field';
                promptInput.type = 'text';
                promptInput.placeholder = 'Question prompt';
                promptInput.value = question.prompt || '';
                promptInput.oninput = () => { question.prompt = promptInput.value; };
                qDiv.appendChild(promptInput);

                const typeSelect = document.createElement('select');
                typeSelect.className = 'input-field';
                [['single', 'Single choice'], ['multiple', 'Multiple choice'], ['text', 'Free text']].forEach(([value, label]) => {
                    const option = document.createElement('option');
                    option.value = value; option.textContent = label;
                    if (question.type === value) option.selected = true;
                    typeSelect.appendChild(option);
                });
                typeSelect.onchange = () => { question.type = typeSelect.value; renderQuestions(); };
                qDiv.appendChild(typeSelect);

                if (question.type !== 'text') {
                    const optionsInput = document.createElement('textarea');
                    optionsInput.className = 'input-field';
                    optionsInput.placeholder = 'One option per line';
                    optionsInput.value = (question.options || []).join('\n');
                    optionsInput.oninput = () => {
                        question.options = optionsInput.value.split('\n').map(line => line.trim()).filter(Boolean);
                    };
                    qDiv.appendChild(optionsInput);

                    // an extra choice with its own text box, separate from the listed options
                    const otherInput = document.createElement('input');
                    otherInput.type = 'checkbox';
                    otherInput.checked = question.other;
                    otherInput.onchange = () => { question.other = otherInput.checked; };
                    choicesRow.appendChild(labeled('Add an "Other: please specify" choice', otherInput));
                }

                const requiredInput = document.createElement('input');
                requiredInput.type = 'checkbox';
                requiredInput.checked = question.required;
                requiredInput.onchange = () => { question.required = requiredInput.checked; };
                choicesRow.appendChild(labeled('Required', requiredInput));

                const removeBtn = document.createElement('button');
                removeBtn.className = 'btn-small btn-interior';
                removeBtn.textContent = 'Delete question';
                removeBtn.onclick = () => { questions.splice(index, 1); renderQuestions(); };
                qDiv.appendChild(removeBtn);

                questionsDiv.appendChild(qDiv);
            });
        }
        renderQuestions();

        const addQuestionBtn = document.createElement('button');
        addQuestionBtn.className = 'btn-small btn-interior';
        addQuestionBtn.textContent = 'Add question';
        addQuestionBtn.onclick = () => { questions.push(questionModel()); renderQuestions(); };
        container.appendChild(addQuestionBtn);

        function readFields() {
            return {
                title: titleInput.value.trim(),
                description: descInput.value,
                is_open: openInput.checked,
                questions: questions.map(questionFields),
            };
        }

        // Appends a question to the live form (e.g. from the reader's "Add to editor" action)
        // and re-renders the question list to show it.
        function addQuestion(question) {
            questions.push(questionModel(question));
            renderQuestions();
        }

        // Appends text to the live form's Description field (e.g. "Write about this" on a
        // survey-level Read-pane row) — the only free-text field at the survey level besides
        // Title. No re-render needed: the textarea's own value just grows.
        function appendDescription(text) {
            descInput.value = descInput.value ? `${descInput.value}\n\n${text}` : text;
        }

        return { readFields, addQuestion, appendDescription };
    }

    // ── Results ──
    function renderResults(survey, results, { onBack, csvUrl }) {
        clear();
        const header = document.createElement('h3');
        header.textContent = `Results: ${survey.title || '(untitled)'}`;
        container.appendChild(header);

        const total = document.createElement('p');
        total.textContent = `${results.total_responses} response${results.total_responses === 1 ? '' : 's'}`;
        container.appendChild(total);

        const exportLink = document.createElement('a');
        exportLink.className = 'btn-small';
        exportLink.textContent = 'Download CSV';
        exportLink.href = csvUrl;
        container.appendChild(exportLink);

        (results.questions || []).forEach(question => {
            const qDiv = document.createElement('div');
            const prompt = document.createElement('strong');
            prompt.textContent = question.prompt;
            qDiv.appendChild(prompt);

            if (question.type === 'text') {
                const list = document.createElement('ul');
                (question.answers || []).forEach(answer => {
                    const item = document.createElement('li');
                    item.textContent = answer;
                    list.appendChild(item);
                });
                qDiv.appendChild(list);
            } else {
                const list = document.createElement('ul');
                Object.entries(question.counts || {}).forEach(([optionLabel, count]) => {
                    const item = document.createElement('li');
                    item.textContent = `${optionLabel}: ${count}`;
                    list.appendChild(item);
                });
                if (question.other) {
                    const item = document.createElement('li');
                    item.textContent = `Other: ${question.other.count}`;
                    const answers = document.createElement('ul');
                    (question.other.answers || []).forEach(answer => {
                        const answerItem = document.createElement('li');
                        answerItem.textContent = answer;
                        answers.appendChild(answerItem);
                    });
                    if (answers.children.length) item.appendChild(answers);
                    list.appendChild(item);
                }
                qDiv.appendChild(list);
            }
            container.appendChild(qDiv);
        });

        const backBtn = document.createElement('button');
        backBtn.className = 'btn-small btn-secondary';
        backBtn.textContent = 'Back';
        backBtn.onclick = onBack;
        container.appendChild(backBtn);
    }

    function renderMessage(text) {
        clear();
        const message = document.createElement('p');
        message.className = 'feed-status-message';
        message.textContent = text;
        container.appendChild(message);
    }

    return { renderList, renderForm, renderResults, renderMessage };
}

// ── Dialog bodies (shown by survey.js through buildDialogModal) ──

// The list of things a conversion changed or left out.
function surveyNotesList(notes) {
    const list = document.createElement('ul');
    notes.forEach(note => {
        const item = document.createElement('li');
        item.textContent = note;
        list.appendChild(item);
    });
    return list;
}

function surveyImportBody(formatLabel, notes) {
    const body = document.createElement('div');
    const intro = document.createElement('p');
    intro.textContent = notes.length
        ? `This survey was converted from ${formatLabel}. Nothing has been saved or posted yet. Changed or left out:`
        : `This survey was converted from ${formatLabel} with nothing left out. Nothing has been saved or posted yet.`;
    body.appendChild(intro);
    if (notes.length) body.appendChild(surveyNotesList(notes));
    return body;
}

// formats: [{ id, label }]; notesFor(id) returns what that format will change or leave out.
function createSurveyExportView(formats, notesFor) {
    const body = document.createElement('div');
    const select = document.createElement('select');
    select.className = 'input-field';
    formats.forEach(({ id, label }) => {
        const option = document.createElement('option');
        option.value = id; option.textContent = label;
        select.appendChild(option);
    });
    select.value = formats[0].id;
    const label = document.createElement('label');
    label.textContent = 'Format: ';
    label.appendChild(select);
    body.appendChild(label);

    const notesDiv = document.createElement('div');
    body.appendChild(notesDiv);
    const showNotes = () => {
        notesDiv.innerHTML = '';
        const notes = notesFor(select.value);
        const intro = document.createElement('p');
        intro.textContent = notes.length ? 'About this format:' : 'Everything in this survey can be exported to this format.';
        notesDiv.appendChild(intro);
        if (notes.length) notesDiv.appendChild(surveyNotesList(notes));
    };
    select.onchange = showNotes;
    showNotes();
    return { body, format: () => select.value };
}

// poll: { text, options, multiple, notes }; durations: [[seconds, label]].
function createSurveyPollView(poll, durations) {
    const body = document.createElement('div');
    const textInput = document.createElement('textarea');
    textInput.className = 'input-field';
    textInput.rows = 4;
    textInput.value = poll.text;
    const textLabel = document.createElement('label');
    textLabel.textContent = 'Post text: ';
    textLabel.appendChild(textInput);
    body.appendChild(textLabel);

    const choices = document.createElement('p');
    choices.textContent = poll.multiple ? 'Choices (people can pick several):' : 'Choices (people pick one):';
    body.appendChild(choices);
    body.appendChild(surveyNotesList(poll.options));

    const select = document.createElement('select');
    select.className = 'input-field';
    durations.forEach(([seconds, label]) => {
        const option = document.createElement('option');
        option.value = String(seconds); option.textContent = label;
        select.appendChild(option);
    });
    // one day where the server allows it
    select.value = String((durations.find(([seconds]) => seconds === 86400) || durations[0])[0]);
    const durationLabel = document.createElement('label');
    durationLabel.textContent = 'Open for: ';
    durationLabel.appendChild(select);
    body.appendChild(durationLabel);

    body.appendChild(surveyNotesList(poll.notes));
    const error = document.createElement('p');
    error.className = 'error-message';
    error.style.display = 'none';
    body.appendChild(error);
    return {
        body,
        read: () => ({ text: textInput.value.trim(), expiresIn: Number(select.value) }),
        showError: message => { error.textContent = message; error.style.display = message ? 'block' : 'none'; },
    };
}

// ── Respondent form (Read pane: Take survey / Preview) ──
// The DOM counterpart of survey-form.js's buildSurveyFormHtml: the same q{id} field names and
// option values (the option's code, or its position when an older instance returns none), so
// both send identical answers. Prompts and options are content HTML and pass through
// contentHtml (the shared sanitizer) before innerHTML; title and description are plain text.
// render() returns { showError, showDone, setBusy }. onSubmit receives the answers object
// { q{id}: value, q{id}_other: text }; what happens to it is the controller's business.
function createSurveyRespondView(container, { contentHtml }) {
    function render(survey, { preview = false, closed = false, host = '', onSubmit }) {
        container.innerHTML = '';
        const box = document.createElement('div');
        box.className = 'survey-respond';
        const heading = document.createElement('h3');
        heading.textContent = survey.title || '(untitled survey)';
        box.appendChild(heading);
        if (survey.description) {
            const description = document.createElement('p');
            description.textContent = survey.description;
            box.appendChild(description);
        }
        const note = document.createElement('p');
        note.className = 'feed-status-message';
        note.textContent = preview
            ? 'Preview: your answers are checked, but nothing is sent and nothing is counted.'
            : closed ? 'This survey is closed to responses.'
            : `Your answers go to ${host}. CList does not send your name or account.`;
        box.appendChild(note);

        // one fieldset per question; records keep each question's inputs for reading answers
        const records = (survey.questions || []).map((question, index) => {
            const fieldset = document.createElement('fieldset');
            const legend = document.createElement('legend');
            legend.innerHTML = `${index + 1}. ${contentHtml(question.prompt || '(no prompt)')}${question.required ? ' (required)' : ''}`;
            fieldset.appendChild(legend);
            const record = { question, choices: [], text: null, otherText: null };
            const name = `q${question.id}`;
            if (question.type === 'text') {
                record.text = document.createElement('textarea');
                record.text.className = 'input-field';
                record.text.rows = 3;
                record.text.name = name;
                record.text.setAttribute('aria-label', `Answer to question ${index + 1}`);
                fieldset.appendChild(record.text);
            } else {
                const inputType = question.type === 'multiple' ? 'checkbox' : 'radio';
                const choice = (labelHtml, value) => {
                    const row = document.createElement('div');
                    row.className = 'checkbox-row';
                    const label = document.createElement('label');
                    const input = document.createElement('input');
                    input.type = inputType;
                    input.name = name;
                    const text = document.createElement('span');
                    text.innerHTML = labelHtml;
                    label.append(input, text);
                    row.appendChild(label);
                    fieldset.appendChild(row);
                    record.choices.push({ input, value });
                    return row;
                };
                (question.options || []).forEach((option, optionIndex) => choice(contentHtml(option), question.codes?.[optionIndex] ?? optionIndex));
                if (question.other) {
                    const row = choice('Other (please specify):', '_other');
                    record.otherText = document.createElement('input');
                    record.otherText.type = 'text';
                    record.otherText.className = 'input-field';
                    record.otherText.name = `${name}_other`;
                    record.otherText.setAttribute('aria-label', 'Other, please specify');
                    row.appendChild(record.otherText);
                }
            }
            if (closed) fieldset.disabled = true;
            box.appendChild(fieldset);
            return record;
        });

        const error = document.createElement('p');
        error.className = 'error-message';
        error.style.display = 'none';
        const done = document.createElement('p');
        done.className = 'feed-status-message';
        done.style.display = 'none';
        const submit = document.createElement('button');
        submit.className = 'btn';
        submit.textContent = preview ? 'Check answers' : 'Submit';
        submit.onclick = () => onSubmit(readAnswers(records));
        box.append(error, done);
        if (!closed) box.appendChild(submit);
        container.appendChild(box);

        return {
            showError(message) {
                done.style.display = 'none';
                error.textContent = message;
                error.style.display = message ? 'block' : 'none';
            },
            // final: the response was sent, so the form goes and only the message stays
            showDone(message, { final = false } = {}) {
                error.style.display = 'none';
                done.textContent = message;
                done.style.display = 'block';
                if (final) box.querySelectorAll('fieldset').forEach(fieldset => fieldset.remove());
                if (final) submit.remove();
            },
            setBusy(busy) { submit.disabled = busy; },
        };
    }

    // Blank answers are left out, as a browser leaves out an unticked box or empty field.
    function readAnswers(records) {
        const answers = {};
        for (const { question, choices, text, otherText } of records) {
            const name = `q${question.id}`;
            if (text) {
                if (text.value.trim()) answers[name] = text.value;
                continue;
            }
            const chosen = choices.filter(choice => choice.input.checked).map(choice => choice.value);
            if (chosen.length) answers[name] = question.type === 'multiple' ? chosen : chosen[0];
            if (otherText?.value.trim()) answers[`${name}_other`] = otherText.value.trim();
        }
        return answers;
    }

    return { render };
}

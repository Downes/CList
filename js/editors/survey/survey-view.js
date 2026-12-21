// survey-view.js — Survey editor DOM rendering (view layer: owns markup/input, no I/O)
// Part of CList, the next generation of learning and connecting with your community
//
// Each render* function wipes and rebuilds `container`, then wires the given callbacks to
// plain DOM events. Nothing here calls survey-io.js or touches window.CList.state — all data
// comes in as arguments and all results go out via callbacks, per CLAUDE.md's
// services/controllers/views separation. Uses only the shared .btn/.btn-small/.btn-secondary/
// clist-action-btn/input-field classes (no inline styles, no new CSS).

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

    // ── Create/edit form ──
    // survey: null for a brand-new survey, else a survey record (with .questions); only a
    // record carrying .id is treated as an existing survey to update (a locally-loaded draft
    // that never reached survey.mooc.ca has fields but no id, and is saved as new).
    // Returns { readFields() } so the controller can pull the current form state at any time —
    // on Save, and also for a local-storage save — without the view needing to know anything
    // about the Survey API shape.
    function renderForm(survey, { onPost, onCancel }) {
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
        container.appendChild(row(labeled('Open for responses', openInput)));

        const questionsDiv = document.createElement('div');
        container.appendChild(questionsDiv);

        const questions = (survey?.questions || []).map(q => ({ type: q.type, prompt: q.prompt, options: q.options || [] }));

        function renderQuestions() {
            questionsDiv.innerHTML = '';
            questions.forEach((question, index) => {
                const qDiv = document.createElement('div');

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
                }

                const removeBtn = document.createElement('button');
                removeBtn.className = 'clist-action-btn';
                removeBtn.title = 'Remove question';
                removeBtn.innerHTML = '<span class="material-icons md-18 md-light">close</span>';
                removeBtn.onclick = () => { questions.splice(index, 1); renderQuestions(); };
                qDiv.appendChild(removeBtn);

                questionsDiv.appendChild(qDiv);
            });
        }
        renderQuestions();

        const addQuestionBtn = document.createElement('button');
        addQuestionBtn.className = 'btn-small';
        addQuestionBtn.textContent = 'Add question';
        addQuestionBtn.onclick = () => { questions.push({ type: 'single', prompt: '', options: [] }); renderQuestions(); };
        container.appendChild(addQuestionBtn);

        function readFields() {
            return {
                title: titleInput.value.trim(),
                description: descInput.value,
                is_open: openInput.checked,
                questions: questions.map(q => ({ type: q.type, prompt: q.prompt, options: q.type === 'text' ? undefined : q.options })),
            };
        }

        // Appends a question to the live form (e.g. from the reader's "Add to editor" action)
        // and re-renders the question list to show it.
        function addQuestion(question) {
            questions.push({ type: question.type || 'single', prompt: question.prompt || '', options: question.options || [] });
            renderQuestions();
        }

        // Appends text to the live form's Description field (e.g. "Write about this" on a
        // survey-level Read-pane row) — the only free-text field at the survey level besides
        // Title. No re-render needed: the textarea's own value just grows.
        function appendDescription(text) {
            descInput.value = descInput.value ? `${descInput.value}\n\n${text}` : text;
        }

        const buttonRow = document.createElement('div');
        const postBtn = document.createElement('button');
        postBtn.className = 'btn';
        postBtn.textContent = 'Post';
        postBtn.onclick = () => onPost(readFields());
        buttonRow.appendChild(postBtn);

        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'btn btn-secondary';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.onclick = onCancel;
        buttonRow.appendChild(cancelBtn);

        container.appendChild(buttonRow);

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

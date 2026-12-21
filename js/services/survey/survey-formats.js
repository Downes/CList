// survey-formats.js — reads and writes surveys in other systems' file formats
// Part of CList, the next generation of learning and connecting with your community
//
// Reads: LimeSurvey tab-separated .txt, SurveyJS JSON, FHIR Questionnaire JSON.
// Writes: the same three, plus Qualtrics advanced-format .txt.
// Also turns a one-question survey into a poll (surveyToPoll).
//
// Every conversion returns notes: plain sentences naming whatever was changed or left out, for
// the user to read before saving, posting or exporting. Nothing is dropped without a note.
//
// Text in, data out: no DOM, network or messages here. file-recognition.js spots the readable
// formats when a file is opened; the Survey editor's loadContent then calls readSurveyFile().
// Depends on: survey-read.js's _surveyPlainText (same group, called only at run time).

// ── Shared: text and notes ──

// CList prompts and options are limited HTML, so text from a plain-text format has to be escaped.
function _surveyFromPlain(text) {
    return String(text ?? '').replace(/&(?=#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/\s+/g, ' ').trim();
}

// The editor holds one option per line and a one-line prompt, so line breaks become spaces.
function _surveyFromHtml(html) { return String(html ?? '').replace(/\s+/g, ' ').trim(); }

function _surveyShort(text) {
    const plain = _surveyPlainText(text);
    return plain.length > 50 ? `${plain.slice(0, 49)}…` : plain;
}

// Collects the questions and notes of one import. source: { type, prompt, options: [{text, code}],
// required, other }, with prompt and option text already in CList's limited HTML.
function _surveyImport() {
    const questions = [], notes = [];
    const about = (prompt, message) => notes.push(`"${_surveyShort(prompt) || 'Untitled question'}": ${message}`);
    return {
        questions, notes, about,
        note: message => { if (!notes.includes(message)) notes.push(message); },
        add(source) {
            const question = { type: source.type, prompt: source.prompt };
            if (source.required) question.required = true;
            if (source.type !== 'text') {
                const options = (source.options || []).map((option, index) => (
                    { text: option.text || _surveyFromPlain(option.code) || `Option ${index + 1}`, code: option.code }));
                if (!options.length) { about(source.prompt, 'left out, because the file lists no choices for it.'); return; }
                if (options.length === 1) about(source.prompt, 'has only one choice. Survey accounts need at least two, so add another before posting.');
                question.options = options.map(option => option.text);
                if (source.other) question.other = true;
                // null asks the survey account to make a code from the option text
                const used = new Set();
                const codes = options.map(({ code }) => {
                    const text = String(code ?? '');
                    if (!text || /\s/.test(text) || text === '_other' || used.has(text)) return null;
                    used.add(text);
                    return text;
                });
                if (codes.some(Boolean)) question.codes = codes;
            }
            questions.push(question);
        },
    };
}

// The code of each option for formats that need one: the survey's own, or one made from the
// option text by the same rules as the survey account (see its CLAUDE.md).
function _surveyExportCodes(question) {
    const codes = question.options.map((_, index) => question.codes?.[index] || null);
    const used = new Set(codes.filter(Boolean));
    return codes.map((code, index) => {
        if (code) return code;
        let base = _surveyPlainText(question.options[index]).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '_')
            .replace(/^_+|_+$/g, '').slice(0, 60).replace(/_+$/, '');
        if (!base) base = `option_${index + 1}`;
        else if (/^\d+$/.test(base)) base = `option_${base}`;
        let made = base;
        for (let n = 2; used.has(made); n++) made = `${base}_${n}`;
        used.add(made);
        return made;
    });
}

const _surveyHasMarkup = survey => (survey.questions || []).some(question =>
    [question.prompt, ...(question.options || [])].some(text => /<[a-z]/i.test(text || '')));
const _surveyHasCodes = survey => (survey.questions || []).some(question => (question.codes || []).some(Boolean));
const _surveyHasOther = survey => (survey.questions || []).some(question => question.other);
const _SURVEY_MARKUP_NOTE = 'Formatting and links in questions and choices become plain text.';

// ── LimeSurvey tab-separated values ──

// Quoted fields may hold tabs, line breaks and doubled quotes. LimeSurvey reads and writes the
// file with PHP, where a backslash also protects the quote after it.
function _surveyParseTsv(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    const source = String(text).replace(/^\uFEFF/, '');
    for (let i = 0; i < source.length; i++) {
        const char = source[i];
        if (quoted) {
            if (char === '\\' && source[i + 1] === '"') { field += '\\"'; i++; }
            else if (char !== '"') field += char;
            else if (source[i + 1] === '"') { field += '"'; i++; }
            else quoted = false;
        } else if (char === '"' && !field) quoted = true;
        else if (char === '\t') { row.push(field); field = ''; }
        else if (char === '\n' || char === '\r') {
            if (char === '\r' && source[i + 1] === '\n') i++;
            row.push(field); rows.push(row); row = []; field = '';
        } else field += char;
    }
    if (field || row.length) { row.push(field); rows.push(row); }
    return rows;
}

const _LIME_COLUMNS = ['id', 'related_id', 'class', 'type/scale', 'name', 'relevance', 'text', 'help',
    'language', 'validation', 'mandatory', 'other', 'default', 'same_default'];
const _limeOptions = pairs => pairs.map(([code, text]) => ({ code, text }));
const _limeScale = size => Array.from({ length: size }, (_, index) => ({ code: String(index + 1), text: String(index + 1) }));
const _LIME_YES = ['Y', 'Yes'], _LIME_NO = ['N', 'No'];
// Question types whose choices LimeSurvey supplies itself
const _LIME_FIXED = {
    5: _limeScale(5), Y: _limeOptions([_LIME_YES, _LIME_NO]), G: _limeOptions([['F', 'Female'], ['M', 'Male']]),
    A: _limeScale(5), B: _limeScale(10), C: _limeOptions([_LIME_YES, ['U', 'Uncertain'], _LIME_NO]),
    E: _limeOptions([['I', 'Increase'], ['S', 'Same'], ['D', 'Decrease']]),
};
const _LIME_UNSUPPORTED = {
    R: 'a ranking', X: 'a text display', '|': 'a file upload', '*': 'a calculated value', I: 'a language switch',
    1: 'a dual-scale array', ':': 'an array of numbers', ';': 'an array of texts',
};

function _readLimeSurvey(text) {
    const [header = [], ...lines] = _surveyParseTsv(text);
    const names = header.map(name => name.trim());
    if (!['class', 'name', 'text', 'type/scale'].every(name => names.includes(name))) return null;
    const rows = lines.map(cells => Object.fromEntries(names.map((name, index) => [name,
        String(cells[index] ?? '').replace(/^'(?='*=)/, '')]))); // LimeSurvey protects a leading = with '
    const out = _surveyImport();
    const setting = (kind, name) => rows.find(row => row.class === kind && row.name === name
        && (kind === 'S' || !row.language || row.language === language))?.text || '';
    const language = rows.find(row => row.class === 'S' && row.name === 'language')?.text
        || rows.find(row => row.language)?.language || '';

    const others = [...new Set(rows.map(row => row.language).filter(code => code && code !== language))];
    if (others.length) out.note(`Only the "${language}" text was read. Translations left out: ${others.join(', ')}.`);
    if (_surveyPlainText(setting('SL', 'surveyls_welcometext'))) out.note('The welcome message was left out.');
    if (_surveyPlainText(setting('SL', 'surveyls_endtext'))) out.note('The closing message was left out.');
    if (rows.some(row => /^QTA/.test(row.class))) out.note('Quotas were left out.');
    if (rows.some(row => row.class === 'AS')) out.note('Assessment rules were left out.');

    // Answer and sub-question rows belong to the question row above them.
    const blocks = [];
    rows.filter(row => !row.language || row.language === language).forEach(row => {
        if (row.class === 'G' || row.class === 'Q') blocks.push({ row, answers: [], parts: [] });
        else if (row.class === 'A') blocks.at(-1)?.answers.push(row);
        else if (row.class === 'SQ') blocks.at(-1)?.parts.push(row);
    });
    const groups = blocks.filter(({ row }) => row.class === 'G').map(({ row }) => row);
    if (groups.length > 1) out.note(`The ${groups.length} question groups were joined into one list, without their titles.`);
    if (groups.some(row => _surveyPlainText(row.text))) out.note('Question group descriptions were left out.');
    const conditional = row => row.relevance && row.relevance.trim() !== '1';
    if (groups.some(conditional)) out.note('Conditions that show or hide a whole group were left out, so its questions are always asked.');

    const extra = new Set();
    blocks.filter(({ row }) => row.class === 'Q').forEach(({ row, answers, parts }) => {
        const type = row['type/scale'] || 'T';
        const prompt = _surveyFromHtml(row.text) || row.name;
        const changes = [];
        if (_LIME_UNSUPPORTED[type]) { out.about(prompt, `left out, because CList surveys have no equivalent for ${_LIME_UNSUPPORTED[type]}.`); return; }
        const required = row.mandatory === 'Y';
        if (row.mandatory === 'S') changes.push('it was a "soft" mandatory question and is now optional');
        const base = { required, other: row.other === 'Y' };
        const realParts = parts.filter(part => part.name !== 'other');
        const options = list => list.map(item => ({ text: _surveyFromHtml(item.text), code: item.name }));
        const splitInto = (questionType, choices) => {
            changes.push(`split into ${realParts.length} separate question${realParts.length === 1 ? '' : 's'}, one per row`);
            realParts.forEach(part => out.add({ type: questionType, required,
                prompt: `${prompt} — ${_surveyFromHtml(part.text) || part.name}`, options: choices }));
        };
        if (type === 'L' || type === '!' || type === 'O') {
            out.add({ ...base, type: 'single', prompt, options: options(answers) });
            if (type === 'O') changes.push('its comment box was left out');
        } else if (type === 'M' || type === 'P') {
            out.add({ ...base, type: 'multiple', prompt, options: options(realParts) });
            if (type === 'P') changes.push('its comment boxes were left out');
        } else if (type === '5' || type === 'Y' || type === 'G') {
            out.add({ required, type: 'single', prompt, options: _LIME_FIXED[type] });
        } else if (_LIME_FIXED[type]) splitInto('single', _LIME_FIXED[type]);
        else if (type === 'F' || type === 'H') splitInto('single', options(answers));
        else if (type === 'K' || type === 'Q') splitInto('text');
        else {
            out.add({ required, type: 'text', prompt });
            if (type === 'N') changes.push('it asked for a number and now accepts any text');
            else if (type === 'D') changes.push('it asked for a date and now accepts any text');
            else if (!'STU'.includes(type)) changes.push(`its type ("${type}") is not known to CList, so it became a free-text question`);
        }
        if (conditional(row)) changes.push('its condition was left out, so it is always asked');
        if (_surveyPlainText(row.help)) changes.push('its help text was left out');
        if (row.validation) changes.push('its answer check was left out');
        if (row.default) changes.push('its default answer was left out');
        if (/\{[A-Za-z_]/.test(row.text)) changes.push('it contains a {placeholder}, which CList shows as it is written');
        if (changes.length) out.about(prompt, `${changes.join('; ')}.`);
        names.forEach(name => {
            if (name && !_LIME_COLUMNS.includes(name) && !['encrypted', 'question_theme_name', 'same_script'].includes(name)
                && !['', '0', 'N'].includes(row[name])) extra.add(name);
        });
    });
    if (extra.size) out.note(`Other LimeSurvey question settings left out: ${[...extra].join(', ')}.`);
    return { survey: { title: _surveyPlainText(setting('SL', 'surveyls_title')),
        description: _surveyPlainText(setting('SL', 'surveyls_description')), is_open: true, questions: out.questions }, notes: out.notes };
}

function _writeLimeSurvey(survey) {
    // The importer strips a pair of quotes around a whole cell, and a backslash protects the quote
    // after it, including the one that closes the cell.
    const html = text => _surveyFromHtml(text).replace(/\\"/g, '\\&quot;').replace(/^"/, '&quot;').replace(/\\$/, '&#92;');
    const cell = value => (/[\t\r\n"]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);
    const lines = [_LIME_COLUMNS];
    const add = fields => lines.push(_LIME_COLUMNS.map(name => cell(String(fields[name] ?? ''))));
    const language = 'en';
    // Questions and sub-questions share one set of ids. A sub-question without one is numbered
    // from 1 by the importer, which would hand it another question's answers.
    let id = 0;
    add({ class: 'S', name: 'language', text: language });
    add({ class: 'S', name: 'format', text: 'A' }); // all questions on one page, as CList shows them
    add({ class: 'SL', name: 'surveyls_title', text: html(_surveyFromPlain(survey.title || 'Untitled survey')), language });
    if (survey.description) add({ class: 'SL', name: 'surveyls_description', text: html(_surveyFromPlain(survey.description)), language });
    add({ id: 1, class: 'G', 'type/scale': 'G0', name: 'Questions', relevance: 1, language });
    survey.questions.forEach((question, index) => {
        add({ id: ++id, class: 'Q', 'type/scale': { single: 'L', multiple: 'M', text: 'T' }[question.type],
            name: `Q${String(index + 1).padStart(3, '0')}`, relevance: 1, text: html(question.prompt), language,
            mandatory: question.required ? 'Y' : 'N', other: question.other ? 'Y' : 'N' });
        // LimeSurvey only accepts short plain codes: answers 5 characters, sub-questions letters and digits
        if (question.type === 'single') question.options.forEach((option, at) => (
            add({ class: 'A', 'type/scale': 0, name: `A${at + 1}`, relevance: 1, text: html(option), language })));
        if (question.type === 'multiple') question.options.forEach((option, at) => (
            add({ id: ++id, class: 'SQ', 'type/scale': 0, name: `SQ${String(at + 1).padStart(3, '0')}`, relevance: 1, text: html(option), language })));
    });
    return `\uFEFF${lines.map(line => line.join('\t')).join('\n')}\n`;
}

function _limeSurveyNotes(survey) {
    const notes = ['In LimeSurvey, use Create survey → Import. It arrives as a new, inactive survey with its language set to English.'];
    if (_surveyHasCodes(survey)) notes.push('Choice codes are replaced by LimeSurvey\'s short ones (A1, SQ001).');
    return notes;
}

// ── SurveyJS JSON ──

// SurveyJS text is a string or an object with one entry per language.
function _surveyJsText(value) {
    if (value && typeof value === 'object') return _surveyFromPlain(value.default ?? value.en ?? Object.values(value)[0]);
    return _surveyFromPlain(value);
}

// A choice is a bare value, "value|text", or { value, text }.
function _surveyJsChoices(list) {
    return (Array.isArray(list) ? list : []).map(item => {
        if (item && typeof item === 'object') return { code: item.value, text: _surveyJsText(item.text ?? item.value) };
        const [value, text] = String(item).split('|');
        return { code: value, text: _surveyFromPlain(text ?? value) };
    });
}

function _readSurveyJs(text, json) {
    const isElements = list => Array.isArray(list) && list.some(item => item && typeof item.type === 'string');
    const pages = Array.isArray(json?.pages) ? json.pages.map(page => page || {}) : [];
    if (json?.elements) pages.push({ elements: json.elements });
    const elementsOf = holder => holder.elements || holder.questions || [];
    if (!pages.some(page => isElements(elementsOf(page)))) return null;
    const out = _surveyImport();
    if (pages.length > 1) out.note(`The ${pages.length} pages were joined into one list${pages.some(page => page.title) ? ', without their titles' : ''}.`);
    let translated = false;
    const hasTranslations = value => !!value && typeof value === 'object' && Object.keys(value).length > 1;

    const read = element => {
        if (!element || typeof element !== 'object') return;
        const type = element.type, prompt = _surveyJsText(element.title ?? element.name);
        const changes = [];
        translated ||= hasTranslations(element.title) || (Array.isArray(element.choices) && element.choices.some(item => hasTranslations(item?.text)));
        const conditional = element.visibleIf || element.enableIf || element.requiredIf;
        if (type === 'panel') {
            if (element.title) out.note(`The panel "${_surveyShort(prompt)}" was opened out: its questions are kept, its title is not.`);
            if (conditional) out.note(`The panel "${_surveyShort(prompt)}" had a condition, which was left out, so its questions are always asked.`);
            elementsOf(element).forEach(read);
            return;
        }
        const base = { prompt, required: !!element.isRequired };
        const splitInto = (rows, make) => {
            changes.push(`split into ${rows.length} separate question${rows.length === 1 ? '' : 's'}, one per row`);
            rows.forEach(row => out.add({ ...make(row), prompt: `${prompt} — ${row.text}` }));
        };
        if (['radiogroup', 'dropdown', 'buttongroup', 'checkbox', 'tagbox', 'imagepicker'].includes(type)) {
            const options = _surveyJsChoices(element.choices);
            if (element.showNoneItem || element.hasNone) options.push({ code: 'none', text: _surveyJsText(element.noneText) || 'None' });
            out.add({ ...base, options, other: !!(element.showOtherItem || element.hasOther),
                type: type === 'checkbox' || type === 'tagbox' || element.multiSelect ? 'multiple' : 'single' });
            if (element.choicesByUrl || element.choicesFromQuestion) changes.push('choices it takes from elsewhere were left out');
            if (type === 'imagepicker') changes.push('its pictures were left out');
        } else if (type === 'boolean') {
            out.add({ ...base, type: 'single', options: [
                { code: 'true', text: _surveyJsText(element.labelTrue) || 'Yes' }, { code: 'false', text: _surveyJsText(element.labelFalse) || 'No' }] });
        } else if (type === 'rating') {
            const min = Number(element.rateMin ?? 1), max = Number(element.rateMax ?? 5), step = Number(element.rateStep) || 1;
            const count = Math.min(Math.floor((max - min) / step) + 1, 100);
            const options = element.rateValues?.length ? _surveyJsChoices(element.rateValues)
                : Array.from({ length: Math.max(count, 0) || 0 }, (_, index) => ({ code: String(min + index * step), text: String(min + index * step) }));
            out.add({ ...base, type: 'single', options });
            changes.push('its rating scale became a list of choices');
            if (element.minRateDescription || element.maxRateDescription) changes.push('the labels at the ends of the scale were left out');
        } else if (type === 'matrix') {
            const options = _surveyJsChoices(element.columns);
            const required = !!(element.isRequired || element.isAllRowRequired || element.eachRowRequired);
            splitInto(_surveyJsChoices(element.rows), () => ({ type: 'single', required, options }));
        } else if (type === 'multipletext') {
            const rows = (element.items || []).map(item => ({ text: _surveyJsText(item?.title ?? item?.name), required: !!item?.isRequired }));
            splitInto(rows, row => ({ type: 'text', required: base.required || row.required }));
        } else if (type === 'text' || type === 'comment') {
            out.add({ ...base, type: 'text' });
            if (element.inputType && element.inputType !== 'text') changes.push(`it asked for a "${element.inputType}" value and now accepts any text`);
        } else {
            out.about(prompt, `left out, because CList surveys have no equivalent for its type ("${type}").`);
            return;
        }
        if (conditional) changes.push('its condition was left out, so it is always asked');
        if (element.description) changes.push('its description was left out');
        if (element.validators?.length || element.minSelectedChoices || element.maxSelectedChoices) changes.push('its answer checks were left out');
        if (element.showCommentArea || element.hasComment) changes.push('its comment box was left out');
        if (element.defaultValue !== undefined) changes.push('its default answer was left out');
        if (/\{[A-Za-z_]/.test(prompt)) changes.push('it contains a {placeholder}, which CList shows as it is written');
        if (changes.length) out.about(prompt, `${changes.join('; ')}.`);
    };
    pages.forEach(page => {
        if (page.visibleIf || page.enableIf || page.requiredIf) out.note('Conditions on whole pages were left out, so their questions are always asked.');
        if (page.description) out.note('Page descriptions were left out.');
        elementsOf(page).forEach(read);
    });
    if (json.triggers?.length || json.calculatedValues?.length) out.note('Triggers and calculated values were left out.');
    if (json.completedHtml) out.note('The closing message was left out.');
    if (translated) out.note('Only one language was read. Translations were left out.');
    return { survey: { title: _surveyPlainText(_surveyJsText(json.title)), description: _surveyPlainText(_surveyJsText(json.description)),
        is_open: true, questions: out.questions }, notes: out.notes };
}

function _writeSurveyJs(survey) {
    const elements = survey.questions.map((question, index) => {
        const element = { type: { single: 'radiogroup', multiple: 'checkbox', text: 'comment' }[question.type],
            name: `question${index + 1}`, title: _surveyPlainText(question.prompt) };
        if (question.required) element.isRequired = true;
        if (question.type !== 'text') {
            const codes = _surveyExportCodes(question);
            element.choices = question.options.map((option, at) => ({ value: codes[at], text: _surveyPlainText(option) }));
            if (question.other) element.showOtherItem = true;
        }
        return element;
    });
    return `${JSON.stringify({ title: survey.title || 'Untitled survey', ...(survey.description ? { description: survey.description } : {}),
        pages: [{ name: 'page1', elements }] }, null, 2)}\n`;
}

// ── FHIR Questionnaire JSON ──

function _readFhir(text, json) {
    if (json?.resourceType !== 'Questionnaire') return null;
    const out = _surveyImport();
    const optionOf = answer => {
        const coding = answer?.valueCoding;
        if (coding) return { code: coding.code, text: _surveyFromPlain(coding.display ?? coding.code) };
        const value = answer?.valueString ?? answer?.valueInteger ?? answer?.valueDate ?? answer?.valueTime ?? answer?.valueReference?.display;
        return { code: value, text: _surveyFromPlain(value) };
    };
    const read = item => {
        if (!item || typeof item !== 'object') return;
        const prompt = _surveyFromPlain(item.text ?? item.linkId), changes = [];
        const base = { prompt, required: !!item.required };
        const conditional = !!item.enableWhen?.length;
        if (item.type === 'group') {
            if (item.text) out.note(`The group "${_surveyShort(prompt)}" was opened out: its questions are kept, its title is not.`);
            if (conditional) out.note(`The group "${_surveyShort(prompt)}" had a condition, which was left out, so its questions are always asked.`);
            if (item.repeats) out.note(`The group "${_surveyShort(prompt)}" could be repeated. Its questions are now asked once.`);
        } else if (item.type === 'display') {
            out.about(prompt, 'left out, because it is text to read and not a question.');
        } else if (item.type === 'attachment' || item.type === 'reference') {
            out.about(prompt, `left out, because CList surveys have no equivalent for its type ("${item.type}").`);
        } else {
            // R4 has choice/open-choice; R5 has coding, or any type with answerOption, plus answerConstraint.
            const isChoice = ['choice', 'open-choice', 'coding'].includes(item.type) || !!item.answerOption?.length;
            if (isChoice && !item.answerOption?.length && item.answerValueSet) {
                out.about(prompt, 'left out, because its choices are in a separate list that is not in the file.');
            } else {
                if (isChoice) out.add({ ...base, type: item.repeats ? 'multiple' : 'single', options: (item.answerOption || []).map(optionOf),
                    other: item.type === 'open-choice' || ['optionsOrType', 'optionsOrString'].includes(item.answerConstraint) });
                else if (item.type === 'boolean') out.add({ ...base, type: 'single', options: [{ code: 'true', text: 'Yes' }, { code: 'false', text: 'No' }] });
                else {
                    out.add({ ...base, type: 'text' });
                    if (!['string', 'text'].includes(item.type)) changes.push(`it asked for a "${item.type}" value and now accepts any text`);
                    if (item.repeats) changes.push('it accepted several answers and now accepts one');
                }
                if (conditional) changes.push('its condition was left out, so it is always asked');
                if (item.initial?.length || item.answerOption?.some(answer => answer?.initialSelected)) changes.push('its default answer was left out');
                if (item.maxLength) changes.push('its length limit was left out');
                if (item.answerOption?.length && item.answerOption.some(answer => answer?.valueCoding?.system)) changes.push('the code system its choices belong to was left out');
                if (changes.length) out.about(prompt, `${changes.join('; ')}.`);
            }
            if (item.item?.length) out.note('Follow-up questions nested under another question were moved into the main list.');
        }
        (item.item || []).forEach(read);
    };
    (json.item || []).forEach(read);
    if (json.code?.length || json.subjectType?.length || json.url) out.note('FHIR details about the questionnaire itself (address, codes, subject) were left out.');
    return { survey: { title: String(json.title || json.name || '').trim(), description: String(json.description || '').trim(),
        is_open: json.status !== 'retired', questions: out.questions }, notes: out.notes };
}

function _writeFhir(survey) {
    const item = survey.questions.map((question, index) => {
        const entry = { linkId: question.id ? String(question.id) : `q${index + 1}`, text: _surveyPlainText(question.prompt),
            type: question.type === 'text' ? 'text' : question.other ? 'open-choice' : 'choice', required: !!question.required };
        if (question.type === 'multiple') entry.repeats = true;
        if (question.type !== 'text') {
            const codes = _surveyExportCodes(question);
            entry.answerOption = question.options.map((option, at) => ({ valueCoding: { code: codes[at], display: _surveyPlainText(option) } }));
        }
        return entry;
    });
    // a survey that was never posted is a draft
    const status = !survey.id ? 'draft' : survey.is_open ? 'active' : 'retired';
    return `${JSON.stringify({ resourceType: 'Questionnaire', title: survey.title || 'Untitled survey', status,
        ...(survey.description ? { description: survey.description } : {}), item }, null, 2)}\n`;
}

// ── Qualtrics advanced text format (write only) ──

function _writeQualtrics(survey) {
    const parts = ['[[AdvancedFormat]]'];
    survey.questions.forEach((question, index) => {
        const tag = { single: 'MC:SingleAnswer', multiple: 'MC:MultipleAnswer', text: 'TE:Essay' }[question.type];
        const lines = [`[[Question:${tag}]]`, `[[ID:q${index + 1}]]`, _surveyPlainText(question.prompt)];
        if (question.type !== 'text') {
            lines.push('[[Choices]]', ...question.options.map(_surveyPlainText));
            if (question.other) lines.push('Other');
        }
        parts.push(lines.join('\n'));
    });
    return `${parts.join('\n\n')}\n`;
}

function _qualtricsNotes(survey) {
    const notes = ['The file has no place for the survey\'s title and description. Enter them in Qualtrics.'];
    if (survey.questions.some(question => question.required)) notes.push('Required questions are not marked. Turn on "Force response" for them in Qualtrics.');
    if (_surveyHasOther(survey)) notes.push('"Other" becomes an ordinary choice. Turn on "Allow text entry" for it in Qualtrics.');
    if (_surveyHasCodes(survey)) notes.push('Choice codes are left out.');
    return notes;
}

// ── The formats, and the entry points used by the editor ──

const SURVEY_FORMATS = [
    { id: 'limesurvey', label: 'LimeSurvey (.txt)', name: 'LimeSurvey', suffix: 'limesurvey.txt', type: 'text/plain;charset=utf-8',
        read: _readLimeSurvey, write: _writeLimeSurvey, notes: _limeSurveyNotes },
    { id: 'surveyjs', label: 'SurveyJS (.json)', name: 'SurveyJS', suffix: 'surveyjs.json', type: 'application/json',
        read: _readSurveyJs, write: _writeSurveyJs, notes: () => [], plainText: true },
    { id: 'fhir', label: 'FHIR Questionnaire (.json)', name: 'FHIR Questionnaire', suffix: 'fhir.json', type: 'application/fhir+json',
        read: _readFhir, write: _writeFhir, notes: () => [], plainText: true },
    { id: 'qualtrics', label: 'Qualtrics (.txt)', name: 'Qualtrics', suffix: 'qualtrics.txt', type: 'text/plain;charset=utf-8',
        write: _writeQualtrics, notes: _qualtricsNotes, plainText: true },
];

// Converts another system's survey file. Returns { survey, notes, formatName }, or null when the
// text is in none of the readable formats. The survey has no id: it is always a new draft.
function readSurveyFile(text) {
    let json;
    try { json = JSON.parse(String(text).replace(/^\uFEFF/, '')); } catch { json = undefined; }
    for (const format of SURVEY_FORMATS) {
        const result = format.read?.(text, json);
        if (result) return { ...result, formatName: format.name };
    }
    return null;
}

// What exporting to a format will change or leave out.
function surveyExportNotes(formatId, survey) {
    const format = SURVEY_FORMATS.find(entry => entry.id === formatId);
    return [...format.notes(survey), ...(format.plainText && _surveyHasMarkup(survey) ? [_SURVEY_MARKUP_NOTE] : [])];
}

function writeSurveyFile(formatId, survey) {
    const format = SURVEY_FORMATS.find(entry => entry.id === formatId);
    return { text: format.write(survey), suffix: format.suffix, type: format.type };
}

// ── Polls ──

// Only a survey of one choice question can be a poll.
function surveyCanBePoll(fields) {
    return fields.questions?.length === 1 && fields.questions[0].type !== 'text';
}

// limits: { maxOptions, maxOptionLength } of the server that will run the poll. Throws when the
// question can't be asked there, instead of shortening what the user wrote.
function surveyToPoll(fields, limits) {
    if (!surveyCanBePoll(fields)) throw new Error('Only a survey with a single choice question can be posted as a poll.');
    const [question] = fields.questions;
    const options = question.options.map(_surveyPlainText);
    if (options.length < 2) throw new Error('A poll needs at least two choices.');
    if (options.length > limits.maxOptions) {
        throw new Error(`This server allows ${limits.maxOptions} choices in a poll, and this question has ${options.length}.`);
    }
    const long = options.find(option => [...option].length > limits.maxOptionLength);
    if (long) throw new Error(`This server allows ${limits.maxOptionLength} characters in each poll choice. This one is longer: "${long}"`);
    const prompt = _surveyPlainText(question.prompt), title = _surveyPlainText(fields.title);
    const notes = ['Votes are counted by the poll\'s own server and do not appear in this survey\'s results.'];
    if (question.other) notes.push('The "Other: please specify" choice is left out: polls have no text answers.');
    return { text: title && title !== prompt ? `${title}\n\n${prompt}` : prompt, options, multiple: question.type === 'multiple', notes };
}

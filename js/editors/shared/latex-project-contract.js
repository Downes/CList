/// <reference path="../../core/clist-types.js" />
// Pure data contract. No Yjs, DOM, filesystem, credentials or network access.
export const LATEX_PROJECT_VERSION = 1;
export const LATEX_PROJECT_LIMITS = Object.freeze({ maxFiles: 64, maxFileBytes: 200000, maxTotalBytes: 200000, maxFilenameLength: 128, maxIdLength: 128 });
export class LatexProjectError extends Error {
    constructor(code, message) { super(message); this.name = 'LatexProjectError'; this.code = code; }
}
function fail(code, message) { throw new LatexProjectError(code, message); }
const object = value => !!value && typeof value === 'object' && !Array.isArray(value);
const byteLength = value => new TextEncoder().encode(value).byteLength;
/** @param {unknown} path @returns {string} */
export function validateFilename(path) {
    if (typeof path !== 'string' || path.length > LATEX_PROJECT_LIMITS.maxFilenameLength ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]*[.]tex$/i.test(path) ||
        /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:[.]|$)/i.test(path)) {
        fail('InvalidFilename', 'Use a portable .tex filename without folders, spaces or reserved device names.');
    }
    return path;
}
function validId(id) { return typeof id === 'string' && id.length > 0 && id.length <= LATEX_PROJECT_LIMITS.maxIdLength && /^[A-Za-z0-9_-]+$/.test(id); }
/** Validate structural changes while allowing existing concurrent name conflicts to be repaired. */
export function validateLatexProjectFiles(input, { allowNameConflicts = false } = {}) {
    if (!Array.isArray(input) || !input.length) fail('MissingMain', 'A LaTeX project needs a main file.');
    if (input.length > LATEX_PROJECT_LIMITS.maxFiles) fail('TooManyFiles', 'The LaTeX project exceeds the file-count limit.');
    const ids = new Set(), paths = new Set(); let total = 0;
    const files = input.map(file => {
        if (!object(file) || !validId(file.id) || typeof file.source !== 'string' || (file.removed !== undefined && typeof file.removed !== 'boolean')) fail('InvalidFile', 'A LaTeX source file is invalid.');
        if (ids.has(file.id)) fail('DuplicateFileId', 'LaTeX file IDs must be unique.');
        ids.add(file.id); const path = validateFilename(file.path), removed = file.removed === true;
        if (!removed && !allowNameConflicts && paths.has(path.toLowerCase())) fail('DuplicateFilename', 'Two active LaTeX files have the same filename. Rename one before compiling.');
        if (!removed) paths.add(path.toLowerCase());
        const bytes = byteLength(file.source);
        if (bytes > LATEX_PROJECT_LIMITS.maxFileBytes) fail('FileTooLarge', 'A LaTeX file exceeds the source-byte limit.');
        total += bytes;
        return { id: file.id, path, source: file.source, removed };
    });
    if (total > LATEX_PROJECT_LIMITS.maxTotalBytes) fail('ProjectTooLarge', 'The LaTeX project exceeds the total source-byte limit.');
    return files;
}
/** @param {unknown} value @returns {CListLatexProjectSnapshot} Detached supported fields only. */
export function validateLatexProject(value, {allowNameConflicts=false} = {}) {
    if (!object(value) || value.schemaVersion !== LATEX_PROJECT_VERSION) fail('UnsupportedVersion', 'This LaTeX project version is not supported.');
    if (!validId(value.mainFileId)) fail('MissingMain', 'Choose a valid main file.');
    const files = validateLatexProjectFiles(value.files,{allowNameConflicts});
    if (!files.some(file => file.id === value.mainFileId && !file.removed)) fail('MissingMain', 'The main file is missing or removed.');
    return { schemaVersion: LATEX_PROJECT_VERSION, mainFileId: value.mainFileId, files };
}
/** @returns {CListLatexProjectSnapshot} New data only; never writes into a document. */
export function seedDefaultProject() {
    const slash = String.fromCharCode(92);
    const source = [slash + 'documentclass{article}', slash + 'begin{document}', '', slash + 'end{document}', ''].join(String.fromCharCode(10));
    return validateLatexProject({ schemaVersion: 1, mainFileId: 'main', files: [{ id: 'main', path: 'main.tex', source }] });
}
/** @param {CListLatexProjectSnapshot} project @returns {CListLatexCompileSnapshot} */
export function buildCompileSnapshot(project) {
    const captured = validateLatexProject(project), main = captured.files.find(file => file.id === captured.mainFileId);
    return { projectVersion: LATEX_PROJECT_VERSION, mainFile: main.path,
        files: captured.files.filter(file => !file.removed).map(({path,source}) => ({path,source}))
            .sort((a,b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0) };
}

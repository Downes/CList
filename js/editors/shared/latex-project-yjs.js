/// <reference path="../../core/clist-types.js" />
import { LATEX_PROJECT_VERSION, LatexProjectError, validateLatexProject, seedDefaultProject } from './latex-project-contract.js?v=2026-12-17.1';
// Explicit Yjs adapter. Construction creates a NEW document only; openers never seed.
/** @param {Object} Y @param {CListLatexProjectSnapshot} [snapshot] @returns {Object} */
export function createLatexProjectDocument(Y, snapshot = seedDefaultProject(), {allowNameConflicts=false} = {}) {
    const project = validateLatexProject(snapshot,{allowNameConflicts}), doc = new Y.Doc();
    try {
        doc.transact(() => {
            const metadata = doc.getMap('latex-project'), files = doc.getMap('latex-files');
            metadata.set('schemaVersion', LATEX_PROJECT_VERSION); metadata.set('mainFileId', project.mainFileId);
            for (const file of project.files) {
                const entry = new Y.Map(); entry.set('path', file.path); entry.set('source', new Y.Text(file.source)); entry.set('removed', file.removed);
                files.set(file.id, entry);
            }
        });
        return doc;
    } catch (error) { doc.destroy(); throw error; }
}
/**
 * Read without repairing, renaming, seeding or validating away concurrent conflicts.
 * Caller validates before compile/export; UI can display a duplicate-name conflict.
 * @param {Object} doc @param {Object} Y @returns {CListLatexProjectSnapshot}
 */
export function readLatexProjectSnapshot(doc, Y) {
    if (!doc.share.has('latex-project') || !doc.share.has('latex-files')) throw new LatexProjectError('UnsupportedVersion', 'This document does not contain a supported multi-file LaTeX project.');
    const metadata = doc.getMap('latex-project'), files = doc.getMap('latex-files');
    if (metadata.get('schemaVersion') !== LATEX_PROJECT_VERSION) throw new LatexProjectError('UnsupportedVersion', 'This LaTeX project version is not supported.');
    const rows = [];
    files.forEach((entry,id) => {
        if (!(entry instanceof Y.Map) || !(entry.get('source') instanceof Y.Text)) throw new LatexProjectError('InvalidFile', 'A shared LaTeX file has an invalid source structure.');
        rows.push({ id, path: entry.get('path'), source: entry.get('source').toString(), removed: entry.get('removed') ?? false });
    });
    return { schemaVersion: LATEX_PROJECT_VERSION, mainFileId: metadata.get('mainFileId'), files: rows };
}

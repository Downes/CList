/// <reference path="../core/clist-types.js" />
// Trusted editor discovery only; no mounts, accounts, storage or service requests.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
/** @returns {CListEditorFeatureCatalog} */
function createEditorFeatureCatalog() {
    const entries = new Map();
    return Object.freeze({
        /** @param {CListEditorFeatureDescriptor} value */
        register(value) {
            if (!value || !['key','group','label','icon'].every(key => typeof value[key] === 'string' && value[key].trim())
                || !Array.isArray(value.contentTypes) || !value.contentTypes.every(type => typeof type === 'string' && type.trim())
                || typeof value.requiresRegistration !== 'boolean') throw new Error('Invalid editor feature metadata.');
            if (entries.has(value.key)) throw new Error('Duplicate editor feature: ' + value.key);
            const requiresDefaults = Array.isArray(value.requiresDefaults)
                ? value.requiresDefaults.filter(key => typeof key === 'string' && key.trim()) : [];
            const entry = Object.freeze({ key: value.key, group: value.group, label: value.label, icon: value.icon,
                contentTypes: Object.freeze([...value.contentTypes]), requiresRegistration: value.requiresRegistration,
                requiresDefaults: Object.freeze(requiresDefaults) });
            entries.set(entry.key, entry);
            return entry;
        },
        get(key) { return entries.get(key) || null; },
        list() { return [...entries.values()]; },
    });
}
window.CList.editorFeatures = createEditorFeatureCatalog();
// Last column: defaults.js addresses an editor needs; a blank address hides it on this server.
// LaTeX needs only Collab: with no compiler the PDF button explains that one is needed.
for (const [key, group, label, icon, contentTypes, requiresRegistration, requiresDefaults] of [
    ['texteditor','editor-framework','Text','notes',['text/plain'],false],
    ['tinymce','html-editor','HTML (TinyMCE)','web',['text/html'],false],
    ['collab','collab-core','Collab','group',['text/html'],true,['COLLAB']],
    ['latex','latex','LaTeX','functions',['text/plain','application/vnd.clist.latex-project+json'],true,['COLLAB']],
    ['slides','slides','Slides','slideshow',['application/vnd.clist.slides+json','application/vnd.clist.slide-layout+json','application/vnd.openxmlformats-officedocument.presentationml.presentation'],false],
    ['annotate-edit','annotation-editor','Annotate','edit',['text/plain','text/html','application/vnd.clist.annotation+json'],false],
    ['collection','collections','Collection','playlist_add',[],false],
    ['event','calendar-tools','Event','event',[],false],
    ['survey','survey','Survey','poll',['application/vnd.clist.survey+json'],false,['SURVEY']],
]) window.CList.editorFeatures.register({key, group, label, icon, contentTypes, requiresRegistration, requiresDefaults});

// False when an editor needs a server address (requiresDefaults) the admin left blank.
function editorFeatureOffered(metadata) {
    const set = typeof serviceDefaultSet === 'function' ? serviceDefaultSet : () => true;
    return !metadata?.requiresDefaults?.length || metadata.requiresDefaults.every(key => set(key));
}
window.editorFeatureOffered = editorFeatureOffered;

// Loaded handlers remain authoritative; retain legacy/service/extension discovery.
// Missing implementations are metadata choices, never fake executable handlers.
function editorFeatureCandidates(handlers, registered, localOnly = false) {
    const catalogue = window.CList.editorFeatures;
    const keys = [...new Set([...Object.keys(handlers), ...catalogue.list().map(entry => entry.key)])];
    return keys.flatMap(key => {
        const handler = handlers[key], metadata = catalogue.get(key);
        if (!editorFeatureOffered(metadata)) return [];
        if (handler) {
            if (typeof handler.initialize !== 'function' || (handler.visible && !handler.visible())) return [];
            if (handler.requiresAccount && (localOnly || !handler.isActive?.())) return [];
            return [{key, group: metadata?.group || null, label: handler.label || key, icon: handler.icon,
                contentTypes: [...(handler.contentTypes || [])]}];
        }
        if (!metadata || (metadata.requiresRegistration && !registered)) return [];
        return [{key, group: metadata.group, label: metadata.label, icon: metadata.icon, contentTypes: [...metadata.contentTypes]}];
    });
}

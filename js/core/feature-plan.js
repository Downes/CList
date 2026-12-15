/// <reference path="./clist-types.js" />
// DOM-free validation and dependency ordering for trusted script groups.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
function featurePlanError(message) {
    const error = new Error(message);
    error.reloadRequired = true;
    return error;
}

/** @param {CListFeatureGroup[]|string[]} input @returns {CListFeaturePlan} */
function createFeaturePlan(input) {
    // Flat manifests remain supported for standalone/legacy startup callers.
    if (!Array.isArray(input)) throw featurePlanError('Invalid feature group manifest.');
    const definitions = input.every(entry => typeof entry === 'string')
        ? [{id: 'legacy', requires: [], scripts: input}] : input;
    const groups = new Map(), versions = new Map();
    for (const entry of definitions) {
        if (!entry || typeof entry.id !== 'string' || !entry.id.trim() ||
            !Array.isArray(entry.requires) || !entry.requires.every(id => typeof id === 'string' && id.trim()) ||
            !Array.isArray(entry.scripts) || (entry.foundation !== undefined && typeof entry.foundation !== 'boolean') ||
                (entry.onDemand !== undefined && typeof entry.onDemand !== 'boolean') ||
                (entry.onDemand === true && (entry.foundation === true || entry.accountType !== undefined)) ||
                (entry.accountType !== undefined && (typeof entry.accountType !== 'string' || !entry.accountType.trim()))) throw featurePlanError('Invalid feature group definition.');
        if (groups.has(entry.id)) throw featurePlanError('Duplicate feature group: ' + entry.id);
        for (const url of entry.scripts) {
            if (typeof url !== 'string' || !/^(?:\.\/)?(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+\.js(?:\?[^#\s]*)?$/.test(url)) {
                throw featurePlanError('Invalid local feature script URL.');
            }
            const path = url.replace(/^\.\//, '').split('?')[0];
            if (versions.has(path) && versions.get(path) !== url) throw featurePlanError('Conflicting feature script URLs: ' + path);
            versions.set(path, url);
        }
        groups.set(entry.id, Object.freeze({id: entry.id, foundation: entry.foundation === true, onDemand: entry.onDemand === true, accountType: entry.accountType || null,
            requires: Object.freeze([...entry.requires]), scripts: Object.freeze([...entry.scripts])}));
    }
    for (const group of groups.values()) for (const id of group.requires) {
        if (!groups.has(id)) throw featurePlanError('Missing feature dependency: ' + id);
    }
    const ids = Object.freeze([...groups.keys()]);
    const resolve = requested => {
        if (!Array.isArray(requested)) throw featurePlanError('Feature group selection must be an array.');
        const wanted = new Set(), visiting = new Set(), ordered = [];
        const visit = id => {
            if (typeof id !== 'string' || !groups.has(id)) throw featurePlanError('Unknown feature group: ' + String(id));
            if (visiting.has(id)) throw featurePlanError('Cyclic feature dependency: ' + id);
            if (wanted.has(id)) return;
            visiting.add(id);
            for (const dependency of groups.get(id).requires) visit(dependency);
            visiting.delete(id); wanted.add(id); ordered.push(id);
        };
        // Caller order is meaningful; startup requests the manifest's full order.
        for (const id of requested) visit(id);
        return Object.freeze({ids: Object.freeze(ordered), scripts: Object.freeze(
            [...new Set(ordered.flatMap(id => groups.get(id).scripts))])});
    };
    const all = resolve(ids); // Detect cycles before any script effects, including unrequested groups.
    const foundation = resolve(ids.filter(id => groups.get(id).foundation));
    if (foundation.ids.some(id => groups.get(id).onDemand)) throw featurePlanError('Foundation cannot depend on demand-only groups.');
    if (foundation.scripts.some((url,index) => all.scripts[index] !== url)) {
        throw featurePlanError('Foundation groups must form a dependency-closed prefix of feature loading.');
    }
    const forAccountTypes = (types, disabledTypes = [], { servicesOnly = false } = {}) => {
        if (types !== null && (!Array.isArray(types) || types.some(type => typeof type !== 'string'))) throw featurePlanError('Invalid account type selection.');
        if (disabledTypes !== null && (!Array.isArray(disabledTypes) || disabledTypes.some(type => typeof type !== 'string'))) throw featurePlanError('Invalid disabled service types.');
        const enabled = new Set(types || []), disabled = new Set(disabledTypes || []);
        return resolve(ids.filter(id => (!servicesOnly && !groups.get(id).accountType && !groups.get(id).onDemand)
            || (groups.get(id).accountType && disabledTypes !== null && !disabled.has(groups.get(id).accountType)
                && (types === null || enabled.has(groups.get(id).accountType)))));
    };
    return Object.freeze({ids, scripts: all.scripts, foundation, resolve, forAccountTypes});
}

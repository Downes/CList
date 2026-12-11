/// <reference path="./clist-types.js" />
// Serialized script effects; DOM transport and visible feedback remain caller-owned.
// Copyright Stephen Downes 2026. CC BY 4.0; provided AS IS, without warranty.
/** @param {CListFeatureGroup[]|string[]} groups @param {Object} deps @returns {CListFeatureLoader} */
function createFeatureLoader(groups, deps) {
    const plan = createFeaturePlan(groups), loaded = new Set(), pending = new Map();
    let queue = Promise.resolve(), unsafe = null;
    const loadGroups = ids => {
        let selection;
        try { selection = plan.resolve(ids); }
        catch (error) { return Promise.reject(error); }
        const key = JSON.stringify(selection.ids);
        if (pending.has(key)) return pending.get(key);
        const work = queue.then(async () => {
            if (unsafe) throw unsafe;
            for (const url of selection.scripts) {
                if (loaded.has(url)) continue;
                try { await deps.loadScript(url); }
                catch (error) {
                    // Partially evaluated classic globals cannot safely be replayed on this page.
                    if (error.reloadRequired) unsafe = error;
                    throw error;
                }
                loaded.add(url);
                await deps.onLoaded?.(url, loaded.size);
            }
            return true;
        });
        const result = work.finally(() => pending.delete(key));
        pending.set(key, result);
        // Recover only the private queue; every caller still receives the original rejection.
        queue = result.then(() => undefined, () => undefined);
        return result;
    };
    const loadAccountTypes = (types, disabledTypes = []) => {
        try { return loadGroups(plan.forAccountTypes(types, disabledTypes).ids); }
        catch (error) { return Promise.reject(error); }
    };
    return Object.freeze({loadGroups, loadAccountTypes, loadAll: () => loadGroups(plan.ids),
        loadFoundation: () => loadGroups(plan.foundation.ids), foundationCount: plan.foundation.scripts.length,
        total: plan.scripts.length, loadedCount: () => loaded.size});
}

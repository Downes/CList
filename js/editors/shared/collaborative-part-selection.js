/// <reference path="../../core/clist-types.js" />
// Local part selection only: no document content, Yjs, DOM, credentials or effects.
// Extracted from Slides; adapters own permissions, rendering and shared mutations.
function validIds(ids) {
    if (!Array.isArray(ids) || ids.some(id => typeof id !== 'string' || !id.trim())) {
        throw new TypeError('Part IDs must be nonempty strings.');
    }
    return [...new Set(ids)];
}
/**
 * @param {string[]} ids Valid IDs in the adapter's display order.
 * @param {CListPartSelection} previous
 * @param {{multiple?:boolean,reset?:boolean}} [options]
 * @returns {CListPartSelection}
 */
export function reconcilePartSelection(ids, previous, { multiple = true, reset = false } = {}) {
    const order = validIds(ids);
    const activeId = order.includes(previous.activeId) ? previous.activeId : order[0] ?? null;
    if (activeId === null) return { activeId: null, selectedIds: [], anchorId: null };
    const changed = reset || activeId !== previous.activeId;
    const members = new Set(previous.selectedIds);
    const selectedIds = !multiple || changed ? [activeId] : order.filter(id => members.has(id));
    if (!selectedIds.length) selectedIds.push(activeId);
    const anchorId = !multiple || changed || !order.includes(previous.anchorId) ? activeId : previous.anchorId;
    return { activeId, selectedIds, anchorId };
}
/**
 * @param {string[]} ids
 * @param {CListPartSelection} previous
 * @param {string} id Requested target; unknown targets leave reconciled selection intact.
 * @param {{multiple?:boolean,range?:boolean,additive?:boolean,toggle?:boolean}} [options]
 * @returns {CListPartSelection}
 */
export function selectPart(ids, previous, id, { multiple = true, range = false, additive = false, toggle = false } = {}) {
    const order = validIds(ids), state = reconcilePartSelection(order, previous, { multiple });
    if (!order.includes(id)) return state;
    if (!multiple) return { activeId: id, selectedIds: [id], anchorId: id };
    if (range) {
        const from = order.indexOf(state.anchorId), to = order.indexOf(id);
        const members = new Set(additive ? state.selectedIds : []);
        for (const key of order.slice(Math.min(from, to), Math.max(from, to) + 1)) members.add(key);
        return { activeId: id, selectedIds: order.filter(key => members.has(key)), anchorId: state.anchorId };
    }
    if (toggle) {
        const members = new Set(state.selectedIds);
        if (members.has(id) && members.size > 1) members.delete(id); else members.add(id);
        const selectedIds = order.filter(key => members.has(key));
        const activeId = members.has(id) ? id : members.has(state.activeId) ? state.activeId : selectedIds[0];
        return { activeId, selectedIds, anchorId: id };
    }
    return { activeId: id, selectedIds: [id], anchorId: id };
}

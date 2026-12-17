// Owned DOM rows by stable identity. Content, selection and permissions are adapters.
export function createKeyedPartList({ container, createRow, updateRow, destroyRow = () => {} }) {
    const rows = new Map(); let disposed = false;
    const current = entry => !disposed && rows.get(entry.id) === entry &&
        entry.row?.element.parentNode === container && container.isConnected !== false;
    function remove(entry) {
        rows.delete(entry.id);
        try { destroyRow(entry.row); } finally { entry.row.element.remove(); }
    }
    return {
        sync(items) {
            if (disposed) return false;
            const ids = items.map(item => item.id);
            if (ids.some(id => typeof id !== 'string' || !id) || new Set(ids).size !== ids.length) throw new TypeError('Part list needs unique nonempty IDs.');
            const wanted = new Set(ids);
            for (const entry of rows.values()) if (!wanted.has(entry.id)) remove(entry);
            let cursor = container.firstElementChild;
            items.forEach((item,index) => {
                let entry = rows.get(item.id);
                if (!entry) {
                    entry = { id: item.id, row: null };
                    const row = createRow(item, { isCurrent: () => current(entry) });
                    if (!row?.element) throw new TypeError('Part row needs an element.');
                    entry.row = row; rows.set(item.id, entry);
                }
                updateRow(entry.row, item, index);
                const element = entry.row.element;
                if (cursor === element) cursor = cursor.nextElementSibling;
                else container.insertBefore(element, cursor);
            });
            return true;
        },
        focus(id) {
            const entry = rows.get(id); if (!entry || !current(entry)) return false;
            (entry.row.focusTarget || entry.row.element).focus({ preventScroll: true }); return true;
        },
        destroy() {
            if (disposed) return;
            disposed = true; const errors = [];
            for (const entry of [...rows.values()]) { try { remove(entry); } catch (error) { errors.push(error); } }
            if (errors.length) throw new AggregateError(errors, 'Some part rows could not be released.');
        },
    };
}

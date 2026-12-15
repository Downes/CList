/** @returns {Promise<{wsUrl:string,documents:CListCollabDocumentListEntry[]}>} */
async function readCollabDocuments(snapshot, deps) {
    deps.assertCurrent();
    if (!snapshot.token) throw Error('Log in to browse collaboration documents.');
    const accounts = snapshot.accounts.length ? snapshot.accounts : await deps.accounts(snapshot.storeUrl);
    deps.assertCurrent();
    if (!Array.isArray(accounts)) throw Error('Could not read collaboration accounts.');
    const wsUrl = deps.server(accounts) || snapshot.defaultServer;
    if (!/^wss?:\/\/|^https?:\/\//.test(wsUrl)) throw Error('Invalid collaboration server URL.');
    const response = await deps.fetch(deps.restBase(wsUrl) + '/api/documents', { headers: { Authorization: 'Bearer ' + snapshot.token } });
    deps.assertCurrent();
    if (!response.ok) throw Error('Server returned ' + response.status);
    const data = await response.json(); deps.assertCurrent();
    if (!Array.isArray(data)) throw Error('Invalid collaboration document list.');
    /** @type {CListCollabDocumentListEntry[]} */
    const documents = data.map(record => {
        if (!record || typeof record.id !== 'string' || !record.id || (record.title != null && typeof record.title !== 'string') || (record.format != null && typeof record.format !== 'string')) throw Error('Invalid collaboration document entry.');
        return { id: record.id, title: record.title || '', format: record.format || null };
    });
    return { wsUrl, documents };
}

// Resolve selected v1 metadata before touching an editor. IDs remain opaque.
/** @returns {Promise<CListOwnedCollabDocumentSelection>} */
async function inspectOwnedCollabDocument(record, server, snapshot, deps) {
    deps.assertCurrent();
    try {
        const document=await deps.read({server,docId:record.id,token:snapshot.token},deps.assertCurrent);
        deps.assertCurrent();
        if(document.id!==record.id)throw Error('The server returned a different document.');
        return {id:record.id,title:document.title || record.title || '',format:document.format,document};
    } catch(error) {
        if(![404,409].includes(error.status))throw error;
        deps.assertCurrent();
        const legacy=await deps.legacy({server,docId:record.id,token:snapshot.token},deps.assertCurrent);
        deps.assertCurrent();
        if(legacy.id!==record.id)throw Error('The server returned a different document.');
        return {id:record.id,title:legacy.title || record.title || '',format:null,document:null};
    }
}

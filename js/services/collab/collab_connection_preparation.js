// Transient captured configuration only. Existing callers own resource replacement
// and UI feedback; this boundary never constructs/destroys editor or socket objects.
function createCollabConnectionPreparation(deps) {
    let generation = 0, pending = 0, latest = null;
    const state = () => {
        if (!latest || !deps.current(latest.snapshot)) return;
        /** @type {CListCollabPreparationState} */
        const value = { phase: latest.phase, pending }; deps.state(value);
    };
    return {
        async prepare(options = {}) {
            const id = ++generation, snapshot = deps.capture();
            const operation = latest = { snapshot, phase: 'preparing' };
            const current = () => generation === id && deps.current(snapshot) && (!options.current || options.current());
            const assertCurrent = () => {
                if (!current()) throw Object.assign(Error('The collaboration connection target expired.'), { code: 'ExpiredCollabPreparation' });
            };
            pending++; state();
            try {
                assertCurrent();
                const authorization = options.authorization === undefined ? undefined : options.authorization && { ...options.authorization };
                if (authorization !== undefined && (!authorization || authorization.kind !== 'invitation' ||
                    !['read','edit'].includes(authorization.role) || typeof authorization.token !== 'string' ||
                    !authorization.token.startsWith('clist-invite-v1:') || options.local))
                    throw Error('Invalid document invitation authorization.');
                const mode = options.mode || (authorization?.role === 'read' ? 'read' : 'edit');
                if (!['read','edit'].includes(mode) || (authorization?.role === 'read' && mode === 'edit'))
                    throw Error('This document invitation does not allow editing.');
                const wsUrl = options.local ? null : (options.wsUrl || await deps.server()); assertCurrent();
                if (!options.local && !authorization && options.wsUrl) {
                    const configured = await deps.server(); assertCurrent();
                    const canonical = value => {
                        const url = new URL(value);
                        if (!['ws:', 'wss:'].includes(url.protocol) || url.username || url.password || url.search || url.hash)
                            throw Error('Invalid collaboration server.');
                        return url.href.replace(/\/$/, '');
                    };
                    if (canonical(wsUrl) !== canonical(configured))
                        throw Error('This collaboration server is not your configured server. Open an invitation-scoped /share/ link instead.');
                }
                const modules = await deps.load(); assertCurrent();
                const target = { ...snapshot, local: !!options.local, docId: options.docId, mode, wsUrl, modules,
                    authentication: authorization ? 'invitation' : 'account', accountToken: snapshot.token || 'anonymous',
                    token: authorization ? authorization.token : snapshot.token || 'anonymous',
                    username: snapshot.username && snapshot.username !== 'none' ? snapshot.username : 'Anonymous',
                    assertCurrent };
                if (!target.local && !authorization && deps.prepareDocument) {
                    target.document = await deps.prepareDocument(target, options); assertCurrent();
                }
                operation.phase = 'ready';
                return target;
            } catch (error) { operation.phase = 'error'; throw error; }
            finally { pending--; state(); }
        }
    };
}

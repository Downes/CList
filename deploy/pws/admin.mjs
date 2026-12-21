// CList admin-settings contract, adapted to Fastify and Node's built-in SQLite.
import { DatabaseSync } from 'node:sqlite';

const schema = [{ key: 'PROVISIONING_ENABLED', label: 'Administrator Space creation enabled', type: 'boolean', sensitive: false, help: 'Allow configured CList administrators to create Spaces with both their hosted KVStore session and a valid PWS DID signature. Existing Spaces are unaffected.' }];
const key = schema[0].key;

export function openSettings(filename) {
    const db = new DatabaseSync(filename);
    db.exec('CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL DEFAULT (unixepoch()))');
    const get = db.prepare('SELECT value FROM app_settings WHERE key = ?');
    const put = db.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=unixepoch()');
    return {
        enabled: () => get.get(key)?.value === 'true',
        setEnabled: value => { if (value !== 'true' && value !== 'false') throw new Error('Expected boolean string'); put.run(key, value); },
        close: () => db.close()
    };
}

export function createAdminVerifier({ kvstoreUrl, adminUsernames, fetcher = globalThis.fetch }) {
    const base = new URL(kvstoreUrl);
    if (base.protocol !== 'https:' || base.username || base.password || base.pathname !== '/' || base.search || base.hash) throw new Error('KVSTORE_URL must be an HTTPS origin.');
    const admins = new Set(adminUsernames.split(',').map(s => s.trim()).filter(Boolean));
    if (!admins.size) throw new Error('ADMIN_USERNAMES must not be empty.');
    return async header => {
        const match = typeof header === 'string' && /^Bearer ([^\s,]+)$/i.exec(header);
        if (!match) return 401;
        try {
            const response = await fetcher(`${base.origin}/auth/verify`, { headers: { Authorization: `Bearer ${match[1]}` }, redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(5000) });
            if (response.status === 401 || response.status === 403) return 401;
            if (!response.ok) return 503;
            const data = await response.json();
            if (typeof data?.username !== 'string' || !data.username) return 401;
            return admins.has(data.username) ? 200 : 403;
        } catch { return 503; }
    };
}

export function createProvisioningGate({ settings, verifyAdmin }) {
    return async ({ request }) => {
        // Only Space creation is in scope. Never grant a bypass of DID proof.
        if (!['/spaces', '/spaces/', '/space/:spaceId/meta'].includes(request.routeOptions?.url)) return 'deny';
        if (!settings.enabled()) return 'deny';
        const result = await verifyAdmin(request.headers['x-clist-authorization']);
        // Preserve PWS verification of the request body/controller and signature.
        return result === 200 && settings.enabled() ? 'verify' : 'deny';
    };
}

export function registerAdminSettings(app, { settings, verifyAdmin }) {
    const snapshot = () => ({ schema, values: { [key]: String(settings.enabled()) } });
    async function requireAdmin(request, reply) {
        reply.header('Cache-Control', 'no-store');
        const status = await verifyAdmin(request.headers.authorization);
        if (status !== 200) {
            reply.code(status).send({ error: status === 401 ? 'Unauthorized' : status === 403 ? 'Forbidden' : 'Identity provider unavailable' });
            return false;
        }
        return true;
    }
    app.get('/admin/settings', async (request, reply) => {
        if (await requireAdmin(request, reply)) return snapshot();
    });
    app.put('/admin/settings', { bodyLimit: 65536 }, async (request, reply) => {
        if (!await requireAdmin(request, reply)) return;
        const body = request.body;
        if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length !== 1 || !Object.hasOwn(body, key) || !['true', 'false'].includes(body[key])) {
            return reply.code(400).send({ error: 'Expected only PROVISIONING_ENABLED as true/false string' });
        }
        settings.setEnabled(body[key]);
        return snapshot();
    });
}

// Runs in /app/clist/ on the pinned upstream runtime image. No source patches.
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fastifyWas } from '../dist/index.js';
import { assertFreshBuild, loadConfigFromEnv } from '../dist/config.default.js';
import { createAdminVerifier, createProvisioningGate, openSettings, registerAdminSettings } from './admin.mjs';

export function createCListApp({ env = process.env, fetcher = globalThis.fetch, logger = true } = {}) {
    assertFreshBuild();
    const config = loadConfigFromEnv(env);
    if (config.databaseUrl || !config.dataDir || !env.CLIST_ADMIN_DATA_DIR || config.onboardingToken !== undefined) throw new Error('Pilot expects separate filesystem/admin dirs and no shared onboarding token.');
    if (![config.storageLimitPerSpace, config.maxUploadBytes, config.maxSpacesPerController, config.maxCollectionsPerSpace].every(n => Number.isFinite(n) && n > 0)) throw new Error('Finite positive pilot quotas required.');
    const verifyAdmin = createAdminVerifier({ kvstoreUrl: env.KVSTORE_URL, adminUsernames: env.ADMIN_USERNAMES || '', fetcher });
    mkdirSync(env.CLIST_ADMIN_DATA_DIR, { recursive: true, mode: 0o700 });
    const settings = openSettings(join(env.CLIST_ADMIN_DATA_DIR, 'settings.sqlite'));
    const app = Fastify({ logger: logger ? { redact: ['req.headers.authorization', 'req.headers["x-clist-authorization"]'] } : false });
    // Restrict optional ephemeral-exchange and WebKMS routes for this pilot.
    app.addHook('onRequest', async (request, reply) => {
        const paths = [request.url.split('?')[0], request.routeOptions?.url || ''];
        if (paths.some(path => path.startsWith('/workflows/') || path === '/kms' || path.startsWith('/kms/'))) return reply.code(404).send({ error: 'Not available in this pilot' });
    });
    app.addHook('onClose', async () => settings.close());
    app.register(cors, { origin: '*', methods: ['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'OPTIONS'], exposedHeaders: ['Location', 'ETag', 'Link', 'Allow'], maxAge: 3600 });
    app.register(fastifyWas, {
        serverUrl: config.serverUrl, dataDir: config.dataDir, originId: config.originId,
        storageLimitPerSpace: config.storageLimitPerSpace, maxUploadBytes: config.maxUploadBytes,
        maxSpacesPerController: config.maxSpacesPerController, maxCollectionsPerSpace: config.maxCollectionsPerSpace,
        authorizeProvisioning: createProvisioningGate({ settings, verifyAdmin }),
        enabledBackendProviders: [], discloseVersion: config.discloseVersion, cors: false
    });
    app.register(async routes => {
        registerAdminSettings(routes, { settings, verifyAdmin });
        routes.get('/', async () => ({ name: 'CList PWS pilot', service: `${config.serverUrl}/service` }));
        routes.get('/health', async () => ({ status: 'pass' }));
    });
    return { app, config };
}

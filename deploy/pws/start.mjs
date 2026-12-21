import { createCListApp } from './server.mjs';
const { app, config } = createCListApp();
for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, async () => {
    try { await app.close(); process.exitCode = 0; } catch { process.exitCode = 1; }
});
await app.listen({ host: config.host, port: config.port });

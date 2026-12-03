import { getConfig } from './config.js';
import { createDatabase } from './db.js';
import { createRepository } from './repository.js';
import { createApp } from './app.js';

const config = getConfig();
const pool = createDatabase(config.databaseUrl);
const app = createApp({
  repository: createRepository(pool),
  accessKey: config.accessKey,
  corsOrigins: config.corsOrigins
});

const server = app.listen(config.port, '0.0.0.0', () => {
  console.info(`CampusFlow API disponible en el puerto ${config.port}.`);
});

async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

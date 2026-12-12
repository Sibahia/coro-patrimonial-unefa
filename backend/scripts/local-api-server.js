import { MongoMemoryServer } from 'mongodb-memory-server';
import { runSeed } from './seeders/seed.js';

const mongo = await MongoMemoryServer.create();
process.env.MONGO_URI = mongo.getUri();
process.env.PORT = process.env.PORT || '18516';
process.env.JWT_ACCESS_SECRET ||= 'local-dev-access-secret';
process.env.JWT_REFRESH_SECRET ||= 'local-dev-refresh-secret';
process.env.SEED_PASSWORD ||= 'CoroPatrimonial2026!';

const { default: WebServer } = await import('../bin/server.js');
const server = new WebServer();
const port = await server.listen();
await runSeed();

console.log(`[local-api] Mongo en memoria activo y semillas cargadas en http://127.0.0.1:${port}`);
console.log('[local-api] Usuarios: admin@coro.local | editor@coro.local | guide@coro.local | citizen@coro.local');

const shutdown = async () => {
  await new Promise((resolve) => server.server.close(resolve));
  await mongo.stop();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

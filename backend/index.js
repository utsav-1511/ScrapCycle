import app from './app.js';
import { env } from './config/env.js';
import { client } from './config/database.js';
import { createIndex as indexCodes } from './models/codes.js';
import { createIndex as indexSessions } from './models/sessions.js';
import { createIndex as indexListings } from './models/listings.js';

await client.connect();
await Promise.all([indexCodes(), indexSessions(), indexListings()]);
const port = Number(env.PORT || 3001);
const server = app.listen(port, env.BIND_HOST || '127.0.0.1', () => console.log('Campus Loop listening on port ' + port));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(async () => { await client.close(); }));
}

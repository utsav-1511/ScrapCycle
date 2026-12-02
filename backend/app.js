import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { env } from './config/env.js';
import { checkOrigin, handleError } from './middleware/api.js';
import authRoutes from './routes/auth.js';
import listingRoutes from './routes/listings.js';

const app = express();
app.disable('x-powered-by');
if (env.TRUST_PROXY_HOPS) app.set('trust proxy', Number(env.TRUST_PROXY_HOPS));
app.use('/api', checkOrigin);
app.use('/api', express.json({ limit: '1450kb' }));
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint not found.' }));
const dist = fileURLToPath(new URL('../frontend/dist', import.meta.url));
if (existsSync(dist)) app.use(express.static(dist));
app.use(handleError);

export default app;

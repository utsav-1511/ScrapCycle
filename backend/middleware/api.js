import { origin } from '../config/env.js';

export function checkOrigin(req, res, next) {
  res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.get('Origin') !== origin) {
    return res.status(403).json({ error: 'Request origin is not allowed.' });
  }
  next();
}

export function handleError(err, _req, res, _next) {
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'The photo is too large.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body.' });
  console.error('API request failed:', err.code || err.name);
  res.status(500).json({ error: 'Something went wrong. Try again.' });
}

import { sessions } from '../models/sessions.js';
import { sessionToken, hash, emailOf, domainOf } from '../utils/auth.js';

export async function identify(req, res, next) {
  const token = sessionToken(req);
  const session = token && await sessions.findOne({ _id: hash(token), expiresAt: { $gt: new Date() } });
  req.email = session && emailOf(session.email);
  req.domain = req.email && domainOf(req.email);
  next();
}

export function requireEmail(req, res, next) {
  if (!req.email) return res.status(401).json({ error: 'Verify your college email to access the marketplace.' });
  next();
}

import { rateLimit } from 'express-rate-limit';

export const throttle = limit => rateLimit({ windowMs: 15 * 60_000, limit, standardHeaders: 'draft-8', legacyHeaders: false,
  message: { error: 'Too many requests. Try again later.' } });

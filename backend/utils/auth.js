import crypto from 'node:crypto';
import { env, campuses, cookieName } from '../config/env.js';
import { clean } from './values.js';

const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const digest = (email, code) => crypto.createHmac('sha256', env.SESSION_SECRET).update(email + ':' + code).digest('hex');
const domainOf = email => email.slice(email.lastIndexOf('@') + 1);
const emailOf = value => {
  const email = clean(value).toLowerCase();
  return email.length <= 254 && /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@[a-z0-9.-]+$/.test(email) && campuses.has(domainOf(email)) ? email : null;
};
const sessionToken = req => (req.headers.cookie || '').match(new RegExp('(?:^|;\\s*)' + cookieName + '=([a-f0-9]{64})(?:;|$)'))?.[1];
const profile = email => ({ email, campus: campuses.get(domainOf(email)) });

export { hash, digest, domainOf, emailOf, sessionToken, profile };

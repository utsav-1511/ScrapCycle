const env = process.env;
const required = ['MONGODB_URI', 'COLLEGE_EMAIL_DOMAINS', 'SESSION_SECRET', 'SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'];
for (const name of required) {
  if (!env[name]) throw new Error('Set ' + name + ' in .env');
}
if (env.SESSION_SECRET.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters.');

const campuses = new Map(Object.entries(JSON.parse(env.COLLEGE_EMAIL_DOMAINS))
  .map(([domain, name]) => [domain.trim().toLowerCase(), name]));
if (!campuses.size || [...campuses].some(([domain, name]) =>
  !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(domain) || typeof name !== 'string' || !name.trim())) {
  throw new Error('COLLEGE_EMAIL_DOMAINS must map exact email domains to college names.');
}

const production = env.NODE_ENV === 'production';
const origin = new URL(env.APP_ORIGIN || 'http://127.0.0.1:5173').origin;
if (production && !origin.startsWith('https://')) throw new Error('Production requires an HTTPS APP_ORIGIN.');
const cookieName = production ? '__Host-campus_session' : 'campus_session';
const cookieOptions = { httpOnly: true, sameSite: 'strict', secure: production, path: '/' };
const ttl = { code: 10 * 60_000, cooldown: 60_000, session: 7 * 24 * 60 * 60_000, reservation: 24 * 60 * 60_000 };

export { env, campuses, origin, cookieName, cookieOptions, ttl };

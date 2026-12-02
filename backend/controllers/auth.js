import crypto from 'node:crypto';
import { env, cookieName, cookieOptions, ttl } from '../config/env.js';
import { mail } from '../config/mail.js';
import { codes } from '../models/codes.js';
import { sessions } from '../models/sessions.js';
import { emailOf, digest, sessionToken, hash, profile } from '../utils/auth.js';
import { expires, clean } from '../utils/values.js';

export async function sendCode(req, res) {
  const email = emailOf(req.body?.email);
  if (!email) return res.status(400).json({ error: 'Use an email from a participating college.' });
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  const challenge = { digest: digest(email, code), attempts: 0, expiresAt: expires(ttl.code), nextSend: expires(ttl.cooldown) };
  try {
    await codes.updateOne({ _id: email, nextSend: { $lte: new Date() } }, { $set: challenge }, { upsert: true });
  } catch (err) {
    if (err.code === 11000) return res.status(429).json({ error: 'Wait one minute before requesting another code.' });
    throw err;
  }
  try {
    await mail.sendMail({
      from: env.SMTP_FROM, to: email, subject: 'Your Campus Loop verification code',
      text: 'Your Campus Loop code is ' + code + '. It expires in 10 minutes. If you did not request this code, ignore this email.',
    });
  } catch (err) {
    await codes.deleteOne({ _id: email, digest: challenge.digest });
    console.error('Email delivery failed:', err.code || err.name);
    return res.status(503).json({ error: 'Could not send the verification email. Try again shortly.' });
  }
  res.json({ ok: true });
}

export async function verifyCode(req, res) {
  const email = emailOf(req.body?.email);
  const code = clean(req.body?.code);
  const invalid = () => res.status(400).json({ error: 'That code is invalid or expired. Check it or request a new one.' });
  if (!email || !/^\d{6}$/.test(code)) return invalid();
  const challenge = await codes.findOneAndUpdate(
    { _id: email, expiresAt: { $gt: new Date() }, attempts: { $lt: 5 } },
    { $inc: { attempts: 1 } },
    { returnDocument: 'after' },
  );
  const expected = digest(email, code);
  if (!challenge || !crypto.timingSafeEqual(Buffer.from(challenge.digest), Buffer.from(expected))) return invalid();
  const consumed = await codes.deleteOne({ _id: email, digest: expected, expiresAt: { $gt: new Date() } });
  if (!consumed.deletedCount) return invalid();

  const token = crypto.randomBytes(32).toString('hex');
  const oldToken = sessionToken(req);
  if (oldToken) await sessions.deleteOne({ _id: hash(oldToken) });
  await sessions.insertOne({ _id: hash(token), email, expiresAt: expires(ttl.session) });
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: ttl.session }).json({ user: profile(email) });
}

export async function signOut(req, res) {
  const token = sessionToken(req);
  if (token) await sessions.deleteOne({ _id: hash(token) });
  res.clearCookie(cookieName, cookieOptions).json({ ok: true });
}

export function getSession(req, res) {
  res.json({ user: req.email ? profile(req.email) : null });
}

import nodemailer from 'nodemailer';
import { env } from './env.js';

const smtpPort = Number(env.SMTP_PORT || 587);
export const mail = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: smtpPort,
  secure: smtpPort === 465,
  requireTLS: smtpPort !== 465,
  auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
});

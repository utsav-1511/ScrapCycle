import { db } from '../config/database.js';

export const sessions = db.collection('sessions');
export const createIndex = () => sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

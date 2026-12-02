import { db } from '../config/database.js';

export const codes = db.collection('codes');
export const createIndex = () => codes.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

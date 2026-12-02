import { db } from '../config/database.js';
import { ObjectId } from 'mongodb';
import { clean } from '../utils/values.js';

export const listings = db.collection('listings');
export const createIndex = () => listings.createIndex({ domain: 1, _id: -1 });

const categories = ['Textbooks', 'Electronics', 'Lab supplies', 'Hostel essentials', 'Other'];
const conditions = ['Like new', 'Good', 'Used'];
const itemScope = req => ({ _id: new ObjectId(req.params.id), domain: req.domain });
const active = now => ({ status: 'reserved', 'reservation.expiresAt': { $gt: now } });

const threadScope = (req, reservationId) => ({
  ...itemScope(req), ...active(new Date()), 'reservation.id': clean(reservationId),
  $or: [{ seller: req.email }, { 'reservation.buyer': req.email }],
});
const messagesFor = (item, email) => (item.messages || []).map(({ id, text, sender }) => ({ id, text, mine: sender === email }));

export { categories, conditions, itemScope, active, threadScope, messagesFor };

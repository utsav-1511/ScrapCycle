import crypto from 'node:crypto';
import { ObjectId } from 'mongodb';
import { listings, categories, conditions, itemScope, active, threadScope, messagesFor } from '../models/listings.js';
import { ttl } from '../config/env.js';
import { expires, clean } from '../utils/values.js';
import { readPhoto } from '../utils/readPhoto.js';

const conflict = res => res.status(409).json({ error: 'That action is no longer available. Refresh the listings and try again.' });

export async function listItems(req, res) {
  const before = req.query.before;
  if (before && (typeof before !== 'string' || !ObjectId.isValid(before))) return res.status(400).json({ error: 'Invalid listing cursor.' });
  const results = await listings.find(
    { domain: req.domain, ...(before && { _id: { $lt: new ObjectId(before) } }) },
    { projection: { image: 0, messages: 0 } },
  ).sort({ _id: -1 }).limit(31).toArray();
  const now = new Date();
  const page = results.slice(0, 30);
  res.json({
    next: results.length > 30 ? page.at(-1)._id.toHexString() : null,
    listings: page.map(item => {
      const reserved = item.status === 'reserved' && item.reservation?.expiresAt > now;
      const mine = item.seller === req.email;
      const reservedByMe = reserved && item.reservation.buyer === req.email;
      return {
        id: item._id, title: item.title, description: item.description, price: item.price, category: item.category,
        condition: item.condition, status: item.status === 'sold' ? 'sold' : reserved ? 'reserved' : 'available',
        photo: item.imageType ? '/api/listings/' + item._id + '/photo' : null, mine, reservedByMe,
        reservationId: reserved && (mine || reservedByMe) ? item.reservation.id : null,
      };
    }),
  });
}

export async function createItem(req, res) {
  const { title, description, category, condition, price, photo } = req.body || {};
  const amount = Number(price);
  const image = photo === undefined ? {} : readPhoto(photo);
  if (!clean(title) || clean(title).length > 100 || !clean(description) || clean(description).length > 1000 ||
      !categories.includes(category) || !conditions.includes(condition) ||
      !['number', 'string'].includes(typeof price) || String(price).trim() === '' ||
      !Number.isInteger(amount) || amount < 0 || amount > 1_000_000 || !image) {
    return res.status(400).json({ error: 'Check the listing details and use a JPEG, PNG, or WebP photo under 1 MB.' });
  }
  const { insertedId } = await listings.insertOne({
    title: clean(title), description: clean(description), category, condition, price: amount, ...image,
    seller: req.email, domain: req.domain, status: 'available', createdAt: new Date(),
  });
  res.status(201).json({ id: insertedId });
}

export async function getPhoto(req, res) {
  const item = await listings.findOne(itemScope(req), { projection: { image: 1, imageType: 1 } });
  if (!item?.image) return res.status(404).json({ error: 'Photo not found.' });
  res.type(item.imageType).send(Buffer.from(item.image.value()));
}

export async function reserveItem(req, res) {
  const updated = await listings.updateOne({
    ...itemScope(req), seller: { $ne: req.email },
    $or: [{ status: 'available' }, { status: 'reserved', 'reservation.expiresAt': { $lte: new Date() } }],
  }, {
    $set: { status: 'reserved', reservation: { id: crypto.randomUUID(), buyer: req.email, expiresAt: expires(ttl.reservation) }, messages: [] },
  });
  if (!updated.modifiedCount) return conflict(res);
  res.json({ ok: true });
}

export async function cancelReservation(req, res) {
  const updated = await listings.updateOne({
    ...itemScope(req), ...active(new Date()), 'reservation.id': clean(req.body?.reservationId),
    $or: [{ seller: req.email }, { 'reservation.buyer': req.email }],
  }, { $set: { status: 'available' }, $unset: { reservation: '', messages: '' } });
  if (!updated.modifiedCount) return conflict(res);
  res.json({ ok: true });
}

export async function sellItem(req, res) {
  const reservationId = clean(req.body?.reservationId);
  const state = reservationId
    ? { ...active(new Date()), 'reservation.id': reservationId }
    : { $or: [{ status: 'available' }, { status: 'reserved', 'reservation.expiresAt': { $lte: new Date() } }] };
  const updated = await listings.updateOne({
    ...itemScope(req), seller: req.email, ...state,
  }, { $set: { status: 'sold', soldAt: new Date() }, $unset: { reservation: '', messages: '' } });
  if (!updated.modifiedCount) return conflict(res);
  res.json({ ok: true });
}

export async function listMessages(req, res) {
  const item = await listings.findOne(threadScope(req, req.query.reservationId), { projection: { messages: 1 } });
  if (!item) return res.status(404).json({ error: 'No active pickup conversation.' });
  res.json({ messages: messagesFor(item, req.email) });
}

export async function sendMessage(req, res) {
  const text = clean(req.body?.text);
  if (!text || text.length > 500) return res.status(400).json({ error: 'Enter a message up to 500 characters.' });
  const item = await listings.findOneAndUpdate(threadScope(req, req.body?.reservationId), {
    $push: { messages: { $each: [{ id: crypto.randomUUID(), text, sender: req.email }], $slice: -100 } },
  }, { returnDocument: 'after', projection: { messages: 1 } });
  if (!item) return res.status(404).json({ error: 'No active pickup conversation.' });
  res.json({ messages: messagesFor(item, req.email) });
}

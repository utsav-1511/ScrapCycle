import { ObjectId } from 'mongodb';

export function validateListingId(req, res, next) {
  return ObjectId.isValid(req.params.id) ? next() : res.status(404).json({ error: 'Listing not found.' });
}

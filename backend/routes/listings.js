import { Router } from 'express';
import { listItems, createItem, getPhoto, reserveItem, cancelReservation, sellItem, listMessages, sendMessage } from '../controllers/listings.js';
import { identify, requireEmail } from '../middleware/auth.js';
import { validateListingId } from '../middleware/listingId.js';

const router = Router();
router.use(identify, requireEmail);
router.get('/', listItems);
router.post('/', createItem);
router.use('/:id', validateListingId);
router.get('/:id/photo', getPhoto);
router.post('/:id/reserve', reserveItem);
router.post('/:id/cancel', cancelReservation);
router.post('/:id/sell', sellItem);
router.get('/:id/messages', listMessages);
router.post('/:id/messages', sendMessage);

export default router;

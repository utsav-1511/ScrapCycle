import { Router } from 'express';
import { sendCode, verifyCode, signOut, getSession } from '../controllers/auth.js';
import { identify } from '../middleware/auth.js';
import { throttle } from '../middleware/throttle.js';

const router = Router();
router.post('/code', throttle(12), sendCode);
router.post('/verify', throttle(30), verifyCode);
router.post('/signout', signOut);
router.get('/session', identify, getSession);

export default router;

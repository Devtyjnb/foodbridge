import { Router } from 'express';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import * as claims from '../controllers/claimController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('ngo'), claims.requireVerified);

router.param('id', (req, res, next, id) => {
  if (mongoose.isValidObjectId(id)) return next();
  res.status(404).json({ message: 'Not found' });
});

// Stops someone guessing pickup codes
const codeLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { message: 'Too many wrong codes. Try again in 15 minutes.' },
});

router.get('/available', claims.listAvailable);
router.get('/mine', claims.listMine);
router.post('/donations/:id', claims.claimDonation);

for (const action of ['cancel', 'pickup', 'complete']) {
  const checks = action === 'pickup' ? [codeLimit] : [];
  router.patch(`/:id/${action}`, ...checks, (req, res) => {
    req.params.action = action;
    return claims.updateClaim(req, res);
  });
}

export default router;
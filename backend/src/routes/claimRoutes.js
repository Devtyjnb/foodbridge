import { Router } from 'express';
import mongoose from 'mongoose';
import * as claims from '../controllers/claimController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('ngo'), claims.requireVerified);

router.param('id', (req, res, next, id) => {
  if (mongoose.isValidObjectId(id)) return next();
  res.status(404).json({ message: 'Not found' });
});

router.get('/available', claims.listAvailable);
router.get('/mine', claims.listMine);
router.post('/donations/:id', claims.claimDonation);

// Creates /:id/cancel, /:id/pickup and /:id/complete
for (const action of ['cancel', 'pickup', 'complete']) {
  router.patch(`/:id/${action}`, (req, res) => {
    req.params.action = action;
    return claims.updateClaim(req, res);
  });
}

export default router;
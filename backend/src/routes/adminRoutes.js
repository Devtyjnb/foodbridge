import { Router } from 'express';
import mongoose from 'mongoose';
import { getStats, listNgos, reviewNgo } from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { reviewSchema } from '../validators/adminValidators.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

router.param('id', (req, res, next, id) => {
  if (mongoose.isValidObjectId(id)) return next();
  res.status(404).json({ message: 'Application not found' });
});

router.get('/stats', getStats);
router.get('/ngos', listNgos);
router.patch('/ngos/:id', validate(reviewSchema), reviewNgo);

export default router;
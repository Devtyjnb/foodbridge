import { Router } from 'express';
import mongoose from 'mongoose';
import * as admin from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { reviewSchema, accountSchema, removeSchema, resolveSchema } from '../validators/adminValidators.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

router.param('id', (req, res, next, id) => {
  if (mongoose.isValidObjectId(id)) return next();
  res.status(404).json({ message: 'Not found' });
});

router.get('/stats', admin.getStats);
router.get('/ngos', admin.listNgos);
router.patch('/ngos/:id', validate(reviewSchema), admin.reviewNgo);
router.get('/users', admin.listUsers);
router.patch('/users/:id', validate(accountSchema), admin.setAccountStatus);
router.get('/donations', admin.listDonations);
router.patch('/donations/:id/remove', validate(removeSchema), admin.removeDonation);
router.get('/reports', admin.listReports);
router.patch('/reports/:id', validate(resolveSchema), admin.resolveReport);

export default router;
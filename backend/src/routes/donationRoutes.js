import { Router } from 'express';
import mongoose from 'mongoose';
import * as donations from '../controllers/donationController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { donationSchema } from '../validators/donationValidators.js';

const router = Router();
router.use(requireAuth, requireRole('donor'));

router.param('id', (req, res, next, id) => {
  if (mongoose.isValidObjectId(id)) return next();
  res.status(404).json({ message: 'Donation not found' });
});

router.get('/mine', donations.listMyDonations);
router.get('/:id', donations.getMyDonation);
router.post('/', uploadImages, validate(donationSchema), donations.createDonation);
router.put('/:id', uploadImages, validate(donationSchema), donations.updateDonation);
router.delete('/:id', donations.deleteDonation);

export default router;
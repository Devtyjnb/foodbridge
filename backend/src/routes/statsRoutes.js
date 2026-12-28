import { Router } from 'express';
import Donation from '../models/Donation.js';
import NgoProfile from '../models/NgoProfile.js';

const router = Router();

router.get('/', async (req, res) => {
  const [done, ngos] = await Promise.all([
    Donation.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, donations: { $sum: 1 }, kg: { $sum: '$estimatedKg' } } },
    ]),
    NgoProfile.countDocuments({ verificationStatus: 'verified' }),
  ]);
  res.json({ donations: done[0]?.donations ?? 0, foodKg: Math.round(done[0]?.kg ?? 0), ngos });
});

export default router;
import { Router } from 'express';
import Report from '../models/Report.js';
import Donation from '../models/Donation.js';
import Claim from '../models/Claim.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { reportSchema } from '../validators/adminValidators.js';

const router = Router();

router.post('/', requireAuth, requireRole('donor', 'ngo'), validate(reportSchema), async (req, res) => {
  const { donationId, about, reason } = req.body;
  const donation = await Donation.findById(donationId);
  let reportedUser;

  if (donation && req.user.role === 'ngo' && about === 'donation') {
    const claimed = await Claim.exists({ donation: donationId, ngo: req.user._id });
    if (claimed || donation.status === 'available') reportedUser = donation.donor;
  }
  if (donation && req.user.role === 'donor' && about === 'ngo' && donation.donor.equals(req.user._id)) {
    const claim = await Claim.findOne({ donation: donationId }).sort({ claimedAt: -1 });
    reportedUser = claim?.ngo;
  }
  if (!reportedUser) return res.status(403).json({ message: 'You can’t report this' });

  const open = { reporter: req.user._id, donation: donationId, status: 'open' };
  if (await Report.exists(open)) return res.status(409).json({ message: 'You already reported this' });

  await Report.create({ ...open, reportedUser, about, reason });
  res.status(201).json({ message: 'Report sent' });
});

export default router;
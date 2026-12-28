import User from '../models/User.js';
import NgoProfile from '../models/NgoProfile.js';
import Donation from '../models/Donation.js';
import { notify } from '../services/notificationService.js';

export async function getStats(req, res) {
  const [donors, pending, verified, donations] = await Promise.all([
    User.countDocuments({ role: 'donor' }),
    NgoProfile.countDocuments({ verificationStatus: 'pending' }),
    NgoProfile.countDocuments({ verificationStatus: 'verified' }),
    Donation.countDocuments(),
  ]);
  res.json({ donors, pending, verified, donations });
}

export async function listNgos(req, res) {
  const allowed = ['pending', 'verified', 'rejected'];
  const status = allowed.includes(req.query.status) ? req.query.status : 'pending';
  const ngos = await NgoProfile.find({ verificationStatus: status })
    .populate('user', 'name email phone')
    .sort({ createdAt: 1 });
  res.json({ ngos });
}

export async function reviewNgo(req, res) {
  const ngo = await NgoProfile.findOneAndUpdate(
    { _id: req.params.id, verificationStatus: 'pending' },
    {
      verificationStatus: req.body.status,
      rejectionReason: req.body.reason ?? '',
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
    },
    { returnDocument: 'after' }
  );
  if (!ngo) return res.status(409).json({ message: 'This application was already reviewed' });
    const message =
    req.body.status === 'verified'
      ? 'Your NGO is verified. You can now claim food.'
      : `Your NGO application was rejected: ${req.body.reason}`;
  await notify(ngo.user, message);
  res.json({ ngo });
}
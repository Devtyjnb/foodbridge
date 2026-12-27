import NgoProfile from '../models/NgoProfile.js';

export async function getProfile(req, res) {
  const profile = await NgoProfile.findOne({ user: req.user._id });
  if (!profile) return res.status(404).json({ message: 'NGO profile not found' });
  res.json({ profile });
}

export async function resubmit(req, res) {
  const profile = await NgoProfile.findOneAndUpdate(
    { user: req.user._id, verificationStatus: 'rejected' },
    { ...req.body, verificationStatus: 'pending', rejectionReason: '' },
    { returnDocument: 'after' }
  );
  if (!profile) return res.status(409).json({ message: 'Only rejected applications can be resent' });
  res.json({ profile });
}
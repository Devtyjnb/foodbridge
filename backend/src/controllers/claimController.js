import Donation from '../models/Donation.js';
import Claim from '../models/Claim.js';
import NgoProfile from '../models/NgoProfile.js';
import { markExpired } from '../services/expiryService.js';
import { createClaim, changeClaim } from '../services/claimService.js';

export async function requireVerified(req, res, next) {
  const verified = await NgoProfile.exists({ user: req.user._id, verificationStatus: 'verified' });
  if (!verified) return res.status(403).json({ message: 'Your NGO isn’t verified yet' });
  next();
}

export async function listAvailable(req, res) {
  await markExpired();
  const { category, hours, minKg } = req.query;
  const filter = { status: 'available', pickupDeadline: { $gt: new Date() } };

  if (typeof category === 'string' && category) filter.category = category;
  if (Number(hours) > 0) filter.pickupDeadline.$lte = new Date(Date.now() + Number(hours) * 3600000);
  if (Number(minKg) > 0) filter.estimatedKg = { $gte: Number(minKg) };

  // The address and donor stay private until the food is claimed
  const donations = await Donation.find(filter)
    .select('-pickupAddress -donor -activeClaim')
    .sort({ pickupDeadline: 1 })
    .limit(50);
  res.json({ donations });
}

export async function listMine(req, res) {
  await markExpired();
  const claims = await Claim.find({ ngo: req.user._id })
    .populate({ path: 'donation', populate: { path: 'donor', select: 'name phone' } })
    .sort({ claimedAt: -1 })
    .lean();

  for (const claim of claims) {
    if (claim.donation && !['active', 'completed'].includes(claim.status)) {
      delete claim.donation.pickupAddress;
      delete claim.donation.donor;
    }
  }
  res.json({ claims: claims.filter((claim) => claim.donation) });
}

export async function claimDonation(req, res) {
  await createClaim(req.params.id, req.user._id);
  res.status(201).json({ message: 'Claimed' });
}

export async function updateClaim(req, res) {
  const { action, id } = req.params;
  const reason = String(req.body?.reason ?? '').trim().slice(0, 300);

  if (action === 'cancel' && reason.length < 5) {
    return res.status(400).json({ message: 'Give a short reason' });
  }
  await markExpired();
  await changeClaim(id, req.user._id, action, reason);
  res.json({ message: 'Updated' });
}
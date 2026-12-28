import Donation from '../models/Donation.js';
import Claim from '../models/Claim.js';
import NgoProfile from '../models/NgoProfile.js';
import { notify } from '../services/notificationService.js';
import { markExpired } from '../services/expiryService.js';
import { createClaim, changeClaim } from '../services/claimService.js';

export async function requireVerified(req, res, next) {
  const verified = await NgoProfile.exists({ user: req.user._id, verificationStatus: 'verified' });
  if (!verified) return res.status(403).json({ message: 'Your NGO isn’t verified yet' });
  next();
}

export async function listAvailable(req, res) {
  await markExpired();
  const { category, hours, minKg, lat, lng, radius } = req.query;
  const filter = { status: 'available', pickupDeadline: { $gt: new Date() } };

  if (typeof category === 'string' && category) filter.category = category;
  if (Number(hours) > 0) filter.pickupDeadline.$lte = new Date(Date.now() + Number(hours) * 3600000);
  if (Number(minKg) > 0) filter.estimatedKg = { $gte: Number(minKg) };

  // Address, exact location and donor stay private until claimed
  const hidden = { pickupAddress: 0, location: 0, donor: 0, activeClaim: 0 };
  const hasPoint = lat && lng && Math.abs(Number(lat)) <= 90 && Math.abs(Number(lng)) <= 180;
  let donations;

  if (hasPoint) {
    const search = {
      near: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
      key: 'approxLocation',
      distanceField: 'distance',
      spherical: true,
      query: filter,
    };
    if (Number(radius) > 0) search.maxDistance = Number(radius) * 1000;
    donations = await Donation.aggregate([{ $geoNear: search }, { $limit: 50 }, { $project: hidden }]);
  } else {
    donations = await Donation.find(filter, hidden).sort({ pickupDeadline: 1 }).limit(50);
  }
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
      delete claim.donation.location;
      delete claim.donation.donor;
    }
  }
  res.json({ claims: claims.filter((claim) => claim.donation) });
}

const texts = {
  claim: (ngo, food) => `${ngo} claimed your ${food}.`,
  cancel: (ngo, food) => `${ngo} cancelled its claim on your ${food}.`,
  pickup: (ngo, food) => `${ngo} collected your ${food}.`,
  complete: (ngo, food) => `${ngo} handed over your ${food}. Thank you!`,
};

async function tellDonor(donationId, ngoId, action) {
  const [donation, ngo] = await Promise.all([
    Donation.findById(donationId),
    NgoProfile.findOne({ user: ngoId }),
  ]);
  if (donation && ngo) {
    await notify(donation.donor, texts[action](ngo.organizationName, donation.foodName), donation._id);
  }
}

export async function claimDonation(req, res) {
  await createClaim(req.params.id, req.user._id);
  await tellDonor(req.params.id, req.user._id, 'claim');
  res.status(201).json({ message: 'Claimed' });
}
export async function updateClaim(req, res) {
  const { action, id } = req.params;
  const reason = String(req.body?.reason ?? '').trim().slice(0, 300);
  const code = String(req.body?.code ?? '').trim().toUpperCase();

  if (action === 'cancel' && reason.length < 5) {
    return res.status(400).json({ message: 'Give a short reason' });
  }
  await markExpired();
  await changeClaim(id, req.user._id, action, { reason, code });
  const claim = await Claim.findById(id);
  await tellDonor(claim.donation, req.user._id, action);
  res.json({ message: 'Updated' });
}

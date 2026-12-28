import Donation from '../models/Donation.js';
import { uploadAll, removeImages } from '../services/imageService.js';
import { markExpired } from '../services/expiryService.js';
import Claim from '../models/Claim.js';
import NgoProfile from '../models/NgoProfile.js';
import { pickupCode } from '../utils/pickupCode.js';

// Only your own, still available, unexpired donations can be changed
const editable = (req) => ({
  _id: req.params.id,
  donor: req.user._id,
  status: 'available',
  pickupDeadline: { $gt: new Date() },
});
const locked = { message: 'This donation can no longer be changed' };

export async function createDonation(req, res) {
  const images = await uploadAll(req.files);

  try {
    const donation = await Donation.create({ ...req.body, donor: req.user._id, images });
    res.status(201).json({ donation });
  } catch (error) {
    await removeImages(images);
    throw error;
  }
}

export async function listMyDonations(req, res) {
  await markExpired({ donor: req.user._id });
  const donations = await Donation.find({ donor: req.user._id }).sort({ createdAt: -1 });
  res.json({ donations });
}

export async function getMyDonation(req, res) {
  await markExpired({ donor: req.user._id });
  const donation = await Donation.findOne({ _id: req.params.id, donor: req.user._id }).lean();
  if (!donation) return res.status(404).json({ message: 'Donation not found' });

  const claim = await Claim.findOne({ donation: donation._id, status: { $in: ['active', 'completed'] } });
  if (claim) {
    const ngo = await NgoProfile.findOne({ user: claim.ngo });
    donation.claim = {
      ngoName: ngo?.organizationName,
      claimedAt: claim.claimedAt,
      pickedUpAt: claim.pickedUpAt,
      completedAt: claim.completedAt,
    };
    if (donation.status === 'claimed') donation.pickupCode = pickupCode(claim.id);
  }
  res.json({ donation });
}

export async function updateDonation(req, res) {
  const current = await Donation.findOne(editable(req));
  if (!current) return res.status(409).json(locked);

  const images = await uploadAll(req.files);
  const changes = images.length ? { ...req.body, images } : req.body;
  const donation = await Donation.findOneAndUpdate(editable(req), changes, {
    returnDocument: 'after',
  });

  if (!donation) {
    await removeImages(images);
    return res.status(409).json(locked);
  }
  if (images.length) await removeImages(current.images);
  res.json({ donation });
}

export async function deleteDonation(req, res) {
  const hasHistory = await Claim.exists({ donation: req.params.id });
  const donation = hasHistory
    ? await Donation.findOneAndUpdate(editable(req), { status: 'cancelled' })
    : await Donation.findOneAndDelete(editable(req));
  if (!donation) return res.status(409).json(locked);
  if (!hasHistory) await removeImages(donation.images);
  res.json({ message: 'Removed' });
}

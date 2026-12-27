import Donation from '../models/Donation.js';
import Claim from '../models/Claim.js';

export async function markExpired(filter = {}) {
  const open = { status: { $in: ['available', 'claimed'] } };
  const ids = await Donation.find({ ...filter, ...open, pickupDeadline: { $lte: new Date() } }).distinct('_id');
  if (!ids.length) return;

  await Donation.updateMany({ _id: { $in: ids }, ...open }, { status: 'expired' });
  await Claim.updateMany({ donation: { $in: ids }, status: 'active' }, { status: 'expired' });
}
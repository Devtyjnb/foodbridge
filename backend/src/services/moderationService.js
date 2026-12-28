import mongoose from 'mongoose';
import Donation from '../models/Donation.js';
import Claim from '../models/Claim.js';
import { removeImages } from './imageService.js';
import { notify } from './notificationService.js';

export async function takeDown(donationId, reason) {
  let donation;
  let claim;

  await mongoose.connection.transaction(async (session) => {
    claim = null;
    donation = await Donation.findOneAndUpdate(
      { _id: donationId, status: { $in: ['available', 'claimed'] } },
      { status: 'cancelled', removedReason: reason, images: [] },
      { session }
    ); // returns the donation as it was before
    if (!donation) return;
    claim = await Claim.findOneAndUpdate(
      { donation: donationId, status: 'active' },
      { status: 'cancelled', cancelReason: reason, cancelledAt: new Date() },
      { session }
    );
  });

  if (!donation) return false;
  await removeImages(donation.images);
  const message = `The listing "${donation.foodName}" was removed: ${reason}`;
  await notify(donation.donor, message, donation._id);
  if (claim) await notify(claim.ngo, message);
  return true;
}

// Frees food held by a suspended NGO
export async function releaseClaims(ngoId) {
  const claims = await Claim.find({ ngo: ngoId, status: 'active' });

  for (const claim of claims) {
    let donation;
    await mongoose.connection.transaction(async (session) => {
      donation = await Donation.findOneAndUpdate(
        { _id: claim.donation, status: 'claimed', activeClaim: claim._id },
        { status: 'available', activeClaim: null },
        { session }
      );
      if (!donation) return;
      await Claim.updateOne(
        { _id: claim._id },
        { status: 'cancelled', cancelReason: 'NGO suspended', cancelledAt: new Date() },
        { session }
      );
    });
    if (donation) await notify(donation.donor, `Your ${donation.foodName} is available again.`, donation._id);
  }
}
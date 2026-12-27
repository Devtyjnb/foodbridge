import mongoose from 'mongoose';
import Donation from '../models/Donation.js';
import Claim from '../models/Claim.js';

const conflict = (message) => Object.assign(new Error(message), { status: 409 });

export async function createClaim(donationId, ngoId) {
  const claimId = new mongoose.Types.ObjectId();

  await mongoose.connection.transaction(async (session) => {
    const result = await Donation.updateOne(
      { _id: donationId, status: 'available', pickupDeadline: { $gt: new Date() } },
      { status: 'claimed', activeClaim: claimId },
      { session }
    );
    if (!result.matchedCount) throw conflict('This food is no longer available');
    await Claim.create([{ _id: claimId, donation: donationId, ngo: ngoId }], { session });
  });
}

const rules = {
  cancel: {
    from: 'claimed',
    donation: { status: 'available', activeClaim: null },
    claim: (reason) => ({ status: 'cancelled', cancelReason: reason, cancelledAt: new Date() }),
  },
  pickup: {
    from: 'claimed',
    donation: { status: 'pickup_confirmed' },
    claim: () => ({ pickedUpAt: new Date() }),
  },
  complete: {
    from: 'pickup_confirmed',
    donation: { status: 'completed' },
    claim: () => ({ status: 'completed', completedAt: new Date() }),
  },
};

export async function changeClaim(claimId, ngoId, action, reason) {
  const rule = rules[action];

  await mongoose.connection.transaction(async (session) => {
    const claim = await Claim.findOne({ _id: claimId, ngo: ngoId, status: 'active' }).session(session);
    if (!claim) throw conflict('This claim can no longer be changed');

    const result = await Donation.updateOne(
      { _id: claim.donation, status: rule.from, activeClaim: claim._id },
      rule.donation,
      { session }
    );
    if (!result.matchedCount) throw conflict('That step isn’t allowed right now');

    claim.set(rule.claim(reason));
    await claim.save({ session });
  });
}
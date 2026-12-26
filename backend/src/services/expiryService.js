import Donation from '../models/Donation.js';

export const markExpired = (filter = {}) =>
  Donation.updateMany(
    { ...filter, status: 'available', pickupDeadline: { $lte: new Date() } },
    { status: 'expired' }
  );
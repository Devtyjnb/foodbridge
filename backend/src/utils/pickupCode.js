import crypto from 'node:crypto';

export const pickupCode = (claimId) =>
  crypto
    .createHmac('sha256', process.env.JWT_SECRET)
    .update(`pickup:${claimId}`)
    .digest('hex')
    .slice(0, 8)
    .toUpperCase();
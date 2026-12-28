import { z } from 'zod';

export const reviewSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('verified') }),
  z.object({
    status: z.literal('rejected'),
    reason: z.string().trim().min(5, 'Give a short reason').max(300),
  }),
]);

export const ngoDetailsSchema = z.object({
  organizationName: z.string().trim().min(2, 'Organisation name is too short').max(100),
  registrationNumber: z.string().trim().min(2, 'Registration number is too short').max(100),
});
const reason = z.string().trim().min(5, 'Give a short reason').max(300);

export const accountSchema = z.object({ accountStatus: z.enum(['active', 'suspended']) });
export const removeSchema = z.object({ reason });
export const resolveSchema = z.object({ resolution: reason });
export const reportSchema = z.object({
  donationId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid donation'),
  about: z.enum(['donation', 'ngo']),
  reason,
});
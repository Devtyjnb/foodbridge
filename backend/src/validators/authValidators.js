import { z } from 'zod';

const text = (label) => z.string().trim().min(2, `${label} is too short`).max(100);
const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'));

const common = {
  name: text('Name'),
  email,
  phone: z.string().trim().regex(/^\+?[0-9\s-]{7,15}$/, 'Enter a valid phone number'),
  password: z
    .string()
    .min(8, 'Password needs at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long'),
};

export const registerSchema = z.discriminatedUnion('role', [
  z.object({
    ...common,
    role: z.literal('donor'),
    donorType: z.enum(['restaurant', 'hotel', 'bakery', 'household']),
  }),
  z.object({
    ...common,
    role: z.literal('ngo'),
    organizationName: text('Organisation name'),
    registrationNumber: text('Registration number'),
  }),
]);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').max(200),
});
export const profileSchema = z.object({
  name: common.name,
  phone: common.phone,
  address: z.string().trim().max(300),
});
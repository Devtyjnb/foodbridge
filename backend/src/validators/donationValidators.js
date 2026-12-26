import { z } from 'zod';

const text = (min, max, label) =>
  z.string().trim().min(min, `${label} is too short`).max(max, `${label} is too long`);
const date = (label) =>
  z.iso.datetime({ error: `Enter the ${label}` }).transform((value) => new Date(value));

export const donationSchema = z
  .object({
    foodName: text(2, 100, 'Food name'),
    description: text(5, 500, 'Description'),
    category: z.enum(['cooked', 'bakery', 'produce', 'dairy', 'packaged', 'other']),
    quantity: z.coerce.number().positive('Quantity must be above 0').max(100000),
    unit: z.enum(['servings', 'kg', 'litres', 'packets', 'pieces']),
    estimatedKg: z.coerce.number().positive('Enter the approximate weight').max(10000),
    preparedAt: date('preparation time'),
    pickupDeadline: date('pickup deadline'),
    storage: z.enum(['room', 'refrigerated', 'frozen']),
    allergens: text(2, 200, 'Allergens (write "none" if none)'),
    dietary: z.enum(['vegetarian', 'vegan', 'non-vegetarian']),
    pickupAddress: text(10, 300, 'Pickup address'),
  })
  .refine((d) => d.preparedAt <= new Date(), 'Preparation time can’t be in the future')
  .refine((d) => d.pickupDeadline > new Date(), 'Pickup deadline must be in the future')
  .refine((d) => d.pickupDeadline > d.preparedAt, 'Deadline must be after preparation');
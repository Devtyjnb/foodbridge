import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        activeClaim: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim' },
    foodName: String,
    description: String,
    category: String,
    quantity: Number,
    unit: String,
    estimatedKg: Number,
    preparedAt: Date,
    pickupDeadline: Date,
    storage: String,
    allergens: String,
    dietary: String,
    pickupAddress: String,
    images: [{ _id: false, url: String, publicId: String }],
    status: {
      type: String,
      enum: ['available', 'claimed', 'pickup_confirmed', 'completed', 'cancelled', 'expired'],
      default: 'available',
    },
  },
  { timestamps: true }
);

donationSchema.index({ donor: 1, createdAt: -1 });

export default mongoose.model('Donation', donationSchema);
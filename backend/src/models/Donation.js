import mongoose from 'mongoose';

const pointSchema = new mongoose.Schema(
  { type: { type: String, enum: ['Point'] }, coordinates: [Number] },
  { _id: false }
);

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
        removedReason: String,
    pickupAddress: String,
    location: pointSchema,       // exact, private until claimed
    approxLocation: pointSchema, // rounded, used for searching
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
donationSchema.index({ approxLocation: '2dsphere' });

export default mongoose.model('Donation', donationSchema);
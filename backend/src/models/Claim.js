import mongoose from 'mongoose';

const claimSchema = new mongoose.Schema({
  donation: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', required: true },
  ngo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['active', 'completed', 'cancelled', 'expired'], default: 'active' },
  claimedAt: { type: Date, default: Date.now },
  pickedUpAt: Date,
  completedAt: Date,
  cancelledAt: Date,
  cancelReason: String,
});

// The database itself allows only one active claim per donation
claimSchema.index({ donation: 1 }, { unique: true, partialFilterExpression: { status: 'active' } });

export default mongoose.model('Claim', claimSchema);
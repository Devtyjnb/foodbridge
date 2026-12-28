import mongoose from 'mongoose';

const ref = (model) => ({ type: mongoose.Schema.Types.ObjectId, ref: model, required: true });

const reportSchema = new mongoose.Schema(
  {
    reporter: ref('User'),
    reportedUser: ref('User'),
    donation: ref('Donation'),
    about: { type: String, enum: ['donation', 'ngo'], required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
    resolution: String,
  },
  { timestamps: true }
);

export default mongoose.model('Report', reportSchema);
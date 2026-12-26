import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, required: true },
        address: String,
    role: { type: String, enum: ['donor', 'ngo', 'admin'], required: true },
    donorType: { type: String, enum: ['restaurant', 'hotel', 'bakery', 'household'] },
    accountStatus: { type: String, enum: ['active', 'suspended'], default: 'active' },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
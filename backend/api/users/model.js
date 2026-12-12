import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: {
    type: String,
    enum: ['admin', 'editor', 'guide', 'citizen'],
    default: 'citizen'
  },
  phone: { type: String, trim: true },
  status: { type: Boolean, default: true }
}, { timestamps: true });

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1, status: 1 });

export default mongoose.model('User', userSchema);

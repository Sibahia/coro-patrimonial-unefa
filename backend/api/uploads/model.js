import mongoose from 'mongoose';

const { Schema } = mongoose;

const assetSchema = new Schema({
  originalName: { type: String, required: true, trim: true },
  url: { type: String, required: true, trim: true },
  mimeType: { type: String, required: true, trim: true },
  size: { type: Number, required: true, min: 0 },
  folder: {
    type: String,
    required: true,
    enum: ['images', 'documents', 'audios', 'apks']
  },
  ownerId: { type: Schema.Types.ObjectId, ref: 'User' },
  status: { type: Boolean, default: true }
}, { timestamps: true });

assetSchema.index({ folder: 1, status: 1 });
assetSchema.index({ ownerId: 1, createdAt: -1 });
assetSchema.index({ url: 1 });

export default mongoose.model('Asset', assetSchema);

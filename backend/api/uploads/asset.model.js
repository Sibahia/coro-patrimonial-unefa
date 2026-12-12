import mongoose from 'mongoose';

const { Schema } = mongoose;

const assetSchema = new Schema({
  originalName: { type: String, required: true, trim: true },
  url: { type: String, required: true, trim: true },
  mimeType: { type: String, required: true, trim: true },
  size: { type: Number, required: true, min: 0 },
  folder: { type: String, required: true, trim: true },
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  status: { type: Boolean, default: true },
  deletedAt: { type: Date, default: null }
}, { timestamps: true });

assetSchema.index({ folder: 1, createdAt: -1 });
assetSchema.index({ ownerId: 1 });
assetSchema.index({ url: 1 });
assetSchema.index({ status: 1 });

export default mongoose.model('Asset', assetSchema);

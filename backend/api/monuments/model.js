import mongoose from 'mongoose';

const { Schema } = mongoose;

const locationSchema = new Schema({
  lat: { type: Number, min: -90, max: 90 },
  lng: { type: Number, min: -180, max: 180 },
  address: { type: String, trim: true },
  sector: { type: String, trim: true }
}, { _id: false });

const monumentSchema = new Schema({
  title: { type: String, required: true, trim: true },
  code: { type: String, required: true, trim: true, uppercase: true },
  category: {
    type: String,
    required: true,
    enum: ['Religioso', 'Civil', 'Militar', 'Plaza', 'Museo', 'Casona']
  },
  period: { type: String, trim: true },
  constructionType: {
    type: String,
    required: true,
    enum: ['Tapia', 'Adobe', 'Bahareque', 'Mampostería']
  },
  location: { type: locationSchema, default: () => ({}) },
  history: { type: String },
  architecturalSummary: { type: String },
  images: [{ type: String, trim: true }],
  audioGuideUrl: { type: String, trim: true },
  qrCodeUrl: { type: String, trim: true },
  conservationStatus: {
    type: String,
    enum: ['Excelente', 'Regular', 'Deteriorado', 'Critico'],
    default: 'Regular'
  },
  publicationStatus: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'published'
  },
  status: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

monumentSchema.index({ code: 1 }, { unique: true });
monumentSchema.index({ category: 1, publicationStatus: 1, status: 1 });
monumentSchema.index({ conservationStatus: 1, status: 1 });
monumentSchema.index({
  title: 'text',
  history: 'text',
  code: 'text',
  'location.address': 'text'
});

export default mongoose.model('Monument', monumentSchema);
